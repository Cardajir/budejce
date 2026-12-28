// Silniční doprava. Není živá: hustota vychází ze sčítání dopravy (ŘSD 2020), jinde z odhadu podle třídy silnice,
// a z obvyklého průběhu dne. Řidiči drží odstup (model IDM), stojí na semaforech, dávají přednost
// a nikdy nevjedou do obrysu jiného vozidla. Stejným krokem popojíždějí i autobusy MHD.
import {CARS, carModel, carPaint} from './cars.js';
import {LANE, split, streetHalf} from './lanes.js';

const DAY = [.6, .4, .3, .4, .9, 2.6, 5.6, 7.6, 6.8, 5.7, 5.6, 5.9, 6, 6.2, 7.3, 8, 7.6, 6.2, 4.6, 3.4, 2.4, 1.7, 1.2, .8];   // % denního počtu
const END = [1.5, 1.1, .8, .7, .7, 1, 1.8, 2.8, 4.6, 6.2, 7, 7, 6.4, 6.2, 6.6, 6.8, 6.9, 6.6, 6, 4.8, 3.6, 2.8, 2.2, 1.7];
const G = 40, BOX = 16, SL = 4.5;
const key = p => Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10);

// vyhnutí doprava: o.lat je současný posun, o.lt cílový, mění se jen za jízdy
export const shift = (o, x) => o.lat + Math.max(-x * .28, Math.min(x * .28, o.lt - o.lat));
// vozidla v různých úrovních (most a silnice pod ním) si nepřekážejí
const apart = (a, b) => a.z != null && b.z != null && Math.abs(a.z - b.z) > 3;
// překrývají se dva natočené obdélníky? c, s je směr prvního, dx, dy spojnice středů
export function overlap(a, b, dx, dy, c = Math.cos(a.h), s = Math.sin(a.h)) {
  const C = Math.cos(b.h), S = Math.sin(b.h), p = Math.abs(c * C + s * S), q = Math.abs(c * S - s * C), al = a.l / 2, aw = a.w / 2, bl = b.l / 2, bw = b.w / 2;
  return Math.abs(dx * c + dy * s) < al + bl * p + bw * q && Math.abs(dx * s - dy * c) < aw + bl * q + bw * p && Math.abs(dx * C + dy * S) < bl + al * p + aw * q && Math.abs(dx * S - dy * C) < bw + al * q + aw * p;
}

export class Traffic {
  constructor(net, cap) {
    this.cap = cap; this.cars = []; this.active = []; this.t = 0; this.cx = 1e9; this.r = 0; this.want = 0; this.B = new Map(); this.P = new Map(); this.nb = []; this.np = []; this.probe = {}; this.S = new Map(); this.n = 0;
    const ids = [], roads = net.roads.filter((r, i) => r[1] < 9 && !r[10] && ids.push(i)), use = new Map(), id = new Map(), pts = [];
    const lines = roads.map(r => { const p = []; for (let i = 0; i < r[0].length; i += 2) p.push([r[0][i], r[0][i + 1]]); return p; });
    lines.forEach(p => p.forEach((q, i) => use.set(key(q), (use.get(key(q)) || 0) + (i && i < p.length - 1 ? 1 : 2))));
    const node = q => { const k = key(q); if (!id.has(k)) { id.set(k, pts.length); pts.push(q); this.out.push([]); this.into.push([]); } return id.get(k); };
    this.out = []; this.into = []; this.E = [];
    roads.forEach((r, i) => {
      const p = lines[i]; let a = 0;
      for (let k = 1; k < p.length; k++) if (k == p.length - 1 || use.get(key(p[k])) > 1) { this.edge(r, p.slice(a, k + 1), node, split(net, ids[i])); a = k; }
    });
    // mřížka úseků pro hledání, kde právě jede autobus
    this.grid = new Map();
    this.E.forEach((e, i) => e.p.forEach((q, k) => { if (k) { const o = e.p[k - 1], n = Math.ceil(Math.hypot(q[0] - o[0], q[1] - o[1]) / G) + 1; for (let z = 0; z <= n; z++) { const c = this.cell(o[0] + (q[0] - o[0]) * z / n, o[1] + (q[1] - o[1]) * z / n); let s = this.grid.get(c); if (!s) this.grid.set(c, s = new Set()); s.add(i); } } }));
    this.signals(net);
    for (const g of net.giveway) this.mark(g, 6, (e, s) => { if (e.L - s < 30) e.yield = s - 1.5; });
    // čáry zastavení nakreslené na vozovce (roads.js): řidič stojí u nich, ne uprostřed křižovatky
    for (const [x, y, a, k] of net.bar || []) for (const e of this.near(x / 10, y / 10)) { const q = this.proj(e, x / 10, y / 10); if (q[0] > .8 || Math.cos(q[2] - a * Math.PI / 180) < .9) continue; if (k == 1 && e.stop != null) e.stop = Math.max(1, q[1] - .5); else if (k > 1) e.yield = Math.max(.5, q[1] - .5); }
    // vedlejší ulice dává přednost i bez značky v mapě
    this.E.forEach(e => { if (e.stop == null && e.yield == null && e.L > 9 && this.into[e.to].some(f => f != e && f.c + 1 < e.c && f != e.rev)) e.yield = e.L - 4; });
  }
  cell(x, y) { return Math.floor(x / G) * 4096 + Math.floor(y / G); }
  edge(r, p, node, [F, B]) {
    const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = s[s.length - 1]; if (L < .3) return;
    const one = r[3], mk = (q, sum, from, to, own, opp) => {
      const lanes = Math.max(1, own), h = (i, j) => Math.atan2(q[j][1] - q[i][1], q[j][0] - q[i][0]);
      const e = {p: q, s: sum, L, from, to, c: r[1], v: Math.max(3, r[4] / 3.6 * (r[1] == 8 ? .5 : .92)), lanes, one: !!one, flow: r[11] / (one ? 1 : 2), cars: [], h0: h(0, 1), h1: h(q.length - 2, q.length - 1), mx: (q[0][0] + q[q.length - 1][0]) / 2, my: (q[0][1] + q[q.length - 1][1]) / 2, half: r[1] == 8 ? 1.3 : LANE / 2, hw: streetHalf(r), sh: one ? 0 : (opp - own) * LANE / 2, name: r[2]};
      e.d = q.slice(1).map((b, i) => { const g = h(i, i + 1); return [Math.cos(g), Math.sin(g), g]; }); this.E.push(e); this.out[from].push(e); this.into[to].push(e); return e;
    };
    const a = node(p[0]), b = node(p[p.length - 1]); let f, g;
    if (one >= 0) f = mk(p, s, a, b, F, B);
    if (one <= 0) g = mk([...p].reverse(), s.map(v => L - v).reverse(), b, a, B, F);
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
  spawn(fill, ex, ey) {
    for (let z = 0; z < 6; z++) {
      const r = Math.random() * this.want; let a = 0, b = this.cum.length - 1; while (a < b) { const m = a + b >> 1; this.cum[m] < r ? a = m + 1 : b = m; }
      const e = this.active[a]; if (!e || e.L < 8) continue; const s = Math.random() * (e.L - 4) + 2, l = Math.random() * e.lanes | 0, q = this.pos(e, s, l); if (!fill && Math.hypot(q[0] - ex, q[1] - ey) < 170) continue;
      const m = carModel(Math.random()), len = CARS[m].L; if (this.hits({x: q[0], y: q[1], h: q[2], l: len + 5, w: 2, z: this.zat?.(q[0], q[1], q[2])}, null)) continue;
      const c = {e, s, l, v: e.v * .6, m, paint: carPaint(Math.random()), len, ag: .86 + Math.random() * .26, h: q[2], ox: 0, oy: 0, w: 0, x: q[0], y: q[1], brake: 0, no: this.no = (this.no || 0) + 1, rt: [], jam: 0, idle: 0, lat: 0, lt: 0, dt: 0, px: q[0], py: q[1], ph: q[2], t0: this.t, T: .1};
      c.box = {x: c.x, y: c.y, h: c.h, l: len, w: 1.8, o: c}; this.route(c); e.cars.push(c); this.cars.push(c); this.add(c.box); return;
    }
  }
  next(e) {
    let o = this.out[e.to].filter(f => f != e.rev && (f.c < 8 || e.c == 8 || Math.random() < .12)); if (!o.length) o = this.out[e.to].filter(f => f != e.rev); if (!o.length) return null;
    const w = o.map(f => Math.pow(f.flow + 40, .8) * (.35 + Math.max(0, Math.cos(f.h0 - e.h1)) * 1.4)); let r = Math.random() * w.reduce((a, b) => a + b); for (let i = 0; i < o.length; i++) if ((r -= w[i]) <= 0) return o[i]; return o[0];
  }
  pos(e, s, l) {
    const S = e.s, n = S.length - 1; let i = 1; if (n > 8) { let a = 1, b = n; while (a < b) { const m = a + b >> 1; S[m] < s ? a = m + 1 : b = m; } i = a; } else while (i < n && S[i] < s) i++;
    const d = e.d[i - 1], a = e.p[i - 1], t = s - S[i - 1], o = e.one ? (l - (e.lanes - 1) / 2) * LANE : (l + .5) * 2 * e.half + e.sh; return [a[0] + d[0] * t + d[1] * o, a[1] + d[1] * t - d[0] * o, d[2]];
  }
  busy(e) {   // blíží se po hlavní silnici někdo, komu se musí dát přednost?
    for (const f of this.into[e.to]) if (f != e && f != e.rev && f.c <= e.c && !(f.c == e.c && f.yield != null)) for (const c of f.cars) if (f.L - c.s < Math.max(9, c.v * 3.2)) return true;
    return false;
  }
  // ---------- obrysy vozidel: každé vozidlo se dívá po vlastní dráze a zastaví před tím, co do ní zasahuje
  // B jsou skutečné obrysy (autobus má dva články), P místa, kde bude vozidlo za chvíli v křižovatce
  add(b, M = this.B) { const k = Math.floor(b.x / BOX) * 8192 + Math.floor(b.y / BOX), c = M.get(k); c ? c.push(b) : M.set(k, [b]); }
  hits(a, own, M = this.B, ok) {
    const R = (a.l + a.w) / 2 + 7, i0 = Math.floor((a.x - R) / BOX), i1 = Math.floor((a.x + R) / BOX), j0 = Math.floor((a.y - R) / BOX), j1 = Math.floor((a.y + R) / BOX); let c, s, best = null, bd = 1e9;
    for (let u = i0; u <= i1; u++) for (let v = j0; v <= j1; v++) { const L = M.get(u * 8192 + v); if (L) for (const b of L) { if (b.o === own || apart(a, b)) continue; const dx = b.x - a.x, dy = b.y - a.y, d = dx * dx + dy * dy, R = (a.l + a.w + b.l + b.w) / 2; if (d > R * R || d > bd) continue; if (c == null) { c = Math.cos(a.h); s = Math.sin(a.h); } if (overlap(a, b, dx, dy, c, s) && (!ok || ok(b))) { best = b; bd = d; } } }
    return best;
  }
  // zaparkovaná auta v okolí kamery, aby do nich nikdo neuhnul
  parked(list) { this.S.clear(); for (const b of list) { b.o ??= {v: 0, h: b.h}; this.add(b, this.S); } }
  // stojí tenhle obrys v některém jízdním pruhu?
  inLane(b) { for (const e of this.near(b.x, b.y)) { const q = this.proj(e, b.x, b.y); if (q[0] > 9) continue; for (const d of [-2.5, 0, 2.5]) for (let l = 0; l < e.lanes; l++) { const z = this.pos(e, Math.max(0, Math.min(e.L, q[1] + d)), l), dx = b.x - z[0], dy = b.y - z[1]; if (dx * dx + dy * dy < 40 && overlap({h: z[2], l: 5, w: 1.95}, b, dx, dy)) return true; } } return false; }
  // kudy auto pojede: seznam dalších úseků i s pruhem
  route(c) { let e = c.rt.length ? c.rt[c.rt.length - 1].e : c.e, l = c.rt.length ? c.rt[c.rt.length - 1].l : c.l, L = c.e.L - c.s; for (const r of c.rt) L += r.e.L; while (L < 55 && c.rt.length < 9) { const n = this.next(e); if (!n) break; l = Math.min(l, n.lanes - 1); if (n.lanes > 1 && Math.random() < .3) l = Math.random() * n.lanes | 0; c.rt.push({e: n, l}); L += n.L; e = n; } }
  // poloha auta o x metrů dál, včetně plynulého přechodu mezi pruhy
  ahead(c, x) {
    let e = c.e, l = c.l, s = c.s + x, ox = c.ox * Math.exp(-x / SL), oy = c.oy * Math.exp(-x / SL);
    for (const r of c.rt) { if (s < e.L) break; const a = this.pos(e, e.L, l), b = this.pos(r.e, 0, r.l), k = Math.exp(-(s - e.L) / SL); ox += (a[0] - b[0]) * k; oy += (a[1] - b[1]) * k; s -= e.L; e = r.e; l = r.l; }
    const q = this.pos(e, Math.min(s, e.L), l), y = shift(c, x); return [q[0] + ox + Math.sin(q[2]) * y, q[1] + oy - Math.cos(q[2]) * y, q[2]];
  }
  // přednost: autobus, pak zelená a hlavní silnice, odbočující dává přednost
  rank(c) { if (c.rank == null) { const n = c.rt[0], t = n ? Math.abs(Math.sin((n.e.h0 - c.e.h1) / 2)) : 0; c.rank = (c.e.X ? 50 : 0) - c.e.c * 10 - (c.e.yield != null ? 5 : 0) - t * 8 - c.no * 1e-7; } return c.rank; }
  // všechno, co leží do vzdálenosti H před vozidlem (a těsně kolem něj)
  around(o, H, M, out) {
    out.length = 0; const c = Math.cos(o.h), s = Math.sin(o.h), R = H / 2 + 8, x = o.x + c * H / 2, y = o.y + s * H / 2, i1 = Math.floor((x + R) / BOX), j0 = Math.floor((y - R) / BOX), j1 = Math.floor((y + R) / BOX);
    for (let i = Math.floor((x - R) / BOX); i <= i1; i++) for (let j = j0; j <= j1; j++) { const L = M.get(i * 8192 + j); if (L) for (let k = 0; k < L.length; k++) { const b = L[k]; if (b.o === o || o.box && apart(o.box, b)) continue; const dx = b.x - x, dy = b.y - y; if (dx * dx + dy * dy < R * R) out.push(b); } } return out;
  }
  // vzdálenost k první překážce na dráze; at(x) vrací polohu středu zkoumaného obrysu
  look(o, at, l, w, H, rank) {
    this.by = null; const B = this.around(o, H, this.B, this.nb), P = this.around(o, H, this.P, this.np); let m = 0; for (const b of P) if (b.r > rank && !overlap(o.box, b, b.x - o.x, b.y - o.y)) P[m++] = b; P.length = m; if (!B.length && !m && !(o.lt > .1)) return 1e3;
    const c = Math.cos(o.h), s = Math.sin(o.h), a = this.probe; a.l = l; a.w = w; a.z = o.box?.z;
    const test = x => {
      const q = at(x); a.x = q[0]; a.y = q[1]; a.h = q[2]; const C = Math.cos(a.h), S = Math.sin(a.h);
      for (const b of B) { const dx = b.x - a.x, dy = b.y - a.y, R = (l + w + b.l + b.w) / 2; if (dx * dx + dy * dy < R * R && (x > 7 || (b.x - o.x) * c + (b.y - o.y) * s > 0) && overlap(a, b, dx, dy, C, S)) { this.soft = 0; return b; } }
      if (o.lt > o.lat || o.lt > .1) { const b = this.hits(a, o, this.S); if (b) { this.soft = 0; return b; } }
      if (x > 1) for (const b of P) { const dx = b.x - a.x, dy = b.y - a.y, R = (l + w + b.l + b.w) / 2; if (dx * dx + dy * dy < R * R && Math.cos(b.h - a.h) < .85 && overlap(a, b, dx, dy, C, S)) { this.soft = 1; return b; } }
      return null;
    };
    for (let x = .4; x < H; x += 2.2) { let b = test(x); if (!b) continue; let y = Math.max(0, x - 2.2), z = x; if (x > .5) for (let k = 0; k < 3; k++) { const m = (y + z) / 2, q = test(m); if (q) { z = m; b = q; } else y = m; } else y = 0; test(z); this.by = b.o; this.dir = Math.cos(b.h - a.h); return y; }
    return 1e3;
  }
  // v protisměru si vozidla uhnou ke kraji, když tím získají místo
  gap(o, at, l, w, H, rank, max) {
    this.soft = 0; if (o.lt && (o.tk = (o.tk || 0) + 1) % 12 == 0) { const t = o.lt; o.lt = 0; if (this.look(o, at, l, w, H + 14, rank) < 900) o.lt = t; }
    let g = this.look(o, at, l, w, H, rank); if (g > 900 || this.soft || this.dir > -.3) return g;
    const t0 = o.lt; let bt = t0; for (const t of [.45, .9, 1.4]) { if (t > max || t <= t0) continue; o.lt = t; const q = this.look(o, at, l, w, H, rank); if (q > g + .5) { g = q; bt = t; if (q > 900) break; } }
    o.lt = bt; if (g < 900) { this.look(o, at, l, w, H, rank); if (this.dir < -.3) g = Math.max(0, g - 5); } return g;
  }
  frame(buses) {
    const B = this.B, P = this.P, z = this.zat ? b => { b.z = this.zat(b.x, b.y, b.h); } : () => {}; B.clear(); P.clear(); for (const b of buses) for (const q of b.boxes) { z(q); this.add(q); } for (const c of this.cars) { const b = c.box; b.x = c.x; b.y = c.y; b.h = c.h; z(b); this.add(b); c.rank = null; }
    for (const b of buses) if (b.v > 1 && b.at) for (const t of [.8, 1.7, 2.6]) { const q = b.at(b.v * t + 1); this.add({x: q[0], y: q[1], h: q[2], l: 6, w: 2.5, z: b.boxes[0].z, o: b, r: 1e3 + b.pr}, P); }
    for (const c of this.cars) if (c.v > 1 && (c.e.L - c.s < c.v * 2.4 || c.s < 6)) for (const t of [.8, 1.6, 2.4]) { const q = this.ahead(c, c.v * t); this.add({x: q[0], y: q[1], h: q[2], l: c.len, w: 1.8, z: c.box.z, o: c, r: this.rank(c)}, P); }
  }
  // dva nebo víc vozů, které stojí navzájem v cestě: couvne ten s nejmenší předností
  loop(c) { let o = c.by, n = 0; while (o && n++ < 7) { if (o === c) return true; o = o.by; } return false; }
  // Kde se dráhy dvou autobusů kříží nebo potkávají v úzkém místě, tam pustí jeden druhého a počká před ním.
  // b.wall je vzdálenost, za kterou vůz zatím nesmí.
  yieldBus(buses, dt) {
    if ((this.yb = (this.yb || 0) - dt) > 0) { for (const b of buses) if (b.wall != null) b.wall -= b.v * dt; return; } this.yb = .3; const L = buses.filter(b => b.trace); for (const b of L) { b.wall = null; b.tr = null; }
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y; if (dx * dx + dy * dy > 120 * 120 || apart(a.box, b.box)) continue; const A = a.tr ??= a.trace(), B = b.tr ??= b.trace(); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (const p of A) for (const q of B) { const u = q.x - p.x, v = q.y - p.y; if (u * u + v * v > 30) continue; const c = Math.cos(p.h - q.h); if (c > .6) continue; const w = c < -.75 ? 1.7 : 2.6; p.w = q.w = w; if (!overlap(p, q, u, v)) continue; a0 = Math.min(a0, p.f); a1 = Math.max(a1, p.f); b0 = Math.min(b0, q.f); b1 = Math.max(b1, q.f); }
      if (a0 > 1e8 || a1 + a.len < 0 || b1 + b.len < 0) continue; const ia = a0 < 3, ib = b0 < 3; let first; if (ia != ib) first = ia; else if (ia) continue; else { const k = a.let === b ? -6 : b.let === a ? 6 : 0; first = a0 / Math.max(a.v, 3) + (a.stand ? 9 : 0) + k < b0 / Math.max(b.v, 3) + (b.stand ? 9 : 0); }
      const lose = first ? b : a, win = first ? a : b, z = (first ? b0 : a0) - 3.5; win.let = lose; if (lose.wall == null || z < lose.wall) { lose.wall = z; lose.wby = win; }
    }
  }
  // buses: {x, y, h, v, len, boxes, at?, move?}; at(x) je poloha předního článku o x metrů dál, move(dt, volno, rychlost překážky) vozem popojede
  step(dt, buses, ex, ey) {
    this.t += dt; const C = this.cars, put = []; this.frame(buses); this.yieldBus(buses, dt);
    for (const b of buses) {
      if (b.move) { const H = 5 + b.v * 1.3 + b.v * b.v / 5; this.soft = 0; let g = this.gap(b, b.at, b.boxes[0].l, 2.35, H, 1e3 + b.pr, 1.4); b.by = this.by; if (b.wall != null && b.wall < g) { g = Math.max(.05, b.wall); this.by = b.by = b.wby; this.soft = 1; } if (b.red != null && b.red < g) { g = b.red; this.by = b.by = null; } b.move(dt, g, this.by && !this.soft ? Math.max(0, this.by.v * this.dir) : 0, (a, side) => this.hits(a, b) || side && this.hits(a, b, this.S)); }
      // úsek silnice pod vozem stačí hledat jednou za pár kroků
      let best = [5, 0], be = null; if (b.eg && b.eg.n > 0 && b.move) { be = b.eg.e; if (be) best = [0, Math.min(be.L, b.eg.s += b.v * dt)]; b.eg.n--; }
      else { for (const e of this.near(b.x, b.y)) { const q = this.proj(e, b.x, b.y); if (q[0] < best[0] && Math.cos(q[2] - b.h) > .6) { best = q; be = e; } } b.eg = {e: be, s: best[1], n: 3}; }
      if (!be) { b.red = null; continue; } const c = {bus: 1, s: best[1], v: b.v, len: b.len, l: b.ped && !be.one ? 0 : be.lanes - 1, e: be}; be.cars.push(c); put.push(be);
      let f = be, d = -c.s, red = null; for (let k = 0; k < 3 && f && d < 80; k++) { if (!b.ped && f.stop != null && d + f.stop > -2 && d + f.stop < 75) {
          // autobus si přivolá zelenou, nejdéle na 20 s, pak dostanou volno ostatní směry; na červenou čeká
          const X = f.X, z = d + f.stop - (b.box?.l || 12) / 2; if (b.v > 1 || b.by && !b.stand || b.red != null) { if (X.until <= this.t && this.t > (X.rest || 0)) { X.force = f.g; X.f0 = this.t; X.until = this.t + 3; } else if (X.until > this.t && X.force == f.g) { if (this.t - X.f0 < 20) X.until = this.t + 3; else X.rest = X.until + 25; } }
          if (z > -1 && !this.light(X, f.g) && z > b.v * b.v / 7 - .5) red = Math.max(.05, z); break;
        } d += f.L; f = this.out[f.to].filter(q => q != f.rev).sort((p, q) => Math.cos(q.h0 - f.h1) - Math.cos(p.h0 - f.h1))[0]; }
      b.red = red;
    }
    // vzdálená auta stačí posouvat třikrát méně často
    this.n++; for (let i = C.length; i--;) { const c = C[i]; c.dt += dt; if (Math.abs(c.x - ex) + Math.abs(c.y - ey) > 420 && (c.no + this.n) % 3 && c.dt < .5) continue; const h = c.dt; c.dt = 0; this.drive(c, i, h, ex, ey); }
    for (const e of put) e.cars = e.cars.filter(c => !c.bus);
    if (C.length < this.want * .5 && !this.warm) { while (C.length < this.want * .97 && this.want > 1 && (this.g = (this.g || 0) + 1) < this.want * 4) this.spawn(true, ex, ey); this.warm = 1; this.g = 0; }
    for (let k = 0; k < 12 && C.length < this.want; k++) this.spawn(false, ex, ey);
    if (C.length > this.want * 1.12 + 3) { let w = 0, d = 0; for (let i = 0; i < C.length; i++) { const q = Math.hypot(C[i].x - ex, C[i].y - ey); if (q > d) { d = q; w = i; } } if (d > 200) { this.drop(w); } }
  }
  drop(i) { const C = this.cars, c = C[i]; c.e.cars.splice(c.e.cars.indexOf(c), 1); C[i] = C[C.length - 1]; C.pop(); c.box.x = 1e9; }
  // krok jednoho auta; px, py, ph je předchozí poloha pro plynulé kreslení
  drive(c, i, dt, ex, ey) {
    c.px = c.x; c.py = c.y; c.ph = c.h; c.t0 = this.t; c.T = dt;
    const e = c.e, v0 = e.v * c.ag, n0 = c.rt[0]; let gap = 1e3, dv = 0; this.soft = 0; c.by = null;
    const g0 = this.gap(c, x => this.ahead(c, x), c.len, 1.7, 6 + c.v * 1.4 + c.v * c.v / 5, this.rank(c), .9); if (g0 < 1e3) { gap = g0; dv = c.v - (this.soft ? 0 : Math.max(0, this.by.v * this.dir)); c.by = this.by; }
    const wall = s => { const g = s - c.s - c.len / 2; if (g > -1.2 && g < gap) { gap = Math.max(.05, g); dv = c.v; c.by = null; } };
    // do křižovatky vjede, jen když se za ni vejde
    const line = e.stop ?? e.yield; if (line != null && c.by && c.by.v < 1 && c.s + c.len / 2 < line + .5) { const end = c.s + c.len / 2 + g0; if (end > line + 1 && end < line + 13 + c.len) wall(line); }
    if (e.stop != null && c.s < e.stop) { const L = this.light(e.X, e.g); if (L == 0 || L == 1 && e.stop - c.s > c.v * 1.6) wall(e.stop); }
    else if (e.yield != null && c.s < e.yield && e.yield - c.s < 26) { if (this.busy(e) && c.w < 9) { wall(e.yield); if (c.v < .4) c.w += dt; } }
    let vm = v0; const rest = e.L - c.s;
    if (n0) { const n = n0.e, t = Math.abs(Math.atan2(Math.sin(n.h0 - e.h1), Math.cos(n.h0 - e.h1))), vt = t > 1 ? 4.2 : t > .45 ? 7 : 99; vm = Math.min(vm, Math.sqrt(vt * vt + 3.4 * Math.max(0, rest - 4))); vm = Math.min(vm, Math.sqrt(n.v ** 2 + 3.4 * rest) + 1); } else vm = Math.min(vm, 2 + Math.sqrt(3 * rest));
    const ss = 1.9 + Math.max(0, c.v * 1.1 + c.v * dv / 3.6), a = 1.7 * (1 - Math.pow(c.v / vm, 4) - (ss / Math.max(.3, gap)) ** 2), acc = Math.max(-8, Math.min(1.7, a));
    c.v = Math.max(0, c.v + acc * dt); if (c.v * dt > gap - .4) c.v = Math.max(0, (gap - .4) / dt);
    // nová poloha; kdyby se v ní obrysy dotkly, auto zůstane stát
    let ds = c.v * dt, q = null, h = c.h; if (!(ds > 1e-4)) ds = 0;
    if (ds) {
      q = this.ahead(c, ds); let th = q[2]; const mx = q[0] - c.x, my = q[1] - c.y; if (mx * mx + my * my > 1e-5 && c.ox * c.ox + c.oy * c.oy > .02) th = Math.atan2(my, mx); h += Math.atan2(Math.sin(th - h), Math.cos(th - h)) * Math.min(1, dt * (.5 + c.v));
      const t = this.probe; t.x = q[0]; t.y = q[1]; t.h = h; t.l = c.len; t.w = 1.8; t.z = c.box.z; const k = this.hits(t, c); if (k && !this.hits(c.box, c, this.B, b => b === k)) { ds = 0; c.v = 0; c.by = k.o; }
    }
    c.brake += ((acc < -.7 || c.v < .3 ? 1 : 0) - c.brake) * Math.min(1, dt * 8); c.jam = c.v < .2 && c.by ? c.jam + dt : 0; const D = Math.hypot(c.x - ex, c.y - ey); c.idle = c.v < .5 ? c.idle + dt : Math.max(0, c.idle - dt * 2); let dead = c.jam > (D > 170 ? 4 : 14) && this.loop(c) || D > 170 && c.idle > 75;
    if (ds > 0) {
      const f = Math.exp(-ds / SL); c.ox *= f; c.oy *= f; c.lat = shift(c, ds); c.s += ds; c.x = q[0]; c.y = q[1]; c.h = h;
      while (!dead && c.s >= c.e.L) {
        const n = c.rt[0]?.e; if (!n || n.on !== this.k + this.cx && D > 170) { dead = true; break; }
        const l = c.rt.shift().l, o = this.pos(c.e, c.e.L, c.l), z = this.pos(n, 0, l), k = Math.exp(-(c.s - c.e.L) / SL); c.ox += (o[0] - z[0]) * k; c.oy += (o[1] - z[1]) * k; c.e.cars.splice(c.e.cars.indexOf(c), 1); c.s -= c.e.L; c.e = n; c.l = l; c.w = 0; n.cars.push(c);
      }
    }
    if (dead) { this.lost = (this.lost || 0) + (c.jam > 3 ? 1 : 0); this.drop(i); return; }
    const B = c.box; B.x = c.x; B.y = c.y; B.h = c.h; this.route(c);
  }
  // po skoku v čase: auta, která by stála v autobusu, zmizí
  clear(boxes) { for (const b of boxes) for (let i = this.cars.length; i--;) { const c = this.cars[i]; if (Math.abs(c.x - b.x) + Math.abs(c.y - b.y) < 16 && !apart(b, c.box) && overlap(b, c.box, c.x - b.x, c.y - b.y, Math.cos(b.h), Math.sin(b.h))) this.drop(i); } }
  // poloha pro kreslení mezi dvěma kroky, t je čas od posledního kroku
  draw(c, t) { const k = Math.min(1, (this.t - c.t0 + t) / c.T), d = Math.atan2(Math.sin(c.h - c.ph), Math.cos(c.h - c.ph)); return [c.px + (c.x - c.px) * k, c.py + (c.y - c.py) * k, c.ph + d * k]; }
  reset() { for (const c of this.cars) c.e.cars.length = 0; this.cars.length = 0; this.warm = 0; this.cx = 1e9; }
}
