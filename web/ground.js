// Zem zblízka: vozovky vedlejších ulic, chodníky s obrubníky, ploty, živé ploty, zdi a mobiliář podle OSM.
import {pause} from './pace.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {tiled, box, cyl, CABINET} from './street.js';
import {streetHalf} from './lanes.js';
import {dec, surface} from './roads.js';
import {Rows} from './mem.js';
import {FIX, FIXC, urban} from './clutter.js';
import {PAVED} from './lavka.js';import {bez, mez, cut444, KRAJ} from './okraj444.js';
import {MLAT} from './park432.js';
import {ASFALT} from './asphalt.js';
const KERB = [2, 2, 2, 2, 0, 0, 0, 0, 0];   // úsek obrubníku: konce, jejich normály, dráha, čára, druh a volné konce
// společné vrcholy sousedních trojúhelníků jen jednou; chodníky (nn) mají míry v celých číslech po 2,5 mm
function* weld(p, g, nn, at) {
  const N = p.length / 3, I = new Uint32Array(N), S = []; for (let i = 0; i < N; i++) { if (i % 4000 == 3999) yield; let k = S.length - 1; const e = Math.max(0, k - 11); for (; k >= e; k--) { const j = S[k]; if (p[j * 3] == p[i * 3] && p[j * 3 + 2] == p[i * 3 + 2] && p[j * 3 + 1] == p[i * 3 + 1] && g[j * 4] == g[i * 4] && g[j * 4 + 1] == g[i * 4 + 1] && g[j * 4 + 3] == g[i * 4 + 3] && (!nn || nn[j * 3 + 1] == nn[i * 3 + 1] && nn[j * 3] == nn[i * 3] && g[j * 4 + 2] == g[i * 4 + 2])) break; } if (k < e) { k = S.length; S.push(i); } I[i] = k; }
  const n = S.length, P = new Float32Array(n * 3), G = nn ? new Int16Array(n * 4) : new Float32Array(n * 4), M = new Int8Array(n * 4), q = new T.BufferGeometry(); yield; for (let i = 0; i < n; i++) { if (i % 8000 == 7999) yield; const j = S[i]; for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[j * 3 + k]; M[i * 4 + k] = nn ? nn[j * 3 + k] * 127 : k == 1 ? 127 : 0; } for (let k = 0; k < 4; k++) G[i * 4 + k] = nn && k < 3 ? Math.round(g[j * 4 + k] * (k < 2 ? 400 : 40)) : g[j * 4 + k]; }
  q.setAttribute('position', new T.BufferAttribute(P, 3)); q.setAttribute(at, new T.BufferAttribute(G, 4)); q.setAttribute('normal', new T.BufferAttribute(M, 4, true)); q.setIndex(new T.BufferAttribute(n < 65536 ? new Uint16Array(I) : I, 1)); q.computeBoundingSphere(); return q;
}
const lerp = (a, b, t) => a + (b - a) * t, CS = 160;

// plochu náměstí dláždí square.js, ulice a chodníky se v ní nekreslí (stejné hrany jako EDGE ve square.js)
// staré město je mimo parky celé dlážděné; stín domů a koruny stromů na snímku tam nejsou tráva; druhé pole je okolí Slavie, na snímku ještě staveniště, dlažba je odhad (p metry od náměstí, m kanál g z water.png)
export const DLAZ = 'float dlaz(vec2 p,float m){float q=smoothstep(.3,.46,m)*max(step(abs(p.x-10.),190.)*step(abs(p.y+15.),240.),step(abs(p.x-130.),56.)*step(abs(p.y+300.),46.));q=max(q,step(abs(p.x+24.),52.)*step(-274.-.383*p.x,p.y)*step(p.y,-226.-.4*p.x));/* hlavní třída výstaviště je zpevněná celá, tráva jen kolem stánku */vec2 v=vec2(dot(p,vec2(.866,.499)),dot(p,vec2(.499,-.866)));q=max(q,step(abs(v.x+576.),16.5)*step(abs(v.y+997.),75.)*step(6.5,length(p-vec2(-980.8,546.6))));return q;}';
export const OFFSQ = '{vec2 w=vec2(vW.x,-vW.z);if(min(min(dot(w,vec2(0.9865,-0.1637))-(-46.99),dot(w,vec2(0.1621,0.9868))-(-85.23)),min(dot(w,vec2(-0.9801,0.1985))-(-87.67),dot(w,vec2(-0.1487,-0.9889))-(-47.86)))>-4.2)discard;}';
// asfalt ve stínu nesmí zmodrat od oblohy
export const SHADE = 'reflectedLight.indirectDiffuse*=mix(vec3(1.06,1.,.9),vec3(1.),snow);';
export {streetHalf};
export const parkAt = r => r[1] == 4 ? 4.55 : Math.max(streetHalf(r) - .88, 3.45);

export class Streets {
  constructor(net, zat, patch, std, world, u, J) {
    this.zat = zat; this.world = world; this.cells = new Map(); this.live = new Map(); this.net = net;
    net.roads.forEach((r, ri) => {
      const p = r[0], n = p.length / 2, w = streetHalf(r) + (r[1] == 9 && r[2] >= 0 && r[8] < 3 && !r[9] && p[0] < 930 && Math.abs(p[1]) < 60 && p[0] > 350 ? 5 : r[1] == 9 && r[2] >= 0 && r[8] < 3 && !r[9] && Math.hypot(p[0], p[1]) < 330 ? 3 : 0);   // dlážděné pěší ulice starého města a Lannova sahají až ke zdem
      let len = 0; const D = [];
      for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let dx = p[b * 2] - p[a * 2], dy = p[b * 2 + 1] - p[a * 2 + 1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; let f = 1; if (i && i < n - 1) { const ex = p[i * 2] - p[a * 2], ey = p[i * 2 + 1] - p[a * 2 + 1], e = Math.hypot(ex, ey) || 1; f = 1 / Math.max(.55, Math.abs((ex * dx + ey * dy) / e)); } D.push([p[i * 2], p[i * 2 + 1], -dy * f, dx * f]); }
      for (let i = 1; i < n; i++) { const A = D[i - 1], B = D[i], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < .05) continue; const k = this.key((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); (this.cells.get(k) || this.cells.set(k, []).get(k)).push({A, B, L, mx: (A[0] + B[0]) / 2, my: (A[1] + B[1]) / 2, s: len, w, r, ri, e0: i == 1, e1: i == n - 1}); len += L; }
    });
    // křižovatky, obrubníky a ostrůvky podle čtverců
    this.J = new Map(); this.marks = new Map(); this.zeb = J.zeb.map(([x, y, a, w]) => this.mark({x: x / 10, y: y / 10, c: Math.cos(a * Math.PI / 180), s: Math.sin(a * Math.PI / 180), w: w / 20, t: -1}));
    // obrubníky, které na sebe navazují a dělí je mezera do metru, se spojí, jinak chodník přetne pruh trávy
    { const S = new Map(), E = J.kerb.map(l => { const p = dec(l, 1), n = p.length, t = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], L = Math.hypot(x, y) || 1; return [x / L, y / L]; }, k = Math.floor(p[0][0] / 2) * 1e4 + Math.floor(p[0][1] / 2); (S.get(k) || S.set(k, []).get(k)).push([p[0], t(p[0], p[1]), l]); return [p[n - 1], t(p[n - 2], p[n - 1])]; });
      J.kerb.forEach((l, i) => { const [p, u] = E[i]; let m = 1, to = null; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const [q, v, r] of S.get((Math.floor(p[0] / 2) + a) * 1e4 + Math.floor(p[1] / 2) + b) || []) { const x = q[0] - p[0], y = q[1] - p[1], d = Math.hypot(x, y); if (r[0] == l[0] && d < m) { m = d; to = r != l && u[0] * v[0] + u[1] * v[1] > .9 && x * u[0] + y * u[1] > d * .8 ? q : null; } } if (to && m > .15) l.push(Math.round((to[0] - p[0]) * 10), Math.round((to[1] - p[1]) * 10)); }); }
    this.ends = new Map(); for (const l of J.kerb) { const p = dec(l, 1); for (const q of [p[0], p[p.length - 1]]) { const k = Math.round(q[0] * 5) * 1e5 + Math.round(q[1] * 5); this.ends.set(k, (this.ends.get(k) || 0) + 1); } }
    const put = this.put = (x, y, n, v) => { const k = this.key(x, y); let c = this.J.get(k); if (!c) this.J.set(k, c = {patch: [], kerb: new Rows(KERB), isl: [], lot: [], row: [], way: [], mez: []}); c[n].push(v); if (!this.cells.has(k)) this.cells.set(k, []); };
    for (const p of J.patch) put(p[0][0] / 10, p[0][1] / 10, 'patch', p); for (const p of J.isl) put(p[0] / 10, p[1] / 10, 'isl', p);
    J.kerb.forEach((l, id) => this.kerb(dec(l, 1), id, l[0], put));
    const f = `float a_=1.-smoothstep(150.,290.,distance(vW,cameraPosition));`;
    const keep = {blending: T.CustomBlending, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor};   // alfa nese značku vozovky pro odrazy
    const surf = {k: 'gs', b: 1, u, vd: 'attribute vec4 gv;varying vec3 vR;flat varying float vK;', v: 'vR=gv.xyz;vK=gv.w;', fd: 'varying vec3 vR;flat varying float vK;' + ASFALT + MLAT, c: `${OFFSQ}${f}
      bool wd=vR.z>90.;vec2 P=wd?mat2(.8,.6,-.6,.8)*vW.xz:vR.xy;float fw=(wd?max(fwidth(P.x),fwidth(P.y)):fwidth(vR.x))+.001,e=vR.z-abs(vR.x);float K=fract(vK+.01)-.01;vec4 asp=vK<.5?asf(vW.xz,K):vec4(.15,.147,.14,.5);vec3 c=asp.rgb;xR=mix(.88,.26,wet);float s=.45,sB=0.,sR=.9;
      if(vK>.5&&vK<1.5||vK>2.5&&vK<3.5){bool br=vK<2.;vec2 q=br?vec2(P.x*5.+.5*mod(floor(P.y*10.),2.),P.y*10.):vW.xz*.4,g=abs(fract(q)-.5)/(br?vec2(5.,10.):vec2(.4));float n1=smoothstep(br?.06:.12,.012,fw),t=h1(floor(q)),ed=min((br?.1:1.25)-g.x,(br?.05:1.25)-g.y),j=smoothstep(.007,.001,ed)*n1;
       c=mix(vec3(.25,.24,.225),mix(vec3(.29,.25,.21),vec3(.21,.215,.22),step(.5,h1(floor(q)+3.))),.4)*mix(.86,(.8+.3*t)*(1.-.6*j),n1)*(.8+.4*ns(vW.xz*.31))*(1.-.22*smoothstep(.5,.85,ns(vW.xz*1.3+9.)));c*=.93+.14*ns(vW.xz*55.)*n1;if(br&&vR.z>4.&&!wd)c=mix(c,vec3(.36,.35,.325)*(1.-.5*j)*(.9+.2*t),.85*smoothstep(.2+fw,.2,abs(mod(vR.y,6.)-3.)));   // světlé pásy napříč pěší ulicí
       sB=(smoothstep(0.,.014,ed)*.006+t*.0035+ns(vW.xz*60.)*.001)*smoothstep(.016,.004,fw);xR=mix(.7+.2*t,.2,wet);}
      if(vK>.5&&vK<1.5){vec2 o=vec2(vW.x-389.,vW.z-31.-(vW.x-385.)*.05)/vec2(36.,6.6);o*=o;c=mix(c,(dot(c,vec3(.333))+.12)*vec3(1.04,1.,.93),.75*step(dot(o,o),1.));}   // světlá dlažba na začátku Lannovy třídy podle snímku
      if(wd&&vK>1.25&&vK<1.5)c*=vec3(1.24,1.12,.89);   // písková dlažba
      if(vK>1.5&&vK<2.5){bool kr=!wd&&e<.26;vec2 px=fwidth(P);c=sett(kr?vec2(vR.y,e+.52):P,kr?px.yx:px,kr?2.:step(.25,K),sB,sR);xR=sR*mix(1.,.38,wet);}
      if(vK>3.5)c=mix(vec3(.33,.29,.23),vec3(.1,.12,.05),vK>4.5?.3+.5*step(.3,max(abs(fract(P.x*8.)-.5),abs(fract(P.y*8.)-.5))):0.)*(.75+.4*ns(vW.xz*2.));
      if(vK>5.5)c=vK<6.5?vec3(.27,.262,.245)*(.85+.25*ns(vW.xz*3.))*mix(1.,.5+.5*smoothstep(0.,.3,fract(P.y/.36)),smoothstep(.3,.05,fw)):vec3(.215,.175,.125)*(.7+.5*ns(vW.xz*2.3))*(.85+.3*ns(vW.xz*19.));   // schody a vyšlapaná pěšina
      if(vK>3.5&&vK<4.5||vK>6.5&&vK<7.5)mlat(c,xR,vW.xz,vR.x,e,vK>6.5,!wd);
      if(vK>.5&&vK<3.5&&!wd)c=mix(c,vec3(.085,.074,.052)*(.7+.6*ns(vW.xz*23.)),.85*smoothstep(.15,.03,e+(ns(vW.xz*2.7)-.5)*.24+(ns(vW.xz*13.)-.5)*.1));   // hlína z trávníku přes krajní kameny
      if(vK>7.5){float n=smoothstep(.35,.85,texture2D(tPla,vW.xz*1.3).r),t=smoothstep(.35,.85,texture2D(tPla,vW.zx*vec2(3.1,2.3)).g);c=mix(vec3(.048,.039,.03),vec3(.14,.11,.08),n*.55+t*.45)*(.75+.4*ns(vW.xz*3.));sB=.012*n+.006*t;xR=.95;}   // mulčovací kůra v záhonech
      if(vK<.5){float od=asp.w;
       {float d=smoothstep(.5,.0,e+(ns(vW.xz*2.1)-.5)*.5),n=ns(vW.xz*9.);c=mix(c,mix(vec3(.115,.1,.078),vec3(.075,.085,.035),K>.15?smoothstep(.45,.8,n):0.)*(.7+.6*n),d*(K>.05&&K<.15?.35:.55));}   // naplavená hlína u kraje, na dvorech i mech
       asfalt(c,xR,xB,vW.xz,P,!wd,vR.z,K,od,e);
       vec2 mh=vec2(vR.x-(h1(vec2(floor(vR.y/31.),4.))>.5?.9:-1.1),mod(vR.y,31.)-15.);float mr=length(mh);if(mr<.42&&vR.z>2.&&dot(vW.xz,vW.xz)>6.8e6){float g=step(.5,fract((mh.x+mh.y)*7.))*step(.5,fract((mh.x-mh.y)*7.));c=mix(vec3(.1,.095,.09)*(.7+.6*g),vec3(.03),smoothstep(.33,.345,mr)*smoothstep(.42,.4,mr));xR=mix(.8,.3,wet);xB=.0025*g;}}
      if(vK>.5&&vK<3.5&&!wd){float n=smoothstep(.05,.01,fw);c*=1.-.45*n*smoothstep(.022,.008,abs(e-.26))-.12*smoothstep(.27,.25,e);}   // krajní řada dlažby
      {vec2 o=vW.xz-vec2(1135.,-2370.);if(wd&&vK>1.15&&vK<1.25&&dot(o,o)<4900.)c*=vec3(1.02,.66,.56);}   // Retail park Okružní: stání z červené dlažby
      // Senovážné náměstí podle snímku: písková dlažba parkoviště, světlé pásy ve vjezdu
      {vec2 o=vW.xz-vec2(256.,243.);if(dot(o,o)<4900.){vec2 b=abs(vec2(dot(o,vec2(.907,-.421)),dot(o,vec2(.421,.907))));float m=vK<.5?step(b.x,24.)*step(b.y,25.)*.95:smoothstep(52.,46.,length(o))*step(vK,3.5);c=mix(c,(dot(c,vec3(.45,.45,.1))+.045)*vec3(1.16,1.02,.82),m*.85);o=vW.xz-vec2(230.4,184.);float s=dot(o,vec2(.385,.923)),d=dot(o,vec2(.923,-.385));if(s>1.&&s<30.&&vK>1.5&&vK<2.5)c=mix(c,vec3(.36,.345,.31),.75*smoothstep(.24,.2,min(abs(d),abs(d-2.8))));}}
      // předprostor nádraží: světlé desky (poloha ze snímku, rozměr desek je odhad)
      {vec2 o=vW.xz-vec2(998.6,-4.);float l=dot(o,vec2(.28,.96)),v=dot(o,vec2(.96,-.28));if(vK>.5&&vK<3.5&&l>-42.&&l<119.&&v>-9.3&&v<(l<-3.?18.:2.)){vec2 q=vec2(l/.8,v/.4+.5*mod(floor(l/.8),2.)),g=abs(fract(q)-.5);float n=smoothstep(.12,.02,fw),j=max(smoothstep(.485,.496,g.x),smoothstep(.475,.49,g.y))*n;c=vec3(.34,.325,.29)*(.86+.26*mix(.5,h1(floor(q)),n))*(.88+.24*ns(vW.xz*.7))*(1.-.5*j)*mix(1.,.72,wet);sB=-.003*j;xR=mix(.7,.25,wet);}}
      vec3 oc=textureLod(oMap,(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz)*oUV.xy+oUV.zw,5.).rgb;c*=mix(1.,clamp(dot(oc,vec3(.333))/.2,.75,1.3),.4);
      xB+=(vK>.5&&vK<3.5?sB:dot(texture2D(tAsph,vW.xz*.16,1.5).rgb,vec3(1.))*.012*(1.-.6*wet)*smoothstep(.08,.015,fw));if(wet>.05){float pu=pud(vW.xz)*smoothstep(0.,.4,wet);c*=1.-.45*pu;xR=mix(xR,.03,pu);xB*=1.-pu;}
      c*=mix(1.,.7,clamp(wet*1.7-.7*ns(vW.xz*.4),0.,1.));   // schne po skvrnách
      if(zima.x>0.){float dm=zima.x*(1.-snow)*smoothstep(.04,.14,wet)*(1.-smoothstep(.3,.6,wet))*smoothstep(.43,.58,ns(vW.xz*.21+5.)*.6+ns(vW.xz*.9)*.3+ns(vW.xz*3.7)*.1+.12*smoothstep(1.2,.1,e));c*=1.-.42*dm;xR=mix(xR,.6,dm);}   // vlhké fleky, které v zimě neoschnou
      // zbytky listí u krajnice od listopadu do března, v chomáčích; přimáčklé a hnědé
      {float lw=mo<6.?smoothstep(3.4,.5,mo):smoothstep(10.2,11.,mo);if(lw>0.&&(vK<.5||vK>3.5&&vK<4.5||vK>6.5&&vK<7.5)&&!wd&&e<1.2){float pk=step(3.5,vK);vec2 p=vW.xz*(11.+4.5*pk),i=floor(p);float r=h1(i+3.),k=r*6.28;vec2 o=mat2(cos(k),sin(k),-sin(k),cos(k))*(fract(p)-.5-.3*(vec2(r,h1(i+8.))-.5));float m=step(1.-lw*(.03+.55*smoothstep(.45,.7,ns(vW.xz*.33+2.)))*smoothstep(.95,.1,e+(ns(vW.xz*1.9)-.5)*.6),h1(i+11.))*smoothstep(.44,.36,length(o*vec2(1.+.7*pk*fract(r*13.),1.8)))*smoothstep(.035,.012,fw);c=mix(c,mix(vec3(.15,.085,.035),vec3(.07,.045,.028),max(h1(i+5.),.45*pk))*(1.-.3*wet),m*.92);xB+=m*.005;}}
      // zaschlá sůl: světlý povlak mimo koleje a u kraje
      if(zima.z>0.&&vK<.5){float l=abs(mod(abs(vR.x),3.3)-1.65);c=mix(c,vec3(.34,.34,.335),zima.z*(.08+.34*ns(vW.xz*.35)*mix(1.,.35,smoothstep(.45,.15,abs(l-.75)))+.25*smoothstep(1.1,.2,e+ns(vW.xz*2.)*.4)));}
      vec4 sq=rsn(vW.xz,wd?(K<.15?2.4+(ns(vW.xz*.4)-.5)*1.6:99.):vR.z<2.7?abs(vR.x)+1.65:vR.x,e,fw);if(vK>.5)sq=vec4(.8,.825,.86,snow*clamp(smoothstep(.3,.72,ns(vW.xz*.9)*.6+ns(vW.xz*4.)*.4)*.45+.34+.3*uSl,0.,.92));xB+=sq.a*(.012+.02*ns(vW.xz*6.))*smoothstep(.1,.02,fw);xR=mix(xR,mix(.92,.45,wet),sq.a);
      diffuseColor=vec4(mix(c,sq.rgb,sq.a),a_*(vK<.5?smoothstep(0.,.03+fw,e+.05-(K>.05&&K<.15?.04:.16)*ns(vW.xz*2.3)-(K<.05&&vR.z<2.7?.3*smoothstep(.62,.8,ns(vW.xz*.8+3.)):0.)-.07*ns(vW.xz*11.)):(vK>3.5&&vK<4.5||vK>6.5&&vK<7.5)?smoothstep(0.,vK>6.5?.3:.07,e-(vK>6.5?.14:.2)*ns(vW.xz*2.5)-.12*ns(vW.xz*11.)):smoothstep(-.02,vK>6.5?.5:.12,e+ns(vW.xz*2.5)*(vK>6.5?.3:.08))));xE=diffuseColor.rgb*lampL(0.)*1.3;`, l: SHADE};
    this.mat = patch(std({...keep, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6}), surf); 
    this.walk = patch(std({...keep, transparent: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8}), {k: 'gw', b: 1, u, vd: 'attribute vec4 gv;varying vec3 vR;flat varying float vK;', v: 'vR=gv.xyz*vec3(.0025,.0025,.025);vK=gv.w;', fd: 'varying vec3 vR;flat varying float vK;', c: `${OFFSQ}${f}
      // 0 dlažba, 1 obrubník, 2 hmatový pás, 3 kontrastní pás, 4 špína a stín u obrubníku, 5 ostrůvek, 6 svah za chodníkem, 7 krajnice bez chodníku: asfalt dosáhne až k obrubníku; zlomek ve vR.z je blízkost zdi
      float fw=max(max(fwidth(vR.x),fwidth(vR.y)),.0005),A=a_,ct=step(length(vW.xz),900.),sn=.62*smoothstep(.2,.6,ns(vW.xz*.8)+.25);vec3 c;xR=.9;
      ${KRAJ}if(vK>6.5){float t=clamp(1.-vR.x/.42,0.,1.);c=mix(asf(vW.xz,.2).rgb*.9,vec3(.045,.04,.032),t*t*(.42+.3*ns(vW.xz*5.)));A*=smoothstep(1.1,.55,vR.x+(ns(vW.xz*2.)-.5)*.3);sn=.85;}
      else if(vK>5.5){float g_,b_;c=gnd(vW,0.,g_,b_);xB=b_;sn=mix(.62,.96,g_);c=mix(vec3(.24,.236,.225)*(.8+.3*ns(vW.xz*4.)),c*(.75+.25*vR.x),smoothstep(.24,.3,vR.x));{float n=ns(vW.xz*2.1)*.6+ns(vW.xz*9.)*.4,m=smoothstep(.27,.32,vR.x)*smoothstep(.95,.45,vR.x+(n-.5)*.5);c=mix(c,mix(vec3(.12,.097,.068),vec3(.06,.1,.028),smoothstep(.5,.6,ns(vW.xz*5.+7.))*(.3+.7*leaf))*(.7+.6*ns(vW.xz*31.)),m*smoothstep(.36,.56,n)*.85);}   // u obrubníku hlína a plevel
     A*=smoothstep(1.,.45,vR.x+(ns(vW.xz*6.)-.5)*.5);}
      else if(vK>3.5&&vK<4.5){float e=clamp(1.-vR.x,0.,1.);float s=snow*smoothstep(.15,.6,e+(ns(vW.xz*3.)-.5)*.5),da=e*e*(.42+.3*ns(vW.xz*5.));c=mix(vec3(.045,.04,.032),vec3(.2,.17,.125),smoothstep(.48,.72,ns(vW.xz*.55+3.))*smoothstep(.15,.6,e)*.8);
       if(vR.z>99.5){   // rigol: dvouřádek žulových kostek, nebo betonová přídlažba 25 x 50 cm
        float id=floor(vR.z+.5);bool k=id<199.5;float x=vR.x*.42,w=k?.21:.25;vec2 z=k?vec2(.105,.11):vec2(.25,.5),p=vec2(x,vR.y)/z;if(k)p+=vec2(0.,.5*mod(floor(p.x),2.)+.3*h1(vec2(floor(p.x),id)))+(vec2(ns(vW.xz*6.),ns(vW.xz*6.+4.))-.5)*.14;vec2 i=floor(p),g=(.5-abs(fract(p)-.5))*z;float t=h1(i+id),d=min(g.x,g.y),jw=k?.01:.005,nb=smoothstep(.009,.003,fw),j=smoothstep(jw+fw,jw*.4,d)*min(1.,2.*jw/(jw+fw)),m=smoothstep(fw,-fw,x-w);
        vec3 q=(k?mix(vec3(.2,.203,.205),vec3(.25,.235,.205),step(.75,t))*(.85+.3*t):vec3(.235,.23,.218)*(.86+.2*t))*(.8+.35*ns(vW.xz*4.))*mix(1.,.8+.4*ns(vW.xz*70.),nb);q=mix(q,vec3(.06,.054,.044),j*.7);
        c=mix(c,mix(q,c,clamp(da*1.15+.35*smoothstep(.6,.75,ns(vW.xz*.9)),0.,.85)),m);da=max(da,m);xB=m*nb*((k?.006:.003)*smoothstep(0.,k?.03:.01,d)+.002*t);}
       A*=mix(da,.85,s);sn=mix(.4,.9,s);
       // písek z posypu a spadané listí u obrubníku; listí je nejvíc v listopadu, v zimě zbytky
       if(zima.z>0.){float q=zima.z*smoothstep(.2,.85,e+(ns(vW.xz*1.7)-.5)*.7)*(.5+.5*ns(vW.xz*.6));c=mix(c,vec3(.25,.232,.2)*(.55+.9*ns(vW.xz*43.)),q*.8);A=max(A,q*.85*a_);}
       float lf=mo<4.5?.3*(1.-smoothstep(2.5,4.3,mo)):smoothstep(9.2,10.5,mo)*(1.-.75*smoothstep(10.8,11.8,mo));if(lf>.01&&fw<.03){vec2 p=vW.xz*13.,i=floor(p);float r=h1(i+3.),k=r*6.28;vec2 o=mat2(cos(k),sin(k),-sin(k),cos(k))*(fract(p)-.5-.3*(vec2(r,h1(i+8.))-.5));float m=step(1.-lf*e*1.5*smoothstep(.3,.6,ns(vW.xz*.35)),h1(i))*smoothstep(.42,.36,length(o*vec2(1.,1.9)))*smoothstep(.03,.012,fw);c=mix(c,mix(vec3(.2,.11,.035),vec3(.12,.07,.035),r),m);A=max(A,m*a_*.95);xB=m*.006;}}
      else if(vK>2.5&&vK<3.5){c=vec3(.5,.49,.46)*(.85+.2*ns(vW.xz*7.));}
      else if(vK>1.5&&vK<2.5){vec2 q=vR.xy*20.;float d=length(fract(q)-.5),nr=smoothstep(.02,.004,fw),j=smoothstep(.47,.495,max(abs(fract(vR.x*5.)-.5),abs(fract(vR.y*5.)-.5)))*nr;c=vec3(.245,.112,.085)*(.82+.3*ns(vW.xz*3.))*(.9+.2*h1(floor(vR.xy*5.)))*(1.-.45*j)*(1.+.22*nr*(smoothstep(.36,.2,d)-.4));xB=.004*nr*smoothstep(.38,.2,d);}
      else if(vK>.5&&vK<1.5){   // stovky ve vR.z: 1 žula (kusy různě dlouhé a zlámané), jinak beton po metru
       float id=floor(vR.z+.5);bool gr=id>99.5&&id<199.5;float nr=smoothstep(.05,.01,fw),nb=smoothstep(.01,.003,fw),i=floor(vR.y+.5),d=vR.y-i-(gr?.44*(h1(vec2(i,id))-.5):0.),t=h1(vec2(i+step(0.,d),id+3.)),w=gr?.008:.004,j=smoothstep(w+fw,w*.4,abs(d))*min(1.,2.*w/(w+fw)),ar=abs(vR.x),
       n=ns(vec2(vR.y*7.,id))*.55+ns(vec2(vR.y*29.,vR.x*26.))*.45+.16*smoothstep(.07,.0,abs(d))-(gr?0.:.05),ch=smoothstep(.58,.68,n)*smoothstep(.008+.11*max(n-.54,0.),.002,ar)*smoothstep(.02,.006,fw);   // ch: uštípnutá hrana
       c=gr?mix(vec3(.255,.255,.25),vec3(.274,.264,.246),step(.72,t))*mix(1.,.78+.44*ns(vW.xz*85.+vW.y*60.),smoothstep(.006,.002,fw)):vec3(.272,.267,.256)*mix(1.,.88+.24*ns(vW.xz*60.),nb);c*=(gr?.78+.3*t:.88+.14*t)*(.84+.3*ns(vW.xz*2.7));
       c*=vR.x<0.?mix(1.,.5,smoothstep(-.02,-.14,vR.x+.05*(ns(vec2(vR.y*3.,1.))-.5))):1.+.14*smoothstep(.03,.0,vR.x)*nr;c*=1.-.3*smoothstep(.06,.0,abs(d))*ns(vW.xz*8.);   // dole mokrá špína, u spáry zatekliny
       c=mix(c,c*.62+.03*ns(vW.xz*120.),ch);c=mix(c,mix(vec3(.06,.054,.045),vec3(.06,.07,.032),smoothstep(.55,.7,ns(vW.xz*1.1+20.))),j*.85);xB=(-.010*smoothstep(.02,.0,ar)-.012*ch-.008*j+(gr?.0012*ns(vW.xz*22.)+.003*t:0.))*nb;}
      else{float tn=floor(vR.z+.5),cl=floor(tn/200.);tn-=cl*200.;bool wd=tn>99.5;if(wd)tn-=100.;vec2 q=vR.xy;float h=vK>4.5?.55:h1(vec2(tn,3.)),nr=smoothstep(.12,.02,fw),sk=smoothstep(.6,.74,ns(vW.xz*.45+11.)),nb=smoothstep(.014,.004,fw);vec3 dj=mix(mix(vec3(.066,.058,.046),vec3(.15,.13,.1),smoothstep(.5,.75,ns(vW.xz*.37+31.))),vec3(.06,.072,.03),smoothstep(.56,.7,ns(vW.xz*.8+20.))*(.35+.65*smoothstep(1.,1.9,vR.x)));   // sk: propadlé místo, kde jsou spáry širší a kusy nakloněné
       vec3 as=vec3(.172,.17,.164)*(.3+.7*dot(texture2D(tAsph,vW.xz*.45).rgb,vec3(.333))/.11)*(1.+(ns(vW.xz*110.)-.5)*.5*smoothstep(.012,.003,fw));bool mz=h<.42&&ct>.5,bd=h<.3;if(cl>.5){mz=cl>1.5&&cl<2.5;bd=cl>2.5;h=.45+.24*h;}   // povrch z mapy má přednost před odhadem
       if(mz){   // mozaika z kostek po 6 cm s tmavou řadou u kraje
        vec2 p=q*15.5+vec2(ns(q*1.3),ns(q*1.3+4.))*.25+vec2(ns(q*9.),ns(q*9.+4.))*.22;float n2=smoothstep(.035,.008,fw),t=h1(floor(p));vec2 g=abs(fract(p)-.5);float j=smoothstep(.36,.49,max(g.x,g.y)+.05*ns(q*40.)+.05*sk);c=mix(vec3(.275,.27,.258),vec3(.12,.122,.128),step(abs(q.x-.42),.065)+step(abs(q.x-1.92),.065))*mix(.8,.74+.45*t,n2);c=mix(c,dj,.6*j*n2);xB=(.006*(1.-j)+(.003+.004*sk)*t)*nb;}
       else if(bd){   // betonové dlaždice 30 cm, některé prasklé nebo propadlé
        vec2 p=q/.3,i=floor(p),l=fract(p)-.5,g=abs(l);float t=h1(i),t2=h1(i+2.),j=smoothstep(.477-.012*sk-fw*3.,.494,max(g.x,g.y))*min(1.,.016/(.008+fw)),k=t*6.28,cr=step(.94-.12*sk,t2)*smoothstep(.022,.006,abs(dot(l,vec2(cos(k),sin(k)))+.09*(ns(p*5.)-.5)+.1*(t-.5)))*nr;c=vec3(.235,.231,.221)*(.86+.24*mix(.5,t,nr))*(1.-.55*cr);c=mix(c,dj,.75*j);xB=(-.005*j-.004*cr+.004*t2+dot(l,vec2(t-.5,t2-.5))*(.004+.02*sk))*nb;}
       else if(h<mix(.7,.93,ct)){   // zámková dlažba 20 x 10 cm na vazbu
        vec2 p=vec2(q.y*5.+.5*mod(floor(q.x*10.),2.),q.x*10.),i=floor(p),g=.5-abs(fract(p)-.5);float n2=smoothstep(.05,.01,fw),t=h1(i),j=smoothstep(.007+.004*sk+fw*.8,.0015,min(g.x*.2,g.y*.1))*min(1.,.014/(.006+fw)),rd=step(.6,h)*step(abs(q.x-1.13),.72);c=mix(vec3(.215,.212,.205),vec3(.24,.165,.137),rd*.75)*mix(.95,1.+(t-.5)*.26,n2);c=mix(c,dj,.72*j);xB=(smoothstep(0.,.012,min(g.x*.2,g.y*.1))*.005+.002*t+dot(fract(p)-.5,vec2(t-.5,h1(i+5.)-.5))*(.003+.011*sk))*nb;}
       else{h=1.;c=as;xB=dot(texture2D(tAsph,vW.xz*.55).rgb,vec3(.333))*.012*nr;float k=crk(vW.xz*.75)*nr;c*=1.-.45*k;c*=1.-.35*nr*smoothstep(.012,.004,abs(fract(q.y/6.)-.5)*6.);}   // litý asfalt s pracovní spárou po 6 m
       c*=1.-.14*sk*step(h,.99);
       if(vK<.5){float y=floor(q.y/10.),r=h1(vec2(y,tn+7.)),d=abs(mod(q.y,10.)-3.-4.*r)-.35-.6*h1(vec2(tn,y));if(r>.72){float m=smoothstep(fw,-fw,d),o=smoothstep(.02,.006,abs(d))*nr;c=h>.99?mix(c,c*(r>.86?.72:1.18),m):r>.9?mix(c,as*.85,m):c*(1.-.17*m*(r>.8?1.:-.7));if(r>.9&&h<.99)xB=mix(xB,.006,m);c*=1.-.35*o;}}   // pruhy po výkopech: přeskládaná dlažba nebo zalité asfaltem
       c*=.86+.26*ns(vW.xz*.6);c*=1.-.25*smoothstep(.7,.0,vR.x>1.4&&!wd?(2.1-vR.x)*2.:1.)*ns(vW.xz*4.);
       if(wd){float e=clamp((vR.z-floor(vR.z+.5))*2.22,0.,1.),n=ns(vW.xz*2.1);c=mix(c,mix(vec3(.055,.05,.042),vec3(.06,.075,.03),smoothstep(.55,.75,n)*smoothstep(.5,.75,e)),e*e*(.45+.45*n));}}   // špína a mech u zdi
      if(vK<3.5||vK>4.5&&vK<5.5)c*=1.-.16*smoothstep(.6,.75,ns(vW.xz*.7+3.));xR=mix(xR,.35,wet);c*=mix(1.,.72,wet);
      // zimní posyp: kamenná drť, zblízka jednotlivá zrnka
      if(zima.z>0.&&vK<3.5){float n=ns(vW.xz*.5);c=mix(c,vec3(.23,.225,.215),zima.z*.3*n);vec2 g=vW.xz*70.,i=floor(g);c=mix(c,vec3(.12+.4*h1(i+3.)),zima.z*step(1.-.16*n,h1(i))*step(length(fract(g)-.5),.4)*smoothstep(.012,.004,fw));}
      // vyšlapaný pruh uprostřed chodníku: sníh je tam udusaný, šedý a místy prošlapaný až na dlažbu
      float td=vK<.5&&snow>.01?smoothstep(.85,.3,abs(vR.x-1.05)+(ns(vW.xz*1.2)-.5)*.6)*(.35+.65*smoothstep(.25,.7,ns(vW.xz*4.3)*.6+ns(vW.xz*11.)*.4))*(1.-.7*uSl):0.;sn*=1.-.62*td;
      diffuseColor=vec4(mix(c,vec3(.85,.88,.92)*(1.-.3*td),snow*sn),A);xE=diffuseColor.rgb*lampL(0.)*1.3;`});
  }
  // lomená čára obrubníku po čtvercích; volný konec (vjezd) se sníží
  kerb(p, id, fl, put) {
    const n = p.length, e = q => Math.round(q[0] * 5) * 1e5 + Math.round(q[1] * 5), shut = Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) < .15, d = p.slice(1).map((q, i) => { const a = q[0] - p[i][0], b = q[1] - p[i][1], L = Math.hypot(a, b) || 1; return [a / L, b / L, L]; }), N = p.map((_, i) => { const a = d[i ? i - 1 : shut ? n - 2 : 0], b = d[i < n - 1 ? i : shut ? 0 : n - 2]; let x = a[1] + b[1], y = -a[0] - b[0]; const L = Math.hypot(x, y) || 1; x /= L; y /= L; const f = 1 / Math.max(.6, x * a[1] - y * a[0]); return [x * f, y * f]; }); let s = 0; for (let i = 1; i < n; i++) { const L = d[i - 1][2]; put((p[i][0] + p[i - 1][0]) / 2, (p[i][1] + p[i - 1][1]) / 2, 'kerb', [p[i - 1], p[i], N[i - 1], N[i], s, id, fl, shut || this.ends.get(e(p[0])) > 1 ? 1e9 : 0, shut || this.ends.get(e(p[n - 1])) > 1 ? 1e9 : d.reduce((a, q) => a + q[2], 0)]); s += L; }
  }
  // parkoviště, nízké obrubníky a hmatové úpravy se dotáhnou až po spuštění; hotové čtverce se přestaví po jednom
  async pave(D, W, F) {
    this.wall = F?.w; this.sort = F?.m; for (const [x, y, g] of F?.d || []) this.mark({x: x / 10, y: y / 10, g: g / 10});
    for (const w of W?.way || []) this.put(w[2] / 10, w[3] / 10, 'way', w); for (const p of [...W?.area || [], ...PAVED]) this.put(p[1][0] / 10, p[1][1] / 10, 'lot', p);
    D.lot.forEach(p => this.put(p[1][0] / 10, p[1][1] / 10, 'lot', p)); D.row.forEach(r => this.put(r[0] / 10, r[1] / 10, 'row', r)); await pause(); let i = 0; const gap = split(W?.way || []); for (const l of D.low) { for (const g of gap(dec(l))) for (const p of bez(g)) this.kerb(p, i++, 3, this.put); await pause(); } mez(this);
    D.tac.forEach((t, i) => this.zeb[i].t = t); for (const [x, y] of D.stop) this.mark({x: x / 10, y: y / 10}); this.stale = [...this.live.keys()]; this.job = null;
  }
  // šířka chodníku až ke zdi domu na dráze s0..s1 obrubníku (walls.json); 0 = základní chodník
  wide(id, s0, s1) { const w = this.wall?.[id], m = (s0 + s1) * 5; if (!w || m <= w[0] || m >= w[w.length - 2]) return 0; let i = 2; while (w[i] < m) i += 2; const f = s => (w[i - 1] + (w[i + 1] - w[i - 1]) * (s * 10 - w[i - 2]) / (w[i] - w[i - 2])) / 10, a = f(s0), b = f(s1); return Math.max(a, b) > 2.15 ? [a, b].map(v => v > 2.15 ? v + .12 : 2.1) : 0; }
  // tytéž pásy jako plochy pro grass.js, aby jimi neprorůstala tráva
  // střed malého kruhového objezdu je zelený (podle snímku); velké a protáhlé ostrůvky zůstávají dlážděné
  hub(p, z0, tri) {
    let A = 0, l = 0, x = 0, y = 0; const n = p.length - 1; for (let i = 0; i < n; i++) { const [a, b] = [p[i], p[i + 1]]; A += (a[0] * b[1] - b[0] * a[1]) / 2; l += Math.hypot(b[0] - a[0], b[1] - a[1]); x += a[0] / n; y += a[1] / n; } A = Math.abs(A); if (A < 35 || A > 100 || 12.57 * A < .95 * l * l) return;
    const g = (q, r) => { const X = x + (q[0] - x) * r, Y = y + (q[1] - y) * r; return [X, z0(X, Y) + .34 + .22 * (1 - r), -Y]; }; for (let i = 0; i < n; i++) for (const [r, R] of [[0, .4], [.4, .82]]) { const a = p[i], b = p[i + 1], v = [g(a, r), g(a, R), g(b, R), g(b, r)]; for (const T of r ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2]]) { const q = T.map(j => v[j]), s = (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]); if (s < 0) q.reverse(); tri(...q, [[1, 0, 5], [1, 1, 5], [1, 2, 5]], 6, [0, 1, 0]); } }
  }
  async strips() { const o = []; if (this.wall) for (const c of this.J.values()) { await pause(); for (const [A, B, nA, nB, s, id, fl] of c.kerb) { if (fl != 1 || !this.wall[id]) continue; const L = Math.hypot(B[0] - A[0], B[1] - A[1]), g = (t, w) => [0, 1].map(i => Math.round((lerp(A[i], B[i], t) + lerp(nA[i], nB[i], t) * w) * 10)); for (let a = 0; a < L; a += 25) { const b = Math.min(L, a + 25), w = this.wide(id, s + a, s + b); if (!w) continue; const v = [g(a / L, 0), g(a / L, w[0]), g(b / L, w[1]), g(b / L, 0)]; o.push([1, v.flatMap((e, n) => n ? [e[0] - v[n - 1][0], e[1] - v[n - 1][1]] : e)]); } } } return o; }
  mark(m) { const k = Math.floor(m.x / 40) * 4096 + Math.floor(m.y / 40); (this.marks.get(k) || this.marks.set(k, []).get(k)).push(m); return m; }
  // kde se úsek obrubníku dělí: přechody (snížený nájezd, hmatové pásy), zastávky a volné konce
  cuts(A, B, L, s, fl, s0, s1, id) {
    const M = [], c = [0, 1], add = t => t > .001 && t < .999 && c.push(t), dx = (B[0] - A[0]) / L, dy = (B[1] - A[1]) / L, x = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2, a = Math.floor(x / 40), b = Math.floor(y / 40);
    if (fl != 3) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const m of this.marks.get((a + i) * 4096 + b + j) || []) {
      if (m.w) { const u0 = (A[0] - m.x) * m.c + (A[1] - m.y) * m.s, k = dx * m.c + dy * m.s, v = -(x - m.x) * m.s + (y - m.y) * m.c; if (Math.abs(k) < .3 || Math.abs(Math.abs(v) - m.w) > 2.2 || Math.min(Math.abs(u0), Math.abs(u0 + k * L)) > 2.7 && u0 * (u0 + k * L) > 0) continue; for (const q of [-2.7, -2, .9, 1.7, 2, 2.7]) add((q - u0) / k / L); M.push([m, u0, k]); }
      else if (m.g) { const u0 = (A[0] - m.x) * dx + (A[1] - m.y) * dy, o = (A[0] - m.x) * dy - (A[1] - m.y) * dx, e = m.g + .5; if (fl != 1 || Math.abs(o) > .5 || u0 > e || u0 + L < -e) continue; for (const q of [-e, -m.g, m.g, e]) add((q - u0) / L); M.push([m, u0, 1]); }
      else if (fl == 1) { const u0 = (A[0] - m.x) * dx + (A[1] - m.y) * dy, o = (A[0] - m.x) * dy - (A[1] - m.y) * dx; if (Math.abs(o) > 3.5 || u0 > 1 || u0 + L < -12) continue; for (const q of [-12, -.4, .4, 1]) add((q - u0) / L); M.push([m, u0, 1]); }
    }
    const w = fl == 1 && this.wall?.[id]; if (w) for (let i = 0; i < w.length; i += 2) if (w[i] != w[i - 2]) add((w[i] / 10 - s) / L);
    if (fl != 3) { if (s0 < 1 && s < .9) { add((.9 - s) / L); } if (s1 < 1e8 && s + L > s1 - .9) add((s1 - .9 - s) / L); }
    c.sort((p, q) => p - q); for (let i = c.length - 2; i > 0; i--) if ((c[i + 1] - c[i]) * L < .06 || c[i] * L < .06) c.splice(i, 1); const low = t => { let d = 0; const e = Math.min(s0 < 1 ? s + t * L : 9, s1 < 1e8 ? s1 - s - t * L : 9); if (fl != 3) d = Math.max(0, 1 - e / .9); for (const [m, u, k] of M) if (m.w) d = Math.max(d, Math.min(1, (2.7 - Math.abs(u + k * t * L)) / .7)); else if (m.g) d = Math.max(d, Math.min(1, (m.g + .5 - Math.abs(u + t * L)) * 2)); return d; };
    // co leží uprostřed dílku: 1 přechod s hmatovou úpravou, 2 i signální pás, 3 zastávka, 4 zastávka se signálním pásem
    const at = t => { for (const [m, u, k] of M) { if (m.g) continue; const q = u + k * t * L; if (m.w) { if (m.t == 1 && Math.abs(q) < 2) return q > .9 && q < 1.7 ? 2 : 1; } else if (q > -12 && q < 1) return Math.abs(q) < .4 ? 4 : 3; } return 0; };
    return {c, low, at};
  }
  // nejbližší ulice: [vzdálenost, úsek, poměr na úseku]
  nearest(x, y, ok = () => true) {
    const q = this.last, far = s => { const dx = s.B[0] - s.A[0], dy = s.B[1] - s.A[1], t = Math.min(1, Math.max(0, ((x - s.A[0]) * dx + (y - s.A[1]) * dy) / (s.L * s.L))); T = t; return Math.hypot(x - s.A[0] - dx * t, y - s.A[1] - dy * t); }; let T = 0;
    // úsek z minula dá horní mez, takže většinu ostatních vyřadí už vzdálenost od jejich středu
    for (let top = q && ok(q.r) ? far(q) + 1e-6 : 1e9; ; top = 1e9) {
      let m = 1e9, S, t; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const s of this.cells.get(this.key(x + i * CS, y + j * CS)) || []) { const u = x - s.mx, v = y - s.my, r = (m < top ? m : top) + s.L / 2 + .01; if (u * u + v * v > r * r || !ok(s.r)) continue; const d = far(s); if (d < m) { m = d; S = s; t = T; } }
      if (S && m <= top) { this.last = S; return [m, S, t]; } if (top == 1e9) return [1e9];
    }
  }
  key(x, y) { return Math.floor((x + 6400) / CS) * 256 + Math.floor((y + 6400) / CS); }
  // čtverce do vzdálenosti reach ukáže; nové začne stavět o 25 m dřív a staví je po krocích work()
  update(x, y, reach, all) {
    const R = Math.ceil((reach + 25) / CS), want = this.want = new Set(), soon = new Set(), Q = this.todo = [];
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const px = (Math.floor((x + 6400) / CS) + i + .5) * CS - 6400, py = (Math.floor((y + 6400) / CS) + j + .5) * CS - 6400, d = Math.hypot(px - x, py - y) - CS * .7; if (d > reach + (reach ? 25 : 0)) continue; const k = this.key(px, py); if (!this.cells.has(k)) continue; soon.add(k); if (d <= reach) want.add(k); if (!this.live.has(k) && this.job?.k != k) Q.push([d, k]); }
    Q.sort((a, b) => a[0] - b[0]); if (all) { if (this.job) { Q.push([0, this.job.k]); this.job = null; } this.work(1e9); }
    for (const [k, g] of this.live) { const v = want.has(k); if (!soon.has(k) && this.live.size > (reach < 200 ? 24 : 60)) { for (const m of g) { this.world.remove(m); m.geometry.dispose(); } this.live.delete(k); } else for (const m of g) m.visible = v; }
  }
  // nejvýš ms práce; po dostavbě nových čtverců se po jednom přestaví zastaralé
  work(ms) {
    const t = performance.now();
    do {
      if (!this.job) { let k; while (this.todo?.length && k === undefined) { const q = this.todo.shift()[1]; if (!this.live.has(q)) k = q; } while (k === undefined && this.stale?.length) { const q = this.stale.pop(); if (this.live.has(q)) k = q; } if (k === undefined) return; this.job = {k, g: this.steps(k)}; }
      const r = this.job.g.next(); if (!r.done) continue; const {k} = this.job; this.job = null; for (const m of this.live.get(k) || []) { this.world.remove(m); m.geometry.dispose(); } this.live.set(k, r.value); for (const m of r.value) { m.visible = !!this.want?.has(k); this.world.add(m); }
    } while (performance.now() - t < ms);
  }
  // vede úsek přes jemný terén? pak se musí dělit hustěji, aby z něj země neprosvítala
  rough(A, B, L) { if (this.fine) for (let k = 0, n = Math.ceil(L / 10); k <= n; k++) if (this.fine(lerp(A[0], B[0], k / n), lerp(A[1], B[1], k / n))) return true; return false; }
  // druh asfaltu křižovatky podle nejvýznamnější ulice, která do ní vede
  // křižovatka, ke které vedou kostky, je také z kostek; dvorky a pasáže o ní nerozhodují
  sett(t) { let q = 0, n = 0; for (let i = 0; i < t.length; i += 9, n++) { const a = this.nearest(t[i], -t[i + 2], r => r[1] < 8), m = a[0] < 9 ? a : this.nearest(t[i], -t[i + 2], r => r[1] < 9); q += m[1]?.r[8] == 2; } return n && q > .85 * n ? 2 : 0; }
  kind(t) { let x = 0, y = 0; const n = t.length / 3; for (let i = 0; i < t.length; i += 3) { x += t[i] / n; y -= t[i + 2] / n; } return this.sett(t) || (n && this.nearest(x, y, r => r[1] < 5)[0] < 8 ? .1 : this.nearest(x, y)[1]?.r[1] == 8 ? .2 : 0); }
  *steps(k) {
    const P = [], G = [], wP = [], wG = [], wN = [], z0 = this.zat, segs = this.cells.get(k);
    for (const s of segs) {
      yield; const {A, B, L, r, w} = s, y_ = s.s + s.ri * 37.7 % 640, c = r[1], hd = Math.atan2(B[1] - A[1], B[0] - A[0]), z = (x, y) => z0(x, y, hd, r[9] > 0 ? 0 : 1), fine = this.rough(A, B, L), n = Math.ceil(L / (fine ? 3.5 : 9)), at = (t, o, h) => { const x = lerp(A[0], B[0], t) + lerp(A[2], B[2], t) * o, y = lerp(A[1], B[1], t) + lerp(A[3], B[3], t) * o; return [x, z(x, y) + h, -y]; };
      if (r[9] > 0 && c > 7) {   // povrch lávky kreslí bridges.js
        continue;
      }
      {
        const lift = c == 9 ? .1 : c == 8 ? .13 : .16, sf = (c == 9 && !r[8] ? 1 : r[8]) + (c < 5 ? .1 : c == 8 ? .2 : r[8] == 2 && (c == 9 || r[2] % 2) ? .3 : 0);   // desetina = druh ulice pro asf(), u kostek .3 drobná kostka do oblouků (skladba je odhad)
        const m = fine ? Math.ceil(2 * w / 3.5) : 1; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i / n, b = (i + 1) / n, l = 1 - 2 * j / m, h = 1 - 2 * (j + 1) / m, v = [[a, l], [a, h], [b, h], [b, l]].map(([t, q]) => [...at(t, q * w, lift), q * w, y_ + t * L]); for (const q of [0, 1, 2, 0, 2, 3]) { const u = v[q]; P.push(u[0], u[1], u[2]); G.push(u[3], u[4], w, sf); } }
        if (c < 9) for (const [on, t, d] of [[s.e0, 0, -1], [s.e1, 1, 1]]) if (on) { const o = at(t, 0, lift), dx = (B[0] - A[0]) / L * d, dy = (B[1] - A[1]) / L * d; for (let i = 0; i < 6; i++) { const g = q => { const a = -Math.PI / 2 + q * Math.PI / 6, x = o[0] + (dx * Math.cos(a) - dy * Math.sin(a)) * w, y = -o[2] + (dy * Math.cos(a) + dx * Math.sin(a)) * w; return [x, z(x, y) + lift, -y]; }; P.push(...o, ...g(i), ...g(i + 1)); { const y0 = y_ + t * L, c2 = q => { const a = -Math.PI / 2 + q * Math.PI / 6; return [Math.sin(a) * w * d, y0 + Math.cos(a) * w * d, w, sf]; }; G.push(0, y0, w, sf, ...c2(i), ...c2(i + 1)); } } }
      }
    }
    // křižovatky překryjí konce ulic souvislým asfaltem, chodník s obrubníkem lemuje společný okraj vozovky
    const J = this.J.get(k), zr = (x, y) => z0(x, y) + .16, jP = [], jG = []; for (const p of J?.patch || []) { yield; const t = surface(p, zr, this.fine?.(p[0][0] / 10, p[0][1] / 10) ? 4 : 9), K = this.kind(t); for (let i = 0; i < t.length; i += 3) { jP.push(t[i], t[i + 1], t[i + 2]); jG.push(99, 0, 200, K); } }
    const tri = (a, b, c, u, kd, nn) => { [a, b, c].forEach((v, i) => { wP.push(...v); wG.push(...u[i], kd); wN.push(...nn); }); };
    let turn = 0; for (const [A, B, nA, nB, s, id, fl, s0, s1] of J?.kerb || []) {
      if (++turn % 4 == 0) yield;
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]), tone = id * 7 % 97 + 2 + (fl == 1 ? 200 * (this.sort?.[id] || 0) : 0), g = (t, o, h) => { const x = lerp(A[0], B[0], t) + lerp(nA[0], nB[0], t) * o, y = lerp(A[1], B[1], t) + lerp(nA[1], nB[1], t) * o; return [x, z0(x, y) + h, -y]; }, nn = [(B[1] - A[1]) / -L, 0, (B[0] - A[0]) / -L], up = [0, 1, 0];
      const {c, low, at} = this.cuts(A, B, L, s, fl, s0, s1, id), top = fl == 3 ? .215 : .27, gt = fl == 3 ? 0 : Math.hypot(A[0] + B[0], A[1] + B[1]) < 1800 ? 1 : fl == 1 && id * 13 % 10 < 4 ? 2 : 0, tk = id * 7 % 97 + 2 + 100 * gt, K = fl == 3 ? .1 : gt == 1 ? .24 : .16, W = fl == 1 ? 2.1 : K; let pw = 0;
      for (let e = 1; e < c.length; e++) for (let n = Math.ceil((c[e] - c[e - 1]) * L / 7), i = 0; i < n; i++) {
        const a = lerp(c[e - 1], c[e], i / n), b = lerp(c[e - 1], c[e], (i + 1) / n), la = low(a), lb = low(b), ha = lerp(top, .185, la), hb = lerp(top, .185, lb), v = at((a + b) / 2), wd = fl == 1 && this.wide(id, s + a * L, s + b * L), tn = wd ? tone + 100 : tone;
        // pruh mezi vzdálenostmi o0 a o1 od hrany; výšky u obou konců, u0 a u1 jde do shaderu
        const s1_ = (s + a * L) % 60, q = (o0, o1, a0, a1, b0, b1, kd, N, u0 = o0, u1 = o1) => { const V = [g(a, o0, a0), g(a, o1, a1), g(b, o1, b1), g(b, o0, b0)]; for (const T of [[0, 1, 2], [0, 2, 3]]) tri(V[T[0]], V[T[1]], V[T[2]], T.map(j => [j == 0 || j == 3 ? u0 : u1, j < 2 ? s1_ : s1_ + (b - a) * L, kd == 1 || kd == 4 ? tk : kd ? tone : tn]), kd, N); };
        if (fl == 1) { const O = la || lb || v && v < 3 ? [K, .56, 1.5, W] : v ? [K, .62, .77, W] : [K, W], h = (o, l) => o < 1.4 ? lerp(l, top, (o - K) / (1.5 - K)) : top; for (let k = 1; k < O.length; k++) q(O[k - 1], O[k], h(O[k - 1], ha), h(O[k], ha), h(O[k - 1], hb), h(O[k], hb), v && v < 3 && k == 1 || v == 2 || v == 4 && k > 2 ? 2 : v > 2 && k == 2 ? 3 : 0, up); }
        // od chodníku až ke zdi domu; kde pás začíná skokem, má svislou hranu
        const st = (o, u, kd, N) => { for (const T of [[0, 1, 2], [0, 2, 3]]) tri(o[T[0]], o[T[1]], o[T[2]], T.map(j => u[j]), kd, N); }, w0 = wd ? wd[0] : W, w1 = wd ? wd[1] : W;
        if (wd) { const y1 = s1_ + (b - a) * L, f = w => Math.max(W, w - .5), e = w => tn + .45 * (1 - (w - f(w)) * 2), p0 = f(w0), p1 = f(w1), h = top - .02; if (p0 > W || p1 > W) st([g(a, W, top), g(a, p0, h), g(b, p1, h), g(b, W, top)], [[W, s1_, tn], [p0, s1_, tn], [p1, y1, tn], [W, y1, tn]], 0, up); st([g(a, p0, p0 > W ? h : top), g(a, w0, h), g(b, w1, h), g(b, p1, p1 > W ? h : top)], [[p0, s1_, e(w0)], [w0, s1_, tn + .45], [w1, y1, tn + .45], [p1, y1, e(w1)]], 0, up); }
        if (pw && Math.abs(pw - w0) > .15) { const f = pw < w0 ? -1 : 1, o = [g(a, Math.min(pw, w0), 0), g(a, Math.max(pw, w0), 0), g(a, Math.max(pw, w0), top - .02), g(a, Math.min(pw, w0), top)]; st(f < 0 ? o : [o[1], o[0], o[3], o[2]], [[-.2, 0, tk], [-.2, 1, tk], [0, 1, tk], [0, 0, tk]], 1, [(B[0] - A[0]) / L * f, 0, -(B[1] - A[1]) / L * f]); } pw = fl == 1 ? w1 : 0;
        q(0, K, ha, ha, hb, hb, 1, up); q(0, 0, .02, ha, .02, hb, 1, nn, -.25, 0);
        { const o = fl == 1 ? .13 : .02; fl == 2 ? q(-1.1, 0, o, .18, o, .18, 7, up, 1.1, 0) : q(-.42, 0, o, .18, o, .18, 4, up, 1, 0); }   // vnější okraj u země, jinak ho zastínění kreslí jako schod
         if (!wd && (fl == 1 || la + lb < 1)) { const o = fl == 1 ? W + .26 : W + .22; q(W, o, fl == 1 ? top : ha, fl == 2 ? .1 : 0, fl == 1 ? top : hb, fl == 2 ? .1 : 0, 6, up, 0, 1); }
      }
    }
    for (const q of J?.mez || []) { if (++turn % 8 == 0) yield; cut444(q, z0, tri); }   // krajnice a příkop u polí
    // ostrůvky: vyvýšená dlážděná plocha s obrubníkem
    for (const l of J?.isl || []) { yield; const p = dec(l), t = surface([l], (x, y) => z0(x, y) + .3, 6); this.hub(p, z0, tri); for (let i = 0; i < t.length; i += 9) tri(...[0, 3, 6].map(j => [t[i + j], t[i + j + 1], t[i + j + 2]]), [0, 3, 6].map(j => [t[i + j], t[i + j + 2], 5]), 5, [0, 1, 0]); for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, v = (q, h) => [q[0], z0(...q) + h, -q[1]], N = [(b[1] - a[1]) / d, 0, (b[0] - a[0]) / d], u = [[-.28, 0, 5], [-.28, d, 5], [0, d, 5]]; tri(v(a, .02), v(b, .02), v(b, .3), u, 1, N); tri(v(a, .02), v(b, .3), v(a, .3), [u[0], u[2], [0, 0, 5]], 1, N); } }
    // parkoviště z mapy a čáry stání (rozmístění odhadem)
    const lP = [], lG = [], sP = [], sV = [];
    // chodníky a pěšiny mimo ulice; konce trochu přesahují, aby na sebe navázaly
    for (const l of J?.way || []) {
      if (++turn % 4 == 0) yield;
      const p = dec(l, 2), n = p.length, w = l[1] / 20, V = []; let s = 0; for (const [i, k] of [[0, 1], [n - 1, n - 2]]) { const a = p[i], b = p[k], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; p[i] = [a[0] + (a[0] - b[0]) / d * w * .6, a[1] + (a[1] - b[1]) / d * w * .6]; }
      for (let i = 0; i < n; i++) { const a = p[i ? i - 1 : 0], b = p[i < n - 1 ? i + 1 : i], q = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = i ? Math.hypot(q[0] - a[0], q[1] - a[1]) : 0, dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L, f = i && i < n - 1 ? 1 / Math.max(.55, Math.abs((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (e || 1)) : 1; s += e; V.push([q[0], q[1], -dy * f * w, dx * f * w, s]); }
      for (let i = 1; i < n; i++) { const A = V[i - 1], B = V[i], m = Math.ceil((B[4] - A[4]) / 4), at = (t, o) => { const [x, y, a, b, s] = A.map((v, j) => lerp(v, B[j], t)); return [x + a * o, z0(x + a * o, y + b * o) + .1, -y - b * o, o * w, s]; };
        for (let j = 0; j < m; j++) { const v = [at(j / m, 1), at(j / m, -1), at((j + 1) / m, -1), at((j + 1) / m, 1)]; for (const q of [0, 1, 2, 0, 2, 3]) { const u = v[q]; lP.push(u[0], u[1], u[2]); lG.push(u[3], u[4], w, l[0] + .3); } } }
    } for (const p of J?.lot || []) { yield; const t = surface(p.slice(1), (x, y) => z0(x, y) + .14, this.fine?.(p[1][0] / 10, p[1][1] / 10) ? 4 : 6); for (let i = 0; i < t.length; i += 3) { lP.push(t[i], t[i + 1], t[i + 2]); lG.push(99, 0, 200, p[0] + .2); } }
    if (this.line) for (const [x, y, a, n, w, d] of J?.row || []) { if (++turn % 4 == 0) yield; const h = a * Math.PI / 1800, c = Math.cos(h), s = Math.sin(h), D = d / 10, m = Math.ceil(D / 2.6), P = (u, v) => { const X = x / 10 + c * u - s * v, Y = y / 10 + s * u + c * v; sP.push(X, z0(X, Y) + .165, -Y); }; for (let k = 0; k <= n; k++) for (let i = 0; i < m; i++) { const u = k * w / 10, a = i / m * D, b = (i + 1) / m * D; for (const [o, v] of [[-.11, a], [.11, a], [.11, b], [-.11, a], [.11, b], [-.11, b]]) { P(u + o, v); sV.push(v, o, 2, .055); } } }
    const out = [], mk = function* (p, g, nn, m, o, at = 'gv') { if (!p.length) return; yield; const q = yield* weld(p, g, nn, at); const h = new T.Mesh(q, m); h.receiveShadow = true; h.renderOrder = o; h.matrixAutoUpdate = false; out.push(h); };
    yield* mk(lP, lG, null, this.mat, .8); yield* mk(P, G, null, this.mat, 1); yield* mk(jP, jG, null, this.mat, 1.5); yield* mk(wP, wG, wN, this.walk, 2); yield* mk(sP, sV, null, this.line, 3, 'pv'); return out;
  }
}

// nízký obrubník se přeruší tam, kde přes něj vede cestička: vrátí kusy lomené čáry mimo cestičky
export function split(ways) {
  const H = new Map(), C = 12, key = (x, y) => Math.floor(x / C) * 8192 + Math.floor(y / C);
  for (const l of ways) { const p = dec(l, 2), w = l[1] / 20, n = p.length - 1; for (let i = 0; i < n; i++) { let [a, b] = [p[i], p[i + 1]]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], e = i ? 0 : 1.2 * w, f = i < n - 1 ? 0 : 1.2 * w, s = [a[0] - u[0] * e, a[1] - u[1] * e, u[0], u[1], L + e + f, w], K = new Set(); for (let t = 0; t <= s[4] + 3; t += 3) K.add(key(s[0] + u[0] * Math.min(t, s[4]), s[1] + u[1] * Math.min(t, s[4]))); for (const k of K) (H.get(k) || H.set(k, []).get(k)).push(s); } }
  return p => {
    const out = []; let cur = [p[0]];
    for (let i = 1; i < p.length; i++) {
      const A = p[i - 1], B = p[i], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < .01) continue; const x = (B[0] - A[0]) / L, y = (B[1] - A[1]) / L, S = new Set(), M = []; for (let t = 0; t <= L + 6; t += 6) for (const s of H.get(key(A[0] + x * Math.min(t, L), A[1] + y * Math.min(t, L))) || []) S.add(s);
      for (const [X, Y, u, v, l, w] of S) { const D = x * v - y * u; if (Math.abs(D) < .35) continue; const q = X - A[0], r = Y - A[1], t = (q * v - r * u) / D, z = (q * y - r * x) / D, h = w / Math.abs(D); if (z > -.05 && z < l + .05 && t > -h && t < L + h) M.push([t - h, t + h]); }
      M.sort((a, b) => a[0] - b[0]); const at = t => [A[0] + x * t, A[1] + y * t]; let t = 0; for (const [a, b] of M) { if (b <= t) continue; if (a > t) cur.push(at(a)); if (cur.length > 1) out.push(cur); t = b; cur = b < L ? [at(b)] : []; if (b >= L) break; } if (t < L) cur.push(B); else cur = [];
      if (!cur.length && i < p.length - 1) cur = [B];
    }
    if (cur.length > 1) out.push(cur); return out;
  };
}

export async function furniture(D, zat, patch, std, cells, mobile) {
  const G = new T.Group(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), SC = new T.Vector3(), far = mobile ? .55 : 1;
  // ploty: 0 plot, 1 zeď, 2 živý plot, 3 opěrná zeď, 4 kovové zábradlí
  const seg = [[], [], [], [], []]; let j = -1; for (const [k, h, p, z0 = zat, sy = 0] of D.barriers) { const id = ++j; if (j % 8 == 0) await pause(); if (Math.hypot(p[0] - 16, p[1] + 22) < 66) continue;   // náměstí má vlastní kašnu
    for (let i = 2; i < p.length; i += 2) { const L = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]), n = Math.ceil(L / 14); const X = t => p[i - 2] + (p[i] - p[i - 2]) * t, Y = t => p[i - 1] + (p[i + 1] - p[i - 1]) * t, hd = Math.atan2(p[i + 1] - p[i - 1], p[i] - p[i - 2]), zd = k == 4 && z0 == zat ? (x, y) => zat(x, y, hd) : z0 /* na nájezdu mostu leží na mostovce */, put = (a, b) => (b - a) * L > .3 && !D.over?.((X(a) + X(b)) / 2, (Y(a) + Y(b)) / 2, k, hd, Math.abs(zd(X(a), Y(a)) - zd(X(b), Y(b))) / L / (b - a)) && seg[k].push([(X(a) + X(b)) / 2, (Y(a) + Y(b)) / 2, Math.atan2(p[i + 1] - p[i - 1], p[i] - p[i - 2]), L * (b - a), h, zd(X(a), Y(a)), zd(X(b), Y(b)), id, sy]);
      // přes vozovku plot nevede, v mapě tam jen chybí brána
      for (let q = 0; q < n; q++) { const m = Math.ceil(L / n / .7); let s = null; for (let e = 0; e <= m; e++) { const t = (q + e / m) / n, cut = D.road(X(t), Y(t)) || Math.hypot(X(t) + 1973, Y(t) - 311) < 4; /* loubí ústavu v kampusu */ if (!cut && s == null) s = t; if (s != null && (cut || e == m)) { put(s, cut ? (q + (e - 1) / m) / n : t); s = null; } } } } }
  const set = d => (M, [x, y, a, L, h, z0, z1, , sy]) => { E.set(0, a, Math.atan2(z1 - z0, L), 'YXZ'); M.compose(V.set(x, (z0 + z1) / 2, -y), Q.setFromEuler(E), SC.set(L + .04, h, sy ? 1 + sy : d)); }, ub = () => new T.BoxGeometry(1, 1.15, 1, 1, 1, 1).translate(0, .425, 0);
  const co = 'vec3 c=diffuseColor.rgb;', fence = patch(std({side: T.DoubleSide}), {k: 'fe', vd: 'varying vec3 vF;flat varying float vS;', v: 'vF=vec3(position.x*length(instanceMatrix[0].xyz),position.y,length(instanceMatrix[1].xyz));float zs=length(instanceMatrix[2].xyz);vS=zs>1.?zs-1.:.45+.55*fract(sin(floor(instanceMatrix[3].x*.02)*12.9+floor(instanceMatrix[3].z*.02)*78.2)*437.);', fd: 'varying vec3 vF;flat varying float vS;',
    c: `// u vody bývá kovové zábradlí
      vec2 wq=(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz),we=vec2(5.,0.)/(bnd.y-bnd.x);float vT=max(max(textureLod(waterMap,wq+we,0.).r,textureLod(waterMap,wq-we,0.).r),max(textureLod(waterMap,wq+we.yx,0.).r,textureLod(waterMap,wq-we.yx,0.).r))>.4?.9:vS;float h=vF.y*vF.z,w=fwidth(vF.x);vec3 c;float a=1.;float z=floor(vT*100.+.5),tn=mod(z,4.);if(vF.y<.16&&vT>.7&&z<95.5){c=vec3(.33,.32,.3)*(.8+.3*ns(vW.xz*8.));}else if(vT<.45){float p=fract(vF.x*7.);a=max(step(.22,p),step(abs(h-.45),.05));a=mix(a,1.,smoothstep(.05,.15,w));z=mod(z,7.);if(z<2.){a=max(step(.16,fract(h*7.5)),step(abs(fract(vF.x/2.)-.5),.02));p=.5;}c=(z<1.?vec3(.13,.13,.125):z<2.?vec3(.3,.18,.1):z<3.?vec3(.07,.12,.08):z<4.?vec3(.15,.08,.05):mix(vec3(.27,.17,.1),vec3(.36,.33,.29),vT*2.))*(.75+.4*h1(vec2(floor(vF.x*7.),1.)));}else if(vT<.75){vec2 q=vec2(vF.x+h,vF.x-h)*12.;vec2 g=abs(fract(q)-.5);a=max(step(.42,max(g.x,g.y)),max(step(abs(fract(vF.x/2.5)-.5),.012),step(vF.y,.99)*step(.965,vF.y)));a=mix(a,step(mod(floor(gl_FragCoord.x)+2.*floor(gl_FragCoord.y),5.),.5),step(.045,w));c=vec3(.16,.24,.18);}else{float p=abs(fract(vF.x*8.)-.5);a=max(step(p,.09),max(step(abs(vF.y-.92),.02),step(abs(vF.y-.3),.02)));a=mix(a,step(mod(floor(gl_FragCoord.x),3.),.5),step(.05,w));if(z>91.5&&tn>2.5)a=max(step(.2,fract(h*7.)),step(abs(fract(vF.x/2.)-.5),.015));else if(z>95.5)a=max(a,step(h,.5)*step(tn,1.5));c=tn<.5?vec3(.13,.065,.05):tn<1.5?vec3(.055,.11,.075):tn<2.5?vec3(.06,.065,.07):vec3(.16,.165,.17);}if(a<.5)discard;diffuseColor.rgb=c;xE=c*lampL(h);`});
  const wall = patch(std({}), {k: 'wl', b: 1, vd: 'varying vec2 vF;flat varying vec3 vG;flat varying float vO;', v: 'vF=vec2(position.y,length(instanceMatrix[1].xyz));vG=normalize((instanceMatrix*vec4(normal,0.)).xyz);{float z=length(instanceMatrix[2].xyz);vO=step(.3,z)*step(z,.9);}', fd: 'varying vec2 vF;flat varying vec3 vG;flat varying float vO;',
    // omítnutá zeď s betonovou krycí deskou, dole vlhká; opěrná (vO) z litého betonu
    c: 'vec3 wn=vG;vec2 q=abs(wn.y)>.7?vW.xz:vec2(dot(vW.xz,normalize(vec2(wn.z,-wn.x)+1e-5)),vW.y);float px=max(fwidth(q.x),fwidth(q.y)),nr=1.-smoothstep(.01,.08,px),t=dot(texture2D(tPla,q*.37).rgb,vec3(.333)),tp=step((1.-vF.x)*vF.y,.09);vec3 c=mix(vec3(.5,.465,.405),vec3(.36,.35,.33),tp)*(.88+.18*ns(q*.45));if(vO>.5){vec2 b=vec2(q.x/1.25,(1.-vF.x)*vF.y/1.2),g=.5-abs(fract(b)-.5);c=vec3(.33,.322,.3)*(.78+.34*ns(q*.4))*(.92+.16*h1(floor(b)))*(1.-.32*(1.-tp)*smoothstep(.012+px,.003,min(g.x,g.y)*1.2)*smoothstep(.12,.02,px))*(1.-.3*(1.-tp)*smoothstep(.55,.85,ns(vec2(q.x*3.1,q.y*.2))));}c*=mix(1.,clamp(t/.62,.55,1.3),.75*nr);c*=1.-.3*smoothstep(.55,.95,ns(vec2(q.x*2.1,q.y*.3)))*(1.-tp);c*=1.-.3*smoothstep(.45,0.,vF.x*vF.y+.12*ns(q*3.));c*=1.-.4*step(abs((1.-vF.x)*vF.y-.1),.012);xB=t*.008*nr;xR=.9;diffuseColor.rgb=c;xE=c*lampL(1.);'}), hedge = patch(std({}), {k: 'he', b: 1, vd: 'flat varying float vN;varying float vT;', v: 'vN=step(5.,uv.x);vT=(position.y-.96)/.17;vec3 hw=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;float hn=sin(hw.x*5.1+hw.z*3.7)*sin(hw.z*4.3-hw.x*2.9+hw.y*5.);transformed.y+=.07*hn*step(.5,position.y);transformed.z*=1.-.16*step(.5,position.y)+.2*hn;', fd: 'flat varying float vN;varying float vT;',
    // stálezelený, nebo opadavý: v zimě větvičky a místy suché listí, mezi kterými je vidět skrz; navrch čnějí výhony (vN)
    c: `vec3 hN=normalize(cross(dFdx(vW),dFdy(vW)));vec2 u=abs(hN.y)>.6?vW.xz:vec2(abs(hN.x)>abs(hN.z)?vW.z:vW.x,vW.y),q=u*mat2(.8,.6,-.6,.8)*21.;float fw=max(fwidth(q.x),fwidth(q.y)),nr=smoothstep(.75,.2,fw),ev=step(.41,ns(vW.xz*.03+5.)),lv=0.,hh=.5,bare=(1.-ev)*(1.-leaf);
      if(ev>.5)q=u*vec2(24.,11.)+vec2(ns(u*3.),ns(u*3.+4.))*2.5;
      for(int i=0;i<2;i++){vec2 p=q*(i<1?1.:1.37)+float(i)*7.3,c=floor(p),f=fract(p)-.5-(vec2(h1(c),h1(c+7.))-.5)*.5;float a=ev>.5?1.57+(h1(c+3.)-.5)*1.4:h1(c+3.)*6.28;f=mat2(cos(a),sin(a),-sin(a),cos(a))*f;float l=smoothstep(.5,.4,length(f*mix(vec2(1.,1.9),vec2(1.3,2.7),bare)))*step(h1(c+5.),1.-.72*bare);if(l>lv){lv=l;hh=h1(c+11.);}}
      float px=fwidth(u.x)+fwidth(u.y),W=.035+min(px*5.,.18),b1=u.x*13.+ns(u*2.3)*2.,b2=u.x*17.-u.y*7.+ns(u*3.1)*2.,b3=u.x*15.+u.y*9.+ns(u*2.7+3.)*2.,tw=max(step(abs(fract(b1)-.5),W),max(step(abs(fract(b2)-.5),W*.8),step(abs(fract(b3)-.5),W*.8)));
      if(vN>.5&&max(lv*step(h1(floor(q)+2.),1.25-vT),bare*tw)*step(vT,.35+.65*ns(vec2(u.x*9.+u.y*3.,1.)))<.5)discard;if(bare>.5&&lv<.5&&tw<.5)discard;
      lv=mix(.62,lv,nr);hh=mix(.5,hh,nr);float cl=ns(q*.13)*.45+ns(q*.4)*.25+ns(u*1.1)*.3;vec3 lf=mix(mix(vec3(.16,.1,.05),leafCol*1.05,leaf),mix(vec3(.045,.075,.03),vec3(.07,.1,.035),ns(vW.xz*.11)),ev);
      vec3 c=mix(mix(lf*.28,vec3(.095,.08,.066)*(.7+.6*ns(u*vec2(9.,2.))),bare),mix(lf,vec3(dot(lf,vec3(.4))),.22)*(.65+.7*hh),lv)*(.45+1.05*smoothstep(.15,.85,cl));xB=lv*.012*nr;xR=.8;c=mix(c,vec3(.8,.84,.88),snow*clamp(.9*step(.6,hN.y)+.35*smoothstep(.5,.7,cl)*lv,0.,.95));diffuseColor.rgb=c;xE=c*lampL(1.);`});
  // zábradlí podle mapy; u nádraží je modré trubkové (podle fotografií), jinde barvu mapa neuvádí
  const rail = patch(std({side: T.DoubleSide, metalness: .1}), {k: 'zb', vd: 'varying vec3 vF;', v: 'vF=vec3((position.x+.5)*length(instanceMatrix[0].xyz),position.y,length(instanceMatrix[1].xyz));', fd: 'varying vec3 vF;',
    c: `float n=max(1.,floor(vF.x/2.4+.5)),h=vF.y*vF.z,w=fwidth(vF.x),x=vF.x/2.4,px=abs(fract(x+.5)-.5)*2.4,b=abs(fract(vF.x/.14)-.5)*.14,in2=step(.07,px);float a=max(step(px,.03),max(step(abs(h-vF.z+.03),.03),step(abs(h-.16),.018))),v=step(b,.009)*step(.16,h);
      a=max(a,mix(v,step(.86,h1(floor(gl_FragCoord.xy))),smoothstep(.03,.09,w)));a=mix(a,step(.75,h1(floor(gl_FragCoord.xy)+7.)),smoothstep(.15,.4,w));if(a<.5)discard;vec3 c=mix(vec3(.075,.085,.09),vec3(.035,.09,.32),max(step(length(vW.xz-vec2(1000.,60.)),120.),step(length(vW.xz-vec2(-665.,672.)),45.)));diffuseColor.rgb=c;xE=c*lampL(h);xR=.45;`});
  // zdálky místo zrnění poloprůhledné krytí, které vyhladí MSAA
  for (const m of [fence, rail]) { const f = m.onBeforeCompile; m.alphaToCoverage = true; m.onBeforeCompile = (s, r) => { f(s, r); s.fragmentShader = s.fragmentShader.replace(/step\(\.\d+,h1\(floor\(gl_FragCoord\.xy\)(\+7\.)?\)\)/g, '.25').replace('if(a<.5)discard;', 'if(a<.1)discard;diffuseColor.a=a;'); }; }
  for (const [k, m, d, g] of [[4, rail, .05, new T.PlaneGeometry(1, 1).translate(0, .5, 0)], [0, fence, .05, new T.PlaneGeometry(1, 1).translate(0, .5, 0)], [1, wall, .25, ub()], [2, hedge, .75, mergeGeometries([new T.BoxGeometry(1, 1.15, 1, 16, 2, 1).translate(0, .425, 0), ...[.36, 0, -.36].flatMap(z => [0, Math.PI].map(a => { const p = new T.PlaneGeometry(1, z ? .17 : 1.13, 16, 1).translate(0, z ? 1.045 : .565, 0).rotateY(a).translate(0, 0, z), t = p.attributes.uv; for (let i = 0; i < t.count; i++) t.setX(i, 9); return p; }))])], [3, wall, .35, ub()]]) G.add(tiled(seg[k], g, m, cells, (k ? 420 : 300) * far, set(d), true, 320));
  // mobiliář
  const fx = patch(std({vertexColors: true}), FIXC), vm = patch(std({vertexColors: true}), {k: 'fu', c: 'xE=diffuseColor.rgb*lampL(.6)*1.2;xR=.6;'}), hd = (x, y) => { let b = [1e9, 0]; for (const [a, c, h] of D.near(x, y)) { const d = Math.hypot(a - x, c - y); if (d < b[0]) b = [d, h]; } return b[1]; }, F = {
    bench: [FIX.bench, 260], bench2: [FIX.bench2, 260], waste_basket: [FIX.waste_basket, 170], waste_basket2: [FIX.waste_basket2, 170],
    post_box: [[box(.42, .62, .3, 0, 1.15, 0, 0xe88a12), box(.3, .05, .02, 0, 1.33, .155, 0x20211f), box(.08, .9, .08, 0, .45, -.1, 0x4a4d50)], 260],
    bicycle_parking: [[-.8, 0, .8].map(x => mergeGeometries([cyl(.025, .8, x, .4, -.3, 0x8d9295), cyl(.025, .8, x, .4, .3, 0x8d9295), box(.05, .05, .65, x, .8, 0, 0x8d9295)])), 220].map((q, i) => q), street_cabinet: [CABINET, 240],
    flagpole: [[cyl(.05, 8, 0, 4, 0, 0xd4d7d8)], 500], planter: [FIX.planter, 240]
  };
  for (const [k, [g, d]] of Object.entries(F)) { const l = (D.furn[k.replace('2', '')] || []).filter(([x, y]) => Math.hypot(x - 16.2, y + 21.5) > 9.4 && (!FIX[k + '2'] && !k.endsWith('2') || urban(x, y) != k.endsWith('2'))); if (!l.length) continue; const an = ([x, y, dir]) => dir >= 0 ? Math.PI - dir * Math.PI / 180 : hd(x, y); if (k.startsWith('bench')) (G.userData.bench ??= []).push(...l.map(q => [q[0], q[1], an(q)])); G.add(tiled(l, FIX[k] ? g() : mergeGeometries(g), FIX[k] ? fx : vm, cells, d * far, (M, q) => { const [x, y] = q; M.makeRotationY(an(q)).setPosition(x, zat(x, y) + (D.lift?.(x, y) ?? .05) - .02, -y); }, !k.startsWith('waste'), 320)); }
  return G;
}
