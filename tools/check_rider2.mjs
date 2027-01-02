// Kontrola provozu bez prohlížeče: kolik vozidel se překrývá, jak se zpožďují autobusy a kde vznikají zácpy.
// node tools/check_overlap.mjs hodina sekundy zrychlení x y okruh den   (EX=bus-bus vypíše příklady, JAM=1 kdo na koho čeká)
// Jezdci na kole jsou zapnutí při 20 °C, KOLA=0 je vypne, KOLA=3 nastaví 3 °C.
// Potřebuje three: npm i --no-save three@0.186.0
import fs from 'fs';import {Mhd} from '../web/mhd.js';import {Traffic,overlap} from '../web/traffic.js';import {oddLane} from '../web/lanes.js';import {Decks} from '../web/bridges.js';import {Cyclists,riding} from '../web/cyclists.js';
const D=new URL('../web/data/',import.meta.url),NET=JSON.parse(fs.readFileSync(new URL('net.json',D))),M=JSON.parse(fs.readFileSync(new URL('mhd.json',D))),JN=JSON.parse(fs.readFileSync(new URL('junctions.json',D)));NET.lane=JN.lane;NET.bar=JN.bar;
const [hh='7.5',secs='240',sp='1',cx='0',cyy='0',reach='1800',day='21']=process.argv.slice(2);
let sd=7;Math.random=()=>(sd=sd*16807%2147483647)/2147483647;
const mhd=new Mhd(M,oddLane(NET)),tr=new Traffic(NET,1100);mhd.tr=tr;
// výšky mostů, aby si vozidla na mostě a pod ním nepřekážela
const bin=n=>{const b=fs.readFileSync(new URL(n,D));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},C=JSON.parse(fs.readFileSync(new URL('city.json',D))),HT=new Int16Array(bin('terrain.bin')),NX=C.nx,NY=C.ny,X0=C.bounds[0],Y0=C.bounds[2],CELL=C.cell;
const ground=(x,y)=>{const fx=Math.min(NX-1.001,Math.max(0,(x-X0)/CELL)),fy=Math.min(NY-1.001,Math.max(0,(y-Y0)/CELL)),i=fx|0,j=fy|0,u=fx-i,v=fy-j,k=j*NX+i;return(HT[k]*(1-u)*(1-v)+HT[k+1]*u*(1-v)+HT[k+NX]*(1-u)*v+HT[k+NX+1]*u*v)/100};
const decks=new Decks(JSON.parse(fs.readFileSync(new URL('bridges.json',D))),bin('fine.bin'),new Int16Array(bin('level.bin')),{X0,Y0,CELL,NX,NY,ground});tr.zat=(x,y,h)=>decks.at(x,y,h)??decks.land(x,y);
// jezdci na kole kolem místa kamery
const rb=Object.fromEntries(Object.entries(C.bins.roads).map(([k,[o,t,n]])=>{const b=bin('roads.bin');return[k,new({i4:Int32Array,u2:Uint16Array,u1:Uint8Array})[t](b,o,n)]})),KT=+(process.env.KOLA??20),cy=KT?new Cyclists({tr,mhd,roads:rb,zat:(x,y,h)=>tr.zat(x,y,h),mobile:false}):null,K={n:0,st:0,jam:0,v:0,max:0,far:0};if(cy&&process.env.KN){cy.cap=+process.env.KN;cy.R=+(process.env.KR||900)}

// kolo před autobusem (A=bus) a kolo, které kolmo přejíždí rušnou ulici (A=kriz); po každém pokusu se zkusí jiné místo
const me={len:2,ped:1,rider:1,v:4,x:0,y:0,h:0,off:false};me.box={l:1.9,w:.8,o:me};me.boxes=[me.box];const put=(x,y,h)=>{me.x=me.box.x=x;me.y=me.box.y=y;me.h=me.box.h=h},pen=(a,b)=>overlap(a,b,b.x-a.x,b.y-a.y);tr.isl=JN.isl;
const A=process.env.A||'bus',V=+(process.env.V||4),big=tr.E.filter(e=>e.c>1&&e.c<6&&e.L>50&&e.flow>3000&&Math.hypot(e.mx,e.my)<2000);let s=+hh*3600,T=0,b=null,Dd=0,tgt=null,n=0;const R={pokusy:0,hit:0,hitJede:0,blk:0,pred:0,min:9,brzda:0,dup:0,zpomalil:0,vv:0},dt=.1,ps=new Set,dn=new Set;mhd.live({y:2026,m:12,d:+day,s},0);
for(let k=0;k<+secs/dt;k++){s+=dt;const live=mhd.live({y:2026,m:12,d:+day,s},dt).slice(0,150);
 if(k>100&&T<=0){T=A=='bus'?45:14;R.pokusy++;if(A=='bus'){const c=live.filter(b=>b.v>5&&b.F>50&&!dn.has(b.id)&&b.l.len-b.F>500&&!b.off);b=c[n++*7%c.length];if(b){dn.add(b.id);Dd=b.F+28}}else{const e=big[n++*13%big.length],q=tr.pos(e,e.L/2,0);tgt=[q[0],q[1],q[2]+(n%2?1:-1)*Math.PI/2];Dd=-e.hw-25}}
 T-=dt;if(k>100){let p;if(A=='bus'&&b){const u=mhd.at(b.l,Dd),w=mhd.at(b.l,Dd+1),h=Math.atan2(w[1]-u[1],w[0]-u[0]),o=+(process.env.O||.9);p=[u[0]+Math.sin(h)*o,u[1]-Math.cos(h)*o,h]}else if(tgt)p=[tgt[0]+Math.cos(tgt[2])*Dd,tgt[1]+Math.sin(tgt[2])*Dd,tgt[2]];
  if(p){me.v=Math.min(V,me.v+.3);const h=tr.hits({x:p[0],y:p[1],h:p[2],l:2.2,w:1},me);if(h&&h.o.seed==null&&Math.hypot(me.x-p[0],me.y-p[1])<3){me.v=0;R.blk++}else{put(...p);Dd+=me.v*dt}let m=9;for(const e of tr.near(me.x,me.y))m=Math.min(m,tr.proj(e,me.x,me.y)[0]-e.hw);me.off=m>.2;if(A!='bus'&&T<13.9&&Dd>30)T=0}}
 const fresh=T>(A=='bus'?44:13.5);tr.region(me.x,me.y,700,s/3600,false);const old=new Map([...tr.cars,...live].map(c=>[c,c.v]));tr.step(dt,live.concat([me]),me.x,me.y);if(k<100)continue;
 for(const c of[...tr.cars,...live]){if(Math.hypot(c.x-me.x,c.y-me.y)>40||Math.abs(c.box.z-me.box.z)>2.2)continue;if(c.ps&&!ps.has(c)){ps.add(c)}for(const q of c.boxes||[c.box]){if(pen(me.box,q)){if(!fresh){R.hit++;if(c.v>.1)R.hitJede++}}const C=Math.cos(q.h),S=Math.sin(q.h),x=q.x-me.x,y=q.y-me.y;if(Math.cos(q.h-me.h)>.8&&Math.abs(x*C+y*S)<q.l/2+1&&c.v>me.v+.5&&ps.has(c)){R.min=Math.min(R.min,Math.abs(y*C-x*S)-q.w/2-.4);if(!c.cnt){c.cnt=1;R.pred++;if(c.boxes)R.predBus=(R.predBus||0)+1}}}
  const o=old.get(c);if(o!=null&&o-c.v>.85&&!fresh){R.brzda++;if(R.brzda<6)console.log('prudce',c.boxes?'bus':'auto',o.toFixed(1),c.v.toFixed(1),'D',Dd.toFixed(1),'vzdál',Math.hypot(c.x-me.x,c.y-me.y).toFixed(1),'by',c.by===me?'kolo':c.by?'vůz':'-')}if(c.by===me)R.zpomalil++}
 const L=[];for(const c of[...tr.cars,...live])if(Math.hypot(c.x-me.x,c.y-me.y)<120)for(const q of c.boxes||[c.box])L.push(q);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(L[i].o!==L[j].o&&Math.abs(L[i].z-L[j].z)<2.2&&pen({...L[i],l:L[i].l-.4,w:L[i].w-.4},{...L[j],l:L[j].l-.4,w:L[j].w-.4}))R.vv++}
R.min=+R.min.toFixed(2);console.log(A,'V',V,JSON.stringify(R));
