// Zem zblízka: vozovky vedlejších ulic, chodníky s obrubníky, ploty, živé ploty, zdi a mobiliář podle OSM.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {tiled, box, cyl, CABINET} from './street.js';
import {streetHalf} from './lanes.js';
import {dec, surface} from './roads.js';
import {Rows} from './mem.js';
const KERB = [2, 2, 2, 2, 0, 0, 0, 0, 0];   // úsek obrubníku: konce, jejich normály, dráha, čára, druh a volné konce
// společné vrcholy sousedních trojúhelníků jen jednou; chodníky (nn) mají míry v celých číslech po 2,5 mm
function weld(p, g, nn, at) {
  const N = p.length / 3, I = new Uint32Array(N), S = []; for (let i = 0; i < N; i++) { let k = S.length - 1; const e = Math.max(0, k - 11); for (; k >= e; k--) { const j = S[k]; if (p[j * 3] == p[i * 3] && p[j * 3 + 2] == p[i * 3 + 2] && p[j * 3 + 1] == p[i * 3 + 1] && g[j * 4] == g[i * 4] && g[j * 4 + 1] == g[i * 4 + 1] && g[j * 4 + 3] == g[i * 4 + 3] && (!nn || nn[j * 3 + 1] == nn[i * 3 + 1] && nn[j * 3] == nn[i * 3])) break; } if (k < e) { k = S.length; S.push(i); } I[i] = k; }
  const n = S.length, P = new Float32Array(n * 3), G = nn ? new Int16Array(n * 4) : new Float32Array(n * 4), M = new Int8Array(n * 4), q = new T.BufferGeometry(); for (let i = 0; i < n; i++) { const j = S[i]; for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[j * 3 + k]; M[i * 4 + k] = nn ? nn[j * 3 + k] * 127 : k == 1 ? 127 : 0; } for (let k = 0; k < 4; k++) G[i * 4 + k] = nn && k < 2 ? Math.round(g[j * 4 + k] * 400) : g[j * 4 + k]; }
  q.setAttribute('position', new T.BufferAttribute(P, 3)); q.setAttribute(at, new T.BufferAttribute(G, 4)); q.setAttribute('normal', new T.BufferAttribute(M, 4, true)); q.setIndex(new T.BufferAttribute(n < 65536 ? new Uint16Array(I) : I, 1)); q.computeBoundingSphere(); return q;
}
const lerp = (a, b, t) => a + (b - a) * t, CS = 160;

// plochu náměstí dláždí square.js, ulice a chodníky se v ní nekreslí (stejné hrany jako EDGE ve square.js)
export const OFFSQ = '{vec2 w=vec2(vW.x,-vW.z);if(min(min(dot(w,vec2(0.9865,-0.1637))-(-46.99),dot(w,vec2(0.1621,0.9868))-(-85.23)),min(dot(w,vec2(-0.9801,0.1985))-(-87.67),dot(w,vec2(-0.1487,-0.9889))-(-47.86)))>-4.2)discard;}';
export {streetHalf};
export const parkAt = r => r[1] == 4 ? 4.55 : Math.max(streetHalf(r) - 1, 3.45);

export class Streets {
  constructor(net, zat, patch, std, world, u, J) {
    this.zat = zat; this.world = world; this.cells = new Map(); this.live = new Map(); this.net = net;
    net.roads.forEach((r, ri) => {
      const p = r[0], n = p.length / 2, w = streetHalf(r) + (r[1] == 9 && r[2] >= 0 && r[8] < 3 && !r[9] && p[0] < 930 && Math.abs(p[1]) < 60 && p[0] > 350 ? 5 : r[1] == 9 && r[2] >= 0 && r[8] < 3 && !r[9] && Math.hypot(p[0], p[1]) < 330 ? 3 : 0);   // dlážděné pěší ulice starého města a Lannova sahají až ke zdem
      let len = 0; const D = [];
      for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let dx = p[b * 2] - p[a * 2], dy = p[b * 2 + 1] - p[a * 2 + 1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; let f = 1; if (i && i < n - 1) { const ex = p[i * 2] - p[a * 2], ey = p[i * 2 + 1] - p[a * 2 + 1], e = Math.hypot(ex, ey) || 1; f = 1 / Math.max(.55, Math.abs((ex * dx + ey * dy) / e)); } D.push([p[i * 2], p[i * 2 + 1], -dy * f, dx * f]); }
      for (let i = 1; i < n; i++) { const A = D[i - 1], B = D[i], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < .05) continue; const k = this.key((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); (this.cells.get(k) || this.cells.set(k, []).get(k)).push({A, B, L, s: len, w, r, ri, e0: i == 1, e1: i == n - 1}); len += L; }
    });
    // křižovatky, obrubníky a ostrůvky podle čtverců
    this.J = new Map(); this.marks = new Map(); this.zeb = J.zeb.map(([x, y, a, w]) => this.mark({x: x / 10, y: y / 10, c: Math.cos(a * Math.PI / 180), s: Math.sin(a * Math.PI / 180), w: w / 20, t: -1}));
    this.ends = new Map(); for (const l of J.kerb) { const p = dec(l, 1); for (const q of [p[0], p[p.length - 1]]) { const k = Math.round(q[0] * 5) * 1e5 + Math.round(q[1] * 5); this.ends.set(k, (this.ends.get(k) || 0) + 1); } }
    const put = this.put = (x, y, n, v) => { const k = this.key(x, y); let c = this.J.get(k); if (!c) this.J.set(k, c = {patch: [], kerb: new Rows(KERB), isl: [], lot: [], row: [], way: []}); c[n].push(v); if (!this.cells.has(k)) this.cells.set(k, []); };
    for (const p of J.patch) put(p[0][0] / 10, p[0][1] / 10, 'patch', p); for (const p of J.isl) put(p[0] / 10, p[1] / 10, 'isl', p);
    J.kerb.forEach((l, id) => this.kerb(dec(l, 1), id, l[0], put));
    const f = `float a_=1.-smoothstep(150.,290.,distance(vW,cameraPosition));`;
    const keep = {blending: T.CustomBlending, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor};   // alfa nese značku vozovky pro odrazy
    const surf = {k: 'gs', b: 1, u, vd: 'attribute vec4 gv;varying vec3 vR;flat varying float vK;', v: 'vR=gv.xyz;vK=gv.w;', fd: 'varying vec3 vR;flat varying float vK;', c: `${OFFSQ}${f}
      bool wd=vR.z>90.;vec2 P=wd?mat2(.8,.6,-.6,.8)*vW.xz:vR.xy;float fw=(wd?max(fwidth(P.x),fwidth(P.y)):fwidth(vR.x))+.001,e=vR.z-abs(vR.x);vec3 asp=texture2D(tAsph,vW.xz*.16).rgb*vec3(1.55,1.5,1.4)*(.92+.2*ns(vW.xz*.12));vec3 c=asp;xR=mix(.88,.26,wet);float s=.45,sB=0.,sR=.9;
      if(vK>.5&&vK<1.5||vK>2.5&&vK<3.5){bool br=vK<2.;vec2 q=br?vec2(P.x*5.+.5*mod(floor(P.y*10.),2.),P.y*10.):vW.xz*.4,g=abs(fract(q)-.5)/(br?vec2(5.,10.):vec2(.4));float n1=smoothstep(br?.06:.12,.012,fw),t=h1(floor(q)),ed=min((br?.1:1.25)-g.x,(br?.05:1.25)-g.y),j=smoothstep(.007,.001,ed)*n1;
       c=mix(vec3(.25,.24,.225),mix(vec3(.29,.25,.21),vec3(.21,.215,.22),step(.5,h1(floor(q)+3.))),.6)*mix(.95,.68+.55*t,n1)*(1.-.6*j)*(.8+.4*ns(vW.xz*.31))*(1.-.22*smoothstep(.5,.85,ns(vW.xz*1.3+9.)));c*=.93+.14*ns(vW.xz*55.)*n1;if(br&&vR.z>4.&&!wd)c=mix(c,vec3(.36,.35,.325)*(1.-.5*j)*(.9+.2*t),.85*smoothstep(.2+fw,.2,abs(mod(vR.y,6.)-3.)));   // světlé pásy napříč pěší ulicí
       sB=(smoothstep(0.,.014,ed)*.006+t*.0035+ns(vW.xz*60.)*.001)*n1;xR=mix(.7+.2*t,.2,wet);}
      if(vK>1.5&&vK<2.5){c=sett(P,fw,sB,sR);xR=mix(sR,.2,wet);}
      if(vK>3.5)c=mix(vec3(.33,.29,.23),vec3(.1,.12,.05),vK>4.5?.3+.5*step(.3,max(abs(fract(P.x*8.)-.5),abs(fract(P.y*8.)-.5))):0.)*(.75+.4*ns(vW.xz*2.));
      if(vK>5.5)c=vK<6.5?vec3(.27,.262,.245)*(.85+.25*ns(vW.xz*3.))*mix(1.,.5+.5*smoothstep(0.,.3,fract(P.y/.36)),smoothstep(.3,.05,fw)):vec3(.215,.175,.125)*(.7+.5*ns(vW.xz*2.3))*(.85+.3*ns(vW.xz*19.));   // schody a vyšlapaná pěšina
      if(vK<.5){float pt=ns(vW.xz*.09+7.);c*=1.-.16*smoothstep(.55,.62,pt)+.1*smoothstep(.3,.2,pt);c*=1.+.09*smoothstep(.45,.0,abs(abs(vR.x)-1.45))-.07*smoothstep(.5,.1,abs(abs(vR.x)-2.6));c=mix(c,c*.72,smoothstep(.45,.0,e)*.7*step(1.7,vR.z));float nr=smoothstep(.06,.015,fw),ck=crk(vW.xz*.42)*nr;c=mix(c,vec3(.035),ck*.6);xR=mix(xR,.75,ck);
       // záplaty po výkopech a poklopy kanalizace
       float nr2=smoothstep(.05,.01,fw);if(!wd&&vR.z>2.5){float t=abs(vR.x+.05*(ns(vec2(vR.y*.8,1.))-.5));c*=1.-.5*nr2*smoothstep(.022,.008,t);}   // podélná spára mezi pokládkami
       vec2 pq=vec2(P.x*.5+10.,P.y*.07);float ph=h1(floor(pq));vec2 pf=abs(fract(pq)-.5);if(ph>.88){float m=smoothstep(.47,.46,max(pf.x,pf.y));c=mix(c,c*(ph>.94?.72:1.22),m*.8);c*=1.-.4*m*smoothstep(.44,.46,max(pf.x,pf.y))*nr;}
       {vec2 q=vec2(P.x*.62+3.,P.y*.31+7.);float h=h1(floor(q)+31.);vec2 k=abs(fract(q)-.5)-vec2(.2+.25*h1(floor(q)+5.),.15+.3*h1(floor(q)+8.));float d=max(k.x/.62,k.y/.31),m=smoothstep(fw,-fw,d)*step(.9,h);c=mix(c,c*(h>.955?.66:.82),m);c*=1.-.45*nr*smoothstep(.03,.01,abs(d))*step(.9,h);}   // menší výspravy se zalitým okrajem
       vec2 mh=vec2(vR.x-(h1(vec2(floor(vR.y/31.),4.))>.5?.9:-1.1),mod(vR.y,31.)-15.);float mr=length(mh);if(mr<.42&&vR.z>2.){float g=step(.5,fract((mh.x+mh.y)*7.))*step(.5,fract((mh.x-mh.y)*7.));c=mix(vec3(.1,.095,.09)*(.7+.6*g),vec3(.03),smoothstep(.33,.345,mr)*smoothstep(.42,.4,mr));xR=mix(.5,.3,wet);xB=.008*g;}}
      // Senovážné náměstí podle snímku: písková dlažba parkoviště, světlé pásy ve vjezdu
      {vec2 o=vW.xz-vec2(256.,243.);if(dot(o,o)<4900.){vec2 b=abs(vec2(dot(o,vec2(.907,-.421)),dot(o,vec2(.421,.907))));float m=vK<.5?step(b.x,24.)*step(b.y,25.)*.95:smoothstep(52.,46.,length(o))*step(vK,3.5);c=mix(c,(dot(c,vec3(.45,.45,.1))+.045)*vec3(1.16,1.02,.82),m*.85);o=vW.xz-vec2(230.4,184.);float s=dot(o,vec2(.385,.923)),d=dot(o,vec2(.923,-.385));if(s>1.&&s<30.&&vK>1.5&&vK<2.5)c=mix(c,vec3(.36,.345,.31),.75*smoothstep(.24,.2,min(abs(d),abs(d-2.8))));}}
      vec3 oc=textureLod(oMap,(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz)*oUV.xy+oUV.zw,5.).rgb;c*=mix(1.,clamp(dot(oc,vec3(.333))/.2,.75,1.3),.4);
      xB+=(vK>.5&&vK<3.5?sB:dot(texture2D(tAsph,vW.xz*.16,1.5).rgb,vec3(1.))*.012*(1.-.6*wet)*smoothstep(.08,.015,fw));if(wet>.05){float pu=pud(vW.xz)*smoothstep(0.,.4,wet);c*=1.-.45*pu;xR=mix(xR,.03,pu);xB*=1.-pu;}
      c*=mix(1.,.7,clamp(wet*1.7-.7*ns(vW.xz*.4),0.,1.));   // schne po skvrnách
      vec4 sq=rsn(vW.xz,vR.x,e,fw);if(vK>.5)sq=vec4(.8,.825,.86,snow*clamp(smoothstep(.3,.72,ns(vW.xz*.9)*.6+ns(vW.xz*4.)*.4)*.45+.34+.3*uSl,0.,.92));xB+=sq.a*(.012+.02*ns(vW.xz*6.))*smoothstep(.1,.02,fw);xR=mix(xR,mix(.92,.45,wet),sq.a);
      diffuseColor=vec4(mix(c,sq.rgb,sq.a),a_*smoothstep(-.02,vK>6.5?.5:.12,e+ns(vW.xz*2.5)*(vK>6.5?.3:.08)));xE=diffuseColor.rgb*lampL(0.)*1.3;`};
    this.mat = patch(std({...keep, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6}), surf); 
    this.walk = patch(std({...keep, transparent: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8}), {k: 'gw', b: 1, u, vd: 'attribute vec4 gv;varying vec3 vR;flat varying float vK;', v: 'vR=gv.xyz*vec3(.0025,.0025,1.);vK=gv.w;', fd: 'varying vec3 vR;flat varying float vK;', c: `${OFFSQ}${f}
      // 0 dlažba, 1 obrubník, 2 hmatový pás, 3 kontrastní pás, 4 špína a stín u obrubníku, 5 ostrůvek, 6 svah za chodníkem
      float fw=max(max(fwidth(vR.x),fwidth(vR.y)),.0005),A=a_,ct=step(length(vW.xz),900.),sn=.62*smoothstep(.2,.6,ns(vW.xz*.8)+.25);vec3 c;xR=.9;
      if(vK>5.5){float g_,b_;c=gnd(vW,0.,g_,b_);xB=b_;sn=mix(.62,.96,g_);c=mix(vec3(.24,.236,.225)*(.8+.3*ns(vW.xz*4.)),c*(.75+.25*vR.x),smoothstep(.24,.3,vR.x));A*=smoothstep(1.,.45,vR.x+(ns(vW.xz*6.)-.5)*.5);}
      else if(vK>3.5&&vK<4.5){float e=clamp(1.-vR.x,0.,1.);A*=e*e*(.42+.3*ns(vW.xz*5.));c=vec3(.045,.04,.032);sn=.4;}
      else if(vK>2.5&&vK<3.5){c=vec3(.5,.49,.46)*(.85+.2*ns(vW.xz*7.));}
      else if(vK>1.5&&vK<2.5){vec2 q=vR.xy*20.;float d=length(fract(q)-.5),nr=smoothstep(.02,.004,fw),j=smoothstep(.47,.495,max(abs(fract(vR.x*5.)-.5),abs(fract(vR.y*5.)-.5)))*nr;c=vec3(.245,.112,.085)*(.82+.3*ns(vW.xz*3.))*(.9+.2*h1(floor(vR.xy*5.)))*(1.-.45*j)*(1.+.22*nr*(smoothstep(.36,.2,d)-.4));xB=.004*nr*smoothstep(.38,.2,d);}
      else if(vK>.5&&vK<1.5){float nr=smoothstep(.05,.01,fw),j=smoothstep(.012,.004,abs(fract(vR.y)-.5))*nr;c=mix(vec3(.275,.27,.26),vec3(.27,.26,.25)*(.8+.4*ns(vW.xz*47.)),ct*smoothstep(.008,.002,fw))*(.82+.2*ns(vW.xz*3.)+.12*h1(vec2(floor(vR.y+.5),vR.z)))*(1.-.6*j);
       c*=vR.x<0.?mix(1.,.55,smoothstep(-.03,-.14,vR.x)):1.+.22*smoothstep(.03,.0,vR.x)*nr;xB=-.012*smoothstep(.03,.0,abs(vR.x))*nr-.006*j;}
      else{vec2 q=vR.xy;float h=vK>4.5?.55:h1(vec2(floor(vR.z+.5),3.)),nr=smoothstep(.12,.02,fw);
       if(h<.42&&ct>.5){   // mozaika z kostek po 6 cm s tmavou řadou u kraje
        vec2 p=q*15.5+vec2(ns(q*1.3),ns(q*1.3+4.))*.25;float n2=smoothstep(.035,.008,fw),t=h1(floor(p));vec2 g=abs(fract(p)-.5);float j=smoothstep(.36,.49,max(g.x,g.y)+.05*ns(q*40.))*n2;c=mix(vec3(.275,.27,.258),vec3(.12,.122,.128),step(abs(q.x-.42),.065)+step(abs(q.x-1.92),.065))*mix(1.,.72+.5*t,n2)*(1.-.5*j);xB=(.006*(1.-j)+.003*t)*n2;}
       else if(h<.42){   // betonové dlaždice 30 cm
        vec2 p=q/.3,g=abs(fract(p)-.5);float j=smoothstep(.478,.492,max(g.x,g.y))*nr;c=vec3(.25,.246,.236)*(.86+.24*mix(.5,h1(floor(p)),nr))*(1.-.5*j);xB=(-.005*j+.004*h1(floor(p)+2.))*nr;}
       else if(h<mix(.78,.93,ct)){   // zámková dlažba 20 x 10 cm na vazbu
        vec2 p=vec2(q.y*5.+.5*mod(floor(q.x*10.),2.),q.x*10.);vec2 g=.5-abs(fract(p)-.5);float n2=smoothstep(.05,.01,fw),t=h1(floor(p)),j=smoothstep(.008,.002,min(g.x*.2,g.y*.1))*n2,rd=step(.6,h)*step(abs(q.x-1.13),.72);c=mix(vec3(.225,.222,.215),vec3(.25,.17,.14),rd*.75)*(1.+(t-.5)*.26*n2)*(1.-.5*j);xB=(smoothstep(0.,.012,min(g.x*.2,g.y*.1))*.005+.002*t)*n2;}
       else{c=texture2D(tAsph,vW.xz*.3).rgb*vec3(1.42,1.38,1.3);xB=dot(c,vec3(.333))*.02*nr;float k=crk(vW.xz*.6)*nr;c*=1.-.6*k;}
       c*=.86+.26*ns(vW.xz*.6);c*=1.-.25*smoothstep(.7,.0,vR.x>1.4?(2.1-vR.x)*2.:1.)*ns(vW.xz*4.);}
      if(vK<3.5||vK>4.5&&vK<5.5)c*=1.-.16*smoothstep(.6,.75,ns(vW.xz*.7+3.));xR=mix(xR,.35,wet);c*=mix(1.,.72,wet);diffuseColor=vec4(mix(c,vec3(.85,.88,.92),snow*sn),A);xE=diffuseColor.rgb*lampL(0.)*1.3;`});
  }
  // lomená čára obrubníku po čtvercích; volný konec (vjezd) se sníží
  kerb(p, id, fl, put) {
    const n = p.length, e = q => Math.round(q[0] * 5) * 1e5 + Math.round(q[1] * 5), shut = Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) < .15, d = p.slice(1).map((q, i) => { const a = q[0] - p[i][0], b = q[1] - p[i][1], L = Math.hypot(a, b) || 1; return [a / L, b / L, L]; }), N = p.map((_, i) => { const a = d[i ? i - 1 : shut ? n - 2 : 0], b = d[i < n - 1 ? i : shut ? 0 : n - 2]; let x = a[1] + b[1], y = -a[0] - b[0]; const L = Math.hypot(x, y) || 1; x /= L; y /= L; const f = 1 / Math.max(.6, x * a[1] - y * a[0]); return [x * f, y * f]; }); let s = 0; for (let i = 1; i < n; i++) { const L = d[i - 1][2]; put((p[i][0] + p[i - 1][0]) / 2, (p[i][1] + p[i - 1][1]) / 2, 'kerb', [p[i - 1], p[i], N[i - 1], N[i], s, id, fl, shut || this.ends.get(e(p[0])) > 1 ? 1e9 : 0, shut || this.ends.get(e(p[n - 1])) > 1 ? 1e9 : d.reduce((a, q) => a + q[2], 0)]); s += L; }
  }
  // parkoviště, nízké obrubníky a hmatové úpravy se dotáhnou až po spuštění; hotové čtverce se přestaví po jednom
  pave(D, W) {
    for (const w of W?.way || []) this.put(w[2] / 10, w[3] / 10, 'way', w); for (const p of W?.area || []) this.put(p[1][0] / 10, p[1][1] / 10, 'lot', p);
    D.lot.forEach(p => this.put(p[1][0] / 10, p[1][1] / 10, 'lot', p)); D.row.forEach(r => this.put(r[0] / 10, r[1] / 10, 'row', r)); D.low.forEach((l, i) => this.kerb(dec(l), i, 3, this.put));
    D.tac.forEach((t, i) => this.zeb[i].t = t); for (const [x, y] of D.stop) this.mark({x: x / 10, y: y / 10}); this.stale = [...this.live.keys()];
  }
  mark(m) { const k = Math.floor(m.x / 40) * 4096 + Math.floor(m.y / 40); (this.marks.get(k) || this.marks.set(k, []).get(k)).push(m); return m; }
  // kde se úsek obrubníku dělí: přechody (snížený nájezd, hmatové pásy), zastávky a volné konce
  cuts(A, B, L, s, fl, s0, s1) {
    const M = [], c = [0, 1], add = t => t > .001 && t < .999 && c.push(t), dx = (B[0] - A[0]) / L, dy = (B[1] - A[1]) / L, x = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2, a = Math.floor(x / 40), b = Math.floor(y / 40);
    if (fl != 3) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const m of this.marks.get((a + i) * 4096 + b + j) || []) {
      if (m.w) { const u0 = (A[0] - m.x) * m.c + (A[1] - m.y) * m.s, k = dx * m.c + dy * m.s, v = -(x - m.x) * m.s + (y - m.y) * m.c; if (Math.abs(k) < .3 || Math.abs(Math.abs(v) - m.w) > 2.2 || Math.min(Math.abs(u0), Math.abs(u0 + k * L)) > 2.7 && u0 * (u0 + k * L) > 0) continue; for (const q of [-2.7, -2, .9, 1.7, 2, 2.7]) add((q - u0) / k / L); M.push([m, u0, k]); }
      else if (fl == 1) { const u0 = (A[0] - m.x) * dx + (A[1] - m.y) * dy, o = (A[0] - m.x) * dy - (A[1] - m.y) * dx; if (Math.abs(o) > 3.5 || u0 > 1 || u0 + L < -12) continue; for (const q of [-12, -.4, .4, 1]) add((q - u0) / L); M.push([m, u0, 1]); }
    }
    if (fl != 3) { if (s0 < 1 && s < .9) { add((.9 - s) / L); } if (s1 < 1e8 && s + L > s1 - .9) add((s1 - .9 - s) / L); }
    c.sort((p, q) => p - q); const low = t => { let d = 0; const e = Math.min(s0 < 1 ? s + t * L : 9, s1 < 1e8 ? s1 - s - t * L : 9); if (fl != 3) d = Math.max(0, 1 - e / .9); for (const [m, u, k] of M) if (m.w) d = Math.max(d, Math.min(1, (2.7 - Math.abs(u + k * t * L)) / .7)); return d; };
    // co leží uprostřed dílku: 1 přechod s hmatovou úpravou, 2 i signální pás, 3 zastávka, 4 zastávka se signálním pásem
    const at = t => { for (const [m, u, k] of M) { const q = u + k * t * L; if (m.w) { if (m.t == 1 && Math.abs(q) < 2) return q > .9 && q < 1.7 ? 2 : 1; } else if (q > -12 && q < 1) return Math.abs(q) < .4 ? 4 : 3; } return 0; };
    return {c, low, at};
  }
  // nejbližší ulice: [vzdálenost, úsek, poměr na úseku]
  nearest(x, y, ok = () => true) { let m = [1e9]; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const s of this.cells.get(this.key(x + i * CS, y + j * CS)) || []) { if (!ok(s.r)) continue; const dx = s.B[0] - s.A[0], dy = s.B[1] - s.A[1], t = Math.min(1, Math.max(0, ((x - s.A[0]) * dx + (y - s.A[1]) * dy) / (s.L * s.L))), d = Math.hypot(x - s.A[0] - dx * t, y - s.A[1] - dy * t); if (d < m[0]) m = [d, s, t]; } return m; }
  key(x, y) { return Math.floor((x + 6400) / CS) * 256 + Math.floor((y + 6400) / CS); }
  update(x, y, reach, all) {
    const R = Math.ceil(reach / CS), want = new Set(); let best = null;
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const px = (Math.floor((x + 6400) / CS) + i + .5) * CS - 6400, py = (Math.floor((y + 6400) / CS) + j + .5) * CS - 6400, d = Math.hypot(px - x, py - y); if (d > reach + CS * .7) continue; const k = this.key(px, py); if (!this.cells.has(k)) continue; want.add(k); if (!this.live.has(k)) { if (all) this.live.set(k, this.make(k)); else if (!best || d < best[0]) best = [d, k]; } }
    if (best) this.live.set(best[1], this.make(best[1])); else if (this.stale?.length) do { const k = this.stale.pop(), g = this.live.get(k); if (g) { this.live.set(k, this.make(k)); for (const m of g) { this.world.remove(m); m.geometry.dispose(); } } } while (all && this.stale.length);
    for (const [k, g] of this.live) { const v = want.has(k); if (!v && this.live.size > (reach < 200 ? 24 : 60)) { for (const m of g) { this.world.remove(m); m.geometry.dispose(); } this.live.delete(k); } else for (const m of g) m.visible = v; }
  }
  // vede úsek přes jemný terén? pak se musí dělit hustěji, aby z něj země neprosvítala
  rough(A, B, L) { if (this.fine) for (let k = 0, n = Math.ceil(L / 10); k <= n; k++) if (this.fine(lerp(A[0], B[0], k / n), lerp(A[1], B[1], k / n))) return true; return false; }
  make(k) {
    const P = [], G = [], wP = [], wG = [], wN = [], z0 = this.zat, segs = this.cells.get(k);
    for (const s of segs) {
      const {A, B, L, r, w} = s, c = r[1], hd = Math.atan2(B[1] - A[1], B[0] - A[0]), z = (x, y) => z0(x, y, hd, r[9] > 0 ? 0 : 1), fine = this.rough(A, B, L), n = Math.ceil(L / (fine ? 3.5 : 9)), at = (t, o, h) => { const x = lerp(A[0], B[0], t) + lerp(A[2], B[2], t) * o, y = lerp(A[1], B[1], t) + lerp(A[3], B[3], t) * o; return [x, z(x, y) + h, -y]; };
      if (r[9] > 0 && c > 7) {   // povrch lávky kreslí bridges.js
        continue;
      }
      {
        const lift = c == 9 ? .1 : c == 8 ? .13 : .16, sf = c == 9 && !r[8] ? 1 : r[8];
        const m = fine ? Math.ceil(2 * w / 3.5) : 1; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i / n, b = (i + 1) / n, l = 1 - 2 * j / m, h = 1 - 2 * (j + 1) / m, v = [[a, l], [a, h], [b, h], [b, l]].map(([t, q]) => [...at(t, q * w, lift), q * w, s.s + t * L]); for (const q of [0, 1, 2, 0, 2, 3]) { const u = v[q]; P.push(u[0], u[1], u[2]); G.push(u[3], u[4], w, sf); } }
        if (c < 9) for (const [on, t, d] of [[s.e0, 0, -1], [s.e1, 1, 1]]) if (on) { const o = at(t, 0, lift), dx = (B[0] - A[0]) / L * d, dy = (B[1] - A[1]) / L * d; for (let i = 0; i < 6; i++) { const g = q => { const a = -Math.PI / 2 + q * Math.PI / 6, x = o[0] + (dx * Math.cos(a) - dy * Math.sin(a)) * w, y = -o[2] + (dy * Math.cos(a) + dx * Math.sin(a)) * w; return [x, z(x, y) + lift, -y]; }; P.push(...o, ...g(i), ...g(i + 1)); if (sf) { const y0 = s.s + t * L, c2 = q => { const a = -Math.PI / 2 + q * Math.PI / 6; return [Math.sin(a) * w * d, y0 + Math.cos(a) * w * d, w, sf]; }; G.push(0, y0, w, sf, ...c2(i), ...c2(i + 1)); } else G.push(0, 0, w, sf, w, 0, w, sf, w, 0, w, sf); } }
      }
    }
    // křižovatky překryjí konce ulic souvislým asfaltem, chodník s obrubníkem lemuje společný okraj vozovky
    const J = this.J.get(k), zr = (x, y) => z0(x, y) + .16, jP = [], jG = []; for (const p of J?.patch || []) { const t = surface(p, zr, this.fine?.(p[0][0] / 10, p[0][1] / 10) ? 4 : 9); for (let i = 0; i < t.length; i += 3) { jP.push(t[i], t[i + 1], t[i + 2]); jG.push(99, 0, 200, 0); } }
    const tri = (a, b, c, u, kd, nn) => { [a, b, c].forEach((v, i) => { wP.push(...v); wG.push(...u[i], kd); wN.push(...nn); }); };
    for (const [A, B, nA, nB, s, id, fl, s0, s1] of J?.kerb || []) {
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]), tone = id * 7 % 97 + 2, g = (t, o, h) => { const x = lerp(A[0], B[0], t) + lerp(nA[0], nB[0], t) * o, y = lerp(A[1], B[1], t) + lerp(nA[1], nB[1], t) * o; return [x, z0(x, y) + h, -y]; }, nn = [(B[1] - A[1]) / -L, 0, (B[0] - A[0]) / -L], up = [0, 1, 0];
      const {c, low, at} = this.cuts(A, B, L, s, fl, s0, s1), top = fl == 3 ? .215 : .27, K = fl == 3 ? .1 : .16, W = fl == 1 ? 2.1 : K;
      for (let e = 1; e < c.length; e++) for (let n = Math.ceil((c[e] - c[e - 1]) * L / 7), i = 0; i < n; i++) {
        const a = lerp(c[e - 1], c[e], i / n), b = lerp(c[e - 1], c[e], (i + 1) / n), la = low(a), lb = low(b), ha = lerp(top, .185, la), hb = lerp(top, .185, lb), v = at((a + b) / 2);
        // pruh mezi vzdálenostmi o0 a o1 od hrany; výšky u obou konců, u0 a u1 jde do shaderu
        const s1_ = (s + a * L) % 60, q = (o0, o1, a0, a1, b0, b1, kd, N, u0 = o0, u1 = o1) => { const V = [g(a, o0, a0), g(a, o1, a1), g(b, o1, b1), g(b, o0, b0)]; for (const T of [[0, 1, 2], [0, 2, 3]]) tri(V[T[0]], V[T[1]], V[T[2]], T.map(j => [j == 0 || j == 3 ? u0 : u1, j < 2 ? s1_ : s1_ + (b - a) * L, tone]), kd, N); };
        if (fl == 1) { const O = la || lb || v && v < 3 ? [K, .56, 1.5, W] : v ? [K, .62, .77, W] : [K, W], h = (o, l) => o < 1.4 ? lerp(l, top, (o - K) / (1.5 - K)) : top; for (let k = 1; k < O.length; k++) q(O[k - 1], O[k], h(O[k - 1], ha), h(O[k], ha), h(O[k - 1], hb), h(O[k], hb), v && v < 3 && k == 1 || v == 2 || v == 4 && k > 2 ? 2 : v > 2 && k == 2 ? 3 : 0, up); }
        q(0, K, ha, ha, hb, hb, 1, up); q(0, 0, .02, ha, .02, hb, 1, nn, -.25, 0);
        q(-.42, 0, .18, .18, .18, .18, 4, up, 1, 0); if (fl == 1 || la + lb < 1) { const o = fl == 1 ? W + .26 : W + .22; q(W, o, fl == 1 ? top : ha, fl == 2 ? .1 : 0, fl == 1 ? top : hb, fl == 2 ? .1 : 0, 6, up, 0, 1); }
      }
    }
    // ostrůvky: vyvýšená dlážděná plocha s obrubníkem
    for (const l of J?.isl || []) { const p = dec(l), t = surface([l], (x, y) => z0(x, y) + .3, 6); for (let i = 0; i < t.length; i += 9) tri(...[0, 3, 6].map(j => [t[i + j], t[i + j + 1], t[i + j + 2]]), [0, 3, 6].map(j => [t[i + j], t[i + j + 2], 5]), 5, [0, 1, 0]); for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, v = (q, h) => [q[0], z0(...q) + h, -q[1]], N = [(b[1] - a[1]) / d, 0, (b[0] - a[0]) / d], u = [[-.28, 0, 5], [-.28, d, 5], [0, d, 5]]; tri(v(a, .02), v(b, .02), v(b, .3), u, 1, N); tri(v(a, .02), v(b, .3), v(a, .3), [u[0], u[2], [0, 0, 5]], 1, N); } }
    // parkoviště z mapy a čáry stání (rozmístění odhadem)
    const lP = [], lG = [], sP = [], sV = [];
    // chodníky a pěšiny mimo ulice; konce trochu přesahují, aby na sebe navázaly
    for (const l of J?.way || []) {
      const p = dec(l, 2), n = p.length, w = l[1] / 20, V = []; let s = 0; for (const [i, k] of [[0, 1], [n - 1, n - 2]]) { const a = p[i], b = p[k], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; p[i] = [a[0] + (a[0] - b[0]) / d * w * .6, a[1] + (a[1] - b[1]) / d * w * .6]; }
      for (let i = 0; i < n; i++) { const a = p[i ? i - 1 : 0], b = p[i < n - 1 ? i + 1 : i], q = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = i ? Math.hypot(q[0] - a[0], q[1] - a[1]) : 0, dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L, f = i && i < n - 1 ? 1 / Math.max(.55, Math.abs((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (e || 1)) : 1; s += e; V.push([q[0], q[1], -dy * f * w, dx * f * w, s]); }
      for (let i = 1; i < n; i++) { const A = V[i - 1], B = V[i], m = Math.ceil((B[4] - A[4]) / 4), at = (t, o) => { const [x, y, a, b, s] = A.map((v, j) => lerp(v, B[j], t)); return [x + a * o, z0(x + a * o, y + b * o) + .1, -y - b * o, o * w, s]; };
        for (let j = 0; j < m; j++) { const v = [at(j / m, 1), at(j / m, -1), at((j + 1) / m, -1), at((j + 1) / m, 1)]; for (const q of [0, 1, 2, 0, 2, 3]) { const u = v[q]; lP.push(u[0], u[1], u[2]); lG.push(u[3], u[4], w, l[0]); } } }
    } for (const p of J?.lot || []) { const t = surface(p.slice(1), (x, y) => z0(x, y) + .14, this.fine?.(p[1][0] / 10, p[1][1] / 10) ? 4 : 6); for (let i = 0; i < t.length; i += 3) { lP.push(t[i], t[i + 1], t[i + 2]); lG.push(99, 0, 200, p[0]); } }
    if (this.line) for (const [x, y, a, n, w, d] of J?.row || []) { const h = a * Math.PI / 1800, c = Math.cos(h), s = Math.sin(h), D = d / 10, m = Math.ceil(D / 2.6), P = (u, v) => { const X = x / 10 + c * u - s * v, Y = y / 10 + s * u + c * v; sP.push(X, z0(X, Y) + .165, -Y); }; for (let k = 0; k <= n; k++) for (let i = 0; i < m; i++) { const u = k * w / 10, a = i / m * D, b = (i + 1) / m * D; for (const [o, v] of [[-.11, a], [.11, a], [.11, b], [-.11, a], [.11, b], [-.11, b]]) { P(u + o, v); sV.push(v, o, 2, .055); } } }
    const out = [], mk = (p, g, nn, m, o, at = 'gv') => { if (!p.length) return; const q = weld(p, g, nn, at); const h = new T.Mesh(q, m); h.receiveShadow = true; h.renderOrder = o; h.matrixAutoUpdate = false; this.world.add(h); out.push(h); };
    mk(lP, lG, null, this.mat, .8); mk(P, G, null, this.mat, 1); mk(jP, jG, null, this.mat, 1.5); mk(wP, wG, wN, this.walk, 2); mk(sP, sV, null, this.line, 3, 'pv'); return out;
  }
}

export function furniture(D, zat, patch, std, cells, mobile) {
  const G = new T.Group(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), SC = new T.Vector3(), far = mobile ? .55 : 1;
  // ploty: 0 plot, 1 zeď, 2 živý plot, 3 opěrná zeď, 4 kovové zábradlí
  const seg = [[], [], [], [], []]; D.barriers.forEach(([k, h, p, z0 = zat, sy = 0], j) => { if (Math.hypot(p[0] - 16, p[1] + 22) < 66) return;   // náměstí má vlastní kašnu
    for (let i = 2; i < p.length; i += 2) { const L = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]), n = Math.ceil(L / 14); const X = t => p[i - 2] + (p[i] - p[i - 2]) * t, Y = t => p[i - 1] + (p[i + 1] - p[i - 1]) * t, put = (a, b) => (b - a) * L > .3 && !D.over?.((X(a) + X(b)) / 2, (Y(a) + Y(b)) / 2) && seg[k].push([(X(a) + X(b)) / 2, (Y(a) + Y(b)) / 2, Math.atan2(p[i + 1] - p[i - 1], p[i] - p[i - 2]), L * (b - a), h, z0(X(a), Y(a)), z0(X(b), Y(b)), j, sy]);
      // přes vozovku plot nevede, v mapě tam jen chybí brána
      for (let q = 0; q < n; q++) { const m = Math.ceil(L / n / .7); let s = null; for (let e = 0; e <= m; e++) { const t = (q + e / m) / n, cut = D.road(X(t), Y(t)); if (!cut && s == null) s = t; if (s != null && (cut || e == m)) { put(s, cut ? (q + (e - 1) / m) / n : t); s = null; } } } } });
  const set = d => (M, [x, y, a, L, h, z0, z1, , sy]) => { E.set(0, a, Math.atan2(z1 - z0, L), 'YXZ'); M.compose(V.set(x, (z0 + z1) / 2, -y), Q.setFromEuler(E), SC.set(L + .04, h, sy ? 1 + sy : d)); }, ub = () => new T.BoxGeometry(1, 1.15, 1, 1, 1, 1).translate(0, .425, 0);
  const co = 'vec3 c=diffuseColor.rgb;', fence = patch(std({side: T.DoubleSide}), {k: 'fe', vd: 'varying vec3 vF;flat varying float vS;', v: 'vF=vec3(position.x*length(instanceMatrix[0].xyz),position.y,length(instanceMatrix[1].xyz));float zs=length(instanceMatrix[2].xyz);vS=zs>1.?zs-1.:.45+.55*fract(sin(floor(instanceMatrix[3].x*.02)*12.9+floor(instanceMatrix[3].z*.02)*78.2)*437.);', fd: 'varying vec3 vF;flat varying float vS;',
    c: `// u vody bývá kovové zábradlí
      vec2 wq=(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz),we=vec2(5.,0.)/(bnd.y-bnd.x);float vT=max(max(textureLod(waterMap,wq+we,0.).r,textureLod(waterMap,wq-we,0.).r),max(textureLod(waterMap,wq+we.yx,0.).r,textureLod(waterMap,wq-we.yx,0.).r))>.4?.9:vS;float h=vF.y*vF.z,w=fwidth(vF.x);vec3 c;float a=1.;if(vF.y<.16&&vT>.7){c=vec3(.33,.32,.3)*(.8+.3*ns(vW.xz*8.));}else if(vT<.45){float p=fract(vF.x*7.);a=max(step(.22,p),step(abs(h-.45),.05));a=mix(a,1.,smoothstep(.05,.15,w));c=mix(vec3(.27,.17,.1),vec3(.36,.33,.29),vT*2.)*(.75+.4*h1(vec2(floor(vF.x*7.),1.)));}else if(vT<.75){vec2 q=vec2(vF.x+h,vF.x-h)*12.;vec2 g=abs(fract(q)-.5);a=max(step(.42,max(g.x,g.y)),max(step(abs(fract(vF.x/2.5)-.5),.012),step(vF.y,.99)*step(.965,vF.y)));a=mix(a,step(mod(floor(gl_FragCoord.x)+2.*floor(gl_FragCoord.y),5.),.5),step(.045,w));c=vec3(.16,.24,.18);}else{float p=abs(fract(vF.x*8.)-.5);a=max(step(p,.09),max(step(abs(vF.y-.92),.02),step(abs(vF.y-.3),.02)));a=mix(a,step(mod(floor(gl_FragCoord.x),3.),.5),step(.05,w));c=vec3(.06,.065,.07);}if(a<.5)discard;diffuseColor.rgb=c;xE=c*lampL(h);`});
  const wall = patch(std({}), {k: 'wl', b: 1, vd: 'varying vec2 vF;flat varying vec3 vG;', v: 'vF=vec2(position.y,length(instanceMatrix[1].xyz));vG=normalize((instanceMatrix*vec4(normal,0.)).xyz);', fd: 'varying vec2 vF;flat varying vec3 vG;',
    // omítnutá zeď s betonovou krycí deskou, dole vlhká
    c: 'vec3 wn=vG;vec2 q=abs(wn.y)>.7?vW.xz:vec2(dot(vW.xz,normalize(vec2(wn.z,-wn.x)+1e-5)),vW.y);float px=max(fwidth(q.x),fwidth(q.y)),nr=1.-smoothstep(.01,.08,px),t=dot(texture2D(tPla,q*.37).rgb,vec3(.333)),tp=step((1.-vF.x)*vF.y,.09);vec3 c=mix(vec3(.5,.465,.405),vec3(.36,.35,.33),tp)*(.88+.18*ns(q*.45));c*=mix(1.,clamp(t/.62,.55,1.3),.75*nr);c*=1.-.3*smoothstep(.55,.95,ns(vec2(q.x*2.1,q.y*.3)))*(1.-tp);c*=1.-.3*smoothstep(.45,0.,vF.x*vF.y+.12*ns(q*3.));c*=1.-.4*step(abs((1.-vF.x)*vF.y-.1),.012);xB=t*.008*nr;xR=.9;diffuseColor.rgb=c;xE=c*lampL(1.);'}), hedge = patch(std({}), {k: 'he', b: 1, v: 'vec3 hw=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;float hn=sin(hw.x*5.1+hw.z*3.7)*sin(hw.z*4.3-hw.x*2.9+hw.y*5.);transformed.y+=.07*hn*step(.5,position.y);transformed.z*=1.-.16*step(.5,position.y)+.2*hn;',
    c: `vec3 hN=normalize(cross(dFdx(vW),dFdy(vW)));vec2 q=(abs(hN.y)>.6?vW.xz:vec2(abs(hN.x)>abs(hN.z)?vW.z:vW.x,vW.y))*mat2(.8,.6,-.6,.8)*21.;float fw=max(fwidth(q.x),fwidth(q.y)),nr=smoothstep(.75,.2,fw),ev=step(.52,ns(vW.xz*.03+5.)),lv=0.,hh=.5;
      for(int i=0;i<2;i++){vec2 p=q*(i<1?1.:1.37)+float(i)*7.3,c=floor(p),f=fract(p)-.5-(vec2(h1(c),h1(c+7.))-.5)*.5;float a=h1(c+3.)*6.28;f=mat2(cos(a),sin(a),-sin(a),cos(a))*f;float l=smoothstep(.5,.4,length(f*vec2(1.,1.9)));if(l>lv){lv=l;hh=h1(c+11.);}}
      lv=mix(.62,lv,nr);hh=mix(.5,hh,nr);float cl=ns(q*.13)*.6+ns(q*.4)*.4;vec3 lf=mix(mix(vec3(.13,.09,.05),leafCol*1.05,leaf),vec3(.05,.085,.035),ev);
      vec3 c=mix(lf*.28,mix(lf,vec3(dot(lf,vec3(.4))),.22)*(.65+.7*hh),lv)*(.6+.75*cl);xB=lv*.012*nr;xR=.8;c=mix(c,vec3(.8,.84,.88),snow*clamp(.9*step(.6,hN.y)+.35*smoothstep(.5,.7,cl)*lv,0.,.95));diffuseColor.rgb=c;xE=c*lampL(1.);`});
  // zábradlí podle mapy; u nádraží je modré trubkové (podle fotografií), jinde barvu mapa neuvádí
  const rail = patch(std({side: T.DoubleSide, metalness: .1}), {k: 'zb', vd: 'varying vec3 vF;', v: 'vF=vec3((position.x+.5)*length(instanceMatrix[0].xyz),position.y,length(instanceMatrix[1].xyz));', fd: 'varying vec3 vF;',
    c: `float n=max(1.,floor(vF.x/2.4+.5)),h=vF.y*vF.z,w=fwidth(vF.x),x=vF.x/2.4,px=abs(fract(x+.5)-.5)*2.4,b=abs(fract(vF.x/.14)-.5)*.14,in2=step(.07,px);float a=max(step(px,.03),max(step(abs(h-vF.z+.03),.03),step(abs(h-.16),.018))),v=step(b,.009)*step(.16,h);
      a=max(a,mix(v,step(.86,h1(floor(gl_FragCoord.xy))),smoothstep(.03,.09,w)));a=mix(a,step(.75,h1(floor(gl_FragCoord.xy)+7.)),smoothstep(.15,.4,w));if(a<.5)discard;vec3 c=mix(vec3(.075,.085,.09),vec3(.035,.09,.32),step(length(vW.xz-vec2(1000.,60.)),120.));diffuseColor.rgb=c;xE=c*lampL(h);xR=.45;`});
  // zdálky místo zrnění poloprůhledné krytí, které vyhladí MSAA
  for (const m of [fence, rail]) { const f = m.onBeforeCompile; m.alphaToCoverage = true; m.onBeforeCompile = (s, r) => { f(s, r); s.fragmentShader = s.fragmentShader.replace(/step\(\.\d+,h1\(floor\(gl_FragCoord\.xy\)(\+7\.)?\)\)/g, '.25').replace('if(a<.5)discard;', 'if(a<.1)discard;diffuseColor.a=a;'); }; }
  for (const [k, m, d, g] of [[4, rail, .05, new T.PlaneGeometry(1, 1).translate(0, .5, 0)], [0, fence, .05, new T.PlaneGeometry(1, 1).translate(0, .5, 0)], [1, wall, .25, ub()], [2, hedge, .75, new T.BoxGeometry(1, 1.15, 1, 16, 2, 1).translate(0, .425, 0)], [3, wall, .35, ub()]]) G.add(tiled(seg[k], g, m, cells, (k ? 420 : 300) * far, set(d), true, 320));
  // mobiliář
  const vm = patch(std({vertexColors: true}), {k: 'fu', c: 'xE=diffuseColor.rgb*lampL(.6)*1.2;xR=.6;'}), hd = (x, y) => { let b = [1e9, 0]; for (const [a, c, h] of D.near(x, y)) { const d = Math.hypot(a - x, c - y); if (d < b[0]) b = [d, h]; } return b[1]; }, F = {
    bench: [[box(1.7, .05, .13, 0, .46, .02, 0x8a5a32), box(1.7, .05, .13, 0, .46, .19, 0x8a5a32), box(1.7, .12, .04, 0, .66, -.13, 0x8a5a32), box(1.7, .12, .04, 0, .83, -.17, 0x8a5a32), box(.06, .85, .06, -.65, .42, -.12, 0x26282a), box(.06, .85, .06, .65, .42, -.12, 0x26282a), box(.06, .45, .06, -.65, .22, .2, 0x26282a), box(.06, .45, .06, .65, .22, .2, 0x26282a)], 260],
    waste_basket: [[cyl(.2, .62, 0, .55, 0, 0x3a4640, 10), cyl(.035, .9, 0, .45, -.22, 0x26282a)], 220], post_box: [[box(.42, .62, .3, 0, 1.15, 0, 0xe88a12), box(.3, .05, .02, 0, 1.33, .155, 0x20211f), box(.08, .9, .08, 0, .45, -.1, 0x4a4d50)], 260],
    bicycle_parking: [[-.8, 0, .8].map(x => mergeGeometries([cyl(.025, .8, x, .4, -.3, 0x8d9295), cyl(.025, .8, x, .4, .3, 0x8d9295), box(.05, .05, .65, x, .8, 0, 0x8d9295)])), 220].map((q, i) => q), street_cabinet: [CABINET, 240],
    flagpole: [[cyl(.05, 8, 0, 4, 0, 0xd4d7d8)], 500], planter: [[cyl(.62, .56, 0, .28, 0, 0x9b978d, 12), cyl(.52, .16, 0, .6, 0, 0x3c5a2c, 9), cyl(.3, .14, .08, .7, .05, 0x5f6f3a, 7)], 260]
  };
  for (const [k, [g, d]] of Object.entries(F)) { const l = (D.furn[k] || []).filter(([x, y]) => Math.hypot(x - 16.2, y + 21.5) > 9.4); if (!l.length) continue; const an = ([x, y, dir]) => dir >= 0 ? Math.PI - dir * Math.PI / 180 : hd(x, y); if (k == 'bench') G.userData.bench = l.map(q => [q[0], q[1], an(q)]); G.add(tiled(l, mergeGeometries(g), vm, cells, d * far, (M, q) => { const [x, y] = q; M.makeRotationY(an(q)).setPosition(x, zat(x, y) + .03, -y); }, k != 'waste_basket', 320)); }
  return G;
}
