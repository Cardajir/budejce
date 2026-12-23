# Stáhne výřez Českých Budějovic z Overture Maps (S3) do /tmp/ov. Použití: python tools/fetch_overture.py buildings/building ...
import sys,re,io,urllib.request,urllib.parse,time
from concurrent.futures import ThreadPoolExecutor as T
import pyarrow as pa, pyarrow.parquet as pq, pyarrow.compute as pc
H='https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/'
R='release/2026-12-16.0/'
W,S,E,N=14.40,48.935,14.54,49.015
def get(url,rng=None):
    for i in range(5):
        try:
            q=urllib.request.Request(url,headers={'Range':rng} if rng else {})
            with urllib.request.urlopen(q,timeout=60) as r: return r.read()
        except Exception as e:
            err=e; time.sleep(1+i)
    raise err
class F(io.RawIOBase):
    def __init__(s,k,size): s.u=H+urllib.parse.quote(k,safe='/='); s.n=size; s.p=0; s.tail=get(s.u,f'bytes={max(0,size-600000)}-{size-1}'); s.t0=max(0,size-600000)
    def readable(s): return True
    def seekable(s): return True
    def tell(s): return s.p
    def seek(s,o,w=0): s.p=o if w==0 else (s.p+o if w==1 else s.n+o); return s.p
    def read(s,n=-1):
        if n<0:n=s.n-s.p
        if n==0:return b''
        a=s.p; s.p+=n
        if a>=s.t0: return s.tail[a-s.t0:a-s.t0+n]
        return get(s.u,f'bytes={a}-{a+n-1}')
def ls(p):
    out=[];tok=''
    while 1:
        x=get(H+'?list-type=2&prefix='+urllib.parse.quote(p)+(('&continuation-token='+urllib.parse.quote(tok)) if tok else '')).decode()
        out+=[(k,int(z)) for k,z in re.findall(r'<Key>([^<]*)</Key>.*?<Size>(\d+)</Size>',x,re.S)]
        m=re.search(r'<NextContinuationToken>([^<]*)',x)
        if not m:return out
        tok=m[1]
def one(a):
    k,z=a
    f=pq.ParquetFile(F(k,z)); md=f.metadata; sc=[md.schema.column(i).path for i in range(md.num_columns)]
    ix={c:sc.index('bbox.'+c) for c in('xmin','xmax','ymin','ymax')}
    rg=[]
    for g in range(md.num_row_groups):
        st={c:md.row_group(g).column(i).statistics for c,i in ix.items()}
        if any(v is None for v in st.values()) or (st['xmin'].min<=E and st['xmax'].max>=W and st['ymin'].min<=N and st['ymax'].max>=S): rg.append(g)
    if not rg: return None
    t=f.read_row_groups(rg); b=t['bbox']
    g=lambda n:pc.struct_field(b,n)
    m=pc.and_(pc.and_(pc.less_equal(g('xmin'),E),pc.greater_equal(g('xmax'),W)),pc.and_(pc.less_equal(g('ymin'),N),pc.greater_equal(g('ymax'),S)))
    t=t.filter(m); return t if len(t) else None
for a in sys.argv[1:]:
    th,ty=a.split('/'); t0=time.time(); fs=[x for x in ls(f'{R}theme={th}/type={ty}/') if x[1]>0]
    with T(24) as ex: r=[x for x in ex.map(one,fs) if x is not None]
    if not r: print(a,'0 rows',len(fs),'files',flush=True); continue
    t=pa.concat_tables(r,promote_options='permissive'); pq.write_table(t,f'/tmp/ov/{ty}.parquet'); print(a,len(t),'rows',len(fs),'files',round(time.time()-t0),'s',flush=True)
