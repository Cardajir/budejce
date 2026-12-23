"""Stáhne oficiální jízdní řády z CIS JŘ (portal.cisjr.cz) a uloží linky MHD České Budějovice do tools/mhd.json."""
import zipfile,io,csv,json,os,collections,datetime as D,urllib.request
ICO='25166115'; START,END=D.date(2026,12,1),D.date(2027,12,31)
SRC={'JDF':'https://portal.cisjr.cz/pub/draha/mestske/JDF.zip','BUS':'https://portal.cisjr.cz/pub/JDF/JDF.zip'}; TMP='/tmp/jdf/'
def load():
    os.makedirs(TMP,exist_ok=True);out=[]
    for f,u in SRC.items():
        if not os.path.exists(TMP+f+'.zip'): urllib.request.urlretrieve(u,TMP+f+'.zip')
        z=zipfile.ZipFile(TMP+f+'.zip')
        for a in z.namelist():
            if not a.lower().endswith('.zip'): continue
            y=zipfile.ZipFile(io.BytesIO(z.read(a)));m={k.lower():k for k in y.namelist()}
            if 'dopravci.txt' not in m or ICO.encode() not in y.read(m['dopravci.txt']): continue
            out.append({k[:-4]:[r for r in csv.reader(io.StringIO(y.read(v).decode('cp1250','replace').replace(';\r\n','\r\n').replace(';\n','\n'))) if r] for k,v in m.items() if k.endswith('.txt')})
    return out
def dt(s): return D.date(int(s[4:]),int(s[2:4]),int(s[:2])) if s else None
def hol(d):
    y=d.year;a=y%19;b,c=divmod(y,100);e=(19*a+b-b//4-((b-(b+8)//25+1)//3)+15)%30;l=(32+2*(b%4)+2*(c//4)-e-c%4)%7;m=(a+11*e+22*l)//451;t=e+l-7*m+114;E=D.date(y,t//31,t%31+1)
    return (d.month,d.day) in {(1,1),(5,1),(5,8),(7,5),(7,6),(9,28),(10,28),(11,17),(12,24),(12,25),(12,26)} or d in(E-D.timedelta(2),E+D.timedelta(1))
def runs(d,day):
    fx={r[0]:r[1] for r in d['pevnykod']};ck=collections.defaultdict(list)
    for r in d.get('caskody',[]): ck[r[1]].append((r[4],dt(r[5]),dt(r[6]) or dt(r[5])))
    o=[]
    for s in d['spoje']:
        c=[fx.get(x) for x in s[2:12] if x];w=day.isoweekday();h=hol(day);days=[x for x in c if x in('X','+') or x in list('1234567')]
        ok=not days or any((x=='X' and w<6 and not h) or (x=='+' and (w==7 or h)) or x==str(w) for x in days)
        k=ck[s[1]];inn=lambda t:any(a and a<=day<=b for q,a,b in k if q==t)
        if any(q=='1' for q,_,_ in k) and not inn('1'): ok=False
        if any(q=='3' for q,_,_ in k): ok=inn('3')
        if inn('2'): ok=True
        if inn('4'): ok=False
        if ok:o.append(s[1])
    return o
def main():
    P=load();days=[START+D.timedelta(i) for i in range((END-START).days+1)];by=collections.defaultdict(list)
    for d in P: by[d['linky'][0][0]].append(d)
    svc={};pat={}
    for ln,vs in sorted(by.items()):
        # pro každý den nejnovější platná verze, při shodě výluková
        use=collections.defaultdict(list)
        for q in days:
            v=[d for d in vs if dt(d['linky'][0][13])<=q<=dt(d['linky'][0][14])]
            if v: use[id(max(v,key=lambda d:(dt(d['linky'][0][13]),d['linky'][0][5])))].append(q)
        for d in vs:
            if id(d) not in use: continue
            on=collections.defaultdict(set)
            for q in use[id(d)]:
                for t in runs(d,q): on[t].add((q-START).days)
            names={r[0]:', '.join(x for x in r[1:4] if x) for r in d['zastavky']};rows=collections.defaultdict(list)
            for r in d['zasspoje']: rows[r[1]].append(r)
            num=str(int(ln[-3:]))
            for t,o in on.items():
                S=[]
                for r in sorted(rows[t],key=lambda r:int(r[2])*(1 if int(t)%2 else -1)):
                    x=r[11] if r[11].strip().isdigit() else r[10]
                    if not x.strip().isdigit(): continue
                    m=int(x[:2])*60+int(x[2:])
                    if S and m<S[-1][1]: m+=1440
                    S.append((names[r[3]],m))
                if len(S)<2: continue
                b=sum(1<<i for i in o);s=svc.setdefault(b,len(svc))
                k=(num,d['linky'][0][4],tuple(n for n,_ in S));p=pat.setdefault(k,dict(off={},trips=set()))
                f=p['off'].setdefault(tuple(m-S[0][1] for _,m in S),len(p['off']));p['trips'].add((S[0][1],f,s))
    n=len(days);hexa=lambda b:''.join('%x'%sum(((b>>(i+j))&1)<<j for j in range(4)) for i in range(0,n,4))
    json.dump(dict(source='CIS JŘ (portal.cisjr.cz), řády DPMČB platné v letech 2026 a 2027',start=str(START),services=[hexa(b) for b in svc],
        patterns=[dict(line=k[0],kind=k[1],stops=k[2],off=list(p['off']),trips=sorted(p['trips'])) for k,p in pat.items()]),open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'mhd.json'),'w'),ensure_ascii=False,separators=(',',':'))
    print('tras',len(pat),'provozních kalendářů',len(svc),'spojů',sum(len(p['trips']) for p in pat.values()))
if __name__=='__main__': main()
