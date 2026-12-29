"""Krajina za městem až po Kleť, Šumavu a Novohradské hory (45 km na každou stranu).
Výšky: Terrain Tiles (AWS, z11; EU-DEM a SRTM). Barvy: ortofoto ČÚZK (CC BY 4.0), v Rakousku doplněné podle výšky.
Výstup: web/data/horizon.bin (výšky sítě, int16 v decimetrech) a web/orto/obzor_[abs].webp."""
import io,math,os,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import urllib.request,json
LON0,LAT0=14.4741,48.97475;KX=111320*math.cos(math.radians(LAT0));KY=111200.;R=20037508.342789
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../web/');C=json.load(open(W+'data/city.json'));X0,X1,Y0,Y1=C['bounds'];BASE=C['baseAlt'];CELL,NX,NY=C['cell'],C['nx'],C['ny']
NA,NR,SM=448,80,9.   # stejné hodnoty má horizon.js
TMP=sys.argv[1] if len(sys.argv)>1 else '/tmp/obzor/';os.makedirs(TMP,exist_ok=True)
def fetch(u,f):
    f=TMP+f
    if not os.path.exists(f):
        for i in range(5):
            try: d=urllib.request.urlopen(u,timeout=120).read();break
            except Exception as e: err=e
        else: raise err
        open(f,'wb').write(d)
    return Image.open(f).convert('RGB')
def ll(x,y): return LON0+x/KX,LAT0+y/KY
def merc(x,y): lo,la=ll(x,y);return lo*R/180,math.log(math.tan((90+la)*math.pi/360))/math.pi*R
Z=11;N=2**Z
def px(x,y):   # poloha v mozaice výšek
    lo=LON0+x/KX;la=np.radians(LAT0+y/KY);return (lo+180)/360*N*256,(1-np.arcsinh(np.tan(la))/math.pi)/2*N*256
E=SM*5000+500
a=px(-E,E);b=px(E,-E);t0,s0,t1,s1=int(a[0]//256),int(a[1]//256),int(b[0]//256),int(b[1]//256)
D=np.zeros(((s1-s0+1)*256,(t1-t0+1)*256),np.float32)
def one(q):
    t,s=q;i=np.asarray(fetch(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{t}/{s}.png',f'd_{t}_{s}.png'),np.float32);D[(s-s0)*256:(s-s0+1)*256,(t-t0)*256:(t-t0+1)*256]=i[...,0]*256+i[...,1]+i[...,2]/256-32768
with ThreadPoolExecutor(6) as e: list(e.map(one,[(t,s) for t in range(t0,t1+1) for s in range(s0,s1+1)]))
def bil(A,u,v):
    i=np.clip(np.floor(u).astype(int),0,A.shape[1]-2);j=np.clip(np.floor(v).astype(int),0,A.shape[0]-2);f,g=np.clip(u-i,0,1),np.clip(v-j,0,1)
    return (A[j,i]*(1-f)+A[j,i+1]*f)*(1-g)+(A[j+1,i]*(1-f)+A[j+1,i+1]*f)*g
def dem(x,y): u,v=px(x,y);return bil(D,u-t0*256-.5,v-s0*256-.5)
H=np.fromfile(W+'data/terrain.bin',np.int16).reshape(NY,NX)/100.
cx,cy,hx,hy=(X0+X1)/2,(Y0+Y1)/2,(X1-X0)/2,(Y1-Y0)/2
th=np.arange(NA)/NA*2*math.pi;ex,ey=np.cos(th),np.sin(th);k=1/np.maximum(abs(ex)/hx,abs(ey)/hy);ex,ey=ex*k,ey*k
edge=bil(H,(cx+ex-X0)/CELL,(cy+ey-Y0)/CELL);off=edge-(dem(cx+ex,cy+ey)-BASE);print('rozdíl výšek na okraji města',off.mean().round(1),off.std().round(1))
o=[]
for r in range(NR):
    s=SM**(r/(NR-1));x,y=cx+ex*s,cy+ey*s;d=np.hypot(x-cx,y-cy);d0=np.hypot(ex,ey)
    z=np.mean([dem(x+a*d*.004,y+b*d*.004) for a,b in ((0,0),(1,0),(-1,0),(0,1),(0,-1))],0)-BASE+off*np.exp(-(d-d0)/900)
    o.append(z-(d*d-d0*d0)/(2*6371000)*.87-(.4 if r==0 else 0))   # zakřivení Země s lomem světla
o=np.array(o);print('výška sítě',o.min(),o.max());i=np.unravel_index(o.argmax(),o.shape);print('nejvyšší bod',SM**(i[0]/(NR-1))*np.hypot(ex[i[1]],ey[i[1]]),'m, azimut',(90-math.degrees(th[i[1]]))%360)
(o*10).round().astype(np.int16).tofile(W+'data/horizon.bin')
# barvy: a = vnitřních 14 km, b = celé okolí
for n,e,w in (('a',14200.,3072),("b",E,2048)):
    m=merc(-e,-e)+merc(e,e);im=fetch('https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO_WM/MapServer/export?bbox='+','.join('%.1f'%v for v in m)+f'&bboxSR=3857&imageSR=3857&size={w},{round(w*(m[3]-m[1])/(m[2]-m[0]))}&f=image&format=jpg',f'o_{n}.jpg').resize((w,w))
    A=np.asarray(im,np.float32)
    g=np.linspace(-e,e,w);X,Y=np.meshgrid(g,g[::-1]);z=dem(X,Y);no=(A.min(2)>243)
    rg=np.random.default_rng(4);wood=sum(np.asarray(Image.fromarray(rg.random((q,q),np.float32)).resize((w,w),Image.BICUBIC))*k for q,k in ((40,.4),(110,.35),(300,.25)))
    F=np.asarray(Image.fromarray((no*255).astype(np.uint8)).resize((w//8,w//8),Image.BOX).resize((w,w),Image.BILINEAR),np.float32)[...,None]/255;F=np.maximum(F,no[...,None])
    f=np.clip((z-560)/260+wood*2.2-.5,0,1)[...,None];A=A*(1-F)+(np.array([112,118,78])*(1-f)+np.array([44,58,38])*f)*F
    Image.fromarray(A.clip(0,255).astype(np.uint8)).save(W+f'orto/obzor_{n}.webp',quality=70,method=5);print(n,'bez snímku',no.mean().round(3),os.path.getsize(W+f'orto/obzor_{n}.webp'))
# s = pruh 948 m za hranicí města po 3 m, čtyři strany pod sebou (shora západ, východ, jih, sever), začíná 48 m uvnitř; stejné rozměry má horizon.js
G,I=948.,48.;L=X1-X0+2*G;w,h=3840,round(3840*(G+I)/L);S=Image.new('RGB',(w,h*4))
def cut(n,x0,y0,x1,y1,w,h):
    m=merc(x0,y0)+merc(x1,y1);return fetch('https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO_WM/MapServer/export?bbox='+','.join('%.1f'%v for v in m)+f'&bboxSR=3857&imageSR=3857&size={w},{h}&f=image&format=jpg',f's_{n}.jpg').resize((w,h))
S.paste(cut('n',X0-G,Y1-I,X0-G+L,Y1+G,w,h),(0,h*3));S.paste(cut('s',X0-G,Y0-G,X0-G+L,Y0+I,w,h),(0,h*2))
S.paste(cut('e',X1-I,Y0-G,X1+G,Y0-G+L,h,w).transpose(Image.ROTATE_270),(0,h));S.paste(cut('w',X0-G,Y0-G,X0+I,Y0-G+L,h,w).transpose(Image.ROTATE_270),(0,0))
S.save(W+'orto/obzor_s.webp',quality=72,method=5);print('pruh',S.size,os.path.getsize(W+'orto/obzor_s.webp'))
