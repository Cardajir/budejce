import * as T from 'three';
import {MapControls} from 'three/addons/controls/MapControls.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import{treeGeometries,treeMaterials}from'./trees.js';
const $=i=>document.getElementById(i), clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const Q=new URLSearchParams(location.search), TEST=Q.has('test'), MOBILE=matchMedia('(pointer:coarse)').matches;
const step=()=>new Promise(r=>setTimeout(r,0));
// ---------- načtení
let done=0;const TOTAL=16e6;
async function get(u){const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const rd=r.body.getReader(),c=[];let n=0;for(;;){const{done:d,value:v}=await rd.read();if(d)break;c.push(v);n+=v.length;done+=v.length;$('lp').style.width=clamp(done/TOTAL*80,0,80)+'%'}const b=new Uint8Array(n);let o=0;for(const x of c){b.set(x,o);o+=x.length}return b.buffer}
const img=async u=>createImageBitmap(new Blob([await get(u)]),{imageOrientation:'flipY'});
const TY={u1:Uint8Array,u2:Uint16Array,u4:Uint32Array,i2:Int16Array,i4:Int32Array};
let C,B={},HT,X0,X1,Y0,Y1,CELL,NX,NY;
function zat(x,y){const fx=clamp((x-X0)/CELL,0,NX-1.001),fy=clamp((y-Y0)/CELL,0,NY-1.001),i=fx|0,j=fy|0,u=fx-i,v=fy-j,k=j*NX+i,a=HT[k],b=HT[k+1],c=HT[k+NX],d=HT[k+NX+1];return(u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v))/100}
// ---------- čas a slunce (Praha)
const PF=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Prague',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
const prague=ms=>{const o={};for(const p of PF.formatToParts(ms))o[p.type]=+p.value;return{y:o.year,m:o.month,d:o.day,s:(o.hour%24)*3600+o.minute*60+o.second}};
let off=0,speed=1,last=Date.now(),simT=Date.now();
const fixed=Q.get('t');if(fixed)simT=+new Date(fixed);
function sun(ms){const r=Math.PI/180,d=ms/864e5-.5+2440588-2451545,M=r*(357.5291+.98560028*d),L=M+r*(1.9148*Math.sin(M)+.02*Math.sin(2*M))+r*102.9372+Math.PI,e=r*23.4397,dec=Math.asin(Math.sin(e)*Math.sin(L)),ra=Math.atan2(Math.sin(L)*Math.cos(e),Math.cos(L)),H=r*(280.16+360.9856235*d)+r*C.origin[0]-ra,f=r*C.origin[1];
 const alt=Math.asin(Math.sin(f)*Math.sin(dec)+Math.cos(f)*Math.cos(dec)*Math.cos(H)),az=Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(f)-Math.tan(dec)*Math.cos(f))+Math.PI;return{alt,az}}
function moon(ms){const r=Math.PI/180,d=ms/864e5-.5+2440588-2451545,L=r*(218.316+13.176396*d),M=r*(134.963+13.064993*d),F=r*(93.272+13.22935*d),e=r*23.4397,l=L+r*6.289*Math.sin(M),b=r*5.128*Math.sin(F),ra=Math.atan2(Math.sin(l)*Math.cos(e)-Math.tan(b)*Math.sin(e),Math.cos(l)),dec=Math.asin(Math.sin(b)*Math.cos(e)+Math.cos(b)*Math.sin(e)*Math.sin(l)),H=r*(280.16+360.9856235*d)+r*C.origin[0]-ra,f=r*C.origin[1];
 return{alt:Math.asin(Math.sin(f)*Math.sin(dec)+Math.cos(f)*Math.cos(dec)*Math.cos(H)),az:Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(f)-Math.tan(dec)*Math.cos(f))+Math.PI}}
const dirOf=s=>new T.Vector3(Math.sin(s.az)*Math.cos(s.alt),Math.sin(s.alt),-Math.cos(s.az)*Math.cos(s.alt));
// ---------- společný shader: lampy, sníh, noc
const U={time:{value:0},night:{value:0},snow:{value:0},wet:{value:0},lampMap:{value:null},bnd:{value:new T.Vector4()},hour:{value:12},tRoof:{value:null},tAsph:{value:null},tCob:{value:null},tGrass:{value:null},tPla:{value:null},waterMap:{value:null},leaf:{value:0},leafCol:{value:new T.Color()}};
const HASH=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
const ORTO=`uniform sampler2D oMap;uniform vec4 oUV;
vec3 orto(vec3 w){vec2 q=(vec2(w.x,-w.z)-bnd.xz)/(bnd.yw-bnd.xz);vec3 c=texture2D(oMap,q*oUV.xy+oUV.zw).rgb;c=pow(c,vec3(1.12))*1.42;float l=dot(c,vec3(.3,.55,.15));float g=smoothstep(.0,.035,c.g-max(c.r*1.02,c.b*1.05));return mix(c,mix(vec3(l)*vec3(1.32,1.1,.74),c,.3),g*(1.-leaf)*.8);}`;
function patch(m,o){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{});
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vW;${o.vd||''}`).replace('#include <begin_vertex>',`#include <begin_vertex>\n${o.v||''}`).replace('#include <project_vertex>',`#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvW=(modelMatrix*q).xyz;}`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vW;uniform float time,night,snow,wet,hour,leaf;uniform vec3 leafCol;uniform vec4 bnd;uniform sampler2D lampMap,tRoof,tAsph,tCob,tGrass,tPla,waterMap;vec3 xE;float xR;${HASH}${o.u?ORTO:''}${o.fd||''}\nvec3 lampL(float h){vec2 q=(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz);return vec3(1.,.66,.34)*texture2D(lampMap,q).r*night*exp(-max(h,0.)/7.);}`)
 .replace('#include <color_fragment>',`#include <color_fragment>\nxE=vec3(0.);xR=.9;{${o.c||''}}`)
 .replace('#include <roughnessmap_fragment>',`float roughnessFactor=xR;`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n${o.n||''}`)
 .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=xE;`)};m.customProgramCacheKey=()=>o.k;return m}
const std=o=>new T.MeshStandardMaterial({roughness:.9,metalness:0,...o});
let scene,cam,ren,ctl,sunL,hemi,skyM,pm,envRT,world;
// ---------- terén a plochy
const NT=16,tiles=[];let baseTex;
function orto(){const W=(X1-X0)/NT,H=(Y1-Y0)/NT;for(let j=0;j<NT;j++)for(let i=0;i<NT;i++)tiles.push({i,j,x0:X0+i*W,x1:X0+(i+1)*W,y0:Y0+j*H,y1:Y0+(j+1)*H,u:{oMap:{value:baseTex},oUV:{value:new T.Vector4(1,1,0,0)}},st:0})}
const tileAt=(x,y)=>tiles[clamp((y-Y0)/(Y1-Y0)*NT|0,0,NT-1)*NT+clamp((x-X0)/(X1-X0)*NT|0,0,NT-1)];
let pend=0;const TX=new Map();   // letecké snímky: c_ celé město, f_ podrobný střed
function stream(){const px=(cam.position.x*.45+ctl.target.x*.55),py=-(cam.position.z*.45+ctl.target.z*.55),up=Math.max(0,cam.position.y-500)*.7,want=new Map();
 for(const t of tiles){t.d=Math.hypot(Math.max(t.x0-px,0,px-t.x1),Math.max(t.y0-py,0,py-t.y1));t.c=`c_${t.i>>1}_${t.j>>1}`;t.f=t.i>3&&t.i<12&&t.j>3&&t.j<12?`f_${t.i}_${t.j}`:null;const a=t.d+up;if(a<2600)want.set(t.c,Math.min(a,want.get(t.c)??1e9));if(t.f&&a<900)want.set(t.f,a*1.6+200)}
 const o=[...want].sort((a,b)=>a[1]-b[1]).slice(0,MOBILE?8:26),keep=new Set(o.map(a=>a[0]));
 for(const[n]of o)if(!TX.has(n)&&pend<4){const e={st:1};TX.set(n,e);pend++;fetch(`orto/${n}.webp`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>createImageBitmap(b,{imageOrientation:'flipY'})).then(b=>{e.t=tex(b,true,false);e.st=2}).catch(()=>{e.st=3}).finally(()=>pend--)}
 if(TX.size>(MOBILE?10:34))for(const[n,e]of TX)if(!keep.has(n)&&e.st==2){for(const t of tiles)if(t.u.oMap.value==e.t){t.u.oMap.value=baseTex;t.u.oUV.value.set(1,1,0,0)}e.t.dispose();e.t.image?.close?.();TX.delete(n)}
 for(const t of tiles){const f=t.f&&TX.get(t.f),c=TX.get(t.c);if(f?.t){t.u.oMap.value=f.t;t.u.oUV.value.set(16,16,-t.i,-t.j)}else if(c?.t){t.u.oMap.value=c.t;t.u.oUV.value.set(8,8,-(t.i>>1),-(t.j>>1))}}}
const tex=(b,s=true,r=true)=>{const t=new T.Texture(b);t.flipY=false;if(s)t.colorSpace=T.SRGBColorSpace;if(r)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=MOBILE?4:8;t.needsUpdate=true;return t};
function terrain(){const sx=(NX-1)/NT,sy=(NY-1)/NT,N=(k,i,j)=>HT[clamp(j,0,NY-1)*NX+clamp(i,0,NX-1)]/100;
 for(const t of tiles){const w=sx+1,h=sy+1,p=new Float32Array(w*h*3),nr=new Float32Array(w*h*3),ix=new Uint16Array(sx*sy*6);
  for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k++){const I=t.i*sx+i,J=t.j*sy+j;p.set([X0+I*CELL,N(0,I,J),-(Y0+J*CELL)],k*3);const v=V3.set(N(0,I-1,J)-N(0,I+1,J),2*CELL,N(0,I,J+1)-N(0,I,J-1)).normalize();nr.set([v.x,v.y,v.z],k*3)}
  for(let j=0,o=0;j<sy;j++)for(let i=0;i<sx;i++,o+=6){const a=j*w+i;ix.set([a,a+1,a+w,a+1,a+w+1,a+w],o)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nr,3));g.setIndex(new T.BufferAttribute(ix,1));
  const m=new T.Mesh(g,patch(std({}),{k:'ter',u:t.u,c:`vec2 q=(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz);if(texture2D(waterMap,q).r>.5)discard;
  vec3 c=orto(vW);float d=length(vW-cameraPosition),near=1.-smoothstep(25.,260.,d);float gr=smoothstep(-.005,.03,c.g-c.b);
  float dt=mix(dot(texture2D(tAsph,vW.xz*.23).rgb,vec3(.333))/.075,dot(texture2D(tGrass,vW.xz*.23).rgb,vec3(.333))/.17,gr);c*=mix(1.,clamp(dt,.45,1.7),near*.75);c*=.94+.12*ns(vW.xz*.21);
  xR=mix(.94,.42,wet*(1.-gr));float s=snow*smoothstep(.0,.25,snow*1.3-ns(vW.xz*.12)*.35)*mix(.62,.96,gr);diffuseColor.rgb=mix(c*mix(1.,.72,wet),vec3(.86,.89,.93),s);xE=diffuseColor.rgb*lampL(0.)*1.05;`}));m.receiveShadow=true;world.add(m)}
 const r=new T.RingGeometry(4300,16000,64,1);r.rotateX(-Math.PI/2);const o=new T.Mesh(r,patch(std({color:0x4d5638}),{k:'far',c:`diffuseColor.rgb*=.75+.5*ns(vW.xz*.004)*ns(vW.xz*.0013+4.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.93),snow*.85);`}));o.position.y=-14;world.add(o)}
const V3=new T.Vector3();
function water(){const w=B.water,n=w.p.length/2,p=new Float32Array(n*3);for(let i=0;i<n;i++){const x=w.p[i*2]/100,y=w.p[i*2+1]/100;p.set([x,zat(x,y)-1.1,-y],i*3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const nr=new Int8Array(n*3);for(let i=0;i<n;i++)nr[i*3+1]=127;g.setAttribute('normal',new T.BufferAttribute(nr,3,true));
 const wm=patch(std({color:0x1d3230,envMapIntensity:1.6}),{k:'wa',c:`xR=mix(.09,.2,smoothstep(60.,900.,distance(vW,cameraPosition)));xE=vec3(1.,.66,.34)*texture2D(lampMap,(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz)).r*night*.10;`,n:`{float d=length(vW-cameraPosition);float a=.045/(1.+d*.018);vec2 q=vW.xz*.55;vec2 e=vec2(.1,0.);float t=time*.5;
 #define WN(p) (ns(p+vec2(t,t*.6))+.5*ns(p*2.3-vec2(t*.8,t)))
 vec3 wn=normalize(vec3((WN(q)-WN(q+e))*a*8.,1.,(WN(q)-WN(q+e.yx))*a*8.));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`});
 const m=new T.Mesh(g,wm);m.receiveShadow=true;world.add(m);
 const P=[],N=[],K=[];let o=0;for(const l of w.rl){for(let i=0;i<l;i++){const a=o+i,b=o+(i+1)%l,ax=w.rp[a*2]/100,ay=w.rp[a*2+1]/100,bx=w.rp[b*2]/100,by=w.rp[b*2+1]/100,L=Math.hypot(bx-ax,by-ay);if(L<.05)continue;const s=Math.max(1,Math.ceil(L/20)),nx=(by-ay)/L,ny=-(bx-ax)/L;
  for(let k=0;k<s;k++){const x=lerp(ax,bx,k/s),y=lerp(ay,by,k/s),u=lerp(ax,bx,(k+1)/s),v=lerp(ay,by,(k+1)/s),h=zat(x,y),H=zat(u,v),q=3.4;
   P.push(x,h-1.9,-y,u,H-1.9,-v,u,H+.02,-v,x,h-1.9,-y,u,H+.02,-v,x,h+.02,-y);for(let z=0;z<6;z++){N.push(-nx,.4,ny);K.push(0)}
   P.push(x,h+.02,-y,u,H+.02,-v,u+nx*q,zat(u+nx*q,v+ny*q)+.03,-(v+ny*q),x,h+.02,-y,u+nx*q,zat(u+nx*q,v+ny*q)+.03,-(v+ny*q),x+nx*q,zat(x+nx*q,y+ny*q)+.03,-(y+ny*q));for(let z=0;z<6;z++){N.push(0,1,0);K.push(1)}}}o+=l}
 const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.setAttribute('normal',new T.Float32BufferAttribute(N,3));b.setAttribute('kd',new T.Float32BufferAttribute(K,1));
 const bm=new T.Mesh(b,patch(std({side:T.DoubleSide}),{k:'bk',u:tiles[0].u0,vd:'attribute float kd;varying float vK;',v:'vK=kd;',fd:'varying float vK;',c:`vec3 st=texture2D(tCob,vec2(vW.x+vW.z,vW.y*1.4)*.3).rgb*1.2;vec3 gr=orto(vW);diffuseColor.rgb=mix(mix(st,gr,vK),vec3(.86,.89,.93),snow*vK*.9);xE=diffuseColor.rgb*lampL(0.)*1.4;`}));bm.receiveShadow=true;world.add(bm)}
// ---------- ulice
const RW=[10,9,8.5,7.5,7,5.6,5.5,5,3.6,5,2,2.4,1.4,2,2.6,3,3.4,2.2],RL=[.2,.2,.19,.18,.17,.15,.15,.14,.12,.12,.1,.11,.08,.12,.07,.09,.21,.05];
const roads=[];
function roadsMesh(){const r=B.roads,P=[],UV=[],K=[],I=[];let o=0,nv=0;
 for(let q=0;q<r.n.length;q++){const n=r.n[q],c=r.c[q],w=RW[c]/2,pts=[];for(let i=0;i<n;i++)pts.push([r.p[(o+i)*2]/100,r.p[(o+i)*2+1]/100]);o+=n;
  if(c<9)roads.push({p:pts,c,o:r.o[q]});if(c>4&&c!=16)continue;
  const d=[pts[0]];for(let i=1;i<n;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),s=Math.ceil(L/12);for(let k=1;k<=s;k++)d.push([lerp(a[0],b[0],k/s),lerp(a[1],b[1],k/s)])}
  let len=0;const s0=nv,lift=RL[c]+(r.b[q]?.12:0);
  for(let i=0;i<d.length;i++){const a=d[Math.max(0,i-1)],b=d[Math.min(d.length-1,i+1)],m=d[i];let dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;if(i)len+=Math.hypot(m[0]-d[i-1][0],m[1]-d[i-1][1]);let f=1;if(i&&i<d.length-1){const e=Math.hypot(m[0]-a[0],m[1]-a[1])||1,cs=Math.abs((m[0]-a[0])/e*dx+(m[1]-a[1])/e*dy);f=1/Math.max(cs,.5)}
   for(const s of[-1,1]){const x=m[0]-dy*w*f*s,y=m[1]+dx*w*f*s;P.push(x,zat(x,y)+lift,-y);UV.push(s*w,len);K.push(c)}
   if(i)I.push(nv-2,nv,nv-1,nv-1,nv,nv+1);nv+=2}
  if(c<10)for(const[e,f]of[[d[0],d[1]],[d[d.length-1],d[d.length-2]]]){if(!f)continue;const t=Math.atan2(e[1]-f[1],e[0]-f[0]),z=nv;P.push(e[0],zat(...e)+lift-.01,-e[1]);UV.push(99,0);K.push(c);nv++;for(let i=0;i<=6;i++){const g=t-Math.PI/2+i*Math.PI/6,x=e[0]+Math.cos(g)*w,y=e[1]+Math.sin(g)*w;P.push(x,zat(x,y)+lift-.01,-y);UV.push(99,0);K.push(c);nv++;if(i)I.push(z,nv-2,nv-1)}}
  if(r.b[q]&&c<17){for(let i=0;i<d.length-1;i++)for(const s of[0,1]){const a=s0+i*2+s,b=a+2,v=[a,b].map(z=>[P[z*3],P[z*3+1],P[z*3+2]]);for(const[z,h]of[[0,.0],[1,.0],[1,-1.1],[0,-1.1]]){P.push(v[z][0],v[z][1]+h,v[z][2]);UV.push(98,0);K.push(c);nv++}I.push(nv-4,nv-3,nv-2,nv-4,nv-2,nv-1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('ruv',new T.Float32BufferAttribute(UV,2));g.setAttribute('kd',new T.Uint8BufferAttribute(K,1));const nr=new Int8Array(nv*3);for(let i=0;i<nv;i++)nr[i*3+1]=127;g.setAttribute('normal',new T.BufferAttribute(nr,3,true));g.setIndex(I);
 const m=new T.Mesh(g,patch(std({side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),{k:'rd',u:tiles[0].u0,vd:'attribute vec2 ruv;attribute float kd;varying vec2 vR;flat varying float vK;',v:'vR=ruv;vK=kd;transformed.y+=(18.-(kd>15.5?1.:kd))*distance(cameraPosition,position)*.000035;',fd:'varying vec2 vR;flat varying float vK;',c:`vec3 a=texture2D(tAsph,vW.xz*.16).rgb;float s=.35,fw=fwidth(vR.x)+.001;float far=smoothstep(.8,.15,fw);vec3 c=a*1.02*(.88+.2*ns(vW.xz*.12));xR=mix(.88,.26,wet);
 if(vK<5.5&&vR.x<50.){float w=vK<.5?5.:vK<1.5?4.5:vK<2.5?4.25:vK<3.5?3.75:vK<4.5?3.5:2.8;float e=abs(vR.x);if(vK<4.5){float cl=smoothstep(.09+fw,.09,e)*step(.5,fract(vR.y/9.))+smoothstep(.07+fw,.07,abs(e-w+.35))*.8;c=mix(c,vec3(.8),clamp(cl,0.,1.)*far*.8*(1.-snow*.6));}c*=1.-.12*smoothstep(.5,.0,abs(e-1.2));}
 else if(vK>6.5&&vK<9.5&&length(vW.xz-vec2(20.,20.))<420.){c=texture2D(tCob,vW.xz*.45).rgb*1.25;s=.45;}
 else if(vK>8.5&&vK<10.5||vK>12.5&&vK<13.5){c=mix(vec3(.42,.41,.39),vec3(.33),step(.93,max(fract(vW.x*1.6),fract(vW.z*1.6)))*far*.5)*(.85+.3*ns(vW.xz*.5));s=.5;}
 else if(vK>10.5&&vK<11.5)c=a*vec3(1.15,.95,.88);
 else if(vK>11.5&&vK<15.5){c=vec3(.42,.36,.27)*(.8+.4*ns(vW.xz));s=.75;xR=.95;}
 else if(vK>15.5&&vK<16.5){c=vec3(.3,.27,.25)*(.6+.8*ns(vW.xz*5.)*far+.2);float sl=step(.6,fract(vR.y/.65))*step(abs(vR.x),1.25)*far;c=mix(c,vec3(.42,.4,.37),sl);float rl=smoothstep(.06+fw,.06,abs(abs(vR.x)-.72));c=mix(c,vec3(.55,.52,.5),rl);xR=mix(.9,.25,rl);}
 else if(vK>16.5){c=vec3(.07,.11,.1);xR=.12;s=0.;}
 vec3 oc=orto(vW);{float mk=smoothstep(.45,.7,c.r);c=vK>15.5?mix(c,oc,.4):mix(mix(c,oc,.62),c,mk);}if(vR.x>97.&&vR.x<98.5)c=vec3(.5,.48,.45);
 diffuseColor.rgb=mix(c,vec3(.84,.87,.91),snow*s);xE=diffuseColor.rgb*lampL(0.)*1.35;`}));m.receiveShadow=true;world.add(m)}
// ---------- budovy
const PAL={0:[0xe9dcc0,0xf0e6d2,0xe3c78f,0xd9d5ca,0xe8b98c,0xcfd6c2,0xf2efe6,0xd8a988,0xe6d3a6,0xc9cfd6],1:[0xf0dcab,0xe9c98c,0xf3e9d4,0xe2b795,0xd6dcc4,0xeed7c4,0xc9d5de,0xf4eedd,0xdfc27e,0xe0a98c],2:[0xe8e1d2,0xd9e0e0,0xf0dfb4,0xe6c6a4,0xcddac6,0xdadada,0xf0e8dc],3:[0xbfc3c4,0xa9b1b6,0xd4d2c8,0xc7bca6,0x9fa9a3],4:[0xc9bda6,0xb3a893,0xd6cfbf,0xa5998a],5:[0xe2ded4,0xcfd3d4,0xe9e4d6,0xc4b9a8,0xb9c4ca],6:[0xf2e9d2,0xeee0bd],7:[0xd9d0bd]};
const RPAL=[0xb4532f,0xa54a2c,0xc0633a,0x8f4a35,0x9c5a40,0xb0603f],RDK=[0x5c5a5a,0x6b5148,0x4c4e52];
const HS={},calm=(c,m,lo=.24)=>{c.getHSL(HS,T.SRGBColorSpace);const warm=HS.h<.11||HS.h>.97;c.setHSL(HS.h,Math.min(HS.s,warm?m:m*.6),clamp(HS.l,lo,.9),T.SRGBColorSpace)};
const chim=[];
function chimneys(){const g=new T.BoxGeometry(1,1,1),m=new T.InstancedMesh(g,patch(std({}),{k:'ch',c:`diffuseColor.rgb*=.8+.35*ns(vW.xy*3.+vW.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85),snow*.35);xE=diffuseColor.rgb*lampL(9.);`}),chim.length),M=new T.Matrix4(),c=new T.Color();chim.forEach(([x,y,r,a,b,k],i)=>{M.makeScale(r*2,b-a,r*1.5);M.setPosition(x,(a+b)/2,-y);m.setMatrixAt(i,M);m.setColorAt(i,c.setRGB(k[0]/255,k[1]/255,k[2]/255,T.SRGBColorSpace))});m.castShadow=true;m.frustumCulled=false;world.add(m)}
async function buildings(){const b=B.buildings,N=b.st.length,TW=(X1-X0)/16,TH=(Y1-Y0)/16,W=16,grid=new Map(),RI=[],RP=[],VI=[],FI=[];let ri=0,rp=0,vi=0,fi=0;
 const nW=new Float64Array(N);
 for(let i=0;i<N;i++){RI.push(ri);RP.push(rp);VI.push(vi);FI.push(fi);let e=0;for(let k=0;k<b.nr[i];k++)e+=b.rl[ri++];rp+=e;nW[i]=e;vi+=b.nv[i];fi+=b.nf[i]+b.ng[i];
  const t=clamp((b.c[i*2]/100-X0)/TW|0,0,15)+W*clamp((b.c[i*2+1]/100-Y0)/TH|0,0,15);(grid.get(t)||grid.set(t,[]).get(t)).push(i)}
 for(const t of tiles)t.mat=buildingMat(t.u);const col=new T.Color();let tn=0;
 for(const[tk,ids]of grid){const mat=tiles[tk].mat;let nv=0,ni=0;for(const i of ids){const r=(b.nf[i]+b.ng[i])*3;nv+=nW[i]*4+r;ni+=nW[i]*6+r}
  const P=new Float32Array(nv*3),NR=new Int8Array(nv*4),CL=new Uint8Array(nv*4),UV=new Float32Array(nv*4),A=new Uint8Array(nv*4),IX=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let v=0,q=0;
  const put=(x,y,z,nx,ny,nz,u,w,l,h,c,a,f)=>{P[v*3]=x;P[v*3+1]=y;P[v*3+2]=z;NR[v*4]=nx*127;NR[v*4+1]=ny*127;NR[v*4+2]=nz*127;CL.set(c,v*4);UV[v*4]=u;UV[v*4+1]=w;UV[v*4+2]=l;UV[v*4+3]=h;A.set(a,v*4);A[v*4+3]=f;v++};
  for(const i of ids){const cx=b.c[i*2]/100,cy=b.c[i*2+1]/100,z=b.z[i]/100,base=z+b.base[i]/100,top=z+b.eave[i]/100,st=b.st[i]&15,flat=b.st[i]&16,sd=b.seed[i],H=top-base;
   const th=Math.hypot(cx+62,cy+44)<27&&st==1,mon=Math.hypot(cx-117,cy-86)<14; // radnice, Černá věž
   const pal=PAL[st];col.setHex(b.fc[i]?b.fc[i]&0xffffff:pal[sd%pal.length]);if(th)col.setHex(0xa9c3da);if(mon&&!b.fc[i])col.setHex(0xb9ae9a);calm(col,.5,st==7||mon?.24:.66);const wc=[col.r*255,col.g*255,col.b*255,255];
   let rc=b.rc[i]?b.rc[i]&0xffffff:flat&&st!=1?[0x77756f,0x66676a,0x8b8880][sd%3]:(st==0&&sd%7==0?RDK[sd%3]:RPAL[(sd>>3)%6]);if(st==6||st==7&&!flat||mon)rc=b.rc[i]?rc:(mon?0x9c4a30:(H<3||b.eave[i]>3000?0x4d6b5e:0x9a4e34));calm(col.setHex(rc),.44);const rcc=[col.r*255,col.g*255,col.b*255,255];
   const a=[mon||st==7?7:st,sd&255,clamp(b.fl[i]||1,1,60)];let o=RP[i];
   for(let k=0;k<b.nr[i];k++){const n=b.rl[RI[i]+k];for(let e=0;e<n;e++){const s=o+e,t=o+(e+1)%n,ax=cx+b.rp[s*2]/100,ay=cy+b.rp[s*2+1]/100,bx=cx+b.rp[t*2]/100,by=cy+b.rp[t*2+1]/100,L=Math.hypot(bx-ax,by-ay);const nx=(by-ay)/(L||1),nz=(bx-ax)/(L||1);
     const mx=(ax+bx)/2-16,my=(ay+by)/2+22,D=Math.hypot(mx,my),ar=st==1&&D<98&&(mx*nx-my*nz)/D<-.6&&H>6?2:0;
     const s0=v;put(ax,base,-ay,nx,0,nz,0,0,L,H,wc,a,ar);put(bx,base,-by,nx,0,nz,L,0,L,H,wc,a,ar);put(bx,top,-by,nx,0,nz,L,H,L,H,wc,a,ar);put(ax,top,-ay,nx,0,nz,0,H,L,H,wc,a,ar);IX.set([s0,s0+1,s0+2,s0,s0+2,s0+3],q);q+=6}o+=n}
   const F=FI[i],V=VI[i],nf=b.nf[i];
   if(!flat&&st<2&&nW[i]*0+Math.hypot(cx,cy)<2600&&b.nv[i]>=6){let mx=0,at_=null;for(let k=0;k<b.nv[i];k++){const w=(V+k)*3;if(b.rv[w+2]>mx){mx=b.rv[w+2];at_=w}}
    if(at_!==null&&mx>120){const m=b.nv[i]==6&&b.rv[(V+4)*3+2]==b.rv[(V+5)*3+2],f=.22+(sd%5)*.13,qx=cx+(m?lerp(b.rv[(V+4)*3],b.rv[(V+5)*3],f):b.rv[at_])/100,qy=cy+(m?lerp(b.rv[(V+4)*3+1],b.rv[(V+5)*3+1],f):b.rv[at_+1])/100,r=.34+(sd%3)*.08,y0=top+mx/100-.9,y1=top+mx/100+.75,cc=sd%3?[150,88,64,255]:[190,182,168,255];
     chim.push([qx,qy,r,y0,y1,cc,a])}}for(let f=0;f<nf+b.ng[i];f++){const g=[];for(let k=0;k<3;k++){const w=(V+b.ri[(F+f)*3+k])*3;g.push([cx+b.rv[w]/100,top+b.rv[w+2]/100,-(cy+b.rv[w+1]/100)])}
     const[p,r,s]=g,ux=r[0]-p[0],uy=r[1]-p[1],uz=r[2]-p[2],wx=s[0]-p[0],wy=s[1]-p[1],wz=s[2]-p[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
     const roof=f<nf,h=Math.hypot(nx,nz);let tx=1,tz=0;if(h>.02){tx=nz/h;tz=-nx/h}const by=h,bx=-nx*ny/(h||1),bz=-nz*ny/(h||1);
     for(const w of g){const u=w[0]*tx+w[2]*tz,vv=h>.02?(w[0]-cx)*bx+w[1]*by+(w[2]+cy)*bz:w[2];if(roof)put(...w,nx,ny,nz,h>.02?u:w[0],vv,flat?1:0,w[1]-z,rcc,a,1);else put(...w,nx,ny,nz,0,w[1]-base,0,H,wc,a,4);IX[q++]=v-1}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(NR,4,true));g.setAttribute('color',new T.BufferAttribute(CL,4,true));g.setAttribute('buv',new T.BufferAttribute(UV,4));g.setAttribute('inf',new T.BufferAttribute(A,4));g.setIndex(new T.BufferAttribute(IX,1));
  const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;world.add(m);if(++tn%30==0){$('lp').style.width=82+tn/grid.size*12+'%';await step()}}}
function buildingMat(u){return patch(std({vertexColors:true}),{k:'bd',u,vd:'attribute vec4 buv;attribute vec4 inf;varying vec4 vB;flat varying vec4 vI;',v:'vB=buv;vI=inf;',fd:'varying vec4 vB;flat varying vec4 vI;float bx(vec2 p,vec2 c,vec2 h,vec2 w){vec2 d=smoothstep(h+w,h-w,abs(p-c));return d.x*d.y;}',c:`
 float st=vI.x,sd=vI.y;vec3 c=diffuseColor.rgb;vec2 fw=fwidth(vB.xy)+1e-4;
 if(vI.w==1.){ if(vB.z<.5){vec3 t=texture2D(tRoof,vB.xy*.3).rgb;float l=dot(t,vec3(.4,.4,.2))/.17;float dt=mix(clamp(l,.45,1.5),1.,smoothstep(.02,.3,max(fw.x,fw.y)));vec3 fn=normalize(cross(dFdx(vW),dFdy(vW)));if(st<6.5)c=mix(c*.8,orto(vW),.88*smoothstep(.38,.55,abs(fn.y)));c*=mix(1.,dt,.7);}else{if(st<5.5)c=mix(c*.7,orto(vW),.9);xR=mix(.93,.4,wet);}c*=mix(1.,.75,wet);
  c=mix(c,vec3(.88,.91,.95),snow*(vB.z<.5?.86:.95));xE=c*lampL(vB.w)*.5;
 }else{
  float H=vB.w,L=vB.z,v=vB.y,fl=max(1.,vI.z),fh=H/fl;
  c*=.9+.14*ns(vec2(vB.x*.5+sd,v*.22));if(st!=3.)c*=mix(1.,clamp(dot(texture2D(tPla,vec2(vB.x+sd*.37,v)*.31).rgb,vec3(.333))/.62,.6,1.25),.8*(1.-smoothstep(.01,.12,max(fw.x,fw.y))));c*=1.-.13*smoothstep(H-1.6,H,v)*ns(vec2(vB.x*3.+sd,v*.3));c*=mix(.74,1.,smoothstep(0.,1.6,v+ns(vW.xz)*.6));
  float sp=st==2.?2.9:st==3.?6.:st==5.?2.6:st==1.?2.5:st==6.?5.5:3.1;
  float win=0.,lit=0.;vec3 gl=vec3(.05,.065,.08);
  bool has=L>1.6&&st!=4.&&vI.w!=4.;
  if(st==3.){c*=.9+.1*smoothstep(.2,.3,abs(fract(vB.x*2.2)-.5));}
  if(has){float n=max(1.,floor(L/sp)),cw=L/n,ci=floor(vB.x/cw);vec2 p;p.x=vB.x-(ci+.5)*cw;float row=floor(v/fh);if(st==6.){row=0.;fh=H;}p.y=v-row*fh;row=min(row,fl-1.);
   vec2 h=vec2(.52,.78),ce=vec2(0.,fh*.52);
   if(st==0.){h=vec2(.62,.62);}
   if(st==2.){h=vec2(.95,.68);}
   if(st==3.){h=vec2(cw*.4,.55);ce.y=fh*.7;}
   if(st==5.){h=vec2(cw*.43,fh*.3);ce.y=fh*.55;}
   if(st==6.){h=vec2(.75,H*.27);ce.y=H*.55;}
   if(st==7.){h=vec2(.35,.7);}
   float rn=h1(vec2(ci+sd*1.7,row*3.1+sd));bool skip=(st==0.&&rn<.18)||(st==7.&&(mod(row,2.)<1.||mod(ci,3.)!=1.));
   if(st==2.){float q=mod(ci+sd,4.);if(q<1.&&fl>3.){float in_=bx(p,vec2(0.,fh*.5),vec2(cw*.5-.12,fh*.5-.12),fw);c=mix(c*.8,c*.55,in_);c=mix(c,c*vec3(1.4,1.25,1.05),in_*step(p.y,1.15));h=vec2(.8,.6);ce.y=fh*.62;}
    float sm=max(smoothstep(fw.x+.03,.03,abs(abs(p.x)-cw*.5)),smoothstep(fw.y+.03,.03,min(p.y,fh-p.y)));c*=1.-.16*sm;if(row<.5)c*=.8;}
   if(st==1.){c=mix(c,vec3(.95,.93,.88),.75*smoothstep(H-.75,H-.65,v));c=mix(c,vec3(.93,.9,.84),.5*smoothstep(.12+fw.y,.12,abs(v-fh-.1)));}
   if(vI.w==2.&&row<.5){float ac=max(1.,floor(L/4.4)),aw=L/ac;vec2 q=vec2(vB.x-(floor(vB.x/aw)+.5)*aw,v);float r=aw*.36;float in_=q.y<2.1?step(abs(q.x),r):step(length(vec2(q.x,q.y-2.1)),r);c=mix(c,vec3(.10,.085,.075),in_);xE+=in_*vec3(1.,.66,.36)*night*.22*(1.-q.y/5.);skip=true;}
   else if((st==1.)&&row<.5&&fl>1.5&&sd>90.){h=vec2(cw*.38,fh*.34);ce.y=fh*.42;}
   if(!skip){float fr=bx(p,ce,h+.14,fw)*(st==1.||st==0.?1.:.4);c=mix(c,mix(c,vec3(.95,.94,.9),.7),fr);win=bx(p,ce,h,fw);
    float mu=max(smoothstep(.035+fw.x,.035,abs(p.x-ce.x)),st<1.5?smoothstep(.035+fw.y,.035,abs(p.y-ce.y-h.y*.3)):0.)*smoothstep(.5,.1,fw.x);
    float ev=hour<4.?.05:hour<6.?.12:hour<8.?.42:hour<17.?.25:hour<22.?.52:hour<23.?.32:.14;if(st==3.||st==5.)ev*=.45;if(st>5.5)ev=.0;
    lit=step(1.-ev,rn);float cur=ns(vec2(p.x*3.+rn*40.,rn*9.));vec3 warm=mix(vec3(1.,.62,.28),vec3(1.,.86,.62),h1(vec2(rn,3.)));if(st==3.||st==5.||h1(vec2(rn,8.))>.93)warm=vec3(.8,.92,1.);
    vec3 g=gl*(1.+rn);g=mix(g,vec3(.35,.33,.3),step(.72,h1(vec2(rn,5.)))*.6);c=mix(c,mix(g,vec3(.8),mu*.8),win);xR=mix(.88,.12,win*(1.-mu));
    {float hi=smoothstep(h.y-.24-fw.y,h.y-.16,p.y-ce.y)*win;c*=1.-.6*hi*(1.-night*lit);float sill=bx(p,ce-vec2(0.,h.y+.17),vec2(h.x+.16,.05),fw);c=mix(c,vec3(.8,.79,.76),sill*step(st,2.5)*.8);float dr=smoothstep(h.x+.1,h.x-.2,abs(p.x-ce.x))*smoothstep(1.3,0.,ce.y-h.y-.2-p.y)*step(p.y,ce.y-h.y-.2);c*=1.-.09*dr*ns(vec2(vB.x*9.,sd));}
    xE+=win*(1.-mu)*lit*night*warm*(.35+.65*cur)*(.55+.7*h1(vec2(rn,1.)));}
  }
  if(st==4.&&sd<150.&&L>2.2&&L<4.5){float d=bx(vB.xy,vec2(L*.5,1.05),vec2(min(1.2,L*.4),1.05),fw);c=mix(c,vec3(.32,.3,.28)*(.8+.3*step(.5,fract(v*4.))),d);}
  xE+=c*lampL(v)*1.15;}
 diffuseColor.rgb=c;`})}
// ---------- stromy
const cells=[];
function trees(){const t=B.trees,n=t.k.length,TS=420,W=Math.ceil((X1-X0)/TS),m=new Map();
 const{dec,con}=treeGeometries(),[mat,dep]=treeMaterials(patch,std,U);
 for(let i=0;i<n;i++){const x=t.p[i*2]/10,y=t.p[i*2+1]/10,k=((x-X0)/TS|0)+W*((y-Y0)/TS|0);(m.get(k)||m.set(k,[[],[]]).get(k))[t.k[i]==1&&t.s[i]%5<3||t.k[i]==2&&t.s[i]%5==0?1:0].push([x,y,t.s[i],t.k[i],t.h[i]/6])}
 const M=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);
 for(const sets of m.values())sets.forEach((s,k)=>{if(!s.length)return;const g=k?con:dec,hi=new T.InstancedMesh(g[0],mat,s.length),lo=new T.InstancedMesh(g[1],mat,s.length);let cx=0,cy=0;
  s.forEach(([x,y,r,kd,hh],i)=>{cx+=x;cy+=y;const h=Math.max(hh,3)*1.06,w=Math.min(h,6+h*.55)*(.85+(r%16)/36);M.compose(new T.Vector3(x,zat(x,y)-.1,-y),q.setFromAxisAngle(up,r*2.7),new T.Vector3(w,h,w));hi.setMatrixAt(i,M);lo.setMatrixAt(i,M)});
  hi.castShadow=true;hi.customDepthMaterial=dep;hi.receiveShadow=lo.receiveShadow=true;hi.computeBoundingSphere();lo.boundingSphere=hi.boundingSphere;hi.visible=false;world.add(hi,lo);cells.push({hi,lo,x:cx/s.length,z:-cy/s.length,d:620})})}
// ---------- lampy
let lampPts;
function lamps(){const p=B.lamps.p,n=p.length/2,cv=document.createElement('canvas'),S=2048;cv.width=S;cv.height=S;const c=cv.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,S,S);c.globalCompositeOperation='lighter';
 const rx=26/(X1-X0)*S,ry=26/(Y1-Y0)*S,sp=document.createElement('canvas');sp.width=sp.height=64;const s=sp.getContext('2d'),g=s.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.62)');g.addColorStop(.35,'rgba(255,255,255,.27)');g.addColorStop(1,'rgba(255,255,255,0)');s.fillStyle=g;s.fillRect(0,0,64,64);
 const P=new Float32Array(n*3),TS=500,m=new Map();for(let i=0;i<n;i++){const x=p[i*2]/10,y=p[i*2+1]/10;c.drawImage(sp,(x-X0)/(X1-X0)*S-rx,(Y1-y)/(Y1-Y0)*S-ry,rx*2,ry*2);P.set([x,zat(x,y)+6,-y],i*3);const k=((x-X0)/TS|0)*100+((y-Y0)/TS|0);(m.get(k)||m.set(k,[]).get(k)).push(i)}
 U.lampMap.value=new T.CanvasTexture(cv);U.lampMap.value.anisotropy=4;
 const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));
 lampPts=new T.Points(G,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{night:U.night,px:{value:800}},vertexShader:`uniform float px;varying float f;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float s=px*2.1/-m.z;f=clamp(s/2.2,.12,1.);gl_PointSize=clamp(s,2.2,70.);}`,fragmentShader:`uniform float night;varying float f;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.6)+smoothstep(.22,.1,d);gl_FragColor=vec4(vec3(1.,.72,.42)*a*night*f*.85,1.);}`}));world.add(lampPts);
 const pole=mergeGeometries([new T.CylinderGeometry(.05,.085,6,6,1,true).translate(0,3,0),new T.BoxGeometry(.7,.09,.2).translate(.25,6,0)]),pm=std({color:0x3c4244,metalness:.4}),M=new T.Matrix4();
 for(const l of m.values()){const h=new T.InstancedMesh(pole,pm,l.length);let x=0,z=0;l.forEach((i,k)=>{M.makeRotationY(i*1.7);M.setPosition(P[i*3],P[i*3+1]-6,P[i*3+2]);h.setMatrixAt(k,M);x+=P[i*3];z+=P[i*3+2]});h.visible=false;h.computeBoundingSphere();world.add(h);cells.push({hi:h,x:x/l.length,z:z/l.length,d:650})}}
// ---------- památky dodělané ručně
let xmas;
function landmarks(){const fx=16,fy=-22,y=zat(fx,fy)+.1,st=patch(std({color:0xcfc4ab,side:T.DoubleSide}),{k:'st',c:'diffuseColor.rgb*=.85+.25*ns(vW.xz*2.+vW.y);xE=diffuseColor.rgb*lampL(1.)*1.2;'}),wa=std({color:0x35575a,roughness:.08,envMapIntensity:1.5}),g=new T.Group();
 const add=(ge,m,px=0,py=0,pz=0)=>{const q=new T.Mesh(ge,m);q.position.set(px,py,pz);q.castShadow=q.receiveShadow=true;g.add(q);return q};
 add(new T.CylinderGeometry(9.2,9.6,.35,8),st,0,.17);const rim=add(new T.TorusGeometry(8.2,.42,8,8),st,0,.95);rim.rotation.x=Math.PI/2;rim.rotation.z=Math.PI/8;add(new T.CylinderGeometry(8.3,8.3,.9,8,1,true),st,0,.7);add(new T.CylinderGeometry(8,8,.05,8),wa,0,.95);
 add(new T.LatheGeometry([[0,0],[1.7,0],[1.5,.8],[.8,1.3],[.75,3.4],[1.1,4],[3.1,4.7],[3.3,5],[3,5.1],[.6,4.9],[.5,6.6],[.9,7],[1.2,7.3],[0,7.3]].map(p=>new T.Vector2(...p)),20),st,0,.8);add(new T.CylinderGeometry(3,3,.04,20),wa,0,5.75);
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;add(new T.CapsuleGeometry(.32,1.1,4,8),st,Math.cos(a)*1.5,2.6,Math.sin(a)*1.5);add(new T.SphereGeometry(.24,10,8),st,Math.cos(a)*1.5,3.7,Math.sin(a)*1.5)}
 add(new T.CapsuleGeometry(.4,1.1,4,10),st,0,9.2);add(new T.SphereGeometry(.28,12,8),st,0,10.35);add(new T.SphereGeometry(.62,12,8),st,.6,8.6,.25).scale.set(1.5,.8,.8);
 g.position.set(fx,y,-fy);world.add(g);
 // vánoční strom v adventu
 xmas=new T.Group();const cm=std({color:0x1d3a22,roughness:1});for(const[h,r,z]of[[5,3.6,1.5],[4.6,2.9,4.6],[4.2,2.1,7.6],[3.6,1.3,10.4]]){const q=new T.Mesh(new T.ConeGeometry(r,h,14),cm);q.position.y=z+h/2;q.castShadow=true;xmas.add(q)}
 const L=[];for(let i=0;i<420;i++){const h=i/420,a=i*2.399,r=3.75*(1-h)*(1-.12*((h*4)%1))+.15;L.push(Math.cos(a)*r,1.7+h*12.2,Math.sin(a)*r)}const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(L,3));const lm=lampPts.material.clone();lm.uniforms={night:U.night,px:lampPts.material.uniforms.px};lm.vertexShader=lm.vertexShader.replace('px*2.1','px*.55');xmas.add(new T.Points(lg,lm));xmas.position.set(-9,zat(-9,-2)+.1,2);world.add(xmas);
 // ciferníky Černé věže
 const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');clockTex=new T.CanvasTexture(cv);clockTex.colorSpace=T.SRGBColorSpace;clockC=c;
 const tx=117,ty=86,mt=new T.MeshStandardMaterial({map:clockTex,transparent:true,emissiveMap:clockTex,emissive:0xffffff,emissiveIntensity:0});clockM=mt;const b=B.buildings;let ang=0;
 for(let i=0,rp=0,ri=0;i<b.st.length;i++){let n=0;for(let k=0;k<b.nr[i];k++)n+=b.rl[ri++];if(Math.hypot(b.c[i*2]/100-tx,b.c[i*2+1]/100-ty)<3&&b.eave[i]==4500){let best=0;for(let e=0;e<n;e++){const t=(e+1)%n,dx=(b.rp[(rp+t)*2]-b.rp[(rp+e)*2])/100,dy=(b.rp[(rp+t)*2+1]-b.rp[(rp+e)*2+1])/100;if(Math.hypot(dx,dy)>best){best=Math.hypot(dx,dy);ang=Math.atan2(dy,dx)}}}rp+=n}
 for(let i=0;i<4;i++){const a=ang+i*Math.PI/2,q=new T.Mesh(new T.CircleGeometry(1.9,32),mt),r=6.35;q.position.set(tx+Math.cos(a)*r,zat(tx,ty)+41,-(ty+Math.sin(a)*r));q.rotation.y=Math.PI/2+a;world.add(q)}}
let clockTex,clockC,clockM,clockMin=-1;
function drawClock(s){const m=s/60|0;if(m==clockMin)return;clockMin=m;const c=clockC;c.clearRect(0,0,256,256);c.save();c.translate(128,128);c.fillStyle='#e9e2cf';c.beginPath();c.arc(0,0,124,0,7);c.fill();c.strokeStyle='#8a6a2c';c.lineWidth=9;c.stroke();c.strokeStyle='#1c1712';for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.lineWidth=9;c.beginPath();c.moveTo(0,-108);c.lineTo(0,-86);c.stroke()}for(const[a,l,w]of[[m/720,62,13],[m/60,94,8]]){c.save();c.rotate(a*Math.PI*2);c.lineWidth=w;c.beginPath();c.moveTo(0,12);c.lineTo(0,-l);c.stroke();c.restore()}c.restore();clockTex.needsUpdate=true}
// ---------- vozidla
// em: 1 sklo, 2 světlo, 3 karoserie autobusu, 4 karoserie auta (okna a dveře kreslí shader podle polohy na voze)
const vmat=()=>patch(std({vertexColors:true}),{k:'vh',vd:'attribute float em;varying float vE;varying vec3 vP;varying vec3 vN;',v:'vE=em;vP=position;vN=normal;',fd:'varying float vE;varying vec3 vP;varying vec3 vN;',c:`
 vec3 c=diffuseColor.rgb;xR=.32;float gl=vE>.5&&vE<1.5?1.:0.,y=vP.y;float w=fwidth(y)+.012,wz=fwidth(vP.z)+.012;
 if(vE>2.5&&vE<3.5){c=mix(vec3(.55,.035,.02),vec3(.82,.8,.76),smoothstep(2.5-w,2.5+w,y));c=mix(c,vec3(.82,.8,.76),smoothstep(w,0.,abs(y-1.17)-.05));c=mix(vec3(.03),c,smoothstep(.42-w,.42+w,y));
  if(abs(vN.x)>.6){float q=abs(fract(vP.z/1.45)-.5)*1.45;gl=smoothstep(1.28-w,1.28+w,y)*smoothstep(2.46+w,2.46-w,y)*mix(1.,smoothstep(.035,.035+wz,.725-q),.85);
   if(vP.x<0.){float d=abs(mod(vP.z+1.6,3.9)-1.95);float in_=smoothstep(.62+wz,.62,d)*smoothstep(.5-w,.5+w,y)*smoothstep(2.5+w,2.5-w,y);gl=mix(gl,smoothstep(.03,.03+wz,d)*smoothstep(.58+wz,.58-wz,d),in_);c=mix(c,vec3(.05),in_);}}
  else if(abs(vN.y)<.6)gl=smoothstep(1.15-w,1.15+w,y)*smoothstep(2.62+w,2.62-w,y)*smoothstep(1.18,1.1,abs(vP.x));}
 if(vE>3.5){float sd=abs(vN.x);float top=smoothstep(.93-w,.93+w,y)*smoothstep(1.4+w,1.4-w,y);gl=sd>.6?top*smoothstep(.03,.03+wz,abs(vP.z+.1))*smoothstep(1.62,1.5,abs(vP.z+.35)+(y-.93)*1.05):top*smoothstep(.95,.7,abs(vN.y)*.9);c=mix(vec3(.025),c,smoothstep(.3,.36,y));
  if(sd>.6)c*=1.-.45*smoothstep(wz,0.,min(abs(vP.z+.1),abs(abs(vP.z+.1)-1.)))*step(.35,y);c*=.96;}
 c=mix(c,vec3(.022,.028,.034),gl);xR=mix(xR,.07,gl);
 xE=c*lampL(1.)*1.2;if(vE>.5&&vE<3.5)xE+=gl*vec3(1.,.9,.7)*night*.38;
 if(vE>1.5&&vE<2.5){c=diffuseColor.rgb;xE+=c*(night*2.2+.12);}
 diffuseColor.rgb=c;`});
function box(w,h,d,x,y,z,c,e=0){const g=new T.BoxGeometry(w,h,d).translate(x,y,z).toNonIndexed(),n=g.attributes.position.count,k=new T.Color(c),a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.setAttribute('em',new T.BufferAttribute(new Float32Array(n).fill(e),1));g.deleteAttribute('uv');return g}
function paintV(g,e){g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count;g.deleteAttribute('uv');g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3));g.setAttribute('em',new T.BufferAttribute(new Float32Array(n).fill(e),1));return g}
function wheels(zs,r,w){return zs.flatMap(z=>[-1,1].map(s=>{const g=new T.CylinderGeometry(r,r,.28,12).rotateZ(Math.PI/2).translate(s*w,r,z).toNonIndexed(),n=g.attributes.position.count;g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(.03),3));g.setAttribute('em',new T.BufferAttribute(new Float32Array(n),1));g.deleteAttribute('uv');return g}))}
// osa z = směr jízdy
function busGeo(L,front){const h=L/2,sh=new T.Shape(),r=.3,W=1.17,b0=.38,t0=2.92;sh.moveTo(-W,b0);sh.lineTo(W,b0);sh.lineTo(W,t0-r);sh.quadraticCurveTo(W,t0,W-r*1.3,t0);sh.lineTo(-W+r*1.3,t0);sh.quadraticCurveTo(-W,t0,-W,t0-r);
 const G=[paintV(new T.ExtrudeGeometry(sh,{depth:L-.2,bevelSize:.08,bevelThickness:.1,bevelSegments:2,curveSegments:4}).translate(0,0,-h+.1),3),box(1.7,.26,L*.34,0,3.1,L*.12,0xd8d4cc),box(1.5,.2,L*.16,0,3.06,-L*.28,0xc9c5bd)];
 G.push(...wheels(front?[h-2.4,-h+2]:[-h+2.2],.48,1.13));if(front)G.push(box(1.5,.24,.05,0,2.78,h+.03,0xffa43a,2),box(.35,.2,.06,-.9,.8,h+.03,0xfff1d0,2),box(.35,.2,.06,.9,.8,h+.03,0xfff1d0,2));
 else{G.push(box(.22,.4,.06,-1.05,1.1,-h-.03,0xff1a10,2),box(.22,.4,.06,1.05,1.1,-h-.03,0xff1a10,2),box(2.2,2.3,.9,0,1.75,h+.35,0x26282a));for(const s of[-.32,.32]){const p=box(.05,.05,5.6,s,0,-2.8,0x222222).rotateX(.36).translate(0,3.15,h*.5);G.push(p)}}return mergeGeometries(G)}
const carGeo=(()=>{const sh=new T.Shape([[-2.1,.36],[2.05,.34],[2.12,.62],[1.95,.8],[.95,.95],[.3,1.4],[-.95,1.43],[-1.75,1.02],[-2.12,.96],[-2.16,.6]].map(p=>new T.Vector2(...p)));
 const g=new T.ExtrudeGeometry(sh,{depth:1.6,bevelSize:.05,bevelThickness:.08,bevelSegments:2}).translate(0,0,-.8).rotateY(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*(1-Math.max(0,p.getY(i)-.9)*.36));g.computeVertexNormals();
 return mergeGeometries([paintV(g,4),...wheels([1.32,-1.3],.32,.79),box(.4,.13,.06,-.6,.72,2.12,0xfff1d6,2),box(.4,.13,.06,.6,.72,2.12,0xfff1d6,2),box(.3,.16,.06,-.66,.84,-2.18,0xff140c,2),box(.3,.16,.06,.66,.84,-2.18,0xff140c,2)])})();
let busF,busR,busS,cars,beams;const MAXB=150,NC=MOBILE?500:900;
function vehicles(){const m=vmat();busF=new T.InstancedMesh(busGeo(9.6,true),m,MAXB);busR=new T.InstancedMesh(busGeo(7.4,false),m,MAXB);busS=new T.InstancedMesh(mergeGeometries([busGeo(11.6,true),box(.22,.4,.06,-1.05,1.1,-5.83,0xff1a10,2),box(.22,.4,.06,1.05,1.1,-5.83,0xff1a10,2)]),m,MAXB);cars=new T.InstancedMesh(carGeo,m,NC);
 const bg=new T.PlaneGeometry(4.6,13).rotateX(-Math.PI/2).translate(0,.45,9),bm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{night:U.night},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'uniform float night;varying vec2 u;void main(){float a=smoothstep(.5,.05,abs(u.x-.5))*smoothstep(1.,.6,u.y)*u.y*u.y;gl_FragColor=vec4(vec3(1.,.9,.7)*a*night*.42,1.);}'});
 beams=new T.InstancedMesh(bg,bm,NC+MAXB);for(const v of[busF,busR,busS,cars,beams]){v.frustumCulled=false;v.castShadow=v!=beams;world.add(v)}
 const cl=[0xe8e8e6,0x24272b,0x8c9196,0x9c1f1a,0x27405f,0xc9ccd0,0x4a4e52,0x3d5a46],c=new T.Color();for(let i=0;i<NC;i++)cars.setColorAt(i,c.setHex(cl[i*7%8]));graph();for(let i=0;i<NC;i++)CR.push(spawn())}
const CR=[],node=new Map();let pick=[];
const key=p=>Math.round(p[0]*10)+','+Math.round(p[1]*10);
function graph(){roads.forEach((r,i)=>{let l=0;r.p.forEach((p,k)=>{if(k)l+=Math.hypot(p[0]-r.p[k-1][0],p[1]-r.p[k-1][1]);const q=key(p);(node.get(q)||node.set(q,[]).get(q)).push([i,k])});const w=[3,4,6,5,4,1.1,1,.4,.15][r.c];for(let z=0;z<l*w/90;z++)pick.push(i)})}
const spawn=()=>{const i=pick[Math.random()*pick.length|0],r=roads[i],n=r.p.length,d=r.o||Math.random()<.5?1:-1,k=d>0?Math.random()*(n-1)|0:1+Math.random()*(n-1)|0;return{r:i,k,d,s:0,v:0,h:null}};
const VK=[27,22,15,14,13,9.5,10,5,4];
function drive(c,dt){let g=9;for(;g--;){const r=roads[c.r],a=r.p[c.k],b=r.p[c.k+c.d];if(!b){Object.assign(c,spawn());continue}const L=Math.hypot(b[0]-a[0],b[1]-a[1])||.01,w=VK[r.c]*(.85+(c.j??=Math.random()*.25));c.v+=clamp(w-c.v,-4*dt,2*dt);if(g==8)c.s+=c.v*dt;
  if(c.s<L){const t=c.s/L;c.x=lerp(a[0],b[0],t);c.y=lerp(a[1],b[1],t);const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);if(c.h===null)c.h=ang;let e=ang-c.h;e-=Math.round(e/6.2832)*6.2832;c.h+=e*Math.min(1,dt*5);c.w=r.o?0:RW[r.c]*.25;return}
  c.s-=L;c.k+=c.d;const op=node.get(key(b))||[],end=!r.p[c.k+c.d];if(op.length>1&&(end||Math.random()<.35)){const o=op.filter(([i])=>i!=c.r&&(roads[i].c<8||Math.random()<.1)).flatMap(([i,k])=>[[i,k,1],[i,k,-1]].filter(([i,k,d])=>roads[i].p[k+d]&&!(roads[i].o&&d<0)));if(o.length){[c.r,c.k,c.d]=o[Math.random()*o.length|0];c.v*=.6}else if(end)Object.assign(c,spawn())}else if(end)Object.assign(c,spawn())}}
// ---------- MHD podle jízdního řádu
let LN,T0;const stops=new Map(),DAY=new Map();
function prepMHD(){const M=C.mhd;T0=Date.parse(M.start);LN=M.lines.map(l=>{const p=[];for(let i=0;i<l.path.length;i+=2)p.push([l.path[i],l.path[i+1]]);const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{...l,p,s}});
 for(const l of LN)for(const s of l.stops){const e=stops.get(s[0])||stops.set(s[0],{n:s[0],x:0,y:0,k:0}).get(s[0]),q=at(l,s[1]);e.x+=q[0];e.y+=q[1];e.k++}for(const s of stops.values()){s.x/=s.k;s.y/=s.k}}
const NDAYS=()=>C.mhd.services[0].length*4,runsOn=(s,i)=>parseInt(C.mhd.services[s][i>>2],16)>>(i&3)&1;
// jízdní řád sahá do konce roku 2027, mimo něj se použije stejný den v týdnu
function dayIdx(p,add=0){let i=Math.round((Date.UTC(p.y,p.m-1,p.d)-T0)/864e5)+add;const n=NDAYS()-3;while(i<0)i+=7;while(i>n)i-=7;return i}
function dayTrips(i){if(!DAY.has(i)){if(DAY.size>6)DAY.clear();const o=[];LN.forEach((l,li)=>{for(const[m,f,s]of l.trips)if(runsOn(s,i))o.push({l,li,m,tm:l.off[f]})});DAY.set(i,o)}return DAY.get(i)}
function at(l,d){const s=l.s;d=clamp(d,0,s[s.length-1]);let a=0,b=s.length-1;while(b-a>1){const m=a+b>>1;s[m]<=d?a=m:b=m}const t=(d-s[a])/((s[b]-s[a])||1),p=l.p[a],q=l.p[b]||p;return[lerp(p[0],q[0],t),lerp(p[1],q[1],t)]}
function trips(p){const o=[];for(const[add,ds]of[[0,0],[-1,86400]])for(const t of dayTrips(dayIdx(p,add))){const e=p.s+ds-t.m*60,tm=t.tm,z=tm.length-1;if(e<tm[0]*60-20||e>tm[z]*60+25)continue;const S=t.l.stops;let k=0;while(k<z-1&&e>=tm[k+1]*60)k++;const A=S[k],Z=S[k+1],span=Math.max(20,(tm[k+1]-tm[k])*60),t0=tm[k]*60+(k?Math.min(18,span*.25):0),x=clamp((e-t0)/(tm[k]*60+span-t0),0,1);const g=clamp(x<.12?x*x/.24/.88:x>.88?1-(1-x)**2/.24/.88:(x-.06)/.88,0,1);
  o.push({id:t.li+'-'+t.m+'-'+add,l:t.l,tm,m:t.m,d:lerp(A[1],Z[1],g),next:x<=0?k:k+1,stand:x<=0||x>=1})}return o}
const Mx=new T.Matrix4(),Eq=new T.Quaternion(),Up=new T.Vector3(0,1,0),V1=new T.Vector3(1,1,1),VP=new T.Vector3();
function place(mesh,i,x,y,h,off){x+=Math.sin(h)*off;y-=Math.cos(h)*off;Eq.setFromAxisAngle(Up,h+Math.PI/2);Mx.compose(VP.set(x,zat(x,y)+.24,-y),Eq,V1);mesh.setMatrixAt(i,Mx);return[x,y]}
const zero=new T.Matrix4().makeScale(0,0,0);let live=[],sel=null,follow=false;
function moveBuses(p){live=trips(p).slice(0,MAXB);live.forEach((b,i)=>{const seg=(c,L)=>{const a=at(b.l,c+L/2),z=at(b.l,c-L/2);let h=Math.atan2(a[1]-z[1],a[0]-z[0]);if(a[0]==z[0]&&a[1]==z[1]){const q=at(b.l,c+3),w=at(b.l,c-3);h=Math.atan2(q[1]-w[1],q[0]-w[0])}return[(a[0]+z[0])/2,(a[1]+z[1])/2,h]};const E=b.l.s[b.l.s.length-1],D=clamp(b.d,Math.min(14,E/2),Math.max(E-6,E/2)),f=seg(D,7);[b.x,b.y]=place(b.l.kind=='T'?busF:busS,i,...f,1.75);if(b.l.kind=='T'){place(busR,i,...seg(D-9.2,6),1.75);busS.setMatrixAt(i,zero)}else{busF.setMatrixAt(i,zero);busR.setMatrixAt(i,zero)}place(beams,i,...f,1.75);b.h=f[2]});for(let i=live.length;i<MAXB;i++){busF.setMatrixAt(i,zero);busR.setMatrixAt(i,zero);busS.setMatrixAt(i,zero);beams.setMatrixAt(i,zero)}busS.instanceMatrix.needsUpdate=busF.instanceMatrix.needsUpdate=busR.instanceMatrix.needsUpdate=true}
function moveCars(dt,hr){const den=hr<5?.07:hr<6?.25:hr<9?1:hr<14?.7:hr<18?1:hr<20?.6:hr<22?.35:.18,n=NC*den|0;for(let i=0;i<NC;i++){if(i<n){const c=CR[i];drive(c,dt);if(c.x===undefined){cars.setMatrixAt(i,zero);beams.setMatrixAt(MAXB+i,zero);continue}place(cars,i,c.x,c.y,c.h,c.w);place(beams,MAXB+i,c.x,c.y,c.h,c.w)}else{cars.setMatrixAt(i,zero);beams.setMatrixAt(MAXB+i,zero)}}cars.instanceMatrix.needsUpdate=beams.instanceMatrix.needsUpdate=true}
// ---------- obloha
function sky(){skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sd:{value:new T.Vector3(0,1,0)},alt:{value:.5},cloud:{value:.3},time:U.time,hz:{value:new T.Color()},disc:{value:1},md:{value:new T.Vector3(0,-1,0)},wind:{value:3}},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p;}',fragmentShader:`uniform vec3 sd,hz;uniform float alt,cloud,time,disc,wind;uniform vec3 md;varying vec3 d;${HASH}
 float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*ns(p);p=p*2.03+7.;w*=.5;}return a;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.),day=smoothstep(-.12,.16,alt),mu=dot(v,sd);
 vec3 z=mix(vec3(.006,.009,.02),vec3(.13,.29,.58),day);vec3 c=mix(hz,z,pow(clamp(y,0.,1.),.42));
 float tw=exp(-pow((alt-.01)*7.,2.));c+=tw*vec3(1.,.38,.12)*pow(max(mu*.5+.5,0.),6.)*exp(-y*4.5)*1.1;
 c+=day*vec3(1.,.85,.65)*(pow(max(mu,0.),180.)*.5+pow(max(mu,0.),12.)*.1)*(1.-cloud*.7);c+=disc*day*vec3(30.,26.,20.)*smoothstep(.99985,.99993,mu)*(1.-smoothstep(.6,.95,cloud));
 vec2 s=v.xz/(abs(v.y)+.25)*140.;float st=step(.9975,h1(floor(s)))*smoothstep(.5,.1,length(fract(s)-.5));c+=st*(1.-day)*(1.-cloud)*smoothstep(.02,.3,y)*.9;
 {vec3 e=v-md*dot(v,md);float r=length(e)/.0085;if(dot(v,md)>0.){if(r<1.){vec3 n=normalize(e/.0085-md*sqrt(1.-r*r));float li=smoothstep(-.06,.14,dot(n,sd));c=mix(c,vec3(.95,.93,.86)*(.8+.2*ns(e.xy*700.))*mix(1.1,.75,day),li*mix(1.,.55,day)*(1.-cloud*.8));}c+=vec3(.10,.11,.13)*exp(-r*.35)*(1.-day)*(1.-cloud*.5)*max(0.,-dot(md,sd)*.5+.5);}}
 if(v.y>.0){vec2 q=v.xz/(v.y+.12)*1.5+time*.0008*(1.+wind*.35);float f=smoothstep(.72-cloud*.62,1.02-cloud*.45,fb(q)+.12);vec3 cc=mix(vec3(.035,.032,.036),mix(vec3(.93,.95,.98),vec3(.52,.55,.6),cloud*.8*fb(q*1.7+3.)),day)+tw*vec3(.6,.22,.1)*pow(max(mu*.5+.5,0.),3.);c=mix(c,cc,f*smoothstep(.0,.16,v.y)*.92);}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const m=new T.Mesh(new T.SphereGeometry(10,48,24),skyM);m.frustumCulled=false;m.renderOrder=-1;return m}
let WX={cloud:.35,temp:null,precip:0,snowing:false,depth:0,wind:0,vis:24000,live:false},HR=null,envKey='',skyMesh;
async function weather(){try{const v='temperature_2m,cloud_cover,precipitation,snowfall,snow_depth,visibility,wind_speed_10m,weather_code',r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=48.975&longitude=14.474&hourly=${v}&minutely_15=temperature_2m&past_days=1&forecast_days=3&timeformat=unixtime`,{signal:AbortSignal.timeout(9000)});if(!r.ok)throw 0;HR=(await r.json()).hourly;$('wx').textContent='Počasí je aktuální (Open-Meteo), posuvník času ukazuje předpověď.'}catch{$('wx').textContent='Živé počasí se tady nenačetlo, obloha je proto jen ilustrační.'}lightT=-1e9}
function wxAt(ms){if(!HR)return;const h=clamp((ms/1000-HR.time[0])/3600,0,HR.time.length-1.001),i=h|0,f=h-i,g=k=>lerp(HR[k][i]??0,HR[k][i+1]??HR[k][i]??0,f),n=HR.snowfall[Math.round(h)]>0;WX={cloud:Math.round(g('cloud_cover')/5)*.05,temp:g('temperature_2m'),precip:g('precipitation')>.05?g('precipitation'):0,snowing:n,depth:g('snow_depth'),wind:g('wind_speed_10m'),vis:Math.max(120,HR.visibility[i]==null?24000:g('visibility')),live:true}}
let rainP;
function precip(){const n=5000,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=Math.random();const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));rainP=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:U.time,cp:{value:new T.Vector3()},sn:{value:0},am:{value:1},lt:{value:1}},vertexShader:'uniform float time,sn;uniform vec3 cp;varying float z;void main(){vec3 s=vec3(90.,60.,90.);vec3 p=position*s;p.y-=time*mix(38.,3.,sn);p.x+=sn*sin(time+position.z*40.)*1.5;p=mod(p-cp,s)-s*.5+cp;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(mix(620.,130.,sn)/-m.z,mix(70.,9.,sn));z=gl_PointSize;if(-m.z<4.)gl_Position=vec4(2.,2.,2.,1.);}',fragmentShader:'uniform float sn,am,lt;varying float z;void main(){vec2 q=gl_PointCoord-.5;if(sn<.5&&abs(q.x)*z>.8||length(q)>.5)discard;gl_FragColor=vec4(vec3(.85)*lt,mix(.28*am,.8,sn));}'}));rainP.frustumCulled=false;rainP.visible=false;scene.add(rainP)}
const hzN=new T.Color(.035,.032,.045),hzD=new T.Color(.62,.74,.86),hzT=new T.Color(.62,.36,.24),hzG=new T.Color(.6,.63,.67),tmp=new T.Color();
function light(ms,p){wxAt(ms);const s=sun(ms),mo_=moon(ms),md=dirOf(mo_),day=sst(-.12,.16,s.alt),low=sst(-.02,.35,s.alt),cl=WX.cloud,dir=new T.Vector3(Math.sin(s.az)*Math.cos(s.alt),Math.sin(s.alt),-Math.cos(s.az)*Math.cos(s.alt)),tw=Math.exp(-(((s.alt-.02)*8)**2));
 const hz=tmp.copy(hzN).lerp(hzD,day).lerp(hzG,cl*.7*day).lerp(hzT,tw*.5*(1-cl*.5));skyM.uniforms.hz.value.copy(hz);skyM.uniforms.sd.value.copy(dir);skyM.uniforms.alt.value=s.alt;skyM.uniforms.cloud.value=cl;skyM.uniforms.md.value.copy(md);skyM.uniforms.wind.value=WX.wind;scene.fog.density=clamp(1.75/(WX.vis||24000),.00011,.02);scene.fog.color.copy(hz);
 const nt=1-sst(-.09,.03,s.alt);U.night.value=nt;U.hour.value=p.s/3600;
 if(s.alt>-.02){sunL.color.setRGB(1,lerp(.55,.95,low),lerp(.28,.88,low));sunL.intensity=sst(-.02,.12,s.alt)*3.6*(1-cl*.78);sunL.userData.d=dir}else{const ph=(1-md.dot(dir))/2,up=mo_.alt>.06;sunL.color.setRGB(.55,.68,1);sunL.intensity=(up?.05+.3*ph*sst(.05,.4,mo_.alt)*(1-cl*.85):.05)*nt;sunL.userData.d=up?md:new T.Vector3(.4,.75,.35).normalize()}
 hemi.color.copy(hz).lerp(new T.Color(.5,.65,.9),.3);hemi.groundColor.setRGB(.3,.27,.23).multiplyScalar(.1+day);hemi.intensity=lerp(1.1,.75,day);
 scene.environmentIntensity=lerp(.9,.62,day);ren.toneMappingExposure=lerp(1.25,.82,day);clockM.emissiveIntensity=nt*.7;
 const mo=p.m+p.d/31-1;U.leaf.value=mo<3.2||mo>10.7?0:mo<4.4?sst(3.2,4.4,mo):mo>9.6?1-sst(9.8,10.7,mo):1;U.leafCol.value.setRGB(...(mo>8.9?[.42,.22,.06]:[.12,.2,.055]));
 U.snow.value=clamp(WX.depth*14,0,1);U.wet.value=WX.precip>0&&!WX.snowing?1:0;rainP.visible=WX.precip>0;rainP.material.uniforms.sn.value=WX.snowing?1:0;rainP.material.uniforms.am.value=clamp(.4+WX.precip*.5,.4,1.6);rainP.material.uniforms.lt.value=lerp(WX.snowing?.75:.35,1,day);
 xmas.visible=p.m==12||p.m==1&&p.d<=6;drawClock(p.s);
 const k=(s.alt*60|0)+'|'+(s.az*12|0)+'|'+cl;if(k!=envKey){envKey=k;const e=new T.Scene();skyM.uniforms.disc.value=0;const tm=ren.toneMapping;ren.toneMapping=T.NoToneMapping;e.add(skyMesh);const rt=pm.fromScene(e,.02,.1,50);ren.toneMapping=tm;scene.add(skyMesh);skyM.uniforms.disc.value=1;scene.environment=rt.texture;envRT?.dispose();envRT=rt;dirtyS=true}}
// ---------- stíny
let dirtyS=true,sk='';
function shadow(){const d=cam.position.distanceTo(ctl.target),h=clamp(d*.95,90,1500),t=ctl.target,k=[t.x/h*20|0,t.z/h*20|0,h*10/90|0].join();if(k!=sk){sk=k;dirtyS=true}const c=sunL.shadow.camera;if(c.right!=h){c.left=c.bottom=-h;c.right=c.top=h;c.far=h*2+1600;c.updateProjectionMatrix();sunL.shadow.normalBias=h/900}
 sunL.target.position.copy(t);sunL.position.copy(t).addScaledVector(sunL.userData.d,h+800);sunL.target.updateMatrixWorld();if(dirtyS||frame%(h<400?2:20)==0){ren.shadowMap.needsUpdate=true;dirtyS=false}}
// ---------- kamera
const PL=[['Letecký pohled',16,-22,-420,-760,520],['Náměstí Přemysla Otakara II.',16,-22,-70,-88,40],['Černá věž',117,86,-74,-92,58],['Nádraží',1060,-60,-190,-70,75],['Soutok Malše a Vltavy',-150,-330,150,-190,110],['Výstaviště',-1130,290,320,-260,190],['Sídliště Máj',-2750,1150,420,-420,230],['Vodárenská věž',-376,-815,110,-120,60]];
let fly=null,idle=true;
function go(p,ms=2200){const[,x,y,dx,dy,h]=p,t=new T.Vector3(x,zat(x,y)+(h<20?4:p[0]=='Černá věž'?30:6),-y),c=new T.Vector3(x+dx,zat(x+dx,y+dy)+h,-(y+dy));follow=false;if(!ms||matchMedia('(prefers-reduced-motion:reduce)').matches){ctl.target.copy(t);cam.position.copy(c);ctl.update();return}fly={a:ctl.target.clone(),b:cam.position.clone(),t,c,s:performance.now(),ms}}
// ---------- popisky a karty
const lab=[],busEl=new Map();const el=(tag,cls,txt,cb)=>{const e=document.createElement(tag);e.className=cls;const i=document.createElement(cls=='place'?'span':'i');i.textContent=txt;e.append(i);if(cb)e.addEventListener('click',cb);$('lab').append(e);return e};
function labels(){for(const[n,x,y,h]of[['Černá věž',117,86,76],['Náměstí Přemysla Otakara II.',16,-22,14],['Hlavní nádraží',1060,-60,26],['Výstaviště',-1130,290,22],['Vodárenská věž',-376,-815,55],['Bílá věž',-151,72,56],['Máj',-2750,1150,45],['Rožnov',-600,-3050,25],['Budvar',330,2050,35]])lab.push({e:el('span','place',n),x,y,h,max:n.length<8?6000:2600,min:60});
 for(const s of stops.values())if(s.n!='Náměstí Přemysla Otakara II.')lab.push({e:el('button','stop',s.n,()=>card({stop:s})),x:s.x,y:s.y,h:5,max:850,min:0})}
const PV=new T.Vector3();
function put(e,x,y,h,max,min){PV.set(x,zat(x,y)+h,-y);const d=PV.distanceTo(cam.position);PV.project(cam);const sx=(PV.x+1)*innerWidth/2,sy=(1-PV.y)*innerHeight/2,v=PV.z<1&&PV.z>-1&&!(sx<350&&sy<165)&&!(sx>innerWidth-190&&sy<150)&&d<max&&d>min&&Math.abs(PV.x)<1.05&&Math.abs(PV.y)<1.05;e.hidden=!v;if(v){e.style.transform=`translate(${((PV.x+1)*innerWidth/2).toFixed(1)}px,${((1-PV.y)*innerHeight/2).toFixed(1)}px) translate(-50%,-100%)`;e.style.zIndex=10000-d|0}}
let used=[];
function drawLabels(){used=[];const k=clamp((cam.position.y-zat(cam.position.x,-cam.position.z))/60,.3,1);for(const l of lab)l.q=Math.hypot(l.x-cam.position.x,l.y+cam.position.z)+(l.e.className=='place'?0:300);lab.sort((a,b)=>a.q-b.q);for(const l of lab){put(l.e,l.x,l.y,l.h,l.max*k,l.min);if(!l.e.hidden){l.w??=l.e.offsetWidth;const x=(PV.x+1)*innerWidth/2,y=(1-PV.y)*innerHeight/2;if(used.some(u=>Math.abs(u[0]-x)<(u[2]+l.w)/2+4&&Math.abs(u[1]-y)<28))l.e.hidden=true;else used.push([x,y,l.w])}}const seen=new Set();for(const b of live){let e=busEl.get(b.id);if(!e){e=el('button','bus',b.l.line,()=>{follow=true;idle=false;card({bus:b.id})});e.setAttribute('aria-label',`Linka ${b.l.line} směr ${b.l.to}`);busEl.set(b.id,e)}seen.add(b.id);put(e,b.x,b.y,4.6,5000,0)}for(const[k,e]of busEl)if(!seen.has(k)){e.remove();busEl.delete(k)}}
const hm=m=>String((m/60|0)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
let cur=null,ck='';
function card(c){cur=c;ck='';if(!c){$('card').hidden=true;follow=false}else upd()}
function upd(){if(!cur)return;const p=prague(simT),box=$('card'),mk=(t,x,k)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(k)e.className=k;return e};let k,h=[];
 if(cur.bus){const b=live.find(b=>b.id==cur.bus);if(!b)return card(null);k=b.id+b.next+follow;if(k==ck)return;const t=mk('h2');t.append(mk('span',b.l.line,'n'),' '+b.l.to);const l=mk('ul');b.l.stops.forEach((s,i)=>{if(i<b.next||i>b.next+4)return;const li=mk('li');li.append(mk('span'),mk('span',s[0]),mk('b',hm(b.m+b.tm[i])));l.append(li)});h=[t,mk('p','Poloha podle jízdního řádu, ne z GPS'),l];const f=mk('button',follow?'Přestat sledovat':'Sledovat');f.onclick=()=>{follow=!follow;ck='';upd()};h.push(f)}
 else{const s=cur.stop,m=p.s/60;k=s.n+(m|0)+p.d;if(k==ck)return;const o=[];for(const[a,da]of[[0,0],[1,1440]])for(const t of dayTrips(dayIdx(p,a))){const i=t.l.stops.findIndex(q=>q[0]==s.n);if(i<0||i==t.l.stops.length-1)continue;const z=t.m+t.tm[i]+da;if(z>=m&&z<m+600)o.push([z,t.l])}o.sort((a,b)=>a[0]-b[0]);const l=mk('ul');for(const[t,q]of o.slice(0,8)){const li=mk('li');li.append(mk('span',q.line,'n'),mk('span',q.to),mk('b',hm(t)));l.append(li)}h=[mk('h2',s.n),mk('p',o.length?'Nejbližší odjezdy podle řádu':'V nejbližších hodinách odsud nic nejede'),l]}
 ck=k;const x=mk('button','✕');x.id='x';x.setAttribute('aria-label','Zavřít');x.onclick=()=>card(null);box.replaceChildren(x,...h);box.hidden=false}
// ---------- smyčka
let comp=null,bloom;
function post(){if(MOBILE||Q.has('nopost'))return;const z=ren.getDrawingBufferSize(new T.Vector2()),rt=new T.WebGLRenderTarget(z.x,z.y,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(z.x,z.y,T.FloatType)});comp=new EffectComposer(ren,rt);comp.addPass(new RenderPass(scene,cam));bloom=new UnrealBloomPass(new T.Vector2(z.x/2,z.y/2),.3,.55,1);comp.addPass(bloom);comp.addPass(new OutputPass())}
let frame=0,pt=0,fpsA=0,fpsN=0,dpr=Math.min(devicePixelRatio,MOBILE?1.6:2),keys={};
function resize(){ren.setPixelRatio(dpr);ren.setSize(innerWidth,innerHeight,false);if(comp){comp.setPixelRatio(dpr);comp.setSize(innerWidth,innerHeight)}cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.8?58:46;cam.updateProjectionMatrix();lampPts.material.uniforms.px.value=innerHeight*dpr/(2*Math.tan(cam.fov*Math.PI/360))}
let lightT=-1e9;
function tick(now,force){const dt=Math.min(.1,(now-pt)/1000||.016);pt=now;frame++;const w=Date.now();if(!force)simT+=(w-last)*speed;last=w;U.time.value+=dt;const p=prague(simT);
 if(force||now-lightT>(speed>1?60:1000)){lightT=now;light(simT,p);$('clock').textContent=hm(p.s/60|0);if(document.activeElement!=$('time'))$('time').value=p.s/60|0;$('sub').textContent=new Date(Date.UTC(p.y,p.m-1,p.d)).toLocaleDateString('cs-CZ',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})+(WX.temp!=null?`, ${Math.round(WX.temp)} °C`:'');$('now').classList.toggle('on',speed==1&&Math.abs(simT-w)<5000);upd()}
 moveBuses(p);moveCars(dt,p.s/3600);
 if(fly){const t=clamp((now-fly.s)/fly.ms,0,1),e=t<.5?4*t**3:1-(-2*t+2)**3/2;ctl.target.lerpVectors(fly.a,fly.t,e);cam.position.lerpVectors(fly.b,fly.c,e);if(t>=1)fly=null}
 else if(follow&&cur?.bus){const b=live.find(b=>b.id==cur.bus);if(b){const t=PV.set(b.x,zat(b.x,b.y)+2.5,-b.y),d=t.clone().sub(ctl.target);if(d.length()>150){const q=['',b.x,b.y,-Math.cos(b.h)*42,-Math.sin(b.h)*42,24];go(q,1400);follow=true}else{const m=d.multiplyScalar(Math.min(1,dt*6));ctl.target.add(m);cam.position.add(m)}}}
 else if(idle&&!TEST&&!matchMedia('(prefers-reduced-motion:reduce)').matches)cam.position.sub(ctl.target).applyAxisAngle(Up,dt*.018).add(ctl.target);
 const f=new T.Vector3(+!!keys.d-+!!keys.a,0,+!!keys.s-+!!keys.w);if(f.lengthSq()){f.applyAxisAngle(Up,ctl.getAzimuthalAngle()).multiplyScalar(dt*cam.position.distanceTo(ctl.target)*.9);ctl.target.add(f);cam.position.add(f)}
 ctl.target.x=clamp(ctl.target.x,X0,X1);ctl.target.z=clamp(ctl.target.z,-Y1,-Y0);const g=zat(ctl.target.x,-ctl.target.z);if(!fly&&ctl.target.y<g+1)ctl.target.y=g+1;ctl.update();const cg=zat(cam.position.x,-cam.position.z)+1.7;if(cam.position.y<cg)cam.position.y=cg;
 skyMesh.position.copy(cam.position);rainP.material.uniforms.cp.value.copy(cam.position);
 for(const c of cells){const n=Math.hypot(c.x-cam.position.x,cam.position.y*.8,c.z-cam.position.z)<c.d;c.hi.visible=n;if(c.lo)c.lo.visible=!n}
 if(frame%20==1)stream();cam.updateMatrixWorld();shadow();if(comp){bloom.strength=lerp(.06,.34,U.night.value);comp.render()}else ren.render(scene,cam);if(frame%2||force)drawLabels();
 if(!TEST){fpsA+=dt;if(++fpsN==50){const a=fpsA/50;if(a>.034&&dpr>.8){dpr=Math.max(.8,dpr*.85);resize()}fpsA=fpsN=0}}}
async function main(){
 C=JSON.parse(new TextDecoder().decode(await get('data/city.json')));[X0,X1,Y0,Y1]=C.bounds;CELL=C.cell;NX=C.nx;NY=C.ny;U.bnd.value.set(X0,X1,Y0,Y1);
 const names=['buildings','water','roads','trees','lamps'],R=await Promise.all([...names.map(n=>get(`data/${n}.bin`)),get('data/terrain.bin'),...['orto/all.webp','data/water.png','tex/roof.jpg','tex/asphalt.jpg','tex/cobble.jpg','tex/grass.jpg','tex/plaster.jpg'].map(img)]);
 names.forEach((n,i)=>{B[n]={};for(const[k,[o,t,c]]of Object.entries(C.bins[n]))B[n][k]=new TY[t](R[i],o,c)});HT=new Int16Array(R[5]);
 $('lt').textContent='Stavím domy, ulice a stromy…';await step();
 ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',reversedDepthBuffer:true,preserveDrawingBuffer:TEST});ren.domElement.setAttribute('aria-label','3D model města');ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false;ren.toneMapping=T.ACESFilmicToneMapping;document.body.prepend(ren.domElement);
 scene=new T.Scene();world=new T.Group();scene.add(world);scene.fog=new T.FogExp2(0xffffff,.00016);cam=new T.PerspectiveCamera(46,1,1.5,20000);pm=new T.PMREMGenerator(ren);
 baseTex=tex(R[6],true,false);U.waterMap.value=tex(R[7],false,false);U.tRoof.value=tex(R[8]);U.tAsph.value=tex(R[9]);U.tCob.value=tex(R[10]);U.tGrass.value=tex(R[11]);U.tPla.value=tex(R[12]);orto();tiles[0].u0={oMap:{value:baseTex},oUV:{value:new T.Vector4(1,1,0,0)}};
 hemi=new T.HemisphereLight();sunL=new T.DirectionalLight();sunL.castShadow=true;sunL.shadow.mapSize.setScalar(MOBILE?2048:4096);sunL.shadow.camera.near=1;sunL.shadow.bias=-.0004;sunL.userData.d=new T.Vector3(0,1,0);scene.add(hemi,sunL,sunL.target);
 skyMesh=sky();scene.add(skyMesh);
 lamps();terrain();water();await step();roadsMesh();await step();await buildings();chimneys();trees();await step();vehicles();landmarks();precip();prepMHD();
 ctl=new MapControls(cam,ren.domElement);Object.assign(ctl,{enableDamping:true,dampingFactor:.08,minDistance:7,maxDistance:6500,maxPolarAngle:1.53,zoomToCursor:!MOBILE});
 ctl.addEventListener('start',()=>{idle=false;fly=null});labels();go(PL[1],0);resize();post();resize();addEventListener('resize',resize);
 for(const p of PL){const b=document.createElement('button');b.textContent=p[0];b.onclick=()=>{idle=false;go(p);if(innerWidth<700)tog('bp','places',false)};$('places').append(b)}
 {const b=document.createElement('button');b.textContent='Jet s trolejbusem';b.onclick=()=>{const c=live.filter(q=>!q.stand).sort((a,b)=>(b.l.kind=='T')-(a.l.kind=='T')||Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y))[0];if(!c){b.textContent='Teď žádný nejede';return}idle=false;follow=true;card({bus:c.id});if(innerWidth<700)tog('bp','places',false)};$('places').append(b)}
 const tog=(b,i,v)=>{v??=$(i).hidden;$('places').hidden=$('info').hidden=true;$('bp').setAttribute('aria-expanded',false);$('bi').setAttribute('aria-expanded',false);$(i).hidden=!v;$(b).setAttribute('aria-expanded',v)};$('bp').onclick=()=>tog('bp','places');$('bi').onclick=()=>tog('bi','info');
 $('time').oninput=e=>{const p=prague(simT);simT+=(e.target.value*60-p.s)*1000;lightT=-1e9};$('time').onchange=e=>e.target.blur();
 const sp=[1,10,60,600];$('speed').onclick=()=>{speed=sp[(sp.indexOf(speed)+1)%4];$('speed').textContent=speed+'×'};$('now').onclick=()=>{simT=Date.now();speed=1;$('speed').textContent='1×';lightT=-1e9};
 addEventListener('keydown',e=>{if(e.target.tagName!='INPUT'){keys[e.key.toLowerCase()]=1;if('wasd'.includes(e.key.toLowerCase()))idle=false}if(e.key=='Escape')card(null)});addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);
 $('lp').style.width='100%';if(TEST){window.city={async tiles(){for(let i=0;i<120;i++){stream();await new Promise(r=>setTimeout(r,50));if(!pend&&i>2)break}return TX.size},PL,go,cam,ctl,ren,scene,U,WX,cells,card,stops,get live(){return live},shot(t,p,wx){if(t)simT=+new Date(t);if(p=='bus'){moveBuses(prague(simT));const q=live.filter(b=>!b.stand).sort((a,b)=>(b.l.kind=='T')-(a.l.kind=='T')||Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y))[0];go(['',q.x,q.y,-Math.cos(q.h)*24+9*Math.sin(q.h),-Math.sin(q.h)*24-9*Math.cos(q.h),10],0);card({bus:q.id})}else if(p)go(p,0);HR=null;if(wx)Object.assign(WX,wx);envKey='';dirtyS=true;for(let i=0;i<2;i++)tick(performance.now(),true);return ren.info.render}};$('load').remove();return}
 weather();setInterval(weather,15*6e4);pt=performance.now();last=Date.now();ren.setAnimationLoop(tick);$('load').style.opacity=0;setTimeout(()=>$('load').remove(),800)}
main().catch(e=>{console.error(e);$('lt').textContent='Model se nepodařilo spustit: '+e.message});
