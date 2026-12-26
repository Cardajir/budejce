import * as T from 'three';
import {MapControls} from 'three/addons/controls/MapControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import{treeGeometries,treeMaterials}from'./trees.js';
import{BUS,CARS,BusFleet,CarFleet,carModel,carPaint}from'./vehicles.js';
import{Traffic}from'./traffic.js';
import{Mhd}from'./mhd.js';
import{Buildings}from'./buildings.js';
import{Streets,furniture,parkAt,streetHalf}from'./ground.js';
import{Walk}from'./walk.js';
import{People}from'./people.js';
import{Trips}from'./trip.js';
import{Places,KIND}from'./places.js';
import{Panel}from'./ui.js';
import{Sound}from'./sound.js';
import{Trains}from'./trains.js';
import{Tour}from'./tour.js';
import{makePost,PUDDLE}from'./post.js';
import{streetNames,wires,crossings,Lights,platforms,plates}from'./street.js';
const $=i=>document.getElementById(i), clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const Q=new URLSearchParams(location.search), TEST=Q.has('test'), MOBILE=matchMedia('(pointer:coarse)').matches;
const step=()=>new Promise(r=>setTimeout(r,0));
// ---------- načtení
let done=0;const TOTAL=17.1e6;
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
const U={time:{value:0},night:{value:0},snow:{value:0},wet:{value:0},lampMap:{value:null},bnd:{value:new T.Vector4()},hour:{value:12},tRoof:{value:null},tAsph:{value:null},tCob:{value:null},tGrass:{value:null},tPla:{value:null},waterMap:{value:null},leaf:{value:0},leafCol:{value:new T.Color()},sunD:{value:new T.Vector3(0,1,0)},sunC:{value:new T.Color(0,0,0)},haze:{value:.0001},wb:{value:new T.Color(1,1,1)},warm:{value:0},shK:{value:1},shT:{value:1}};
const HASH=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
const ORTO=`uniform sampler2D oMap;uniform vec4 oUV;
vec3 orto(vec3 w){vec2 q=(vec2(w.x,-w.z)-bnd.xz)/(bnd.yw-bnd.xz);vec3 c=texture2D(oMap,q*oUV.xy+oUV.zw).rgb;c=pow(c,vec3(1.12))*1.42;float l=dot(c,vec3(.3,.55,.15));float g=smoothstep(.0,.035,c.g-max(c.r*1.02,c.b*1.05));return mix(c,mix(vec3(l)*vec3(1.32,1.1,.74),c,.3),g*(1.-leaf)*.8);}`;
// hrbolatost z výšky povrchu xB (metry), beze švů a bez dalších textur
const RELIEF=`{vec3 p=-vViewPosition,sx=dFdx(p),sy=dFdy(p),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 g=sign(dt)*(dFdx(xB)*r1+dFdy(xB)*r2);normal=normalize(abs(dt)*normal-g);}`;
// opar: hustší u země a proti slunci zlatavý
const FOG=`#ifdef USE_FOG
{vec3 v=vW-cameraPosition;float d=length(v),y0=max(cameraPosition.y,0.)/70.,y1=max(vW.y,0.)/70.,q=y1-y0,I=abs(q)<.001?exp(-y0):(exp(-y0)-exp(-y1))/q,f=1.-exp(-fogDensity*fogDensity*d*d-haze*d*I);vec3 h=fogColor+sunC*(pow(max(dot(v/d,sunD),0.),8.)*.16+.012);gl_FragColor.rgb=mix(gl_FragColor.rgb,h,f);}
#endif`;
// měkké stíny: čím dál je překážka, tím rozmazanější okraj
{const S='shadowmap_pars_fragment',a='float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;';T.ShaderChunk[S]=T.ShaderChunk[S].replace('#ifdef USE_SHADOWMAP','#ifdef USE_SHADOWMAP\nuniform float shK,shT;').replace(a,a+`
 {float dz=shK*
 #ifdef USE_REVERSED_DEPTH_BUFFER
 1.;
 #else
 -1.;
 #endif
 float o=0.;for(int i=0;i<3;i++){vec2 q=shadowCoord.xy+vogelDiskSample(i,3,phi)*texelSize.x*clamp(.35/shT,1.,7.);o+=3.-texture(shadowMap,vec3(q,shadowCoord.z+dz*3.))-texture(shadowMap,vec3(q,shadowCoord.z+dz*9.))-texture(shadowMap,vec3(q,shadowCoord.z+dz*22.));}radius=texelSize.x*clamp(mix(.05,.5,o/9.)/shT,1.1,8.);}`)}
function patch(m,o){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{},o.u2||{});
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vW;${o.vd||''}`).replace('#include <begin_vertex>',`#include <begin_vertex>\n${o.v||''}`).replace('#include <project_vertex>',`#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvW=(modelMatrix*q).xyz;}`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vW;uniform float time,night,snow,wet,hour,leaf;uniform vec3 leafCol,sunD,sunC,wb;uniform float haze,warm;uniform vec4 bnd;uniform sampler2D lampMap,tRoof,tAsph,tCob,tGrass,tPla,waterMap;vec3 xE;float xR,xB;${HASH}${PUDDLE}
// praskliny a zalité spáry v asfaltu
float crk(vec2 p){float n=ns(p)+.5*ns(p*2.1+3.)+.25*ns(p*4.7+9.);return smoothstep(.03,.0,abs(n-.87))*smoothstep(.5,.62,ns(p*.13+2.));}
${o.u?ORTO:''}${o.fd||''}\nvec3 lampL(float h){vec2 q=(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz);return vec3(1.,.66,.34)*texture2D(lampMap,q).r*night*exp(-max(h,0.)/7.);}`)
 .replace('#include <color_fragment>',`#include <color_fragment>\nxE=vec3(0.);xR=.9;xB=0.;{${o.c||''}}`)
 .replace('#include <roughnessmap_fragment>',`float roughnessFactor=xR;`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n${o.n||''}${o.b?RELIEF:''}`)
 .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=wb;')
 .replace('#include <fog_fragment>',FOG)
 .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=xE;`).replace('#include <opaque_fragment>',`#include <opaque_fragment>\ngl_FragColor.rgb=min(gl_FragColor.rgb,vec3(7.));${o.a?`gl_FragColor.a=${o.a};`:''}`)};m.customProgramCacheKey=()=>o.k;return m}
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
  const m=new T.Mesh(g,patch(std({}),{k:'ter',b:1,u:t.u,c:`vec2 q=(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz);vec3 wm=texture2D(waterMap,q).rgb;if(wm.r>.5)discard;float pv=smoothstep(.4,.6,wm.g);
  vec3 c=orto(vW);float d=length(vW-cameraPosition),near=1.-smoothstep(25.,260.,d);float gr=smoothstep(-.005,.03,c.g-c.b);if(near>0.){vec3 b=textureLod(oMap,q*oUV.xy+oUV.zw,4.).rgb;b=pow(b,vec3(1.12))*1.42;c=mix(c,mix(b,vec3(dot(b,vec3(.333))),.5),near*(1.-gr)*mix(.85,.5,pv));}
  float dt=mix(dot(texture2D(tAsph,vW.xz*.23).rgb,vec3(.333))/.075,dot(texture2D(tGrass,vW.xz*.23).rgb,vec3(.333))/.17,gr);c*=mix(1.,clamp(dt,.45,1.7),near*.75*(1.-pv));if(pv>0.)c*=mix(1.,.86*clamp(dot(texture2D(tCob,vW.xz*.42).rgb,vec3(.333))/.115,.3,1.8),pv*(1.-smoothstep(40.,190.,d)));c*=.94+.12*ns(vW.xz*.21);xB=near*mix(dt*mix(.012,.03,gr),dot(texture2D(tCob,vW.xz*.42,1.2).rgb,vec3(1.))*.045,pv);
  xR=mix(.94,.42,wet*(1.-gr));float s=snow*smoothstep(.0,.25,snow*1.3-ns(vW.xz*.12)*.35)*mix(.62,.96,gr);diffuseColor.rgb=mix(c*mix(1.,.72,wet),vec3(.86,.89,.93),s);xE=diffuseColor.rgb*lampL(0.)*1.05;`}));m.receiveShadow=true;world.add(m)}
 const r=new T.RingGeometry(4300,16000,64,1);r.rotateX(-Math.PI/2);const o=new T.Mesh(r,patch(std({color:0x4d5638}),{k:'far',c:`diffuseColor.rgb*=.75+.5*ns(vW.xz*.004)*ns(vW.xz*.0013+4.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.93),snow*.85);`}));o.position.y=-14;world.add(o)}
const V3=new T.Vector3();
function water(){const w=B.water,n=w.p.length/2,p=new Float32Array(n*3);for(let i=0;i<n;i++){const x=w.p[i*2]/100,y=w.p[i*2+1]/100;p.set([x,zat(x,y)-1.1,-y],i*3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const nr=new Int8Array(n*3);for(let i=0;i<n;i++)nr[i*3+1]=127;g.setAttribute('normal',new T.BufferAttribute(nr,3,true));
 const wm=patch(std({color:0x1d3230,envMapIntensity:1.6}),{k:'wa',a:'3.',c:`xR=mix(.09,.2,smoothstep(60.,900.,distance(vW,cameraPosition)));xE=vec3(1.,.66,.34)*texture2D(lampMap,(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz)).r*night*.10;`,n:`{float d=length(vW-cameraPosition);float a=.045/(1.+d*.018);vec2 q=vW.xz*.55;vec2 e=vec2(.1,0.);float t=time*.5;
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
 const m=new T.Mesh(g,patch(std({side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),{k:'rd',b:1,a:'vK<15.5&&vR.x<50.?2.:1.',u:tiles[0].u0,vd:'attribute vec2 ruv;attribute float kd;varying vec2 vR;flat varying float vK;',v:'vR=ruv;vK=kd;transformed.y+=(18.-(kd>15.5?1.:kd))*distance(cameraPosition,position)*.000035;',fd:'varying vec2 vR;flat varying float vK;',c:`vec3 a=texture2D(tAsph,vW.xz*.16).rgb;float s=.35,fw=fwidth(vR.x)+.001;float far=smoothstep(.8,.15,fw);vec3 c=a*1.02*(.88+.2*ns(vW.xz*.12));xR=mix(.88,.26,wet);
 if(vK<5.5&&vR.x<50.){float w=vK<.5?5.:vK<1.5?4.5:vK<2.5?4.25:vK<3.5?3.75:vK<4.5?3.5:2.8;float e=abs(vR.x);if(vK<4.5){float cl=smoothstep(.09+fw,.09,e)*step(.5,fract(vR.y/9.))+smoothstep(.07+fw,.07,abs(e-w+.35))*.8;c=mix(c,vec3(.8),clamp(cl,0.,1.)*far*.8*(1.-snow*.6));}c*=1.-.12*smoothstep(.5,.0,abs(e-1.2));}
 else if(vK>6.5&&vK<9.5&&length(vW.xz-vec2(20.,20.))<420.){c=texture2D(tCob,vW.xz*.45).rgb;c=mix(c,vec3(dot(c,vec3(.333))),.72)*vec3(1.42,1.4,1.35);s=.45;}
 else if(vK>8.5&&vK<10.5||vK>12.5&&vK<13.5){c=mix(vec3(.42,.41,.39),vec3(.33),step(.93,max(fract(vW.x*1.6),fract(vW.z*1.6)))*far*.5)*(.85+.3*ns(vW.xz*.5));s=.5;}
 else if(vK>10.5&&vK<11.5)c=a*vec3(1.15,.95,.88);
 else if(vK>11.5&&vK<15.5){c=vec3(.42,.36,.27)*(.8+.4*ns(vW.xz));s=.75;xR=.95;}
 else if(vK>15.5&&vK<16.5){c=vec3(.3,.27,.25)*(.6+.8*ns(vW.xz*5.)*far+.2);float sl=step(.6,fract(vR.y/.65))*step(abs(vR.x),1.25)*far;c=mix(c,vec3(.42,.4,.37),sl);float rl=smoothstep(.06+fw,.06,abs(abs(vR.x)-.72));c=mix(c,vec3(.55,.52,.5),rl);xR=mix(.9,.25,rl);}
 else if(vK>16.5){c=vec3(.07,.11,.1);xR=.12;s=0.;}
 vec3 oc=orto(vW);{float mk=smoothstep(.45,.7,c.r);xB=dot(a,vec3(.333))*.06*smoothstep(.5,.02,fw);c=vK>15.5?mix(c,oc,.4):mix(mix(c,oc,.62),c,mk);}if(vR.x>97.&&vR.x<98.5)c=vec3(.5,.48,.45);
 diffuseColor.rgb=mix(c,vec3(.84,.87,.91),snow*s);xE=diffuseColor.rgb*lampL(0.)*1.35;`}));m.receiveShadow=true;world.add(m)}
let bld;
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
// ---------- vozidla a ulice: MHD podle řádu, auta podle sčítání dopravy
let tour,rail,ppl,gs,mhd,NET,tr,buses,cars,beams,lights,names,wired;const MAXB=150,NC=MOBILE?420:1100;
const Mx=new T.Matrix4(),Eq=new T.Quaternion(),Up=new T.Vector3(0,1,0),V1=new T.Vector3(1,1,1),VP=new T.Vector3();let live=[],follow=false;
const pose=(x,y,h,p=0)=>{Eq.setFromEuler(EU.set(-p,h+Math.PI/2,0,'YXZ'));return Mx.compose(VP.set(x,zat(x,y)+.24,-y),Eq,V1)},EU=new T.Euler();
function vehicles(M,N,DJ){NET=N;mhd=new Mhd(M);tr=new Traffic(N,NC);
 buses=new BusFleet(patch,std,U,[...new Set(mhd.lines.map(l=>l.line))],MOBILE);cars=MOBILE?new CarFleet(patch,std,30,300,80):new CarFleet(patch,std);world.add(buses.group,cars.group);
 const bg=new T.PlaneGeometry(4.6,15).rotateX(-Math.PI/2).translate(0,.12,8.6),bm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{night:U.night},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'uniform float night;varying vec2 u;void main(){float a=smoothstep(.5,.05,abs(u.x-.5))*smoothstep(1.,.6,u.y)*u.y*u.y;gl_FragColor=vec4(vec3(1.,.95,.84)*a*night*.42,1.);}'});
 beams=new T.InstancedMesh(bg,bm,NC+MAXB);beams.frustumCulled=false;world.add(beams);
 wired=new Set;for(const r of N.roads)if(r[6]){const p=r[0];for(let i=2;i<p.length;i+=2){const n=Math.ceil(Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1])/8);for(let k=0;k<=n;k++)wired.add(((p[i-2]+(p[i]-p[i-2])*k/n)/16|0)*4096+((p[i-1]+(p[i+1]-p[i-1])*k/n)/16|0))}}
 world.add(wires(N,zat,std,cells),crossings(N,zat,patch,std,cells,tr),platforms(M.platforms,zat,patch,std,cells));lights=new Lights(tr,zat,std,cells);world.add(lights.group);names=streetNames(N,zat,U);gs=new Streets(N,zat,patch,std,world,{oMap:{value:baseTex},oUV:{value:new T.Vector4(1,1,0,0)}});gs.wet=wetAt;ppl=new People(N,zat,patch,std,MOBILE?70:170);world.add(ppl.m);world.add(plates(N,zat,patch,std,cells,names.userData,streetHalf));world.add(furniture({...DJ,near:(x,y)=>{let b=[0,0,0],m=1e9;for(const e of tr.near(x,y)){const q=tr.proj(e,x,y);if(q[0]<m){m=q[0];const p=tr.pos(e,q[1],0);b=[x,y,Math.atan2(p[0]-x,-(p[1]-y))]}}return[b]}},zat,patch,std,cells,MOBILE));scene.add(names)}
// pod trolejí jede trolejbus se zvednutými sběrači, jinde na baterii
const under=(x,y)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(wired.has(((x/16|0)+i)*4096+(y/16|0)+j))return true;return false};
function moveBuses(p,dt=0){live=mhd.live(p,dt).slice(0,MAXB);buses.begin();let nb=0;for(const b of live){const t=BUS[b.ty],F=Math.min(b.l.len,Math.max(b.d+1.2,Math.min(t.L,b.l.len))),a=x=>mhd.at(b.l,F-x),dir=(q,w)=>Math.atan2(q[1]-w[1],q[0]-w[0]),sl=(q,h)=>Math.atan((zat(q[0]+Math.cos(h)*4,q[1]+Math.sin(h)*4)-zat(q[0]-Math.cos(h)*4,q[1]-Math.sin(h)*4))/8);
  const A=a(t.ax[0]),B=a(t.ax[1]);let h=dir(A,B);const P=buses.types[b.ty].parts,on=(o,h,d)=>[o[0]-Math.cos(h)*d,o[1]-Math.sin(h)*d],c=on(A,h,P[0].c-t.ax[0]);
  buses.put(b.ty,0,pose(...c,h,sl(c,h)),b.l.line,b.brake);[b.x,b.y]=c;b.h=h;if(U.night.value>.05)beams.setMatrixAt(nb++,pose(...on(c,h,-P[0].l/2+1.6),h));
  if(t.joint){const jm=(t.joint[0]+t.joint[1])/2,J=on(A,h,jm-t.ax[0]),R=a(t.ax[2]);let g=dir(J,R);const d=Math.atan2(Math.sin(g-h),Math.cos(g-h));g=h+clamp(d,-.85,.85);const r=on(J,g,P[1].c-jm);buses.put(b.ty,1,pose(...r,g,sl(r,g)),b.l.line,b.brake);if(t.trolley)buses.pole(under(...r)&&!b.dead,Mx)}}
 buses.end();beams.userData.n=nb}
// zaparkovaná auta: v obytných ulicích víc v noci, u práce a obchodů víc ve dne
let PK=null;
function parkSpots(){PK=new Map();const no=new Set;for(const L of[NET.crossings,NET.signals,NET.giveway,mhd.plat.map(q=>[q.x,q.y])])for(const q of L)no.add((q[0]/14|0)*4096+(q[1]/14|0));const R=s=>{const x=Math.sin(s*127.1)*43758.5453;return x-Math.floor(x)};let id=0;
 for(const r of NET.roads){if(r[1]<4||r[1]>7||r[6]||r[8]>3||r[9])continue;const p=r[0],w=parkAt(r),inner=Math.hypot(p[0],p[1])<1100,sd=R(id+++.5)<.5?1:-1;for(let i=2;i<p.length;i+=2){const dx=p[i]-p[i-2],dy=p[i+1]-p[i-1],L=Math.hypot(dx,dy),h=Math.atan2(dy,dx);for(let d=9;d<L-9;d+=5.6){const x=p[i-2]+dx*d/L,y=p[i-1]+dy*d/L;id++;
  if(no.has((x/14|0)*4096+(y/14|0)))continue;for(const s of r[3]?[sd]:R(r[2]+3)<.4?[1,-1]:[sd]){const e=R(id*1.7+s),X=x-Math.sin(h)*w*s+Math.cos(h)*(R(id+.3)-.5)*.6,Y=y+Math.cos(h)*w*s,k=(X/200|0)*4096+(Y/200|0);(PK.get(k)||PK.set(k,[]).get(k)).push([X,Y,(s>0&&!r[3]?h+Math.PI:h)+(R(id+.9)-.5)*.04,e,inner,carModel(R(id*3.3+s)),carPaint(R(id*5.1+s))])}}}}}
function moveCars(dt,p){const hr=p.s/3600,wd=new Date(Date.UTC(p.y,p.m-1,p.d)).getUTCDay(),cx=cam.position.x,cz=cam.position.z,H=Math.max(10,cam.position.y-zat(cx,-cz)),look=clamp(H*1.1,60,1400),dx=ctl.target.x-cx,dz=ctl.target.z-cz,L=Math.hypot(dx,dz)||1,fx=cx+dx/L*Math.min(L,look),fz=cz+dz/L*Math.min(L,look);
 tr.region(fx,-fz,clamp(H*6,700,4200),hr,wd==0||wd==6);const sd=Math.min(dt*speed,.5),n=Math.ceil(sd/.12)||1,B=live.map(b=>({x:b.x,y:b.y,h:b.h,v:b.v,len:b.len})).concat(walk?.block()||[]);for(let i=0;i<n;i++)tr.step(sd/n,B,cx,-cz);
 cars.begin(cx,cz);let nb=beams.userData.n||0;const nt=U.night.value>.05,far=(MOBILE?1500:2600)**2;
 for(const c of tr.cars){const u=c.x-cx,v=-c.y-cz;if(u*u+v*v>far)continue;cars.put(c.m,c.paint,pose(c.x,c.y,c.h),c.brake);if(nt&&u*u+v*v<8e5&&nb<NC+MAXB)beams.setMatrixAt(nb++,pose(c.x+Math.cos(c.h)*1.1,c.y+Math.sin(c.h)*1.1,c.h))}
 PK||parkSpots();if(H<420){const home=hr<6||hr>19?.8:hr<8||hr>16?.66:.46,work=hr>7&&hr<17?.86:hr<22?.62:.4,r2=(MOBILE?170:330)**2;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)for(const q of PK.get(((fx/200|0)+i)*4096+(-fz/200|0)+j)||[]){const u=q[0]-cx,v=-q[1]-cz;if(q[3]<(q[4]?work:home)&&u*u+v*v<r2)cars.put(q[5],q[6],pose(q[0],q[1],q[2]),-1)}}
 ppl.ex=cx;ppl.ey=-cz;ppl.step(sd,fx,-fz,MOBILE?110:170,hr,H<130);cars.end();beams.count=nb;beams.visible=nb>0;beams.instanceMatrix.needsUpdate=true;if(frame%3==1)lights.update(cx,cz)}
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
// předpověď se drží 15 minut i přes znovunačtení stránky; při vyčerpaném limitu služby se neopakuje dřív
async function weather(){const K='pocasi1',st=v=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(K));localStorage.setItem(K,JSON.stringify(v))}catch{return null}},old=st();let ok=old&&Date.now()-old.t<14*6e4?old.h:null,lim=false;
 if(!ok)try{const v='temperature_2m,cloud_cover,precipitation,snowfall,snow_depth,visibility,wind_speed_10m,weather_code',r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=48.975&longitude=14.474&hourly=${v}&past_days=1&forecast_days=3&timeformat=unixtime`,{signal:AbortSignal.timeout(25000)});lim=r.status==429;if(!r.ok)throw 0;ok=(await r.json()).hourly;st({t:Date.now(),h:ok})}catch{if(old&&Date.now()-old.t<6*36e5)ok=old.h;else if(!lim)setTimeout(weather,6e4)}
 if(ok)HR=ok;$('wx').textContent=HR?'Počasí je z předpovědního modelu Open-Meteo pro danou hodinu, posuvník času ukazuje předpověď.':'Skutečné počasí se teď nenačetlo, obloha je proto jen ilustrační.';lightT=-1e9;setTimeout(wxPanel,50)}
// zvolené počasí je simulace a v záhlaví je tak vždy napsané
const SIM={sun:['jasno',{cloud:.05,precip:0,snowing:false,depth:0,wind:6,vis:30000}],cloud:['zataženo',{cloud:1,precip:0,snowing:false,depth:0,wind:14,vis:14000}],rain:['déšť',{cloud:1,precip:3,snowing:false,depth:0,wind:22,vis:7000}],snow:['sněžení',{cloud:1,precip:1.6,snowing:true,depth:.12,wind:10,vis:3500}],fog:['mlha',{cloud:.9,precip:0,snowing:false,depth:0,wind:2,vis:260}]};let sim=null;
const WC=c=>c<1?'jasno':c<3?'polojasno':c==3?'zataženo':c<49?'mlha':c<58?'mrholení':c<68?'déšť':c<78?'sněžení':c<83?'přeháňky':c<87?'sněhové přeháňky':'bouřka';
function wxPanel(){const b=$('wxp');if(b.hidden)return;const o=[],mk=(t,s,c)=>{const e=document.createElement(t);if(s!=null)e.textContent=s;if(c)e.className=c;return e};if(HR){const i=clamp(Math.round((simT/1000-HR.time[0])/3600),0,HR.time.length-1),g=k=>HR[k][i];o.push(mk('b',`${Math.round(g('temperature_2m'))} °C, ${WC(g('weather_code'))}`),mk('p',`Vítr ${Math.round(g('wind_speed_10m'))} km/h, srážky ${(g('precipitation')||0).toLocaleString('cs-CZ')} mm/h, sníh ${Math.round((g('snow_depth')||0)*100)} cm. Model Open-Meteo pro ${hm(prague(HR.time[i]*1e3).s/60|0)}.`));const r=mk('div',null,'hrs'),n=Math.round((Date.now()/1000-HR.time[0])/3600);for(let k=n;k<Math.min(n+25,HR.time.length);k+=3){const e=mk('button',k==n?'Teď':hm(prague(HR.time[k]*1e3).s/60|0));e.append(mk('b',Math.round(HR.temperature_2m[k])+'°'),mk('small',WC(HR.weather_code[k])));e.onclick=()=>{setSim(null);simT=k==n?Date.now():HR.time[k]*1e3;speed=1;$('speed').textContent='1×';lightT=-1e9;setTimeout(wxPanel,60)};r.append(e)}o.push(r)}else o.push(mk('p','Skutečné počasí se teď nenačetlo.'));
 o.push(mk('p','Vyzkoušet jiné počasí (simulace):'));const r=mk('div',null,'sims');for(const[k,n]of[[null,'Skutečné'],...Object.entries(SIM).map(([k,v])=>[k,v[0][0].toUpperCase()+v[0].slice(1)])]){const e=mk('button',n);e.setAttribute('aria-pressed',sim==k);e.onclick=()=>{setSim(k);wxPanel()};r.append(e)}o.push(r);b.replaceChildren(...o)}
function setSim(k){sim=k;if(k)Object.assign(WX,SIM[k][1],{temp:null,live:false});else if(!HR)WX={cloud:.35,temp:null,precip:0,snowing:false,depth:0,wind:0,vis:24000,live:false};lightT=-1e9;envKey=''}
function wxAt(ms){if(!HR||sim)return;const h=clamp((ms/1000-HR.time[0])/3600,0,HR.time.length-1.001),i=h|0,f=h-i,g=k=>lerp(HR[k][i]??0,HR[k][i+1]??HR[k][i]??0,f),n=HR.snowfall[Math.round(h)]>0;WX={cloud:Math.round(g('cloud_cover')/5)*.05,temp:g('temperature_2m'),precip:g('precipitation')>.05?g('precipitation'):0,snowing:n,depth:g('snow_depth'),wind:g('wind_speed_10m'),vis:Math.max(120,HR.visibility[i]==null?24000:g('visibility')),live:true}}
let rainP;
function precip(){const n=5000,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=Math.random();const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));rainP=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:U.time,cp:{value:new T.Vector3()},sn:{value:0},am:{value:1},lt:{value:1}},vertexShader:'uniform float time,sn;uniform vec3 cp;varying float z;void main(){vec3 s=vec3(90.,60.,90.);vec3 p=position*s;p.y-=time*mix(38.,3.,sn);p.x+=sn*sin(time+position.z*40.)*1.5;p=mod(p-cp,s)-s*.5+cp;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(mix(620.,130.,sn)/-m.z,mix(70.,9.,sn));z=gl_PointSize;if(-m.z<4.)gl_Position=vec4(2.,2.,2.,1.);}',fragmentShader:'uniform float sn,am,lt;varying float z;void main(){vec2 q=gl_PointCoord-.5;if(sn<.5&&abs(q.x)*z>.8||length(q)>.5)discard;gl_FragColor=vec4(vec3(.85)*lt,mix(.28*am,.8,sn));}'}));rainP.frustumCulled=false;rainP.visible=false;scene.add(rainP)}
const hzN=new T.Color(.035,.032,.045),hzD=new T.Color(.62,.74,.86),hzT=new T.Color(.62,.36,.24),hzG=new T.Color(.6,.63,.67),tmp=new T.Color();
function light(ms,p){wxAt(ms);const s=sun(ms),mo_=moon(ms),md=dirOf(mo_),day=sst(-.12,.16,s.alt),low=sst(-.02,.35,s.alt),cl=WX.cloud,dir=new T.Vector3(Math.sin(s.az)*Math.cos(s.alt),Math.sin(s.alt),-Math.cos(s.az)*Math.cos(s.alt)),tw=Math.exp(-(((s.alt-.02)*8)**2));
 const hz=tmp.copy(hzN).lerp(hzD,day).lerp(hzG,cl*.7*day).lerp(hzT,tw*.5*(1-cl*.5));skyM.uniforms.hz.value.copy(hz);skyM.uniforms.sd.value.copy(dir);skyM.uniforms.alt.value=s.alt;skyM.uniforms.cloud.value=cl;skyM.uniforms.md.value.copy(md);skyM.uniforms.wind.value=WX.wind;scene.fog.density=clamp(1.75/(WX.vis||24000),.00011,.02);scene.fog.color.copy(hz);
 const nt=1-sst(-.09,.03,s.alt);U.night.value=nt;U.hour.value=p.s/3600;
 if(s.alt>-.02){sunL.color.setRGB(1,lerp(.5,.95,low),lerp(.2,.86,low));sunL.intensity=sst(-.02,.12,s.alt)*5*(1-cl*.82);sunL.userData.d=dir}else{const ph=(1-md.dot(dir))/2,up=mo_.alt>.06;sunL.color.setRGB(.55,.68,1);sunL.intensity=(up?.05+.3*ph*sst(.05,.4,mo_.alt)*(1-cl*.85):.05)*nt;sunL.userData.d=up?md:new T.Vector3(.4,.75,.35).normalize()}
 U.warm.value=(WX.temp??(p.m>4&&p.m<10?18:5))>15?1:0;{const k=day*(1-cl);U.wb.value.setRGB(1+.2*k,1,1-.26*k)}U.sunD.value.copy(dir);U.sunC.value.copy(sunL.color).multiplyScalar(s.alt>-.02?sunL.intensity:0);U.haze.value=.00007+.00016*(1-low)*day;hemi.color.copy(hz).lerp(new T.Color(.62,.7,.84),.45);hemi.groundColor.setRGB(.3,.27,.23).multiplyScalar(.1+day);hemi.intensity=lerp(1.1,lerp(.5,.8,cl),day);
 scene.environmentIntensity=lerp(.9,lerp(.5,.72,cl),day);ren.toneMappingExposure=lerp(1.25,lerp(.86,.66,sst(.15,.7,s.alt)*(1-cl*.6)),day);clockM.emissiveIntensity=nt*.7;
 const mo=p.m+p.d/31-1;U.leaf.value=mo<3.2||mo>10.7?0:mo<4.4?sst(3.2,4.4,mo):mo>9.6?1-sst(9.8,10.7,mo):1;U.leafCol.value.setRGB(...(mo>8.9?[.42,.22,.06]:[.12,.2,.055]));
 U.snow.value=clamp(WX.depth*14,0,1);U.wet.value=WX.precip>0&&!WX.snowing?1:0;rainP.visible=WX.precip>0;rainP.material.uniforms.sn.value=WX.snowing?1:0;rainP.material.uniforms.am.value=clamp(.4+WX.precip*.5,.4,1.6);rainP.material.uniforms.lt.value=lerp(WX.snowing?.75:.35,1,day);
 xmas.visible=p.m==12||p.m==1&&p.d<=6;drawClock(p.s);
 const k=(s.alt*60|0)+'|'+(s.az*12|0)+'|'+cl;if(k!=envKey){envKey=k;const e=new T.Scene();skyM.uniforms.disc.value=0;const tm=ren.toneMapping;ren.toneMapping=T.NoToneMapping;e.add(skyMesh);const rt=pm.fromScene(e,.02,.1,50);ren.toneMapping=tm;scene.add(skyMesh);skyM.uniforms.disc.value=1;scene.environment=rt.texture;envRT?.dispose();envRT=rt;dirtyS=true}}
// ---------- stíny
let dirtyS=true,sk='';
function shadow(){const d=cam.position.distanceTo(ctl.target),h=clamp(d*.95,90,1500),t=ctl.target,k=[t.x/h*20|0,t.z/h*20|0,h*10/90|0].join();if(k!=sk){sk=k;dirtyS=true}const c=sunL.shadow.camera;if(c.right!=h){c.left=c.bottom=-h;c.right=c.top=h;c.far=h*2+1600;c.updateProjectionMatrix();sunL.shadow.normalBias=h/2000;sunL.shadow.bias=(ren.state.buffers.depth.getReversed()?1:-1)*h*.0007/(c.far-c.near);U.shK.value=1/(c.far-c.near);U.shT.value=2*h/sunL.shadow.mapSize.x}
 sunL.target.position.copy(t);sunL.position.copy(t).addScaledVector(sunL.userData.d,h+800);sunL.target.updateMatrixWorld();if(dirtyS||frame%(h<400?2:20)==0){ren.shadowMap.needsUpdate=true;dirtyS=false}}
// ---------- kamera
const PL=[['Letecký pohled',16,-22,-420,-760,520],['Náměstí Přemysla Otakara II.',16,-22,-70,-88,40],['Černá věž',117,86,-74,-92,58],['Nádraží',1060,-60,-190,-70,75],['Soutok Malše a Vltavy',-150,-330,150,-190,110],['Výstaviště',-1130,290,320,-260,190],['Sídliště Máj',-2750,1150,420,-420,230],['Vodárenská věž',-376,-815,110,-120,60]];
let fly=null,idle=true;
function go(p,ms=2200){const[,x,y,dx,dy,h]=p,t=new T.Vector3(x,zat(x,y)+(h<20?4:p[0]=='Černá věž'?30:6),-y),c=new T.Vector3(x+dx,zat(x+dx,y+dy)+h,-(y+dy));follow=false;if(!ms||matchMedia('(prefers-reduced-motion:reduce)').matches){ctl.target.copy(t);cam.position.copy(c);ctl.update();return}fly={a:ctl.target.clone(),b:cam.position.clone(),t,c,s:performance.now(),ms}}
// ---------- popisky a karty
const lab=[],busEl=new Map();const el=(tag,cls,txt,cb)=>{const e=document.createElement(tag);e.className=cls;const i=document.createElement(cls=='place'?'span':'i');i.textContent=txt;e.append(i);if(cb)e.addEventListener('click',cb);$('lab').append(e);return e};
function labels(){for(const[n,x,y,h]of[['Černá věž',117,86,76],['Náměstí Přemysla Otakara II.',16,-22,14],['Hlavní nádraží',1060,-60,26],['Výstaviště',-1130,290,22],['Vodárenská věž',-376,-815,55],['Bílá věž',-151,72,56],['Máj',-2750,1150,45],['Rožnov',-600,-3050,25],['Budvar',330,2050,35]])lab.push({e:n=='Hlavní nádraží'?el('button','place',n,()=>card({station:1})):el('span','place',n),x,y,h,max:n.length<8?6000:2600,min:60});
 for(const s of mhd.names.values()){lab.push({e:el('button','stop',s.n,()=>card({stop:s})),x:s.x,y:s.y,h:5,max:900,min:s.p.length>1?190:0});if(s.p.length>1)for(const q of s.p){const e=el('button','stop',s.n,()=>card({stop:s,k:q.i}));if(q.dir){const d=document.createElement('small');d.textContent='→ '+q.dir;e.firstChild.append(d)}lab.push({e,x:q.x,y:q.y,h:3.6,max:210,min:0})}}}
const PV=new T.Vector3();
function put(e,x,y,h,max,min){PV.set(x,zat(x,y)+h,-y);const d=PV.distanceTo(cam.position);PV.project(cam);const sx=(PV.x+1)*innerWidth/2,sy=(1-PV.y)*innerHeight/2,v=PV.z<1&&PV.z>-1&&!(sx<350&&sy<165)&&!(sx>innerWidth-190&&sy<150)&&d<max&&d>min&&Math.abs(PV.x)<1.05&&Math.abs(PV.y)<1.05;e.hidden=!v;if(v){e.style.transform=`translate(${((PV.x+1)*innerWidth/2).toFixed(1)}px,${((1-PV.y)*innerHeight/2).toFixed(1)}px) translate(-50%,-100%)`;e.style.zIndex=10000-d|0}}
let used=[];
function drawLabels(){used=[];const k=clamp((cam.position.y-zat(cam.position.x,-cam.position.z))/60,.3,1);for(const l of lab)l.q=Math.hypot(l.x-cam.position.x,l.y+cam.position.z)+(l.e.className=='place'?0:300);lab.sort((a,b)=>a.q-b.q);for(const l of lab){if(walk?.on&&(l.e.className=='place'||l.min>100)){l.e.hidden=true;continue}put(l.e,l.x,l.y,l.h,walk?.on?120:l.max*k,walk?.on?45:l.min);if(!l.e.hidden){l.w??=l.e.offsetWidth;l.w2??=l.e.offsetHeight+2;const x=(PV.x+1)*innerWidth/2,y=(1-PV.y)*innerHeight/2;if(used.some(u=>Math.abs(u[0]-x)<(u[2]+l.w)/2+4&&Math.abs(u[1]-y)<(u[3]+l.w2)/2))l.e.hidden=true;else used.push([x,y,l.w,l.w2])}}const seen=new Set(),W=walk?.on,far=W?140:clamp((cam.position.y-zat(cam.position.x,-cam.position.z))*22,260,5000);for(const b of[...live,...rail.live]){let e=busEl.get(b.id);if(!e){if(b.train){e=el('button','bus train',b.t[1]+' '+b.t[0],()=>{follow=true;idle=false;card({train:b.id})});busEl.set(b.id,e)}else{e=el('button','bus',b.l.line,()=>{follow=true;idle=false;card({bus:b.id})});e.setAttribute('aria-label',`Linka ${b.l.line} směr ${b.l.to}`);busEl.set(b.id,e)}}seen.add(b.id);put(e,b.x,b.y,b.train?6.4:4.6,b.train?far*1.4:far,0);if(W&&walk.ride==b.id)e.hidden=true}for(const[k,e]of busEl)if(!seen.has(k)){e.remove();busEl.delete(k)}}
const hm=m=>String((m/60|0)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
let cur=null,ck='';
function card(c){cur=c;ck='';if(!c){$('card').hidden=true;follow=false}else upd()}
function upd(){if(!cur)return;const p=prague(simT),box=$('card'),mk=(t,x,k)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(k)e.className=k;return e};let k,h=[];
 if(cur.bus&&!live.length)return;if(cur.train){const b=rail.live.find(b=>b.id==cur.train);if(!b)return card(null);const t=b.t,B=t[9][t[10]];k=b.id+b.stand+follow;if(k==ck)return;const l=mk('ul'),row=(a,v)=>{const li=mk('li');li.append(mk('span'),mk('span',a),mk('b',v));l.append(li)},hs=s=>hm((s/60|0)%1440);if(t[11])row('Příjezd do Českých Budějovic',hs(B[1]));if(t[12])row('Odjezd z Českých Budějovic',hs(B[2]));row('Kolej na hlavním nádraží',t[6]);const h2=mk('h2');h2.append(mk('span',t[1]+' '+t[0],'n v'),' '+(t[2]?t[2]+', ':'')+t[3]+' – '+t[4]);h=[h2,mk('p',(t[5]?t[5]+'. ':'')+'Poloha podle ročního jízdního řádu, bez zpoždění. Vzhled soupravy je ilustrační.'),l];const f=mk('button',follow?'Přestat sledovat':'Sledovat');f.onclick=()=>{follow=!follow;ck='';upd()};if(!walk?.on)h.push(f)}
 else if(cur.station){k='st'+(p.s/60|0)+p.d;if(k==ck)return;const l=mk('ul');for(const[t,q]of rail.next(p,8)){const li=mk('li'),w=Math.floor(t-p.s/60);li.append(mk('span',q[1]+' '+q[0],'n v'),mk('span',q[4]+' (kolej '+q[6]+')'),mk('b',w<1?'teď':w<30?w+' min':hm((t+1440)%1440|0)));l.append(li)}h=[mk('h2','Hlavní nádraží'),mk('p','Odjezdy vlaků podle ročního jízdního řádu'),l]}
 else if(cur.place){const s=cur.place,q=places.state(s,p);k=s.n+q.txt;if(k==ck)return;h=[mk('h2',s.n),mk('p',KIND[s.k]),mk('p',q.txt[0].toUpperCase()+q.txt.slice(1),q.open?'ok':q.open===false?'no':'')];if(s.h)h.push(mk('p','Otevírací doba je z OpenStreetMap, může být zastaralá.'))}
 else if(cur.bus){const b=live.find(b=>b.id==cur.bus);if(!b)return card(null);k=b.id+b.next+follow;if(k==ck)return;const t=mk('h2');t.append(mk('span',b.l.line,'n'),' '+b.l.to);const l=mk('ul');b.l.stops.forEach((s,i)=>{if(i<b.next||i>b.next+4)return;const li=mk('li');li.append(mk('span'),mk('span',s[0]),mk('b',hm(b.m+b.tm[i])));l.append(li)});const y=BUS[b.ty];h=[t,mk('p',`${y.name}, ${y.note}. Typ podle obvyklého nasazení na lince, poloha podle jízdního řádu, ne z GPS.`),l];const f=mk('button',follow?'Přestat sledovat':'Sledovat');f.onclick=()=>{follow=!follow;ck='';upd()};if(!walk?.on)h.push(f)}
else{const s=cur.stop,m=p.s/60,K=cur.k!=null?[cur.k]:s.p.map(q=>q.i);k=s.n+(m|0)+p.d+K;if(k==ck)return;const o=mhd.next(K,p),l=mk('ul');for(const[t,q,,id]of o){const li=mk('li'),w=Math.floor(t-m),r=live.find(b=>b.id==id);li.append(mk('span',q.line,'n '+(q.kind=='T'?'':'a')),mk('span',q.to),mk('b',w<1?'teď':w<30?w+' min':hm(((t%1440)+1440)%1440)));if(r){li.className='go';li.tabIndex=0;li.title='Ukázat vůz';li.onclick=()=>{follow=true;idle=false;card({bus:id})}}l.append(li)}
  h=[mk('h2',s.n)];if(s.p.length>1){const d=mk('div',null,'dirs'),bt=(x,i)=>{const b=mk('button',x);b.setAttribute('aria-pressed',(cur.k??null)==i);b.onclick=()=>{cur.k=i;ck='';upd()};d.append(b)};bt('Všechny směry',null);for(const q of s.p)if(q.dir)bt((q.ref?q.ref+': ':'')+'→ '+q.dir,q.i);h.push(d)}
  h.push(mk('p',o.length?'Odjezdy podle jízdního řádu':'V nejbližších hodinách odsud nic nejede'),l)}
 ck=k;const x=mk('button','✕');x.id='x';x.setAttribute('aria-label','Zavřít');x.onclick=()=>card(null);box.replaceChildren(x,...h);box.hidden=false}
// ---------- hledání ulic a zastávek
let hiM=null,panel,places,snd=new Sound(),routeM=null;
function pickPlace(e){idle=false;if(walk?.on){walk.to(e.x,e.y);if(e.p){walk.x=e.x+e.p.nx*3;walk.y=e.y+e.p.ny*3;walk.yaw=Math.atan2(-e.p.ny,-e.p.nx)}else if(e.s)walk.toStop(e.s.p[0])}else if(e.p){go(['',e.x,e.y,e.p.nx*38+8,e.p.ny*38+8,17]);card({place:e.p})}else if(e.s){go(['',e.x,e.y,-55,-80,62]);card({stop:e.s})}else{go(['',e.x,e.y,-90,-150,190]);mark(e.i)}$('q').blur();$('places').hidden=true;$('bp').setAttribute('aria-expanded',false)}
// vybraná ulice se na chvíli zvýrazní
function setShops(p){const m=new Map();for(const s of places.list){const o=places.state(s,p).open,k=s.i+'|'+s.e,f=o?7:o===false?8:6,q=m.get(k);if(!q||f==7||q[2]==8)m.set(k,[s.i,s.e,f])}for(const q of m.values())bld.setShop(...q)}
// nalezené spojení: trasa se vykreslí do mapy
function showTrip(r){if(routeM){scene.remove(routeM);routeM.geometry.dispose();routeM=null}if(!r)return;const P=[],K=[],N=trips_.N,cs={T:new T.Color(0xff3b2e),A:new T.Color(0x3d9bff),w:new T.Color(0xffffff)};let bx=[1e9,-1e9,1e9,-1e9];
 for(const l of r.legs){const L=l.t&&l.t.l,pts=[];if(L){const a=L.stops[l.i][1],b=L.stops[l.j][1],n=Math.ceil((b-a)/10);for(let k=0;k<=n;k++)pts.push(mhd.at(L,a+(b-a)*k/n))}else{const a=N[l.a],b=N[l.b],n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/10)||1;for(let k=0;k<=n;k++)pts.push([lerp(a.x,b.x,k/n),lerp(a.y,b.y,k/n)])}const c=cs[L?L.kind:'w'],w=L?4:1.8;
  for(let k=1;k<pts.length;k++){if(!L&&k%2)continue;const[ax,ay]=pts[k-1],[qx,qy]=pts[k],d=Math.hypot(qx-ax,qy-ay)||1,nx=-(qy-ay)/d*w,ny=(qx-ax)/d*w,v=(x,y,s)=>P.push(x+nx*s,zat(x,y)+1.2,-(y+ny*s));v(ax,ay,-1);v(qx,qy,-1);v(qx,qy,1);v(ax,ay,-1);v(qx,qy,1);v(ax,ay,1);for(let z=0;z<6;z++)K.push(c.r,c.g,c.b);bx=[Math.min(bx[0],qx),Math.max(bx[1],qx),Math.min(bx[2],qy),Math.max(bx[3],qy)]}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));routeM=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.72,depthTest:false,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false}));routeM.renderOrder=4;scene.add(routeM);
 if(!walk?.on){const s=Math.max(bx[1]-bx[0],bx[3]-bx[2],300);idle=false;go(['',(bx[0]+bx[1])/2,(bx[2]+bx[3])/2-s*.12,-s*.12,-s*.85,s*(innerWidth<700?1.5:.85)])}if(innerWidth<700)$('places').hidden=true;$('cx').hidden=false}
let trips_=null,shopT=-1;
function mark(i){if(hiM){scene.remove(hiM);hiM.geometry.dispose()}const P=[];for(const r of NET.roads){if(r[2]!=i)continue;const p=r[0];for(let k=2;k<p.length;k+=2){const ax=p[k-2],ay=p[k-1],bx=p[k],by=p[k+1],L=Math.hypot(bx-ax,by-ay)||1,n=Math.ceil(L/12),nx=-(by-ay)/L*3.2,ny=(bx-ax)/L*3.2;for(let j=0;j<n;j++){const v=(t,s)=>{const x=lerp(ax,bx,t)+nx*s,y=lerp(ay,by,t)+ny*s;return[x,zat(x,y)+.8,-y]},a=j/n,b=(j+1)/n;P.push(...v(a,-1),...v(b,-1),...v(b,1),...v(a,-1),...v(b,1),...v(a,1))}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));hiM=new T.Mesh(g,new T.MeshBasicMaterial({color:0xff4a38,transparent:true,opacity:.5,depthTest:false,depthWrite:false,side:T.DoubleSide,fog:false}));hiM.renderOrder=4;hiM.userData.t=performance.now();scene.add(hiM)}
let walk=null,WMAP,PATHS;
const wetAt=(x,y)=>{const i=((x-X0)/(X1-X0)*WMAP.width)|0,j=((Y1-y)/(Y1-Y0)*WMAP.height)|0;return WMAP.data[(j*WMAP.width+i)*4]>128};
// lávky a mosty pro pěší: cesty z mapy, po kterých se dá přejít řeka
function footways(){PATHS=new Set;const r=B.roads;let o=0;for(let q=0;q<r.n.length;q++){const n=r.n[q],c=r.c[q];if(c>8&&c<16)for(let i=1;i<n;i++){const[a,b,d,e]=[0,1,2,3].map(k=>r.p[(o+i-1)*2+k]/100),L=Math.ceil(Math.hypot(d-a,e-b)/1.5);for(let k=0;k<=L;k++){const x=lerp(a,d,k/L),y=lerp(b,e,k/L);if(wetAt(x,y)||r.b[q])PATHS.add(((x+6000)/2|0)*8192+((y+6000)/2|0))}}o+=n}}
const pathAt=(x,y)=>{const i=(x+6000)/2|0,j=(y+6000)/2|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(PATHS.has((i+a)*8192+j+b))return true;return false};
function makeWalk(){footways();walk=new Walk({gs,snd,places,now:()=>prague(simT),cam,ctl,dom:ren.domElement,scene,std,bld,mhd,tr,zat,U,names:NET.names,mobile:MOBILE,resize,card,live:()=>live,bounds:[X0,X1,Y0,Y1],calm:matchMedia('(prefers-reduced-motion:reduce)').matches,water:wetAt,paths:pathAt,half:c=>c==6?4.4:[5,4.5,4.25,3.75,3.5,3,3.2,2.6,2,4.4][c],
 place:(x,y)=>Math.abs(x-16)<75&&Math.abs(y+22)<75?'náměstí Přemysla Otakara II.':'',busAt:b=>[b.x+Math.cos(b.h)*2.2,b.y+Math.sin(b.h)*2.2,b.h],
 back:([x,y,h])=>go(['',x,y,-Math.cos(h)*70,-Math.sin(h)*70,46],1200)});$('walk').onclick=()=>{if(walk.on)return walk.leave();idle=false;fly=null;$('places').hidden=$('info').hidden=true;const s=cur?.stop,q=s&&(cur.k!=null?mhd.plat[cur.k]:s.p[0]);walk.enter(q?q.x:ctl.target.x,q?q.y:-ctl.target.z);if(q)walk.toStop(q)};$('leave').onclick=()=>walk.leave()}
// co je slyšet v místě kamery
function hear(p){const x=cam.position.x,y=-cam.position.z,h=Math.max(0,cam.position.y-zat(x,y)),k=1/(1+(h/70)**2);let c=0,n=0,b=[0,0];for(const q of tr.cars){const d=Math.hypot(q.x-x,q.y-y,h);if(d<160)n++;if(q.v>1)c+=Math.exp(-d/16)*Math.min(1,q.v/9)}for(const q of live){const d=Math.hypot(q.x-x,q.y-y,h),a=walk?.ride==q.id?1:Math.exp(-d/18);if(q.v>1)c+=a*.7;if(q.l.kind=='T'&&a>b[1])b=[q.v,a]}
 let g=0;for(const q of cells)if(q.lo&&Math.hypot(q.x-x,q.z+y)<300)g+=.3;const mo=p.m;snd.update({traffic:Math.min(1,n/40)*k+.12,car:Math.min(1,c),bus:b,rain:WX.precip>0&&!WX.snowing?Math.min(1,.4+WX.precip*.3):0,wind:WX.wind||0,high:Math.min(1,h/400),green:Math.min(1,g)*k,night:U.night.value,season:mo>2&&mo<9,hour:p.s/3600,tower:Math.max(0,1-Math.hypot(x-117,y-86)/1500)*(speed==1?1:0)})}
// ---------- smyčka
let comp=null,bloom,fx,grade;
// když grafika telefonu dokreslení nezvládne, kreslí se rovnou na obrazovku
function post(){if(Q.has('nopost'))return;let bad=false;ren.debug.onShaderError=(gl,p,v,f)=>{bad=true;console.error(gl.getProgramInfoLog(p),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f))};const o=makePost(ren,scene,cam,U,HASH),gl=ren.getContext();
 try{o.fx.setSize(64,64);for(const t of[o.comp.renderTarget1,o.fx.a]){ren.setRenderTarget(t);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!=gl.FRAMEBUFFER_COMPLETE)bad=true}ren.setRenderTarget(null);for(const m of o.fx.all)ren.compile(new T.Mesh(new T.PlaneGeometry(),m),cam)}catch{bad=true}ren.setRenderTarget(null);if(bad)return o.comp.dispose();comp=o.comp;bloom=o.bloom;fx=o.fx;grade=o.grade}
let frame=0,pt=0,fpsA=0,fpsN=0,dpr=Math.min(devicePixelRatio,MOBILE?1.6:2),keys={};
function resize(){ren.setPixelRatio(dpr);ren.setSize(innerWidth,innerHeight,false);if(comp){comp.setPixelRatio(dpr);comp.setSize(innerWidth,innerHeight)}cam.aspect=innerWidth/innerHeight;cam.fov=walk?.on?(cam.aspect<.8?74:62):cam.aspect<.8?58:46;cam.updateProjectionMatrix();lampPts.material.uniforms.px.value=innerHeight*dpr/(2*Math.tan(cam.fov*Math.PI/360))}
let lightT=-1e9,reach=MOBILE?.75:1;   // dohled drobných předmětů, na pomalém zařízení se zkrátí
function tick(now,force){const dt=Math.min(.1,(now-pt)/1000||.016);pt=now;frame++;const w=Date.now();if(!force)simT+=(w-last)*speed;last=w;U.time.value+=dt;const p=prague(simT);
 if(force||now-lightT>(speed>1?60:1000)){lightT=now;light(simT,p);$('clock').textContent=hm(p.s/60|0);if(document.activeElement!=$('time'))$('time').value=p.s/60|0;$('sub').textContent=new Date(Date.UTC(p.y,p.m-1,p.d)).toLocaleDateString('cs-CZ',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})+(sim?`, simulace: ${SIM[sim][0]}`:WX.temp!=null?`, ${Math.round(WX.temp)} °C`:'');$('now').classList.toggle('on',speed==1&&Math.abs(simT-w)<5000);upd()}
 {const m=p.d*1440+(p.s/60|0);if(places&&m!=shopT){shopT=m;setShops(p)}}if(frame%15==4&&snd.on)hear(p);
 moveBuses(p,dt*speed);moveCars(dt,p);rail.update(p,cam.position.x,cam.position.z);names.material.uniforms.show.value=walk?.on||tour?.on?0:1;names.material.depthTest=cam.position.y-zat(cam.position.x,-cam.position.z)<45;names.material.uniforms.ph.value=innerHeight/(2*Math.tan(cam.fov*Math.PI/360));
 if(tour?.on)tour.update(dt);else if(walk?.on){walk.update(dt,p)}else if(fly){const t=clamp((now-fly.s)/fly.ms,0,1),e=t<.5?4*t**3:1-(-2*t+2)**3/2;ctl.target.lerpVectors(fly.a,fly.t,e);cam.position.lerpVectors(fly.b,fly.c,e);if(t>=1)fly=null}
 else if(follow&&(cur?.bus||cur?.train)){const b=cur.bus?live.find(b=>b.id==cur.bus):rail.live.find(b=>b.id==cur.train);if(b){const t=PV.set(b.x,zat(b.x,b.y)+2.5,-b.y),d=t.clone().sub(ctl.target);if(d.length()>150){const q=['',b.x,b.y,-Math.cos(b.h)*42,-Math.sin(b.h)*42,24];go(q,1400);follow=true}else{const m=d.multiplyScalar(Math.min(1,dt*6));ctl.target.add(m);cam.position.add(m)}}}
 else if(idle&&!TEST&&!matchMedia('(prefers-reduced-motion:reduce)').matches)cam.position.sub(ctl.target).applyAxisAngle(Up,dt*.018).add(ctl.target);
 if(!walk?.on&&!tour?.on){const f=new T.Vector3(+!!keys.d-+!!keys.a,0,+!!keys.s-+!!keys.w);if(f.lengthSq()){f.applyAxisAngle(Up,ctl.getAzimuthalAngle()).multiplyScalar(dt*cam.position.distanceTo(ctl.target)*.9);ctl.target.add(f);cam.position.add(f)}
 ctl.target.x=clamp(ctl.target.x,X0,X1);ctl.target.z=clamp(ctl.target.z,-Y1,-Y0);const g=zat(ctl.target.x,-ctl.target.z);if(!fly&&ctl.target.y<g+1)ctl.target.y=g+1;ctl.update()}const cg=zat(cam.position.x,-cam.position.z)+1.7;if(cam.position.y<cg)cam.position.y=cg;
 if(hiM){const t=(now-hiM.userData.t)/9000;if(t>1){scene.remove(hiM);hiM.geometry.dispose();hiM=null}else hiM.material.opacity=.5*(1-t*t)}
 skyMesh.position.copy(cam.position);rainP.material.uniforms.cp.value.copy(cam.position);
 for(const c of cells){const n=Math.hypot(c.x-cam.position.x,cam.position.y*.8,c.z-cam.position.z)<c.d*reach;c.hi.visible=n;if(c.lo)c.lo.visible=!n}
 if(frame%20==1)stream();if(frame%6==2||force){const h=cam.position.y-zat(cam.position.x,-cam.position.z),r=h>330?0:MOBILE?150:260,dx=ctl.target.x-cam.position.x,dz=ctl.target.z-cam.position.z,l=Math.hypot(dx,dz)||1,m=Math.min(l,r*.6);if(bld.update(cam.position.x+dx/l*m,-(cam.position.z+dz/l*m),r,force))dirtyS=true;gs.update(cam.position.x+dx/l*m,-(cam.position.z+dz/l*m),h>300?0:MOBILE?180:300,force)}cam.updateMatrixWorld();shadow();if(comp){bloom.strength=lerp(.06,.34,U.night.value);grade.m.uniforms.night.value=U.night.value;comp.render()}else ren.render(scene,cam);if(frame%2||force)drawLabels();
 if(!TEST){fpsA+=dt;if(++fpsN==50){const a=fpsA/50;if(a>.034){if(reach>.55)reach=Math.max(.55,reach-.1);else if(fx?.level)fx.level=0;else if(dpr>.8){dpr=Math.max(.8,dpr*.85);resize()}}fpsA=fpsN=0}}}
async function main(){
 C=JSON.parse(new TextDecoder().decode(await get('data/city.json')));[X0,X1,Y0,Y1]=C.bounds;CELL=C.cell;NX=C.nx;NY=C.ny;U.bnd.value.set(X0,X1,Y0,Y1);
 const names=['buildings','water','roads','trees','lamps'],J=u=>get(u).then(b=>JSON.parse(new TextDecoder().decode(b))),detP=J('data/detail.json'),detB=get('data/detail.bin'),netP=Promise.all([J('data/mhd.json'),J('data/net.json')]),trP=J('data/trains.json'),R=await Promise.all([...names.map(n=>get(`data/${n}.bin`)),get('data/terrain.bin'),...['orto/all.webp','data/water.png','tex/roof.webp','tex/asphalt.webp','tex/cobble.webp','tex/grass.webp','tex/plaster.webp'].map(img)]);
 names.forEach((n,i)=>{B[n]={};for(const[k,[o,t,c]]of Object.entries(C.bins[n]))B[n][k]=new TY[t](R[i],o,c)});HT=new Int16Array(R[5]);
 $('lt').textContent='Stavím domy, ulice a stromy…';await step();
 ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',reversedDepthBuffer:true,preserveDrawingBuffer:TEST});ren.domElement.setAttribute('aria-label','3D model města');ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false;ren.toneMapping=T.ACESFilmicToneMapping;document.body.prepend(ren.domElement);
 scene=new T.Scene();world=new T.Group();scene.add(world);scene.fog=new T.FogExp2(0xffffff,.00016);cam=new T.PerspectiveCamera(46,1,1.5,20000);pm=new T.PMREMGenerator(ren);
 baseTex=tex(R[6],true,false);U.waterMap.value=tex(R[7],false,false);{const c=document.createElement('canvas');c.width=R[7].width;c.height=R[7].height;const g=c.getContext('2d',{willReadFrequently:true});g.translate(0,c.height);g.scale(1,-1);g.drawImage(R[7],0,0);WMAP=g.getImageData(0,0,c.width,c.height)}U.tRoof.value=tex(R[8]);U.tAsph.value=tex(R[9]);U.tCob.value=tex(R[10]);U.tGrass.value=tex(R[11]);U.tPla.value=tex(R[12]);orto();tiles[0].u0={oMap:{value:baseTex},oUV:{value:new T.Vector4(1,1,0,0)}};
 hemi=new T.HemisphereLight();sunL=new T.DirectionalLight();sunL.castShadow=true;sunL.shadow.mapSize.setScalar(MOBILE?2048:4096);sunL.shadow.camera.near=1;sunL.shadow.bias=.0002;sunL.userData.d=new T.Vector3(0,1,0);scene.add(hemi,sunL,sunL.target);
 skyMesh=sky();scene.add(skyMesh);
 lamps();terrain();water();await step();roadsMesh();await step();const DJ=await detP,DB=await detB,D={};for(const[k,[o,t,n]]of Object.entries(DJ.bins))D[k]=new TY[t](DB,o,n);bld=new Buildings({B:B.buildings,D,C:DJ,cells,bounds:[X0,X1,Y0,Y1],zat,patch,std,tiles,world,U});await bld.build(async k=>{$('lp').style.width=82+k*12+'%';await step()});trees();await step();vehicles(...await netP,DJ);rail=new Trains(await trP,zat,patch,std,cells);world.add(rail.group);landmarks();precip();
 ctl=new MapControls(cam,ren.domElement);Object.assign(ctl,{enableDamping:true,dampingFactor:.08,minDistance:7,maxDistance:6500,maxPolarAngle:1.53,zoomToCursor:!MOBILE});
 ctl.addEventListener('start',()=>{idle=false;fly=null});labels();go(PL[1],0);resize();post();resize();addEventListener('resize',resize);
 for(const p of PL){const b=document.createElement('button');b.textContent=p[0];b.onclick=()=>{idle=false;go(p);if(innerWidth<700)tog('bp','places',false)};$('pl').append(b)}
 {{const b=document.createElement('button');b.textContent='Sledovat vlak';b.onclick=()=>{const c=[...rail.live].sort((a,b)=>a.stand-b.stand||Math.hypot(a.x-1060,a.y+60)-Math.hypot(b.x-1060,b.y+60))[0];if(!c){b.textContent='Teď žádný nejede';return}idle=false;follow=true;card({train:c.id});if(innerWidth<700)tog('bp','places',false)};$('pl').append(b)}const b=document.createElement('button');b.textContent='Sledovat trolejbus';b.onclick=()=>{const c=live.filter(q=>!q.stand).sort((a,b)=>(b.l.kind=='T')-(a.l.kind=='T')||Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y))[0];if(!c){b.textContent='Teď žádný nejede';return}idle=false;follow=true;card({bus:c.id});if(innerWidth<700)tog('bp','places',false)};$('pl').append(b)}
 const tog=(b,i,v)=>{v??=$(i).hidden;$('places').hidden=$('info').hidden=$('wxp').hidden=true;$('bw').setAttribute('aria-expanded',false);$('bp').setAttribute('aria-expanded',false);$('bi').setAttribute('aria-expanded',false);$(i).hidden=!v;$(b).setAttribute('aria-expanded',v)};$('bw').onclick=()=>{tog('bw','wxp');wxPanel()};$('bp').onclick=()=>{tog('bp','places');if(!$('places').hidden&&!MOBILE)$('q').focus()};trips_=new Trips(mhd);places=new Places(DJ,bld);panel=new Panel({NET,mhd,trips:trips_,places,KIND,now:()=>prague(simT),pick:pickPlace,show:showTrip});$('cx').onclick=()=>{showTrip(null);$('cx').hidden=true};$('snd').onclick=()=>{const v=snd.toggle();$('snd').setAttribute('aria-pressed',v);$('snd').textContent=v?'Zvuk zapnutý':'Zvuk'};makeWalk();$('bi').onclick=()=>tog('bi','info');
 $('time').oninput=e=>{const p=prague(simT);simT+=(e.target.value*60-p.s)*1000;lightT=-1e9};$('time').onchange=e=>e.target.blur();
 const sp=[1,10,60,600];$('speed').onclick=()=>{speed=sp[(sp.indexOf(speed)+1)%4];$('speed').textContent=speed+'×'};$('now').onclick=()=>{simT=Date.now();speed=1;$('speed').textContent='1×';lightT=-1e9};
 addEventListener('keydown',e=>{if(e.target.tagName!='INPUT'){keys[e.key.toLowerCase()]=1;if('wasd'.includes(e.key.toLowerCase()))idle=false}if(e.key=='Escape'&&!walk?.on)card(null)});addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);
 tour=new Tour({cam,ctl,zat,mhd,rail,places,live:()=>live,now:()=>prague(simT),still:matchMedia('(prefers-reduced-motion:reduce)').matches});
 const endTour=()=>{if(tour.on){tour.stop();idle=false}};$('bt').onclick=()=>{if(walk.on)walk.leave();fly=null;follow=false;idle=false;card(null);tog('bp','places',false);tour.start()};$('endt').onclick=endTour;ren.domElement.addEventListener('pointerdown',endTour);addEventListener('keydown',e=>{if(e.key=='Escape'||'wasd'.includes(e.key))endTour()});
 // odkaz na právě zobrazený pohled
 const R1=v=>Math.round(v*10)/10;$('sh').onclick=async()=>{const u=new URL(location.href.split(/[?#]/)[0]),c=cam.position,t=ctl.target;u.hash=walk.on?'w='+[walk.x,walk.y,walk.yaw*57.3].map(R1):'v='+[c.x,-c.z,c.y,t.x,-t.z,t.y].map(R1);const say=s=>{$('sh').textContent=s;setTimeout(()=>$('sh').textContent='Sdílet tento pohled',2500)};try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'České Budějovice ve 3D',url:u.href});else{await navigator.clipboard.writeText(u.href);say('Odkaz je zkopírovaný')}}catch(e){if(e.name!='AbortError'){location.hash=u.hash;say('Odkaz je v adresním řádku')}}};
 {const m=/^#([vw])=([-\d.,]+)$/.exec(location.hash),a=m&&m[2].split(',').map(Number);if(a&&a.every(isFinite)){if(m[1]=='v'&&a.length==6){idle=false;cam.position.set(a[0],a[2],-a[1]);ctl.target.set(a[3],a[5],-a[4]);ctl.update()}else if(m[1]=='w'&&a.length==3){idle=false;walk.enter(clamp(a[0],X0,X1),clamp(a[1],Y0,Y1));walk.yaw=a[2]/57.3}}}
 $('lp').style.width='100%';if(TEST){window.city={async tiles(){for(let i=0;i<120;i++){stream();await new Promise(r=>setTimeout(r,50));if(!pend&&i>2)break}return TX.size},PL,go,cam,ctl,ren,scene,U,WX,cells,card,mhd,tr,NET,zat,upd,tick,ppl,rail,tour,setSim,places,trips:trips_,panel,showTrip,snd,get walk(){return walk},find(t){$('q').value=t;$('q').oninput();return[...$('found').querySelectorAll('button')].map(b=>(b.click&&b.textContent))},get live(){return live},shot(t,p,wx){if(t)simT=+new Date(t);if(p=='bus'){moveBuses(prague(simT));const q=live.filter(b=>!b.stand).sort((a,b)=>(b.l.kind=='T')-(a.l.kind=='T')||Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y))[0];go(['',q.x,q.y,-Math.cos(q.h)*24+9*Math.sin(q.h),-Math.sin(q.h)*24-9*Math.cos(q.h),10],0);card({bus:q.id})}else if(p)go(p,0);HR=null;if(wx)Object.assign(WX,wx);for(let i=0;i<60;i++){cam.updateMatrixWorld();moveBuses(prague(simT),.5);moveCars(.5,prague(simT))}envKey='';dirtyS=true;for(let i=0;i<2;i++)tick(performance.now(),true);return ren.info.render}};$('load').remove();return}
 weather();setInterval(weather,15*6e4);pt=performance.now();last=Date.now();ren.setAnimationLoop(tick);$('load').style.opacity=0;setTimeout(()=>$('load').remove(),800)}
main().catch(e=>{console.error(e);$('lt').textContent='Model se nepodařilo spustit: '+e.message});
