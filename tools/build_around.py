"""Okolí města: skutečné domy, silnice, lesy a rybníky za hranicí modelu (ZABAGED ČÚZK, CC BY 4.0) a krajina do 45 km (ESA WorldCover 2021, CC BY 4.0).
Výstup: web/data/okoli.bin (domy, věže, stromy, silnice) a web/orto/obzor_k[ab].webp (druh plochy: 0 zástavba, 85 pole, 170 les, 255 voda).
Potřebuje rasterio. Spustit po build_horizon.py, pak znovu build_mobile.py. Mezivýsledky v /tmp/okoli/."""
import json,math,os,sys,time,urllib.request,urllib.parse,numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw,ImageFilter
LON0,LAT0=14.4741,48.97475;KX=111320*math.cos(math.radians(LAT0));KY=111200.
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../web/');X0,X1,Y0,Y1=json.load(open(W+'data/city.json'))['bounds']
TMP=sys.argv[1] if len(sys.argv)>1 else '/tmp/okoli/';os.makedirs(TMP,exist_ok=True)
U='https://ags.cuzk.gov.cz/arcgis/rest/services/ZABAGED_POLOHOPIS/MapServer/'
NEAR,FAR=14200.,45500.   # stejné hodnoty má horizon.js
def ask(l,**k):
    p=dict(f='json',where='1=1',geometryType='esriGeometryEnvelope',inSR=4326,outSR=4326,geometryPrecision=6);p.update(k)
    for i in range(5):
        try:
            r=json.load(urllib.request.urlopen(U+f'{l}/query',urllib.parse.urlencode(p).encode(),timeout=100))
            if 'error' in r: raise Exception(r['error'])
            return r
        except Exception as e: err=e;time.sleep(1+2*i)
    raise err
def layer(l,fields='objectid',R=NEAR,n=6,off=None):
    f=f'{TMP}z_{l}.json'
    if os.path.exists(f): return json.load(open(f))
    out={}
    def one(q):
        s=2*R/n;x,y=-R+q[0]*s,-R+q[1]*s;o=0;g=f'{LON0+x/KX},{LAT0+y/KY},{LON0+(x+s)/KX},{LAT0+(y+s)/KY}'
        while 1:
            r=ask(l,geometry=g,outFields=fields,resultOffset=o,**({'maxAllowableOffset':off/80000} if off else {}))
            for a in r['features']:
                e=a.get('geometry')
                if not e: continue
                t={k.lower():v for k,v in a['attributes'].items()};i=t.pop('objectid')
                out[i]=[t,[[[round((p[0]-LON0)*KX,1),round((p[1]-LAT0)*KY,1)] for p in c] for c in e.get('rings') or e.get('paths') or [[[e['x'],e['y']]]]]]
            o+=len(r['features'])
            if not r.get('exceededTransferLimit'): break
    with ThreadPoolExecutor(3) as e: list(e.map(one,[(i,j) for i in range(n) for j in range(n)]))
    out=list(out.values());json.dump(out,open(f,'w'));print('vrstva',l,len(out),flush=True);return out
road=layer(79,'objectid,typsil_k,jmeno');rail=layer(75,'objectid,pocetkolej');street=layer(84);path=layer(83,'objectid,typcesty_k,povrch_k')
wood=layer(142,off=4);water=layer(132,'objectid,jmeno',off=3);hedge=layer(15);lone=layer(14);tower=layer(26,'objectid,jmeno,podtypob_p,vyska_obj',R=46000,n=4);bld=layer(99,'objectid,druhbud',n=10,off=.8);castle=layer(102,'objectid,jmeno')
rg=np.random.default_rng(7);out_=lambda x,y,m=0:not(X0-m<x<X1+m and Y0-m<y<Y1+m)
dist=lambda x,y:np.hypot(np.maximum(0,np.maximum(X0-x,x-X1)),np.maximum(0,np.maximum(Y0-y,y-Y1)))
# ---------- druh plochy
S=8192;K=S/(2*NEAR);px=lambda c:[((x+NEAR)*K,(NEAR-y)*K) for x,y in c]
def area(L):   # plochy s dírami
    I=Image.new('L',(S,S));d=ImageDraw.Draw(I)
    for a in sorted(L,key=lambda a:-abs(sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(a[1][0],a[1][0][1:])))):
        for c in a[1]:
            if len(c)>2: s=sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(c,c[1:]));d.polygon(px(c),fill=255 if s<0 else 0)
    return I
def lines(I,L,w):
    d=ImageDraw.Draw(I)
    for a in L:
        for c in a[1]: d.line(px(c),fill=255,width=w,joint='curve')
F=area(wood);WA=area(water);A=np.asarray
HG=F.copy();lines(HG,hedge,2)
for a in lone: x,y=px(a[1][0])[0];ImageDraw.Draw(HG).ellipse((x-1.2,y-1.2,x+1.2,y+1.2),fill=255)
BL=area(bld)
def down(I,n): return np.asarray(I.resize((n,n),Image.BOX),np.float32)/255
n=2048;f,w=down(HG,n),down(WA,n);b=np.asarray(Image.fromarray((down(BL,n)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3.2)),np.float32)/255
Image.fromarray(np.clip(85*(1-np.clip(b/.12,0,1))+f*(85+85*np.clip(b/.12,0,1))+w*255*.98,0,255).astype(np.uint8)).save(W+'orto/obzor_ka.webp',quality=82,method=5)
def far():
    import rasterio;from rasterio.windows import from_bounds
    f=TMP+'wc.npy'
    if os.path.exists(f): return np.load(f)
    o=[]
    for t,a,b in (('N48E012',-FAR/KX+LON0,15.),('N48E015',15.,LON0+FAR/KX)):
        with rasterio.open(f'/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{t}_Map.tif') as d: o.append(d.read(1,window=from_bounds(a,LAT0-FAR/KY,b,LAT0+FAR/KY,d.transform)))
    h=min(q.shape[0] for q in o);o=np.hstack([q[:h] for q in o]);np.save(f,o);return o
C=far();n=1024;dn=lambda m:np.asarray(Image.fromarray((m*255).astype(np.uint8)).resize((n,n),Image.BOX),np.float32)/255
f,w,b=dn(C==10),dn(C==80),np.clip(dn(C==50)*2,0,1)
Image.fromarray(np.clip(85*(1-b*(1-f))+f*85+w*255,0,255).astype(np.uint8)).save(W+'orto/obzor_kb.webp',quality=82,method=5)
# ---------- domy: nejmenší obdélník kolem půdorysu, výška je odhad podle plochy
def rect(c):
    p=np.array(c);best=None
    for a in {round(math.atan2(q[1]-r[1],q[0]-r[0])%(math.pi/2),2) for r,q in zip(c,c[1:])}:
        u=p@[math.cos(a),math.sin(a)];v=p@[-math.sin(a),math.cos(a)];s=np.ptp(u)*np.ptp(v)
        if best is None or s<best[0]: best=(s,a,(u.min()+u.max())/2,(v.min()+v.max())/2,np.ptp(u),np.ptp(v))
    s,a,u,v,l,d=best;x,y=u*math.cos(a)-v*math.sin(a),u*math.sin(a)+v*math.cos(a)
    if l<d: l,d,a=d,l,a+math.pi/2
    return x,y,l,d,a
B=[]
def put(x,y,l,d,a,h,k): B.append((round(x*2),round(y*2),min(255,round(l*2)),min(255,round(d*2)),round(a/math.pi*256)%256,k*64+min(63,round(h*2))))
for a,g in bld+[({'druhbud':'zámek'},q[1]) for q in castle]:
    c=g[0];x,y=np.mean(c,0)
    if len(c)<4 or not out_(x,y) or max(abs(x),abs(y))>13900: continue
    s=abs(sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(c,c[1:])))/2
    if s<18: continue
    x,y,l,d,an=rect(c);q=max(.55,s/max(l*d,1));d*=max(.6,q) if q<.8 else 1;t=a['druhbud'] or '';r=rg.random()
    if 'kostel' in t or t=='zámek': put(x,y,l,d,an,11,0)
    elif s>700 or 'hala' in t or 'rozvodna' in t: put(x,y,l,d,an,5+r*4,1)
    else: put(x,y,l,d,an,2.6+r if s<60 else 3.2+r*2.6,0 if d<17 else 1)
for a,g in tower:
    x,y=g[0][0]
    if a['podtypob_p'] in('věž kostela','věž kaple') and out_(x,y) and max(abs(x),abs(y))<13900: put(x,y,*((6,6,0,26) if 'kostela' in a['podtypob_p'] else (3,3,0,8)),2)
B=np.array(B)
# ---------- stromy u hranice města: les a porosty z mapy, jednotlivá místa a výšky odhad
BLK=BL.copy();lines(BLK,road+rail+street,3);lines(BLK,path,2);M=(A(F)>127)&(A(BLK)<128)&(A(WA)<128);RT=1900
T_=[];st=7.5;gx,gy=np.meshgrid(np.arange(X0-RT,X1+RT,st),np.arange(Y0-RT,Y1+RT,st));gx=gx+rg.uniform(-3.2,3.2,gx.shape);gy=gy+rg.uniform(-3.2,3.2,gx.shape);D=dist(gx,gy)
ok=(D>1)&(D<RT)&M[((NEAR-gy)*K).astype(int),((gx+NEAR)*K).astype(int)]&(rg.random(gx.shape)<np.clip(1.05-D/900,.16,1)*np.clip((RT-D)/500,0,1))
gx,gy=gx[ok],gy[ok];nz=np.asarray(Image.fromarray(rg.random((60,60)).astype(np.float32)).resize((600,600),Image.BICUBIC));con=nz[((gy-Y0+RT)/(Y1-Y0+2*RT)*599).astype(int),((gx-X0+RT)/(X1-X0+2*RT)*599).astype(int)]+rg.random(gx.shape)*.3<.72
T_=[(x,y,h,c) for x,y,h,c in zip(gx,gy,rg.uniform(14,25,len(gx)),con)]
nf=len(T_)
for a in hedge:
    for c in a[1]:
        r=rg.uniform(0,8)
        for p,q in zip(c,c[1:]):
            L=math.dist(p,q)
            while r<L:
                t=r/L;x,y=p[0]+(q[0]-p[0])*t+rg.uniform(-1.5,1.5),p[1]+(q[1]-p[1])*t+rg.uniform(-1.5,1.5);r+=rg.uniform(6,13);e=dist(x,y)
                if 1<e<3200 and A(BLK)[int((NEAR-y)*K),int((x+NEAR)*K)]<128: T_.append((x,y,rg.uniform(6,14),False))
            r-=L
for a in lone:
    x,y=a[1][0][0]
    if 1<dist(x,y)<3200: T_.append((x,y,rg.uniform(10,18),False))
T_=[T_[i] for i in rg.permutation(len(T_))];TP=np.array([(round(x*2),round(y*2)) for x,y,*_ in T_],np.int16);TH=np.array([round(h*4)|c<<7 for _,_,h,c in T_],np.uint8)
# ---------- silnice: druh 0 dálnice a I. třída, 1 II. a III. třída, 2 ulice, 3 zpevněná cesta, 4 polní cesta, 5 železnice
def simp(c,e):
    if len(c)<3: return c
    p,q=np.array(c[0]),np.array(c[-1]);v=q-p;L=np.hypot(*v) or 1;z=np.array(c)-p;d=np.abs(v[0]*z[:,1]-v[1]*z[:,0])/L if L>1 else np.hypot(z[:,0],z[:,1]);i=int(d.argmax())
    return [c[0],c[-1]] if d[i]<e else simp(c[:i+1],e)[:-1]+simp(c[i:],e)
P=[];LN=[];cnt=np.zeros(6)
def way(c,k):
    # jen části za hranicí města
    s=[]
    for p,q in zip(c,c[1:]):
        m=max(1,math.ceil(math.dist(p,q)/12));s+=[(p[0]+(q[0]-p[0])*i/m,p[1]+(q[1]-p[1])*i/m) for i in range(m)]
    s.append(tuple(c[-1]));r=[]
    for p in s+[None]:
        if p and out_(*p,-9) and max(abs(p[0]),abs(p[1]))<14000: r.append(p);continue
        if len(r)>1:
            t=simp(r,1.6);u=[t[0]]   # delší úseky dělit, aby kopírovaly terén
            for a,b in zip(t,t[1:]): m=math.ceil(math.dist(a,b)/(70+.02*dist(*a)));u+=[(a[0]+(b[0]-a[0])*i/m,a[1]+(b[1]-a[1])*i/m) for i in range(1,m+1)]
            P.extend((round(x*2),round(y*2)) for x,y in u);LN.append((len(u),k));cnt[k]+=len(u)
        r=[]
for a in road:
    for c in a[1]: way(c,0 if a[0]['typsil_k'] in('D1','D2','S1','R1','R2','D','R') else 1)
for a in rail:
    for c in a[1]: way(c,5)
for a in street:
    for c in a[1]: way(c,2)
for a in path:
    for c in a[1]:
        if dist(*c[0])<4500: way(c,3 if a[0]['povrch_k'] in('P','A') else 4)
P=np.array(P,np.int16);LN=np.array(LN)
o=np.array([len(B),len(TP),len(LN),len(P)],np.uint32).tobytes()+B[:,:2].astype(np.int16).tobytes()+B[:,2:].astype(np.uint8).tobytes()+TP.tobytes()+P.tobytes()+LN[:,0].astype(np.uint16).tobytes()+LN[:,1].astype(np.uint8).tobytes()+TH.tobytes()
open(W+'data/okoli.bin','wb').write(o);print('domy',len(B),'stromy',nf,len(TP),'čáry',len(LN),'body podle druhu',cnt,'bajtů',len(o))
