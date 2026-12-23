"""Stáhne z ČÚZK (CC BY 4.0) ortofoto a výškové modely: dlaždice snímku do web/orto, výšky do /tmp/cuzk/*.npy."""
import lerc,math,io,os,sys,time,urllib.request,numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
LON0,LAT0=14.4741,48.97475;KX=111320*math.cos(math.radians(LAT0));KY=111200.;X0,X1,Y0,Y1=-5000.,4600.,-4400.,4400.
S='https://ags.cuzk.gov.cz/';R=20037508.342789;NT=8
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../web/orto/');TMP='/tmp/cuzk/'
def merc(x,y): lo=LON0+x/KX;la=LAT0+y/KY;return lo*R/180,math.log(math.tan((90+la)*math.pi/360))/math.pi*R
def get(svc,op,b,w,h,extra):
    a=merc(b[0],b[1])+merc(b[2],b[3]);u=f'{S}{svc}/{op}?bbox={",".join("%.3f"%v for v in a)}&bboxSR=3857&imageSR=3857&size={w},{h}&f=image{extra}'
    for i in range(6):
        try:
            d=urllib.request.urlopen(u,timeout=120).read()
            if d[:1] in b'{<': raise OSError(d[:200])
            return d
        except Exception as e: err=e;time.sleep(2+3*i)
    raise err
ORD=sorted([(i,j) for j in range(NT) for i in range(NT)],key=lambda a:abs(a[0]-4)+abs(a[1]-4))
# Server výřez jiného poměru stran sám rozšíří, proto musí velikost obrázku odpovídat poměru stran území.
def orto(b,w,f,q):
    if os.path.exists(f): return
    d=get('arcgis1/rest/services/ORTOFOTO_WM/MapServer','export',b,w,round(w*(b[3]-b[1])/(b[2]-b[0])),'&format=jpg')
    Image.open(io.BytesIO(d)).convert('RGB').save(f,quality=q,method=4)
def tile(a):
    """c_ = celé město po 1200 m, f_ = střed po 600 m (0,29 m na bod)"""
    l,i,j=a;n=NT if l=='c' else NT*2;W,H=(X1-X0)/n,(Y1-Y0)/n;orto((X0+i*W,Y0+j*H,X0+(i+1)*W,Y0+(j+1)*H),2048,f'{OUT}{l}_{i}_{j}.webp',74 if l=='c' else 70)
def hgt(name,step):
    """výšky po 1 m; DMR se stahuje řidší a dopočítá"""
    from scipy.ndimage import zoom
    W,H=(X1-X0)/NT,(Y1-Y0)/NT;out=np.zeros((int(Y1-Y0),int(X1-X0)),np.float32)
    def one(a):
        i,j=a;f=f'{TMP}{name}_{i}_{j}.npy'
        if os.path.exists(f): m=np.load(f)
        else:
            w,h=int(W/step),int(H/step);m=lerc.decode(get(f'arcgis/rest/services/3D/{name}_wm/ImageServer','exportImage',(X0+i*W,Y0+j*H,X0+(i+1)*W,Y0+(j+1)*H),w,h,'&format=lerc&compression=LERC&compressionTolerance=0.1&pixelType=F32&interpolation=RSP_BilinearInterpolation'))[1];np.save(f,m)
        if step>1: m=zoom(m,(H/m.shape[0],W/m.shape[1]),order=1,grid_mode=True,mode='nearest')
        out[int(j*H):int((j+1)*H),int(i*W):int((i+1)*W)]=m[::-1]
    with ThreadPoolExecutor(5) as e: list(e.map(one,ORD))
    np.save(TMP+name,out);print(name,out.min(),out.max(),flush=True)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);os.makedirs(TMP,exist_ok=True)
    if 'h' in sys.argv[1]: hgt('dmr5g',2.5);hgt('dmp',1)
    if 'o' in sys.argv[1]:
        orto((X0,Y0,X1,Y1),4096,OUT+'all.webp',78)
        with ThreadPoolExecutor(5) as e: list(e.map(tile,[('c',*o) for o in ORD]+sorted([('f',i,j) for i in range(4,12) for j in range(4,12)],key=lambda a:abs(a[1]-8)+abs(a[2]-8))))
        print('dlaždic',len(os.listdir(OUT)))
