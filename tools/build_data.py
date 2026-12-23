"""Z Overture Maps (/tmp/ov) a výškopisu ČÚZK (/tmp/cuzk) připraví kompaktní data pro prohlížeč."""
import json, math, gzip, os, re, sys, hashlib
from multiprocessing import Pool
import numpy as np, shapely as S, pyarrow.parquet as pq, mapbox_earcut as ec
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import substring
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
OV='/tmp/ov/'; OUT=os.path.join(os.path.dirname(__file__),'../web/data/')
LON0,LAT0=14.4741,48.97475
KX=111320*math.cos(math.radians(LAT0)); KY=111200.
X0,X1,Y0,Y1=-5000.,4600.,-4400.,4400.   # metry od středu náměstí
CELL=25.; NX=int((X1-X0)/CELL)+1; NY=int((Y1-Y0)/CELL)+1
rng=np.random.default_rng(7)
def T(n): return pq.read_table(OV+n+'.parquet').to_pylist()
def loc(g): return S.transform(g,lambda a:np.c_[(a[:,0]-LON0)*KX,(a[:,1]-LAT0)*KY])
AREA=box(X0,Y0,X1,Y1)
def geo(x): return loc(S.force_2d(S.from_wkb(x['geometry'])))
def polys(g):
    if g is None or g.is_empty: return []
    if g.geom_type=='Polygon': return [g]
    return [p for q in getattr(g,'geoms',[]) for p in polys(q)]
def lines(g):
    if g is None or g.is_empty: return []
    if g.geom_type=='LineString': return [g]
    return [p for q in getattr(g,'geoms',[]) for p in lines(q)]
def name(x): return (x['names'] or {}).get('primary') if x.get('names') else None
# --- terén
DMR=np.load('/tmp/cuzk/dmr5g.npy');DSM=np.load('/tmp/cuzk/dmp.npy')      # řádek = metr od Y0, sloupec = metr od X0
NDSM=np.clip(DSM-DMR,0,200)
gx=X0+np.arange(NX)*CELL; gy=Y0+np.arange(NY)*CELL
g_=gaussian_filter(DMR,5)
H=map_coordinates(g_,np.meshgrid(np.clip(gy-Y0-.5,0,DMR.shape[0]-1),np.clip(gx-X0-.5,0,DMR.shape[1]-1),indexing='ij'),order=1,mode='nearest').astype(float)
BASE=float(H[int(-Y0/CELL),int(-X0/CELL)]); H-=BASE
def measure(p):
    """výška okapu, hřebene a terénu pod půdorysem z laserového měření"""
    from PIL import Image,ImageDraw
    a,b,c,d=p.bounds;i0,j0=int(a-X0)-1,int(b-Y0)-1;w,h=int(c-a)+4,int(d-b)+4
    if i0<0 or j0<0 or i0+w>NDSM.shape[1] or j0+h>NDSM.shape[0]: return None
    def ras(q):
        m=Image.new('1',(w,h));dr=ImageDraw.Draw(m)
        for g in polys(q):
            dr.polygon([(x-X0-i0-.5,y-Y0-j0-.5) for x,y in g.exterior.coords],fill=1)
            for r in g.interiors: dr.polygon([(x-X0-i0-.5,y-Y0-j0-.5) for x,y in r.coords],fill=0)
        return np.asarray(m)
    n=NDSM[j0:j0+h,i0:i0+w];m=ras(p.buffer(-.4));v=n[m]
    if len(v)<4: return None
    inner=p.buffer(-2.2);core=v
    if not inner.is_empty and inner.area>6:
        k=ras(inner);core=n[k] if k.sum()>3 else v
        e=n[ras(p.buffer(-.7))&~k];e=e if len(e)>3 else v
    else: e=v
    return float(np.percentile(e,45)),float(np.percentile(v,96)),float(np.median(core)),float(np.percentile(v,60)-np.percentile(v,20))
def zat(x,y):
    x=np.asarray(x,float);y=np.asarray(y,float)
    fx=np.clip((x-X0)/CELL,0,NX-1.001); fy=np.clip((y-Y0)/CELL,0,NY-1.001)
    i=fx.astype(int);j=fy.astype(int);u=fx-i;v=fy-j
    a,b,c,d=H[j,i],H[j,i+1],H[j+1,i],H[j+1,i+1]
    return np.where(u+v<=1,a+(b-a)*u+(c-a)*v,d+(c-d)*(1-u)+(b-d)*(1-v))
# --- budovy
def tri(p):
    rs=[np.asarray(p.exterior.coords)[:-1]]+[np.asarray(r.coords)[:-1] for r in p.interiors]
    v=np.vstack(rs); return v,ec.triangulate_float64(v,np.cumsum([len(r) for r in rs]).astype(np.uint32)).reshape(-1,3)
def pitched(p,slope,maxh):
    """střecha skládaná z odsazených obrysů (funguje i pro dvory a členité půdorysy)"""
    lo_,hi=0.,25.
    for _ in range(9):
        m=(lo_+hi)/2
        if p.buffer(-m,join_style='mitre',mitre_limit=6).is_empty: hi=m
        else: lo_=m
    top=min(lo_*.97,maxh/slope)
    n=1 if top<2.5 else (2 if top<5 else 3)
    V=[];F=[];cur=[p];d0=0.;off=0
    for k in range(1,n+1):
        d=top*k/n; inner=S.buffer(p,-d,join_style='mitre',mitre_limit=6)
        inner=S.simplify(inner,.08)
        ring=S.union_all(cur).difference(inner)
        ib=inner.boundary
        for q in polys(ring):
            if q.area<.02: continue
            v,t=tri(q)
            on=S.distance(S.points(v),ib)<.02 if not inner.is_empty else np.zeros(len(v),bool)
            V.append(np.c_[v,np.where(on,d,d0)*slope]);F.append(t+off);off+=len(v)
        cur=polys(inner);d0=d
    for q in cur:
        v,t=tri(q);V.append(np.c_[v,np.full(len(v),d0*slope)]);F.append(t+off);off+=len(v)
    return np.vstack(V),np.vstack(F),d0*slope
def rect_roof(p,kind,slope,maxh):
    r=p.minimum_rotated_rectangle; c=np.asarray(r.exterior.coords)[:4]
    if not S.LinearRing(c).is_ccw: c=c[::-1]
    if np.hypot(*(c[1]-c[0]))<np.hypot(*(c[2]-c[1])): c=np.roll(c,-1,0)
    L=np.hypot(*(c[1]-c[0])); W=np.hypot(*(c[2]-c[1])); hh=min(W/2*slope,maxh)
    a=(c[0]+c[3])/2; b=(c[1]+c[2])/2; ax=(b-a)/max(L,.1)
    ins=min(W/2,L*.45) if kind=='hipped' else 0
    a=a+ax*ins;b=b-ax*ins
    v=np.vstack([np.c_[c,np.zeros(4)],[*a,hh],[*b,hh]])
    roof=[[0,1,5],[0,5,4],[2,3,4],[2,4,5]]; ends=[[1,2,5],[3,0,4]]
    return (v,np.array(roof+ends),np.zeros((0,3),int),hh,c) if kind=='hipped' else (v,np.array(roof),np.array(ends),hh,c)
def dome(p,hh,onion):
    c=np.asarray(p.centroid.coords)[0]; e=np.asarray(p.exterior.coords)[:-1]
    prof=[(1,0),(1.12,.12),(1.12,.28),(.85,.45),(.4,.62),(.16,.8),(0.02,1)] if onion else [(1,0),(.95,.3),(.8,.58),(.55,.82),(.28,.95),(.02,1)]
    n=len(e); V=np.vstack([np.c_[c+(e-c)*s,np.full(n,z*hh)] for s,z in prof]);F=[]
    for k in range(len(prof)-1):
        for i in range(n):
            j=(i+1)%n;F+=[[k*n+i,k*n+j,(k+1)*n+j],[k*n+i,(k+1)*n+j,(k+1)*n+i]]
    return V,np.array(F)
clamp=lambda x,a,b:max(a,min(b,x))
STY=dict(house=0,old=1,panel=2,industrial=3,shed=4,modern=5,church=6,tower=7)
def hexc(s):
    if not s: return 0
    s=s.strip().lower(); nm=dict(white='f2f0ea',yellow='e8cf86',red='a8483a',brown='8a6248',grey='a5a5a2',gray='a5a5a2',beige='e4d6b6',orange='d99a5a',blue='8fb0cc',green='9fb38f',black='33343a',pink='e2b7ae')
    s=nm.get(s,s.lstrip('#'))
    if len(s)==3: s=''.join(c*2 for c in s)
    return int(s,16)+(1<<24) if re.fullmatch('[0-9a-f]{6}',s) else 0
def one(a):
    x,part=a
    out=[]
    for p in polys(x['g']):
        p=S.make_valid(S.simplify(p,.2)); 
        for p in polys(p):
            if p.area<4 or (p.area<9 and not part): continue
            p=S.geometry.polygon.orient(p); 
            p=Polygon(p.exterior,[r for r in p.interiors if Polygon(r).area>12])
            A=p.area;c=p.centroid;R=math.hypot(c.x,c.y);cl=x['class'];fl=x['num_floors'];sh=x['roof_shape']
            old=R<430 or (R<750 and A>120); mr=p.minimum_rotated_rectangle
            m=np.asarray(mr.exterior.coords) if mr.geom_type=='Polygon' else np.zeros((4,2))
            wid=min(np.hypot(*(m[1]-m[0])),np.hypot(*(m[2]-m[1])));rect=A/max(mr.area,.1)
            nm=x['nm'] or ''
            st=STY['old'] if old else STY['house']
            if part and A<20 and not fl: st=STY['tower']
            elif 'věž' in nm and A<200: st=STY['tower']
            elif cl in('church','cathedral','chapel') or x.get('par') in('church','cathedral'): st=STY['church']
            elif cl in('garage','garages','shed','hut','roof','service','shelter','carport','allotment_house','barn','greenhouse') or (A<45 and not fl): st=STY['shed']
            elif cl in('industrial','warehouse','hangar','manufacture') : st=STY['industrial']
            elif fl and fl>=4 and not old or cl in('apartments','dormitory') and not old: st=STY['panel']
            elif cl in('retail','commercial','office','supermarket','school','university','hospital','kindergarten','transportation','sports_centre','parking') and not old: st=STY['modern']
            elif not cl and A>900 and not old: st=STY['industrial']
            if old and fl and fl>6: fl=4   # v historickém jádru jde o chybný údaj v mapě
            if not fl:
                fl={1:3 if A>70 else 2,0:2 if A>65 else 1,2:5,3:2,4:1,5:3 if A>500 else 2,6:3,7:5}[st]
                if cl in('retail','supermarket'): fl=1.6
            fh={1:3.7,2:2.9,3:3.6,4:2.6,5:3.5,6:4.5}.get(st,3.0)
            eave=fl*fh+(.7 if st in(1,2,5,0) else 0)
            if nm=='Vodárenská věž': eave=40
            elif st==6 and not x['height']: eave=8 if A<150 else 13
            flat_def=st in(2,3,5) or st==4 and (A<70) or cl=='roof' or wid>26
            kind=sh or ('flat' if flat_def else ('hipped' if (x['seed']%100<(22 if st!=1 else 12)) else 'gabled'))
            if nm in('Bílá věž','Vodárenská věž'): kind='pyramidal'
            if kind in('half_hipped','mansard','gambrel','saltbox','round','skillion'): kind={'half_hipped':'hipped','mansard':'hipped','skillion':'flat','round':'gabled'}.get(kind,'gabled')
            slope={1:.95,0:.82,6:1.25,4:.6}.get(st,.6);maxh={1:7.5,0:5.5,6:15,4:3}.get(st,5)
            rh=x['roof_height']; base=x['min_height'] or 0; tot=x['height']
            gab=np.zeros((0,3),int);rv=rf=None;ph=0
            me=measure(p) if not tot and not base else None
            if me and me[1]>2.1 and not(st==4 and me[1]>9):
                edge,top,med,spread=me;half=max(wid/2,1)
                if not sh: kind='flat' if (top-edge<1.3 or st in(2,3,5) and top-med<2.2 or wid>34) else ('hipped' if kind=='hipped' or rect<=.86 else 'gabled')
                if kind=='flat': eave=max(med,2.2)
                elif kind in('gabled','hipped'):
                    rr=clamp((top-edge)*1.35,1.2,min(half*1.5,16 if st==6 else 9));rh=rr;eave=max(top-rr,2.1)
                else: eave=max(top-(rh or 3),2.2)
                if st in(0,1,2,5): fl=max(1,round((eave-.4)/fh))
            else: me=None
            if kind in('onion','dome','pyramidal') and A<400:
                ph=rh or (3 if kind!='pyramidal' else max(3,math.sqrt(A)*(1.1 if st in(6,7) else .5)))
                if kind=='pyramidal':
                    e=np.asarray(p.exterior.coords)[:-1];n=len(e);rv=np.vstack([np.c_[e,np.zeros(n)],[c.x,c.y,ph]]);rf=np.array([[i,(i+1)%n,n] for i in range(n)])
                else: rv,rf=dome(p,ph,kind=='onion')
            elif kind in('gabled','hipped','pyramidal'):
                if rh: slope=rh/max(wid/2,1);maxh=rh
                if rect>.86 and not p.interiors:
                    rv,rf,gab,ph,cc=rect_roof(p,'hipped' if kind=='hipped' else 'gabled',slope,maxh); p=S.geometry.polygon.orient(Polygon(cc))
                else:
                    try: rv,rf,ph=pitched(p,min(slope,1.3),maxh)
                    except Exception: rv=None
            if rv is None: rv,rf=tri(p);rv=np.c_[rv,np.zeros(len(rv))];ph=0;kind='flat'
            if tot: eave=max(tot-(ph if kind!='flat' else 0),base+.3)
            # střešní trojúhelníky normálou vzhůru
            q=rv[rf];nz=(q[:,1,0]-q[:,0,0])*(q[:,2,1]-q[:,0,1])-(q[:,1,1]-q[:,0,1])*(q[:,2,0]-q[:,0,0])
            if kind not in('onion',): rf=np.where((nz<0)[:,None],rf[:,::-1],rf)
            rings=[np.asarray(p.exterior.coords)[:-1]]+[np.asarray(r.coords)[:-1] for r in p.interiors]
            if len(rv)>65000 or sum(map(len,rings))>65000: continue
            out.append(dict(c=(c.x,c.y),base=base,eave=eave,st=st,flat=kind=='flat',fc=hexc(x['facade_color']),rc=hexc(x['roof_color']),fl=int(round(fl)),seed=x['seed'],rings=[r-[c.x,c.y] for r in rings],rv=rv-[c.x,c.y,0],rf=rf,gab=gab,A=A,nm=nm))
    return out
def buildings():
    B=[];K=('class','num_floors','roof_shape','height','min_height','roof_height','facade_color','roof_color')
    parts=[]
    for x in T('building_part'):
        g=geo(x)
        if not g.centroid.within(AREA) or x['is_underground']: continue
        d={k:x.get(k) for k in K};d.update(g=g,nm=name(x),seed=int(hashlib.md5(x['id'].encode()).hexdigest()[:4],16));parts.append(d)
    pt=S.STRtree([S.make_valid(p['g']) for p in parts]); 
    for x in T('building'):
        g=geo(x)
        if x['is_underground'] or not g.centroid.within(AREA): continue
        d={k:x.get(k) for k in K};d.update(g=g,nm=name(x),seed=int(hashlib.md5(x['id'].encode()).hexdigest()[:4],16))
        G=S.make_valid(g);c=[i for i in pt.query(G) if pt.geometries[i].representative_point().within(G)]
        if c:
            for i in c:
                parts[i]['par']=x['class']
                for k in('facade_color',): parts[i][k]=parts[i][k] or x.get(k)
            if S.union_all([pt.geometries[i] for i in c if not parts[i]['min_height']]).area>.7*G.area: continue
        B.append((d,False))
    B+=[(p,True) for p in parts]
    with Pool(4) as P: R=[b for r in P.imap(one,B,chunksize=300) for b in r]
    return R
def dump(fn,arrs):
    """jeden .bin + popis: jméno -> [offset, typ, počet]"""
    m={};o=0
    with open(OUT+fn+'.bin','wb') as f:
        for k,a in arrs.items():
            a=np.ascontiguousarray(a); f.write(b'\0'*(-o%4));o+=-o%4
            m[k]=[o,a.dtype.str[1:],a.size];f.write(a.tobytes());o+=a.nbytes
    return m
def i32(a,s=100): return np.round(np.asarray(a,float)*s).astype(np.int32)
def i16(a,s=100): return np.clip(np.round(np.asarray(a,float)*s),-32767,32767).astype(np.int16)
def main():
    os.makedirs(OUT,exist_ok=True);M={}
    R=buildings();print('budov',len(R),'plochých',sum(b['flat'] for b in R),'medián okapu',np.median([b['eave'] for b in R]),flush=True)
    M['buildings']=dump('buildings',dict(
        c=i32([b['c'] for b in R]).ravel(),
        z=i16([min(zat(*(b['rings'][0]+b['c']).T))-.2 for b in R]),
        base=np.array([b['base']*100 for b in R],np.uint16),eave=np.array([b['eave']*100 for b in R],np.uint16),
        st=np.array([b['st']+(16 if b['flat'] else 0) for b in R],np.uint8),fl=np.array([min(b['fl'],255) for b in R],np.uint8),seed=np.array([b['seed'] for b in R],np.uint16),
        fc=np.array([b['fc'] for b in R],np.uint32),rc=np.array([b['rc'] for b in R],np.uint32),
        nr=np.array([len(b['rings']) for b in R],np.uint8),rl=np.array([len(r) for b in R for r in b['rings']],np.uint16),
        rp=i16(np.vstack([r for b in R for r in b['rings']])).ravel(),
        nv=np.array([len(b['rv']) for b in R],np.uint16),rv=i16(np.vstack([b['rv'] for b in R])).ravel(),
        nf=np.array([len(b['rf']) for b in R],np.uint16),ng=np.array([len(b['gab']) for b in R],np.uint8),
        ri=np.vstack([np.vstack([b['rf'],b['gab']]) for b in R]).astype(np.uint16).ravel()))
    bt=S.STRtree([Polygon(b['rings'][0]+b['c']) for b in R if len(b['rings'][0])>2])
    # --- voda
    W=[];WL=[]
    for x in T('water'):
        g=geo(x)
        if x['class'] in('wastewater','swimming_pool','fish_pass','spring'): continue
        for p in polys(S.intersection(S.make_valid(g),AREA)):
            if p.area>250: W.append(p)
        if x['subtype'] in('stream','canal') or x['class'] in('stream','ditch','canal','drain'):
            WL+=lines(S.intersection(g,AREA))
    WU=S.make_valid(S.simplify(S.union_all(W),.4)); WP=[p for p in polys(WU) if p.area>250]
    # --- plochy
    LU={'grass':1,'garden':1,'park':1,'village_green':1,'pitch':2,'playground':3,'pedestrian':4,'plaza':4,'cemetery':1,'golf_course':1,'track':5,'flowerbed':1,'dog_park':1,'meadow':6,'farmland':7,'allotments':6,'forest':8,'wood':8,'scrub':6,'grassland':6,'residential':9,'industrial':10,'retail':10,'commercial':10,'garages':10,'construction':7,'greenfield':6,'brownfield':6,'railway':11,'wetland':6,'farmyard':10,'school':9,'university':9,'kindergarten':9,'beach':3}
    L=[];forests=[];greens=[];resid=[]
    src=[(x,x['class']) for x in T('land_use')+T('land')]+[(x,'parking') for x in T('infrastructure') if x['class']=='parking']
    for x,cl in src:
        k=5 if cl=='parking' else LU.get(cl)
        if not k: continue
        for p in polys(S.intersection(S.make_valid(geo(x)),AREA)):
            if p.area<12: continue
            L.append((k,p))
            if k==8: forests.append(p)
            if cl in('park','garden','cemetery','grass'): greens.append(p)
            if k==9: resid.append(p)
    from PIL import Image,ImageDraw
    TW=4096;TH_=int(TW*(Y1-Y0)/(X1-X0)); im=Image.new('L',(TW,TH_),12);dr=ImageDraw.Draw(im); wm=Image.new('L',(TW,TH_),0);dw=ImageDraw.Draw(wm)
    px=lambda c:[((a-X0)/(X1-X0)*TW,(Y1-b)/(Y1-Y0)*TH_) for a,b in c]
    rank={9:0,10:1,7:2,6:3,8:4,11:4,1:5}
    for k,p in sorted([l for l in L if l[0] in rank],key=lambda l:(rank[l[0]],-l[1].area)): dr.polygon(px(p.exterior.coords),fill=k)
    for p in WP:
        dw.polygon(px(p.exterior.coords),fill=255)
        for r in p.interiors: dw.polygon(px(r.coords),fill=0)
    lut={12:(118,121,88),9:(121,122,96),10:(134,131,120),7:(133,118,84),6:(112,120,72),8:(66,78,48),11:(112,104,96),1:(98,116,64)}
    a=np.asarray(im);rgb=np.zeros((*a.shape,3),np.uint8)
    for k,c in lut.items(): rgb[a==k]=c
    rgb=np.asarray(Image.fromarray(rgb).convert('RGB'))
    n=gaussian_filter(rng.normal(size=(TH_//8,TW//8)),3);n/=n.std();n=np.asarray(Image.fromarray(n.astype(np.float32)).resize((TW,TH_),Image.BILINEAR))
    rgb=np.clip(rgb*(1+.06*n[...,None]),0,255).astype(np.uint8)
    wm.save(OUT+'water.png')
    # plochy rozřezané přesně na trojúhelníky terénu
    def drape(ps,kinds):
        V=[];K=[]
        for p,k in zip(ps,kinds):
            a,b,c,d=p.bounds;i0,i1=int((a-X0)//CELL),int((c-X0)//CELL);j0,j1=int((b-Y0)//CELL),int((d-Y0)//CELL)
            S.prepare(p);cells=[]
            for i in range(max(i0,0),min(i1,NX-2)+1):
                for j in range(max(j0,0),min(j1,NY-2)+1):
                    x=X0+i*CELL;y=Y0+j*CELL
                    cells+=[Polygon([(x,y),(x+CELL,y),(x,y+CELL)]),Polygon([(x+CELL,y),(x+CELL,y+CELL),(x,y+CELL)])]
            if not cells: continue
            q=np.array(cells);ins=S.contains(p,q)
            for c in q[ins]: t=np.asarray(c.exterior.coords)[:3];V.append(t);K.append(k)
            r=q[~ins];r=r[S.intersects(p,r)]
            for g in S.intersection(p,r):
                for s in polys(g):
                    if s.area<.05: continue
                    v,t=tri(S.geometry.polygon.orient(s));V+=list(v[t]);K+=[k]*len(t)
        return np.array(V),np.array(K,np.uint8)
    wt=S.STRtree(WP)
    rings=[S.geometry.polygon.orient(p) for p in WP]; rr=[np.asarray(r.coords)[:-1] for p in rings for r in [p.exterior,*p.interiors]]
    wv,_=drape(WP,[0]*len(WP));print('voda tri',len(wv))
    M['water']=dump('water',dict(p=i32(wv).ravel(),rl=np.array([len(r) for r in rr],np.uint16),rp=i32(np.vstack(rr)).ravel()))
    # --- ulice
    WID=dict(motorway=10,trunk=9,primary=8.5,secondary=7.5,tertiary=7,residential=5.6,living_street=5,unclassified=5.5,service=3.6,pedestrian=5,footway=2,path=1.4,cycleway=2.4,steps=2,track=2.6,unknown=3)
    CID={c:i for i,c in enumerate(['motorway','trunk','primary','secondary','tertiary','residential','unclassified','living_street','service','pedestrian','footway','cycleway','path','steps','track','unknown','rail','stream'])}
    rl=[];rp=[];rc=[];rb=[];ro=[];E=[];rgeo=[];names={}
    seg=T('segment')
    for x in seg:
        g=geo(x);cl=x['class'] or 'unknown';rail=x['subtype']=='rail'
        if x['subtype'] not in('road','rail'): continue
        if rail and cl in('subway',): continue
        br=False;tun=False
        for f in (x.get('road_flags') or [])+(x.get('rail_flags') or []):
            v=f['values'] or [];br|='is_bridge' in v;tun|='is_tunnel' in v
        one_=any(a['access_type']=='denied' and (a['when'] or {}).get('heading')=='backward' and not (a['when'] or {}).get('mode') for a in x.get('access_restrictions') or [])
        if not rail and cl in WID and cl not in('footway','path','cycleway','steps','track','unknown'): E.append((g,cl,one_))
        if tun: continue
        for l in lines(S.intersection(S.simplify(g,.15),AREA)):
            rl.append(len(l.coords));rp.append(np.asarray(l.coords));rc.append(16 if rail else CID.get(cl,15));rb.append(br);ro.append(one_);rgeo.append((l,WID.get(cl,3) if not rail else 3))
    for l in WL:
        l=S.simplify(l,.4)
        for q in lines(l.difference(WU)):
            if q.length>8: rl.append(len(q.coords));rp.append(np.asarray(q.coords));rc.append(17);rb.append(False);ro.append(False)
    M['roads']=dump('roads',dict(n=np.array(rl,np.uint16),p=i32(np.vstack(rp)).ravel(),c=np.array(rc,np.uint8),b=np.array(rb,np.uint8),o=np.array(ro,np.uint8)))
    print('ulic',len(rl),flush=True)
    # --- stromy, lampy, lavičky, trolejové sloupy
    rt=S.STRtree([l.buffer(w/2+.8,cap_style='flat') for l,w in rgeo])
    pts=[];kinds=[]
    def add(P,k,check=True):
        P=np.asarray(P,float).reshape(-1,2)
        if not len(P): return
        P=P[(P[:,0]>X0+5)&(P[:,0]<X1-5)&(P[:,1]>Y0+5)&(P[:,1]<Y1-5)]
        if check and len(P):
            q=S.points(P);bad=np.zeros(len(P),bool)
            for t,d in((bt,1.8),(rt,.3),(wt,1.5)): bad[t.query(q,predicate='dwithin',distance=d)[0]]=True
            P=P[~bad]
        pts.extend(P);kinds.extend([k]*len(P))
    from scipy.ndimage import maximum_filter
    C2=NDSM.copy();sm=gaussian_filter(C2,.8);pk=(maximum_filter(sm,size=5)==sm)&(C2>3.2)&(C2<38)
    J,I=np.nonzero(pk);hh=C2[J,I];Q=np.c_[X0+I+.5,Y0+J+.5]
    om=np.asarray(Image.open(os.path.join(OUT,'../orto/all.webp')).convert('RGB')).astype(int)
    oc=om[np.clip(((Y1-Q[:,1])/(Y1-Y0)*om.shape[0]).astype(int),0,om.shape[0]-1),np.clip(((Q[:,0]-X0)/(X1-X0)*4096).astype(int),0,4095)]
    ok=(oc[:,1]>=oc[:,0]-3)&(oc[:,1]>oc[:,2]);Q=Q[ok];hh=hh[ok];sp_=S.points(Q);bad=np.zeros(len(Q),bool)
    for t,d in((bt,1.2),(wt,.1)): bad[t.query(sp_,predicate='dwithin',distance=d)[0]]=True
    major=S.STRtree([l.buffer(w/2-.6) for (l,w),c in zip(rgeo,rc) if c<9 or c==16]);bad[major.query(sp_,predicate='within')[0]]=True
    sq=np.hypot(Q[:,0]-16,Q[:,1]+22);bad|=(sq<14)|(sq<66)&(hh<5)
    Q=Q[~bad];hh=hh[~bad];fr=np.zeros(len(Q),bool);fr[S.STRtree(forests).query(S.points(Q),predicate='within')[0]]=True
    print('naměřených stromů',len(Q),'z toho v lese',fr.sum())
    far=np.hypot(*Q.T);pr=np.where(fr,.30,1.)*np.clip(2600/(far+200),.35,1);keep=rng.random(len(Q))<pr*min(1,62000/pr.sum());Q=Q[keep];hh=hh[keep];fr=fr[keep]
    pts=list(Q);kinds=list(np.where(fr,1,0));TH=np.clip(hh*6,0,255).astype(np.uint8)
    pts=np.array(pts);kinds=np.array(kinds,np.uint8);print('stromů',len(pts))
    M['trees']=dump('trees',dict(p=i32(pts,10).ravel(),k=kinds,s=rng.integers(0,255,len(pts)).astype(np.uint8),h=TH))
    lamps=[geo(x).centroid.coords[0] for x in T('infrastructure') if x['class']=='street_lamp']
    have=cKDTree(np.array(lamps)) if lamps else None;gen=[]
    for l,cid,w in [(l,c,w) for (l,w),c in zip(rgeo,rc)]:
        if cid in(1,2,3,4,5,6,7,9) and l.length>15:
            for i,d in enumerate(np.arange(14,l.length,34)):
                p=np.array(l.interpolate(d).coords[0]);q=np.array(l.interpolate(min(d+1,l.length)).coords[0]);t=q-p
                if np.hypot(*t)<.1: continue
                t/=np.hypot(*t);s=1 if i%2 else -1;p=p+np.array([-t[1],t[0]])*s*(w/2+1)
                if have.query(p)[0]>22 and X0<p[0]<X1 and Y0<p[1]<Y1 and (resid or True): gen.append(p)
    gen=np.array(gen);keep=bt.query(S.points(gen),predicate='dwithin',distance=60)[0];gen=gen[np.unique(keep)]
    # prostředek náměstí není v OSM osvětlený: kruh lamp kolem kašny (odhad)
    ring=np.array([[16+r*math.cos(a),-22+r*math.sin(a)] for r,n in((25,8),(48,12)) for a in np.arange(n)*2*math.pi/n])
    lp=np.vstack([lamps,gen,ring]);lp=lp[(lp[:,0]>X0)&(lp[:,0]<X1)&(lp[:,1]>Y0)&(lp[:,1]<Y1)];print('lamp',len(lp),'z toho zmapovaných',len(lamps))
    M['lamps']=dump('lamps',dict(p=i32(lp,10).ravel()))
    # --- MHD: trasy po skutečných ulicích
    node={};N=[];I=[];J=[];C=[]
    def nid(c):
        k=(round(c[0]*10),round(c[1]*10))
        if k not in node: node[k]=len(N);N.append(c)
        return node[k]
    F=dict(motorway=.9,trunk=.85,primary=.85,secondary=.85,tertiary=.9,residential=1.25,unclassified=1.1,living_street=1.8,service=1.7,pedestrian=4)
    for g,cl,on in E:
        for l in lines(g):
            cc=np.asarray(S.segmentize(l,12).coords);ids=[nid(c) for c in cc]
            for a,b in zip(ids,ids[1:]):
                d=math.dist(N[a],N[b])*F.get(cl,1.3)+.01;I.append(a);J.append(b);C.append(d)
                if on: d=d*12+60   # protisměr jen jako nouze (vyhrazené pruhy BUS)
                I.append(b);J.append(a);C.append(d)
    N=np.array(N);
    order=np.argsort(-np.array(C));d={};[d.__setitem__((I[k],J[k]),C[k]) for k in order]
    G=csr_matrix((list(d.values()),([a for a,_ in d],[b for _,b in d])),shape=(len(N),)*2);kt=cKDTree(N)
    norm=lambda s:re.sub(r'[^a-zá-ž0-9]','',s.lower().replace('české budějovice','').replace('–','-'))
    ST={}
    for x in T('infrastructure'):
        if x['class'] in('bus_stop','stop_position','platform') and name(x):
            ST.setdefault(norm(name(x)),[]).append(geo(x).centroid.coords[0])
    mh=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'mhd.json')));LN=[];miss=set();cache={}
    AL={'skuherského':'skuherského'};inner=box(X0+40,Y0+40,X1-40,Y1-40)
    keys=sorted(ST)
    def find(n):
        k=norm(n.lower().replace('nám.','náměstí').replace('obch.','obchodní').replace('rozc.','rozcestí'))
        if k in ST: return ST[k]
        z=[q for q in keys if len(k)>5 and (q.endswith(k) or k.endswith(q) and len(q)>5)]
        return ST[z[0]] if z else None
    def leg(cs):
        key=tuple(tuple(c) for c in cs)
        if key in cache: return cache[key]
        cost=[{c:(0,None) for c in cs[0]}];pred=[]
        for a,b in zip(cs,cs[1:]):
            D,P=dijkstra(G,indices=a,return_predecessors=True,limit=14000);row={}
            for c in b: row[c]=min((cost[-1][s_][0]+D[i,c],s_) for i,s_ in enumerate(a))
            cost.append(row);pred.append((a,P))
        e=min(cost[-1],key=lambda c:cost[-1][c][0])
        if not math.isfinite(cost[-1][e][0]): cache[key]=None;return None
        full=[]
        for k in range(len(cs)-1,0,-1):
            s_=cost[k][e][1];a,P=pred[k-1];r=[e];n=e
            while n!=s_: n=P[a.index(s_),n];r.append(n)
            full.append(r[::-1]);e=s_
        co=[N[full[-1][0]]];dist=[0.];L_=0.
        for r in full[::-1]:
            g=np.asarray(LineString(N[r]).simplify(.7).coords) if len(r)>1 else N[r]
            for q in g[1:]: L_+=math.dist(co[-1],q);co.append(q)
            dist.append(L_)
        cache[key]=(np.array(co),dist);return cache[key]
    vmax=[]
    for p in mh['patterns']:
        cand=[]
        for n in p['stops']:
            q=find(n);q=[c for c in q or [] if inner.contains(Point(c))]
            if not find(n): miss.add(n)
            cand.append(sorted(set(kt.query(np.array(q))[1].tolist())) if q else None)
        ix=[i for i,c in enumerate(cand) if c]
        if len(ix)<2: continue
        r=leg([cand[i] for i in ix])
        if not r: print('nespojitá trasa',p['line'],p['stops'][0],p['stops'][-1]);continue
        co,dist=r
        off=p['off'][0];kmh=max((b-a)/max(1,off[j]-off[i])*.06 for a,b,i,j in zip(dist,dist[1:],ix,ix[1:]));vmax.append((round(kmh),p['line'],p['stops'][ix[0]],p['stops'][ix[-1]]))
        LN.append(dict(line=p['line'],kind=p['kind'],to=p['stops'][-1],path=np.round(co,1).ravel().tolist(),stops=[[p['stops'][i],round(q,1)] for i,q in zip(ix,dist)],off=[[o[i] for i in ix] for o in p['off']],trips=[[a+0,b,c] for a,b,c in p['trips']]))
    print('tras MHD',len(LN),'z',len(mh['patterns']),'bez polohy:',sorted(miss));print('nejrychlejší úseky km/h',sorted(vmax,reverse=True)[:12])
    allst=[(name(x),geo(x).centroid.coords[0]) for x in T('infrastructure') if x['class']=='bus_stop']
    allst=[[n or '',round(p[0],1),round(p[1],1)] for n,p in allst if X0<p[0]<X1 and Y0<p[1]<Y1]
    lab=[[b['nm'],round(b['c'][0]),round(b['c'][1]),round(b['eave'])] for b in R if b['nm'] and b['A']>50]
    (H*100).round().astype(np.int16).tofile(OUT+'terrain.bin')
    json.dump(dict(bounds=[X0,X1,Y0,Y1],cell=CELL,nx=NX,ny=NY,baseAlt=BASE,origin=[LON0,LAT0],bins=M,mhd=dict(source=mh['source'],start=mh['start'],services=mh['services'],lines=LN),stops=allst,labels=lab),open(OUT+'city.json','w'),ensure_ascii=False,separators=(',',':'))
if __name__=='__main__': main()
