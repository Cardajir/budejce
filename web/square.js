// Náměstí Přemysla Otakara II.: průčelí, radnice a Samsonova kašna vymodelované podle fotografií.
// Podloubí je skutečný prostor, okna jsou zapuštěná ve zdi. Souřadnice na průčelí: u podél zdi, d ven ze zdi, h výška.
import {pause} from './pace.js';
import * as T from 'three';
import {SHOP} from './shop.js';
import {WINDOWS} from './night.js';
import {WETW} from './weather.js';
import {freeGeo, nor4, welded} from './mem.js';
import {WALL} from './wall.js';

// druh povrchu určuje shader podle čísla v alfě barvy
export const M = {PLA: 0, STONE: 1, TILE: 2, COPPER: 3, GOLD: 4, WOOD: 5, IN: 6, LAMP: 7, SHEET: 8, ASH: 9, WET: 10, BOSS: 11, SLATE: 12, SEAM: 13, BRICK: 14};
// barvy z fotek mírně ztlumit, závěrečné ladění obrazu jim sytost zase přidá
export const hex = c => { const q = new T.Color(c), l = q.r * .3 + q.g * .55 + q.b * .15; return [q.r, q.g, q.b].map(v => (v + (l - v) * .2) * .93); };
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

export class Kit {
  constructor() { this.P = []; this.N = []; this.C = []; this.gP = []; this.gN = []; this.gU = []; this.gI = []; }
  // rám průčelí: počátek, směr podél zdi a výška země
  frame(ax, ay, bx, by, z) { const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L; this.f = {ax, ay, ux, uy, nx: uy, ny: -ux, z}; return L; }
  w(u, d, h) { const f = this.f; return [f.ax + f.ux * u + f.nx * d, f.z + h, -(f.ay + f.uy * u + f.ny * d)]; }
  n(u, d, h) { const f = this.f; return [f.ux * u + f.nx * d, h, -(f.uy * u + f.ny * d)]; }
  tri(a, b, c, n, col, k) {
    // pořadí vrcholů podle normály, aby šlo vykreslovat jen lícní stranu
    const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], p = c[0] - a[0], q = c[1] - a[1], r = c[2] - a[2], m = Array.isArray(n[0]) ? n : [n, n, n], g = m[0], s = (y * r - z * q) * g[0] + (z * p - x * r) * g[1] + (x * q - y * p) * g[2];
    const {P, N, C} = this, r0 = col[0], r1 = col[1], r2 = col[2], f = k / 255; for (let j = 0; j < 3; j++) { const i = j && s < 0 ? 3 - j : j, v = i ? i > 1 ? c : b : a, o = m[i]; P.push(v[0], v[1], v[2]); N.push(o[0], o[1], o[2]); C.push(r0, r1, r2, f); }
  }
  quad(a, b, c, d, n, col, k = 0) { const m = Array.isArray(n[0]) ? n : [n, n, n, n]; this.tri(a, b, c, [m[0], m[1], m[2]], col, k); this.tri(a, c, d, [m[0], m[2], m[3]], col, k); }
  box(u0, u1, d0, d1, h0, h1, col, k = 0, bot = true) {
    const w = (u, d, h) => this.w(u, d, h), n = (u, d, h) => this.n(u, d, h);
    this.quad(w(u0, d1, h0), w(u1, d1, h0), w(u1, d1, h1), w(u0, d1, h1), n(0, 1, 0), col, k); this.quad(w(u0, d0, h1), w(u0, d1, h1), w(u1, d1, h1), w(u1, d0, h1), n(0, 0, 1), col, k); if (bot) this.quad(w(u0, d0, h0), w(u1, d0, h0), w(u1, d1, h0), w(u0, d1, h0), n(0, 0, -1), mix(col, [0, 0, 0], .25), k);
    this.quad(w(u0, d0, h0), w(u0, d1, h0), w(u0, d1, h1), w(u0, d0, h1), n(-1, 0, 0), col, k); this.quad(w(u1, d0, h0), w(u1, d0, h1), w(u1, d1, h1), w(u1, d1, h0), n(1, 0, 0), col, k);
  }
  // vytažený obrys s otvory: líc v hloubce d1, boky a ostění sahají k d0
  prism(c, holes, d0, d1, col, k = 0, rev = null, back = false) {
    const V = q => q.map(p => new T.Vector2(p[0], p[1])), area = q => T.ShapeUtils.area(V(q)); if (area(c) < 0) c = [...c].reverse(); holes = holes.map(q => area(q) > 0 ? [...q].reverse() : q);
    const all = [c, ...holes].flat(), f = T.ShapeUtils.triangulateShape(V(c), holes.map(V)), n = this.n(0, 1, 0);
    for (const [i, j, l] of f) { const a = all[i], b = all[j], e = all[l]; this.tri(this.w(a[0], d1, a[1]), this.w(b[0], d1, b[1]), this.w(e[0], d1, e[1]), n, col, k); if (back) this.tri(this.w(a[0], d0, a[1]), this.w(b[0], d0, b[1]), this.w(e[0], d0, e[1]), this.n(0, -1, 0), col, k); }
    [c, ...holes].forEach((q, z) => { for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-4) continue; const m = this.n((b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l); this.quad(this.w(a[0], d0, a[1]), this.w(b[0], d0, b[1]), this.w(b[0], d1, b[1]), this.w(a[0], d1, a[1]), m, z && rev ? rev : col, k); } });
  }
  // rotační těleso; r = [[poloměr, výška], …], hran = počet stran
  lathe(u, d, h, r, seg, col, k, rot = 0, flat = false) {
    const pt = (q, a) => this.w(u + Math.cos(a) * q[0], d + Math.sin(a) * q[0], h + q[1]), A = i => rot + i / seg * Math.PI * 2;
    for (let j = 1; j < r.length; j++) { const p = r[j - 1], q = r[j], dr = q[0] - p[0], dh = q[1] - p[1], l = Math.hypot(dr, dh); if (l < 1e-5) continue; const nr = dh / l, nh = -dr / l, nn = a => this.n(Math.cos(a) * nr, Math.sin(a) * nr, nh);
      for (let i = 0; i < seg; i++) { const a = A(i), b = A(i + 1), m = (a + b) / 2, na = flat ? nn(m) : nn(a), nb = flat ? na : nn(b); if (p[0] < .001) this.tri(pt(p, a), pt(q, a), pt(q, b), [na, na, nb], col, k); else if (q[0] < .001) this.tri(pt(p, a), pt(p, b), pt(q, a), [na, nb, na], col, k); else this.quad(pt(p, a), pt(p, b), pt(q, b), pt(q, a), [na, nb, nb, na], col, k); } }
  }
  ball(u, d, h, r, col, k, s = 1, seg = 8) { const q = []; for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI; q.push([Math.max(0, Math.cos(a) * r), Math.sin(a) * r * s]); } q[0][0] = q[6][0] = 0; this.lathe(u, d, h, q, seg, col, k); }
  // kuželovitý článek mezi dvěma body se zaoblenými konci (ruce, nohy, trupy soch)
  limb(a, b, r0, r1, col, k, seg = 7) {
    const v = b.map((x, i) => x - a[i]), l = Math.hypot(...v) || 1, t = v.map(x => x / l), e = Math.abs(t[2]) < .8 ? [0, 0, 1] : [1, 0, 0], X = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], nr = p => { const m = Math.hypot(...p); return p.map(x => x / m); }, i = nr(X(t, e)), j = X(t, i);
    const ring = []; for (const [s, c, r, z] of [[a, -1, r0, 0], [a, -.7, r0, .72], [a, 0, r0, 1], [b, 0, r1, 1], [b, .7, r1, .72], [b, 1, r1, 0]]) ring.push(Array.from({length: seg}, (_, n) => { const q = n / seg * Math.PI * 2, d = i.map((x, m) => x * Math.cos(q) + j[m] * Math.sin(q)); return [s.map((x, m) => x + t[m] * c * r + d[m] * r * z), this.n(...d.map((x, m) => x * Math.max(z, .01) + t[m] * c))]; }));
    for (let m = 1; m < 6; m++) for (let n = 0; n < seg; n++) { const A = ring[m - 1][n], B = ring[m - 1][(n + 1) % seg], C = ring[m][(n + 1) % seg], D = ring[m][n]; if (m > 1) this.tri(this.w(...A[0]), this.w(...B[0]), this.w(...C[0]), [A[1], B[1], C[1]], col, k); if (m < 5) this.tri(this.w(...A[0]), this.w(...C[0]), this.w(...D[0]), [A[1], C[1], D[1]], col, k); }
  }
  // kd = druh podniku + 1 (viz SHOP), 0 neznámý
  // sklo s rámem: typ 0 okno, 1 výloha, 2 dveře, 3 kostelní nebo tmavé bez světla
  glass(u, h0, w, h, d, type = 0, seed = Math.random(), mull = 1, kd = 0) {
    const c = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], n = this.n(0, 1, 0);
    for (const i of [0, 1, 2, 0, 2, 3]) { this.gP.push(...this.w(u + c[i][0], d, h0 + h / 2 + c[i][1])); this.gN.push(...n); this.gU.push(c[i][0], c[i][1], w / 2, h / 2); this.gI.push(seed * 255 | 0, type, mull, kd); }
  }
  meshes(mat, gmat) {
    const cv = (A, L, f) => { const o = new A(L.length); for (let i = 0; i < o.length; i++) o[i] = f(L[i]); return o; };
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3));
 g.setAttribute('normal', nor4(this.N)); g.setAttribute('color', new T.BufferAttribute(cv(Uint8Array, this.C, v => Math.max(0, Math.min(255, v * 255 + .5))), 4, true));
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(this.gP, 3));
 q.setAttribute('normal', nor4(this.gN));
 q.setAttribute('wu', new T.Float32BufferAttribute(this.gU, 4)); q.setAttribute('wi', new T.BufferAttribute(Uint8Array.from(this.gI), 4));
    const o = welded(g).map(g => { const a = new T.Mesh(freeGeo(g), mat); a.castShadow = a.receiveShadow = true; return a; }); if (this.gP.length) { const b = new T.Mesh(freeGeo(q), gmat); b.receiveShadow = true; o.push(b); } return o;
  }
}

// obrys oblouku (otvor): šířka w, výška svislé části hs, vzepětí r
export const arch = (u, h0, w, hs, r = w / 2, n = 12) => { const q = [[u - w / 2, h0], [u + w / 2, h0]]; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; q.push([u + Math.cos(a) * w / 2, h0 + hs + Math.sin(a) * r]); } return q; };
export const rect = (u, h0, w, h) => [[u - w / 2, h0], [u + w / 2, h0], [u + w / 2, h0 + h], [u - w / 2, h0 + h]];

export function materials(patch, std, open = new Float32Array(64)) {
  const wall = patch(std({vertexColors: true}), {
    k: 'sqw', b: 1, vd: 'varying vec3 vG;varying float vK;', v: 'vG=normal;vK=color.a*255.;', fd: 'varying vec3 vG;varying float vK;' + WALL + WETW, a: '1.', n: 'normal=normalize(normal+wallN);',
    c: `vec3 c=diffuseColor.rgb;float k=floor(vK+.5),hz=abs(vG.y);vec2 q=hz>.7?vW.xz:vec2(dot(vW.xz,normalize(vec2(vG.z,-vG.x)+1e-5)),vW.y);if(k==10.)q=vec2(vW.x*.8+vW.z*.6,vW.y);if(k==2.||k==12.||k==13.)q=vec2(dot(vW.xz,normalize(vec2(vG.z,-vG.x)+1e-5)),vW.y/max(.2,length(vG.xz)));float px=max(fwidth(q.x),fwidth(q.y)),nr=1.-smoothstep(.01,.1,px);vec2 gx=dFdx(q),gy=dFdy(q);
    if(k==0.||k==6.||k==11.){c*=.84;float t=dot(texture2D(tPla,q*.31).rgb,vec3(.333));c*=.9+.14*ns(vec2(q.x*.5,q.y*.25)+vG.xz*7.);c*=mix(1.,clamp(t/.62,.6,1.25),.6*nr);c*=1.-.13*smoothstep(.5,.95,ns(vec2(q.x*1.9,q.y*.16)));c*=1.-.3*smoothstep(.55,1.,hz)*step(0.,vG.y);
     if(k==11.&&hz<.5){float g=.235-abs(fract(q.y/.47)-.5)*.47,j=smoothstep(.03+px,.008,g)*(1.-smoothstep(.02,.2,px));c*=1.-.34*j;xB-=j*.02;}}
    else if(k==1.){float t=dot(texture2D(tPla,q*.6).rgb,vec3(.333))/.62;c*=mix(1.,clamp(t,.5,1.35),.8*nr);c*=.72+.4*ns(q*1.3)+.18*ns(q*7.);c=mix(c,c*vec3(.45,.43,.4),smoothstep(.55,.9,ns(vec2(q.x*2.7,q.y*.4)))*.55);xR=.85;}
    else if(k==2.){vec2 b=vec2(q.x/.21,q.y/.3),g=fract(b);float r=h1(floor(b)),nq=1.-smoothstep(.04,.2,px);c*=mix(.95,.72+.45*r,nq);c*=.8+.35*ns(q*.45);float w=cos((g.x-.5)*6.283);c*=1.+nq*(.16*w-.34*smoothstep(.16,.0,g.y));c=mix(c,c*vec3(.55,.56,.5),smoothstep(.6,.95,ns(q*1.1+7.))*.5);xB=(.012*w+(1.-g.y)*.015)*nq;}
    else if(k==3.){float s=ns(vec2(q.x*2.4,q.y*.35))*.6+ns(q*3.)*.4;c=mix(c,vec3(.035,.05,.045),smoothstep(.45,.85,s)*.75);c=mix(c,vec3(.11,.19,.155),smoothstep(.6,.95,ns(q*1.7+4.))*.45);xR=.62;}
    else if(k==4.){xR=.28;}
    else if(k==12.){vec2 b=vec2(q.x/.42+.5*mod(floor(q.y/.24),2.),q.y/.24),g=fract(b);float rr=h1(floor(b)),nq=1.-smoothstep(.05,.3,px);c*=mix(1.,.7+.6*rr,nq);c*=.82+.3*ns(q*.5);c*=1.-.5*nq*max(smoothstep(.12,.0,g.y),smoothstep(.06,.0,min(g.x,1.-g.x)));xR=.55;xB=(1.-g.y)*.02*nq;}
    else if(k==13.){float g=abs(fract(q.x/.55)-.5)*.55,nq=1.-smoothstep(.08,.35,px),j=smoothstep(.235,.262,g);c*=.8+.35*ns(vec2(q.x*1.7,q.y*.3))+.1*ns(q*5.);c=mix(c,c*1.5,j*nq*.6);c*=1.-.35*nq*smoothstep(.2,.235,g)*(1.-j);xB=j*.04*nq;xR=.5;}
    else if(k==14.){vec2 b=vec2(q.x/.26+.5*mod(floor(q.y/.075),2.),q.y/.075),g=abs(fract(b)-.5);float nq=1.-smoothstep(.02,.08,px);c*=mix(1.,.75+.5*h1(floor(b)),nq);c=mix(c,vec3(.45,.42,.38),nq*max(smoothstep(.44,.48,g.x),smoothstep(.36,.44,g.y))*.7);}
    else if(k==9.){vec2 b=vec2(q.x/.72+.5*mod(floor(q.y/.36),2.),q.y/.36),g=abs(fract(b)-.5);float rr=h1(floor(b)),nq=1.-smoothstep(.05,.3,px),j=max(smoothstep(.455,.49,g.x),smoothstep(.41,.47,g.y))*nq;c*=mix(1.,.62+.7*rr,.35+.65*nq);c*=.72+.45*ns(q*.45)+.16*ns(q*5.);c=mix(c,c*vec3(1.25,1.12,.92),step(.8,rr)*nq);c*=1.-.45*j;xB=(1.-j)*.03*nq;}
    else if(k==10.){float t=dot(texture2D(tPla,q*.6).rgb,vec3(.333))/.62;c*=mix(1.,clamp(t,.5,1.35),.8*nr);float s=ns(vec2(q.x*3.1,q.y*.35));c*=.7+.45*ns(q*1.2);c=mix(c,c*vec3(.3,.31,.3),smoothstep(.42,.8,s)*.8);xR=mix(.8,.4,smoothstep(.42,.8,s));}else if(k==5.){c*=.8+.3*ns(vec2(q.x*24.,q.y*1.5));xR=.6;}else if(k==8.){c*=.9+.15*ns(q*2.);xR=.5;}
    // drobný povrch: štuk, kámen a cihla, dřevo
    if(hz<.7&&(k<1.5||k==5.||k==6.||k>8.5&&k<11.5||k==14.)){vec2 tn=normalize(vec2(vG.z,-vG.x)+1e-5);c*=mic(q,gx,gy,k==5.?4.:1.,k==1.||k==9.||k==14.?1.5:.8,vec3(tn.x,0.,tn.y));}
    if(k!=6.&&k!=7.){float s=snow*mix(smoothstep(.55,.9,vG.y)*.9,smoothstep(.2,.46,vG.y+(ns(q*.8)*.6+ns(q*3.1)*.4-.5)*.22)*.95,step(1.5,k)*step(k,2.5)+step(11.5,k)*step(k,13.5)); /* na strmé krytině sníh drží, místy sjel */c=mix(c,vec3(.88,.91,.95),s);xB*=1.-s;xR=mix(xR,.92,s);if(wet>.2&&hz<.2){float w=wetw(q,9.,14.,vG.xz,0.);c*=1.-.3*w;xR=mix(xR,min(xR,.5),w);}}
    if(k!=6.&&k!=7.)c*=mix(1.,.82,wet*smoothstep(.3,.9,vG.y));
    xE=c*lampL(vW.y)*1.1;if(k==6.&&night>.01){   // podloubí: světlo luceren a výloh z mapy světla, je bělejší než v ulici
     vec2 a=(vec2(vW.x,-vW.z)+vec2(vG.x,-vG.z)*1.1-locB.xy)/max(locB.z,1e-3);float s=mix(textureLod(locMap,a*.5+.5,0.).b,.34,smoothstep(.8,.97,max(abs(a.x),abs(a.y))));xE=c*vec3(1.,.77,.48)*night*(.16+.95*min(s,1.1));}if(k==7.)xE=vec3(1.,.8,.5)*(.05+night*3.2);
    // v noci svítí na radnici a kašnu reflektory
    if(k!=6.&&k!=7.&&night>.01){xE+=c*floodL();vec2 w=vec2(vW.x,-vW.z);if(w.x>-67.&&w.x<-52.&&w.y>-71.&&w.y<-35.8&&w.x*.985-w.y*.168>-51.5)xE+=c*vec3(.8,.88,1.)*night*.75*(.35+.65*max(vG.x,0.))*smoothstep(-2.,10.,vW.y);{vec2 a=w-vec2(998.2,4.1);float su=dot(a,vec2(.2836,-.9589)),sd=dot(a,vec2(-.9589,-.2836));if(su>-1.&&su<118.&&sd>-21.&&sd<5.)xE+=c*vec3(1.,.86,.62)*night*.6*(.25+.75*max(0.,dot(vG.xz,vec2(-.9589,.2836))))*(k==13.||k==12.?.35:1.)*smoothstep(26.,4.,vW.y);}if(length(w-vec2(16.2,-21.5))<3.)xE+=c*vec3(1.,.93,.66)*night*.7*smoothstep(1.,6.,vW.y)*(.4+.6*max(0.,.5-vG.y));}diffuseColor=vec4(c,1.);`});
  const glass = patch(std({}), {
    k: 'sqg', a: '1.', vd: 'attribute vec4 wu;attribute vec4 wi;uniform vec4 sqO[16];varying vec4 vU;flat varying vec4 vI;flat varying float vO;varying vec3 vG;', v: 'vU=wu;vI=wi;vG=normal;{int o=int(wi.z)/4;vI.z-=float(o)*4.;vO=sqO[o/4][o%4];}', u2: {sqO: {value: open}}, fd: `uniform float mo;varying vec4 vU;flat varying vec4 vI;flat varying float vO;varying vec3 vG;vec3 xN;${SHOP}${WINDOWS}
     vec3 rm(vec2 q,vec2 pv,vec2 h,float dp,float r){vec2 e=vec2(sign(pv.x)*h.x,pv.y>0.?h.y:-h.y);vec2 k=(e-q)/(pv+1e-5);float d=min(dp,min(k.x,k.y));vec2 p=q+pv*d;vec3 w=mix(vec3(.62,.56,.47),vec3(.5,.56,.55),h1(vec2(r,7.)));if(d==k.y)w=pv.y>0.?vec3(.8):vec3(.3,.21,.14);else if(d==dp)w*=mix(1.,.5,step(p.y,-h.y+.9+h1(vec2(floor(p.x*1.1),r))));return w*(1.-.5*d/dp);}`,
    n: 'normal=normalize(normal+xN);',
    c: `float sd=vI.x,ty=vI.y,hl=step(3.5,ty)*step(abs(ty-5.),1.5)*step(.5,abs(ty-5.)),dw=step(4.5,ty);if(ty==5.)ty=0.;vec2 p=vU.xy,h=vU.zw,e=h-abs(p);float px=fwidth(p.x)+fwidth(p.y)+1e-4,r1=h1(vec2(sd,1.3)),r2=h1(vec2(sd,7.7));
    float fr=smoothstep(.07+px,.07-px,min(e.x,e.y));if(vI.z>.5)fr=max(fr,smoothstep(.045+px,.045-px,abs(p.x))*min(1.,.09/px));if(vI.z>1.5)fr=max(fr,smoothstep(.04+px,.04-px,abs(p.y-h.y*.35))*min(1.,.08/px));
    if(vI.z>2.5){vec2 g=abs(fract(p/vec2(.42,.42)+.5)-.5)*.42;fr=max(fr,smoothstep(.018+px,.018-px,min(g.x,g.y))*min(1.,.036/px));}
    vec3 V=normalize(vW-cameraPosition),Tn=vec3(vG.z,0.,-vG.x);vec2 pv=vec2(dot(V,Tn),V.y)/max(.09,-dot(V,vG));float day=1.-night;
    vec3 fc=ty==1.?vec3(.1):r2<.75?vec3(.8,.79,.75):vec3(.22,.13,.08);
    float ev=evn(hour+(hour>12.?2.:-2.)*zima.w*(1.-night));if(ty==1.)ev=hour>7.&&hour<21.?1.:.35;if(dw>.5){fc=vec3(.085,.05,.035);if(hl<.5)ev*=.7;}if(hl>.5)ev=hour<4.?.0:1.;if(ty==3.)ev=0.;if(ty==1.&&vO>.5)ev=vO<1.5?1.:0.;float lit=step(1.-ev,r1);vec3 wm=ty==1.?vec3(1.,.88,.7):mix(vec3(1.,.62,.28),vec3(1.,.86,.62),r2);
    vec3 a=rm(p,pv,h+vec2(.6,ty==1.?.4:.7),ty==1.?5.:3.6,sd),ins=a*mix(.02,.17,day)*(ty==1.?2.:1.),em=a*wm*lit*(ty==1.?.75:1.2);vec2 q=p+pv*.1;
    if(ty==0.){float f=.8+.2*sin(q.x*46.+ns(vec2(q.x*7.,sd))*5.),l=r2<.45?1.:0.;ins=mix(ins,vec3(.5,.5,.48)*f*mix(.1,.6,day),l*.75);em=mix(em,wm*lit*f*.6,l*.7);float cu=smoothstep(h.x*.6,h.x*.7,abs(q.x))*step(.4,h1(vec2(sd,3.)));vec3 cc=mix(vec3(.5,.4,.3),vec3(.4,.22,.18),r1);ins=mix(ins,cc*f*mix(.05,.4,day),cu);em=mix(em,cc*wm*lit*f*.5,cu);}
    if(ty==1.){vec2 sq=vec2(p.x,p.y+h.y+.35);shG=shBusy(vO);shX=step(10.94,mo)+step(mo,.2);vec3 si=vI.w>.5?shopI(sq,pv,-h.x-.5,h.x+.5,3.6,sd,px,int(vI.w-.5),vec2(1e3,0.)):shopI(sq,pv,-h.x-.5,h.x+.5,3.6,sd,px);ins=si*.05;em=si*wm*lit*.75;xE=(1.-fr)*si*mix(wm,vec3(1.),.45)*day*(lit*.7+.15);
     // po zavíračce má část výloh mříž
     if(vO>1.5&&(vI.w==13.||h1(vec2(sd,19.))>.62)){vec2 g=abs(fract(vec2(p.x/.34+.5*step(.5,fract(p.y/.22)),p.y/.11))-.5)*vec2(.34,.11);float m=max(smoothstep(.01+px,.01-px,g.x),smoothstep(.008+px,.008-px,g.y))*min(1.,.03/px);fc=mix(fc,vec3(.3,.31,.32),step(fr,m*.86));fr=max(fr,m*.85);xE+=m*vec3(.05,.042,.03)*night;}}
    if(hl>.5){em=(.35+.65*smoothstep(-h.y,h.y,q.y))*vec3(1.,.78,.5)*lit*1.1;ins=a*.12*day+vec3(1.,.8,.55)*lit*.05*day;if(ty==4.){fc=vec3(.05,.06,.07);vec2 g=abs(fract(vec2(p.x+p.y*.85,p.x-p.y*.85)/1.5)-.5)*1.5;fr=max(fr,smoothstep(.035+px,.035-px,min(g.x,g.y))*min(1.,.07/px));ins+=vec3(.06,.08,.09)*day;}else em*=1.3;}
    if(ty==2.){fc=r2<.5?vec3(.2,.11,.06):vec3(.12,.16,.13);fr=max(fr,step(p.y,-h.y*.3));fc*=1.-.4*smoothstep(.03,.0,abs(abs(abs(p.x)-h.x*.5)-h.x*.32))*step(p.y,-h.y*.35);}
    diffuseColor.rgb=mix(ins,fc*(.9+.15*ns(p*9.)),fr);xR=mix(.04,.5,fr);xE+=(1.-fr)*em*(night+zima.w*1.5*(1.-night))*.85;xN=(vec3(r1,r2,h1(vec2(sd,5.)))-.5)*.03*(1.-fr);`});
  return {wall, glass};
}

// ---------- radnice, míry odečtené z fotografie průčelí
export function townHall(K, A, B, z) {
  const L = K.frame(...A, ...B, z), C = L / 2, S = L / 996, U = x => C + (x - 638) * S, H = y => (968 - y) * .0348, W = p => p * S;
  const blu = hex(0x93a1b8), wht = hex(0xe4e6e8), sto = hex(0xa99a82), grn = hex(0x4c6a5e), red = hex(0xa8503e), gold = hex(0xc49a4c), tile = hex(0x8d4f3b), dk = hex(0xa3afc2), sta = hex(0x9a9182);
  const holes = [], sym = a => [...a, ...a.map(x => 1276 - x)];
  for (const x of sym([180, 472, 553])) holes.push(rect(U(x), H(950), 1.12, 2.55)); for (const x of sym([346])) holes.push(arch(U(x), 0, 2.75, H(890), 1.32));
  const w1 = [...sym([190, 271, 353, 482, 558]), 638], w2 = sym([205, 281, 360]);
  for (const x of w1) holes.push(rect(U(x), H(797), 1.2, H(713) - H(797))); for (const x of w2) holes.push(rect(U(x), H(655), 1.05, H(620) - H(655)));
  K.prism([[0, 0], [L, 0], [L, H(530)], [0, H(530)]], holes, -.42, 0, blu, 0, wht);
  w1.forEach((x, i) => K.glass(U(x), H(797) - .05, 1.3, H(713) - H(797) + .1, -.2, 0, (i * .37 + .1) % 1, 2)); w2.forEach((x, i) => K.glass(U(x), H(655) - .05, 1.15, H(620) - H(655) + .1, -.2, 0, (i * .53 + .2) % 1, 1));
  const s = (x0, x1, y0, y1, d, c = wht, k = 0) => K.box(U(x0), U(x1), 0, d, H(y0), H(y1), c, k);
  // přízemí: bílé pásy bosáže mezi modrými poli, kamenný sokl
  const cut = [...sym([180, 472, 553]).map(x => [x - 20, x + 20, 950, 868]), ...sym([346]).map(x => [x - 80, x + 80, 968, 800])].sort((a, b) => a[0] - b[0]);
  for (let r = 0; r < 6; r++) { const y0 = 943 - r * 19.5, y1 = y0 - 17.5; let x = 150; const g = cut.filter(c => c[2] > y1 && c[3] < y0); for (const c of [...g, [1126, 1126]]) { if (c[0] - x > 6) s(x, c[0], y0, y1, .05); x = c[1]; } }
  for (const [a, b] of [[141, 266], [426, 850], [1010, 1135]]) s(a, b, 968, 946, .12, sto, 1);
  for (const x of sym([180, 472, 553])) { for (const q of [-1, 1]) s(x + q * 21.5 - 3.5, x + q * 21.5 + 3.5, 952, 872, .09, dk); s(x - 25, x + 25, 872, 862, .1, dk); s(x - 6, x + 6, 874, 850, .15, dk); }
  // kamenné portály s vázami
  for (const x of sym([346])) { const o = arch(U(x), 0, 2.75, H(890), 1.32), q = [[U(x - 78), 0], [U(x + 78), 0], [U(x + 78), H(822)], [U(x - 78), H(822)]]; K.prism(q, [o], -.3, .16, sto, 1); for (const e of [-1, 1]) { K.box(U(x + e * 65) - .3, U(x + e * 65) + .3, .16, .42, 0, H(845), sto, 1); K.box(U(x + e * 65) - .42, U(x + e * 65) + .42, .1, .55, H(845), H(828), sto, 1); K.lathe(U(x + e * 65), .3, H(828), [[.2, 0], [.42, .3], [.36, .55], [.18, .7], [0, .9]], 8, sto, 1); } s(x - 74, x + 74, 830, 820, .5, sto, 1); }
  // patra: bílá pole mezi pilastry, římsy, šambrány a nadokenní římsy
  s(141, 1135, 822, 812, .2, blu); s(141, 1135, 680, 670, .1, blu);
  for (const [a, b] of [[160, 400], [452, 824], [876, 1116]]) { const ho = [...w1.filter(x => x > a && x < b).map(x => rect(U(x), H(797), 1.2, H(713) - H(797)))]; K.prism([[U(a), H(808)], [U(b), H(808)], [U(b), H(684)], [U(a), H(684)]], ho, 0, .05, wht); const hu = w2.filter(x => x > a && x < b).map(x => rect(U(x), H(655), 1.05, H(620) - H(655))); K.prism([[U(a + 14), H(664)], [U(b - 14), H(664)], [U(b - 14), H(606)], [U(a + 14), H(606)]], hu, 0, .05, wht); }
  for (const x of w1) { for (const e of [-1, 1]) K.box(U(x) + e * .7 - .1, U(x) + e * .7 + .1, 0, .12, H(799), H(711), sto, 1); K.box(U(x) - .8, U(x) + .8, 0, .12, H(713), H(706), sto, 1); K.box(U(x) - .9, U(x) + .9, 0, .2, H(803), H(797), sto, 1); K.box(U(x) - .75, U(x) + .75, 0, .1, H(704), H(692), blu); K.box(U(x) - .95, U(x) + .95, 0, .3, H(691), H(685), blu); K.box(U(x) - .85, U(x) + .85, .05, .1, H(818), H(806), dk); }
  for (const x of w2) { for (const e of [-1, 1]) K.box(U(x) + e * .62 - .08, U(x) + e * .62 + .08, 0, .11, H(658), H(617), blu); K.box(U(x) - .7, U(x) + .7, 0, .12, H(620), H(614), blu); K.prism([[U(x) - .5, H(614)], [U(x) + .5, H(614)], [U(x) + .3, H(607)], [U(x), H(602)], [U(x) - .3, H(607)]], [], 0, .12, dk); K.box(U(x) - .75, U(x) + .75, 0, .14, H(662), H(656), blu); }
  for (const x of [150, 412, 440, 838, 866, 1126]) K.box(U(x) - .32, U(x) + .32, 0, .13, H(812), H(592), blu);
  s(141, 1135, 596, 590, .16, blu); for (const x of [165, 312, 444, 830, 975, 1118]) for (const e of [-5, 5]) s(x + e - 3, x + e + 3, 583, 567, .1); for (const [a, b] of sym([]).concat([[180, 262], [328, 428], [850, 968], [1042, 1105]])) s(a, b, 583, 567, .06);
  s(545, 731, 585, 563, .06, wht); for (let i = 0; i < 9; i++) K.lathe(U(552 + i * 21.5), .08, H(574), [[0, -.02], [.22, 0], [.1, .05], [0, .06]].map(q => [q[0], q[1]]), 7, blu, 0);
  // znaky a reliéfy: červená pole a erby v bílých kartuších
  for (const x of sym([486])) { const o = [[-17, 652], [17, 652], [18, 625], [9, 618], [0, 612], [-9, 618], [-18, 625]].map(([a, y]) => [U(x + a), H(y)]); K.prism(o.map(([a, h]) => [U(x) + (a - U(x)) * 1.28, H(634) + (h - H(634)) * 1.25]), [], 0, .1, blu); K.prism(o, [], .1, .13, red); K.prism([[-9, 648], [8, 648], [11, 636], [5, 626], [-2, 623], [-7, 630]].map(([a, y]) => [U(x + a), H(y)]), [], .13, .19, mix(red, wht, .55), 1); }
  for (const x of sym([562])) { K.prism(arch(U(x), H(680), 1.7, .9, 1, 10), [], 0, .12, wht); const sh = r => [[-1, 1], [1, 1], [1, -.1], [.55, -.85], [0, -1.15], [-.55, -.85], [-1, -.1]].map(([a, b]) => [U(x) + a * r, H(660) + b * r]); K.prism(sh(.62), [], .12, .2, blu); K.prism(sh(.42), [], .2, .24, x < 638 ? red : gold, 1); K.prism(sh(.2), [], .24, .28, x < 638 ? wht : hex(0x2a2622), 1); K.prism([[-.5, 636], [.5, 636], [.62, 622], [.25, 627], [0, 618], [-.25, 627], [-.62, 622]].map(([a, y]) => [U(x) + a, H(y)]), [], .12, .24, blu); }
  K.prism([[600, 706], [676, 706], [672, 668], [664, 612], [656, 594], [638, 588], [620, 594], [612, 612], [604, 668]].map(([x, y]) => [U(x), H(y)]), [], 0, .16, blu); K.prism([[622, 652], [654, 652], [656, 618], [638, 610], [620, 618]].map(([x, y]) => [U(x), H(y)]), [], .16, .2, red); K.prism([[-7, 648], [6, 648], [9, 634], [4, 622], [-4, 622], [-3, 632], [-9, 636]].map(([a, y]) => [U(638 + a), H(y)]), [], .2, .26, wht, 1); K.box(U(616), U(660), .16, .24, H(706), H(674), gold, 1); K.prism([[-10, 678], [10, 678], [10, 692], [0, 703], [-10, 692]].map(([a, y]) => [U(638 + a), H(y)]), [], .24, .3, red, 1); K.box(U(618), U(658), .16, .22, H(606), H(592), gold, 1);
  K.box(U(614), U(657), .05, .14, H(916), H(882), hex(0x2b211b), 5);
  // taškový pás, atika s poli, římsa
  K.quad(K.w(-.75, .95, H(536)), K.w(L + .75, .95, H(536)), K.w(L, 0, H(522)), K.w(0, 0, H(522)), K.n(0, .4, .9), tile, 2); K.box(-.7, L + .7, 0, .85, H(545), H(537), blu); K.box(-.4, L + .4, 0, .4, H(553), H(545), blu);
  K.prism([[0, H(530)], [L, H(530)], [L, H(484)], [0, H(484)]], [], -.45, 0, wht, 0, null, true); K.box(-.08, L + .08, -.5, .1, H(484), H(478), blu); K.box(0, L, 0, .08, H(526), H(518), blu);
  for (const [a, b] of [[195, 246], [262, 300], [316, 376], [398, 440], [474, 512], [538, 590], [612, 664], [686, 738], [764, 806], [838, 878], [900, 962], [984, 1020], [1036, 1088]]) K.box(U(a), U(b), 0, .07, H(513), H(490), dk);
  for (const x of [165, 252, 308, 386, 457, 525, 601, 675, 751, 820, 889, 973, 1028, 1111]) K.box(U(x) - .16, U(x) + .16, 0, .1, H(518), H(484), blu);
  // boky a střecha přední části
  const dep = -4.4, cap = mix(wht, blu, .4); for (const u of [0, L]) K.quad(K.w(u, 0, 0), K.w(u, dep, 0), K.w(u, dep, H(484)), K.w(u, 0, H(484)), K.n(u ? 1 : -1, 0, 0), cap); K.quad(K.w(0, -.4, H(500)), K.w(L, -.4, H(500)), K.w(L, dep, H(490)), K.w(0, dep, H(490)), K.n(0, 0, 1), tile, 2);
  // podloubí za oblouky
  arcade(K, 0, L, 3.9, 4.35, 3, [wht, sto], (u, i) => K.glass(u, .05, 1.8, 2.7, -3.86, 2, i * .3));
  // štít se třemi nikami, volutami a trojúhelníkovým frontonem
  const T0 = H(480), g = []; for (const [x, y] of [[440, 480], [441, 462], [452, 449], [470, 452], [490, 436], [504, 412], [512, 380], [514, 345]]) g.push([U(x), H(y)]); const gg = [...g, ...g.map(([u, h]) => [L - u, h]).reverse()];
  const nic = sym([565]).map(x => arch(U(x), H(476), 1.35, H(408) - H(476), .66)), mid = arch(U(638), H(476), 1.35, H(410) - H(476), .62);
  K.prism(gg, [...nic, mid], -.9, 0, blu, 0, wht, true); for (const x of sym([565])) { K.box(U(x) - .8, U(x) + .8, -.6, -.35, T0, H(384), hex(0xd8b566)); K.lathe(U(x), -.33, H(470), [[0, 0], [.34, .05], [.3, 1.2], [.36, 1.7], [.14, 2], [.19, 2.2], [0, 2.45]], 7, hex(0xdcc48a), 0); } K.glass(U(638), H(476) - .05, 1.45, H(388) - H(476), -.3, 3, .3, 3); K.box(U(638) - .8, U(638) + .8, -.7, -.45, T0, H(385), hex(0x222222));
  for (const x of [523, 601, 675, 753]) { K.box(U(x) - .28, U(x) + .28, 0, .16, T0, H(374), wht); K.box(U(x) - .36, U(x) + .36, 0, .24, H(374), H(360), dk); } for (const x of [565, 638, 711]) { K.prism(arch(U(x), H(400), 1.8, .35, .75), [arch(U(x), H(400), 1.35, .3, .66)], 0, .1, dk); }
  for (const e of [-1, 1]) K.lathe(C + e * W(182), -.45, H(463), [[0, -.55], [.42, -.4], [.55, 0], [.42, .4], [0, .55]], 10, wht, 0);
  s(508, 768, 360, 350, .28, wht); s(503, 773, 345, 338, .5, blu); K.prism([[U(500), H(338)], [U(776), H(338)], [U(638), H(284)]], [[[U(545), H(334)], [U(731), H(334)], [U(638), H(296)]]], -.9, .35, blu, 0, null, true); K.box(U(545), U(731), -.5, .05, H(338), H(297), wht);
  for (const x of sym([536])) K.lathe(U(x), -.3, H(326), [[.3, 0], [.3, .3], [.16, .45], [.42, .9], [.36, 1.15], [.16, 1.25], [.22, 1.4], [0, 1.6]], 8, sta, 1);
  // sochy na atice
  for (const [i, x] of [318, 400, 886, 964].entries()) statue(K, U(x), -.2, H(478), 2.35, sta, i);
  // hodinová věž a dvě krajní věže s měděnými báněmi
  const tw = (x, w, y0, y1, d, dome) => { const u = U(x), a = w / 2, h0 = H(y0), h1 = H(y1), c = d - a; K.box(u - a, u + a, d - w, d, h0, h1, blu); for (const [o, k] of [[0, 1], [1, 0], [-1, 0]]) for (const e of [-1, 1]) if (k) K.box(u + e * (a - .2) - .22, u + e * (a - .2) + .22, d, d + .09, h0, h1, wht); K.box(u - a - .12, u + a + .12, d - w - .12, d + .12, h1 - .45, h1 - .28, wht); K.box(u - a - .4, u + a + .4, d - w - .4, d + .4, h1 - .18, h1 + .02, grn, 3); K.lathe(u, c, h1, dome.map(q => [q[0] * a, q[1] * a]), 8, grn, 3, Math.PI / 8, true); return [u, c, h1, a]; };
  const D1 = [[1.42, 0], [1.1, .3], [1.12, .42], [1.38, .62], [1.42, .92], [1.22, 1.22], [.8, 1.42], [.5, 1.52], [.5, 1.72], [.66, 1.8], [.4, 2], [.36, 2.25], [.5, 2.4], [.46, 2.62], [.2, 2.85], [.07, 3.1], [.05, 3.9], [0, 3.95]];
  for (const x of [252, 1038]) { const w = 3.15, y0 = 482, [u, c, h, a] = tw(x, w, y0, 377, -.1, D1), hh = arch(u, H(476), 1.05, H(425) - H(476), .5); K.prism(arch(u, H(480), 1.45, H(425) - H(480), .72), [hh], -.1, 0, wht); K.glass(u, H(476), 1.1, H(408) - H(476), -.08, 3, .5, 3); K.ball(u, c, h + 3.3 * a, .3, gold, 4); K.box(u, u + .6, c - .02, c + .02, h + 3.75 * a, h + 3.95 * a, gold, 4);
    for (const e of [-1, 1]) { const q = K.f; K.box(u + e * (w / 2 + .02) - .03, u + e * (w / 2 + .02) + .03, c - .6, c + .6, H(476), H(404), hex(0x252a30)); K.f = q; } }
  { const w = 3.55, D2 = [[1.4, 0], [1.15, .25], [1.2, .45], [1.42, .6], [1.46, .8], [1.3, 1.05], [.95, 1.25], [.72, 1.35], [.72, 1.5]], [u, c, h, a] = tw(638, w, 330, 192, -.55, D2);
    for (let i = 0; i < 8; i++) { const q = Math.PI / 8 + i * Math.PI / 4; K.box(u + Math.cos(q) * a * .6 - .1, u + Math.cos(q) * a * .6 + .1, c + Math.sin(q) * a * .6 - .1, c + Math.sin(q) * a * .6 + .1, h + 1.5 * a, h + 2.35 * a, grn, 3); } K.lathe(u, c, h, [[.3, 1.5], [.3, 2.35]].map(q => [q[0] * a, q[1] * a]), 8, hex(0x20281f), 3);
    K.lathe(u, c, h, [[.92, 2.3], [.8, 2.42], [.84, 2.62], [.62, 2.9], [.3, 3.02], [.36, 3.15], [.16, 3.4], [.06, 3.6], [.05, 4.5], [0, 4.52]].map(q => [q[0] * a, q[1] * a]), 8, grn, 3, Math.PI / 8, true); K.ball(u, c, h + 3.72 * a, .34, gold, 4); K.ball(u, c, h + 4.55 * a, .3, gold, 4, 1.5);
    K.lathe(u, 0, H(231), [[0, 0]], 3, gold, 4); K.clock = {u, d: -.55 + .1, h: H(231), r: 1.05}; }
  // vlajky na žerdích
  for (const [x, c] of [[432, [[0, .5, 0xd7141a], [.5, 1, 0xffffff]]], [838, [[0, 1, 0x1f3f94]]]]) { const u = U(x), h = H(660); K.box(u - .04, u + .04, .1, .9, H(655) - .04, H(655) + .04, wht, 8); K.box(u - .03, u + .03, .85, .91, H(745), H(628), wht, 8); for (const [a, b, q] of c) for (let i = 0; i < 6; i++) { const f = t => .88 + Math.sin(t * 5) * .12, a0 = u + (a * .9 + .04), a1 = u + (b * .9 + .04), y0 = h - i * .45, y1 = y0 - .45; K.quad(K.w(a0, f(i / 6), y0), K.w(a1, f(i / 6 + .3), y0 - .15), K.w(a1, f((i + 1) / 6 + .3), y1 - .15), K.w(a0, f((i + 1) / 6), y1), K.n(0, 1, 0), hex(q), 8); K.quad(K.w(a0, f(i / 6) - .01, y0), K.w(a1, f(i / 6 + .3) - .01, y0 - .15), K.w(a1, f((i + 1) / 6 + .3) - .01, y1 - .15), K.w(a0, f((i + 1) / 6) - .01, y1), K.n(0, -1, 0), hex(q), 8); } }
}
// vnitřek podloubí: zadní stěna, klenba, dlažba, lucerny
export function arcade(K, u0, u1, dep, hc, bays, [wall, floor], back) {
  const L = u1 - u0, d0 = -.4, w = L / bays; K.quad(K.w(u0, -dep, 0), K.w(u1, -dep, 0), K.w(u1, -dep, hc), K.w(u0, -dep, hc), K.n(0, 1, 0), mix(wall, [0, 0, 0], .12), 6); K.quad(K.w(u0, .02, .2), K.w(u1, .02, .2), K.w(u1, -dep, .2), K.w(u0, -dep, .2), K.n(0, 0, 1), mix(floor, [0, 0, 0], .35), 1);
  // valená klenba ve směru chodby s pasy mezi domy
  const N = 6, y = t => { const r = t > .5 ? .25 : .9; return hc - r + Math.sin(Math.acos(1 - 2 * t)) * r; };   // u zadní stěny je plochá, aby nezakryla štíty podniků
   for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, A = d0 - a * (dep + d0), B = d0 - b * (dep + d0), m = (a + b) / 2, q = 1 - 2 * m; K.quad(K.w(u0, A, y(a)), K.w(u1, A, y(a)), K.w(u1, B, y(b)), K.w(u0, B, y(b)), K.n(0, -q, -Math.sqrt(1 - q * q) - .2), mix(wall, [0, 0, 0], .2), 6); }
  for (let i = 0; i < bays; i++) { const u = u0 + (i + .5) * w; back?.(u, i, w); if (i % 2 == 0) { K.box(u - .012, u + .012, -dep / 2 - .012, -dep / 2 + .012, hc - .6, hc - .05, [.05, .05, .05], 8); K.lathe(u, -dep / 2, hc - 1, [[.1, 0], [.17, .3], [.05, .42], [0, .45]], 6, [1, .85, .6], 7); const q = K.w(u, -dep / 2, 0); (K.lan ??= []).push([q[0], -q[2]]); } }
}
export function statue(K, u, d, h, s, c, i = 0) {
  const q = r => r.map(([a, b]) => [a * s, b * s]); K.box(u - .17 * s, u + .17 * s, d - .17 * s, d + .17 * s, h, h + .1 * s, c, 1); K.lathe(u, d, h + .1 * s, q([[.14, 0], [.15, .1], [.11, .3], [.13, .42], [.1, .5], [.145, .62], [.13, .7], [.05, .74], [.045, .77]]), 8, c, 1, i);
  K.ball(u, d, h + .92 * s, .065 * s, c, 1, 1.2); const e = i % 2 ? 1 : -1; for (const [a, b, y0, y1, dd] of [[.12, .22, .62, .82, .05], [-.12, -.2, .5, .74, .08]]) K.quad(K.w(u + e * a * s, d, h + y1 * s), K.w(u + e * b * s, d + dd * s, h + y0 * s), K.w(u + e * b * s, d + dd * s, h + (y0 - .09) * s), K.w(u + e * a * s, d, h + (y1 - .13) * s), K.n(0, 1, .2), c, 1); K.box(u + e * .2 * s - .02 * s, u + e * .2 * s + .02 * s, d + .03 * s, d + .07 * s, h + .12 * s, h + 1.02 * s, c, 1);
}

// ---------- domy: průčelí podle zadání (viz HOUSES), podloubí jako skutečný prostor
// obrys pravé poloviny štítu: podíl poloviny šířky a výšky
const GAB = {tri: [[1, 0], [1, .06], [0, 1]], vol: [[1, 0], [1, .07], [.93, .16], [.78, .2], [.68, .3], [.63, .46], [.56, .53], [.56, .6], [.45, .64], [.38, .74], [.26, .9], [.12, .98], [0, 1]], ped: [[1, 0], [1, .07], [.86, .1], [.72, .2], [.66, .36], [.64, .62], [.72, .62], [.72, .67], [0, 1]], seg: [[1, 0], [1, .1], [.9, .16], [.74, .5], [.52, .78], [.28, .95], [0, 1]], att: [[1, 0], [1, 1], [0, 1]], wav: [[1, 0], [1, .55], [.94, .9], [.88, 1], [.8, .8], [.72, .55], [.64, .8], [.56, 1], [.48, .8], [.4, .55], [.32, .8], [.24, 1], [.16, .8], [.08, .55], [0, .5]], step: [[1, 0], [1, .3], [.66, .3], [.66, .65], [.33, .65], [.33, 1], [0, 1]]};
// písmena z rovných tahů, jednotková výška
const SEG = {J: [[1, .25, 1, 1], [0, 0, .8, 0], [.8, 0, 1, .25], [0, 0, 0, .25]], Í: [[.5, 0, .5, 1], [.45, 1.12, .75, 1.35]], Á: [[0, 0, .5, 1], [.5, 1, 1, 0], [.25, .4, .75, .4], [.45, 1.12, .75, 1.35]], Ů: [[0, .1, 0, 1], [1, .1, 1, 1], [.1, 0, .9, 0], [.32, 1.15, .68, 1.15], [.32, 1.4, .68, 1.4], [.32, 1.15, .32, 1.4], [.68, 1.15, .68, 1.4]], K: [[0, 0, 0, 1], [0, .4, 1, 1], [.3, .55, 1, 0]], S: [[0, 0, 1, 0], [1, 0, 1, .5], [0, .5, 1, .5], [0, .5, 0, 1], [0, 1, 1, 1]], P: [[0, 0, 0, 1], [0, 1, 1, 1], [1, .5, 1, 1], [0, .5, 1, .5]], U: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0, 1, 0]], M: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 1, .5, .4], [.5, .4, 1, 1]], C: [[0, 0, 0, 1], [0, 0, 1, 0], [0, 1, 1, 1]], I: [[.5, 0, .5, 1]], H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, .5, 1, .5]], O: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0, 1, 0], [0, 1, 1, 1]], T: [[.5, 0, .5, 1], [0, 1, 1, 1]], E: [[0, 0, 0, 1], [0, 0, 1, 0], [0, .5, .8, .5], [0, 1, 1, 1]], L: [[0, 0, 0, 1], [0, 0, 1, 0]], Z: [[0, 0, 1, 0], [0, 0, 1, 1], [0, 1, 1, 1]], V: [[0, 1, .5, 0], [.5, 0, 1, 1]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], G: [[0, 0, 0, 1], [0, 0, 1, 0], [0, 1, 1, 1], [1, 0, 1, .5], [.6, .5, 1, .5]], R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, .5, 1, 1], [0, .5, 1, .5], [.4, .5, 1, 0]], A: [[0, 0, .5, 1], [.5, 1, 1, 0], [.25, .4, .75, .4]], D: [[0, 0, 0, 1], [0, 0, .7, 0], [0, 1, .7, 1], [.7, 0, 1, .5], [1, .5, .7, 1]]};
export function text(K, u, h, s, str, d, col, k) {
  const w = s * .62, p = s * .92, e = s * .08; let x = u - (str.length * p - (p - w)) / 2; for (const ch of str) { for (const [a, b, c, f] of SEG[ch] ?? []) { const A = [x + a * w, h + b * s], B = [x + c * w, h + f * s], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / l * e, (B[0] - A[0]) / l * e]; K.prism([[A[0] + n[0], A[1] + n[1]], [B[0] + n[0], B[1] + n[1]], [B[0] - n[0], B[1] - n[1]], [A[0] - n[0], A[1] - n[1]]], [], d, d + .05, col, k); } x += p; }
}
const EXTRA = {
  // Hotel Zvon: bílé štukové rámy, sgrafitový pás s postavami, nápis, balkon a orli
  zvon(K, L, H, q, {g, fh, c, t, win, R}) {
    const wt = hex(0xf0efea), gr = hex(0x5d6063), y0 = r => g + .25 + r * fh, m = L * .509, W = L * .3;
    for (const [u, y, w, h, r] of win) if (Math.abs(u - m) > W / 2 && r < 2) { const a = 1.35; K.prism(rect(u, y - .1, a * 2, h + .55), [r ? arch(u, y, w, h - w / 2, w / 2, 8) : rect(u, y, w, h)], 0, .08, wt); for (const e of [-1, 1]) { if (r) K.box(u + e * 1.05 - .16, u + e * 1.05 + .16, .08, .1, y + .15, y + h * .62, gr); else for (let i = 0; i < 5; i++) K.ball(u + e * (a + .05), .08, y + h + .3 - i * .22, .17 - i * .015, wt, 0, .8, 6); } if (r) { K.box(u - a, u + a, 0, .1, y - .85, y - .2, wt); K.box(u - a + .25, u + a - .25, .1, .12, y - .7, y - .35, gr); K.box(u - a - .2, u + a + .2, 0, .4, y - 1.05, y - .85, hex(0x4a4644), M.SHEET); } }
    // střední pole: sgrafito mezi 1. a 2. patrem a kolem oblých oken
    const [, wy, , wh] = win.find(w => w[4] == 1 && Math.abs(w[0] - m) < .4), top = wy + wh + .5; K.prism(rect(m, wy - .1, W, top - wy + .1), win.filter(w => w[4] == 1 && Math.abs(w[0] - m) < W / 2).map(([u, y, w, h]) => rect(u, y, w, h)), 0, .05, gr); for (const [u, y, w, h, r] of win) if (r == 1 && Math.abs(u - m) < W / 2) { K.prism(rect(u, y - .1, w + .32, h + .3), [rect(u, y, w, h)], .05, .1, wt); K.prism(arch(u, y + h + .12, w + .5, 0, .34, 8), [], .05, .1, wt); }
    const b0 = wy - 1.35, b1 = wy - .15; K.box(m - W / 2, m + W / 2, 0, .06, b0, b1, wt); K.box(m - W / 2 + .1, m + W / 2 - .1, .06, .08, b0 + .1, b1 - .1, gr); for (let i = 0; i < 9; i++) { const u = m - W / 2 + .45 + i * (W - .9) / 8 + (R(i + 5) - .5) * .25, s = .55 + R(i) * .3; if (i == 3) continue; K.prism([[u - .17, b0 + .12], [u + .17, b0 + .12], [u + .12, b0 + s], [u - .12, b0 + s]], [], .08, .11, wt); K.ball(u, .09, b0 + s + .1, .1, wt, 0, 1, 6); }
    const sy = y0(2) - .2; K.box(m - W / 2, m + W / 2, 0, .1, sy - .35, sy + .37, wt); K.box(m - W / 2 + .3, m + W / 2 - .3, .1, .12, sy - .28, sy + .3, gr); text(K, m, sy - .19, .4, 'HOTEL ZVON', .12, hex(0xf0c040), M.GOLD);
    // půlkruhová pole nad okny posledního patra
    for (const [u, y, w, h, r] of win) if (r == 2) { K.prism(arch(u, y + h + .22, 1.05, 0, .42, 8), [], 0, .07, gr); K.prism(arch(u, y + h + .18, 1.2, 0, .52, 8), [arch(u, y + h + .22, 1, 0, .4, 8)], 0, .1, wt); for (const e of [-.22, 0, .22]) K.ball(u + e, .08, y + h + .35, .1, wt, 0, 1, 6); }
    const B = g + .3; K.box(m - W * .72, m + W * .72, 0, .95, g - .1, g + .16, t); K.box(m - W * .72, m + W * .72, .83, .97, B + .8, B + .95, t); for (let i = 0; i <= 3; i++) { const u = m - W * .7 + i * W * 1.4 / 3; K.box(u - .14, u + .14, .8, .98, g + .16, B + .85, t); if (i < 3) for (let j = 1; j < 7; j++) K.ball(u + j * W * .0667, .9, g + .55, .13, wt, 0, 1.6, 5); } for (const e of [-1, 1]) { const u = m + e * W * .68; K.box(u - .25, u + .25, 0, .6, g - 1.9, g - 1.5, t); K.ball(u, .35, g - 1, .28, wt, 0, 1.6, 7); K.ball(u, .42, g - .45, .15, wt, 0, 1, 6); for (const f of [-1, 1]) K.ball(u + f * .28, .25, g - .85, .16, wt, 0, 2.4, 5); }
    // štít se sgrafitem
    for (const e of [-1, 1]) { const x = v => L / 2 + e * v; K.prism([[x(.75), H + .5], [x(1.75), H + .5], [x(1.55), H + 1.5], [x(1.3), H + 2.4], [x(.75), H + 2.4]], [], 0, .03, gr); for (let i = 0; i < 5; i++) K.ball(x(1.1 + (i % 2) * .3), .04, H + .75 + i * .36, .13, wt, 0, 1, 6); K.prism([[x(.12), H + 3.6], [x(.75), H + 3.6], [x(.5), H + 4.4], [x(.12), H + 4.9]], [], 0, .03, gr); } K.box(L / 2 - 1.5, L / 2 + 1.5, 0, .22, H + 2.55, H + 2.72, wt); K.box(L / 2 - .7, L / 2 + .7, 0, .1, H + 2.8, H + 3.35, gr);
    for (const u of [.5, L - .5]) { K.box(u - .5, u + .5, -.7, .1, H, H + 2.1, c); K.box(u - .6, u + .6, -.8, .2, H + 2.1, H + 2.3, t); K.lathe(u, -.3, H + 2.3, [[.5, 0], [.3, .3], [.1, .6], [0, 1.1]], 8, hex(0x4a4f4d), M.SHEET); }
  },
  grand(K, L, H, q, {g, fh}) { text(K, L / 2, g + .25 + fh + .1, L > 12 ? .36 : .32, 'GRAND HOTEL ZVON', .1, hex(0x7a6a58), 0); },
  // nárožní dům: kulatý arkýř s věžičkou, sochy mezi okny, balustrády, strmá břidlicová střecha
  corner(K, L, H, q, {g, fh, c, t, R}) {
    const F0 = K.f, u = L - .75, d = -.35, r = 1.35, y = i => g + .25 + i * fh, br = hex(0x9a7458), sl = hex(0x4b5552);
    K.lathe(u, d, 0, [[.35, g - 1.7], [.6, g - 1.4], [.75, g - 1], [1.15, g - .5], [r + .12, g - .1], [r + .18, g + .1], [r, g + .2], [r, H + .9]], 18, c, 0); for (let i = 1; i <= 4; i++) K.lathe(u, d, y(i) - .2, [[r, 0], [r + .2, .08], [r + .2, .24], [r, .3]], 18, t, 0); K.lathe(u, d, H + .7, [[r, 0], [r + .3, .12], [r + .3, .3], [r + .1, .36], [r + .05, .5], [.85, 1.1], [.62, 1.45], [.6, 1.6]], 16, br, M.STONE);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; K.lathe(u + Math.cos(a) * .48, d + Math.sin(a) * .48, H + 2.3, [[.08, 0], [.08, 1.2]], 5, br, M.STONE); } K.lathe(u, d, H + 3.5, [[.62, 0], [.7, .1], [.66, .35], [.35, .85], [.12, 1.1], [.16, 1.25], [.04, 1.5], [.02, 3], [0, 3.05]], 12, br, M.STONE);
    const w0 = K.w(u, d, 0), fx = w0[0], fy = -w0[2], z = F0.z; for (let i = 0; i < 4; i++) for (const a of [-1.05, -.35, .35, 1.05, 1.75]) { const A = Math.PI / 2 - a, n = [F0.ux * Math.cos(A) + F0.nx * Math.sin(A), F0.uy * Math.cos(A) + F0.ny * Math.sin(A)], X = fx + n[0] * (r - .02), Y = fy + n[1] * (r - .02); K.frame(X, Y, X - n[1], Y + n[0], z); const h0 = y(i) + .85, h = 1.9; K.prism(rect(0, h0 - .1, .82, h + .2), [i == 3 ? arch(0, h0, .58, h - .29, .29, 6) : rect(0, h0, .58, h)], -.1, .1, t); K.glass(0, h0, .62, h, .035, 0, R(i * 7 + a * 9 + 50), 1); }
    K.f = F0; const m = L * .44, st = hex(0xb39a78); for (const i of [0, 1]) { const Y = y(i) + (i ? .5 : .75); K.box(m - .42, m + .42, 0, .5, Y - .25, Y, t); K.prism(arch(m, Y, .95, 1.6, .47, 8), [], 0, .06, mix(c, [0, 0, 0], .45)); statue(K, m, .28, Y, 1.85, st, i); K.box(m - .5, m + .5, 0, .55, Y + 2.15, Y + 2.3, t); }
    for (const v of [.24, .64]) { const a = 1.25; K.box(v * L - a, v * L + a, 0, .5, y(0) + .1, y(0) + .24, t); K.box(v * L - a, v * L + a, .38, .5, y(0) + .8, y(0) + .92, t); for (let x = -a + .1; x < a; x += .27) K.lathe(v * L + x, .44, y(0) + .24, [[.05, 0], [.09, .15], [.04, .36], [.07, .56]], 5, t, 0); }
    // strmá střecha s mříží na hřebeni
    const T0 = H + 5, P = (a, b, h) => K.w(m + a, -4 + b, h), a = 2.4, f = .75; for (const [x, w, n] of [[[-a, a], [-f, f], [0, 1]], [[a, -a], [f, -f], [0, -1]]]) K.quad(P(x[0], a * n[1], T0 - .8), P(x[1], a * n[1], T0 - .8), P(w[1], f * n[1], T0 + 4.6), P(w[0], f * n[1], T0 + 4.6), K.n(0, n[1] * .95, .3), sl, M.SHEET); for (const e of [-1, 1]) K.quad(P(e * a, -a, T0 - .8), P(e * a, a, T0 - .8), P(e * f, f, T0 + 4.6), P(e * f, -f, T0 + 4.6), K.n(e * .95, 0, .3), sl, M.SHEET);
    K.box(m - a, m + a, -4 - a, -4 + a, H, T0 - .7, mix(c, [.6, .58, .54], .5)); K.box(m - f - .1, m + f + .1, -4 - f, -4 + f, T0 + 4.5, T0 + 4.7, sl, M.SHEET); for (const e of [-1, 1]) K.lathe(m + e * f, -3.4, T0 + 4.7, [[.05, 0], [.05, 1.3], [.12, 1.4], [0, 2.1]], 5, sl, M.SHEET); for (const h of [.5, 1.1]) K.box(m - f, m + f, -3.43, -3.37, T0 + 4.7 + h, T0 + 4.76 + h, sl, M.SHEET);
    for (const v of [.03, .85]) K.lathe(v * L + .15, -.2, H, [[.3, 0], [.3, .5], [.15, .7], [.28, 1.1], [.1, 1.5], [0, 2]], 8, br, M.STONE);
  }
};
// horní hrana výloh v podloubí; štít podniku sedí nad ní a musí se vejít pod klenbu
const hcOf = (q, H) => { const g = q.g0 ?? Math.min(5.1, H * .34); return Math.min(g - .35, Math.min(g - .75, 4) + .35); };
export const shopTop = (q, H) => Math.min(2.8, hcOf(q, H) - .8);
// rozdělí podniky z mapy do polí podloubí; volné sousední pole připadne podniku, který je u něj
export function stalls(L, ar, S) {
  const w = L / ar, own = Array.from({length: ar}, () => 0); S.sort((a, b) => a.t - b.t);
  S.forEach((s, j) => { let i = Math.max(0, Math.min(ar - 1, Math.floor(s.t / w))); if (own[i]) { const f = [i - 1, i + 1].filter(k => k >= 0 && k < ar && !own[k] && !S.some(o => o != s && Math.floor(o.t / w) == k)); if (f.length) i = f.sort((a, b) => Math.abs((a + .5) * w - s.t) - Math.abs((b + .5) * w - s.t))[0]; } own[i]++; s.b = [i]; });
  for (const s of S) for (const k of [s.b[0] + 1, s.b[0] - 1]) if (s.b.length < 2 && ar > 2 && own[s.b[0]] == 1 && k >= 0 && k < ar && !own[k]) { own[k] = 1; s.b.push(k); }
  for (const s of S) { const T = S.filter(o => o.b[0] == s.b[0]), n = T.length, j = T.indexOf(s); s.u = (s.b[0] + (j + .5) / n) * w; s.w = w / n; s.p = n > 1 && j ? s.b[0] + 1 : s.b[0]; }
}
export function house(K, L, H, q, sd, shops) {
  const c = hex(q.c), t = hex(q.t ?? 0xeae5d8), so = hex(q.s ?? 0xa8a092), n = q.n, ar = q.ar, F = q.F, g = q.g0 ?? Math.min(5.1, H * .34), top = H - .75, fh = (top - g - .25) / F, cw = (L - (q.m ?? .5) * 2) / n, ux = i => q.us ? q.us[i] * L : (q.m ?? .5) + (i + .5) * cw, ho = [], R = k => { const x = Math.sin(sd * 12.9 + k * 78.2) * 43758.5; return x - Math.floor(x); };
  // oblouky podloubí
  const aw = L / ar, ow = Math.min(aw - 1.15, 4.4), oh = Math.min(g - .75, 4), rise = Math.min(ow / 2, oh * .5) * (q.low ? .6 : 1); for (let i = 0; i < ar; i++) ho.push(arch((i + .5) * aw, 0, ow, oh - rise, rise, 14));
  // okna: šířka a výška podle patra, poslední patro bývá nižší
  const win = []; for (let r = 0; r < F; r++) { const last = r == F - 1 && F > 1 && !q.even, wh = Math.min(fh - .95, last ? 1.55 : 2.05), ww = Math.min(q.us ? 9 : cw - .75, q.w ?? 1.12), y = g + .25 + r * fh + (fh - wh) * .46; for (let i = 0; i < n; i++) { if (q.skip?.includes(r * 10 + i)) continue; win.push([ux(i), y, ww, wh, r, i]); ho.push(q.rnd || q.rndT && last ? arch(ux(i), y, ww, wh - ww / 2, ww / 2, 8) : rect(ux(i), y, ww, wh)); } }
  for (const [f, r, w, rn] of q.xw ?? []) { const wh = Math.min(fh - .95, 2.05), y = g + .25 + r * fh + (fh - wh) * .46; win.push([f * L, y, w, wh, r, 9]); ho.push(rn ? arch(f * L, y, w, wh - w / 2, w / 2, 8) : rect(f * L, y, w, wh)); }
  K.prism([[0, 0], [L, 0], [L, H], [0, H]], ho, -.32, 0, c, 0, mix(c, t, .4));
  win.forEach(([u, y, w, h], i) => K.glass(u, y - .04, w + .08, h + .08, -.17, 0, R(i), h > 1.7 ? 2 : 1));
  // obklad pilířů, šambrány oblouků, sokl
  for (let i = 0; i < ar; i++) { const u = (i + .5) * aw, o = arch(u, 0, ow, oh - rise, rise, 14), b = arch(u, 0, ow + .5, oh - rise, rise + .25, 14); K.prism(b, [o], 0, .07, mix(c, t, .75)); if (q.key ?? 1) K.box(u - .17, u + .17, 0, .15, oh - .08, oh + .42, t); }
  for (let i = 0; i <= ar; i++) { const a = Math.max(0, i * aw - (aw - ow) / 2), b = Math.min(L, i * aw + (aw - ow) / 2); K.box(a, b, -.36, .1, 0, .55, so, 1); K.box(a - (i ? .05 : 0), b + (i < ar ? .05 : 0), -.38, .12, oh - rise - .16, oh - rise + .02, t); }
  if (q.rus) { const st = .46; for (let y = .75; y < g - .4; y += st) for (let i = 0; i <= ar; i++) { const a = i * aw - (aw - ow) / 2, b = i * aw + (aw - ow) / 2, dx = y + st / 2 > oh - rise ? Math.min(ow / 2, ow / 2 - Math.sqrt(Math.max(0, 1 - ((y + st - (oh - rise)) / rise) ** 2)) * ow / 2) : 0, x0 = Math.max(.02, a - dx + (i ? .28 : 0)), x1 = Math.min(L - .02, b + dx - (i < ar ? .28 : 0)); if (x1 - x0 > .25) K.box(x0, x1, 0, .05, y, y + st - .05, c); } }
  // římsy mezi patry
  K.box(0, L, 0, .16, g - .12, g + .08, t); K.box(0, L, 0, .09, g - .3, g - .12, mix(c, t, .6)); if (q.band) for (let r = 1; r < F; r++) K.box(0, L, 0, .09, g + .25 + r * fh - .1, g + .25 + r * fh + .06, t);
  // pilastry
  const pl = q.p === 2 ? Array.from({length: n + 1}, (_, i) => Math.max(.28, Math.min(L - .28, (q.m ?? .5) + i * cw))) : q.p === 1 ? [.3, L - .3] : []; for (const u of pl) { K.box(u - .24, u + .24, 0, .1, g + .08, top, t); K.box(u - .31, u + .31, 0, .16, top - .34, top - .1, t); K.box(u - .3, u + .3, 0, .15, g + .08, g + .34, t); }
  if (q.pan) for (let r = 0; r < F; r++) for (let i = 0; i <= n; i++) { const a = Math.max(.35, (q.m ?? .5) + (i - .5) * cw + .8), e = Math.min(L - .35, (q.m ?? .5) + (i + .5) * cw - .8), y = g + .25 + r * fh; if (e - a > .3) { K.box(a, e, 0, .05, y + .15, y + .7, hex(q.pan)); K.box(a, e, 0, .05, y + .85, y + fh - .25, hex(q.pan)); } }
  if (q.sig) { K.prism([[-.5, 1.1], [.5, 1.1], [.62, .5], [.4, -.1], [0, -.45], [-.4, -.1], [-.62, .5]].map(([a, h]) => [L / 2 + a, g + .1 + h - .4]), [], 0, .16, hex(q.sig), 1); }
  // ozdoby oken
  for (const [u, y, w, h, r] of win) {
    const last = r == F - 1 && F > 1, rnd = q.rnd || q.rndT && last, o = q.o ?? 1, a = w / 2, fr = .16; if (!rnd) { for (const e of [-1, 1]) K.box(u + e * (a + fr / 2) - fr / 2, u + e * (a + fr / 2) + fr / 2, 0, .07, y - .02, y + h + fr, t, 0, false); K.box(u - a, u + a, 0, .07, y + h, y + h + fr, t); } else K.prism(arch(u, y, w + .34, h - w / 2, w / 2 + .17, 8), [arch(u, y, w, h - w / 2, w / 2, 8)], 0, .07, t);
    K.box(u - a - .24, u + a + .24, 0, .16, y - .13, y - .02, t); const z = y + h + fr;
    if (o > 0 && !rnd && !(last && o < 3)) { K.box(u - a - .28, u + a + .28, 0, .22, z + .16, z + .28, t); K.box(u - a - .1, u + a + .1, 0, .05, z, z + .16, mix(c, t, .5)); if (o > 1 && fh > 3) { if (q.ot ? q.ot == 'tri' : r % 2 == (sd & 1)) K.prism([[u - a - .3, z + .28], [u + a + .3, z + .28], [u, z + .68]], [], 0, .18, t); else K.prism(arch(u, z + .28, w + .5, 0, .34, 8).slice(0), [], 0, .18, t); } }
    if (o > 1) { K.box(u - a, u + a, 0, .05, y - .62, y - .22, mix(c, t, .55)); for (const e of [-1, 1]) K.box(u + e * a - .09, u + e * a + .09, 0, .12, y - .34, y - .13, t); }
  }
  // hlavní římsa se zubořezem
  K.box(0, L, 0, .1, top - .1, top + .12, t); for (let u = .2; u < L - .2; u += .42) K.box(u, u + .2, 0, .2, top + .12, top + .28, t, 0, false); K.box(-.05, L + .05, 0, .3, top + .28, top + .46, t); K.box(-.1, L + .1, 0, .48, top + .46, H - .1, t); K.box(-.1, L + .1, 0, .56, H - .1, H, hex(0x6a7470), 8);
  if (q.x) EXTRA[q.x](K, L, H, q, {g, fh, c, t, win, R});
  // štít nebo atika
  if (q.g) {
    const c = hex(q.gc ?? q.c), t = hex(q.gt ?? q.t ?? 0xeae5d8), X = (q.gx ?? .5) * L * 2;
    const G = q.gh ?? 3.4, gw = q.gw ?? 1, r = GAB[q.g], hf = L / 2 * gw, pts = r.map(([a, b]) => [X / 2 + a * hf, H + b * G]), all = [...pts, ...pts.slice(0, -1).reverse().map(([u, h]) => [X - u, h])], hw = []; if (q.g == 'att') all.splice(2, 1);
    const gn = q.gn ?? (q.g == 'att' || G < 2 ? 0 : hf > 3.4 ? 2 : 1); for (let i = 0; i < gn; i++) { const u = X / 2 + (i - (gn - 1) / 2) * 1.9, w = .85, h = Math.min(1.35, G * .36); hw.push(arch(u, H + G * .14, w, h - w / 2, w / 2, 8)); K.glass(u, H + G * .14 - .04, w + .08, h + .08, -.16, 0, R(90 + i), 1); }
    if (q.g != 'bal') K.prism(all, hw, -.4, 0, c, 0, mix(c, t, .4), true);
    // lemování štítu: pás podél obrysu
    for (let i = 1; i < pts.length; i++) for (const s of [0, 1]) { const f = p => s ? [X - p[0], p[1]] : p, a = f(pts[i - 1]), b = f(pts[i]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .02) continue; let nu = (b[1] - a[1]) / l, nh = -(b[0] - a[0]) / l; if (nh < 0 || nh == 0 && nu * (a[0] - X / 2) < 0) { nu = -nu; nh = -nh; } const e = .13, A = [a[0] + nu * e, a[1] + nh * e], B = [b[0] + nu * e, b[1] + nh * e], A1 = [a[0] - nu * .1, a[1] - nh * .1], B1 = [b[0] - nu * .1, b[1] - nh * .1]; K.prism([A1, B1, B, A], [], -.46, .14, t, 0); }
    if (q.g == 'tri' || q.g == 'ped') K.box(X / 2 - (q.g == 'ped' ? .72 : 1) * hf, X / 2 + (q.g == 'ped' ? .72 : 1) * hf, 0, .2, H + (q.g == 'ped' ? .6 : .03) * G, H + (q.g == 'ped' ? .6 : .03) * G + .16, t);
    if (q.v) for (const [u, h] of q.v == 1 ? [[X / 2, H + G]] : q.v == 2 ? [[.35, H + (q.g == 'att' ? G : .3)], [L - .35, H + (q.g == 'att' ? G : .3)]] : [[X / 2, H + G], [.35, H + .3], [L - .35, H + .3]]) K.lathe(u, -.2, h + .1, [[.24, 0], [.24, .16], [.1, .28], [.13, .34], [.3, .66], [.26, .86], [.1, .95], [.13, 1.04], [0, 1.18]], 8, mix(t, so, .5), 1);
  }
  if (q.bal) { const h = q.bal; K.box(0, L, -.4, 0, H, H + .16, t); for (const [a, b] of q.gh > 5 ? [[-.04, L / 2 * (1 - q.gw)], [L / 2 * (1 + q.gw), L + .04]] : [[-.04, L + .04]]) K.box(a, b, -.44, .05, H + h - .14, H + h, t); const m = Math.max(2, Math.round(L / 2.6)); for (let i = 0; i <= m; i++) { const u = Math.max(.25, Math.min(L - .25, i * L / m)); if (q.gh > 5 && Math.abs(u - L / 2) < L / 2 * q.gw) continue; K.box(u - .25, u + .25, -.4, .04, H + .1, H + h - .1, t); } for (let u = .7; u < L - .6; u += .3) if (!(q.gh > 5 && Math.abs(u - L / 2) < L / 2 * q.gw) && Math.abs(u / (L / m) - Math.round(u / (L / m))) * L / m > .34) K.lathe(u, -.2, H + .16, [[.07, 0], [.11, .22 * h], [.05, .5 * h], [.08, h - .3]], 5, t, 0); }
  // podloubí
  arcade(K, 0, L, 3.6, Math.min(g - .35, oh + .35), ar, [mix(c, [.9, .88, .83], .65), so], (u, i, w) => {
    // pole patří podniku z mapy (výloha podle druhu), prázdné pole má dveře nebo okno
    const S = shops?.filter(s => s.b.includes(i)) ?? [], y = shopTop(q, H), D = Math.min(2.5, y - .04);
    if (!S.length) { if (shops && R(i + 40) < .45) K.glass(u, .95, Math.min(1.5, w * .4), y - 1.1, -3.54, 0, R(i + 50), 1); else K.glass(u, .06, 1.7, Math.min(2.75, y + .25), -3.54, 2, R(i + 60), 1); return; }
    const v = w / S.length; S.forEach((s, j) => { const c = u - w / 2 + (j + .5) * v, l = i != s.b[0]; if (l) K.glass(c, .35, Math.min(3, w * .78), y - .35, -3.54, 1, s.r, 1 + 4 * (s.q || 0), s.k + 1); else { K.glass(c - v * .16, .35, Math.min(2.6, v * .52), y - .35, -3.54, 1, s.r, 4 * (s.q || 0), s.k + 1); K.glass(c + v * .31, .06, Math.min(1.05, v * .3), D, -3.54, 2, R(i + 60), 0); } });
  });
}
// příčný pas podloubí na hranici domů; hrana A→B je boční stěna směrem od náměstí
export function cross(K, hc, wall, open) { const o = arch(1.95, 0, 2.7, Math.min(2.1, hc - 1.35), 1.15, 10); K.prism([[0, 0], [3.7, 0], [3.7, hc], [0, hc]], [o], -.28, open ? .03 : .28, wall, 6, null, true); }
// střecha za průčelím; k: par = hřeben podél náměstí, hip = hřeben do hloubky s valbou, perp = hřeben do hloubky za štítem
function roof(K, L, H, r, side) {
  const c = hex(r.c ?? 0x8a4433), h = r.h, D = r.d ?? (r.k == 'par' ? h * 2.3 : 15), y = H + .02, w = (u, d, z) => K.w(u, d, z), wc = side;
  if (r.k == 'par') {
    const m = -D / 2, l = Math.hypot(h, D / 2), ov = r.in ?? .55; K.quad(w(-.05, ov, y - ov * h / (D / 2) * (r.in ? -1 : .3)), w(L + .05, ov, y - ov * h / (D / 2) * (r.in ? -1 : .3)), w(L + .05, m, y + h), w(-.05, m, y + h), K.n(0, h / l, D / 2 / l), c, M.TILE); K.quad(w(0, -D, y), w(L, -D, y), w(L, m, y + h), w(0, m, y + h), K.n(0, -h / l, D / 2 / l), c, M.TILE);
    for (const u of [0, L]) { K.tri(w(u, 0, y - .3), w(u, -D, y - .3), w(u, m, y + h - .05), K.n(u ? 1 : -1, 0, 0), wc, 0); } K.box(-.05, L + .05, m - .12, m + .12, y + h - .08, y + h + .08, mix(c, [0, 0, 0], .2), M.TILE);
    const at = t => [m * t, y + h * t]; for (let i = 0; i < (r.dm ?? 0); i++) { const u = L * (i + 1) / (r.dm + 1), [d0, h0] = at(.24), a = .55, hh = 1.05, d1 = d0 - hh * (D / 2) / h, hr = hh + .55; K.quad(w(u - a, d0, h0), w(u + a, d0, h0), w(u + a, d0, h0 + hh), w(u - a, d0, h0 + hh), K.n(0, 1, 0), wc, 0); K.tri(w(u - a, d0, h0 + hh), w(u + a, d0, h0 + hh), w(u, d0, h0 + hr), K.n(0, 1, 0), wc, 0); K.glass(u, h0 + .12, .74, .85, d0 + .02, 0, .3 + i * .2, 1); for (const e of [-1, 1]) { K.tri(w(u + e * a, d0, h0), w(u + e * a, d0, h0 + hh), w(u + e * a, d1, h0 + hh), K.n(e, 0, 0), wc, 0); const d2 = d0 - hr * (D / 2) / h; K.quad(w(u + e * (a + .14), d0 + .14, h0 + hh - .12), w(u, d0 + .14, h0 + hr + .04), w(u, d2, h0 + hr + .04), w(u + e * (a + .14), d1, h0 + hh - .12), K.n(e * .65, 0, .76), c, M.TILE); } }
  } else {
    const m = L / 2, hd = r.k == 'hip' ? -m * .9 : -.3, l = Math.hypot(h, m), y0 = -.05; for (const e of [0, L]) K.quad(w(e, y0, y), w(e, -D, y), w(m, -D, y + h), w(m, hd, y + h), K.n((e ? 1 : -1) * h / l, 0, m / l), c, M.TILE); if (r.k == 'hip') { const q = Math.hypot(h, hd); K.tri(w(0, y0, y), w(L, y0, y), w(m, hd, y + h), K.n(0, h / q, -hd / q), c, M.TILE); } K.tri(w(0, -D, y), w(L, -D, y), w(m, -D, y + h), K.n(0, -1, 0), wc, 0);
  }
}
// ---------- Samsonova kašna: osmiboká nádrž s vázami, sokl s chrliči, čtyři obři nesou mísu, nahoře Samson se lvem
const RING = -.16;   // natočení dlažby a kašny proti světovým stranám
export function fountain(K, x, y, z, wet) {
  const c = Math.cos(RING), sn = Math.sin(RING); K.frame(x, y, x + c, y + sn, z); const st = hex(0x9a8d78), dk = hex(0x6f675b), lt = hex(0xb0a48c), E = M.WET, oct = (R, h0, h1, col, r2 = R) => K.lathe(0, 0, 0, [[R / Math.cos(Math.PI / 8), h0], [r2 / Math.cos(Math.PI / 8), h1]], 8, col, E, Math.PI / 8, true);
  // stupně, stěna nádrže s profilem, hladina
  const P = [[8.9, .1], [8.9, .3], [8.45, .32], [8.45, .5], [8.05, .55], [7.9, .75], [7.9, 1.25], [8.1, 1.38], [8.2, 1.5], [8.2, 1.64], [7.55, 1.64], [7.5, 1.5], [7.5, .55]]; for (let i = 1; i < P.length; i++) oct(P[i - 1][0], P[i - 1][1], P[i][1], i > 5 && i < 10 ? st : dk, P[i][0]);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8, R = 7.85 / Math.cos(Math.PI / 8), u = Math.cos(a) * R, d = Math.sin(a) * R; if (i % 2 == 0) K.lathe(u, d, 1.62, [[.52, 0], [.52, .16], [.26, .26], [.2, .55], [.24, .68], [.46, .86], [.5, 1.02], [.42, 1.16], [.36, 1.3], [.44, 1.62], [.68, 1.9], [.7, 1.98], [.5, 1.98], [.3, 1.8], [0, 1.78]], 14, st, E); else K.lathe(u, d, 1.6, [[.4, 0], [.4, .1], [0, .14]], 8, st, E); }
  // sokl postavený nakoso, římsy, chrliče
  const Q = Math.SQRT2, box = (w, h0, h1, col = st) => K.lathe(0, 0, 0, [[0, h0], [w / 2 * Q, h0], [w / 2 * Q, h1], [0, h1]], 4, col, E, 0, true); box(4.1, .5, 1.9, dk); box(3.7, 1.9, 4.5); box(4, 4.5, 4.68, lt); box(4.3, 4.68, 4.95, lt); box(4, 4.95, 5.1); box(3.1, 5.1, 5.85);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, C = Math.cos(a), S = Math.sin(a), p = (o, t, h) => [C * o - S * t, S * o + C * t, h], D = 1.88; K.limb(p(D, 0, 4.15), p(D + .12, 0, 3.55), .5, .42, lt, E, 9); for (const e of [-1, 1]) { K.limb(p(D + .1, e * .5, 4.35), p(D + .05, e * .62, 3.4), .2, .17, lt, E); K.limb(p(D + .1, e * .3, 4.62), p(D + .2, e * .1, 4.6), .22, .2, lt, E); K.ball(...p(D + .02, e * .68, 4.55), .22, lt, E); K.ball(...p(D + .52, e * .17, 3.98), .07, dk, E); K.limb(p(D + .42, e * .1, 4.12), p(D + .42, e * .3, 4.16), .08, .06, lt, E); } K.limb(p(D + .45, 0, 4.05), p(D + .55, 0, 3.8), .08, .12, lt, E); K.limb(p(D + .3, 0, 3.4), p(D + .05, 0, 2.65), .34, .12, lt, E, 9); K.ball(...p(D + .5, 0, 3.55), .1, dk, E); }
  // obři: podpírají mísu zdviženýma rukama
  const giant = (a, m) => { const C = Math.cos(a), S = Math.sin(a), p = (o, t, h) => [C * o - S * t, S * o + C * t, 5.85 + h], L = (q, w, r0, r1) => K.limb(p(...q), p(...w), r0, r1, lt, E, 8); L([1.02, .3 * m, .1], [1.12, .3 * m, .85], .13, .17); L([1.12, .3 * m, .85], [.95, .2 * m, 1.55], .19, .27); L([1.35, -.28 * m, .1], [1.2, -.26 * m, .8], .12, .17); L([1.2, -.26 * m, .8], [.95, -.14 * m, 1.55], .19, .26); L([1.05, .3 * m, .06], [1.3, .32 * m, .05], .1, .08); L([1.38, -.28 * m, .06], [1.62, -.3 * m, .05], .1, .08); L([.95, .18, 1.55], [.95, -.18, 1.55], .3, .3); L([.95, 0, 1.6], [1.02, 0, 2.1], .32, .36); L([1.03, .2, 2.32], [1.03, -.2, 2.32], .3, .3); L([.98, .34, 1.36], [1.04, -.38, 1.5], .16, .14); L([1.08, -.05 * m, 2.75], [1.1, -.05 * m, 2.98], .2, .2); L([1.16, -.05 * m, 2.7], [1.24, -.05 * m, 2.55], .16, .1); for (const e of [-1, 1]) { const f = e * m; L([1.02, .42 * e, 2.45], [1.1 + .1 * f, .8 * e, 2.7], .16, .13); L([1.1 + .1 * f, .8 * e, 2.7], [1.05, .45 * e, 3.2], .12, .1); K.ball(...p(1.05, .42 * e, 3.28), .13, lt, E); } };
  for (let i = 0; i < 4; i++) giant(i * Math.PI / 2, i % 2 ? 1 : -1); K.lathe(0, 0, 5.85, [[.62, 0], [.55, .3], [.5, 2], [.62, 2.6], [.95, 3.2]], 12, dk, E);
  // žebrovaná mísa
  K.lathe(0, 0, 8.85, [[.7, 0], [1.4, .1], [1.95, .38], [2.18, .75], [2.22, 1], [2.36, 1.08], [2.4, 1.2], [2.36, 1.3], [2.15, 1.3], [2, 1.16], [0, 1.1]], 28, dk, E); for (let i = 0; i < 28; i++) { const a = (i + .5) / 28 * Math.PI * 2, C = Math.cos(a), S = Math.sin(a); K.limb([C * 1.6, S * 1.6, 9.08], [C * 2.16, S * 2.16, 9.72], .1, .15, dk, E, 5); }
  // podstavec s girlandami a Samson
  K.lathe(0, 0, 10, [[1.05, 0], [1.05, .22], [.82, .35], [.74, .75], [.9, .86], [.9, .98], [.6, 1.1], [0, 1.12]], 4, st, E, Math.PI / 4, true); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; for (const e of [-1, 1]) K.ball(Math.cos(a) * .92 - Math.sin(a) * e * .1, Math.sin(a) * .92 + Math.cos(a) * e * .1, 10.32, .2, lt, E); }
  { const f = 11.1, L = (a, b, r0, r1) => K.limb([a[0], a[1], a[2] + f], [b[0], b[1], b[2] + f], r0, r1, lt, E, 9); L([.12, -.2, .08], [.05, -.2, .62], .11, .15); L([.05, -.2, .62], [.02, -.12, 1.2], .17, .23); L([-.3, .2, .08], [-.14, .2, .6], .11, .15); L([-.14, .2, .6], [.02, .12, 1.2], .17, .23); L([.02, .12, 1.22], [.02, -.12, 1.22], .26, .26); L([0, 0, 1.25], [-.12, 0, 1.72], .27, .32); L([-.14, .2, 1.82], [-.14, -.2, 1.82], .25, .25); L([.1, .25, 1.1], [.08, -.3, 1.05], .2, .17); L([-.3, 0, 2.1], [-.36, 0, 2.26], .17, .16); K.ball(-.28, 0, f + 2.3, .2, dk, E); for (const e of [-1, 1]) { L([-.14, .32 * e, 1.88], [-.32, .42 * e, 1.45], .13, .11); L([-.32, .42 * e, 1.45], [-.48, .14 * e, 1.12], .1, .08); }
    // lev: tělo, hlava s hřívou, nohy, ocas
    L([.45, 0, .62], [-.25, 0, .72], .24, .27); L([-.3, 0, .8], [-.42, 0, 1], .28, .24); L([-.5, 0, .98], [-.66, 0, .92], .15, .12); for (const e of [-1, 1]) { L([.5, .15 * e, .55], [.52, .16 * e, .06], .12, .08); L([-.3, .15 * e, .55], [-.36, .16 * e, .06], .11, .08); } L([.68, 0, .6], [.8, .1, .2], .05, .04); }
  // sloupky s řetězy kolem kašny
  const nb = 16, bol = i => { const a = (i + .5) / nb * Math.PI * 2, R = 9.9 / Math.cos(((a + Math.PI / 8) % (Math.PI / 4)) - Math.PI / 8); return [Math.cos(a) * R, Math.sin(a) * R]; }; for (let i = 0; i < nb; i++) { const [u, d] = bol(i), [u2, d2] = bol(i + 1); K.lathe(u, d, .1, [[.25, 0], [.24, .72], [.27, .76], [.25, .84], [.14, 1], [0, 1.04]], 8, hex(0xa07f68), 1); const S = 7; for (let k = 0; k < S; k++) { const q = t => [u + (u2 - u) * t, d + (d2 - d) * t, .98 - Math.sin(t * Math.PI) * .42]; K.limb(q(k / S), q((k + 1) / S), .025, .025, [.03, .03, .03], M.SHEET, 4); } }
}
// proudy vody: z chrličů do nádrže a tryska nad Samsonem; plochy otočené k divákovi řeší shader křížem
function jets(x, y, z, patchless) {
  const P = [], U = [], c = Math.cos(RING), s = Math.sin(RING), add = (f, w0, w1) => { const n = 14; for (const o of [0, 1]) for (let i = 0; i < n; i++) { const a = f(i / n), b = f((i + 1) / n), q = (p, t, e) => { const w = (w0 + (w1 - w0) * t) * e; return o ? [p[0], p[1], p[2] + w] : [p[0] - p[3][1] * w, p[1] + p[3][0] * w, p[2]]; }, v = [q(a, i / n, -1), q(b, (i + 1) / n, -1), q(b, (i + 1) / n, 1), q(a, i / n, 1)], t = [[i / n, 0], [(i + 1) / n, 0], [(i + 1) / n, 1], [i / n, 1]]; for (const k of [0, 1, 2, 0, 2, 3]) { const [u, d, h] = v[k]; P.push(x + c * u - s * d, z + h, -(y + s * u + c * d)); U.push(...t[k]); } } };
  // rám kašny: osa d míří od u doprava, proto záporné znaménko jako v Kit.w
  for (let i = 0; i < 4; i++) { const a = -(Math.PI / 4 + i * Math.PI / 2), C = Math.cos(a), S = Math.sin(a); add(t => { const o = 2.42 + 3.4 * t; return [C * o, S * o, 3.55 + .5 * t - 3 * t * t, [C, S]]; }, .03, .16); } for (const e of [0, 1.57, 3.14, 4.7]) add(t => { const o = 1.5 * t * t; return [-.28 + Math.cos(e) * o * .5, Math.sin(e) * o * .5, 13.5 + 7.2 * t - 10.4 * t * t, [Math.cos(e), Math.sin(e)]]; }, .03, .3);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return g;
}
// ---------- Černá věž: kvádříkové zdivo, ochoz a měděná báň podle fotografie
export function blackTower(K, z) {
  const Q = [[109.1, 81.9], [120.3, 79.2], [123, 90.5], [111.8, 93.1]], L = K.frame(...Q[0], ...Q[1], z), W = 11.6, m = L / 2, dc = -W / 2, sto = hex(0x8c7f6d), lt = hex(0xa1937c), cu = hex(0x3c4643), dk = [.02, .022, .025], H = 45.2;
  for (let i = 0; i < 4; i++) {
    const A = Q[i], B = Q[(i + 1) % 4], l = K.frame(...A, ...B, z), c = l / 2, holes = []; for (const [h, w, t] of [[34, 1.5, 3], [24.8, 1.5, 3], [15.2, 1.1, 2]]) for (const u of i % 2 ? [c] : [c]) holes.push(arch(u, h, w, t - w / 2, w / 2, 8)); if (i == 0) holes.push(arch(c, .1, 1.5, 2, .75, 8));
    K.prism([[0, 0], [l, 0], [l, H], [0, H]], holes, -.8, 0, sto, M.ASH, lt); for (const [h, w, t] of [[34, 1.5, 3], [24.8, 1.5, 3], [15.2, 1.1, 2]]) { K.quad(K.w(c - w, -.75, h - .2), K.w(c + w, -.75, h - .2), K.w(c + w, -.75, h + t + .3), K.w(c - w, -.75, h + t + .3), K.n(0, 1, 0), dk, 5); K.prism(arch(c, h - .25, w + .7, t - w / 2 + .25, w / 2 + .35, 8), [arch(c, h, w, t - w / 2, w / 2, 8)], 0, .1, lt, 1); }
    if (i == 0) K.glass(c, .1, 1.5, 2.8, -.7, 2, .2, 0); for (const h of [13.4, 19, 29.2, 40]) if (h != 40) K.box(-.3, l + .3, -.1, .32, h, h + .34, lt, 1); K.box(-.25, l + .25, -.1, .25, 0, 1.1, lt, 1);
    // ochoz s krakorci a zábradlím, prosklená část pod střechou
    for (let u = .4; u < l; u += 1.05) K.box(u - .14, u + .14, 0, .75, H - .85, H - .2, lt, 1); K.box(-1, l + 1, -1.2, 1, H - .2, H + .12, lt, 1); for (let u = -.9; u <= l + .95; u += .3) K.box(u - .025, u + .025, .9, .95, H + .1, H + 1.05, dk, 8, false); K.box(-.98, l + .98, .88, .98, H + 1.02, H + 1.1, dk, 8);
    K.box(1.1, l - 1.1, -1.4, -1.1, H, H + 4.1, hex(0xd9d3c4), 0); for (let k = 0; k < 5; k++) { const u = 1.1 + (l - 2.2) * (k + .5) / 5; K.glass(u, H + 1, 1.05, 2.1, -1.08, 0, k * .17 + i * .1, 1); K.box(u - 1.12, u - .95, -1.1, .9, H + 3.7, H + 3.9, hex(0x5a4a38), 5); }
  }
  K.frame(...Q[0], ...Q[1], z); const y = H + 3.9, R4 = (r, col = cu) => K.lathe(m, dc, y, r.map(([a, h]) => [a * Math.SQRT2, h]), 4, col, 3, Math.PI / 4, true), R8 = r => K.lathe(m, dc, y, r, 16, cu, 3);
  R4([[0, 0], [7.4, 0], [7.45, .18], [6.1, 1.1], [5.2, 2.1], [4.7, 3], [0, 3]]); R8([[5.6, 2.2], [6, 2.9], [6.2, 3.8], [5.9, 5], [5, 6.1], [3.7, 6.9], [2.9, 7.3], [2.8, 7.6]]); K.lathe(m, dc, y, [[1.5, 7.6], [1.5, 10.6]], 8, dk, 8); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * Math.PI * 2; K.box(m + Math.cos(a) * 2.3 - .22, m + Math.cos(a) * 2.3 + .22, dc + Math.sin(a) * 2.3 - .22, dc + Math.sin(a) * 2.3 + .22, y + 7.5, y + 10.6, cu, 3); }
  R8([[2.8, 10.5], [2.95, 10.8], [2.7, 11], [3, 11.7], [3.05, 12.4], [2.6, 13.3], [1.7, 14], [1.4, 14.4]]); K.lathe(m, dc, y, [[.7, 14.3], [.7, 16.3]], 8, dk, 8); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; K.box(m + Math.cos(a) * 1.2 - .13, m + Math.cos(a) * 1.2 + .13, dc + Math.sin(a) * 1.2 - .13, dc + Math.sin(a) * 1.2 + .13, y + 14.3, y + 16.3, cu, 3); }
  R8([[1.45, 16.2], [1.6, 16.5], [1.4, 16.7], [1.65, 17.3], [1.5, 18], [.8, 18.7], [.3, 19.3], [.14, 20.2], [.1, 22.2], [0, 22.3]]); K.ball(m, dc, y + 20.6, .42, hex(0xd0a040), 4); K.box(m, m + .9, dc - .03, dc + .03, y + 21.5, y + 22, hex(0xd0a040), 4);
}
// západní průčelí katedrály sv. Mikuláše, zbytek stavby kreslí buildings.js
function cathedral(K, z) {
  const L = K.frame(120.5, 72.8, 116.7, 47.4, z), m = L / 2, c = hex(0xe3dcc6), g = hex(0xb9bdc3), y = hex(0xe0c98c), a = 7.6, pts = [[0, 0], [L, 0], [L, 12.8], [L - 1.6, 13.2], [L - 3, 14.6], [L - 4.2, 17], [m + a, 20.4], [m + a, 25.6], [m - a, 25.6], [m - a, 20.4], [4.2, 17], [3, 14.6], [1.6, 13.2], [0, 12.8]], ho = [arch(m, 17.2, 1.8, 2.9, .9), arch(m, 0, 2.6, 3, 1.3), arch(m - 8.6, 6, 1.6, 2.6, .8), arch(m + 8.6, 6, 1.6, 2.6, .8)];
  K.prism(pts, ho, -1, .12, c, 0, g, true); K.box(m - 1.2, m + 1.2, -.9, -.6, 17, 21.2, hex(0x9fa3a8)); statue(K, m, -.35, 17.2, 2.6, hex(0xb0a48c), 1); K.glass(m, 0, 2.6, 4.2, -.4, 2, .2, 0); for (const e of [-1, 1]) K.glass(m + e * 8.6, 5.95, 1.7, 3.6, -.3, 3, .4, 3);
  for (const u of [-7, -4.2, 4.2, 7]) { K.box(m + u - .55, m + u + .55, .12, .4, 1.2, 23.2, g); K.box(m + u - .7, m + u + .7, .12, .5, 23.2, 24.2, y); } for (const u of [.7, L - .7]) K.box(u - .5, u + .5, .12, .36, 1.2, 11.9, g);
  K.box(-.1, L + .1, .12, .5, 11.9, 12.6, g); K.box(m - a - .3, m + a + .3, .12, .75, 24.3, 25.6, c); K.box(-.05, L + .05, .12, .3, 0, 1.2, hex(0x9b9384), 1); K.prism([[m - a - .6, 25.6], [m + a + .6, 25.6], [m, 31]], [[[m - a + 1.4, 26.3], [m + a - 1.4, 26.3], [m, 30]]], -1.2, .85, g, 0, null, true); K.box(m - a, m + a, -1, .2, 25.6, 30.2 - 4, y); K.prism([[m - a + 1, 26], [m + a - 1, 26], [m, 30.2]], [], -1, .3, y);
  // sanktusník: sloupky lucerny mezi díly báně, které jsou v mapě zvlášť
  { const F = K.f, sl = hex(0x565c60); K.frame(163.96, 53.6, 164.96, 53.6, z + .43); K.lathe(0, 0, 0, [[2.1, 30.6], [1.75, 31.3], [1.6, 32.1]], 8, sl, 8); K.lathe(0, 0, 0, [[.8, 32], [.8, 35.1]], 8, hex(0x23262a), 8); for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; K.box(Math.cos(a) * 1.4 - .16, Math.cos(a) * 1.4 + .16, Math.sin(a) * 1.4 - .16, Math.sin(a) * 1.4 + .16, 31.9, 35.1, sl, 8); } K.f = F; }
  K.box(m - .5, m + .5, -.8, .2, 30.6, 32, c); K.box(m - .06, m + .06, -.36, -.24, 32, 34, hex(0xd0a040), 4); K.box(m - .5, m + .5, -.36, -.24, 33.1, 33.25, hex(0xd0a040), 4);
}
// ---------- dlažba: hnědošedé kostky v poli s pruhy ze světlé žuly, kolem šedé kostky a chodník z desek. Rozměry z leteckého snímku
const EDGE = [[-59, -68.5], [-54.6, -77.4], [63.5, -96.8], [71.1, -90.6], [95.4, 29.4], [93.8, 34.3], [-30.6, 53], [-39.6, 48.4]];
function paving(zat, patch, std) {
  const P = [], S = 2, ins = (x, y) => { for (let i = 0; i < EDGE.length; i++) { const a = EDGE[i], b = EDGE[(i + 1) % EDGE.length]; if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < -5.6 * Math.hypot(b[0] - a[0], b[1] - a[1])) return false; } return true; };
  for (let i = -31; i < 49; i++) for (let j = -50; j < 28; j++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [a * S, b * S]); if (!c.some(p => ins(...p))) continue; if (Math.hypot(c[0][0] + 1 - 16, c[0][1] + 1 + 21.6) < 6) continue; const v = c.map(([x, y]) => [x, zat(x, y) + .17, -y]); for (const k of [0, 1, 2, 0, 2, 3]) P.push(...v[k]); }
  const g = new T.BufferGeometry(), n = new Int8Array(P.length); for (let i = 1; i < n.length; i += 3) n[i] = 127; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3, true));
  const line = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; return `dot(w,vec2(${nx.toFixed(5)},${ny.toFixed(5)}))-(${(nx * a[0] + ny * a[1]).toFixed(3)})`; };
  const m = new T.Mesh(freeGeo(g), patch(std({polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10}), {k: 'sqp', b: 1, a: '2.', c: `
   vec2 w=vec2(vW.x,-vW.z),r=w-vec2(16.2,-21.5),p=vec2(r.x*${Math.cos(RING).toFixed(5)}+r.y*${Math.sin(RING).toFixed(5)},-r.x*${Math.sin(RING).toFixed(5)}+r.y*${Math.cos(RING).toFixed(5)}),a=abs(p);float px=max(length(dFdx(p)),length(dFdy(p))),n1=1.-smoothstep(.02,.09,px),n2=1.-smoothstep(.1,.5,px);
   float e=min(min(${line(EDGE[7], EDGE[0])},${line(EDGE[1], EDGE[2])}),min(${line(EDGE[3], EDGE[4])},${line(EDGE[5], EDGE[6])}));if(e<-4.3)discard;const float G=7.95;float oc=max(max(a.x,a.y),(a.x+a.y)*.70711),pan=max(max(a.x,a.y)-5.*G,(a.x+a.y-9.*G)*.70711);
   vec3 c;float h=0.;
   if(pan<.18&&oc>10.9){vec2 g=abs(fract(p/G+.5)-.5)*G;float s=min(min(g.x,g.y),min(abs(pan),abs(oc-11.05)));if(s<.17+px*.4){vec2 q=vec2(p.x+p.y,0.)/.9;float t=h1(floor(q));c=vec3(.40,.375,.335)*(.86+.2*t);c*=1.-.35*smoothstep(.47,.5,abs(fract(q.x)-.5))*n2;c=mix(c,vec3(.23,.21,.18),smoothstep(.17-px*.4,.17+px*.4,s)*.8);}
    else{vec2 q=vec2(p.x/.19+.5*mod(floor(p.y/.105),2.),p.y/.105),f=abs(fract(q)-.5);float t=h1(floor(q)),j=max(smoothstep(.43,.5,f.x),smoothstep(.36,.48,f.y))*n1;c=vec3(.225,.205,.175)*mix(1.,.72+.56*t,.25+.75*n1);c=mix(c,c*vec3(.85,.93,1.08),step(.7,h1(floor(q)+5.))*n1);c*=1.-.5*j;h=(1.-j)*.012*n1;c*=.9+.2*ns(p*.35);}}
   else if(oc<=10.9){vec2 q=p/.14+vec2(ns(p*3.),ns(p*3.+9.))*.8,f=abs(fract(q)-.5);float t=h1(floor(q)),j=smoothstep(.34,.5,max(f.x,f.y))*n1;c=vec3(.27,.235,.195)*mix(1.,.6+.75*t,.3+.7*n1)*(1.-.5*j);h=(1.-j)*.02*n1;}
   else if(e<4.6||oc>75.){vec2 q=vec2(p.x/.6,p.y/.4+.5*mod(floor(p.x/.6),2.)),f=abs(fract(q)-.5);float t=h1(floor(q)),j=max(smoothstep(.475,.495,f.x),smoothstep(.465,.49,f.y))*n2;c=vec3(.40,.37,.325)*mix(1.,.86+.26*t,.4+.6*n2)*(1.-.35*j);h=(1.-j)*.006*n1;float k=smoothstep(4.3-px,4.3+px,e);c=mix(c,vec3(.33,.32,.3),k);}
   else{float R=1.45;vec2 q=p/R;q.x+=.5*mod(floor(q.y),2.);vec2 ce=vec2(floor(q.x)+.5,floor(q.y));vec2 d=(q-ce)*R;float ra=length(d),an=atan(d.y,d.x),ri=floor(ra/.115);vec2 id=vec2(ri,floor(an*max(ri,1.)*.9));vec2 f=abs(vec2(fract(ra/.115),fract(an*max(ri,1.)*.9))-.5);float t=h1(id+ce*3.1),j=smoothstep(.36,.49,max(f.x,f.y))*n1;c=vec3(.255,.248,.235)*mix(1.,.72+.56*t,.25+.75*n1);c*=1.-.48*j;h=(1.-j)*.012*n1;c*=.88+.24*ns(p*.2);
    // parkovací stání po obvodu
    float m=max(a.x,a.y),o=min(a.x,a.y);if(m>5.*G+3.&&m<5.*G+8.2&&o<27.){float l=abs(fract(o/2.6)-.5)*2.6;c=mix(c,vec3(.62),smoothstep(1.24-px,1.24+px,l)*.6*(1.-snow)*step(.25,ns(p*4.)));}}
   c*=1.-.14*smoothstep(.55,.8,ns(p*.9+3.));xB=h*smoothstep(.03,.008,px);xR=mix(.86,.32,wet);if(wet>.05){float pu=pud(vW.xz)*smoothstep(0.,.4,wet);c*=1.-.4*pu;xR=mix(xR,.03,pu);xB*=1.-pu;}c*=mix(1.,.68,wet);if(snow>.01){float n=ns(vW.xz*.9)*.45+ns(vW.xz*4.3)*.35+ns(vW.xz*13.)*.2,q=1.-smoothstep(.02,.1,abs(ns(vW.xz*.045+7.)-.5)+(n-.5)*.09);q=max(q,smoothstep(9.,6.,e+(n-.5)*4.)*.9);float s=snow*smoothstep(.15,.5,ns(vW.xz*.25)*.6+snow*.6)*mix(.95,.42+.5*smoothstep(.3,.62,n+.2*uSl),q);/* ušlapané cestičky a kraj, mezi nimi celý sníh */c=mix(c,mix(vec3(.84,.87,.91),vec3(.6,.61,.62),q*(1.-n)),s);xR=mix(xR,.92,s);xB=mix(xB,(ns(vW.xz*1.1)*.03+n*.02)*smoothstep(.05,.01,px*.5),s);}diffuseColor=vec4(c,1.);xE=diffuseColor.rgb*lampL(0.)*1.2;`}));
  m.receiveShadow = true; return m;
}
// Domy kolem náměstí. at = střed průčelí, dál barvy a tvary odečtené z fotografií:
// H římsa, c zeď, t ozdoby, s sokl, n oken v patře, F pater, ar oblouků, g štít, gh jeho výška, o ozdoba oken, p pilastry,
// bal balustráda, rus bosáž, band římsa mezi patry, rnd oblá okna, r střecha
const RED = 0x84402f, BRN = 0x5f4138, SLA = 0x55585c, W = 0xf0ece2;
const HOUSES = [
  // západ, od radnice k severu
  {at: [-52.5, -28.4], H: 15.6, c: 0xe9b18e, t: 0xf0cdb0, n: 5, F: 2, ar: 4, g0: 5, o: 3, p: 0, band: 1, rus: 1, bal: 1.4, w: 1.3, even: 1, r: {k: 'par', h: 3.2, c: RED, in: -1.5}},
  {at: [-50.6, -17], H: 13.5, c: 0xe6dfd5, t: 0xf3efe8, n: 3, F: 2, ar: 2, o: 2, band: 1, even: 1, r: {k: 'par', h: 3.9, c: 0x7a4032}},
  {at: [-49.2, -8.7], H: 11.1, c: 0xe3a29d, t: W, n: 3, F: 2, ar: 2, o: 2, p: 1, g: 'tri', gh: 2, gn: 0, r: {k: 'perp', h: 1.7, c: RED, d: 9}},
  {at: [-47.7, .2], H: 15.8, c: 0xefd78a, t: W, n: 3, F: 3, ar: 1, o: 1, even: 1, r: {k: 'par', h: 4.1, c: RED, dm: 2}},
  {at: [-46.1, 9], H: 12.5, c: 0xc9cc97, t: 0xeeead2, n: 3, F: 2, ar: 2, o: 2, p: 2, r: {k: 'par', h: 5.6, c: 0x68503f}},
  {at: [-44.8, 17.3], H: 12.3, c: 0xb9d0b6, t: 0xe6ece0, n: 3, F: 2, ar: 2, o: 1, g: 'vol', gh: 2.7, gn: 1, r: {k: 'hip', h: 2.6, c: SLA}},
  {at: [-43.3, 25.6], H: 13.2, c: 0xd8ded8, t: 0xf0f1ec, n: 3, F: 2, ar: 2, o: 2, band: 1, r: {k: 'par', h: 4.7, c: RED}},
  // jih, od západu k východu
  {at: [-49.8, -78.7], H: 13.8, c: 0xe2b8a8, t: 0xb4594a, n: 3, F: 3, ar: 2, o: 0, p: 1, band: 1, r: {k: 'par', h: 3.2, c: BRN}},
  {at: [-38.6, -80.5], H: 12.2, c: 0xe2d9ab, t: 0xeee8cf, n: 4, F: 2, ar: 3, o: 1, p: 2, g: 'ped', gh: 5, v: 1, gn: 3, r: {k: 'perp', h: 4.4, c: 0x5c6a62}},
  {at: [-26.4, -82.5], H: 20, c: 0xc3c8d2, t: 0xf0f1f3, n: 3, F: 4, ar: 3, o: 2, band: 1, w: 2.3, r: {k: 'par', h: 3.6, c: SLA}},
  {at: [-8, -85.5], H: 20.2, c: 0xdcbd6f, t: 0xeed79a, n: 7, F: 4, ar: 5, g0: 5.2, o: 2, ot: 'tri', p: 2, even: 1, g: 'ped', gw: .42, gh: 3.6, gn: 0, bal: 1, r: {k: 'par', h: 2.5, c: SLA, in: -1.5}},
  {at: [8, -88], H: 17.8, c: 0xc98660, t: 0xdcc59c, n: 3, F: 4, ar: 2, o: 2, ot: 'tri', p: 0, band: 1, g: 'ped', gw: .8, gh: 2.9, gn: 2, r: {k: 'par', h: 2.8, c: BRN}},
  {at: [16, -89.4], H: 16.2, c: 0xd3d5d4, t: 0xe9eae8, n: 3, F: 3, ar: 2, o: 0, rus: 1, w: 1.7, even: 1, r: {k: 'par', h: 2.7, c: SLA}},
  // sever, od západu k východu
  {at: [-9.6, 50], H: 12.4, c: 0xd2cf9f, t: 0xe9e6cc, n: 3, F: 2, ar: 2, o: 2, ot: 'seg', g: 'wav', gh: .9, gn: 0, r: {k: 'hip', h: 1.6, c: SLA}},
  {at: [-1.5, 48.5], H: 15.4, c: 0xaaa18e, t: 0xb9b19f, n: 2, F: 3, ar: 2, o: 0, w: 2, even: 1, band: 1, r: {k: 'par', h: 4.8, c: RED, dm: 1}},
  {at: [7, 47.2], H: 13.4, c: 0xb4bac8, t: 0xe6e7ea, n: 3, F: 2, ar: 2, o: 2, p: 2, band: 1, r: {k: 'par', h: 4.8, c: 0x74392b, dm: 2}},
  {at: [15.1, 46], H: 14.4, c: 0xe6cb80, t: 0xefe2ba, n: 3, F: 3, ar: 2, o: 1, band: 1, r: {k: 'par', h: 3.8, c: RED, dm: 1}},
  {at: [23.4, 44.6], H: 14.1, c: 0xa9cfb5, t: 0xe9eee4, n: 3, F: 3, ar: 1, o: 1, p: 2, band: 1, rus: 1, r: {k: 'par', h: 3.3, c: BRN}},
  {at: [32, 43.2], H: 14.6, c: 0xe9dcc0, t: 0xf3efe6, n: 3, F: 3, ar: 2, o: 0, g: 'wav', gh: 1.1, gn: 0, w: 1.25, r: {k: 'par', h: 3.1, c: RED, in: -1.5}},
  {at: [42.7, 41.4], H: 12.7, c: 0xe2ab74, t: 0xeed3b0, n: 4, F: 2, ar: 3, o: 1, even: 1, r: {k: 'par', h: 4.4, c: RED}},
  {at: [56.6, 39.2], H: 13.1, c: 0xc9bfb4, t: 0xeeebe6, n: 6, F: 2, ar: 3, o: 2, rus: 1, band: 1, even: 1, w: 1, r: {k: 'par', h: 4.3, c: RED}},
  {at: [68.3, 37.7], H: 13.4, c: 0xe9efe9, t: 0xf6f7f4, n: 3, F: 2, ar: 2, o: 0, band: 1, r: {k: 'par', h: 1.4, c: SLA, in: -1}},
  {at: [78, 36.3], H: 12.6, c: 0xe8c08c, t: W, n: 4, F: 2, ar: 2, o: 0, band: 1, g: 'wav', gh: 1, gn: 0, r: {k: 'hip', h: 1.8, c: SLA}},
  {at: [88.6, 34.8], H: 13.2, c: 0xd3cfbf, t: 0xe4e1d6, n: 4, F: 2, ar: 2, o: 0, even: 1, w: 1.3},
  // východ, od severu k jihu
  {at: [95.1, 26.4], H: 11, c: 0xb98153, t: 0xe9dcc4, n: 2, F: 2, ar: 1, o: 0, band: 1, w: 1.25},
  {at: [94, 20.8], H: 11.2, c: 0xe9e8e0, t: 0xf4f3ee, n: 2, F: 2, ar: 1, o: 0, band: 1, g: 'wav', gh: 1.2, gn: 0, r: {k: 'hip', h: 2, c: RED}},
  {at: [92.6, 13.5], H: 13.2, c: 0xecdda0, t: 0xf3eedb, n: 3, F: 2, ar: 2, o: 2, p: 2, rndT: 1, r: {k: 'par', h: 4.3, c: 0x574038, dm: 1}},
  {at: [90.8, 5.3], H: 10.6, c: 0xd77a78, t: 0xf1dcd4, n: 3, F: 2, ar: 2, o: 3, band: 1, even: 1, sig: 0xe8e0c8, r: {k: 'par', h: 4.2, c: RED}},
  {at: [89, -3.2], H: 10.4, c: 0xe6cb9a, t: 0xdedccb, n: 3, F: 2, ar: 2, o: 0, band: 1, g: 'vol', gh: 3.5, gn: 0, r: {k: 'perp', h: 2.8, c: RED}},
  {at: [87.2, -12.3], H: 11.4, c: 0xc5d2b9, t: 0xe6e7d6, n: 3, F: 2, ar: 2, o: 2, ot: 'seg', p: 2, band: 1, r: {k: 'hip', h: 2.7, c: SLA}},
  {at: [85.6, -19.9], H: 12, c: 0xeae29b, t: 0xf3f0dc, n: 2, F: 2, ar: 1, o: 2, ot: 'seg', p: 2, band: 1, r: {k: 'hip', h: 3, c: 0x75767a}},
  {at: [84, -27.8], H: 12.4, c: 0xdf9a80, t: 0xeee3d2, n: 3, F: 2, ar: 2, o: 2, ot: 'seg', band: 1, rus: 1, r: {k: 'par', h: 3.9, c: BRN}},
  {at: [82.2, -36.2], H: 12.9, c: 0x853029, t: 0x6f2723, n: 3, F: 2, ar: 2, o: 0, band: 1, even: 1, pan: 0xdedfe0, r: {k: 'par', h: 4.4, c: 0x5c3229, dm: 3}},
  {at: [79.8, -48.3], H: 18.6, c: 0xe9cf8c, t: 0xecd59c, n: 7, us: [.144, .248, .403, .509, .615, .768, .874], skip: [0, 1, 5, 6, 10, 11, 15, 16], xw: [[.196, 0, 1.9], [.821, 0, 1.9], [.196, 1, 1.5, 1], [.821, 1, 1.5, 1]], F: 3, ar: 3, g0: 5.4, o: 0, band: 1, rus: 1, w: 1.05, even: 1, bal: 1.3, g: 'vol', gw: .36, gh: 5.4, gn: 1, gc: 0xf0efea, gt: 0xf0efea, v: 1, x: 'zvon', r: {k: 'par', h: 4, c: BRN, in: -1.5}},
  {at: [76.5, -64.1], H: 16.2, c: 0xecc0a2, t: 0xf1ddcc, n: 6, F: 3, ar: 4, o: 1, band: 1, even: 1, x: 'grand', r: {k: 'par', h: 5, c: BRN, dm: 3}},
  {at: [74, -76.5], H: 11.9, c: 0xd3ddcb, t: 0xe9eee4, n: 3, F: 2, ar: 2, o: 0, band: 1, w: 1, even: 1, x: 'grand', r: {k: 'par', h: 5.2, c: 0x54382e, dm: 2}},
  {at: [71.9, -85.9], H: 20.4, c: 0xe3b468, t: 0xe8c98c, s: 0xb8683c, n: 2, us: [.24, .64], F: 4, ar: 2, g0: 6.2, o: 2, ot: 'tri', band: 1, w: 1.75, even: 1, rndT: 1, g: 'ped', gw: .62, gx: .44, gh: 6.4, gn: 3, v: 1, x: 'corner', r: {k: 'par', h: 5.6, c: 0x4b5552, in: -1.5}},
];
export class Square {
  constructor(o) {
    Object.assign(this, o); const B0 = o.bld, b = B0.b; this.TH = [[-59.6, -70.2], [-53.8, -36.2]]; this.houses = []; const near = [];
    // přední část radnice (věže a štít) nahrazuje townHall
    const [A, B] = this.TH, L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L; for (let i = 0; i < b.st.length; i++) {
      const cx = b.c[i * 2] / 100, cy = b.c[i * 2 + 1] / 100; if (Math.hypot(cx - 16, cy + 22) > 170) continue; const x = cx - A[0], y = cy - A[1], u = x * ux + y * uy, d = x * uy - y * ux; if (u > 0 && u < L && d < 0 && d > -4) { B0.own.add(i); continue; }
      if (Math.hypot(cx - 116, cy - 86.2) < 2.5) { B0.own.add(i); continue; }   // Černá věž
      const n = b.rl[B0.RI[i]], o = B0.RP[i], pt = k => [cx + b.rp[(o + k % n) * 2] / 100, cy + b.rp[(o + k % n) * 2 + 1] / 100]; let best = null; near.push({i, cx, cy, ring: Array.from({length: n}, (_, k) => pt(k))});
      for (let e = 0; e < n; e++) { const p = pt(e), q = pt(e + 1), L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 6 || b.base[i] > 0) continue; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = (q[1] - p[1]) / L, ny = -(q[0] - p[0]) / L, X = mx - 16, Y = my + 22; if (onSide(mx, my) && (X * nx + Y * ny) / Math.hypot(X, Y) < -.5 && (!best || L > best.L)) best = {i, e, p, q, L, mx, my, nx, ny, ring: near.at(-1).ring}; }
      if (best) { best.party = [b.we[o + (best.e - 1 + n) % n] & 1, b.we[o + (best.e + 1) % n] & 1]; this.houses.push(best); }
    }
    { let m = 9, k = -1; for (let i = 0; i < b.st.length; i++) { const d = Math.hypot(b.c[i * 2] / 100 - 137.1, b.c[i * 2 + 1] / 100 - 57.4); if (d < m && (b.st[i] & 15) == 6) { m = d; k = i; } } if (k >= 0) b.rc[k] = 0x145352b; }   // tmavá střecha katedrály
    // kněžiště katedrály: hřeben navazuje na loď, v mapě vede napříč
    for (let i = 0; i < b.st.length; i++) if ((b.st[i] & 15) == 6 && b.nv[i] == 6 && Math.hypot(b.c[i * 2] / 100 - 160.7, b.c[i * 2 + 1] / 100 - 54.1) < 1.5) { const o = B0.VI[i] * 3, q = Array.from(b.rv.subarray(o, o + 12)); for (let k = 0; k < 12; k++) b.rv[o + k] = q[(k + 3) % 12]; for (const [v, a, c] of [[4, 0, 3], [5, 1, 2]]) for (const k of [0, 1]) b.rv[o + v * 3 + k] = (b.rv[o + a * 3 + k] + b.rv[o + c * 3 + k]) / 2; }
    for (let i = 0; i < b.st.length; i++) { const x = b.c[i * 2] / 100, y = b.c[i * 2 + 1] / 100, t = b.st[i] & 15; if (t == 6 && Math.hypot(x - 161, y - 54) < 14) { b.rc[i] = 0x145352b; B0.roofs.fill(0, i * 4, i * 4 + 4); } else if (t == 7 && Math.hypot(x - 164, y - 53.6) < .6) b.fc[i] = b.rc[i] = 0x1565c60; }
    // velké domy v historickém jádru, které mají v mapě druh haly, garáže nebo věže: [místo, podlaží]
    for (const [x, y, f] of [[-94, 79, 3], [-210, 221, 3], [51, 235, 2], [49, 286, 2], [-89, 301, 3], [96, 277, 2], [-68, 110, 2], [95, 195, 4], [113, 204, 4], [111, 194, 4], [109, 214, 4]]) for (const i of B0.near.get(B0.key(x, y)) || []) if (Math.hypot(b.c[i * 2] / 100 - x, b.c[i * 2 + 1] / 100 - y) < 1.2 && b.nv[i] != 0) { b.st[i] = 1 | b.st[i] & 16; b.fl[i] = f; }
    this.cover = [];
    for (const h of this.houses) {
      const {i} = h; let s = null, m = 3.5; for (const q of HOUSES) { const d = Math.hypot(q.at[0] - h.mx, q.at[1] - h.my); if (d < m) { m = d; s = q; } } const sd = b.seed[i] & 255, H = h.H = s?.H ?? (b.eave[i] - b.base[i]) / 100;
      s ??= {c: [0xe9d8a8, 0xe3c3a0, 0xd5dcc4, 0xeee6d4, 0xdcb9a4][sd % 5], o: sd % 3, p: sd % 3, band: sd % 2}; h.s = s = {n: Math.max(2, Math.round(h.L / 2.9)), ar: Math.max(1, Math.round(h.L / 4.6)), F: Math.max(1, Math.round((H - 5.4) / 3.7)), ...s}; const g = s.g0 ??= Math.min(5.1, H * .34); h.hc = Math.min(g - .35, Math.min(g - .75, 4) + .35);
      // podniky v průčelí: pole podloubí, místo štítu na zadní stěně a pilíř pro vývěsku
      h.shops = (B0.shops.get(i) || []).filter(q => q[1] == h.e).map(q => ({j: q.j, t: q[2], k: B0.kd[q.j], r: q[3] * .618 % 1})); for (const q of h.shops) if (B0.sqI.size < 63) B0.sqI.set(q.j, q.q = B0.sqI.size + 1); if (h.shops.length) stalls(h.L, s.ar, h.shops);
      B0.arc.set(i, {e: h.e, hc: h.hc, y: shopTop(s, H) + .08, aw: h.L / s.ar, at: new Map(h.shops.map(q => [q.j, q]))}); b.eave[i] = H * 100 + b.base[i]; b.fc[i] = s.c; b.st[i] = 1 | b.st[i] & 16; if (s.r) { B0.bare.add(i); this.cover.push([h.ring, H, i]); }
    }
    // domy těsně za úzkým průčelím nesmějí čnít skrz jeho střechu
    for (const h of this.houses) if (h.s.r) for (const q of near) { if (this.houses.some(a => a.i == q.i)) continue; const x = q.cx - h.p[0], y = q.cy - h.p[1], d = x * h.nx + y * h.ny, u = (x * h.ny - y * h.nx) * -1; if (d < -3 && d > -12 && u > .5 && u < h.L - .5) { b.eave[q.i] = Math.min(b.eave[q.i], h.H * 100 + b.base[q.i]); B0.bare.add(q.i); this.cover.push([q.ring, b.eave[q.i] / 100, q.i]); } }
  }
  // chůze podloubím: null = mimo, true = volno, jinak opravená poloha
  pass(x, y, r) {
    for (const h of this.arcs ??= [...[...this.houses, ...this.far || []].map(h => ({p: h.p, nx: h.nx, ny: h.ny, L: h.L, w: h.L / h.s.ar, o: Math.min(h.L / h.s.ar - 1.15, 4.4) / 2, end: h.party})), (([A, B]) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]); return {p: A, nx: (B[1] - A[1]) / L, ny: -(B[0] - A[0]) / L, L, gates: [.2068, .7932].map(t => t * L), o: 1.3, end: [0, 1]}; })(this.TH)]) {
      const X = x - h.p[0], Y = y - h.p[1], d = X * h.nx + Y * h.ny, u = -X * h.ny + Y * h.nx; if (u < -.05 || u > h.L + .05 || d > r || d < -4.6) continue;
      const at = (u, d) => [h.p[0] - h.ny * u + h.nx * d, h.p[1] + h.nx * u + h.ny * d], c = h.gates ? h.gates.reduce((a, b) => Math.abs(b - u) < Math.abs(a - u) ? b : a) : (Math.floor(u / h.w) + .5) * h.w, s = u - c, m = h.o - r;
      if (d > -.42 - r) { if (Math.abs(s) < m) return true; if (Math.abs(s) < h.o) return at(c + Math.sign(s) * m, d); return at(u, d > -.2 ? r + .01 : -.43 - r); }
      if (d < -3.55 + r) return at(u, -3.55 + r); if (!h.end[0] && h.gates && u < r) return at(r, d); return true;
    }
    return null;
  }
  async build() {
    const {wall, glass} = this.mats = materials(this.patch, this.std, this.bld.sqO), z = this.zat(-55, -51) - .05, K = new Kit(), b = this.bld.b; townHall(K, ...this.TH, z); this.clock = {p: K.w(K.clock.u, -.48, K.clock.h), a: Math.atan2(K.f.nx, -K.f.ny)}; blackTower(K, this.zat(116, 86) - .1); cathedral(K, this.zat(117, 60) - .1); const F = [16.2, -21.5], fz = this.zat(...F); fountain(K, ...F, fz); 
    for (const h of this.houses) {
      await pause(); const k = K, z = b.z[h.i] / 100, w = mix(hex(h.s.c), [.9, .88, .83], .5); k.frame(...h.p, ...h.q, z); house(k, h.L, h.H, h.s, b.seed[h.i] & 255, h.shops); if (h.s.r) roof(k, h.L, h.H, h.s.r, mix(hex(h.s.c), [.6, .58, .54], .7));
      // hranice domů: pas klenby, na nároží otevřený oblouk do boční ulice
      const [nx, ny] = [k.f.nx, k.f.ny]; k.frame(h.q[0], h.q[1], h.q[0] - nx, h.q[1] - ny, z); cross(k, h.hc + .02, w, !h.party[1]); k.frame(h.p[0] - nx * 3.7, h.p[1] - ny * 3.7, ...h.p, z); if (!h.party[0]) cross(k, h.hc + .02, w, true);
    }
    for (const [r, H, i] of this.cover) { const z = b.z[i] / 100, V = r.map(p => new T.Vector2(...p)); for (const f of T.ShapeUtils.triangulateShape(V, [])) K.tri(...f.map(j => [r[j][0], z + H + .01, -r[j][1]]), [0, 1, 0], hex(0x6d5148), M.TILE); }
    this.lan = K.lan; this.tris = K.P.length / 9; for (const m of K.meshes(wall, glass)) this.world.add(m); this.world.add(paving(this.zat, this.patch, this.std));
    // hladina a proudy; v zimě je kašna bez vody
    const wa = new T.Mesh(new T.CircleGeometry(8.12, 8, Math.PI / 8).rotateX(-Math.PI / 2).rotateY(RING), this.std({color: 0x263634, roughness: .06, envMapIntensity: 1.5})); wa.position.set(F[0], fz + 1.32, -F[1]); wa.receiveShadow = true; const top = new T.Mesh(new T.CircleGeometry(2.05, 20).rotateX(-Math.PI / 2), wa.material); top.position.set(F[0], fz + 10.1, -F[1]);
    this.water = new T.Group(); this.water.add(wa, top, new T.Mesh(jets(...F, fz), new T.ShaderMaterial({transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: {time: this.U.time, night: this.U.night}, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float time,night;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 q=vec2(u.x*26.-time*9.,u.y*5.);float a=mix(h(floor(q)),h(floor(q)+vec2(1.,0.)),fract(q.x));float e=smoothstep(.5,.1,abs(u.y-.5));gl_FragColor=vec4(vec3(mix(.92,.3,night)),e*(.35+.5*a)*(1.-u.x*.7));}'})));
    this.world.add(this.water);
  }
}
// leží bod na jedné ze čtyř stran náměstí?
const SIDES = [[[-59.6, -70.2], [-39.5, 48.8]], [[-55, -77.9], [63.7, -97.2]], [[71, -90.9], [95.6, 29.8]], [[-30.9, 53.4], [94, 34]]];
const onSide = (x, y) => SIDES.some(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, u = (x - a[0]) * ux + (y - a[1]) * uy; return u > -2 && u < L + 2 && Math.abs((x - a[0]) * uy - (y - a[1]) * ux) < 2.6; });
