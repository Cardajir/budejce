// Světla v mokru a na našem kole. Odlesky lamp, světlometů, brzdových světel a semaforů na mokré vozovce počítá post.js z polohy
// nejbližších světel, takže se protáhnou ke kameře i tehdy, když samo světlo v záběru není. Síla světel je odhad.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const NG = 14;
export const glintU = () => ({gP: {value: Array.from({length: NG}, () => new T.Vector4())}, gC: {value: Array.from({length: NG}, () => new T.Vector3())}, gN: {value: 0}});
// w bod na vozovce, c kamera, n sklon hladiny, pu podíl louže (v té se světlo zrcadlí ostřeji a obraz v ní už je)
export const GLINT = `uniform vec4 gP[${NG}];uniform vec3 gC[${NG}];uniform int gN;
vec3 glint(vec3 w,vec3 c,vec3 n,float pu){vec3 E=normalize(c-w),s=vec3(0.);float nv=max(dot(n,E),.04),a=.017;for(int i=0;i<${NG};i++){if(i>=gN)break;vec3 l=gP[i].xyz-w;float d2=dot(l,l);l/=sqrt(d2);float nl=dot(n,l);if(nl<=0.)continue;
 vec3 h=normalize(l+E);float q=dot(n,h);q=q*q*(a-1.)+1.;s+=gC[i]*gP[i].w*min((.03+.97*pow(1.-max(dot(E,h),0.),5.))*a/(3.14*q*q)*.25*nl/max(max(nl,nv),.1)/(d2+1.),1.2);}return s*(1.-pu*.6);}`;
// světlomet našeho kola: nahoře ostře oříznutý kužel, zem svítí asi od 1,5 do 15 m, zdi a auta jen pod úrovní světla
export const BIKE = `uniform vec4 bkL;uniform vec3 bkD;
vec3 bikeL(vec3 n){if(bkL.w<.01)return vec3(0.);vec3 L=vW-bkL.xyz;float f=dot(L.xz,bkD.xz),d=length(L);if(f<.2||d>24.)return vec3(0.);float s=(L.x*bkD.z-L.z*bkD.x)/f,v=L.y/f-bkD.y,
 g=(exp(-s*s*11.)+.22*exp(-s*s*1.8))*smoothstep(.03,-.035,v)*smoothstep(-1.,-.3,v)*smoothstep(24.,10.,d)/(1.+d*d*.026);return vec3(1.,.95,.86)*bkL.w*1.65*g*mix(max(0.,-dot(n,L)/d),1.,smoothstep(.35,.75,n.y));}`;

// světla na kole: vpředu bílé, vzadu červené, svítí jen v noci a za šera
export class BikeLamp {
  constructor(U, g) {
    this.U = U;
  }
  set(g, h, slope) { const n = this.U.night.value, p = this.U.bkL.value; p.set(0, .8, .47, 1).applyMatrix4(g.matrixWorld); p.w = n; this.U.bkD.value.set(Math.cos(h), slope, -Math.sin(h)); }
  off() { this.U.bkL.value.w = 0; }
}

// vybírá nejsilnější světla v okolí; každé přibývá i ubývá plynule, za domem se neodráží
export class Glints {
  constructor(U, n) { this.U = U; this.n = n; this.S = []; this.near = []; this.k = 0; this.C = [[1, .09, .05], [1, .6, .05], [.1, 1, .42]]; }
  // e: {P a K lampy s podílem LED, cars, buses, heads, light, zat, solid}
  update(cam, dt, e) {
    const U = this.U, S = this.S, x = cam.position.x, y = -cam.position.z, z = cam.position.y; if (U.night.value < .05 || U.wet.value < .05 || !e.solid || z - e.zat(x, y) > 14) { S.length = U.gN.value = 0; return; }
    if (!this.at || Math.hypot(x - this.at[0], y - this.at[1]) > 4) { this.at = [x, y]; const l = this.near = [], P = e.P; for (let i = 0; i < P.length; i += 3) if (P[i + 1] > -800 && Math.abs(P[i] - x) < 90 && Math.abs(-P[i + 2] - y) < 90) { const k = (e.K?.[i / 3] ?? 0) / 255; l.push({id: 'l' + i, p: [P[i], -P[i + 2], P[i + 1]], c: [110, 72 + 28 * k, 36 + 48 * k]}); } }
    const jump = this.last && Math.hypot(x - this.last[0], y - this.last[1]) > 15 || !this.last; this.last = [x, y]; if (jump) S.length = 0;
    const d = cam.matrixWorld.elements, fx = -d[8], fy = d[10], fl = Math.hypot(fx, fy) || 1;
    if (jump || this.k++ % 6 == 0) {
      const L = []; const add = (q, far) => { const dx = q.p[0] - x, dy = q.p[1] - y, r = Math.hypot(dx, dy), f = (dx * fx + dy * fy) / fl; if (r > far || r < 1 || f < r * .3) return; L.push([(q.c[0] + q.c[1]) * (this.find(q.id) ? 1.3 : 1) / (r * r + 120), q, r]); };
      for (const q of this.near) add(q, 90); for (const [l, bus] of [[e.cars, 0], [e.buses, 1]]) for (const c of l || []) if (Math.abs(c.x - x) < 70 && Math.abs(c.y - y) < 70) add(this.car(c, bus, x, y), 70);
      for (let i = 0; i < (e.heads?.length || 0); i++) { const q = e.heads[i]; if (Math.abs(q[0] - x) + Math.abs(q[1] - y) < 80 && Math.cos(q[2]) * (q[0] - x) + Math.sin(q[2]) * (q[1] - y) > 3) add(this.head(q, i, e, x, y), 70); }
      L.sort((a, b) => b[0] - a[0]); for (const s of S) s.t = 0; let n = 0; for (const [, q, r] of L) { if (n >= this.n) break; if (this.hid(q, x, y, r, e)) continue; n++; const s = this.find(q.id); if (s) { s.q = q; s.t = 1; } else if (S.length < this.n) S.push({q, t: 1, v: jump ? 1 : 0}); }
    }
    const a = 1 - Math.exp(-dt * 5); let n = 0; for (let i = S.length; i--;) { const s = S[i]; s.v += (s.t - s.v) * a; if (!s.t && s.v < .02) S.splice(i, 1); } for (const s of S) { const q = s.q.o ? this.car(s.q.o, s.q.bus, x, y) : s.q.h ? this.head(s.q.h, s.q.i, e) : s.q; U.gP.value[n].set(q.p[0], q.h || !q.o ? q.p[2] : e.zat(q.p[0], q.p[1], q.o.h) + q.p[2], -q.p[1], s.v * U.night.value); U.gC.value[n++].set(...q.c); } U.gN.value = n;
  }
  find(id) { return this.S.find(s => s.q.id == id); }
  // k nám otočené auto svítí světlomety, od nás koncovými světly, při brzdění silněji
  car(o, bus, x, y) { const h = o.h, X = o.lx ?? o.x, Y = o.ly ?? o.y, C = Math.cos(h), N = Math.sin(h), l = bus ? 6 : 2.2, k = C * (x - X) + N * (y - Y) > 0, b = k ? 0 : clamp(o.brake || 0); return {id: o, o, bus, p: [X + C * (k ? l : -l), Y + N * (k ? l : -l), k ? .7 : .85], c: k ? [22, 20, 16.5] : [2.2 + 6 * b, .12 + .3 * b, .06 + .15 * b]}; }
  head(h, i, e) { const c = this.C[e.light(h[3].X, h[3].g)], s = e.light(h[3].X, h[3].g); return {id: 'h' + i, h, i, p: [h[0], h[1], (h.z ?? e.zat(h[0], h[1]) + .2) + h[4] - s * .3], c: c.map(v => v * 5)}; }
  hid(q, x, y, r, e) { const n = Math.ceil((r - 2.5) / 1.6); for (let i = 1; i <= n; i++) { const t = i * 1.6 / r; if (e.solid(x + (q.p[0] - x) * t, y + (q.p[1] - y) * t, .05)[2]) return true; } return false; }
}
const clamp = x => Math.min(1, Math.max(0, x));
