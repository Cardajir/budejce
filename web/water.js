// Řeky, stoky a rybníky: hladina s proudem a vlnkami podle větru, jezy s pěnou, břehy, mola, loďky a ptáci na vodě.
// Toky, jezy a mola jsou z OSM, hladiny z výškopisu ČÚZK (tools/build_river.py). Druh břehu, schody, zábradlí u zdí, loďky, ptáci a rákos s balvany u hladiny (reeds.js) jsou odhad.
import {pause} from './pace.js';
import * as T from 'three';
import {blocks, cuts} from './lean.js';
import {DLAZ} from './ground.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {tiled, box, cyl} from './street.js';
import {nor4, freeGeo} from './mem.js';
import {places, reeds, stones, rocks} from './reeds.js';
import {sedge} from './park432.js';
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// Sklon vlnek od větru; stejný vzorec používá hladina i odrazy v post.js. p je poloha v metrech, w vítr, g jeho síla, D vzdálenost od oka.
export const WAVE = `// sklon plynulého šumu: v mřížce hodnot byly z odlesků slunce vidět čtverce
vec2 wg(vec2 i){float a=h1(mod(i,289.))*6.2832;return vec2(cos(a),sin(a));}
vec2 wv1(vec2 q){vec2 i=floor(q),f=q-i,u=f*f*f*(f*(f*6.-15.)+10.),v=30.*f*f*(f*(f-2.)+1.),a=wg(i),b=wg(i+vec2(1.,0.)),c=wg(i+vec2(0.,1.)),e=wg(i+1.);float x=dot(a,f),y=dot(b,f-vec2(1.,0.)),z=dot(c,f-vec2(0.,1.)),k=x-y-z+dot(e,f-1.);return -.62*(a+u.x*(b-a)+u.y*(c-a)+u.x*u.y*(a-b-c+e)+v*(u.yx*k+vec2(y,z)-x));}
vec2 wave(vec2 p,vec2 w,float g,float t,float D){vec2 d=normalize(w+vec2(.01,.02)),q=vec2(dot(p,d),dot(p,vec2(-d.y,d.x)));float k=.25+g*1.5;
 vec2 s=wv1(q*vec2(.62,.24)-vec2(t*.35,0.))*.022*smoothstep(520.,120.,D)+wv1(q.yx*vec2(.9,2.1)+vec2(t*.13,-t*1.1)).yx*.034*smoothstep(150.,30.,D)+mat2(.8,.6,-.6,.8)*wv1(q*mat2(.8,.6,-.6,.8)*vec2(5.6,3.7)-vec2(t*2.1,t*.3))*.03*smoothstep(42.,8.,D);s*=k;return vec2(s.x*d.x-s.y*d.y,s.x*d.y+s.y*d.x);}`;

// peřeje slalomového kanálu v Českém Vrbném podle leteckého snímku: [x, y, dosah, síla]
const RAPID = [[-1694, 4394, 6, .8], [-1696, 4380, 6, .95], [-1698, 4369, 8, .9], [-1700, 4357, 6, .95], [-1697, 4346, 5, .75], [-1694, 4329, 7, .85], [-1690, 4317, 5, .95], [-1683, 4308, 6, .9], [-1676, 4304, 6, .85], [-1660, 4298, 8, .7], [-1642, 4280, 5, .8], [-1600, 4211, 6, .55], [-1583, 4206, 8, .75], [-1566, 4206, 7, .6], [-1523, 4233, 6, .95]];
const rapid = (x, y) => { if (x > -1510 || x < -1710 || y < 4190) return 0; let m = 0; for (const [a, b, r, k] of RAPID) m = Math.max(m, k * (1 - sst(.3, 1, Math.hypot(x - a, y - b) / r / 1.35))); return m; };

export class River {
  constructor({J, W, B, decks, zat, patch, std, world, cells, U, u0, wet, mobile}) {
    Object.assign(this, {zat, wet, cells, W}); this.lv = decks.water.bind(decks); this.J = J; this.fine = (x, y) => decks.isFine(x, y);
    this.weirs = J.weir.map(([n, up, dn, dx, dy, p]) => { const h = up - dn, run = n.startsWith('Ji') ? 3 : 1 + h * 1.5; return {n, up, dn, dx, dy, p, h, run, far: n.startsWith('Ji') ? 39 : run + 2 + h * 4, x: (p[0] + p[p.length - 2]) / 2, y: (p[1] + p[p.length - 1]) / 2, r: Math.hypot(p[0] - p[p.length - 2], p[1] - p[p.length - 1]) / 2 + 102}; });
    decks.water = (x, y) => this.level(x, y); this.F = new Map(); for (const [v, p, z] of J.flow) if (!(p[0] == 361.6 && p[1] == -397.2 || p[0] == 336.3 && p[1] == -317.5)) /* stoka v zemi u pošty: její hladina nepatří k otevřenému korytu */ for (let i = 2; i < p.length; i += 2) { const s = [p[i - 2], p[i - 1], p[i], p[i + 1], v, z[i / 2 - 1], z[i / 2]]; for (let a = Math.floor((Math.min(s[0], s[2]) - 60) / 60); a <= (Math.max(s[0], s[2]) + 60) / 60; a++) for (let b = Math.floor((Math.min(s[1], s[3]) - 60) / 60); b <= (Math.max(s[1], s[3]) + 60) / 60; b++) { const k = a * 4096 + b; (this.F.get(k) || this.F.set(k, []).get(k)).push(s); } }
    this.group = new T.Group(); world.add(this.group); this.make = async () => { await this.surface(patch, std); await this.banks(patch, std, u0); await pause(); this.works(patch, std); await pause(); for (const m of this.group.children) freeGeo(m.geometry); this.life(patch, std, mobile); this.shore(patch, std, decks, B, mobile); };
  }
  // poloha vůči jezu: [po proudu, jak daleko za koncem, vzdálenost]
  at(w, x, y) { let m = 1e9, r = null; const p = w.p, e = p.length - 2; for (let i = 2; i <= e; i += 2) { const dx = p[i] - p[i - 2], dy = p[i + 1] - p[i - 1], l = Math.hypot(dx, dy) || 1, t = ((x - p[i - 2]) * dx + (y - p[i - 1]) * dy) / l, c = clamp(t, 0, l), o = i == 2 && t < 0 ? -t : i == e && t > l ? t - l : 0, d = Math.hypot(x - p[i - 2] - dx / l * c, y - p[i - 1] - dy / l * c), s = (x - p[i - 2] - dx / l * t) * w.dx + (y - p[i - 1] - dy / l * t) * w.dy; if (d < m) { m = d; r = [s, o, d]; } } return r; }
  near(x, y) { for (const w of this.weirs) if (Math.hypot(x - w.x, y - w.y) < w.r) return w; return null; }
  // hladina: v řece podle spádu toku, u jezu nad ním a pod ním rovná, jinde podle měření po 25 m
  level(x, y) { let v = this.lv(x, y); const f = this.flow(x, y); if (f[3] < 62) v = lerp(f[4], v ?? f[4], sst(48, 62, f[3])); const w = this.near(x, y); if (!w) return v; const [s, o, d] = this.at(w, x, y), k = (1 - sst(72, 100, d)) * (1 - sst(45, 65, o)); if (k <= 0) return v; const z = lerp(w.up, w.dn, sst(-.4, w.run, s)); return v == null ? z : lerp(v, z, k); }
  // pěna pod jezem 0 až 1
  foam(x, y) { const r = rapid(x, y); if (r > 0) return r; const w = this.near(x, y); if (!w) return 0; const [s, o] = this.at(w, x, y); if (s < -.6 || s > w.far + 40 || o > 3) return 0; const m = Math.min(.95, .62 + .09 * w.h); let f = s < w.run ? m - .35 + .35 * sst(-.6, w.run, s) : m * (1 - sst(w.run + 1, w.far, s)); f = Math.max(f, .3 * (1 - sst(w.run, w.far + 40, s))); if (w.n.startsWith('Ji')) for (const q of [27, 46]) f = Math.max(f, .8 * Math.exp(-(((s - q) / 3) ** 2))); return f; }
  flow(x, y) { let m = 1e9, r = null; for (const s of this.F.get(Math.floor(x / 60) * 4096 + Math.floor(y / 60)) || []) { const dx = s[2] - s[0], dy = s[3] - s[1], l = dx * dx + dy * dy || 1, t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / l, 0, 1), d = Math.hypot(x - s[0] - dx * t, y - s[1] - dy * t); if (d < m) { m = d; const q = Math.sqrt(l); r = [dx / q, dy / q, s[4], lerp(s[5], s[6], t)]; } } return r ? [r[0], r[1], r[2] * (1 - sst(45, 62, m)), m, r[3]] : [0, 0, 0, 99, 0]; }

  async surface(patch, std) {
    const p = this.W.p, P = [], F = [], at = (x, y) => { const f = this.flow(x, y), o = this.foam(x, y), v = Math.min(1, f[2] * (1 + 2.5 * o)); return [x, this.level(x, y) ?? this.zat(x, y) - 1.1, -y, f[0] * v * 127, -f[1] * v * 127, o * 127]; }, put = q => { P.push(q[0], q[1], q[2]); F.push(q[3], q[4], q[5], 0); }, SAME = new Map();
    for (let i = 0; i < p.length; i += 6) {
      if (i % 600 == 0) await pause();
      const q = [0, 1, 2].map(k => [p[i + k * 2] / 100, p[i + k * 2 + 1] / 100]), cx = (q[0][0] + q[1][0] + q[2][0]) / 3, cy = (q[0][1] + q[1][1] + q[2][1]) / 3, w = this.near(cx, cy), a = w && this.at(w, cx, cy); let n = 1;
      if (a && a[2] < w.far + 14 && a[1] < 20) { const e = Math.max(...q.map((v, k) => Math.hypot(v[0] - q[(k + 1) % 3][0], v[1] - q[(k + 1) % 3][1]))); n = Math.ceil(e / (a[2] < 18 + w.run ? 2 : 5)); }
      if (rapid(cx, cy) > 0) n = Math.max(n, Math.ceil(Math.max(...q.map((v, k) => Math.hypot(v[0] - q[(k + 1) % 3][0], v[1] - q[(k + 1) % 3][1]))) / 2));
      if (n == 1) { for (let k = 0; k < 3; k++) { const e = p[i + k * 2] * 4194304 + p[i + k * 2 + 1]; let r = SAME.get(e); if (!r) SAME.set(e, r = at(...q[k])); put(r); } continue; }
      const L = [], X = (u, v) => put(L[u * (n + 1) + v] ??= at(q[0][0] + (q[1][0] - q[0][0]) * u / n + (q[2][0] - q[0][0]) * v / n, q[0][1] + (q[1][1] - q[0][1]) * u / n + (q[2][1] - q[0][1]) * v / n));
      for (let u = 0; u < n; u++) for (let v = 0; v < n - u; v++) { X(u, v); X(u + 1, v); X(u, v + 1); if (u + v < n - 1) { X(u + 1, v); X(u + 1, v + 1); X(u, v + 1); } }
    }
    const R = blocks(2500, [P, 3], [F, 4]);
    const g = new T.BufferGeometry(), n = P.length / 3, N = new Int8Array(n * 4); for (let i = 1; i < n * 4; i += 4) N[i] = 127; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('fl', new T.BufferAttribute(Int8Array.from(F), 4, true)); this.tris = n / 3;
    const m = patch(std({envMapIntensity: .58}), {k: 'wa', a: '3.-.45*fo_', vd: 'attribute vec4 fl;varying vec3 vF;', v: 'vF=fl.xyz;', fd: `varying vec3 vF;uniform vec2 wnd;uniform float gust;float fo_;${WAVE}`,
      // barva: hnědozelená hloubka, u břehu světlejší dno; pěna a šmouhy plynou s proudem ve dvou střídajících se vzorcích
      c: `vec2 q=(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz),p=vW.xz;float D=distance(vW,cameraPosition),sh=1.-smoothstep(.5,.93,textureLod(waterMap,q,1.3).r+(ns(p*.35)-.5)*.22),n0=ns(p*.021)*.6+ns(p*.07)*.4;
       vec3 c=mix(vec3(.03,.038,.022),vec3(.043,.049,.027),n0);c=mix(c,vec3(.085,.078,.045)*(.75+.5*ns(p*1.9)),sh*.75);
       float h=fract(time*.2),k=abs(2.*h-1.);vec2 a=p-vF.xy*h*7.,b=p-vF.xy*fract(h+.5)*7.+9.;
       #define FP(z) (ns(z*.8)*.45+ns(z*2.9)*.33+ns(z*9.5)*mix(.22,.1,smoothstep(20.,90.,D)))
       fo_=0.;if(vF.z>.02){float f=mix(FP(a),FP(b),k);fo_=smoothstep(.0,.3,f-.86+vF.z*.74);}
       c=mix(c,vec3(.62,.65,.63),fo_*.9);diffuseColor.rgb=c;xR=mix(mix(.07,.22,smoothstep(40.,900.,D)),.85,fo_);xE=vec3(1.,.66,.34)*texture2D(lampMap,q).r*night*.07+c*(1.-fo_)*(sunC*.13+.3*(1.-night));`,
      n: `{float D=distance(vW,cameraPosition);vec2 p=vW.xz,s=wave(p,wnd,gust,time,D);float v=length(vF.xy);if(v>.02&&D<220.){float h=fract(time*.2),k=abs(2.*h-1.);s+=mix(wv1((p-vF.xy*h*7.)*1.25),wv1((p-vF.xy*fract(h+.5)*7.+9.)*1.25),k)*(.018+.07*vF.z)*smoothstep(.02,.35,v)*smoothstep(220.,40.,D);}
       vec2 e=fwidth(s);roughnessFactor=min(.6,sqrt(roughnessFactor*roughnessFactor+dot(e,e)*6.));normal=normalize((viewMatrix*vec4(normalize(vec3(s.x,1.,s.y)),0.)).xyz);}`}); this.group.add(...cuts(g, m, R));
  }

  // ---------- břehy: 0 kamenná zeď, 1 dlážděný svah, 2 kamenný zához řeky, 3 hlinitý břeh rybníka
  async banks(patch, std, u0) {
    const {rl, rp} = this.W, P = [], N = [], K = [], z0 = this.zat, W = (x, y) => this.level(x, y) ?? z0(x, y) - 1.1; this.runs = []; this.spots = []; this.lip = []; this.edge = []; let o = 0, stair = 40;
    const quad = (a, b, c, d, n, k, h) => { if (k == 4) { const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - b[0], d[1] - b[1], d[2] - b[2]]; let q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const L = (Math.hypot(...q) || 1) * (q[1] < 0 ? -1 : 1); n = q.map(e => e / L); }
      const e = [0, 1, 2].map(i => b[i] - a[i]), f = [0, 1, 2].map(i => c[i] - a[i]), o = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2] < 0 ? [2, 1, 0, 3, 2, 0] : [0, 1, 2, 0, 2, 3];   // lícem po směru normály, jinak ji oboustranný materiál otočí
      o.forEach(i => { P.push(...[a, b, c, d][i]); N.push(...n); K.push(k, clamp((h[[0, 1, 2, 5][i]] + .5) * 40, 0, 255), 0, 0); }); };
    const quay = (x, y) => this.J.quay.some(q => { for (let i = 2; i < q.length; i += 2) { const dx = q[i] - q[i - 2], dy = q[i + 1] - q[i - 1], t = clamp(((x - q[i - 2]) * dx + (y - q[i - 1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (Math.hypot(x - q[i - 2] - dx * t, y - q[i - 1] - dy * t) < 7) return true; } return false; });
    for (const l of rl) {
      await pause(); const R = []; for (let i = 0; i < l; i++) { const a = o + i, b = o + (i + 1) % l, ax = rp[a * 2] / 100, ay = rp[a * 2 + 1] / 100, bx = rp[b * 2] / 100, by = rp[b * 2 + 1] / 100, L = Math.hypot(bx - ax, by - ay); if (L < .05) continue; const s = Math.max(1, Math.ceil(L / (this.fine((ax + bx) / 2, (ay + by) / 2) ? 6 : 20))); for (let k = 0; k < s; k++) R.push({x: lerp(ax, bx, k / s), y: lerp(ay, by, k / s), n: [(by - ay) / L, -(bx - ax) / L], L: L / s}); }
      o += l; const n = R.length; if (n < 3) continue;
      for (let i = 0; i < n; i++) { const r = R[i], q = R[(i + n - 1) % n].n; let x = r.n[0] + q[0], y = r.n[1] + q[1], m = Math.hypot(x, y); if (m < .3) { x = r.n[0]; y = r.n[1]; m = 1; } x /= m; y /= m; const f = 1 / Math.max(.65, x * r.n[0] + y * r.n[1]); r.m = [x * f, y * f]; r.w = W(r.x, r.y); r.h = z0(r.x, r.y); r.t = Math.max(r.h, z0(r.x + r.m[0] * 1.3, r.y + r.m[1] * 1.3), r.w + .12); r.i = z0(r.x + r.m[0] * 3.4, r.y + r.m[1] * 3.4); }
      // vyhladit korunu, jinak se vlní podle šestimetrové sítě
      for (let k = 0; k < 3; k++) { const t = R.map(r => r.t); R.forEach((r, i) => { r.t = Math.max(r.h, .5 * t[i] + .25 * (t[(i + 1) % n] + t[(i + n - 1) % n])); }); }
      for (const r of R) { const f = this.flow(r.x, r.y), c = Math.hypot(r.x - 60, r.y + 60), h = r.t - r.w; r.v = f[2]; r.k = f[2] <= 0 ? 3 : h > .8 && (c < 480 && r.x > -226 || f[2] == .3 && r.y > -700 && c < 1400 || quay(r.x, r.y)) || f[2] == .3 && c < 480 && r.x > -226 ? 0 : f[2] != .3 && c < 1700 && h > .35 ? 1 : 2; r.c = c; }
      for (let i = 0; i < n; i++) if (R[i].k != R[(i + 1) % n].k && R[i].k != R[(i + n - 1) % n].k) R[i].k = R[(i + 1) % n].k;
      let run = null; for (let i = 0; i < n; i++) {
        const a = R[i], b = R[(i + 1) % n], k = a.k, V = (r, off, z) => [r.x + r.m[0] * off, z, -(r.y + r.m[1] * off)], ha = a.t - a.w, hb = b.t - b.w, nx = a.n[0], ny = a.n[1], g = q => z0(q.x + q.m[0] * 3.4, q.y + q.m[1] * 3.4) + .03;
        if (k == 0) {
          quad(V(a, -.25, a.w - .8), V(b, -.25, b.w - .8), V(b, -.25, b.t), V(a, -.25, a.t), [-nx, .1, ny], 0, [-.5, -.5, hb, -.5, hb, ha]); quad(V(a, -.31, a.t + .02), V(b, -.31, b.t + .02), V(b, .42, b.t + .02), V(a, .42, a.t + .02), [0, 1, 0], 5, [hb, hb, hb, hb, hb, hb]); quad(V(a, -.31, a.t - .16), V(b, -.31, b.t - .16), V(b, -.31, b.t + .02), V(a, -.31, a.t + .02), [-nx, .1, ny], 5, [ha, hb, hb, ha, hb, ha]);
          quad(V(a, .42, a.t), V(b, .42, b.t), V(b, 3.4, g(b)), V(a, 3.4, g(a)), [0, 1, 0], 4, [9, 9, 9, 9, 9, 9]);
          if (a.c < 1000 && ha > 1.1) { if (!run) this.runs.push(run = [a]); run.push(b); } else run = null;
          for (const [r, o] of [[a, R[(i + n - 1) % n]], [b, b]]) if (o.k) { const h = r.t - r.w, s = -Math.min(h + .5, 4); quad(V(r, s, r.w - .4), V(r, .42, r.w - .8), V(r, .42, r.t), V(r, 0, r.t), [r == a ? ny : -ny, 0, r == a ? nx : -nx], 0, [-.4, -.5, h, -.4, h, h]); }   // čelo na konci zdi
          stair += a.L; if (stair > 170 && a.L > 4.5 && ha > .9 && ha < 3.6 && a.c < 700 && this.wet(a.x - nx * 3, a.y - ny * 3)) { stair = 0; this.steps(quad, a, b); }
        } else {
          run = null; const S = k == 1 ? 1.35 : 1, ea = -Math.min(ha * S + .5, 4), eb = -Math.min(hb * S + .5, 4), A = [-nx * .75, .65, ny * .75];
          quad(V(a, ea, a.w - .4), V(b, eb, b.w - .4), V(b, 0, b.t + .02), V(a, 0, a.t + .02), A, k, [-.4, -.4, hb, -.4, hb, ha]); quad(V(a, 0, a.t + .02), V(b, 0, b.t + .02), V(b, 3.4, g(b)), V(a, 3.4, g(a)), [0, 1, 0], 4, [9, 9, 9, 9, 9, 9]);
        }
        if (k > 1 && a.L > 1.5 && Math.hypot(a.x, a.y) < 3300) { const e = Math.min(ha + .5, 4) * ha / (ha + .42); this.edge.push([a.x - nx * e, a.y - ny * e, nx, ny, a.L, a.w, a.v <= 0, a.v <= 0 || a.c > 900]); }   // místo, kde svah protíná hladinu
        if (k == 1 && a.L > 1.5) this.lip.push([a.x, a.y, nx, ny, a.L, a.t, false, b.t]);   // travnatá hrana nad dlážděným svahem
        if (a.c < 2300 && a.L > 3) this.spots.push([a.x - nx * 6.5, a.y - ny * 6.5, a.w, Math.atan2(ny, nx)]);
      }
    }
    const R = blocks(2500, [P, 3], [N, 3], [K, 4]);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', nor4(N.map(v => v), 100)); g.setAttribute('kd', new T.BufferAttribute(Uint8Array.from(K), 4)); this.bt = P.length / 9;
    const m = patch(std({side: T.DoubleSide}), {k: 'bk', b: 1, u: u0, vd: 'attribute vec4 kd;flat varying float vK;varying float vH;varying vec3 vM;', v: 'vK=kd.x;vH=kd.y/40.-.5;vM=normal;', fd: 'flat varying float vK;varying float vH;varying vec3 vM;' + DLAZ, c: `
      float D=distance(vW,cameraPosition),h=vH,g_,b_=0.;vec2 t=normalize(vec2(-vM.z,vM.x)+1e-4),w=vec2(dot(vW.xz,t),vW.y);float px=max(fwidth(w.x),fwidth(w.y))+.001,nr=smoothstep(.12,.02,px);vec3 c;xS=0.;
      vec3 gr=mix(orto(vW),D<480.?gnd(vW,D,g_,b_):vec3(0.),1.-smoothstep(110.,480.,D));
      if(vK<.5){vec2 q=vec2(w.x/.72,w.y/.36);q.x+=.5*mod(floor(q.y),2.)+.35*h1(vec2(floor(q.y),3.));vec2 f=abs(fract(q)-.5)*vec2(.72,.36);float j=smoothstep(.012,.03,min(.36-f.x,.18-f.y)+(ns(w*9.)-.5)*.02),e=h1(floor(q));
        c=mix(vec3(.27,.26,.235),vec3(.19,.187,.178),e)*(.8+.35*ns(w*vec2(5.,7.)));c=mix(c,mix(c,vec3(.11,.1,.085),.75),(1.-j)*nr);c*=1.-.35*smoothstep(.5,.85,ns(vec2(w.x*1.3,w.y*.18)));c=mix(c,vec3(.09,.1,.05),.55*smoothstep(.55,.8,ns(w*.7+4.)));xB=(j*.02+e*.008)*nr;}
      else if(vK>4.5){float n=ns(vW.xz*2.3),gn=ns(mod(vW.xz,53.)*23.)*.5+ns(mod(vW.xz,53.)*71.)*.5;c=vec3(.33,.32,.3)*(.7+.4*n)*(.9+.18*h1(vec2(floor(w.x/1.4+.5),3.)))*mix(1.,.72+.56*gn,nr)*(1.-.45*smoothstep(.009,.004,abs(fract(w.x/1.4)-.5))*nr);c=mix(c,vec3(.14,.15,.085),.5*smoothstep(.6,.8,ns(vW.xz*1.1+7.)*.7+gn*.3));xB=gn*.003*nr;}
      else if(vK>3.5){c=gr;float dl=dlaz(vec2(vW.x,-vW.z),0.);if(dl>0.){vec2 q=abs(fract(vW.xz*2.2)-.5);c=vec3(.215,.212,.203)*(.62+.45*ns(vW.xz*3.)+.35*ns(vW.xz*17.))*(1.-.35*smoothstep(.45,.49,max(q.x,q.y))*nr);}}   // Zátkovo nábřeží je dlážděné až ke zdi
      else if(vK<1.5){float sl=length(vec2(dot(vW.xz,vec2(-t.y,t.x)),vW.y));vec2 q=vec2(w.x,h*1.65)/.42+(vec2(ns(w*1.7),ns(w*1.7+5.))-.5)*.9;q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);float e=h1(floor(q)),j=smoothstep(.5,.4,max(f.x,f.y));c=mix(vec3(.33,.32,.29),vec3(.23,.225,.21),e)*(.8+.35*ns(w*6.));vec3 gj=mix(vec3(.12,.11,.08),gr,.6);c=mix(c,gj,(1.-j)*mix(.45,1.,nr)*.8);float ov=smoothstep(.45,.75,ns(vec2(w.x*.5,h*1.4))*.6+h*.22);c=mix(c,gr,ov);xB=(j*.03+e*.012)*nr*(1.-ov);}
      // zához: nestejně velké lomové kameny, každý jinak nakloněný a shora osvětlený, ve spárách tma, hlína a tráva
      else{w.x=mod(w.x,97.);vec2 z=vec2(w.x,h*1.4);z+=(vec2(ns(z*2.6),ns(z*2.6+9.))-.5)*.32;vec2 q=z*(vK<2.5?3.3:4.8),i=floor(q),f=fract(q),mr=vec2(0.);float m=9.,m2=9.,e=0.,e2=0.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 o=vec2(float(a),float(b)),r=o+.1+.8*vec2(h1(i+o),h1(i+o+7.))-f;float s=h1(i+o+3.),d=length(r)-.3*s;if(d<m){m2=m;m=d;mr=r;e=s;e2=h1(i+o+11.);}else m2=min(m2,d);}float gp=m2-m+(ns(w*17.)-.5)*.09,j=smoothstep(.02,.15,gp),top=(vK<2.5?.75:.22)+.7*(ns(w*.5)-.4)+.5*(ns(w*2.7)-.5)-.25*(1.-j)*nr,an=e2*6.283,gn=ns(w*13.)*.5+ns(w*41.)*.5;
        c=mix(vec3(.25,.24,.222),vec3(.115,.112,.105),e2);c=mix(c,vec3(.2,.17,.13),step(.8,fract(e*7.))*.6);c*=(.62+.7*gn)*mix(1.,(.92+.5*dot(-mr,vec2(cos(an),sin(an))))*(.95-.45*mr.y)*(.22+.78*j),mix(.35,1.,nr));c=mix(c,mix(vec3(.05,.045,.035),gr*.7,step(.5,ns(w*1.3+3.))),(1.-smoothstep(-.02,.06,gp))*.8*nr);if(vK>2.5)c=mix(c,vec3(.15,.12,.08)*(.7+.6*gn),.75);float ov=smoothstep(top-.1,top+.1,h+(gn-.5)*.3);c=mix(c,gr,ov);xB=(smoothstep(0.,.4,gp)*.05+dot(-mr,vec2(cos(an),sin(an)))*.05+gn*.012)*nr*(1.-ov);}
      // mokrý a zelený pruh nad hladinou
      if(vK<3.5||vK>4.5){float wl=h+(ns(w*vec2(1.7,3.))-.5)*.12;c=mix(c,c*vec3(.55,.62,.4)+vec3(0.,.004,0.),1.-smoothstep(.12,.55,wl));c*=mix(.42,1.,smoothstep(.02,.14,wl));xR=mix(vK>.5&&vK<4.5?.8:.6,.92,smoothstep(.02,.16,wl));}
      xR=mix(xR,min(xR,.4),wet);c*=mix(1.,.75,wet);float up=smoothstep(.35,.7,normalize(vM).y);diffuseColor.rgb=mix(c,vec3(.86,.89,.93),snow*max(up,vK>.5?.55:0.)*smoothstep(.1,.35,h)*.9);xE=diffuseColor.rgb*lampL(0.)*1.3;`}); this.group.add(...cuts(g, m, R));
  }
  // kamenné schody ke hladině podél zdi
  steps(quad, a, b) {
    const L = a.L, tx = (b.x - a.x) / L, ty = (b.y - a.y) / L, nx = a.n[0], ny = a.n[1], h = a.t - a.w - .05, n = Math.ceil(h / .19), st = Math.min(.3, (L - .3) / n), H = (s, d, z) => [a.x + tx * s - nx * d, z, -(a.y + ty * s - ny * d)], f = [-nx, .1, ny], e = [-tx, .1, ty], w = 1.15; a.cut = 1;
    for (let i = 0; i < n; i++) { const z = a.t - i * h / n, s0 = i * st + .1, s1 = s0 + st, q = z - a.w, hh = [q, q, q, q, q, q]; quad(H(s0, 0, z), H(s0, w, z), H(s1, w, z), H(s1, 0, z), [0, 1, 0], 5, hh); quad(H(s1, 0, z - h / n), H(s1, w, z - h / n), H(s1, w, z), H(s1, 0, z), [tx, .1, -ty], 5, hh); quad(H(s0, w, a.w - .8), H(s1, w, a.w - .8), H(s1, w, z), H(s0, w, z), f, 0, [-.5, -.5, q, -.5, q, q]); }
    quad(H(.1, 0, a.w - .8), H(.1, w, a.w - .8), H(.1, w, a.t), H(.1, 0, a.t), e, 0, [-.5, -.5, h, -.5, h, h]);
  }
  // zábradlí na korunách zdí tam, kde ho mapa nemá; vrací záznamy pro furniture()
  rails(B) {
    const G = new Set(), key = (x, y) => Math.round(x / 4) * 8192 + Math.round(y / 4); for (const [k, , p] of B) for (let i = 2; i < p.length; i += 2) { const L = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]), n = Math.ceil(L / 3); for (let q = 0; q <= n; q++) G.add(key(lerp(p[i - 2], p[i], q / n), lerp(p[i - 1], p[i + 1], q / n))); }
    const has = (x, y) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (G.has(key(x + i * 4, y + j * 4))) return true; return false; }, out = [];
    for (const r of this.runs) for (let i = 1; i < r.length; i++) { const a = r[i - 1], b = r[i], L = Math.hypot(b.x - a.x, b.y - a.y); if (L < .4 || has((a.x + b.x) / 2, (a.y + b.y) / 2)) continue; const s = a.cut ? Math.min(.45, 1.5 / L) : 0, X = t => lerp(a.x + a.m[0] * .2, b.x + b.m[0] * .2, t), Y = t => lerp(a.y + a.m[1] * .2, b.y + b.m[1] * .2, t); out.push([4, 1.05, [X(s), Y(s), X(1), Y(1)], (x, y) => lerp(a.t, b.t, clamp(((x - X(0)) * (X(1) - X(0)) + (y - Y(0)) * (Y(1) - Y(0))) / ((X(1) - X(0)) ** 2 + (Y(1) - Y(0)) ** 2), 0, 1)) + .02]); }
    this.runs = null; G.clear(); return out;
  }

  // ---------- jezy a mola
  works(patch, std) {
    const G = [], CO = 0x8b8a83, DK = 0x5b5e5e, WO = 0x86683f; this.docks = [];
    // kvádr mezi dvěma body půdorysu
    const bar = (x0, y0, x1, y1, w, a, b, c) => { const L = Math.hypot(x1 - x0, y1 - y0), g = box(L, b - a, w, 0, 0, 0, c); g.rotateY(Math.atan2(y1 - y0, x1 - x0)); g.translate((x0 + x1) / 2, (a + b) / 2, -(y0 + y1) / 2); G.push(g); }, post = (x, y, r, a, b, c) => { const g = cyl(r, b - a, 0, 0, 0, c, 12); g.translate(x, (a + b) / 2, -y); G.push(g); };
    for (const w of this.weirs) {
      const p = w.p, e = p.length, J = w.n.startsWith('Ji'), T0 = (x, y, d) => [x + w.dx * d, y + w.dy * d];
      if (J) {   // Jiráskův jez: tři pilíře, stavidla a obslužná lávka podle leteckého snímku
        const X = t => lerp(p[0], p[e - 2], t), Y = t => lerp(p[1], p[e - 1], t); for (const t of [.03, .47, .97]) { const a = T0(X(t), Y(t), -4.5), b = T0(X(t), Y(t), 7); bar(...a, ...b, 2.6, w.dn - 2.5, w.up + 2.1, CO); post(...a, 1.3, w.dn - 2.5, w.up + 2.1, CO); post(...b, 1.3, w.dn - 2.5, w.up + 1.2, CO); }
        const q = [...T0(X(-.01), Y(-.01), -1.4), ...T0(X(1.01), Y(1.01), -1.4)]; bar(...q, 1.9, w.up + 2.1, w.up + 2.42, CO); for (const d of [-2.3, -.5]) { const a = T0(X(-.01), Y(-.01), d), b = T0(X(1.01), Y(1.01), d); for (const z of [2.95, 3.45]) bar(...a, ...b, .05, w.up + z, w.up + z + .05, DK); for (let t = 0; t <= 1.001; t += 1 / 30) post(lerp(a[0], b[0], t), lerp(a[1], b[1], t), .03, w.up + 2.4, w.up + 3.5, DK); }
        for (const [a, b] of [[.05, .45], [.49, .95]]) bar(...T0(X(a), Y(a), .1), ...T0(X(b), Y(b), .1), .35, w.up - .9, w.up + .02, DK);
        bar(-547, 143, -569, 219, 1.4, w.dn - 2.5, w.dn + 1.8, CO); bar(-484, 162, -487, 188, 1.6, w.dn - 2.5, w.dn + 2.4, CO); bar(-484, 159, -468, 108, 2, w.up - 3, w.up + .8, CO);
      } else { for (let i = 2; i < e; i += 2) bar(p[i - 2], p[i - 1], p[i], p[i + 1], .7, w.dn - 1, w.up - .04, CO); if (w.r > 110) for (const i of [0, e - 2]) bar(...T0(p[i], p[i + 1], -3), ...T0(p[i], p[i + 1], w.run + 2), 1.1, w.dn - 2, w.up + .7, CO); }
    }
    for (const [poly, p] of this.J.pier) {
      let cx = 0, cy = 0, n = p.length / 2; for (let i = 0; i < p.length; i += 2) { cx += p[i] / n; cy += p[i + 1] / n; } if (!this.wet(cx, cy) && !this.wet(p[0], p[1]) && !this.wet(p[p.length - 2], p[p.length - 1])) continue; const z = (this.level(cx, cy) ?? this.zat(cx, cy) - .6) + .5;
      if (!poly) for (let i = 2; i < p.length; i += 2) bar(p[i - 2], p[i - 1], p[i], p[i + 1], 1.8, z - .16, z, WO);
      else { const s = new T.Shape(); s.moveTo(p[0], p[1]); for (let i = 2; i < p.length - 2; i += 2) s.lineTo(p[i], p[i + 1]); const g = new T.ExtrudeGeometry(s, {depth: .18, bevelEnabled: false}); g.rotateX(-Math.PI / 2); g.translate(0, z - .18, 0); const c = new T.Color(WO), k = g.attributes.position.count, C = new Float32Array(k * 3); for (let i = 0; i < k; i++) c.toArray(C, i * 3); g.setAttribute('color', new T.BufferAttribute(C, 3)); G.push(g); }
      for (let i = 0; i < p.length; i += 2) if (this.wet(p[i], p[i + 1])) post(lerp(p[i], cx, .06), lerp(p[i + 1], cy, .06), .09, z - 2.5, z + (i % 4 ? .02 : .45), DK); this.docks.push([cx, cy, z - .5, p]);
    }
    const g = mergeGeometries(G.map(q => { q = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(k)) q.deleteAttribute(k); return q; })), m = new T.Mesh(g, patch(std({vertexColors: true}), {k: 'wo', c: `vec3 c=diffuseColor.rgb;vec2 w=vec2(vW.x+vW.z,vW.y);if(c.r>c.b*2.){float j=smoothstep(.44,.5,abs(fract(dot(vW.xz,vec2(.8,.6))/.15)-.5))*smoothstep(.1,.02,fwidth(vW.x)+fwidth(vW.z));c=mix(c,vec3(dot(c,vec3(.33))),.45)*(.75+.4*ns(vW.xz*3.))*(1.-.6*j);}else c*=(.7+.4*ns(vW.xz*.7+vW.y))*(1.-.35*smoothstep(.55,.8,ns(vec2(w.x*1.4,w.y*.2))));c*=mix(1.,.72,wet);diffuseColor.rgb=mix(c,vec3(.85,.88,.92),snow*.5*smoothstep(.3,.7,ns(vW.xz*1.1)));xE=diffuseColor.rgb*lampL(1.)*1.2;`})); m.castShadow = m.receiveShadow = true; this.group.add(m);
  }

  // ---------- loďky u mol a ptáci (odhad)
  life(patch, std, mobile) {
    const mat = patch(std({vertexColors: true}), {k: 'bo', vd: 'uniform float time;', v: 'transformed.y+=.025*sin(time*1.4+instanceMatrix[3].x);transformed.y+=position.x*.02*sin(time*.9+instanceMatrix[3].z);', c: 'xR=.5;xE=diffuseColor.rgb*lampL(.5);'}), boats = [[], []];
    // loďka nesmí ležet v mole ani se ho dotýkat
    const clash = (p, x, y) => { let c = false; for (let i = 2; i < p.length; i += 2) { const [ax, ay, bx, by] = [p[i - 2], p[i - 1], p[i], p[i + 1]], dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (Math.hypot(x - ax - dx * t, y - ay - dy * t) < 1.1) return true; if (ay > y != by > y && x < ax + (y - ay) / (by - ay) * dx) c = !c; } return c; };
    this.docks.forEach(([x, y, z, p], j) => { if (Math.hypot(x, y) > 2600) return; let n = 0; for (let i = 2; i < p.length && n < 2; i += 2) { const L = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) || 1; if (L < 3) continue; const a = Math.atan2(p[i + 1] - p[i - 1], p[i] - p[i - 2]), mx = (p[i] + p[i - 2]) / 2, my = (p[i + 1] + p[i - 1]) / 2; for (const s of [1, -1]) { const X = mx - Math.sin(a) * 1.7 * s, Y = my + Math.cos(a) * 1.7 * s; if (!this.wet(X, Y) || !this.wet(mx - Math.sin(a) * 4 * s, my + Math.cos(a) * 4 * s) || Math.hypot(X - x, Y - y) < 1.6 || [-1.6, 0, 1.6].some(u => clash(p, X + Math.cos(a) * u, Y + Math.sin(a) * u))) continue; boats[(j + n) % 3 ? 0 : 1].push([X, Y, z, a, j * 3 + n]); n++; break; } } });
    // pramice: průřez se k přídi zužuje a zvedá
    const hull = (L, W, H, c, cin) => { const S = 8, P = [], C = [], A = new T.Color(c), B = new T.Color(cin), q = i => { const t = i / S, w = W / 2 * Math.pow(Math.sin(Math.PI * (.2 + t * .8)), .7), y = .12 * t * t; return [[(t - .5) * L, H + y, w], [(t - .5) * L, -.12 + y, w * .6], [(t - .5) * L, -.12 + y, -w * .6], [(t - .5) * L, H + y, -w]]; }, put = (a, b, d, e, k) => { for (const v of [a, b, d, a, d, e]) { P.push(...v); C.push(k.r, k.g, k.b); } }; for (let i = 0; i < S; i++) { const a = q(i), b = q(i + 1); for (let k = 0; k < 3; k++) { put(a[k], a[k + 1], b[k + 1], b[k], A); const s = v => [v[0], v[1] + (k == 1 || v[1] < H * .5 ? .1 : 0), v[2] * .9]; put(s(a[k + 1]), s(a[k]), s(b[k]), s(b[k + 1]), B); } } const e = q(0); put(e[3], e[2], e[1], e[0], A); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; };
    const flat = l => mergeGeometries(l.map(q => { q = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(k)) q.deleteAttribute(k); return q; }));
    const row = flat([hull(3.7, 1.35, .36, 0x2f5d46, 0x9b7a4c), box(.24, .04, 1.1, -.9, .26, 0, 0x9b7a4c), box(.24, .04, 1.2, .25, .26, 0, 0x9b7a4c)]), pedal = flat([box(2.7, .34, .42, 0, .05, .55, 0xe8e4d6), box(2.7, .34, .42, 0, .05, -.55, 0xe8e4d6), box(1.9, .08, .8, -.1, .2, 0, 0xc23b2e), box(.45, .1, 1.3, -.35, .45, 0, 0xc23b2e), box(.1, .5, 1.3, -.62, .7, 0, 0xc23b2e), box(.5, .3, .4, .55, .3, 0, 0xe8e4d6)]);
    this.boats = new T.Group(); this.group.add(this.boats); [row, pedal].forEach((g, i) => boats[i].length && this.boats.add(tiled(boats[i], g, mat, this.cells, mobile ? 260 : 420, (M, [x, y, z, a, s]) => { M.makeRotationY(a + (s % 2 ? Math.PI : 0)).setPosition(x, z + .1, -y); })));
    // přístav České Vrbné: stání po obou stranách mol podle leteckého snímku; v zimě jich zůstane jen pár pod plachtou
    const yacht = [[], []]; this.docks.forEach(([x, y, z, p], j) => { if (p.length != 4 || Math.hypot(x + 1470, y - 4200) > 70) return; const a = Math.atan2(p[3] - p[1], p[2] - p[0]); for (const s of [1, -1]) { const i = j * 2 + (s > 0), X = x - Math.sin(a) * 2.45 * s, Y = y + Math.cos(a) * 2.45 * s; if (rnd(i * 3 + 1) < .2 || [-3.1, 0, 3.1].some(u => !this.wet(X + Math.cos(a) * u, Y + Math.sin(a) * u))) continue; yacht[0].push([X, Y, z, a, i]); if (rnd(i * 7 + 2) < .35) yacht[1].push([X, Y, z, a, i]); } });
    if (yacht[0].length) { const wh = 0xd9dad6, H = [hull(6.2, 2.3, .8, wh, 0xb9b5a8), box(5, .06, 1.9, -.4, .5, 0, 0xb9b5a8)], cr = flat([...H, box(2.3, .62, 1.6, .5, .95, 0, wh), box(2.34, .28, 1.4, .5, 1.02, 0, 0x1e252b), box(1.8, .28, 1.64, .4, 1.02, 0, 0x1e252b), box(1.7, .06, 1.7, -1.1, 1.62, 0, 0x27466e), box(.05, .9, .05, -1.9, 1.15, .75, 0x9ea1a2), box(.05, .9, .05, -1.9, 1.15, -.75, 0x9ea1a2), box(.4, .8, .4, -3.15, .5, 0, 0x26282a)]), roof = new T.CylinderGeometry(.62, 1.2, 1, 4, 1).rotateY(Math.PI / 4).scale(2.6, .62, 1.12).translate(-.2, 1.1, 0), C = new Float32Array(roof.attributes.position.count * 3), tc = new T.Color(0x3b5a78); for (let i = 0; i < C.length; i += 3) tc.toArray(C, i); roof.setAttribute('color', new T.BufferAttribute(C, 3)); const cov = flat([...H, roof.toNonIndexed(), box(.4, .8, .4, -3.15, .5, 0, 0x26282a)]);
      this.laid = new T.Group(); this.group.add(this.laid); [[yacht[0], cr, this.boats], [yacht[1], cov, this.laid]].forEach(([l, g, to]) => l.length && to.add(tiled(l, g, mat, this.cells, mobile ? 260 : 420, (M, [x, y, z, a, s]) => { M.makeRotationY(a + (s % 3 ? Math.PI : 0)).setPosition(x, z + .1, -y); }))); }
    // ptáci plavou v malých kruzích
    const ball = (x, y, z, a, b, c, k, w = 7, h = 5) => { const g = new T.SphereGeometry(1, w, h).scale(a, b, c).translate(x, y, z), n = g.attributes.position.count, C = new Float32Array(n * 3), q = new T.Color(k); for (let i = 0; i < n; i++) q.toArray(C, i * 3); g.setAttribute('color', new T.BufferAttribute(C, 3)); return g; };
    const duck = (b, h, c, t) => flat([ball(0, .06, 0, .105, .085, .2, b), ball(0, .075, -.13, .08, .07, .08, c), ball(0, .13, -.17, .035, .08, .035, h, 5, 4), ball(0, .21, -.19, .045, .045, .058, h, 6, 4), ball(0, .2, -.255, .022, .01, .035, 0xc9a02c, 5, 3), ball(0, .1, .2, .035, .02, .06, t, 5, 3)]);
    const swan = flat([ball(0, .13, .05, .24, .19, .45, 0xe9e9e4, 9, 6), ball(0, .24, .45, .1, .06, .16, 0xe9e9e4, 6, 4), ball(0, .32, -.36, .06, .17, .07, 0xe9e9e4, 6, 5), ball(0, .56, -.35, .048, .17, .05, 0xe9e9e4, 6, 5), ball(0, .74, -.4, .055, .05, .09, 0xe9e9e4, 6, 4), ball(0, .72, -.51, .024, .018, .05, 0xc8641e, 5, 3)]);
    const bm = patch(std({vertexColors: true}), {k: 'du', vd: 'uniform float time;', v: '{float s=instanceMatrix[3].x*1.7+instanceMatrix[3].z,a=time*.07*sign(sin(s*9.))+s;bool b=sin(s*9.)<0.;vec3 q=transformed;if(b)q.xz=-q.xz;q.x+=1.6;transformed=vec3(q.x*cos(a)+q.z*sin(a),q.y+.012*sin(time*2.+s),-q.x*sin(a)+q.z*cos(a));}', c: 'xR=.8;xE=diffuseColor.rgb*lampL(.3);'}), B = [[], [], []];
    let last = [], n = 0; this.spots.forEach(([x, y, z, a], i) => { if (rnd(i) > .16 || Math.hypot(x, y) > 1900 || last.some(q => Math.hypot(q[0] - x, q[1] - y) < 85) || !this.wet(x, y) || !this.wet(x - Math.cos(a) * 4, y - Math.sin(a) * 4) || this.foam(x, y) > 0) return; last.push([x, y]); const sw = rnd(i + 5) > .8, m = sw ? 1 + (rnd(i + 2) * 2 | 0) : 2 + (rnd(i + 3) * 4 | 0); for (let k = 0; k < m; k++) { const X = x + (rnd(i * 7 + k) - .5) * 7, Y = y + (rnd(i * 5 + k + 3) - .5) * 7; if (this.wet(X, Y) && this.wet(X - 2.6, Y) && this.wet(X + 2.6, Y) && this.wet(X, Y - 2.6) && this.wet(X, Y + 2.6)) { B[sw ? 2 : k % 2].push([X, Y, this.level(X, Y) ?? z]); n++; } } }); this.birds = n;
    [duck(0x8d877c, 0x0f3b26, 0x3b2418, 0x1b1b1a), duck(0x6d5536, 0x5b4830, 0x614a2e, 0x4d3c28), swan].forEach((g, i) => B[i].length && this.group.add(tiled(B[i], g, bm, this.cells, (i == 2 ? 300 : 170) * (mobile ? .7 : 1), (M, [x, y, z]) => { M.makeTranslation(x, z, -y); }, false)));
    this.spots = this.docks = null;
  }
  // rákos ne u mol, jezů, mostů ani domů postavených u vody
  shore(patch, std, decks, B, mobile) {
    const S = stones(this.edge, mobile); this.group.add(rocks(S, patch, std, this.cells, mobile)); let O = places(this.edge, this.wet, (x, y) => this.foam(x, y) > 0 || decks.on(x, y, 3) || Math.hypot(x + 1201, y + 366.5) < 7 || this.J.pier.some(([, p]) => Math.hypot(p[0] - x, p[1] - y) < 14), mobile); this.group.add(sedge(this.edge.concat(this.lip), this.zat, (x, y) => this.foam(x, y) > 0 || decks.on(x, y, 1), patch, std, this.cells, mobile)); this.lip = this.edge = null; const G = new Set(), big = new Set(), hit = new Set(), key = (x, y, s) => Math.floor(x / s) * 8192 + Math.floor(y / s); for (const [x, y] of O) { G.add(key(x, y, 3)); big.add(key(x, y, 80)); }
    for (let i = 0, ri = 0, o = 0; i < B.nr.length; i++) { const X = B.c[i * 2] / 100, Y = B.c[i * 2 + 1] / 100; let on = false; for (let a = -1; a < 2 && !on; a++) for (let b = -1; b < 2; b++) if (big.has(key(X + a * 80, Y + b * 80, 80))) { on = true; break; } for (let r = 0; r < B.nr[i]; r++) { const l = B.rl[ri++]; if (on) for (let e = 0; e < l; e++) { const f = (e + 1) % l, ax = X + B.rp[(o + e) * 2] / 100, ay = Y + B.rp[(o + e) * 2 + 1] / 100, bx = X + B.rp[(o + f) * 2] / 100, by = Y + B.rp[(o + f) * 2 + 1] / 100, n = Math.ceil(Math.hypot(bx - ax, by - ay) / 2); for (let q = 0; q < n; q++) { const k = key(lerp(ax, bx, q / n), lerp(ay, by, q / n), 3); for (const d of [0, 1, -1, 8192, -8192]) if (G.has(k + d)) hit.add(k + d); } } o += l; } }
    O = O.filter(q => !hit.has(key(q[0], q[1], 3))); this.nr = O.length; if (O.length) this.group.add(reeds(O, patch, std, this.cells, mobile));
  }
  // loďky jen v sezóně
  set(m) { this.boats.visible = m > 3 && m < 11; if (this.laid) this.laid.visible = !this.boats.visible; }
}
