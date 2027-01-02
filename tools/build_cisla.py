import json,array,math,re
# Skutečná čísla domů z mapy OSM (uzly podniků a obrysy domů s addr:housenumber) přiřazená k domům v buildings.bin; výstup cisla.json
import sys
D='/home/user/budejce/web/data/'
m=json.load(open(D+'city.json'))['bins']['buildings'];raw=open(D+'buildings.bin','rb').read()
def g(k):
  o,t,n=m[k];a=array.array({'i4':'i','u2':'H','i2':'h','u1':'B','u4':'I'}[t[-2:]]);a.frombytes(raw[o:o+n*a.itemsize]);return a
c,nr,rl,rp,st,seed=map(g,('c','nr','rl','rp','st','seed'))
d=json.load(open(D+'detail.json'));sh={}
for s in d['shops']: sh.setdefault(s[0],[]).append(s)
R=[];ri=p=0
for i in range(len(nr)):
  n=rl[ri];R.append([(c[2*i]/100+rp[2*(p+k)]/100,c[2*i+1]/100+rp[2*(p+k)+1]/100) for k in range(n)]);
  for k in range(nr[i]): p+=rl[ri];ri+=1
def ins(x,y,P):
  r=False
  for k in range(len(P)):
    a,b=P[k],P[k-1]
    if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]: r=not r
  return r
K=math.cos(math.radians(48.97475))*111320
out={};bad=0
for f in('furn','bld'):
  for e in json.load(open(f'/tmp/osm/{f}.json'))['elements']:
    t=e.get('tags',{});h=t.get('addr:housenumber')
    if not h: continue
    if 'lat' in e: la,lo=e['lat'],e['lon']
    else:
      q=e['geometry'];la=sum(a['lat'] for a in q)/len(q);lo=sum(a['lon'] for a in q)/len(q)
    x,y=(lo-14.4741)*K,(la-48.97475)*111200
    i=next((i for i in range(len(nr)) if abs(c[2*i]/100-x)<80 and abs(c[2*i+1]/100-y)<80 and ins(x,y,R[i])),None)
    if i is None: bad+=1;continue
    out.setdefault(i,set()).add(h)
import collections
if 0:print(len(out),bad,sum(len(v)>1 for v in out.values()),collections.Counter((st[i]&15,i in sh) for i in out))

L=[]
for i,v in sorted(out.items()):
  if len(v)>1: continue   # dvě různá čísla v jednom obrysu: nevíme, které kam patří
  h=re.match(r'^(\d+)(?:/(\d+[a-zA-Z]?))?$',next(iter(v)))
  if h and (h[2] or len(h[1])>2): L.append([i,h[1],re.sub('\\D','',h[2]) if h[2] and h[2].isdigit() else ''])
json.dump(dict(d=L),open(sys.argv[1],'w'),separators=(',',':'));print(len(L))
