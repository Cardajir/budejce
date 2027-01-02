// Chodci: ilustrační, nikdo z nich není skutečný. Chodí po skutečných chodnících a cestách z mapy, počet je odhad
// podle hodiny, dne, počasí a vzdálenosti od centra. Přes ulici jdou na přechodech a v křižovatkách, až když nic nejede.
import * as T from 'three';
import {Rider} from './jezdec.js';
import {Figures, POSE} from './figures.js';
import {streetHalf} from './lanes.js';
import {Dogs, Prams} from './dogs.js';
import {doorAt} from './shop.js';
import {zebras, ahead, wait, loiter, react, flee, keep, same} from './crowd.js';

export const seeded = v => { let s = Math.floor(Math.abs(Math.sin(v)) * 2147483000) + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const turn = a => Math.atan2(Math.sin(a), Math.cos(a)), lim = (x, a, b) => Math.min(b, Math.max(a, x)), SQ = [16, -22];
// kolik lidí je venku podle hodiny: všední den a víkend (odhad)
const WORK = [.03, .015, .01, .01, .03, .12, .38, .75, .7, .6, .66, .78, .92, .85, .9, 1, 1, .88, .66, .46, .32, .22, .13, .07], FREE = [.08, .05, .03, .02, .02, .04, .1, .2, .38, .6, .78, .85, .8, .74, .82, .88, .84, .74, .6, .48, .38, .28, .2, .13];
// blízkost centra: osa náměstí, Lannova, nádraží
const center = (x, y) => { const t = lim((x * 1000 - y * 60) / 1003600, 0, 1), d = Math.hypot(x - t * 1000, y + t * 60); return Math.exp(-((d / 430) ** 2)); };
// širší centrum: po ulicích kolem něj chodí lidé do obchodů, škol a na vlak (odhad)
export const crowdAt = (x, y) => { const t = lim((x * 1000 - y * 60) / 1003600, 0, 1), d = Math.hypot(x - t * 1000, y + t * 60); return Math.max(Math.exp(-((d / 430) ** 2)), .4 * Math.exp(-((d / 1100) ** 2))); };

// velká sídliště [střed, poloměr]: po cestách mezi domy chodí víc lidí než na okraji města (odhad)
const HOME = [[-2650, 1100, 650], [-2150, 700, 450], [-1600, 2250, 480], [-1500, 1600, 330], [-700, 1650, 400]];
export const home = (x, y) => { let m = 0; for (const [a, b, r] of HOME) m = Math.max(m, Math.exp(-(((x - a) ** 2 + (y - b) ** 2) / r / r))); return m; };

// školy a velké obchody z mapy; kolik lidí je kolem a v kolik hodin, je odhad
export const SCHOOL = [[-673, 1296, 1], [-42, -966, 1], [172, -184, 0], [320, -475, 1], [1180, -1846, 1], [2062, -2770, 1], [-247, 339, 0], [-219, 333, 0], [-1, 1521, 0], [73, 1352, 0], [235, -150, 0], [222, 472, 1], [292, 1171, 0], [338, 358, 1]];
export const MALL = [[-835, -111], [-1804, 1678], [-1693, 2948], [-1649, 2811], [-1120, 1276], [965, -214], [686, -88], [1397, 360], [3012, -1627], [-120, 956]];
export const near1 = (L, x, y, r) => { let m = 0; for (const q of L) m = Math.max(m, Math.exp(-((q[0] - x) ** 2 + (q[1] - y) ** 2) / r / r)); return m; }, bell = (h, c, w) => Math.exp(-(((h - c) / w) ** 2));
export const pupils = h => Math.min(1, bell(h, 7.6, .4) + .45 * bell(h, 13.2, .9) + .25 * bell(h, 15.2, .7));
export const shopping = h => lim(Math.min(h - 7.5, 20.5 - h), 0, 1);

export class People {
  constructor(net, zat, patch, std, cap, stops) {
    this.zat = zat; this.cap = cap; this.list = []; this.R = net.roads; this.grid = new Map(); this.zeb = new Set((net.crossings || []).map(q => this.key(q[0], q[1]))); this.R.forEach((r, i) => this.reg(r[0], i));
    this.fig = new Figures(patch, std, cap < 100); this.fig.big = cap > 200; this.m = this.fig.group; this.stops = stops; const m = cap < 100; this.dogs = new Dogs(patch, std, m ? 8 : 20); this.prams = new Prams(patch, std, m ? 5 : 12); this.blob = blobs(m ? 90 : 220); this.m.add(this.dogs.mesh, this.prams.mesh, this.blob); this.sit = new Map(); this.play = new Map(); this.n = 0; this.shop = []; this.door = []; this.hour = 12;
  }
  key(x, y) { return Math.round(x * 10) * 1e6 + Math.round(y * 10); }
  reg(p, i) { for (let q = 0; q < p.length; q += 2) { const c = Math.floor(p[q] / 100) * 1000 + Math.floor(p[q + 1] / 100); let s = this.grid.get(c); if (!s) this.grid.set(c, s = []); if (s.at(-1) !== i) s.push(i); } }
  // zbytek města, až stojí: stěny domů, pevné překážky, cesty pro pěší, lampy, stromy a provoz
  link(e) {
    this.env = e; const r = e.roads, F = []; let o = 0; for (let q = 0; q < r.n.length; q++) { const n = r.n[q], c = r.c[q]; if (c > 9 && c < 15 && n > 1) { const p = new Float32Array(n * 2); for (let i = 0; i < n * 2; i++) p[i] = r.p[o * 2 + i] / 100; const f = [p, c]; f.up = r.b?.[q]; F.push(f); } o += n; }
    const n = this.R.length; this.R = this.R.concat(F); F.forEach((r, i) => this.reg(r[0], n + i)); this.px = null; this.list.length = 0;
  }
  // skutečná místa laviček [x, y, natočení] a hřišť [x, y]; kdo tam je, je odhad
  sites(bench, play) { const put = (m, l) => { for (const q of l || []) { const k = Math.floor(q[0] / 100) * 1000 + Math.floor(q[1] / 100); (m.get(k) || m.set(k, []).get(k)).push(q); } }; put(this.sit, bench); put(this.play, play); this.px = null; }
  // ---------- síť chodníků a cest
  // úseky v okolí s váhou podle druhu a polohy; součet vah je počet lidí ve špičce
  pick(x, y, R) {
    const seen = new Set(), S = [], W = []; let sum = 0; const n = Math.ceil(R / 100);
    for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const i of this.grid.get(Math.floor(x / 100 + a) * 1000 + Math.floor(y / 100 + b)) || []) {
      if (seen.has(i)) continue; seen.add(i); const r = this.R[i], c = r[1]; if (c < 2 || c == 8 || r[9]) continue; const p = r[0], f = center(p[0], p[1]), g = crowdAt(p[0], p[1]), w = c == 9 ? .02 + .27 * f : c < 5 ? .01 + .05 * g : c < 8 ? .007 + .05 * g : .006 + .005 * f + .007 * home(p[0], p[1]);
      for (let k = 0; k < p.length - 2; k += 2) { const l = Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]), mx = (p[k] + p[k + 2]) / 2, my = (p[k + 1] + p[k + 3]) / 2; if (Math.hypot(mx - x, my - y) > R + l / 2) continue; S.push(i, k); W.push(sum += l * w * this.pull(mx, my) * (ahead(this, mx, my) ? Math.hypot(mx - this.ex, my - this.ey) < 70 ? 2.8 : 2 : 1)); }
    }
    this.S = S; this.W = W; this.sum = sum; this.near = [...seen]; this.zbr = zebras(this, x, y, R);
  }
  // co lidi přitahuje: otevřené obchody a podniky, nákupní střediska a ráno školy
  pull(x, y) { let n = 0; for (const s of this.shop) if (Math.abs(s.x - x) < 28 && Math.abs(s.y - y) < 28) n++; const h = this.hour; return (1 + Math.min(1.5, n * .2)) * (1 + 1.6 * shopping(h) * near1(MALL, x, y, 130)) * (1 + (this.school ? 5 * pupils(h) * near1(SCHOOL, x, y, 170) : 0)); }
  // otevřené podniky v okolí a jejich dveře [x, y, normála od zdi, druh]; dveře jsou ve stejném poli výlohy, kde je kreslí shader
  trade(x, y, R) {
    const e = this.env; this.shop = []; this.door = []; if (!e?.shops) return; for (const s of e.shops) { if (Math.abs(s.x - x) > R || Math.abs(s.y - y) > R || !e.open(s)) continue; this.shop.push(s);
      if (s.dr === undefined) { s.dr = null; const b = e.bld, st = b.b.st[s.i] & 15; if (!b.own?.has(s.i) && !b.arc?.has(s.i) && !b.hall?.has(s.i) && st != 3 && st != 10) { const B = b.bays(s.i, s.e), k = B.q.findIndex(c => c && c.s == s.j && doorAt(c.pc, B.w * .42) != null); if (k >= 0) { const d = (k + .5) * B.w + doorAt(B.q[k].pc, B.w * .42) - b.all[s.j][2], X = s.x - s.ny * d - s.nx * .8, Y = s.y + s.nx * d - s.ny * .8; s.dr = [X, Y, s.nx, s.ny, s.t]; } } }
      if (s.dr && this.ok(s.dr[0] + s.nx, s.dr[1] + s.ny, .25)) this.door.push(s.dr); }
  }
  // někdo vyjde z obchodu a zařadí se na nejbližší chodník
  leave(x, y) {
    const d = this.door[Math.random() * this.door.length | 0]; if (!d || this.T - (d.at ?? -99) < 14 || Math.hypot(d[0] - x, d[1] - y) < 7) return; let b = null, m = 10; const [X, Y, nx, ny] = d, S = this.S;
    for (let a = 0; a < S.length; a += 2) { const p = this.R[S[a]][0], k = S[a + 1], u = p[k + 2] - p[k], v = p[k + 3] - p[k + 1], L = u * u + v * v || 1, t = lim(((X - p[k]) * u + (Y - p[k + 1]) * v) / L, 0, 1), px = p[k] + u * t - X, py = p[k + 1] + v * t - Y, q = Math.hypot(px, py); if (q < m && px * nx + py * ny > .5) { m = q; b = [S[a], k, t]; } } if (!b) return; d.at = this.T;
    const fw = Math.random() < .5, w = {...this.look(), s: 1, v: 1.08 + Math.random() * .52, o: Math.random(), wp: [], bad: 0, vv: 0, wt: 0, h: Math.atan2(ny, nx), x: X - nx * .55, y: Y - ny * .55, in: 1}; this.enter(w, b[0], fw ? b[1] : b[1] + 2, fw ? 2 : -2); w.t = w.L * (fw ? b[2] : 1 - b[2]); w.s = (Y - w.A[1]) * w.u[0] - (X - w.A[0]) * w.u[1] > 0 ? 1 : -1; this.kit(w); if (w.it < .75 && d[4] != 1 && d[4] != 4) w.bag = 3; w.e = this.surf(X + nx, Y + ny); w.wp.push([X + nx * 1.1, Y + ny * 1.1, w.e]); this.list.push(w);
  }
  half(i) { const r = this.R[i]; return r[1] < 10 ? streetHalf(r) : .8; }
  // vzdálenost chodce od osy: na chodníku za obrubníkem, na pěší ulici a cestě kdekoli po své straně
  off(w, i) { const c = this.R[i][1]; return c == 9 ? .5 + w.o * 3 : c > 9 ? .12 + w.o * .5 : c == 8 ? this.half(i) + .35 : this.half(i) + .5 + (w.wide ? .75 + w.o * .25 : w.o) * 1.15; }
  // ramena ulic a cest, které se potkávají v bodě, seřazená po směru úhlu
  arms(x, y) {
    const A = [], cx = Math.floor(x / 100), cy = Math.floor(y / 100), fx = x - cx * 100, fy = y - cy * 100;
    for (let a = fx < .3 ? -1 : 0; a <= (fx > 99.7 ? 1 : 0); a++) for (let b = fy < .3 ? -1 : 0; b <= (fy > 99.7 ? 1 : 0); b++) for (const i of this.grid.get((cx + a) * 1000 + cy + b) || []) {
      const p = this.R[i][0]; for (let v = 0; v < p.length; v += 2) { if (Math.abs(p[v] - x) > .25 || Math.abs(p[v + 1] - y) > .25) continue; for (const d of [2, -2]) { const X = p[v + d], Y = p[v + d + 1]; if (X == null || v + d < 0) continue; const L = Math.hypot(X - x, Y - y); if (L < .05 || A.some(q => q.i == i && q.v == v && q.d == d)) continue; A.push({i, v, d, L, u: [(X - x) / L, (Y - y) / L], a: Math.atan2(Y - y, X - x), c: this.R[i][1]}); } }
    }
    return A.sort((p, q) => p.a - q.a);
  }
  // kde se přes rameno přechází: přechod z mapy do 30 m, jinak hned za křižovatkou (jen klidné ulice); null = nejde to
  cross(b, x, y, back, foot) { if (b.c > 8) return 0; const p = this.R[b.i][0]; let d = 0, v = b.v; for (;;) { if (this.zeb.has(this.key(p[v], p[v + 1]))) return d; const n = v + b.d; if (n < 0 || n >= p.length) break; d += Math.hypot(p[n] - p[v], p[n + 1] - p[v + 1]); v = n; if (d > 30) break; } return b.c < 5 || b.L < back && !foot ? null : foot ? 0 : back; }
  // ---------- cesta jednoho chodce: body, přes které půjde
  enter(w, i, v, d) { const p = this.R[i][0]; w.i = i; w.k = v; w.d = d; w.A = [p[v], p[v + 1]]; const X = p[v + d], Y = p[v + d + 1]; w.L = Math.hypot(X - w.A[0], Y - w.A[1]) || .1; w.u = [(X - w.A[0]) / w.L, (Y - w.A[1]) / w.L]; w.t = 0; w.go = null; }
  // na konci úseku vybere, kam dál; po své straně zahne vždy, přes ulici jen kde se přechází
  route(w) {
    const x = w.A[0] + w.u[0] * w.L, y = w.A[1] + w.u[1] * w.L, A = this.arms(x, y), n = A.length, m = A.findIndex(q => q.i == w.i && q.v == w.k + w.d && q.d == -w.d), s = -w.s, a = A[m], oa = this.off(w, w.i), out = {pts: [], trim: 0}; if (m < 0) return out;
    // roh mezi dvěma sousedními rameny: průsečík obou okrajů
    const corner = (p, op, q, oq) => { const n1 = [-p.u[1] * s * op, p.u[0] * s * op], n2 = [q.u[1] * s * oq, -q.u[0] * s * oq], X = p.u[0] * q.u[1] - p.u[1] * q.u[0], ex = n2[0] - n1[0], ey = n2[1] - n1[1], t = (ex * q.u[1] - ey * q.u[0]) / X, g = (ex * p.u[1] - ey * p.u[0]) / X; if (Math.abs(X) < .15 || t < -4 || g < -4 || t > p.L * .8 || g > q.L * .8) return [x + (n1[0] + n2[0]) / 2, y + (n1[1] + n2[1]) / 2, 0, 0]; return [x + n1[0] + p.u[0] * t, y + n1[1] + p.u[1] * t, t, g]; };
    let big = 0; for (const q of A) if (q.c < 9) big = Math.max(big, this.half(q.i)); const C = []; let sum = 0, pen = 1; const X = [];
    for (let k = 1; k < n; k++) {
      const b = A[(m + s * k + n * 9) % n]; if (b.c > 1) { const f = -(a.u[0] * b.u[0] + a.u[1] * b.u[1]), g = pen * (.06 + ((f + 1) / 2) ** 2) * (b.c == 9 ? 1.6 : b.c == 8 ? .18 : b.c == 14 ? .3 : 1) * (b.L < 2 && b.c > 8 ? .7 : 1); C.push([k, sum += g]); }
      const d = this.cross(b, x, y, big + 1.4, a.c > 8); if (d == null) break; X.push(d); if (b.c < 9) pen *= b.c < 5 ? .5 : .8;
    }
    if (!C.length) return out; const z = Math.random() * sum, [k] = C.find(q => q[1] >= z) || C[0], P = out.pts, wide = (w.o - .5) * 1.9, deep = w.ph % 1 * .7; let p = a, op = oa;   // na přechodu nestojí všichni v jednom bodě
    for (let j = 1; j <= k; j++) {
      const b = A[(m + s * j + n * 9) % n], ob = j < k || b.i != w.i ? this.off(w, b.i) : oa, q = corner(p, op, b, ob); if (j == 1) out.trim = q[2]; const last = j == k, d = last ? 0 : X[j - 1], pt = (e, o) => [x + b.u[0] * e - b.u[1] * s * o, y + b.u[1] * e + b.u[0] * s * o];
      if (last) { P.push([q[0], q[1], b.i]); out.to = b; out.t = Math.max(0, q[3]); break; }
      if (b.c > 8) { p = b; op = 0; continue; } const h = this.half(b.i) + .55; if (q[3] < d + .1) P.push([q[0], q[1], b.i]); const E = pt(d + wide, -h - deep), F = pt(d + wide, h); P.push([...E, b.i], [...F, b.i, E]); p = b; op = this.off(w, b.i);
    }
    return out;
  }
  // bod cesty: odsune se od zdi, plotu a zaparkovaného auta; null = tudy to nejde
  fix(x, y, i, r = .4) {
    const e = this.env; if (!e) return [x, y]; let [X, Y] = e.solid(x, y, r); for (const [cx, cy, h, l, w] of e.hit(X, Y)) { const c = Math.cos(h), s = Math.sin(h), dx = X - cx, dy = Y - cy, u = dx * c + dy * s, v = -dx * s + dy * c, a = l + r - Math.abs(u), b = w + r - Math.abs(v); if (a <= 0 || b <= 0) continue; if (b < a) { const t = Math.sign(v || 1) * b; X -= s * t; Y += c * t; } else { const t = Math.sign(u || 1) * a; X += c * t; Y += s * t; } }
    return Math.hypot(X - x, Y - y) > 2.2 || (X != x || Y != y) && e.solid(X, Y, r - .12)[2] ? null : [X, Y];
  }
  // výška povrchu nad terénem: chodník, pěší ulice, vozovka, tráva
  surf(x, y) {
    const g = this.env?.gs; if (!g) return .1; if (Math.abs(x - 16) < 58 && Math.abs(y + 22) < 58) return .18;   // dlažba náměstí (square.js)
    const [d, s] = g.nearest(x, y, r => r[1] > 1 && r[1] < 8); if (s && d < s.w + 2.15) { if (d < s.w) return .17; const r = s.r; if (r[7] || (r[1] == 6 || r[1] < 5) && !r[9]) return .27; }
    const [e, q] = g.nearest(x, y, r => r[1] > 7); return q && e < q.w ? q.r[1] == 9 ? .1 : .14 : .02;
  }
  push(w, x, y, i, from) {
    let f = null; if (this.R[i][1] > 9 && !from && this.env) {   // cesta z mapy, která běží po vozovce podél ulice: drží se u jejího okraje
      const [d, g, t] = this.env.gs.nearest(x, y, q => q[1] > 1 && q[1] < 8 && !q[9]); if (g && d < g.w + .3) { const ux = (g.B[0] - g.A[0]) / g.L, uy = (g.B[1] - g.A[1]) / g.L; if (Math.abs(ux * w.u[0] + uy * w.u[1]) > .75) { const X = g.A[0] + ux * g.L * t, Y = g.A[1] + uy * g.L * t, q = (y - Y) * ux - (x - X) * uy, o = (Math.abs(q) < .4 ? w.s * (ux * w.u[0] + uy * w.u[1] > 0 ? 1 : -1) : Math.sign(q)) * (g.w + .5 + w.o * .7); f = this.fix(X - uy * o, Y + ux * o, i); } }
    }
    f ??= this.fix(x, y, i); if (!f) return false; if (!from) for (const q of this.obs(...f)) { const dx = f[0] - q[0], dy = f[1] - q[1], d = Math.hypot(dx, dy) || .01, m = q[2] + .4; if (d < m) f = [q[0] + dx / d * m, q[1] + dy / d * m]; }
    const l = w.wp.at(-1) || [w.x, w.y], r = this.R[i]; if (r[1] < 8 && !from) { const d = this.env ? this.env.gs.nearest(f[0], f[1], q => q == r)[0] : 9; if (d < this.half(i) - .1) return false; }
    if (!from && w.wp.length && Math.hypot(f[0] - l[0], f[1] - l[1]) < .9) return true;
    // roh domu mezi dvěma body se obejde
    if (!from && this.env) for (const t of Math.hypot(f[0] - l[0], f[1] - l[1]) > 5 ? [.33, .67] : [.5]) { const X = l[0] + (f[0] - l[0]) * t, Y = l[1] + (f[1] - l[1]) * t; if (!this.env.solid(X, Y, .15)[2]) continue; const m = this.fix(X, Y, i); if (!m) return false; w.wp.push([...m, this.surf(...m), undefined, r[9] || r.up ? Math.atan2(w.u[1], w.u[0]) : undefined]); }
    const h = r[9] || r.up ? Math.atan2(w.u[1], w.u[0]) : undefined; w.wp.push([f[0], f[1], this.surf(...f), from, h]); return true;
  }
  back(w) { const d = w.d; if (++w.bad > 3) { w.end = 1; return; } const t = w.L - lim(w.t, 0, w.L); this.enter(w, w.i, w.k + d, -d); w.t = t; w.s *= -1; }
  next(w) {
    if (w.sq) { const a = Math.random() * 6.283, d = 30 + Math.random() * 16, X = SQ[0] + Math.cos(a) * d, Y = SQ[1] + Math.sin(a) * d, u = X - w.x, v = Y - w.y, L = Math.hypot(u, v) || 1, t = lim(((SQ[0] - w.x) * u + (SQ[1] - w.y) * v) / L / L, 0, 1), px = w.x + u * t - SQ[0], py = w.y + v * t - SQ[1], q = Math.hypot(px, py) || 1; if (L < 15) return; if (q < 12) w.wp.push([SQ[0] + px / q * 13, SQ[1] + py / q * 13, .18]); w.wp.push([X, Y, .18]); return; }
    w.go ??= this.route(w); const g = w.go, o = this.off(w, w.i) * w.s, end = w.L - Math.max(0, g.trim); w.t += 3.5;
    if (w.t < end - 1) { const D = w.fr || w.pram || w.dog || w.wp.length < 2 || Math.random() > .3 ? null : this.shopAt(w); if (D) { const [X, Y, nx, ny] = D, z = this.surf(X + nx, Y + ny); w.wp.push([X + nx * 1.1, Y + ny * 1.1, z], [X - nx * .6, Y - ny * .6, z]); w.end = w.door = 1; return; }
      if (this.push(w, w.A[0] + w.u[0] * w.t - w.u[1] * o, w.A[1] + w.u[1] * w.t + w.u[0] * o, w.i)) w.bad = Math.max(0, w.bad - .2); else this.back(w); return; }
    if (!g.to) { this.push(w, w.A[0] + w.u[0] * w.L - w.u[1] * o, w.A[1] + w.u[1] * w.L + w.u[0] * o, w.i); w.t = w.L; const b = w.bad; this.back(w); w.bad = b; return; }   // konec cesty: otočí se
    for (const [x, y, i, from] of g.pts) if (!this.push(w, x, y, i, from) && !from) { w.t = end; this.back(w); return; } this.enter(w, g.to.i, g.to.v, g.to.d); w.t = g.t;
  }
  // dveře po straně chodce, kousek před ním; vejde jen občas
  shopAt(w) { const x = w.A[0] + w.u[0] * w.t, y = w.A[1] + w.u[1] * w.t; for (const d of this.door) { const a = d[0] - x, b = d[1] - y, f = a * w.u[0] + b * w.u[1], q = (b * w.u[0] - a * w.u[1]) * w.s; if (f > -1 && f < 2.6 && q > 1 && q < 9 && Math.random() < .3) return d; } return null; }
  look(R = Math.random) { return {ph: R() * 9, f: R() * 997 | 0, c: R() * 90, sz: .915 + R() * .14, gi: .93 + R() * .15, um: R() < .62, wear: R() * 4 | 0, it: R(), po: 0}; }
  spawn(x, y, R, fill) {
    const {S, W, sum} = this; if (!W.length) return; const z = Math.random() * sum; let a = 0, b = W.length - 1; while (a < b) { const m = a + b >> 1; W[m] < z ? a = m + 1 : b = m; } const i = S[a * 2], k = S[a * 2 + 1], fw = Math.random() < .5, q = Math.random();
    const w = {...this.look(), s: Math.random() < .5 ? 1 : -1, v: 1.08 + Math.random() * .52, o: Math.random(), wp: [], bad: 0, vv: 0, h: 0}; this.enter(w, i, fw ? k : k + 2, fw ? 2 : -2); w.t = Math.random() * w.L; w.wt = 0;
    const o = this.off(w, i) * w.s; w.x = w.A[0] + w.u[0] * w.t - w.u[1] * o; w.y = w.A[1] + w.u[1] * w.t + w.u[0] * o; const D = Math.hypot(w.x - x, w.y - y); if (D > R || !fill && (D < R * .6 || this.passed(w.x, w.y))) return; const f = this.fix(w.x, w.y, i); if (!f) return; [w.x, w.y] = f; w.h = Math.atan2(w.u[1], w.u[0]); w.e = this.surf(...f); w.lh = this.R[i][9] || this.R[i].up ? w.h : undefined;   // up: cesta po mostě, jinak by šel po hladině
    // kdo to je: sám, dvojice, trojice, rodič s dítětem, s kočárkem, se psem
    this.kit(w); const L = this.list, add = (lat, fw, o) => { const c = {...this.look(), f: w.f + (w.fr = (w.fr || 0) + 1), v: w.v, wp: null, ld: w, lat, fw, h: w.h, vv: 0, tk: 0, e: w.e, lh: w.lh, ...o}; c.x = w.x - Math.sin(w.h) * lat + Math.cos(w.h) * fw; c.y = w.y + Math.cos(w.h) * lat + Math.sin(w.h) * fw; this.kit(c); c.po = 0; L.push(c); return c; }, late = this.hour < 6 || this.hour > 21, side = w.s, ps = this.school ? pupils(this.hour) : 0, sc = ps > .05 ? SCHOOL.find(z => Math.hypot(z[0] - w.x, z[1] - w.y) < 330) : null;
    // cestou do školy a ze školy: děti s batohem samy, ve dvou nebo s rodičem, u střední školy studenti
    if (sc && Math.random() < .75 * ps) { w.wide = 1; w.v = Math.min(w.v, 1.35); w.po = 0; w.bag = 1; if (sc[2]) { w.kid = 1; w.um = false; w.sz = .78 + Math.random() * .26; } L.push(w); const o = sc[2] ? {kid: 1, um: false, sz: .78 + Math.random() * .26} : {}; if (q < .3) add(.6 * side, .06, o).bag = 1; else if (q < .5 && sc[2]) add(.62 * side, -.1); if (q < .08) add(.15 * side, -.95, o).bag = 1; return; }
    L.push(w); if (q < .26) { w.wide = 1; w.v = Math.min(w.v, 1.35); w.po = 0; add(.7 * side, .05); if (q < .06) { add(.2 * side, -.95); } } else if (q < .34 && !late) { w.wide = 1; w.v = 1.08; w.po = 0; add(.55 * side, .08, {kid: 1, sz: .74 + Math.random() * .24, um: false}); } else if (q < .415 && !late && !(this.rain && this.temp < 3)) { w.pram = 1; w.wide = 1; w.v = Math.min(w.v, 1.25); w.um = false; w.po = 0; if (q < .37) add(.72 * side, .1); } else if (q < .49) { w.dog = 1; w.po = 0; }
  }
  // co kdo nese: 1 batoh, 2 kabelka přes rameno, 3 nákup; po: 1 telefonuje, 2 kouká do telefonu
  kit(w) { const q = w.it; w.bag = w.kid ? (q < .4 ? 1 : 0) : q < .2 ? 1 : q < .44 ? 2 : q < .6 ? 3 : 0; const p = q * 17 % 1; w.po = p < .07 ? 1 : p < .15 ? 2 : 0; }
  // ---------- stojící a sedící
  // náhoda má semínko, takže při posunu kamery zůstanou na svých místech
  ok(x, y, r = .32) { return !this.env || !this.env.solid(x, y, r)[2] && !this.block(x, y, r); }
  block(x, y, r) { for (const q of this.obs(x, y)) if (Math.hypot(q[0] - x, q[1] - y) < q[2] + r) return true; for (const [cx, cy, h, l, w] of this.env.hit(x, y)) { const c = Math.cos(h), s = Math.sin(h), dx = x - cx, dy = y - cy; if (Math.abs(dx * c + dy * s) < l + r && Math.abs(-dx * s + dy * c) < w + r) return true; } return false; }
  put(o) { same(this, o); this.still.push(o); return true; }
  pair(rnd, x, y, g, n = 2) { if (this.rain && rnd() < .8) return; const r = n > 2 ? .66 : .48, P = []; for (let i = 0; i < n; i++) { const a = g + i * 6.283 / n; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r, a + Math.PI]); } if (!P.every(p => this.ok(p[0], p[1]))) return; const f = rnd() * 997 | 0; P.forEach(([x, y, h], i) => { const l = this.look(rnd); l.f = f + i; this.kit(l); this.put({...l, um: false, x, y, h, pose: i ? POSE.listen : POSE.talk}); }); }
  stand(x, y, R, day) {
    keep(this); const S = this.still = []; for (let k = 0; k < this.stops.length; k++) {
      const [, a, b, h] = this.stops[k]; if (Math.abs(a - x) > R || Math.abs(b - y) > R) continue; const rnd = seeded(a * 12.9 + b * 78.2), f = center(a, b), n = Math.floor(rnd() * (1.6 + 4 * f + Math.min(8, this.env?.lines?.(k) || 1) * .55) * day + day * (.7 + 2 * f)), c = Math.cos(h), s = Math.sin(h), roof = this.stops[k].sh, bn = this.stops[k][5] & 4;
      // čelem k silnici, občas se někdo dívá, jestli už to jede; pod přístřeškem i vsedě
      for (let i = 0; i < n; i++) { const l = this.look(rnd), q = rnd(), sit = roof && bn && (i == 1 || i == 4); this.kit(l); if (l.bag == 0 && rnd() < .3) l.bag = 1; const u = sit ? roof[0] - (i > 1 ? .8 : 0) - rnd() * .15 : i % 2 && roof ? roof[0] - 1.6 + rnd() * 3.2 : -1.1 - (i >> 1) * .95 - rnd() * .5 + (i > 5 ? 9 : 0), d = sit ? roof[1] + .18 : i % 2 && roof ? roof[1] - .5 + rnd() * .5 : .62 + rnd() * .55; const X = a + s * d + c * u, Y = b - c * d + s * u; if (!sit && (S.some(o => Math.hypot(o.x - X, o.y - Y) < .62) || this.env?.solid(X, Y, .25)[2])) continue;
        this.put({...l, sz: sit ? 1 : l.sz, um: !roof && l.um, x: X, y: Y, h: h + Math.PI / 2 + (rnd() < .3 ? .9 : (rnd() - .5) * .5), pose: sit ? POSE.sit : q < .5 ? POSE.idle : q < .85 ? POSE.text : POSE.call, top: 1, u: sit ? roof[2] ?? .1 : null}); }
    }
    // před výlohou se někdo zastaví, před hospodou a kavárnou postávají ve dvou
    for (const q of this.shop) { const rnd = seeded(q.j * 17.3 + 2), g = rnd(), t = (rnd() - .5) * 2.4, d = .15 + rnd() * .5, X = q.x - q.ny * t + q.nx * d, Y = q.y + q.nx * t + q.ny * d, see = [0, 6, 7, 10, 12].includes(q.t); if (g > (see ? .42 : q.t == 1 ? .26 : q.t == 8 || q.t == 5 ? .22 : .1) * day || Math.hypot(X - x, Y - y) > R) continue; if (q.t == 1) { this.pair(rnd, X + q.nx * .4, Y + q.ny * .4, rnd() * 6.283); continue; } const two = rnd() < .3 ? [-.33, .33] : [0]; for (const o of two) { const l = this.look(rnd), a = X - q.ny * o, b = Y + q.nx * o; this.kit(l); if (this.ok(a, b, .25)) this.put({...l, um: false, x: a, y: b, h: Math.atan2(-q.ny, -q.nx) + (rnd() - .5) * .5, pose: see || rnd() < .5 ? POSE.idle : POSE.text}); } }
    // zákazníci u vánočních stánků, dokud mají otevřeno
    for (const [a, b, h, l, w] of this.env?.mkt?.() || []) {
      const rnd = seeded(a * 3.1 + b * 7.7), n = l == 1.6 ? 1 + Math.floor(rnd() * 3.4 * day) : 2 + Math.floor(rnd() * 5 * day), G = [], D = Math.hypot(a - SQ[0], b - SQ[1]), ox = (a - SQ[0]) / D, oy = (b - SQ[1]) / D, c = Math.cos(h), s = Math.sin(h); if (Math.hypot(a - x, b - y) > R) continue;
      for (let i = 0; i < n; i++) {
        const u = rnd(), v = rnd(), g = u * 6.283, e = v < .5 ? 1 : -1, d = w + .45 + rnd() * .7, t = (u - .5) * 2 * l, q = (i % 3 - 1) * .8 + u * .2, z = 1.95 + (i > 2 ? .9 : 0) + v * .15; let X, Y, H;
        if (l == 1.6) { X = a - ox * z - oy * q; Y = b - oy * z + ox * q; H = Math.atan2(oy, ox); } else if (l) { X = a + c * t - s * d * e; Y = b + s * t + c * d * e; H = Math.atan2(-c * e, s * e); } else { X = a + Math.cos(g) * d; Y = b + Math.sin(g) * d; H = g + Math.PI; }   // čelem k pultu
        if (G.some(o => Math.hypot(o[0] - X, o[1] - Y) < .62) || this.env.solid(X, Y, .2)[2]) continue; G.push([X, Y]); const o = this.look(rnd); this.kit(o); this.put({...o, um: false, x: X, y: Y, h: H + (rnd() - .5) * .7, pose: rnd() < .6 ? POSE.idle : rnd() < .6 ? POSE.talk : POSE.listen});
      }
    }
    loiter(this, x, y, R, day);
    // náměstí a pěší ulice: hloučky, které si povídají
    if (Math.hypot(x - SQ[0], y - SQ[1]) < R + 50) { const n = Math.round((this.cap > 100 ? 9 : 4) * day), rnd = seeded(5); for (let i = 0; i < n; i++) { const a = rnd() * 6.283, d = 20 + rnd() * 26; this.pair(rnd, SQ[0] + Math.cos(a) * d, SQ[1] + Math.sin(a) * d, rnd() * 6.283, rnd() < .3 ? 3 : 2); } }
    for (const i of this.near) { const r = this.R[i]; if (r[1] != 9) continue; const p = r[0], rnd = seeded(i + 1); for (let k = 0; k < p.length - 2; k += 2) { const l = Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]), go = rnd() < .3 * day * Math.min(1, l / 20), t = rnd(), o = (rnd() < .5 ? 1 : -1) * (2.4 + rnd() * 1.4), g = rnd() * 6.283, m = rnd(); if (!go || l < 1) continue; const a = p[k] + (p[k + 2] - p[k]) * t - (p[k + 3] - p[k + 1]) / l * o, b = p[k + 1] + (p[k + 3] - p[k + 1]) * t + (p[k + 2] - p[k]) / l * o; if (Math.hypot(a - x, b - y) < R) this.pair(rnd, a, b, g, m < .25 ? 3 : 2); } }
  }
  // lidé na lavičkách, na zahrádkách a rodiče s dětmi na hřištích: hlavně za tepla a sucha
  rest(x, y, R, day) {
    const S = this.still, t = this.temp ?? 10, warm = this.rain ? 0 : t > 14 ? 1 : t > 6 ? .45 : .12, max = this.cap * .6, at = (m, f) => { for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) for (const q of m.get((Math.floor(x / 100) + i) * 1000 + Math.floor(y / 100) + j) || []) if (Math.hypot(q[0] - x, q[1] - y) < R) f(q); };
    const P = this.env?.props?.(); if (P?.season?.visible && t > 9 && !this.rain && this.hour > 9 && this.hour < 23) for (const [a, b, r] of P.at?.tab || []) { if (Math.hypot(a - x, b - y) > R) continue; const rnd = seeded(a * 5.1 + b * 3.3); if (rnd() > .25 + .45 * day * warm) continue; const c = Math.cos(r), s = Math.sin(r), n = rnd() < .65 ? 2 : 1; for (let i = 0; i < n; i++) { const q = i ? -.6 : .6; this.put({...this.look(rnd), um: false, sz: 1, wear: 0, x: a + c * q, y: b + s * q, h: r + (i ? 0 : Math.PI), pose: POSE.sit, u: this.surf(a, b) - .03}); } }
    at(this.play, ([a, b]) => { const rnd = seeded(a * 3.7 + b * 9.1), n = Math.floor(rnd() * 3.4 * warm * Math.min(1, day * 1.2)); for (let i = 0; i < n; i++) { const g = rnd() * 6.283, d = 2.6 + rnd() * 1.2, X = a + Math.cos(g) * d, Y = b + Math.sin(g) * d, kid = rnd() < .6; if (!this.ok(X, Y)) continue; const l = this.look(rnd); this.put({...l, um: false, kid, sz: kid ? .7 + l.it * .3 : l.sz, x: X, y: Y, h: g + Math.PI + (rnd() - .5) * .8, pose: kid ? rnd() < .5 ? POSE.talk : POSE.idle : rnd() < .5 ? POSE.idle : POSE.text}); } });
    at(this.sit, ([a, b, r]) => { const rnd = seeded(a * 7.3 + b * 5.9); if (rnd() > .42 * warm * day) return; const two = rnd() < .4, h = r - Math.PI / 2, nx = Math.cos(r), ny = Math.sin(r); for (const o of two ? [-.42, .42] : [(rnd() - .5) * .8]) this.put({...this.look(rnd), um: false, sz: 1, x: a + nx * o + Math.cos(h) * .06, y: b + ny * o + Math.sin(h) * .06, h, pose: POSE.sit, u: this.surf(a, b) - .02}); });
    if (S.length > max) { const D = o => (o.x - x) ** 2 + (o.y - y) ** 2; S.sort((a, b) => D(a) - D(b)); S.length = max | 0; }   // když je jich moc, chybí ti nejdál, u kamery nikdo nezmizí
  }
  // pevné věci na chodnících v okolí: [x, y, poloměr]
  things(x, y, R) {
    const G = this.ob = new Map(), e = this.env, add = (a, b, r) => { if (Math.abs(a - x) > R || Math.abs(b - y) > R) return; const k = Math.floor(a / 4) * 4096 + Math.floor(b / 4); (G.get(k) || G.set(k, []).get(k)).push([a, b, r]); };
    this.big = [[...SQ, 9.3], ...e?.fest?.() || []]; if (!e) return; // lampy a stromy celého města jednou roztříděné po 100 m
    if (!this.fixG) { const X = this.fixG = new Map(), F = (l, r) => { for (let i = 0; i < l.length; i += 2) { const k = Math.floor(l[i] / 1000) * 4096 + Math.floor(l[i + 1] / 1000); (X.get(k) || X.set(k, []).get(k)).push(l[i] / 10, l[i + 1] / 10, r); } }; F(this.posts || e.lamps, .16); F(e.trees, .3); } for (let i = Math.floor((x - R) / 100); i <= (x + R) / 100; i++) for (let j = Math.floor((y - R) / 100); j <= (y + R) / 100; j++) { const l = this.fixG.get(i * 4096 + j) || []; for (let q = 0; q < l.length; q += 3) add(l[q], l[q + 1], l[q + 2]); }
    for (const q0 of this.stops) { const [, a, b, h] = q0; add(a, b, .1); if (q0.sh) for (const u of [-1.4, 0, 1.4].map(v => v + q0.sh[0])) add(a + Math.sin(h) * (q0.sh[1] - .1) + Math.cos(h) * u, b - Math.cos(h) * (q0.sh[1] - .1) + Math.sin(h) * u, .8); }
    const F = e.furn || {}; for (const k in F) for (const q of F[k]) add(q[0], q[1], {bench: .75, planter: .65, bicycle_parking: .9, street_cabinet: .5, waste_basket: .25, post_box: .35}[k] || .15); const p = e.props?.(), P = p?.at; if (P) { for (const q of P.boards) add(q[0], q[1], .38); for (const q of P.pots) add(q[0], q[1], .26); for (const g of P.sg) for (const q of g) add(q[0], q[1], .08); if (p.season?.visible) for (const q of P.tab) add(q[0], q[1], .9); }
  }
  obs(x, y) { const a = Math.floor(x / 4), b = Math.floor(y / 4), o = Math.abs(x - 16) + Math.abs(y + 22) < 90 ? [...this.big] : []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const l = this.ob?.get((a + i) * 4096 + b + j); if (l) o.push(...l); } return o; }
  // nejede nic na přechod? čím déle čeká, tím menší mezera mu stačí
  // semafor pro chodce u přechodu z a do b: true volno, false červená, null bez signálů (stejně jako Lights v street.js)
  lamp(a, b) { const e = this.env; let m = 4.5, s = null; for (const q of e?.ped?.() || []) { const d = Math.min(Math.hypot(q[0] - a[0], q[1] - a[1]), Math.hypot(q[0] - b[0], q[1] - b[1])); if (d < m) { m = d; s = q[3]; } } return s; }
  // mají na semaforu chodci volno?
  go(s) { const t = this.env.tr; return !t.light(s.X, s.g) && (s.X.ap.every(q => q.g == s.g) || t.light(s.X, 1 - s.g) == 2); }
  // místo, které už jezdec na kole nechal za sebou
  passed(x, y, m = 20) { const b = this.by; return !!b && b.v > 2 && (x - b.x) * b.c + (y - b.y) * b.s < -m; }
  safe(a, b, wait, s) { const e = this.env; if (!e) return true; if (s && wait < 90) { const t = e.tr; if (t.light(s.X, s.g) || !(s.X.ap.every(q => q.g == s.g) || t.light(s.X, 1 - s.g) == 2)) return false; wait += 25; } const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, W = Math.hypot(a[0] - b[0], a[1] - b[1]) / 2, T0 = (W * 2 / 1.4 + 1) * Math.max(.4, 1 - wait / 50), hot = c => { const dx = x - c.x, dy = y - c.y; if (Math.abs(dx) + Math.abs(dy) > 90) return false; const q = Math.cos(c.h), s = Math.sin(c.h), f = dx * q + dy * s; return Math.abs(dy * q - dx * s) < W + 1 && f > -(c.len || 5) - 1 && f < 3.6 + c.v * T0; }; return !(this.by?.v > 1 && hot(this.by)) && !e.tr.cars.some(hot) && !e.live().some(hot); }
  ride(r) { this.rider = r; (this.rig ??= new Rider(this.fig)).set(r); }
  // krok chodce: jde, kam se dívá, takže mu chodidla nekloužou; uhýbá pevným věcem i lidem
  move(w, j, dt, far) {
    const l = w.ld; let tx, ty, v = w.v;
    if (l) { w.tk -= dt; if (l.dead) { w.dead = 1; return; } const c = Math.cos(l.h), s = Math.sin(l.h), tuck = w.tk > 0, lat = tuck ? w.lat * .15 : w.lat, fw = tuck ? -.95 : w.fw, X = l.x - s * lat + c * fw, Y = l.y + c * lat + s * fw, f = (X - w.x) * c + (Y - w.y) * s; v = lim(l.vv + f * 1.4, 0, w.v * 1.6); if (l.vv < .05 && Math.hypot(X - w.x, Y - w.y) < .5) v = 0; tx = X + c * 1.3; ty = Y + s * 1.3; w.e += lim(l.e - w.e, -dt, dt); w.lh = l.lh; w.legs = l.legs; }
    else {
      for (let n = 0; w.wp.length < 3 && n < 6 && !w.end; n++) this.next(w); if (!w.wp.length || w.end && w.wp.length < 2 && !w.door) { w.dead = !w.sq; return; }
      let q = w.wp[0]; const reach = Math.hypot(q[0] - w.x, q[1] - w.y); w.ag = (w.ag || 0) + dt; if (w.door && w.wp.length == 1) { w.in = 1; if (reach < .35 || w.ag > 12) { w.dead = 1; return; } } if (reach < .55 || w.ag > 15 && !q[3] || w.leg && (q[0] - w.x) * w.leg[0] + (q[1] - w.y) * w.leg[1] < 0 && reach < 1.6) { if (w.wp.length > 1) { const p = w.wp.shift(), n = w.wp[0]; w.in = 0; w.sg = n[3] ? this.lamp(n[3], n) : null; w.wt = w.ag = 0; w.lh = n[4]; const L = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; w.leg = [(n[0] - p[0]) / L, (n[1] - p[1]) / L]; w.on = n[3] ? 0 : 1; } q = w.wp[0]; }
      if (q[3] && !w.on) { w.wt += dt; if (w.wt > (w.sg ? 130 : 60) || (j + this.n) % 3 == 0 && this.safe(q[3], q, w.wt, w.sg)) w.on = 1; else v = 0; } tx = q[0]; ty = q[1];
      // vozovka na přechodu je níž než chodník
      const lo = q[3] && Math.hypot(tx - w.x, ty - w.y) > .5 && Math.hypot(q[3][0] - w.x, q[3][1] - w.y) > .5, e = q[3] && lo ? .17 : q[2]; w.e += lim(e - w.e, -dt * .6, dt * .6);
    }
    if (!far && (!w.ob || (j + this.n) % 7 == 0)) w.ob = this.obs(w.x, w.y); let g = Math.atan2(ty - w.y, tx - w.x); if (v > 0 && !far) {
      const c = Math.cos(g), s = Math.sin(g), me = w.pram ? .5 : .3; let a = 0;
      const dodge = (x, y, r, man) => { const dx = x - w.x, dy = y - w.y, f = dx * c + dy * s; if (f < -.1) return; const R = r + me, A = R + (man ? 1.8 : 1.4) + (w.pram ? .8 : 0); if (f > A) return; const q = dy * c - dx * s; if (Math.abs(q) > R) return; a += (q > (man ? .1 : 0) ? -1 : 1) * (1 - f / A) * (1.35 - Math.abs(q) / R * .7) * (man ? .9 : 1.25); if (man && f < .8 && Math.abs(q) < .3) v = Math.min(v, Math.max(.45, man.vv * .9)); };
      for (const o of w.ob) dodge(o[0], o[1], o[2]); for (const o of this.list) if (o != w && o.ld != w && o != l && (!l || o.ld != l) && Math.abs(o.x - w.x) < 3 && Math.abs(o.y - w.y) < 3) dodge(o.x, o.y, .3, o); for (const o of this.still) if (Math.abs(o.x - w.x) < 3 && Math.abs(o.y - w.y) < 3) dodge(o.x, o.y, .32); if (this.ex != null) dodge(this.ex, this.ey, .4); g += lim(a, -1.25, 1.25);
    }
    const esc = !far && this.by && w.dg > this.T; if (esc) { g = flee(this, w); v = Math.max(v, 1.5); }
    // zastaví až ve chvíli, kdy má nohy u sebe
    const F = this.fig.get(w.f), cyc = F ? F.speed * w.sz * (w.gi || 1) * 1.2 : 1.4, k = v > 0 ? 1 : 0; if (!k) { const z = (w.ph - (F?.mid || 0)) * 2, r = Math.ceil(z) - z; if (w.vv > 0 && r > .04 && r < .97) v = Math.max(.35, w.vv * .97); else { w.vv = 0; const q = l ? turn(l.h - w.h) : turn(g - w.h); if (Math.abs(q) > .5) w.h += lim(q, -dt, dt); return; } }
    const d = turn(g - w.h); w.h += lim(d, -dt * (esc ? 6.5 : 3.6), dt * (esc ? 6.5 : 3.6)); v *= lim(1.25 - Math.abs(d) * .7, .3, 1); w.vv += lim(v - w.vv, -dt * 4, dt * (esc ? 5 : 2.5)); const m = w.vv * dt; w.x += Math.cos(w.h) * m; w.y += Math.sin(w.h) * m; w.ph += m / cyc;
    if (!far && !w.in) { for (const o of w.ob) { const dx = w.x - o[0], dy = w.y - o[1], q = Math.hypot(dx, dy) || .01, r = o[2] + .2; if (q < r) { w.x += dx / q * (r - q); w.y += dy / q * (r - q); } } if (this.env && (j + this.n) % 4 == 0) { const f = this.env.solid(w.x, w.y, .24); if (f[2]) { if (l) w.tk = 2.5; if (Math.hypot(f[0] - w.x, f[1] - w.y) < .8) { w.x = f[0]; w.y = f[1]; } else if (!l && Math.hypot(w.x - (this.ex ?? w.x), w.y - (this.ey ?? w.y)) > 25) w.dead = 1; } } }
  }
  step(dt, x, y, R, hour, on) {
    const L = this.list, F = this.fig; this.m.visible = on; if (!on) { L.length = 0; this.px = null; return; } this.hour = hour;
    // u země je střed oblasti blízko kamery, aby se při otáčení hlavy lidé vedle ní neměnili
    this.dir = null; if (this.ex != null) { const D = Math.hypot(x - this.ex, y - this.ey); if (D > 1 && D < 62) this.dir = [(x - this.ex) / D, (y - this.ey) / D]; const k = lim((D - 62) / 28, .35, 1); x = this.ex + (x - this.ex) * k; y = this.ey + (y - this.ey) * k; }
    const c = this.free ? FREE : WORK, h0 = Math.floor(hour) % 24, t = this.temp ?? 10, day = (c[h0] + (c[(h0 + 1) % 24] - c[h0]) * (hour % 1)) * (this.rain ? .6 : 1) * (t < -4 ? .7 : t > 31 ? .75 : 1);
    F.load(t > 13 ? 's' : 'w'); F.cold.value = t < 7 ? 1 : 0; if (!F.ids) return; F.begin(); this.dogs.begin(); this.prams.begin(); let nb = 0; if (this.rider) { const r = this.rider, m = this.blob; m.setMatrixAt(nb++, new T.Matrix4().compose(new T.Vector3(r.x, r.z + .02, -r.y), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), r.h + Math.PI / 2), new T.Vector3(.85, 1, 1.9))); }
    if (this.cyc) nb = this.cyc(F, this.blob, nb, dt);
    this.T = (this.T || 0) + dt; react(this, dt); const mode = day.toFixed(1) + this.rain + (t > 9) + !!this.env?.props?.()?.season?.visible + (hour * 2 | 0) + !!this.school + (this.env?.mkt?.().length || 0), jump = Math.hypot(x - (this.px ?? 1e9), y - (this.py ?? 1e9)) > 90 || Math.abs(hour - (this.h1 ?? 99)) > .7; if (jump) this.full = 25; this.h1 = hour; if (mode != this.mode || Math.hypot(x - (this.px ?? 1e9), y - (this.py ?? 1e9)) > 30) { this.mode = mode; this.px = x; this.py = y; const d1 = Math.round(day * 10) / 10; let S;
      // po jednom kroku na snímek, po skoku najednou; stojící lidé se vymění, až jsou hotoví
      this.turn = [() => this.things(x, y, R + 30), () => this.trade(x, y, R + 30), () => this.pick(x, y, R), () => { const o = this.still; this.stand(x, y, Math.min(R, 170), d1); S = this.still; this.still = o; }, () => { this.still = S; this.rest(x, y, Math.min(R, 150), d1); }]; if (jump || !this.ob) while (this.turn.length) this.turn.shift()(); }
    this.turn?.shift()?.();
    const want = Math.min(this.cap, this.sum * day), t0 = performance.now(); if (this.full > 0 && L.length < want * .7) this.fl = 200; if (this.full) this.full--; if (this.door.length && L.length < want + 6 && this.T > (this.dt0 || 0)) { this.dt0 = this.T + 1.2 + Math.random() * 1.6; this.leave(this.ex ?? x, this.ey ?? y); } if (this.fl == 200) for (let q = 0; q < (this.cap > 100 ? 16 : 8) && L.length < want * .4; q++) wait(this, x, y, R, true, day); else if (this.T > (this.tz || 0) && L.length < want) { this.tz = this.T + .5; wait(this, x, y, R, false, day); } if (this.fl > 0) { while (this.fl-- > 0 && L.length < want && performance.now() - t0 < (this.ms ?? 4)) this.spawn(x, y, R, true); if (L.length >= want) this.fl = 0; } else for (let q = 0; q < 3 && L.length < want; q++) this.spawn(x, y, R, false);   // prázdnou ulici naplní během několika snímků
    // chodci přes náměstí
    if (Math.hypot(x - SQ[0], y - SQ[1]) < R + 20) { const n = Math.round((this.cap > 100 ? this.env?.mkt?.().length ? 40 : 30 : 12) * Math.min(1, day * 1.1)); let c = 0; for (const w of L) if (w.sq) c++; for (; c < n; c++) { const a = Math.random() * 6.283, d = 28 + Math.random() * 18, w = {...this.look(), sq: 1, v: 1.05 + Math.random() * .55, o: Math.random(), wp: [], bad: 0, vv: 0, h: Math.random() * 6.283, e: .18, x: SQ[0] + Math.cos(a) * d, y: SQ[1] + Math.sin(a) * d}; this.kit(w); if (!this.ok(w.x, w.y)) continue; if (w.it * 7 % 1 < .3) { w.v = Math.min(w.v, 1.3); w.po = 0; const c = {...this.look(), v: w.v, ld: w, lat: .72, fw: 0, tk: 0, h: w.h, vv: 0, e: .18, x: w.x - Math.sin(w.h) * .72, y: w.y + Math.cos(w.h) * .72}; this.kit(c); c.po = 0; L.push(c); } L.push(w); } }
    const sub = Math.max(1, Math.ceil(dt / .12)), far2 = (F.mobile ? 45 : 75) ** 2; for (let s = 0; s < sub; s++) { this.n++; for (let j = 0; j < L.length; j++) { const w = L[j]; this.move(w, j, dt / sub, (w.x - x) ** 2 + (w.y - y) ** 2 > far2); } }
    const M = new T.Matrix4(), Q = new T.Quaternion(), U = new T.Vector3(0, 1, 0), P = new T.Vector3(), V = new T.Vector3(), over = L.length > want + 42;
    const draw = (w, g, pose, tm, um, z) => { const e = Math.hypot(w.x - (this.ex ?? 1e9), w.y - (this.ey ?? 1e9)); if (e < .55 || !g) return; M.compose(P.set(w.x, z, -w.y), Q.setFromAxisAngle(U, w.h + Math.PI / 2), V.set(w.sz * w.gi, w.sz, w.sz * w.gi)); if (!F.put(g, M, pose, tm, w.c, um, w.wear, e < (F.mobile ? 11 : 17), pose == POSE.push || um && w.bag == 3 ? 0 : w.bag, w.po, w.hd)) return; if (e < 60 && nb < this.blob.instanceMatrix.count) { const s = pose == POSE.sit ? 1.25 : 1, near = e < (F.mobile ? 9 : 16) && pose != POSE.sit && nb + 2 < this.blob.instanceMatrix.count, sx = V.x, sy = V.y; M.compose(P.set(w.x + Math.cos(w.h) * .04, z + .025, -w.y), Q, V.set(s, near ? .7 : 1, s)); this.blob.setMatrixAt(nb++, M);
      if (near) { const f = F.feet(g, pose, tm), c = Math.cos(w.h), q = Math.sin(w.h); for (const i of [0, 3]) { const a = f[i] * sx, b = f[i + 1] * sx, k = 1 - f[i + 2] * sy / .09; if (k > .05) { M.compose(P.set(w.x + c * b - q * a, z + .027, -(w.y + q * b + c * a)), Q, V.set(.26, k * 1.25, .46)); this.blob.setMatrixAt(nb++, M); } } } } };   // tmavý dotyk pod každým chodidlem, se zvednutou nohou slábne
    for (let j = L.length; j--;) {
      const w = L[j], D = Math.hypot(w.x - x, w.y - y), r = w.ld || w; if (w.dead || r.dead || D > R * 1.2 && !w.ld || !w.ld && !w.sq && L.length > want * .85 && this.passed(w.x, w.y, 60) || over && D > R * .6 && !w.ld && !w.sq) { w.dead = 1; L[j] = L[L.length - 1]; L.pop(); continue; }
      const g = w.kid ? F.kid(w.f) || F.get(w.f) : F.get(w.f), um = this.rain && w.um, z = this.zat(w.x, w.y, w.lh) + w.e, st = !w.vv; draw(w, g, st ? um ? POSE.hold : w.po == 1 ? POSE.call : w.po ? POSE.text : POSE.idle : w.pram ? POSE.push : um || w.po == 2 ? POSE.walkHold : w.po == 1 ? POSE.walkCall : POSE.walk, st ? this.T + w.c : w.ph, um, z); if (D < 90 && g) { if (w.dog && !um) this.dogs.put(w, z); if (w.pram) this.prams.put(w, z, (a, b) => this.zat(a, b, w.lh) + w.e); }
    }
    for (const w of this.still) { w.z ??= (w.top ? this.zat(w.x, w.y, null) : this.zat(w.x, w.y)) + (w.u ?? this.surf(w.x, w.y)); const um = this.rain && w.um && w.pose != POSE.listen && w.pose != POSE.talk && w.pose != POSE.sit; draw(w, w.kid ? F.kid(w.f) || F.get(w.f) : F.get(w.f), w.mv ? um ? POSE.walkHold : POSE.walk : um ? POSE.hold : w.pose, w.mv ? w.ph : this.T + w.c, um, w.z); }
    F.end(); this.dogs.end(); this.prams.end(); this.blob.count = nb; this.blob.visible = nb > 0; this.blob.instanceMatrix.needsUpdate = true;
  }
}
// měkký stín pod nohama: drží postavy na zemi i pod mrakem, kdy slunce nestíní
function blobs(n) {
  const g = new T.CircleGeometry(.5, 14).rotateX(-Math.PI / 2), m = new T.ShaderMaterial({transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -20, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    vertexShader: 'varying vec2 p;varying float d,k;void main(){p=position.xz/.5;k=length(instanceMatrix[1].xyz);vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec2 p;varying float d,k;void main(){float r=length(p*vec2(1.15,1.));gl_FragColor=vec4(0.,0.,0.,.7*k*pow(max(0.,1.-r),.95)*smoothstep(60.,40.,d));}'});
  const o = new T.InstancedMesh(g, m, n); o.frustumCulled = false; o.count = 0; o.renderOrder = 2; return o;
}
