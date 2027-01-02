// Zaparkovaná auta: kde je u zdi, plotu, stromu nebo sloupu místo a zbude průjezd pro kolo. Která místa jsou obsazená, je odhad.
import {CARS} from './cars.js';
import {overlap} from './traffic.js';
const S = 16, PASS = 2.6, key = (x, y) => Math.floor(x / S) * 8192 + Math.floor(y / S);
// protíná úsečka obrys b zvětšený o m?
const cross = (b, c, s, ax, ay, bx, by, m) => {
  const u = ax - b.x, v = ay - b.y, d = bx - ax, e = by - ay; let t0 = 0, t1 = 1, p = u * c + v * s, q = d * c + e * s, r = b.l / 2 + m;
  for (let k = 0; k < 2; k++) { if (Math.abs(q) < 1e-6) { if (Math.abs(p) > r) return false; } else { const f = (-r - p) / q, g = (r - p) / q; t0 = Math.max(t0, Math.min(f, g)); t1 = Math.min(t1, Math.max(f, g)); if (t0 > t1) return false; } p = v * c - u * s; q = e * c - d * s; r = b.w / 2 + m; }
  return true;
};
export class Kerb {
  // trees: čtverce stromů (trees.js), bars: ploty a zdi z mapy, poles: sloupy trolejí; posts se doplní, až stojí lampy a značky
  constructor({bld, tr, mhd, trees, bars, poles, walks}) { Object.assign(this, {bld, tr, mhd, trees}); this.paths(walks); this.P = new Map(); this.posts(poles); const G = this.G = new Map(); for (const [, , p] of bars) for (let i = 2; i < p.length; i += 2) { const a = p[i - 2], b = p[i - 1], c = p[i], d = p[i + 1], n = Math.ceil(Math.hypot(c - a, d - b) / 12); for (let k = 0; k < n; k++) { const o = [a + (c - a) * k / n, b + (d - b) * k / n, a + (c - a) * (k + 1) / n, b + (d - b) * (k + 1) / n], q = key((o[0] + o[2]) / 2, (o[1] + o[3]) / 2); (G.get(q) || G.set(q, []).get(q)).push(...o); } } for (const [k, v] of G) G.set(k, Float32Array.from(v)); }
  posts(l) { for (const [x, y] of l) { const k = key(x, y); (this.P.get(k) || this.P.set(k, []).get(k)).push(x, y); } }
  // pěší cesty a cyklostezky z mapy (roads.bin): auto na nich nestojí, jinak se po nich nedá projít ani projet
  paths(r) { const G = new Map(); for (let q = 0, o = 0; q < r.n.length; o += r.n[q++]) if (r.c[q] > 9 && r.c[q] < 13) for (let i = o + 1; i < o + r.n[q]; i++) { const [a, b, c, d] = [r.p[i * 2 - 2], r.p[i * 2 - 1], r.p[i * 2], r.p[i * 2 + 1]].map(v => v / 100), n = Math.ceil(Math.hypot(c - a, d - b) / 12); for (let k = 0; k < n; k++) { const s = [a + (c - a) * k / n, b + (d - b) * k / n, a + (c - a) * (k + 1) / n, b + (d - b) * (k + 1) / n], g = key((s[0] + s[2]) / 2, (s[1] + s[3]) / 2); (G.get(g) || G.set(g, []).get(g)).push(...s); } } for (const [k, v] of G) G.set(k, Float32Array.from(v)); this.F = G; }
  onPath(b) { const c = Math.cos(b.h), s = Math.sin(b.h); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const g = this.F.get(key(b.x + i * S, b.y + j * S)); if (g) for (let n = 0; n < g.length; n += 4) if (cross(b, c, s, g[n], g[n + 1], g[n + 2], g[n + 3], -.05)) return true; } return false; }
  // domy v dosahu čtverce (x0, y0, x1, y1)
  houses(x0, y0, x1, y1) { const {bld: B} = this, b = B.b, F = B.reach(), o = []; for (let x = x0 - 100; x < x1 + 200; x += 100) for (let y = y0 - 100; y < y1 + 200; y += 100) for (const q of B.near.get(B.key(x, y)) || []) { const X = b.c[q * 2] / 100, Y = b.c[q * 2 + 1] / 100, r = F[q] + 6; if (b.base[q] > 220 || b.eave[q] - b.base[q] < 80 || X < x0 - r || X > x1 + r || Y < y0 - r || Y > y1 + r) continue; o.push(q); } return [...new Set(o)]; }
  // obrys v domě nebo blíž než m od zdi
  wall(b, H, m) {
    const {bld: B} = this, D = B.b, F = B.reach(), c = Math.cos(b.h), s = Math.sin(b.h), R = Math.hypot(b.l, b.w) / 2 + m;
    for (const q of H) { const cx = D.c[q * 2] / 100, cy = D.c[q * 2 + 1] / 100, px = b.x - cx, py = b.y - cy; if (px * px + py * py > (F[q] + R) ** 2) continue; let o = B.RP[q], ins = false;
      for (let r = 0; r < D.nr[q]; r++) { const n = D.rl[B.RI[q] + r]; for (let e = 0, f = n - 1; e < n; f = e++) { const ax = D.rp[(o + f) * 2] / 100, ay = D.rp[(o + f) * 2 + 1] / 100, bx = D.rp[(o + e) * 2] / 100, by = D.rp[(o + e) * 2 + 1] / 100; if (ay > py != by > py && px < (bx - ax) * (py - ay) / (by - ay) + ax) ins = !ins; if (Math.min(ax, bx) < px + R && Math.max(ax, bx) > px - R && Math.min(ay, by) < py + R && Math.max(ay, by) > py - R && cross(b, c, s, ax + cx, ay + cy, bx + cx, by + cy, m)) return true; } o += n; } if (ins) return true; }
    return false;
  }
  // plot, sloup (m od obrysu) nebo kmen
  post(b, T, m, t) {
    const c = Math.cos(b.h), s = Math.sin(b.h), at = (x, y, r) => { const u = x - b.x, v = y - b.y; return Math.abs(u * c + v * s) < b.l / 2 + r && Math.abs(v * c - u * s) < b.w / 2 + r; };
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const k = key(b.x + i * S, b.y + j * S), g = this.G.get(k), p = this.P.get(k); if (g) for (let n = 0; n < g.length; n += 4) if (cross(b, c, s, g[n], g[n + 1], g[n + 2], g[n + 3], .04)) return true; if (p) for (let n = 0; n < p.length; n += 2) if (at(p[n], p[n + 1], m)) return true; }
    for (let n = 0; n < T.length; n += 2) if (at(T[n], T[n + 1], t)) return true; return false;
  }
  // ke které straně auta je osa ulice (1 vlevo), 0 = žádná poblízku
  side(x, y, h) { let m = 9, E = null; for (const e of this.tr.near(x, y)) { const d = this.tr.by4(e, x, y, 9) ? this.tr.proj(e, x, y) : null; if (d && d[0] < m && Math.abs(Math.cos(d[2] - h)) > .7) { m = d[0]; E = e; } } if (!E) return 0; const s = Math.sin(h), c = Math.cos(h); return this.tr.proj(E, x - s * .5, y + c * .5)[0] < this.tr.proj(E, x + s * .5, y - c * .5)[0] ? 1 : -1; }
  // auta čtverce k, která se opravdu vejdou: vyznačená stání mají přednost, auto u zdi se posune k ose ulice, a když ani to nestačí, vynechá se
  cell(PK, k) {
    const L = [...PK.get(k) || []], o = []; if (!L.length) return o; L.sort((a, b) => b[7] - a[7]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of L) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const H = this.houses(x0, y0, x1, y1), T = [], mk = (q, x = q[0], y = q[1]) => { const c = CARS[q[5]]; return {x, y, h: q[2], l: c.L + .3, w: Math.max(1.85, c.W + .04)}; }, N = [];
    for (const t of this.trees) { const [a, b, c, d] = t.box; if (a > x1 + 9 || c < x0 - 9 || -d > y1 + 9 || -b < y0 - 9) continue; const A = t.hi.instanceMatrix.array; for (let i = 0; i < t.hi.count; i++) { const x = A[i * 16 + 12], y = -A[i * 16 + 14]; if (x > x0 - 9 && x < x1 + 9 && y > y0 - 9 && y < y1 + 9) T.push(x, y); } }
    // sousední čtverce: každá dvojice se hlídá jen z jedné strany
    for (const n of [k - 4096, k - 4097, k - 4095, k - 1]) for (const q of PK.get(n) || []) if (q[0] > x0 - 7 && q[0] < x1 + 7 && q[1] > y0 - 7 && q[1] < y1 + 7) N.push(mk(q));
    const hit = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 11 && overlap(a, b, b.x - a.x, b.y - a.y);
    for (const q of L) { const [x, y, h] = q, c = Math.cos(h), s = Math.sin(h), C = CARS[q[5]], lot = q[7], sd = lot ? 0 : this.side(x, y, h), body = {x, y, h, l: C.L, w: C.W}, D = this.bld.b.c, F = this.bld.far, W = H.filter(i => (D[i * 2] / 100 - x) ** 2 + (D[i * 2 + 1] / 100 - y) ** 2 < (F[i] + 7) ** 2); let ok = null;
      const near = T.length ? (r => { const l = []; for (let i = 0; i < T.length; i += 2) if (Math.abs(T[i] - x) < 6 && Math.abs(T[i + 1] - y) < 6) l.push(T[i], T[i + 1]); return l; })() : T;
      for (const d of lot ? [0, .3, -.3, .6, -.6, .9, -.9] : sd ? [0, .2, .4, .6, .8, 1, 1.2, 1.4] : [0]) { body.x = lot ? x + c * d : x - s * d * sd; body.y = lot ? y + s * d : y + c * d * sd; if (!this.wall(body, W, lot ? .15 : .3) && !this.post(body, near, lot ? .15 : .25, .3) && !this.onPath(body)) { ok = mk(q, body.x, body.y); break; } }
      if (!ok || o.some(a => hit(a.box, ok) || a.way && hit(a.way, ok)) || N.some(a => hit(a, ok)) || this.tr.inLane(ok) || this.mhd.onRoute(ok)) continue;
      // pruh pro kolo podél auta na straně vozovky
      if (sd) { const u = C.W / 2 + .1 + PASS / 2, w = {x: ok.x - s * u * sd, y: ok.y + c * u * sd, h, l: C.L, w: PASS}; if (this.wall(w, W, 0) || this.post(w, near, .05, .15) || o.some(a => hit(a.box, w)) || N.some(a => hit(a, w))) continue; ok.way = w; }
      q[0] = ok.x; q[1] = ok.y; q.box = ok; o.push(q); }
    return o;
  }
}
