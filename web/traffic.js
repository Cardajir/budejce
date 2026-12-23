// Silniční doprava. Není živá: hustota vychází ze sčítání dopravy (ŘSD 2020), jinde z odhadu podle třídy silnice,
// a z obvyklého průběhu dne. Řidiči drží odstup (model IDM), stojí na semaforech, dávají přednost a čekají za autobusy.
import {CARS, carModel, carPaint} from './vehicles.js';

const DAY = [.6, .4, .3, .4, .9, 2.6, 5.6, 7.6, 6.8, 5.7, 5.6, 5.9, 6, 6.2, 7.3, 8, 7.6, 6.2, 4.6, 3.4, 2.4, 1.7, 1.2, .8];   // % denního počtu
const END = [1.5, 1.1, .8, .7, .7, 1, 1.8, 2.8, 4.6, 6.2, 7, 7, 6.4, 6.2, 6.6, 6.8, 6.9, 6.6, 6, 4.8, 3.6, 2.8, 2.2, 1.7];
const LANE = 3.1, G = 40;
const key = p => Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10);

export class Traffic {
  constructor(net, cap) {
    this.cap = cap; this.cars = []; this.active = []; this.t = 0; this.cx = 1e9; this.r = 0; this.want = 0;
    const roads = net.roads.filter(r => r[1] < 9 && !r[10]), use = new Map(), id = new Map(), pts = [];
    const lines = roads.map(r => { const p = []; for (let i = 0; i < r[0].length; i += 2) p.push([r[0][i], r[0][i + 1]]); return p; });
    lines.forEach(p => p.forEach((q, i) => use.set(key(q), (use.get(key(q)) || 0) + (i && i < p.length - 1 ? 1 : 2))));
    const node = q => { const k = key(q); if (!id.has(k)) { id.set(k, pts.length); pts.push(q); this.out.push([]); this.into.push([]); } return id.get(k); };
    this.out = []; this.into = []; this.E = [];
    roads.forEach((r, i) => {
      const p = lines[i]; let a = 0;
      for (let k = 1; k < p.length; k++) if (k == p.length - 1 || use.get(key(p[k])) > 1) { this.edge(r, p.slice(a, k + 1), node); a = k; }
    });
    // mřížka úseků pro hledání, kde právě jede autobus
    this.grid = new Map();
    this.E.forEach((e, i) => e.p.forEach((q, k) => { if (k) { const o = e.p[k - 1], n = Math.ceil(Math.hypot(q[0] - o[0], q[1] - o[1]) / G) + 1; for (let z = 0; z <= n; z++) { const c = this.cell(o[0] + (q[0] - o[0]) * z / n, o[1] + (q[1] - o[1]) * z / n); let s = this.grid.get(c); if (!s) this.grid.set(c, s = new Set()); s.add(i); } } }));
    this.signals(net);
    for (const g of net.giveway) this.mark(g, 6, (e, s) => { if (e.L - s < 30) e.yield = s - 1.5; });
    // vedlejší ulice dává přednost i bez značky v mapě
    this.E.forEach(e => { if (e.stop == null && e.yield == null && e.L > 9 && this.into[e.to].some(f => f != e && f.c + 1 < e.c && f != e.rev)) e.yield = e.L - 4; });
  }
  cell(x, y) { return Math.floor(x / G) * 4096 + Math.floor(y / G); }
  edge(r, p, node) {
    const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = s[s.length - 1]; if (L < .3) return;
    const one = r[3], mk = (q, sum, from, to) => {
      const lanes = Math.max(1, one ? r[5] : r[5] >> 1), h = (i, j) => Math.atan2(q[j][1] - q[i][1], q[j][0] - q[i][0]);
      const e = {p: q, s: sum, L, from, to, c: r[1], v: Math.max(3, r[4] / 3.6 * (r[1] == 8 ? .5 : .92)), lanes, one: !!one, flow: r[11] / (one ? 1 : 2), cars: [], h0: h(0, 1), h1: h(q.length - 2, q.length - 1), mx: (q[0][0] + q[q.length - 1][0]) / 2, my: (q[0][1] + q[q.length - 1][1]) / 2, half: r[1] == 8 ? 1.3 : LANE / 2, name: r[2]};
      this.E.push(e); this.out[from].push(e); this.into[to].push(e); return e;
    };
    const a = node(p[0]), b = node(p[p.length - 1]); let f, g;
    if (one >= 0) f = mk(p, s, a, b);
    if (one <= 0) g = mk([...p].reverse(), s.map(v => L - v).reverse(), b, a);
    if (f && g) { f.rev = g; g.rev = f; }
  }
  near(x, y) { const o = new Set(); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const e of this.grid.get(this.cell(x + i * G, y + j * G)) || []) o.add(this.E[e]); return o; }
  proj(e, x, y) { let b = [1e9, 0]; for (let i = 1; i < e.p.length; i++) { const a = e.p[i - 1], q = e.p[i], dx = q[0] - a[0], dy = q[1] - a[1], l2 = dx * dx + dy * dy || 1e-6, t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / l2)), d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); if (d < b[0]) b = [d, e.s[i - 1] + Math.sqrt(l2) * t, Math.atan2(dy, dx)]; } return b; }
  mark(q, tol, fn) { for (const e of this.near(q[0], q[1])) { const [d, s] = this.proj(e, q[0], q[1]); if (d < Math.min(tol, 1.2) && s > e.L * .5) fn(e, s); } }
  signals(net) {
    const S = net.signals.filter(s => s[2]), cl = []; this.X = cl;
    for (const s of S) { let c = cl.find(c => c.pts.some(p => Math.hypot(p[0] - s[0], p[1] - s[1]) < 36)); if (!c) cl.push(c = {pts: [], id: cl.length, force: -1, until: 0, ap: []}); c.pts.push(s); }
    this.heads = [];
    for (const c of cl) {
      for (const s of c.pts) this.mark(s, 6, (e, at) => { if (e.stop != null || e.c > 7) return; e.stop = Math.max(1, at - 2.5); e.X = c; c.ap.push(e); });
      if (!c.ap.length) continue;
      const main = c.ap.reduce((a, b) => a.flow >= b.flow ? a : b).h1; let w0 = 0, w1 = 0;
      for (const e of c.ap) { e.g = Math.abs(Math.cos(e.h1 - main)) > .7 ? 0 : 1; e.g ? w1 += e.flow : w0 += e.flow; this.heads.push({e, g: e.g, X: c}); }
      c.cycle = 62 + c.id * 7 % 26; c.split = w1 ? Math.min(.68, Math.max(.4, w0 / (w0 + w1))) : .78; c.off = c.id * 17.3;
    }
  }
  light(X, g) {   // 0 červená, 1 žlutá, 2 zelená
    if (X.until > this.t && X.force >= 0) return X.force == g ? 2 : 0;
    const t = (this.t + X.off) % X.cycle, a = X.cycle * X.split;
    return g ? t > a + 2 && t < X.cycle - 5 ? 2 : t >= X.cycle - 5 && t < X.cycle - 2 ? 1 : 0 : t < a - 5 ? 2 : t < a - 2 ? 1 : 0;
  }
  share(h, end) { const c = end ? END : DAY, i = h | 0, f = h - i; return (c[i % 24] * (1 - f) + c[(i + 1) % 24] * f) / 100 * (end ? .68 : 1); }
  // vybere úseky v okolí kamery; poloměr se zmenší, aby skutečná hustota nepřesáhla počet kreslených aut
  region(cx, cy, reach, h, end) {
    const k = this.share(h, end); if (Math.hypot(cx - this.cx, cy - this.cy) < Math.max(40, this.r * .08) && Math.abs(k - this.k) < .002 && Math.abs(reach - this.reach) < reach * .2) return;
    Object.assign(this, {cx, cy, k, reach}); const L = [];
    for (const e of this.E) { const d = Math.hypot(e.mx - cx, e.my - cy) - e.L / 2; if (d < reach) L.push([d, e]); }
    L.sort((a, b) => a[0] - b[0]); let n = 0; this.active = []; this.r = 0; this.cum = [];
    for (const [d, e] of L) { const m = e.flow * k / 3600 * e.L / (e.v * .72) + 0; if (n + m > this.cap) break; n += m; e.on = this.k + cx; this.active.push(e); this.cum.push(n); this.r = d; }
    this.want = n;
  }
  gapAt(e, s, l) { return !e.cars.some(c => c.l == l && Math.abs(c.s - s) < 11); }
  spawn(fill, ex, ey) {
    for (let z = 0; z < 6; z++) {
      const r = Math.random() * this.want; let a = 0, b = this.cum.length - 1; while (a < b) { const m = a + b >> 1; this.cum[m] < r ? a = m + 1 : b = m; }
      const e = this.active[a]; if (!e || e.L < 8) continue; const s = Math.random() * (e.L - 4) + 2, l = Math.random() * e.lanes | 0; if (!this.gapAt(e, s, l)) continue;
      const q = this.pos(e, s, l); if (!fill && Math.hypot(q[0] - ex, q[1] - ey) < 170) continue;
      const m = carModel(Math.random()), c = {e, s, l, v: e.v * .8, m, paint: carPaint(Math.random()), len: CARS[m].L, ag: .86 + Math.random() * .26, h: q[2], ox: 0, oy: 0, oh: 0, w: 0, x: q[0], y: q[1], z: 0, brake: 0}; c.n = this.next(e); e.cars.push(c); this.cars.push(c); return;
    }
  }
  next(e) {
    let o = this.out[e.to].filter(f => f != e.rev && (f.c < 8 || e.c == 8 || Math.random() < .12)); if (!o.length) o = this.out[e.to].filter(f => f != e.rev); if (!o.length) return null;
    const w = o.map(f => Math.pow(f.flow + 40, .8) * (.35 + Math.max(0, Math.cos(f.h0 - e.h1)) * 1.4)); let r = Math.random() * w.reduce((a, b) => a + b); for (let i = 0; i < o.length; i++) if ((r -= w[i]) <= 0) return o[i]; return o[0];
  }
  pos(e, s, l) {
    let i = 1; while (i < e.p.length - 1 && e.s[i] < s) i++; const a = e.p[i - 1], b = e.p[i], t = (s - e.s[i - 1]) / (e.s[i] - e.s[i - 1] || 1), h = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const o = e.one ? (l - (e.lanes - 1) / 2) * LANE : (l + .5) * 2 * e.half; return [a[0] + (b[0] - a[0]) * t + Math.sin(h) * o, a[1] + (b[1] - a[1]) * t - Math.cos(h) * o, h];
  }
  busy(e) {   // blíží se po hlavní silnici někdo, komu se musí dát přednost?
    for (const f of this.into[e.to]) if (f != e && f != e.rev && f.c <= e.c && !(f.c == e.c && f.yield != null)) for (const c of f.cars) if (f.L - c.s < Math.max(9, c.v * 3.2)) return true;
    return false;
  }
  step(dt, buses, ex, ey) {
    this.t += dt; const C = this.cars, put = [];
    for (const b of buses) {
      let best = [5, 0], be = null; for (const e of this.near(b.x, b.y)) { const q = this.proj(e, b.x, b.y); if (q[0] < best[0] + 2 && Math.cos(q[2] - b.h) > .6 && q[0] < 9 && q[0] < best[0]) { best = q; be = e; } }
      if (!be) continue; const c = {bus: 1, s: best[1], v: b.v, len: b.len, l: b.ped && !be.one ? 0 : be.lanes - 1, e: be}; be.cars.push(c); put.push(be);
      let f = be, d = -c.s; for (let k = 0; k < 3 && f && d < 80; k++) { if (!b.ped && f.stop != null && d + f.stop > -2 && d + f.stop < 75 && b.v > 1) { f.X.force = f.g; f.X.until = this.t + 3; break; } d += f.L; f = this.out[f.to].filter(q => q != f.rev).sort((p, q) => Math.cos(q.h0 - f.h1) - Math.cos(p.h0 - f.h1))[0]; }
    }
    const seen = new Set(); for (const c of C) seen.add(c.e); for (const e of seen) e.cars.sort((a, b) => b.s - a.s);
    for (let i = C.length; i--;) {
      const c = C[i], e = c.e, v0 = e.v * c.ag; let gap = 1e3, dv = 0;
      const lead = (o, d) => { const g = d - (o.len + c.len) / 2; if (g < gap) { gap = g; dv = c.v - o.v; } };
      for (let k = e.cars.indexOf(c); k--;) if (e.cars[k].l == c.l) { lead(e.cars[k], e.cars[k].s - c.s); break; }
      if (c.n && gap > 60 && e.L - c.s < 60) { let o = null; for (const q of c.n.cars) if (q.l == Math.min(c.l, c.n.lanes - 1) && (!o || q.s < o.s)) o = q; if (o) lead(o, e.L - c.s + o.s); }
      const wall = s => { const g = s - c.s - c.len / 2; if (g > -1.2 && g < gap) { gap = Math.max(.05, g); dv = c.v; } };
      if (e.stop != null && c.s < e.stop) { const L = this.light(e.X, e.g); if (L == 0 || L == 1 && e.stop - c.s > c.v * 1.6) wall(e.stop); }
      else if (e.yield != null && c.s < e.yield && e.yield - c.s < 26) { if (this.busy(e) && c.w < 9) { wall(e.yield); if (c.v < .4) c.w += dt; } }
      let vm = v0; const rest = e.L - c.s;
      if (c.n) { const t = Math.abs(Math.atan2(Math.sin(c.n.h0 - e.h1), Math.cos(c.n.h0 - e.h1))), vt = t > 1 ? 4.2 : t > .45 ? 7 : 99; vm = Math.min(vm, Math.sqrt(vt * vt + 3.4 * Math.max(0, rest - 4))); vm = Math.min(vm, Math.sqrt(c.n.v ** 2 + 3.4 * rest) + 1); } else vm = Math.min(vm, 2 + Math.sqrt(3 * rest));
      const ss = 2.1 + Math.max(0, c.v * 1.25 + c.v * dv / 3.6), a = 1.7 * (1 - Math.pow(c.v / vm, 4) - (ss / Math.max(.3, gap)) ** 2), acc = Math.max(-7, Math.min(1.7, a));
      c.v = Math.max(0, c.v + acc * dt); c.brake += ((acc < -.7 || c.v < .3 ? 1 : 0) - c.brake) * Math.min(1, dt * 8); c.s += c.v * dt;
      let dead = false;
      while (c.s >= c.e.L) {
        const n = c.n; if (!n || n.on !== this.k + this.cx && Math.hypot(c.x - ex, c.y - ey) > 170) { dead = true; break; }
        const o = this.pos(c.e, c.e.L, c.l); c.e.cars.splice(c.e.cars.indexOf(c), 1); c.s -= c.e.L; c.e = n; c.l = Math.min(c.l, n.lanes - 1); if (n.lanes > 1 && Math.random() < .3) c.l = Math.random() * n.lanes | 0; c.w = 0; n.cars.push(c);
        const q = this.pos(n, 0, c.l); c.ox += o[0] - q[0]; c.oy += o[1] - q[1]; c.n = this.next(n);
      }
      if (dead) { c.e.cars.splice(c.e.cars.indexOf(c), 1); C[i] = C[C.length - 1]; C.pop(); continue; }
      const q = this.pos(c.e, c.s, c.l), f = Math.exp(-c.v * dt / 4.5); c.ox *= f; c.oy *= f; const x = q[0] + c.ox, y = q[1] + c.oy; let th = q[2]; const mx = x - c.x, my = y - c.y; if (mx * mx + my * my > 1e-5 && mx * mx + my * my < 25 && c.ox * c.ox + c.oy * c.oy > .02) th = Math.atan2(my, mx);
      const d = Math.atan2(Math.sin(th - c.h), Math.cos(th - c.h)); c.h += d * Math.min(1, dt * (2 + c.v)); c.x = x; c.y = y;
    }
    for (const e of put) e.cars = e.cars.filter(c => !c.bus);
    if (C.length < this.want * .5 && !this.warm) { while (C.length < this.want * .97 && this.want > 1 && (this.g = (this.g || 0) + 1) < this.want * 4) this.spawn(true, ex, ey); this.warm = 1; this.g = 0; }
    for (let k = 0; k < 12 && C.length < this.want; k++) this.spawn(false, ex, ey);
    if (C.length > this.want * 1.12 + 3) { let w = 0, d = 0; for (let i = 0; i < C.length; i++) { const q = Math.hypot(C[i].x - ex, C[i].y - ey); if (q > d) { d = q; w = i; } } if (d > 200) { const c = C[w]; c.e.cars.splice(c.e.cars.indexOf(c), 1); C[w] = C[C.length - 1]; C.pop(); } }
  }
  reset() { for (const c of this.cars) c.e.cars.length = 0; this.cars.length = 0; this.warm = 0; this.cx = 1e9; }
}
