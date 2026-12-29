// Kontrola provozu bez prohlížeče: kolik vozidel se překrývá, jak se zpožďují autobusy a kde vznikají zácpy.
// node tools/check_overlap.mjs hodina sekundy zrychlení x y okruh den   (EX=bus-bus vypíše příklady, JAM=1 kdo na koho čeká)
// Jezdci na kole jsou zapnutí při 20 °C, KOLA=0 je vypne, KOLA=3 nastaví 3 °C.
// Potřebuje three: npm i --no-save three@0.186.0
import fs from 'fs';import {Mhd} from '../web/mhd.js';import {Traffic} from '../web/traffic.js';import {oddLane} from '../web/lanes.js';import {Decks} from '../web/bridges.js';import {Cyclists,riding} from '../web/cyclists.js';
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
const dir=(q,w)=>Math.atan2(q[1]-w[1],q[0]-w[0]);
const pose=b=>b.parts.map((q,i)=>[...q,b.boxes[i].l,2.5]);
const pen=(a,b)=>{let m=9;for(const h of[a[2],a[2]+Math.PI/2,b[2],b[2]+Math.PI/2]){const c=Math.cos(h),s=Math.sin(h),r=q=>Math.abs(Math.cos(q[2]-h))*q[3]/2+Math.abs(Math.sin(q[2]-h))*q[4]/2,p=r(a)+r(b)-Math.abs((b[0]-a[0])*c+(b[1]-a[1])*s);if(p<=0)return 0;m=Math.min(m,p)}return m};
const N={},ep={},ex={},wh=new Map();let steps=0,nb=0,nc=0,late=0,maxlate=0,vs=0,st0=0;const dt=.1*(+sp);let s=+hh*3600;const t00=performance.now();
for(let k=0;k<+secs/dt;k++){s+=dt;const p={y:2026,m:12,d:+day,s};const live=mhd.live(p,dt).slice(0,150);for(const b of live){b.pp=pose(b);b.x=b.pp[0][0];b.y=b.pp[0][1];b.h=b.pp[0][2]}
 tr.region(+cx,+cyy,+reach,s/3600,false);const sd1=Math.min(dt,.5),n=Math.ceil(sd1/.12)||1;for(let i=0;i<n;i++)tr.step(sd1/n,cy?live.concat(cy.step(sd1/n,live,+cx,+cyy,+cx,+cyy,[],{act:process.env.KN?99:riding(s/3600,false,KT,false,false),cold:KT<9})):live,+cx,+cyy);
 for(const b of live)b.pp=b.boxes.map(q=>[q.x,q.y,q.h,q.l,2.5]);   // až po kroku, jinak by autobus byl o krok pozadu za auty
 if(k*dt<20||k%5)continue;steps++;nb+=live.length;nc+=tr.cars.length;for(const b of live){late+=b.late||0;maxlate=Math.max(maxlate,b.late||0)}for(const c of tr.cars){vs+=c.v;if(c.v<.3)st0++}
 const V=[];for(const b of live)b.pp.forEach((q,i)=>V.push({q,id:'B'+b.id,b,i}));tr.cars.forEach(c=>V.push({q:[c.x,c.y,c.h,c.len,1.75],id:'C'+(c.id??=(globalThis.CI=(globalThis.CI||0)+1)),c}));
 if(cy)for(const c of cy.list){V.push({q:[c.x,c.y,c.h,1.9,.8],id:'K'+c.no,k:c});K.n++;K.v+=c.v;if(c.v<.2)K.st++;K.max=Math.max(K.max,c.jam)}
 const G=new Map();for(const v of V){const c=Math.floor(v.q[0]/14)*4096+Math.floor(v.q[1]/14);(G.get(c)||G.set(c,[]).get(c)).push(v)}
 for(const [c,l] of G)for(const a of l)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const b of G.get(c+i*4096+j)||[]){if(a.id>=b.id)continue;const az=(a.k||a.c?(a.k||a.c).box:a.b.boxes[a.i]).z,bz=(b.k||b.c?(b.k||b.c).box:b.b.boxes[b.i]).z;if(Math.abs(az-bz)>2.2)continue;const z=pen(a.q,b.q);if(z<.25)continue;const dh=Math.cos(a.q[2]-b.q[2]),t=(a.k?'kolo':a.b?'bus':'auto')+'-'+(b.k?'kolo':b.b?'bus':'auto')+(dh>.8?' stejný směr':dh<-.8?' proti':' křížem');N[t]=(N[t]||0)+1;(ep[t]??=new Set).add(a.id+b.id);if(z>1)(ep[t+' >1m']??=new Set).add(a.id+b.id);(ex[t]??=[]).length<400&&ex[t].push([a.id,b.id,a.q.map(v=>+v.toFixed(1)).join(' '),b.q.map(v=>+v.toFixed(1)).join(' '),z.toFixed(1),(s/3600).toFixed(4)]);const wk=t+' '+Math.round(a.q[0]/15)*15+','+Math.round(a.q[1]/15)*15;wh.set(wk,(wh.get(wk)||0)+1)}
}
const J=[...mhd.run.values()];console.log("přemístěno",mhd.moved||0,"ztraceno v zácpě",tr.lost||0);console.log(`h=${hh} busů ${(nb/steps).toFixed(0)} aut ${(nc/steps).toFixed(0)} v ${(vs/nc).toFixed(1)} stojí ${(st0/nc*100).toFixed(0)}% zpoždění ø ${(late/nb).toFixed(1)} max ${maxlate.toFixed(0)}  ${((performance.now()-t00)/(+secs/dt)).toFixed(2)} ms/krok`);
if(cy)console.log(`jezdců ${(K.n/steps).toFixed(1)} v ${(K.v/K.n).toFixed(1)} stojí ${(K.st/K.n*100).toFixed(0)}% nejdéle ${K.max.toFixed(0)} s, celkem ${cy.no}`);for(const k of Object.keys(N).sort())console.log(' ',k,'průměr naráz',(N[k]/steps).toFixed(2),'dvojic',ep[k].size,'>1m',ep[k+' >1m']?.size||0);
if(process.env.EX)for(const k in ex)if(k.includes(process.env.EX)){const u=new Set;for(const e of ex[k])if(!u.has(e[0]+e[1])&&u.size<12){u.add(e[0]+e[1]);console.log(k,e.join(' | '))}}
if(process.env.WH)console.log([...wh].sort((a,b)=>b[1]-a[1]).slice(0,25).map(e=>e.join(': ')).join('\n'));
if(process.env.JAM){const all=[...tr.cars,...mhd.run.values()].filter(c=>c.v<.2&&c.by),nm=c=>(c.boxes?'BUS'+c.id+' stand'+c.stand+' F'+c.F?.toFixed(0)+'/'+c.F0?.toFixed(0)+' end'+c.S?.at(-1).toFixed(0)+' k'+c.S?.[c.k].toFixed(0):'c'+c.id+' jam'+c.jam?.toFixed(0))+'@'+[c.x,c.y,c.h].map(v=>v.toFixed(1))+' v'+c.v.toFixed(1),R=new Map();for(const c of all){let o=c,n=0;while(o.by&&o.v<.2&&n++<12)o=o.by;const k=n>12?'cyklus '+nm(o):nm(o)+(o.boxes?'':` s${o.s?.toFixed(0)}/${o.e?.L.toFixed(0)} stop${o.e?.stop?.toFixed(0)} y${o.e?.yield?.toFixed(0)} w${o.w?.toFixed(0)}`);R.set(k,(R.get(k)||0)+1)}console.log([...R].sort((a,b)=>b[1]-a[1]).slice(0,12).map(e=>e[1]+' čeká na '+e[0]).join('\n'))}
if(process.env.JAM)for(const b of mhd.run.values())if(b.jam>12)console.log('zaseklý',b.id,'jam',b.jam.toFixed(0),'lat',b.lat.toFixed(1),b.lt.toFixed(1),'wall',b.wall?.toFixed(1),'by',b.by?.id,'v',b.v,'F',b.F.toFixed(0),[b.x,b.y,b.h].map(v=>v.toFixed(1)).join());
