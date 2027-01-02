// Silniční doprava. Není živá: hustota vychází ze sčítání dopravy (ŘSD 2020), jinde z odhadu podle třídy silnice,
// a z obvyklého průběhu dne. Řidiči drží odstup (model IDM), stojí na semaforech, dávají přednost
// a nikdy nevjedou do obrysu jiného vozidla. Stejným krokem popojíždějí i autobusy MHD.
import {CARS, carModel, carPaint} from './cars.js';
import {LANE, split, streetHalf} from './lanes.js';
import {begin, follow, prior} from './rider.js';

const DAY = [.6, .4, .3, .4, .9, 2.6, 5.6, 7.6, 6.8, 5.7, 5.6, 5.9, 6, 6.2, 7.3, 8, 7.6, 6.2, 4.6, 3.4, 2.4, 1.7, 1.2, .8];   // % denního počtu
const END = [1.5, 1.1, .8, .7, .7, 1, 1.8, 2.8, 4.6, 6.2, 7, 7, 6.4, 6.2, 6.6, 6.8, 6.9, 6.6, 6, 4.8, 3.6, 2.8, 2.2, 1.7];
const TOP = [4e4, 4e4, 4e4, 4e4, 12e3, 3e3, 3e3, 800, 200, 0];   // víc aut denně ulice toho druhu neunese, jeden pruh pak nejvýš 9000
const G = 40, BOX = 16, SL = 4.5, SW = 11;   // SL, SW: jak rychle auto přejde do nového směru v zatáčce a do jiného pruhu
const key = p => Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10);

// vyhnutí doprava: o.lat je současný posun, o.lt cílový, mění se jen za jízdy
export const shift = (o, x) => { const k = o.sr || .28; return o.lat + Math.max(-x * k, Math.min(x * k, o.lt - o.lat)); };
// vozidla v různých úrovních (most a silnice pod ním) si nepřekážejí
const apart = (a, b) => a.z != null && b.z != null && Math.abs(a.z - b.z) > 2.2;
// překrývají se dva natočené obdélníky? c, s je směr prvního, dx, dy spojnice středů
export function overlap(a, b, dx, dy, c = Math.cos(a.h), s = Math.sin(a.h)) {
  const C = Math.cos(b.h), S = Math.sin(b.h), p = Math.abs(c * C + s * S), q = Math.abs(c * S - s * C), al = a.l / 2, aw = a.w / 2, bl = b.l / 2, bw = b.w / 2;
  return Math.abs(dx * c + dy * s) < al + bl * p + bw * q && Math.abs(dx * s - dy * c) < aw + bl * q + bw * p && Math.abs(dx * C + dy * S) < bl + al * p + aw * q && Math.abs(dx * S - dy * C) < bw + al * q + aw * p;
}

export class Traffic {
  constructor(net, cap) {
    this.cap = cap; this.cars = []; this.active = []; this.t = 0; this.cx = 1e9; this.r = 0; this.want = 0; this.B = new Map(); this.K = []; this.nb = []; this.probe = {}; this.S = new Map(); this.n = 0;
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
    this.zones(); this.signals(net);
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
      const e = {p: q, s: sum, L, from, to, c: r[1], v: Math.max(3, r[4] / 3.6 * (r[1] == 8 ? .5 : .92)), lanes, one: !!one, flow: Math.min(Math.min(r[11], TOP[r[1]]) / (one ? 1 : 2), lanes * 9e3), cars: [], h0: h(0, 1), h1: h(q.length - 2, q.length - 1), mx: (q[0][0] + q[q.length - 1][0]) / 2, my: (q[0][1] + q[q.length - 1][1]) / 2, half: r[1] == 8 ? 1.3 : LANE / 2, hw: streetHalf(r), sh: one ? 0 : (opp - own) * LANE / 2, name: r[2]};
      e.d = q.slice(1).map((b, i) => { const g = h(i, i + 1); return [Math.cos(g), Math.sin(g), g]; }); this.E.push(e); this.out[from].push(e); this.into[to].push(e); return e;
    };
    const a = node(p[0]), b = node(p[p.length - 1]); let f, g;
    if (one >= 0) f = mk(p, s, a, b, F, B);
    if (one <= 0) g = mk([...p].reverse(), s.map(v => L - v).reverse(), b, a, B, F);
    if (f && g) { f.rev = g; g.rev = f; }
  }
  // úseky kolem místa; seznam pro čtverec se pamatuje, ptají se na něj tisíckrát při stavbě plotů i stání
  near(x, y) { const k = this.cell(x, y), M = this.nr ??= new Map(); let l = M.get(k); if (!l) { const o = new Set(); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const e of this.grid.get(k + i * 4096 + j) || []) o.add(this.E[e]); if (M.size > 4000) M.clear(); M.set(k, l = [...o]); } return l; }
  // leží místo blíž než r od kraje vozovky (jen ulice s třídou menší než c)?
  nigh(x, y, r, c = 99) { for (const e of this.near(x, y)) if (e.c < c && this.by4(e, x, y, e.hw + r) && this.proj(e, x, y)[0] < e.hw + r) return true; return false; }
  by4(e, x, y, r) { const b = e.bb ??= e.p.reduce((b, q) => [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])], [1e9, 1e9, -1e9, -1e9]); return x > b[0] - r && y > b[1] - r && x < b[2] + r && y < b[3] + r; }
  proj(e, x, y) { let m = 1e9, k = 0, l = 0, t = 0; const p = e.p; for (let i = 1; i < p.length; i++) { const a = p[i - 1], q = p[i], dx = q[0] - a[0], dy = q[1] - a[1], l2 = dx * dx + dy * dy || 1e-6, c = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / l2)), u = x - a[0] - dx * c, v = y - a[1] - dy * c, d = u * u + v * v; if (d < m) { m = d; k = i; l = l2; t = c; } } return [Math.sqrt(m), e.s[k - 1] + Math.sqrt(l) * t, Math.atan2(p[k][1] - p[k - 1][1], p[k][0] - p[k - 1][0])]; }
  mark(q, tol, fn) { for (const e of this.near(q[0], q[1])) { const [d, s] = this.proj(e, q[0], q[1]); if (d < Math.min(tol, 1.2) && s > e.L * .5) fn(e, s); } }
  signals(net) {
    const S = net.signals.filter(s => s[2]), cl = []; this.X = cl;
    for (const s of S) { let c = cl.find(c => c.pts.some(p => Math.hypot(p[0] - s[0], p[1] - s[1]) < 36)); if (!c) cl.push(c = {pts: [], id: cl.length, t: 0, ext: 0, on: 0, ap: []}); c.pts.push(s); }
    const at = s => [...this.near(s[0], s[1])].filter(e => { const [d, q] = this.proj(e, s[0], s[1]); return e.c < 8 && d < 1.2 && q > e.L * .5; });
    // rozlehlá křižovatka nebo dvě těsně za sebou mají jedno řízení
    for (const c of cl) { c.E = new Set(c.pts.flatMap(at)); c.N = new Set(); for (const e of c.E) { c.N.add(e.to); for (const f of this.out[e.to]) if (f.L < 30 && !this.J[f.to]) c.N.add(f.to); } }
    const link = (a, b) => [...b.E].some(x => this.into[x.to].some(e => e.L < 40 && e.c < 8 && a.N.has(e.from)));
    for (let i = 0; i < cl.length; i++) for (let j = 0; j < cl.length; j++) { const a = cl[i], b = cl[j]; if (i == j || !(link(a, b) || link(b, a)) || !a.pts.some(p => b.pts.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 70)) || a.pts.length + b.pts.length > 26) continue; a.pts.push(...b.pts); for (const e of b.E) a.E.add(e); for (const n of b.N) a.N.add(n); cl.splice(j, 1); if (j < i) i--; j = -1; }
    cl.forEach((c, i) => { c.id = i; });
    this.heads = [];
    for (const c of cl) {
      for (const s of c.pts) this.mark(s, 6, (e, at) => { if (e.stop != null || e.c > 7) return; e.stop = Math.max(1, at - 2.5); e.X = c; c.ap.push(e); });
      if (!c.ap.length) continue;
      // ramena stejné křižovatky, kterým v mapě semafor chybí
      for (const n of new Set(c.ap.filter(e => e.L - e.stop < 45 && this.J[e.to] == 1).map(e => e.to))) for (const e of this.into[n]) if (e.stop == null && e.c < 8 && e.L > 12) { e.stop = Math.max(1, e.yield ?? e.L - e.ri - .5); e.X = c; c.ap.push(e); }
      const inner = (e, L = 0) => (L += e.L) < 55 && this.J[e.from] != 2 && this.into[e.from].every(f => f == e.rev || f.c > 7 || f.X == c || !this.J[e.from] && inner(f, L)) && this.into[e.from].some(f => f != e.rev);
      const main = c.ap.reduce((a, b) => a.flow >= b.flow ? a : b).h1; let w0 = 0, w1 = 0;
      const g1 = e => Math.abs(Math.cos(e.h1 - main)) > .7 ? 0 : 1, free = e => c.ap.every(f => f.to != e.to || g1(f));   // uzel, kde hlavní směr nekříží, má volno s ním
      for (const e of c.ap) { e.g = free(e) ? 0 : g1(e); e.g ? w1 += e.flow : w0 += e.flow; this.heads.push({e, g: e.g, X: c}); }
      // mezi dvěma uzly jedné křižovatky se dojíždí volně, řídí ji semafory na krajích
      for (const h of this.heads) if (h.X == c && inner(h.e)) h.e.g = h.g = 2;
      c.cycle = 62 + c.id * 7 % 26; c.split = w1 ? Math.min(.76, Math.max(.4, w0 / (w0 + w1))) : .78; c.t = c.id * 17.3 % c.cycle;
    }
  }
  // autobus si prodlouží zelenou nejvýš o 10 s, nebo zkrátí zelenou ostatním, když už trvala aspoň 12 s; žlutá proběhne vždy
  prefer(X, g, dt) {
    const a = X.cycle * X.split, t = X.t; if (this.light(X, g) == 2) { if (X.ext < 10 && (g ? X.cycle - 5 : a - 5) - t < 1) { X.ext += dt; X.hold = 1; } }
    else if (g ? t > 12 && t < a - 5 : t > a + 14 && t < X.cycle - 5) X.t = g ? a - 5 : X.cycle - 5;
  }
  light(X, g) {   // 0 červená, 1 žlutá, 2 zelená
    if (g == 2) return 2; const t = X.t, a = X.cycle * X.split;
    return g ? t > a + 2 && t < X.cycle - 5 ? 2 : t >= X.cycle - 5 && t < X.cycle - 2 ? 1 : 0 : t < a - 5 ? 2 : t < a - 2 ? 1 : 0;
  }
  share(h, end) { const c = end ? END : DAY, i = h | 0, f = h - i; return (c[i % 24] * (1 - f) + c[(i + 1) % 24] * f) / 100 * (end ? .68 : 1); }
  // vybere úseky v okolí kamery; poloměr se zmenší, aby skutečná hustota nepřesáhla počet kreslených aut
  region(cx, cy, reach, h, end) {
    const k = this.share(h, end); if (Math.hypot(cx - this.cx, cy - this.cy) < Math.max(40, this.r * .08) && Math.abs(k - this.k) < .002 && Math.abs(reach - this.reach) < reach * .2) return;
    Object.assign(this, {cx, cy, k, reach}); const L = [];
    // obvykle stačí o něco víc než minulý poloměr; když se počet aut nenaplní, vezme se celý dohled
    for (let lim = this.r && !this.all ? Math.min(reach, this.r * 1.25 + 60) : reach; ; lim = reach) { L.length = 0; let s = 0; for (const e of this.E) { const u = e.mx - cx, v = e.my - cy, a = lim + e.L / 2; if (u * u + v * v >= a * a) continue; L.push([Math.sqrt(u * u + v * v) - e.L / 2, e]); s += e.flow * k / 3600 * e.L / (e.v * .72); } this.all = lim >= reach && s <= this.cap; if (lim >= reach || s > this.cap) break; }
    L.sort((a, b) => a[0] - b[0]); let n = 0; this.active = []; this.r = 0; this.cum = [];
    for (const [d, e] of L) { const m = e.flow * k / 3600 * e.L / (e.v * .72) + 0; if (n + m > this.cap) break; e.m = m; n += m; e.on = this.k + cx; this.active.push(e); this.cum.push(n); this.r = d; }
    this.want = n;
  }
  spawn(fill, ex, ey) {
    for (let z = 0; z < 6; z++) {
      const r = Math.random() * this.want; let a = 0, b = this.cum.length - 1; while (a < b) { const m = a + b >> 1; this.cum[m] < r ? a = m + 1 : b = m; }
      const e = this.active[a]; if (!e || e.L < 8 || e.cars.length > e.m * 1.3 + 1) continue; const s = Math.random() * (e.L - 4) + 2; if (this.J[e.to] && s > e.L - e.ri - 4 || this.J[e.from] && s < e.ro + 4) continue; const nx = this.next(e), [a0, b0] = this.lanes(e, nx), l = a0 + Math.random() * (b0 - a0 + 1) | 0, q = this.pos(e, s, l); if (!fill && Math.hypot(q[0] - ex, q[1] - ey) < 170) continue;
      const m = carModel(Math.random()), len = CARS[m].L; if (this.hits({x: q[0], y: q[1], h: q[2], l: len + 5, w: 2, z: this.zat?.(q[0], q[1], q[2])}, null)) continue;
      const c = {e, s, l, nx, v: e.v * .6, m, paint: carPaint(Math.random()), len, ag: .86 + Math.random() * .26, h: q[2], ox: 0, oy: 0, w: 0, x: q[0], y: q[1], brake: 0, no: this.no = (this.no || 0) + 1, rt: [], sl: SL, hold: 0, trip: 400 + Math.random() * 1600, jam: 0, idle: 0, lat: 0, lt: 0, dt: 0, od: 0, zt: 0, cz: -1e9, px: q[0], py: q[1], ph: q[2], t0: this.t, T: .1};
      c.box = {x: c.x, y: c.y, h: c.h, l: len, w: 1.8, z: this.zat?.(c.x, c.y, c.h), o: c}; this.route(c); e.cars.push(c); this.cars.push(c); this.add(c.box); return;
    }
  }
  next(e) {   // do protisměru se na křižovatce neobrací, když jde jet jinam
    let o = this.out[e.to].filter(f => f != e.rev && (f.c < 8 || e.c == 8 || Math.random() < .12)); if (!o.length) o = this.out[e.to].filter(f => f != e.rev); if (!o.length) return null;
    const w = o.map(f => (f.flow + 40) * (Math.cos(f.h0 - e.h1) < -.75 ? .001 : .35 + Math.max(0, Math.cos(f.h0 - e.h1)) * 1.4)); let r = Math.random() * w.reduce((a, b) => a + b); for (let i = 0; i < o.length; i++) if ((r -= w[i]) <= 0) return o[i]; return o[0];
  }
  pos(e, s, l, raw) {
    const S = e.s, n = S.length - 1; let i = 1; if (n > 8) { let a = 1, b = n; while (a < b) { const m = a + b >> 1; S[m] < s ? a = m + 1 : b = m; } i = a; } else while (i < n && S[i] < s) i++;
    const d = e.d[i - 1], a = e.p[i - 1], t = s - S[i - 1], o = e.one ? (l - (e.lanes - 1) / 2) * LANE + (e.xa ? e.xa * Math.max(0, 1 - s / 30) : 0) + (e.xb ? e.xb * Math.max(0, 1 - (e.L - s) / 30) : 0) : (l + .5) * 2 * e.half + e.sh; return [a[0] + d[0] * t + d[1] * o, a[1] + d[1] * t - d[0] * o, d[2]];
  }
  // ---------- křižovatky: vozidlo si před vjezdem zabere celou dráhu až za křižovatku. Dostane ji, jen když se
  // nekříží s dráhou někoho, kdo ji už má, a když se za křižovatku celé vejde. Uvnitř tak nikdo nezůstane stát.
  side(e, f) { const s = Math.sin(f.h0 - e.h1), c = Math.cos(f.h0 - e.h1); return c > .75 ? 0 : s < 0 ? 1 : -1; }   // 1 vpravo, -1 vlevo
  // J: 1 křižovatka ulic, 2 jen výjezd z dvora nebo parkoviště; ri, ro: kde na úseku křižovatka začíná a končí
  zones() {
    // kde se dva jednosměrné pásy spojují do jedné ulice, pruhy se k její ose přimknou zprava, jinak by jely proti sobě
    const near = (a, b) => Math.cos(a - b), split = new Set();
    this.out.forEach((o, n) => { const I = this.into[n], two = o.filter(f => f.rev && f.c < 8); if (two.length != 1) return; const f = two[0], x = o.filter(e => e.one && e.c < 8), y = I.filter(e => e.one && e.c < 8); if (x.length != 1 || y.length != 1 || near(x[0].h0, f.rev.h1) < .7 || near(y[0].h1, f.h0) < .7 || near(x[0].h0, y[0].h1) > -.6) return; const sh = (e, f) => (e.lanes - 1) * LANE / 2 + LANE / 2 + f.sh; x[0].xa = sh(x[0], f.rev); y[0].xb = sh(y[0], f); if (o.length + I.length == 4) split.add(n); });
    // dva protisměrné pásy blíž, než by se na ně jejich pruhy vešly
    for (const e of this.E) if (e.one && e.lanes > 1 && e.L > 20) { const p = this.pos(e, e.L / 2, (e.lanes - 1) / 2); let m = 1e9; for (const f of this.near(p[0], p[1])) if (f != e && f.one && f.c < 8) { const q = this.proj(f, p[0], p[1]); if (Math.cos(q[2] - p[2]) < -.9 && q[0] < m && q[1] > 1 && q[1] < f.L - 1) m = q[0]; } if (m < e.lanes * LANE) e.lanes = Math.max(1, m / LANE | 0); }
    this.J = this.out.map((o, n) => { const a = new Set(), m = new Set(); for (const e of o) { a.add(e.to); if (e.c < 8) m.add(e.to); } for (const e of this.into[n]) { a.add(e.from); if (e.c < 8) m.add(e.from); } return split.has(n) ? 0 : m.size > 2 ? 1 : a.size > 2 ? 2 : 0; });
    const R = (n, h, own) => { let r = 3; for (const [l, d] of [[this.out[n], 0], [this.into[n], Math.PI]]) for (const f of l) { if (f == own || f == own.rev || f.c == 8 && own.c < 8) continue; const g = (d ? f.h1 + d : f.h0) - h, s = Math.abs(Math.sin(g)); if (Math.cos(g) < -.94) continue; r = Math.max(r, Math.min(13, f.hw / Math.max(s, .3) + 1.2)); } return r; };
    // úzké napojení: souběžné pruhy obou ulic se rozejdou až dál od uzlu
    const wide = (r, e, end) => { for (const f of end ? this.into[e.to] : this.out[e.from]) { if (f == e || f.c == 8 && e.c < 8 || Math.cos(end ? f.h1 - e.h1 : f.h0 - e.h0) < .7) continue; for (; r < Math.min(46, e.L); r += 2) { const s = end ? e.L - r : r; let m = 1e9; for (const l of [0, e.lanes - 1]) { const p = this.pos(e, s, l), t = this.proj(f, p[0], p[1])[1]; for (const k of [0, f.lanes - 1]) { const q = this.pos(f, t, k); m = Math.min(m, Math.hypot(q[0] - p[0], q[1] - p[1])); } } if (m > 2.6) break; } } return r; };
    for (const e of this.E) { e.ri = this.J[e.to] ? wide(R(e.to, e.h1 + Math.PI, e), e, 1) : 0; e.ro = this.J[e.from] ? wide(R(e.from, e.h0, e), e, 0) : 0; }
  }
  // zabrané dráhy, které už vozidlo projelo, se uvolní
  release(buses) { for (const b of buses) b.sn = this.t; const K = this.K; let m = 0; for (const k of K) { const o = k.o; if (o.gone || o.boxes && o.sn !== this.t || k.b < o.tl) continue; o.tl = o.boxes ? o.F - o.len : o.od - o.len / 2; if (o.tl > k.b || k.soft && k.t < this.t - 1.2) continue; if (!k.soft && o.v < .2 && o.tl + o.len < k.a && this.t - k.t > 3) { this.back(o, k); continue; } K[m++] = k; } K.length = m; }
  // kdo nakonec nevjel (červená, zastávka), dráhu vrátí
  back(o, k) { o.cz = Math.min(o.cz, k.a - .6); o.zt = o.boxes ? 0 : o.od; o.zi = 0; o.zq = 0; k.b = -1e9; }
  undo(o, hd) { for (const k of this.K) if (k.o === o && !k.soft && k.b > 0 && hd < k.a) this.back(o, k); }
  eta(v, d) { return d <= 0 ? 0 : Math.max(d / 9, (Math.sqrt(v * v + 3 * d) - v) / 1.5); }
  // smí vozidlo o na dráhu p? vrací toho, na koho se čeká
  clash(o, p, hd, tl, w) {
    if (this.me && prior(this, o, p, hd, tl)) return this.me;
    const a = p[0], z = p[p.length - 1], x = (a.x + z.x) / 2, y = (a.y + z.y) / 2, r = p.r;
    for (const k of this.K) {
      if (k.o === o || k.soft && !(k.o.w > w) || Math.abs(k.x - x) > r + k.r || Math.abs(k.y - y) > r + k.r || k.b < 0 || apart(p, k)) continue;
      if (!o.boxes && k.o.e === o.e && k.o.l === o.l) continue;
      const u = k.o, ut = u.tl; let m0 = 1e9, m1 = -1e9, k0 = 1e9, k1 = -1e9, g0 = 1e9, h0 = 0;
      for (const q of k.p) { if (q.d + 1.7 < ut) continue; for (const s of p) { const dx = q.x - s.x, dy = q.y - s.y; if (dx * dx + dy * dy > 16 || !overlap(s, q, dx, dy, s.c, s.s)) continue; if (s.c * q.c + s.s * q.s > .94) { if (s.d < g0) { g0 = s.d; h0 = q.d; } continue; } if (s.d < m0) m0 = s.d; if (s.d > m1) m1 = s.d; if (q.d < k0) k0 = q.d; if (q.d > k1) k1 = q.d; } }
      const uh = ut + u.len;
      if (g0 < 1e8) { const x = (g0 - hd) - (h0 - uh); if (x < u.len + 1 && x > -o.len - 3 - u.v) return u; }   // zařazují se vedle sebe do stejného pruhu
      if (m0 > 1e8) continue; if (k.soft) return u;
      if ((k0 - 2 - uh) / Math.max(u.v, 8) > this.eta(o.v, m1 + 2 - tl) + (u.boxes ? 3 : 1.2)) continue;   // projede dřív, než druhý přijede
      if (u.v > 2 && !u.boxes && (m0 - 2 - hd) / Math.max(o.v, 8) > this.eta(u.v, k1 + 2 - ut) + .6) continue;          // druhý bude pryč dřív, než sem dojede
      return u;
    }
    return null;
  }
  // je vozidlo už uvnitř křižovatky, do které patří i místo d? pak dojede, i když mezitím padla červená
  inside(o, hd, d) { for (const k of this.K) if (k.o === o && !k.soft && k.a < hd - .3 && k.b > d) return true; return false; }
  claim(o, p, b, soft) { let k = this.K.find(k => k.o === o && k.soft); if (!k) this.K.push(k = {o}); const a = p[0], z = p[p.length - 1]; Object.assign(k, {p, a: p[0].d, b, soft, t: this.t, x: (a.x + z.x) / 2, y: (a.y + z.y) / 2, r: p.r, z: p.z}); }
  path(o, a, b, at) {
    const p = []; let q = at(a - 1.3); for (let d = a; d <= b + 1.3; d += 2.6) { const n = at(d + 1.3), h = Math.atan2(n[1] - q[1], n[0] - q[0]); p.push({x: (q[0] + n[0]) / 2, y: (q[1] + n[1]) / 2, h, c: Math.cos(h), s: Math.sin(h), l: 3.4, w: o.boxes ? 2.7 : 2.1, d}); q = n; }
    if (!p.length) return null; const A = p[0], Z = p[p.length - 1], x = (A.x + Z.x) / 2, y = (A.y + Z.y) / 2; p.r = 3; for (const s of p) p.r = Math.max(p.r, Math.hypot(s.x - x, s.y - y) + 3); p.z = (o.boxes ? o.boxes[0] : o.box).z; return p;
  }
  // blíží se k výjezdu ze dvora někdo po ulici?
  busy(n, e) { for (const f of this.into[n]) if (f != e && f != e.rev && f.c < 8) for (const c of f.cars) { const d = f.L - c.s; if (d < Math.max(8, c.v * 3.4) && (c.v > .5 || d < 5)) return c; } return null; }
  // vzdálenost, za kterou auto zatím nesmí; mimo dosah křižovatky určí jen, kdy se má podívat znovu
  zone(c, dt) {
    const hd = c.od + c.len / 2, reach = c.v * c.v / 4 + c.v * 1.6 + 7; let D = c.od - c.s, e = c.e, l = c.l, a = null, b = 0, ea = null, minor = 0, i = 0, lim = 1e9, full = false, X = null, red = 0; const N = c.rt.length, seq = [];
    for (; i <= N; i++) {
      const r = c.rt[i], n = r?.e, j = n ? this.J[e.to] : 0; seq.push(e, l, D);
      if (j == 1 || j == 2 && (e.c == 8 || n.c == 8)) {
        const E = D + e.L, line = e.stop ?? e.yield, z = E + n.ro; let y = E - e.ri; if (line != null && line < e.L - e.ri && line > e.L - e.ri - 30) y = D + line;
        if (z > c.cz + .5) {
          if (a == null) { y = Math.max(y, c.cz); if (y > hd + reach) { c.zt = c.od + Math.max(.5, y - hd - reach); return 1e9; } a = y; b = z; ea = e; X = e.X; if (e.stop != null && D + e.stop > c.od && this.light(e.X, e.g) < 2) red = 1; if (j == 2) minor = e.to + 1; }
          else if (y - b < c.len + 2.5 && b - a < 80) { b = Math.max(b, z); if (e.stop != null && e.X != X && this.light(e.X, e.g) < 2) red = 1; if (j == 2) minor = e.to + 1; }
          else { lim = y; full = e.stop != null ? this.light(e.X, e.g) < 2 : e.yield != null; break; }
        }
      }
      if (!n || a == null && D + e.L > hd + reach + 40) break; D += e.L; e = n; l = r.l;
    }
    if (a == null) { c.zt = c.od + 4; return 1e9; }
    const g = a - hd; c.zby = null; c.zt = c.od; if (red && g > -1) { c.w = 0; return ea.stop != null ? 1e9 : g; }
    // vedlejší ulice se rozhlíží až u čáry
    if (ea.stop == null && ea.yield != null && g > 4 + c.v * .8) return g;
    if ((c.zq = (c.zq || 0) - dt) > 0 && g < 900) { if (c.v < .4) c.w += dt; c.zby = c.zb; return g < -1.5 ? 1e9 : g; } c.zq = .3;
    const force = g < -1.5; let by = null, wait = 0;
    // na řadu přijde až ten, kdo stojí první
    if (!force) for (let k = 0; k < seq.length && !wait; k += 3) for (const o of seq[k].cars) if (o !== c && o.l === seq[k + 1]) { const d = seq[k + 2] + o.s, u = o.o || o; if (d > c.od && d < a && (u.cz ?? -1e9) - (o.o ? u.F : u.od) < a - d - 1) { wait = 1; break; } }
    if (wait) { c.zb = null; return g; }
    // vejde se za křižovatku?
    if (!force) {
      // pomalé auto vpředu může hned zastavit (kdo má dráhu zabranou, ten ji dojede), místo za ním ještě zaplní ti mezi námi a ti, kdo tam z jiné ulice už jedou
      const need = b + c.len + .8, q = []; let sum = 0, slow = null; const z = seq[seq.length - 3], zl = seq[seq.length - 2];
      for (const k of this.K) if (!k.soft && k.ex === z && k.xl === zl && k.o !== c) { let on = 0; for (let i = 0; i < seq.length; i += 3) if (seq[i] === k.o.e) on = 1; if (!on) sum += k.o.len + 2; }
      for (let k = 0; k < seq.length; k += 3) for (const o of seq[k].cars) if (o !== c && o.l === seq[k + 1]) { const d = seq[k + 2] + o.s; if (d > c.od && d < need + 60) q.push([d - (o.bus ? o.len - 6 : o.len / 2), o]); }
      q.sort((x, y) => x[0] - y[0]); for (const [t, o] of q) { const u = o.o || o; if (o.v < 4.5 && !(u.cz > (o.o ? u.F : u.od + u.len / 2) - u.len) && t + o.v * 1.2 + o.v * o.v / 4 - sum < need) { slow = o; break; } if (t < lim && (u.v < 4.5 || u.w > 0) && u.cz - (o.o ? u.F : u.od + u.len / 2) < lim - t - u.len) full = true; sum += o.len + 2; }
      if (slow) by = slow.o || slow; else if (full && lim - sum < need) by = c;   // příští čára, před kterou se může zastavit
      if (!by && minor && c.w < 25) { const m = this.busy(minor - 1, ea); if (m) by = m.o || m; }
    }
    const room = !by, p = this.path(c, Math.max(a, c.od), b, d => this.ahead(c, d - c.od)); if (!p) { c.cz = b; return 1e9; }
    if (room && !force) { by = this.clash(c, p, hd, hd - c.len, c.w); if (by && c.w > 3 && by.v < .2) { c.by = by; if (this.loop(c)) by = null; c.by = null; } }   // druhý stojí kvůli mně: projet
    if (!by) { this.claim(c, p, b, false); const k = this.K.find(k => k.o === c && k.b === b); k.ex = seq[seq.length - 3]; k.xl = seq[seq.length - 2]; c.cz = b; c.w = 0; c.zq = 0; c.tl = hd - c.len; return 1e9; }
    if (room && c.w > 10) this.claim(c, p, b, true); if (c.v < .4) c.w += dt; c.zb = c.zby = by === c ? null : by; return g;
  }
  // totéž pro autobus, který jede po své trase; má přednost před auty
  // trasa autobusu se v místech, kde se pásy spojují, přimkne k ose stejně jako pruhy aut
  fit(l) {
    l.fit = 1; for (let i = 0; i < l.p.length; i++) { const x = l.path[i * 2], y = l.path[i * 2 + 1], a = Math.max(0, i - 1), b = Math.min(l.p.length - 1, i + 1), h = Math.atan2(l.path[b * 2 + 1] - l.path[a * 2 + 1], l.path[b * 2] - l.path[a * 2]);
      for (const e of this.near(x, y)) { if (!e.xa && !e.xb) continue; const q = this.proj(e, x, y); if (q[0] > .6 || q[1] < 1 || q[1] > e.L - 1 || Math.cos(q[2] - h) < .8) continue; const w = this.pos(e, q[1], 0), v = this.pos(e, q[1], 0, 1); l.p[i] = [l.p[i][0] + w[0] - v[0], l.p[i][1] + w[1] - v[1]]; break; } }
  }
  lineZones(b) {
    const l = b.l, o = []; if (!this.nd) { this.nd = new Map(); this.J.forEach((j, n) => { if (j != 1) return; const e = this.out[n][0] || this.into[n][0], q = this.out[n][0] ? e.p[0] : e.p[e.p.length - 1], r = Math.max(...this.out[n].map(e => e.ro), ...this.into[n].map(e => e.ri)), c = this.cell(q[0], q[1]); (this.nd.get(c) || this.nd.set(c, []).get(c)).push([q[0], q[1], r]); }); }
    const best = new Map(), put = () => { for (const [n, q] of best) if (q[2]) { o.push([q[1] - n[2], q[1] + n[2]]); best.delete(n); } };
    for (let d = 0; d <= l.len; d += 3) { const p = b.M.at(l, d), i = p[0], j = p[1]; for (const q of best.values()) q[2] = 1; for (let u = -1; u < 2; u += 2) for (let v = -1; v < 2; v += 2) for (const n of this.nd.get(this.cell(i + u * 8, j + v * 8)) || []) { const w = Math.hypot(n[0] - i, n[1] - j), q = best.get(n); if (w > 7) continue; if (!q) best.set(n, [w, d, 0]); else { q[2] = 0; if (w < q[0]) { q[0] = w; q[1] = d; } } } put(); }
    for (const q of best.values()) q[2] = 1; put(); return l.zo = o.sort((a, b) => a[0] - b[0]);
  }
  on(b, d) { const q = b.M.at(b.l, d), r = b.M.at(b.l, d + 1); return {x: q[0], y: q[1], h: Math.atan2(r[1] - q[1], r[0] - q[0])}; }
  busZone(b) {
    const Z = b.l.zo || this.lineZones(b), F = b.F; b.zby = null; b.tl = F - b.len; let i = b.zi || 0; b.cz ??= -1e9; while (i < Z.length && Z[i][1] <= Math.max(b.tl, b.cz + .5)) i++; b.zi = i; if (i >= Z.length) return 1e9;
    let [a, e] = Z[i]; const reach = b.v * b.v / 4 + b.v * 2 + 8; a = Math.max(a, b.cz); if (a - F > reach) return 1e9;
    while (++i < Z.length && Z[i][0] - e < b.len + 3 && e - a < 80) e = Math.max(e, Z[i][1]);
    const s = b.S[b.k], g = a - F; if (s < a + 1 && s > F - 3 && !(b.F0 > s + .5 && b.rest > 4)) return 1e9; if (b.red != null && b.red < g + 8) return 1e9;
    const force = b.cz < -1e8 && g < -1; if (s > a + 1 && s < e) e = s;
    if (b.wall != null && b.wall < e + b.len - F && !force && g > -1) { b.zby = b.wby; return g; }
    if ((b.zq = (b.zq || 0) - 1) > 0) { b.zby = b.zb; return g; } b.zq = 3;
    const p = this.path(b, Math.max(a, F), Math.max(e, F + 1), d => b.M.at(b.l, d)); let by = null, full = null;
    if (!force && p) {
      for (let d = F + 3; d < a; d += 3) { const t = this.hits({x: 0, y: 0, h: 0, l: 3, w: 2, z: b.box.z, ...this.on(b, d)}, b, this.B, t => (t.o.cz ?? 1e9) < 1e9 && t.o.cz - (t.o.boxes ? t.o.F : t.o.od) < a - d - 3 && Math.cos(t.h - b.h) > .3); if (t) { b.zb = t.o; b.zby = t.o; return g; } }
      if (e != s) for (let d = Math.max(a, F) + 2; d < e + b.len + 1; d += 4) { const q = this.on(b, d), t = this.hits({...q, l: 4, w: 2.2, z: b.box.z}, b, this.B, t => t.o.v < 1.5 && Math.cos(t.h - q.h) > .5); if (t) { by = full = t.o; break; } }
      by ||= this.clash(b, p, F, b.tl, 1e3); if (by && b.jam > 3 && by.v < .2) { b.by = by; if (this.loop(b)) by = null; }
    }
    if (by) { b.w = 1e3; if (p && !full) this.claim(b, p, e, true); b.zb = b.zby = by; return g; }
    if (p) this.claim(b, p, e, false); b.cz = e; b.zq = 0; return 1e9;
  }
  // ---------- obrysy vozidel: každé vozidlo se dívá po vlastní dráze a zastaví před tím, co do ní zasahuje
  // B jsou skutečné obrysy (autobus má dva články)
  add(b, M = this.B) { const k = Math.floor(b.x / BOX) * 8192 + Math.floor(b.y / BOX), c = M.get(k); c ? c.push(b) : M.set(k, [b]); }
  hits(a, own, M = this.B, ok) {
    const R = (a.l + a.w) / 2 + 7, i0 = Math.floor((a.x - R) / BOX), i1 = Math.floor((a.x + R) / BOX), j0 = Math.floor((a.y - R) / BOX), j1 = Math.floor((a.y + R) / BOX); let c, s, best = null, bd = 1e9;
    for (let u = i0; u <= i1; u++) for (let v = j0; v <= j1; v++) { const L = M.get(u * 8192 + v); if (L) for (const b of L) { if (b.o === own || apart(a, b)) continue; const dx = b.x - a.x, dy = b.y - a.y, d = dx * dx + dy * dy, R = (a.l + a.w + b.l + b.w) / 2; if (d > R * R || d > bd) continue; if (c == null) { c = Math.cos(a.h); s = Math.sin(a.h); } if (overlap(a, b, dx, dy, c, s) && (!ok || ok(b))) { best = b; bd = d; } } }
    return best;
  }
  // zaparkovaná auta v okolí kamery, aby do nich nikdo neuhnul
  parked(list) { this.S.clear(); for (const b of list) { b.o ??= {v: 0, h: b.h}; this.add(b, this.S); } }
  // stojí tenhle obrys v některém jízdním pruhu?
  inLane(b) { for (const e of this.near(b.x, b.y)) { if (!this.by4(e, b.x, b.y, 9.01)) continue; const q = this.proj(e, b.x, b.y); if (q[0] > 9) continue; for (const d of [-2.5, 0, 2.5]) for (let l = 0; l < e.lanes; l++) { const z = this.pos(e, Math.max(0, Math.min(e.L, q[1] + d)), l), dx = b.x - z[0], dy = b.y - z[1]; if (dx * dx + dy * dy < 40 && overlap({h: z[2], l: 5, w: 1.95}, b, dx, dy)) return true; } } return false; }
  // kudy auto pojede: seznam dalších úseků i s pruhem
  route(c) {
    let r = c.rt[c.rt.length - 1], e = r ? r.e : c.e, l = r ? r.l : c.l, L = c.e.L - c.s, n = c.nx; for (const r of c.rt) L += r.e.L;
    while (n && L < 110 && c.rt.length < 16) {
      const m = this.next(n), t = this.side(e, n), [a, b] = this.lanes(n, m), o = this.off(e, l, 1); let k = t > 0 ? n.lanes - 1 : 0; if (!t) for (let j = 1; j < n.lanes; j++) if (Math.abs(this.off(n, j) - o) < Math.abs(this.off(n, k) - o)) k = j;
      l = Math.max(a, Math.min(b, k)); if (b > a && n.L > 60 && Math.random() < .3) l = a + Math.random() * (b - a + 1) | 0;
      c.rt.push({e: n, l, sl: t || Math.abs(Math.sin(n.h0 - e.h1)) > .35 ? SL : SW}); L += n.L; e = n; n = m;
    }
    c.nx = n;
  }
  // odstup pruhu od osy ulice; na konci úseku včetně přimknutí k ose
  off(e, l, end) { return e.one ? (l - (e.lanes - 1) / 2) * LANE + ((end ? e.xb : e.xa) || 0) : (l + .5) * 2 * e.half + e.sh; }
  // ze kterých pruhů úseku e se jede dál do n: vlevo z levého, vpravo z pravého, rovně z těch, které za křižovatkou pokračují
  lanes(e, n) {
    const N = e.lanes - 1; if (!n || !N) return [0, N]; const t = this.side(e, n); if (t) return t < 0 ? [0, N > 2 ? 1 : 0] : [N, N];
    let a = N, b = 0; for (let j = 0; j < n.lanes; j++) { const o = this.off(n, j); let k = 0; for (let i = 1; i <= N; i++) if (Math.abs(this.off(e, i, 1) - o) < Math.abs(this.off(e, k, 1) - o)) k = i; a = Math.min(a, k); b = Math.max(b, k); } return [a, b];
  }
  // poloha auta o x metrů dál, včetně plynulého přechodu mezi pruhy
  ahead(c, x) {
    let e = c.e, l = c.l, s = c.s + x, ox = c.ox * Math.exp(-x / c.sl), oy = c.oy * Math.exp(-x / c.sl);
    for (const r of c.rt) { if (s < e.L) break; const a = this.pos(e, e.L, l), b = this.pos(r.e, 0, r.l), k = Math.exp(-(s - e.L) / r.sl); ox += (a[0] - b[0]) * k; oy += (a[1] - b[1]) * k; s -= e.L; e = r.e; l = r.l; }
    const q = this.pos(e, Math.min(s, e.L), l), y = shift(c, x); return [q[0] + ox + Math.sin(q[2]) * y, q[1] + oy - Math.cos(q[2]) * y, q[2]];
  }
  // všechno, co leží do vzdálenosti H před vozidlem (a těsně kolem něj)
  around(o, H, M, out) {
    out.length = 0; const c = Math.cos(o.h), s = Math.sin(o.h), R = H / 2 + 8, x = o.x + c * H / 2, y = o.y + s * H / 2, i1 = Math.floor((x + R) / BOX), j0 = Math.floor((y - R) / BOX), j1 = Math.floor((y + R) / BOX);
    for (let i = Math.floor((x - R) / BOX); i <= i1; i++) for (let j = j0; j <= j1; j++) { const L = M.get(i * 8192 + j); if (L) for (let k = 0; k < L.length; k++) { const b = L[k]; if (b.o === o || o.box && apart(o.box, b)) continue; const dx = b.x - x, dy = b.y - y; if (dx * dx + dy * dy < R * R) out.push(b); } } return out;
  }
  // vzdálenost k první překážce na dráze; at(x) vrací polohu středu zkoumaného obrysu
  look(o, at, l, w, H) {
    this.by = null; const B = this.around(o, H, this.B, this.nb); if (!B.length && !(o.lt > .1) && !o.ps) return 1e3;
    const c = Math.cos(o.h), s = Math.sin(o.h), a = this.probe; a.l = l; a.w = w; a.z = o.box?.z;
    const test = x => {
      const q = at(x); a.x = q[0]; a.y = q[1]; a.h = q[2]; const C = Math.cos(a.h), S = Math.sin(a.h);
      for (const b of B) { if (o.ps && b.o.rider) continue; const dx = b.x - a.x, dy = b.y - a.y, R = (l + w + b.l + b.w) / 2; if (dx * dx + dy * dy < R * R && (x > 7 || (b.x - o.x) * c + (b.y - o.y) * s > 0) && overlap(a, b, dx, dy, C, S)) return b; }
      if (o.lt > o.lat || o.lt > .1 || o.ps) { const b = this.hits(a, o, this.S); if (b) return b; }
      return null;
    };
    for (let x = .4; x < H; x += 2.2) { let b = test(x); if (!b) continue; let y = Math.max(0, x - 2.2), z = x; if (x > .5) for (let k = 0; k < 3; k++) { const m = (y + z) / 2, q = test(m); if (q) { z = m; b = q; } else y = m; } else y = 0; test(z); this.by = b.o; this.dir = Math.cos(b.h - a.h); return y; }
    return 1e3;
  }
  // v protisměru si vozidla uhnou ke kraji, když tím získají místo
  gap(o, at, l, w, H, max) {
    if (o.ps) return this.look(o, at, l, w, H);
    if (o.lt && (o.tk = (o.tk || 0) + 1) % 12 == 0) { const t = o.lt; o.lt = 0; if (this.look(o, at, l, w, H + 14) < 900) o.lt = t; }
    let g = this.look(o, at, l, w, H); if (g > 900 || this.dir > -.3) return g;
    const t0 = o.lt; let bt = t0; for (const t of [.45, .9, 1.4]) { if (t > max || t <= t0) continue; o.lt = t; const q = this.look(o, at, l, w, H); if (q > g + .5) { g = q; bt = t; if (q > 900) break; } }
    o.lt = bt; if (g < 900) { this.look(o, at, l, w, H); if (this.dir < -.3) g = Math.max(0, g - 5); } return g;
  }
  frame(buses) {
    const B = this.B, z = this.zat ? b => { b.z = b.o?.lz ?? this.zat(b.x, b.y, b.h); } : () => {}; B.clear(); for (const b of buses) for (const q of b.boxes) { z(q); this.add(q); } for (const c of this.cars) { const b = c.box; b.x = c.x; b.y = c.y; b.h = c.h; z(b); this.add(b); }
  }
  // dva nebo víc vozů, které stojí navzájem v cestě: couvne ten s nejmenší předností
  loop(c) { let o = c.by, n = 0; while (o && n++ < 12) { if (o === c) return true; o = o.by; } return false; }
  // Kde se dráhy dvou autobusů kříží nebo potkávají v úzkém místě, tam pustí jeden druhého a počká před ním.
  // b.wall je vzdálenost, za kterou vůz zatím nesmí.
  yieldBus(buses, dt) {
    if ((this.yb = (this.yb || 0) - dt) > 0) { for (const b of buses) if (b.wall != null) b.wall -= b.v * dt; return; } this.yb = .3; const L = buses.filter(b => b.trace); for (const b of L) { b.wall = null; b.tr = null; }
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y; if (dx * dx + dy * dy > 120 * 120 || apart(a.box, b.box)) continue; const A = a.tr ??= a.trace(), B = b.tr ??= b.trace(); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (const p of A) for (const q of B) { const u = q.x - p.x, v = q.y - p.y; if (u * u + v * v > 30) continue; const c = Math.cos(p.h - q.h); if (c > .6) continue; const w = c < -.75 ? 1.7 : 2.6; p.w = q.w = w; if (!overlap(p, q, u, v)) continue; a0 = Math.min(a0, p.f); a1 = Math.max(a1, p.f); b0 = Math.min(b0, q.f); b1 = Math.max(b1, q.f); }
      if (a0 > 1e8 || a1 + a.len < 0 || b1 + b.len < 0) continue; const ia = a0 < 3, ib = b0 < 3; let first; if (ia != ib) first = ia; else if (ia) continue; else if ((a.cz > a.F) != (b.cz > b.F)) first = a.cz > a.F; else { const k = a.let === b ? -6 : b.let === a ? 6 : 0; first = a0 / Math.max(a.v, 3) + (a.stand ? 9 : 0) + k < b0 / Math.max(b.v, 3) + (b.stand ? 9 : 0); }
      const lose = first ? b : a, win = first ? a : b, z = (first ? b0 : a0) - 3.5; win.let = lose; if (lose.wall == null || z < lose.wall) { lose.wall = z; lose.wby = win; }
    }
  }
  // buses: {x, y, h, v, len, boxes, at?, move?}; at(x) je poloha předního článku o x metrů dál, move(dt, volno, rychlost překážky) vozem popojede
  step(dt, buses, ex, ey) {
    this.t += dt; for (const X of this.X) { if (X.cycle) { if (X.hold) X.hold = 0; else X.t += dt; if (X.t >= X.cycle) { X.t -= X.cycle; X.ext = 0; } } } const C = this.cars, put = []; this.frame(buses); begin(this, buses); this.yieldBus(buses, dt); this.release(buses);
    for (const b of buses) {
      if (b.move) { const H = 5 + b.v * 1.3 + b.v * b.v / 5; this.soft = 0; let g = this.gap(b, b.at, b.boxes[0].l, 2.35, H, 1.4); b.by = this.by; b.tb = 1; const fw = this.me || b.ps ? follow(this, b, b.at, b.boxes[0].l, 2.5, dt) : 1e3, fv = this.rv; if (fw < g) { b.tb = 0; g = fw; this.by = b.by = this.me; this.dir = this.me.v ? fv / this.me.v : 0; } const zw = this.busZone(b); if (zw < g) { b.tb = 0; g = Math.max(.05, zw); this.by = b.by = b.zby; this.soft = 1; } if (b.wall != null && b.wall < g) { b.tb = 0; g = Math.max(.05, b.wall); this.by = b.by = b.wby; this.soft = 1; } if (b.red != null && b.red < g) { g = b.red; this.by = b.by = null; } b.move(dt, g, this.by && !this.soft ? Math.max(0, this.by.v * this.dir) : 0, (a, side) => this.hits(a, b) || side && this.hits(a, b, this.S)); }
      if (b.off) continue;   // jezdec na cyklostezce není v žádném pruhu
      // úsek silnice pod vozem stačí hledat jednou za pár kroků
      let best = [5, 0], be = null; if (b.eg && b.eg.n > 0 && b.move) { be = b.eg.e; if (be) best = [0, Math.min(be.L, b.eg.s += b.v * dt)]; b.eg.n--; }
      else { for (const e of this.near(b.x, b.y)) { const q = this.proj(e, b.x, b.y); if (q[0] < best[0] && Math.cos(q[2] - b.h) > .6) { best = q; be = e; } } b.eg = {e: be, s: best[1], n: 3}; }
      if (!be) { b.red = null; continue; } const c = {bus: 1, o: b, s: best[1], v: b.v, len: b.len, l: b.ped && !be.one && !b.rider ? 0 : be.lanes - 1, e: be}; be.cars.push(c); put.push(be);
      let f = be, d = -c.s, red = null; for (let k = 0; k < 3 && f && d < 80; k++) { if (!b.ped && f.stop != null && d + f.stop > -2 && d + f.stop < 75 && !this.inside(b, b.F, b.F + d + f.stop - b.boxes?.[0].l / 2)) {
          // autobus si zelenou prodlouží nebo přivolá, na červenou čeká
          const X = f.X, z = d + f.stop - (b.box?.l || 12) / 2; if (b.v > 1 || b.by && !b.stand || b.red != null) this.prefer(X, f.g, dt);
          if (z > -1 && !this.light(X, f.g) && z > b.v * b.v / 7 - .5) red = Math.max(.05, z); break;
        } d += f.L; f = this.out[f.to].filter(q => q != f.rev).sort((p, q) => Math.cos(q.h0 - f.h1) - Math.cos(p.h0 - f.h1))[0]; }
      b.red = red; if (red != null && b.cz > b.F) this.undo(b, b.F);
    }
    // vzdálená auta stačí posouvat třikrát méně často
    this.n++; for (let i = C.length; i--;) { const c = C[i]; c.dt += dt; if (Math.abs(c.x - ex) + Math.abs(c.y - ey) > 420 && (c.no + this.n) % 3 && c.dt < .5) continue; const h = c.dt; c.dt = 0; this.drive(c, i, h, ex, ey); }
    for (const e of put) e.cars = e.cars.filter(c => !c.bus);
    if (C.length < this.want * .5 && !this.warm) { while (C.length < this.want * .97 && this.want > 1 && (this.g = (this.g || 0) + 1) < this.want * 4) this.spawn(true, ex, ey); this.warm = 1; this.g = 0; }
    for (let k = 0; k < 12 && C.length < this.want; k++) this.spawn(false, ex, ey);
    if (C.length > this.want * 1.12 + 3) { let w = 0, d = 0; for (let i = 0; i < C.length; i++) { const q = Math.hypot(C[i].x - ex, C[i].y - ey); if (q > d) { d = q; w = i; } } if (d > 200) { this.drop(w); } }
  }
  drop(i) { const C = this.cars, c = C[i]; c.e.cars.splice(c.e.cars.indexOf(c), 1); C[i] = C[C.length - 1]; C.pop(); c.box.x = 1e9; c.gone = 1; }
  // krok jednoho auta; px, py, ph je předchozí poloha pro plynulé kreslení
  drive(c, i, dt, ex, ey) {
    c.px = c.x; c.py = c.y; c.ph = c.h; c.t0 = this.t; c.T = dt;
    const e = c.e, v0 = e.v * c.ag, n0 = c.rt[0]; let gap = 1e3, dv = 0; c.by = null;
    const g0 = this.gap(c, x => this.ahead(c, x), c.len, 1.7, 6 + c.v * 1.4 + c.v * c.v / 5, .9); if (g0 < 1e3) { gap = g0; dv = c.v - Math.max(0, this.by.v * this.dir); c.by = this.by; } c.tb = 1;
    if (this.me || c.ps) { const g = follow(this, c, x => this.ahead(c, x), c.len, 1.8, dt); if (g < gap) { gap = g; dv = c.v - this.rv; c.by = this.me; c.tb = 0; } }
    const wall = s => { const g = s - c.s - c.len / 2; if (g > -1.2 && g < gap) { gap = Math.max(.05, g); dv = c.v; c.by = null; } };
    if (e.stop != null && c.s < e.stop) { const L = this.light(e.X, e.g); if ((L == 0 || L == 1 && e.stop - c.s > c.v * 1.6) && !this.inside(c, c.od + c.len / 2, c.od + e.stop - c.s)) { wall(e.stop); if (c.cz > c.od + c.len / 2) this.undo(c, c.od + c.len / 2); } }
    if (c.od >= c.zt) { const z = this.zone(c, dt); if (z < gap) { gap = Math.max(.05, z); dv = c.v; c.by = c.zby; c.tb = 0; } }
    let vm = v0; const rest = e.L - c.s;
    if (n0) { const n = n0.e, t = Math.abs(Math.atan2(Math.sin(n.h0 - e.h1), Math.cos(n.h0 - e.h1))), vt = t > 1 ? 4.2 : t > .45 ? 7 : 99; vm = Math.min(vm, Math.sqrt(vt * vt + 3.4 * Math.max(0, rest - 4))); vm = Math.min(vm, Math.sqrt(n.v ** 2 + 3.4 * rest) + 1); } else vm = Math.min(vm, 2 + Math.sqrt(3 * rest));
    const ss = 1.9 + Math.max(0, c.v * 1.1 + c.v * dv / 3.6), a = 1.7 * (1 - Math.pow(c.v / vm, 4) - (ss / Math.max(.3, gap)) ** 2), acc = Math.max(-8, Math.min(1.7, a));
    c.v = Math.max(0, c.v + acc * dt); if (c.v * dt > gap - .4) c.v = Math.max(0, (gap - .4) / dt);
    // nová poloha; kdyby se v ní obrysy dotkly, auto zůstane stát
    let ds = c.v * dt, q = null, h = c.h; if (!(ds > 1e-4)) ds = 0;
    // zaklesnutá auta: jedno kousek couvne a chvíli počká, až druhé odjede
    if (c.hold > 0) { c.hold = Math.max(0, c.hold - dt); c.v = ds = 0; } else if (c.jam > 3 && c.tb && c.s > .8 && c.by?.by === c && c.by.tb && (c.by.boxes || !c.by.hold && c.by.no < c.no)) { c.hold = -Math.min(8, c.s - .3); c.jam = 0; c.hby = c.by; }
    if (c.hold < 0) {
      const x = Math.min(1.3 * dt, -c.hold), b = this.probe; let ok = false; c.v = ds = 0; Object.assign(b, {h: c.h, l: c.len, w: 1.8, z: c.box.z}); c.hold += x;
      if (c.s >= x && !(c.hby.v > .5)) for (const k of [0, .35, -.35]) { b.x = c.x - (Math.cos(c.h) + Math.sin(c.h) * k) * x; b.y = c.y - (Math.sin(c.h) - Math.cos(c.h) * k) * x; if (!this.hits(b, c)) { ok = true; break; } }
      if (ok) { c.s -= x; c.od -= x; c.x = c.box.x = b.x; c.y = c.box.y = b.y; const z = this.pos(c.e, c.s, c.l); c.ox = c.x - z[0] - Math.sin(z[2]) * c.lat; c.oy = c.y - z[1] + Math.cos(z[2]) * c.lat; } else c.hold = 0;
      if (c.hold > -.01) c.hold = 3;
    }
    if (ds) {
      q = this.ahead(c, ds); let th = q[2]; const mx = q[0] - c.x, my = q[1] - c.y; if (mx * mx + my * my > 1e-5 && (c.ox * c.ox + c.oy * c.oy > .02 || c.sr)) th = Math.atan2(my, mx); h += Math.atan2(Math.sin(th - h), Math.cos(th - h)) * Math.min(1, dt * (.5 + c.v));
      const t = this.probe; t.x = q[0]; t.y = q[1]; t.h = h; t.l = c.len; t.w = 1.8; t.z = c.box.z; let k = this.hits(t, c); c.kp = 0;
      // vedle v pruhu někdo je: zařadí se až za ním, zatím jede rovně
      if (k && Math.abs(Math.atan2(Math.sin(q[2] - c.h), Math.cos(q[2] - c.h))) < .5) { const g = Math.atan2(Math.sin(q[2] - c.h), Math.cos(q[2] - c.h)); for (const u of [0, 1, .3]) { const H = c.h + g * u, x = c.x + Math.cos(H) * ds, y = c.y + Math.sin(H) * ds; t.x = x; t.y = y; t.h = c.h + g * u * Math.min(1, dt * (.5 + c.v)); if (!this.hits(t, c)) { k = null; q = [x, y]; h = t.h; c.kp = 1; break; } } }
      if (k && (k.o.rider || !this.hits(c.box, c, this.B, b => b === k))) { ds = 0; c.v = 0; c.by = k.o; c.tb = 1; }
    }
    c.brake += ((acc < -.7 || c.v < .3 ? 1 : 0) - c.brake) * Math.min(1, dt * 8); c.jam = c.v < .2 && c.by ? c.jam + dt : 0; const D = Math.hypot(c.x - ex, c.y - ey); c.idle = c.v < .5 ? c.idle + dt : Math.max(0, c.idle - dt * 2); let dead = c.jam > (D > 170 ? 12 : 25) && this.loop(c) || D > 170 && c.idle > 180;
    if (ds > 0) {
      const f = Math.exp(-ds / c.sl); c.ox *= f; c.oy *= f; c.lat = shift(c, ds); c.s += ds; c.od += ds; c.x = q[0]; c.y = q[1]; c.h = h;
      while (!dead && c.s >= c.e.L) {
        const n = c.rt[0]?.e; if (!n || n.on !== this.k + this.cx && D > 170 || D > 260 && c.od > c.trip && n.cars.length > n.m * 1.4 + 1) { dead = true; break; }
        const {l, sl} = c.rt.shift(), o = this.pos(c.e, c.e.L, c.l), z = this.pos(n, 0, l), k = Math.exp(-(c.s - c.e.L) / sl); c.sl = sl; c.ox += (o[0] - z[0]) * k; c.oy += (o[1] - z[1]) * k; c.e.cars.splice(c.e.cars.indexOf(c), 1); c.s -= c.e.L; c.e = n; c.l = l; n.cars.push(c);
      }
      if (c.kp && !dead) { const z = this.pos(c.e, Math.min(c.s, c.e.L), c.l); c.ox = c.x - z[0] - Math.sin(z[2]) * c.lat; c.oy = c.y - z[1] + Math.cos(z[2]) * c.lat; }
    }
    if (dead) { this.lost = (this.lost || 0) + (c.jam > 3 ? 1 : 0); this.drop(i); return; }
    const B = c.box; B.x = c.x; B.y = c.y; B.h = c.h; this.route(c);
  }
  // po skoku v čase: auta, která by stála v autobusu, zmizí
  clear(boxes) { for (const b of boxes) for (let i = this.cars.length; i--;) { const c = this.cars[i]; if (Math.abs(c.x - b.x) + Math.abs(c.y - b.y) < 16 && !apart(b, c.box) && overlap(b, c.box, c.x - b.x, c.y - b.y, Math.cos(b.h), Math.sin(b.h))) this.drop(i); } }
  // poloha pro kreslení mezi dvěma kroky, t je čas od posledního kroku
  draw(c, t) { const k = Math.min(1, (this.t - c.t0 + t) / c.T), d = Math.atan2(Math.sin(c.h - c.ph), Math.cos(c.h - c.ph)); return [c.px + (c.x - c.px) * k, c.py + (c.y - c.py) * k, c.ph + d * k]; }
  reset() { for (const c of this.cars) c.e.cars.length = 0; this.cars.length = 0; this.K.length = 0; this.warm = 0; this.cx = 1e9; }
}
