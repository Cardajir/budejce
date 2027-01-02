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
// kolo hráče jede po skutečných ulicích: MODE=red stojí na červenou, MODE=run nikdy nezastaví, MODE=stop každých 40 s na 25 s zastaví; V rychlost, OFF odstup od kraje
const V=+(process.env.V||5),OFF=+(process.env.OFF||.9),MODE=process.env.MODE||'red',pen=(a,b)=>overlap(a,b,b.x-a.x,b.y-a.y);
const JNI=JN.isl;tr.isl=JNI;const big=tr.E.filter(e=>e.c>1&&e.c<7&&e.L>60&&Math.hypot(e.mx,e.my)<+(process.env.RR||1500)&&e.flow>1500);let e=big[+(process.env.E0||11)%big.length],es=5,hist=[];
const me={len:2,ped:1,rider:1,v:V,x:0,y:0,h:0,off:false};me.box={l:1.9,w:.8,o:me};me.boxes=[me.box];
const put=(x,y,h)=>{me.x=me.box.x=x;me.y=me.box.y=y;me.h=me.box.h=h};
const at=(e,s)=>{const q=tr.pos(e,s,0),o=e.one?0:e.half+e.sh,r=e.hw-OFF-o,sx=Math.sin(q[2]),c=Math.cos(q[2]);return[q[0]+sx*r,q[1]-c*r,q[2]]};
if(process.env.RR)void 0;let q=at(e,es);put(...q);const S={hit:0,hit2:0,vv:0,pass:0,bus:0,low:0,min:9,honk:0,brake:0,stuck:0,blk:0,dist:0,ps:0,gapmin:99},near=new Map(),ex=[];const dt=.1;let s=+hh*3600,wait=0;
mhd.live({y:2026,m:12,d:+day,s},0);
for(let k=0;k<+secs/dt;k++){s+=dt;const live=mhd.live({y:2026,m:12,d:+day,s},dt).slice(0,150);
 tr.region(me.x,me.y,700,s/3600,false);
 // jezdec
 if(k>100){const red=MODE!='run'&&e.stop!=null&&es<e.stop&&e.stop-es<3+me.v&&tr.light(e.X,e.g)<2;let want=red||MODE=='stop'&&(k*dt)%40<25?0:V;me.v+=Math.max(-5.5*dt,Math.min(2*dt,want-me.v));let ns=es+me.v*dt,ne=e;if(ns>=e.L){const o=tr.out[e.to].filter(f=>f!=e.rev&&f.c<8);const o2=o.length?o:tr.out[e.to];ns-=e.L;ne=o2[Math.random()*o2.length|0];if(!ne){ne=big[k%big.length];ns=5}}
  const p=at(ne,ns),dx=p[0]-me.x,dy=p[1]-me.y,d=Math.hypot(dx,dy);let nx=p[0],ny=p[1],nh=p[2];if(d>me.v*dt+.05&&d<25){const m=(me.v*dt*1.05);nx=me.x+dx/d*m;ny=me.y+dy/d*m;nh=Math.atan2(dy,dx);if(d>1)ns=Math.max(ne===e?es:0,ns-me.v*dt*.5)}
  const pr={x:nx,y:ny,h:nh,l:2.3,w:1};const h=tr.hits(pr,me);if(h&&h.o.seed==null){me.v=0;S.blk++;}else{S.dist+=Math.hypot(nx-me.x,ny-me.y);put(nx,ny,nh);e=ne;es=ns}}
 const old=new Map([...tr.cars,...live].map(c=>[c,c.v]));
 tr.step(dt,live.concat([me]),me.x,me.y);if(tr.honk){S.honk++;tr.honk=null}
 if(k<100)continue;
 if(me.v>.5)S.mv=(S.mv||0)+1;
 for(const c of[...tr.cars,...live]){if(Math.hypot(c.x-me.x,c.y-me.y)>40)continue;if(Math.abs(c.box.z-me.box.z)>2.2)continue;const B=c.boxes||[c.box];
  for(const b of B){if(pen(me.box,b)){S.hit++;if(c.v>.1)S.hit2++;if(ex.length<8&&c.v>.1)ex.push(['hit',k,c.v.toFixed(1),me.v.toFixed(1),c.boxes?'bus':'car'].join(' '))}
   const dx=b.x-me.x,dy=b.y-me.y,C=Math.cos(b.h),T=Math.sin(b.h),u=dx*C+dy*T,m=-dx*T+dy*C,cs=Math.cos(b.h-me.h);if(cs>.8&&Math.abs(u)<b.l/2+1){const gp=Math.abs(m)-b.w/2-.4;if(c.v>me.v+.5&&me.v>=0&&c.v>1.5){const n=near.get(c)||{g:9,bus:!!c.boxes,ps:0,k};n.g=Math.min(n.g,gp);n.ps|=c.ps||0;n.L=(m*-1).toFixed(1);near.set(c,n)}}}
  if(c.ps)S.ps++;const o=old.get(c);if(o!=null&&o-c.v>.85)S.brake++;}
 // překryvy vozidel navzájem
 const A=[];for(const c of[...tr.cars,...live])if(Math.hypot(c.x-me.x,c.y-me.y)<150)for(const b of c.boxes||[c.box])A.push(b);for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++)if(A[i].o!==A[j].o&&Math.abs(A[i].z-A[j].z)<2.2&&pen({...A[i],l:A[i].l-.3,w:A[i].w-.3},{...A[j],l:A[j].l-.3,w:A[j].w-.3})){S.vv++;if(ex.length<16)ex.push('vv '+k+' ps'+(A[i].o.ps||0)+(A[j].o.ps||0))}
}
const N=[...near.values()];console.log(MODE,'V',V,'OFF',OFF,JSON.stringify(S),'předjelo',N.length,'s vybočením',N.filter(n=>n.ps).length,'bus',N.filter(n=>n.bus).length,'min s vyb.',Math.min(9,...N.filter(n=>n.ps).map(n=>n.g)).toFixed(2),'bez',N.filter(n=>!n.ps).map(n=>n.g.toFixed(1)+'@'+n.k+(n.bus?'b':'')).slice(0,14).join(' '));if(ex.length)console.log(ex.join('\n'));
