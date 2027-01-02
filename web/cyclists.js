// Jezdci na kole a na koloběžce. Nejsou živí ani skuteční: jezdí po skutečných cyklostezkách a vedlejších ulicích z mapy,
// počet je odhad podle hodiny, dne, teploty a srážek. Stojí na červenou, dávají přednost a nikdy nevjedou do obrysu
// vozidla ani druhého jezdce. Autům a autobusům se hlásí v Traffic.step jako vozidlo s obrysem (`near`).
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {overlap} from './traffic.js';
import {LANE} from './lanes.js';
import {POSE} from './figures.js';
import {bikeFrame, bikeCrank, tube, paint} from './props.js';

const lim = (x, a, b) => Math.min(b, Math.max(a, x)), turn = a => Math.atan2(Math.sin(a), Math.cos(a)), far = (a, b, t) => a.z != null && b.z != null && Math.abs(a.z - b.z) > (t || 2.2);
// kolik jezdců je venku podle hodiny: všední den a víkend (odhad)
const WORK = [.02, .01, .01, .01, .02, .1, .42, .88, .75, .5, .45, .5, .55, .55, .72, .95, 1, .95, .75, .5, .3, .15, .08, .04], FREE = [.03, .02, .01, .01, .01, .03, .06, .14, .3, .52, .72, .8, .7, .72, .85, .9, .85, .75, .58, .4, .25, .13, .07, .04];
export const riding = (hour, free, t, rain, snow) => { const c = free ? FREE : WORK, h = Math.floor(hour) % 24, w = c[h] + (c[(h + 1) % 24] - c[h]) * (hour % 1); return w * lim(((t + 8) / 25) ** 2 || 0, .04, 1) * (t > 32 ? .7 : 1) * (rain ? .25 : 1) * (snow ? .4 : 1); };

export class Cyclists {
  constructor({tr, mhd, roads, zat, mobile}) { Object.assign(this, {tr, mhd, zat, mobile}); this.cap = mobile ? 14 : 34; this.R = mobile ? 190 : 330; this.list = []; this.near = []; this.no = 0; this.cx = 1e9; this.probe = {}; this.graph(roads); }
  // ---------- síť: cyklostezky a klidné ulice v jednom grafu, každý směr je vlastní úsek
  graph(r) {
    const tr = this.tr, N = this.N = tr.out.map(() => ({out: [], into: []})), G = new Map(), E = this.E = [], P = []; let o = 0; const ok = e => e.c > 3 && e.c < 9;
    for (let q = 0; q < r.n.length; q++) { const n = r.n[q]; if (r.c[q] == 11 && n > 1) { const p = []; for (let i = o; i < o + n; i++) p.push([r.p[i * 2] / 100, r.p[i * 2 + 1] / 100]); P.push(p); } o += n; }
    // body cest blíž než půl metru jsou jeden uzel
    const V = [], at = q => { const a = Math.floor(q[0]), b = Math.floor(q[1]); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const v of G.get((a + i) * 65536 + b + j) || []) if (Math.hypot(v.x - q[0], v.y - q[1]) < .5) return v; const v = {x: q[0], y: q[1], n: 0, id: -1}; V.push(v); const k = a * 65536 + b; (G.get(k) || G.set(k, []).get(k)).push(v); return v; };
    const L = P.map(p => p.map((q, i) => { const v = at(q); v.n += i && i < p.length - 1 ? 1 : 2; if (!i || i == p.length - 1) v.end = (v.end || 0) + 1; return v; })), cut = new Map();
    // kde stezka ústí do klidné ulice nebo ji protíná
    for (const v of V) { let m = v.end == 1 ? 3.2 : .7, b = null, s = 0; for (const e of tr.near(v.x, v.y)) if (ok(e)) { const q = tr.proj(e, v.x, v.y); if (q[0] < m) { m = q[0]; b = e; s = q[1]; } } if (!b) continue; if (s < 2) v.id = b.from; else if (b.L - s < 2) v.id = b.to; else { const w = b.rev && cut.has(b.rev) ? b.rev : b; if (w != b) s = b.L - s; const C = cut.get(w) || cut.set(w, []).get(w), h = C.find(c => Math.abs(c[0] - s) < 2); if (h) v.id = h[1]; else { C.push([s, v.id = N.length]); N.push({out: [], into: []}); } } }
    const node = v => { if (v.id < 0) { v.id = N.length; N.push({out: [], into: []}); } return v.id; };
    L.forEach(l => { let a = 0; for (let k = 1; k < l.length; k++) if (k == l.length - 1 || l[k].n > 1 || l[k].id >= 0) { const p = l.slice(a, k + 1).map(v => [v.x, v.y]), f = node(l[a]), t = node(l[k]); a = k; const x = this.edge(p, f, t, .95, 11), y = this.edge(p.slice().reverse(), t, f, .95, 11); if (x && y) { x.rev = y; y.rev = x; } } });
    const done = new Map(); for (const e of tr.E) if (ok(e) && e.L > .5) {
      const C = (cut.get(e) || cut.get(e.rev)?.map(c => [e.L - c[0], c[1]]) || []).sort((a, b) => a[0] - b[0]), O = (e.one ? (e.lanes - 1) / 2 * LANE : (e.lanes - .5) * 2 * e.half + e.sh) + .35, X = []; let s = 0, f = e.from;
      for (const [z, n] of [...C, [e.L, e.to]]) { const p = [this.axis(e, s)]; for (let i = 0; i < e.s.length; i++) if (e.s[i] > s + .05 && e.s[i] < z - .05) p.push(e.p[i]); p.push(this.axis(e, z)); const x = this.edge(p, f, n, O, e.c, e, s); if (x) X.push(x); s = z; f = n; }
      const Y = done.get(e.rev); if (Y) for (let i = 0; i < X.length; i++) { const y = Y[X.length - 1 - i]; if (y) { X[i].rev = y; y.rev = X[i]; } } done.set(e, X);
    }
    // slepé konce ven: jezdec se na ulici neotáčí
    let n = 1; while (n) { n = 0; for (const e of E) if (!e.dead && !this.outs(e).length) { e.dead = 1; n++; } }
  }
  axis(e, s) { let i = 1; while (i < e.s.length - 1 && e.s[i] < s) i++; const d = e.d[i - 1], t = s - e.s[i - 1]; return [e.p[i - 1][0] + d[0] * t, e.p[i - 1][1] + d[1] * t]; }
  edge(p, from, to, o, c, r, a = 0) {
    p = p.filter((q, i) => !i || Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > .05); if (p.length < 2) return null; const S = [0], h = [], n = []; for (let i = 1; i < p.length; i++) { S.push(S[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); h.push(Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0])); }
    // posun od osy se v lomech rozdělí na oba sousední díly, dráha je tak spojitá
    for (let i = 0; i < p.length; i++) { const A = h[Math.max(0, i - 1)], B = h[Math.min(h.length - 1, i)], m = A + turn(B - A) / 2, k = 1 / Math.max(.6, Math.cos(turn(B - A) / 2)); n.push([Math.sin(m) * k, -Math.cos(m) * k]); }
    const e = {p, S, h, n, L: S.at(-1), from, to, o, c, r, a, h0: h[0], h1: h.at(-1), mx: (p[0][0] + p.at(-1)[0]) / 2, my: (p[0][1] + p.at(-1)[1]) / 2}; this.E.push(e); this.N[from].out.push(e); this.N[to].into.push(e); return e;
  }
  outs(e) { return this.N[e.to].out.filter(f => f != e.rev && !f.dead && Math.cos(f.h0 - e.h1) > -.8); }
  bus(e) { if (e.b == null) { const q = this.pos(e, e.L / 2); e.b = e.r && this.mhd?.onRoute({x: q[0], y: q[1], h: q[2], l: 2, w: 1}) ? 1 : 0; } return e.b; }
  weight(e) { return (e.c == 11 ? 1 : e.c == 8 ? .02 : e.c == 4 ? .06 : .14) * (this.bus(e) ? .12 : 1); }
  next(e) { const o = this.outs(e); if (!o.length) return null; const w = o.map(f => (f.c == 11 ? 6 : f.c == 8 ? .15 : f.c == 4 ? .5 : 1) * (this.bus(f) ? .1 : 1) * (.15 + Math.max(0, Math.cos(f.h0 - e.h1)))); let r = Math.random() * w.reduce((a, b) => a + b); for (let i = 0; i < o.length; i++) if ((r -= w[i]) <= 0) return o[i]; return o[0]; }
  pos(e, s) { const S = e.S; let i = 1; while (i < S.length - 1 && S[i] < s) i++; const a = e.p[i - 1], b = e.p[i], t = (s - S[i - 1]) / (S[i] - S[i - 1]), n = e.n[i - 1], m = e.n[i], u = lim(t, 0, 1); return [a[0] + (b[0] - a[0]) * t + (n[0] + (m[0] - n[0]) * u) * e.o, a[1] + (b[1] - a[1]) * t + (n[1] + (m[1] - n[1]) * u) * e.o, e.h[i - 1]]; }
  route(c) { let L = c.e.L - c.s; for (const r of c.rt) L += r.L; while (L < 70 && c.rt.length < 14) { const e = this.next(c.rt.at(-1) || c.e); if (!e) break; c.rt.push(e); L += e.L; } }
  // poloha o x metrů dál, včetně oblouku mezi úseky
  ahead(c, x) {
    let e = c.e, s = c.s + x; const f = Math.exp(-Math.max(0, x) / 3); let ox = c.ox * f, oy = c.oy * f; for (const r of c.rt) { if (s < e.L) break; const a = this.pos(e, e.L), b = this.pos(r, 0), k = Math.exp(-(s - e.L) / 3); ox += (a[0] - b[0]) * k; oy += (a[1] - b[1]) * k; s -= e.L; e = r; }
    const q = this.pos(e, Math.min(s, e.L)); return [q[0] + ox + Math.sin(q[2]) * c.lat, q[1] + oy - Math.cos(q[2]) * c.lat, q[2]];
  }
  // místa, kde stezka kříží vozovku: [od, do, úsek silnice, kde na něm]
  cross(e) {
    if (e.Z) return e.Z; const Z = e.Z = [], U = e.U = [], tr = this.tr, F = new Set(); if (e.c != 11) return Z; for (let s = 0; ; s += 30) { const q = this.pos(e, Math.min(s, e.L)); for (const f of tr.near(q[0], q[1])) F.add(f); if (s >= e.L) break; }
    for (const f of F) for (let i = 1; i < e.p.length; i++) for (let j = 1; j < f.p.length; j++) {
      const a = e.p[i - 1], b = f.p[j - 1], A = e.h[i - 1], B = f.d[j - 1], ux = Math.cos(A), uy = Math.sin(A), X = ux * B[1] - uy * B[0]; if (Math.abs(X) < .3) continue; const dx = b[0] - a[0], dy = b[1] - a[1], t = (dx * B[1] - dy * B[0]) / X, u = (dx * uy - dy * ux) / X, l = e.S[i] - e.S[i - 1], m = f.s[j] - f.s[j - 1];
      if (t < (i == 1 ? -2 : 0) || t > l + (i == e.p.length - 1 ? 2 : 0) || u < -.6 || u > m + .6) continue; const x = a[0] + ux * t, y = a[1] + uy * t; const s = e.S[i - 1] + t, w = (f.hw + .5) / Math.abs(X), z = this.zat(x, y, A) - this.zat(x, y, B[2]); if (Math.abs(z) > 1.9) { U.push([s - w - 4, s + w + 4, Math.sign(z) * 2.4]); break; } Z.push([s - w - .4, s + w, f, f.s[j - 1] + u, this.zat(x, y, B[2])]); break;
    }
    return Z;
  }
  // podjezd a nadjezd: výškopis má v rampách chybu, jezdec se proto v celém křížení počítá do jiné úrovně
  // na přejezdu je naopak v úrovni vozovky, i když terén vedle ní leží jinak
  level(c, z) { let d = 0; const t = (e, s) => { if (!e) return; for (const u of this.cross(e)) if (s > u[0] - 5 && s < u[1] + 2) z = u[4]; for (const u of e.U || []) if (s > u[0] && s < u[1]) d = u[2]; }; t(c.e, c.s); t(c.rt[0], c.s - c.e.L); if (c.pe) t(c.pe, c.pe.L + c.s); return z + d; }
  // ---------- přednost: vzdálenost, za kterou jezdec zatím nesmí
  zone(c, dt) {
    const tr = this.tr, hd = c.F, reach = c.v * c.v / 3.5 + c.v * .6 + 4; if (c.zt > c.od) return 1e9; let D = c.od - c.s, e = c.e; const Z = [];
    for (let i = 0; i <= c.rt.length; i++) {
      const n = c.rt[i]; for (const z of this.cross(e)) Z.push([D + z[0], D + z[1], z]);
      if (n && e.r && n.r) { const E = D + e.L, r = e.r, end = e.a + e.L > r.L - 1, j = end ? tr.J[r.to] : 0; if (j == 1 || j == 2 && r.c == 8 != (n.r.c == 8)) { const l = r.stop ?? r.yield, a = l != null && l > e.a && l < r.L - r.ri ? D + l - e.a : E - Math.min(r.ri, e.L - .2); Z.push([a, E + Math.max(2, n.r.ro), null, r, j]); } }
      if (!n || D + e.L > hd + reach + 34) break; D += e.L; e = n;
    }
    Z.sort((p, q) => p[0] - q[0]); let a = null, b = 0, red = 0, gap = 0; const cr = [];
    for (const z of Z) { if (z[1] <= Math.max(c.cz + .5, c.F - 1.8)) continue; if (a == null) { a = Math.max(z[0], c.cz); b = z[1]; } else if (z[0] - b < 2.4 && b - a < 45) b = Math.max(b, z[1]); else break; if (z[2]) { cr.push(z[2]); gap = 1; } else { if (z[4] == 2) gap = 1; const r = z[3]; if (r.stop != null) { if (tr.light(r.X, r.g) < 2) red = 1; } } }
    if (a == null) { c.zt = c.od + 3; return 1e9; } const g = a - hd; if (g > reach) { c.zt = c.od + Math.max(.4, g - reach); return 1e9; }
    c.wt = null; const force = g < -1.4; if (!force) {
      // na přejezdu se světly jede, až když auta na křížené ulici mají červenou
      for (const [, , f, s] of cr) if (f.stop != null && s > f.stop - 3 && s - f.stop < 16 && tr.light(f.X, f.g)) red = 1;
      if (red) { c.rd = 1; c.w = 0; return g; } if ((c.zq = (c.zq || 0) - dt) > 0) { c.wt = c.zb; if (c.v < .4) c.w += dt; return g; } c.zq = .25;
    }
    const p = tr.path(c, Math.max(a, hd), Math.max(b, hd + 1), d => this.ahead(c, d - c.od)); let by = null; if (p) for (const q of p) q.w = 1.1; if (p && !force) { by = tr.clash.call(this.slow ??= Object.assign(Object.create(tr), {eta: (v, d) => Math.max(0, d) / 3.6}), c, p, hd, hd - 1.8, c.w); if (!by) by = gap ? this.busy(c, p, b - hd) : this.full(c, p); }
    if (by) { if (c.v < .4) c.w += dt; if (p && c.w > 12) tr.claim(c, p, b, true); c.zb = c.wt = by; return g; }
    if (p) tr.claim(c, p, b, false); c.cz = b; c.w = 0; c.zq = 0; return 1e9;
  }
  full(c, p) { for (const s of p) { const b = this.tr.hits({x: s.x, y: s.y, h: s.h, l: 2.4, w: 1, z: c.box.z}, c, this.tr.B, b => b.o.v < 1 && b.o.by !== c); if (b) return b.o; } return null; }
  // jede sem někdo? čím déle čeká, tím menší mezera mu stačí
  busy(c, p, L) {
    const f = this.full(c, p); if (f) return f; const T = (L / 3.6 + 1.2 + (c.v < 1 ? 1 : 0)) * Math.max(.4, 1 - c.w / 45), C = Math.cos(c.h), S = Math.sin(c.h), n = Math.ceil(5), x = p[p.length >> 1].x, y = p[p.length >> 1].y, i0 = Math.floor(x / 16), j0 = Math.floor(y / 16);
    for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) for (const b of this.tr.B.get(i * 8192 + j) || []) { const v = b.o.v; if (b.o === c || b.o.seed != null || !(v > .4) || far(b, c.box)) continue; const X = b.x - c.x, Y = b.y - c.y, q = Math.cos(b.h), r = Math.sin(b.h); if (X * C + Y * S < 0 && q * C + r * S > .8 && Math.abs(Y * C - X * S) < 2.6) continue; for (const s of p) { const dx = s.x - b.x, dy = s.y - b.y, u = dx * q + dy * r; if (Math.abs(dy * q - dx * r) < 1.9 && u > -b.l / 2 - 1 && u < b.l / 2 + 2.5 + v * T) return b.o; } }
    return null;
  }
  // ---------- pohyb
  // chodec, hráč nebo jiný jezdec na dráze
  soft(c, H, peds) {
    let g = 1e3, m = null, slow = 9; const B = []; for (const o of this.list) if (o !== c && Math.abs(o.x - c.x) + Math.abs(o.y - c.y) < H + 6 && !far(o.box, c.box)) B.push(o); for (const o of peds) if (Math.abs(o.x - c.x) + Math.abs(o.y - c.y) < H + 3) B.push(o); if (!B.length) { c.lt = 0; return [g, 9, null]; }
    const C = Math.cos(c.h), S = Math.sin(c.h); let want = 0; for (let x = .5; x < H; x += .8) { const q = this.ahead(c, x), k = Math.cos(q[2]), s = Math.sin(q[2]); for (const o of B) { const dx = o.x - q[0], dy = o.y - q[1], f = dx * k + dy * s, l = dx * s - dy * k; if (Math.abs(f) > .9 || (o.x - c.x) * C + (o.y - c.y) * S < .3) continue; const w = o.box ? .95 : .7; if (Math.abs(l) > w + (o.box ? 0 : .3)) continue; if (!o.box) { want = l > 0 ? -.5 : .3; slow = Math.min(slow, Math.abs(l) < .55 ? .8 : 2.4); if (Math.abs(l) > .42) continue; } if (o.box && o.by === c && c.no < o.no) continue; if (x < g) { g = Math.max(0, x - 1.7); m = o; } } if (m) break; }
    c.lt = want; return [g, slow, m];
  }
  move(c, dt, peds, ice) {
    const tr = this.tr; c.px = c.x; c.py = c.y; c.ph = c.h; c.t0 = tr.t + dt; c.T = dt; c.F = c.od + .95; c.rd = 0; const H = 3.5 + c.v + c.v * c.v / 3; let gap = 1e3, dv = 0; c.by = null;
    if (c.on) { const g = tr.look(c, x => this.ahead(c, x), 1.9, .9, H); if (g < gap) { gap = g; c.by = tr.by; dv = c.v - Math.max(0, tr.by.v * tr.dir); } }
    const [g, sl, o] = this.soft(c, H, peds); if (g < gap) { gap = g; c.by = o; dv = c.v - Math.max(0, (o.v || 0) * Math.cos((o.h ?? c.h) - c.h)); }
    const z = this.zone(c, dt); if (z < gap) { gap = Math.max(.05, z); dv = c.v; c.by = c.wt; }
    // v zatáčce a do kopce pomaleji
    let vm = Math.min(c.v0 * (c.e.c == 8 ? .8 : 1) * lim(1 - c.sl * 5, .5, 1.35) * (ice ? .8 : 1), sl), d = c.e.L - c.s, h = c.e.h1; for (const n of c.rt) { if (d > 14) break; const t = Math.abs(turn(n.h0 - h)), v = t > 1 ? 2.6 : t > .45 ? 3.7 : 9; vm = Math.min(vm, Math.sqrt(v * v + 2.4 * Math.max(0, d - 1.5))); d += n.L; h = n.h1; } if (!c.rt.length) vm = Math.min(vm, .5 + Math.sqrt(2 * Math.max(0, c.e.L - c.s)));
    const s0 = .7 + Math.max(0, c.v * .7 + c.v * dv / 3.2), a = 1.1 * (1 - (c.v / Math.max(.3, vm)) ** 3 - (s0 / Math.max(.25, gap)) ** 2); c.v = Math.max(0, c.v + lim(a, -4.5, 1.1) * dt); if (c.v * dt > gap - .25) c.v = Math.max(0, (gap - .25) / dt); if (c.v < .12 && gap < 1.1) c.v = 0;
    let ds = c.v * dt; c.jam = c.v < .15 && !c.rd ? c.jam + dt : 0; c.lat += lim(c.lt - c.lat, -ds * .25, ds * .25); c.st = lim(c.st + (c.v < .5 ? dt : -dt) * 2.5, 0, 1); if (!(ds > 1e-4)) { c.v = 0; return true; }
    // nová poloha; kdyby se v ní obrysy dotkly, jezdec zůstane stát
    const q = this.ahead(c, ds), mx = q[0] - c.x, my = q[1] - c.y, th = mx * mx + my * my > 1e-6 ? Math.atan2(my, mx) : q[2], nh = c.h + turn(th - c.h) * Math.min(1, dt * (1 + c.v * 1.6)), t = this.probe; Object.assign(t, {x: q[0], y: q[1], h: nh, l: 1.9, w: .8, z: c.box.z}); let k = c.on ? tr.hits(t, c) : null;
    if (!k) for (const o of this.list) if (o !== c && Math.abs(o.x - t.x) + Math.abs(o.y - t.y) < 3 && !far(o.box, t) && overlap(t, o.box, o.x - t.x, o.y - t.y) && !(overlap(c.box, o.box, o.x - c.x, o.y - c.y) && Math.hypot(o.x - t.x, o.y - t.y) > Math.hypot(o.x - c.x, o.y - c.y))) { k = o.box; break; } if (k && !(c.on && k.o !== c && tr.hits(c.box, c, tr.B, b => b === k))) { c.v = 0; c.by = k.o; return true; }
    c.tu += (turn(nh - c.h) / dt * c.v / 9.8 - c.tu) * Math.min(1, dt * 5); c.x = q[0]; c.y = q[1]; c.h = nh; const f = Math.exp(-ds / 3); c.ox *= f; c.oy *= f; c.s += ds; c.od += ds; c.F += ds; if (a > -.2 && c.sl > -.03) c.cr += ds / 5.2;
    while (c.s >= c.e.L) { const n = c.rt.shift(); if (!n) return false; const A = this.pos(c.e, c.e.L), B = this.pos(n, 0), k = Math.exp(-(c.s - c.e.L) / 3); c.ox += (A[0] - B[0]) * k; c.oy += (A[1] - B[1]) * k; c.s -= c.e.L; c.pe = c.e; c.e = n; }
    this.route(c); this.sync(c); return true;
  }
  sync(c) {
    const b = c.box; b.x = c.x; b.y = c.y; b.h = c.h; const C = Math.cos(c.h), S = Math.sin(c.h), z = this.zat(c.x, c.y, c.h); c.sl += (lim((this.zat(c.x + C * 2, c.y + S * 2, c.h) - this.zat(c.x - C * 2, c.y - S * 2, c.h)) / 4, -.2, .2) - c.sl) * .3; b.z = c.lz = this.level(c, z);
    // blízko vozovky o něm vědí auta
    if (c.nx == null || Math.abs(c.od - c.nx) > 2) { c.nx = c.od; c.on = 0; for (const e of this.tr.near(c.x, c.y)) if (this.tr.proj(e, c.x, c.y)[0] < e.hw + 5) { c.on = 1; break; } c.off = !c.e.r; }
  }
  region(x, y) {
    if (Math.hypot(x - this.cx, y - this.cy) < 35) return; this.cx = x; this.cy = y; this.A = []; this.W = []; let s = 0; for (const e of this.E) { const q = this.R + e.L / 3, u = e.mx - x, v = e.my - y; if (e.dead || u * u + v * v > q * q) continue; const k = this.weight(e) * e.L * (1 + .7 * Math.exp(-((e.mx * e.mx + e.my * e.my) / 5e5))); this.A.push(e); this.W.push(s += k); } this.sum = s;
  }
  spawn(x, y, ex, ey, fill, cold) {
    const r = Math.random() * this.sum; let a = 0, b = this.W.length - 1; while (a < b) { const m = a + b >> 1; this.W[m] < r ? a = m + 1 : b = m; } const e = this.A[a]; if (!e || e.L < 4) return; const s = 1 + Math.random() * (e.L - 2), q = this.pos(e, s), D = Math.hypot(q[0] - ex, q[1] - ey); if (Math.hypot(q[0] - x, q[1] - y) > this.R || !fill && D < this.R * .55) return;
    if (this.cross(e).some(z => s > z[0] - 2 && s < z[1] + 2) || e.r && (this.tr.J[e.r.to] && e.a + s > e.r.L - e.r.ri - 3 || this.tr.J[e.r.from] && e.a + s < e.r.ro + 3)) return; const box = {x: q[0], y: q[1], h: q[2], l: 1.9, w: .8, z: this.zat(...q)}; if (this.tr.hits({...box, l: 9, w: 2}, null) || this.list.some(c => Math.hypot(c.x - q[0], c.y - q[1]) < 5)) return;
    const sc = Math.random() < (cold ? .07 : .15) ? 1 : 0, c = {e, s, rt: [], x: q[0], y: q[1], h: q[2], px: q[0], py: q[1], ph: q[2], t0: this.tr.t, T: .1, ox: 0, oy: 0, lat: 0, lt: 0, od: 0, F: .95, cz: -1e9, zt: 0, w: 0, v0: sc ? 5 + Math.random() : 3.9 + Math.random() * 2.1, v: 3, len: 1.9, ped: 1, jam: 0, st: 0, tu: 0, sl: 0, cr: Math.random(), sc, no: ++this.no, seed: Math.random(), f: Math.random() * 1e4 | 0, bag: Math.random() < .35 ? 1 : 0, wear: Math.random() * 4 | 0}; c.box = box; box.o = c; c.boxes = [box]; this.route(c); this.sync(c); this.list.push(c);
  }
  // buses: autobusy na cestě; peds: chodci a hráč; o: {act podíl jezdců venku, cold, ice}
  step(dt, buses, x, y, ex, ey, peds, o) {
    const L = this.list, n = this.near; this.region(x, y); const want = Math.min(this.cap, this.sum * .008 * o.act), fill = this.warm !== 1; for (let k = 0; k < (fill ? 300 : 2) && L.length < want - .5; k++) this.spawn(x, y, ex, ey, fill, o.cold); this.warm = 1;
    n.length = 0; for (let i = L.length; i--;) { const c = L[i], D = Math.hypot(c.x - ex, c.y - ey); let ok = Math.hypot(c.x - x, c.y - y) < this.R * 1.2 && !(L.length > want + 1.5 && D > this.R * .6) && c.jam < (D > 70 && !c.wt ? 25 : 90); if (ok) for (const b of buses) if (Math.abs(b.x - c.x) + Math.abs(b.y - c.y) < 22 && b.boxes.some(a => !far(a, c.box) && overlap(a, c.box, c.x - a.x, c.y - a.y))) { ok = false; break; } if (ok) ok = this.move(c, dt, peds, o.ice); if (!ok) { c.gone = 1; c.box.x = 1e9; L[i] = L[L.length - 1]; L.pop(); } else if (c.on) n.push(c); }
    return n;
  }
  reset() { for (const c of this.list) c.gone = 1; this.list.length = this.near.length = 0; this.warm = 0; }
  // ---------- kreslení
  build({patch, std, U, GLOW}) {
    const n = this.cap, g = this.group = new T.Group(), K = 0x18191b, m = patch(std({vertexColors: true, metalness: .1}), {k: 'cyc', vd: 'attribute vec4 pt;flat varying vec4 vP;', v: 'vP=pt;', fd: 'flat varying vec4 vP;', c: 'xR=.4;vec3 q=diffuseColor.rgb;if(q.b>.95&&q.g<.1){diffuseColor.rgb=vec3(.4);xE=vec3(1.,.95,.85)*night*6.;}else if(q.r>.95&&q.g<.1){diffuseColor.rgb=vec3(.5,.02,.02);xE=vec3(1.,.03,.02)*night*3.;}else{if(q.g>.9)diffuseColor.rgb=vP.rgb;xE=diffuseColor.rgb*lampL(.6)*1.2;}'});
    const box = (a, b, c, x, y, z, k) => paint(new T.BoxGeometry(a, b, c).translate(x, y, z), k), lamp = [box(.05, .05, .05, 0, .95, .41, 0x0000ff), box(.05, .04, .03, 0, .82, -.26, 0xff0000)], ring = z => paint(new T.TorusGeometry(.335, .02, 3, 12).rotateY(Math.PI / 2).translate(0, .355, z), K), W = 0xffffff;
    // blatníky a nosič má jen bližší podrobnost
    const guard = z => paint(new T.TorusGeometry(.375, .022, 3, 10, 2.6).rotateY(Math.PI / 2).rotateX(z > 0 ? -.45 : -.1).translate(0, .355, z), K), near = mergeGeometries([bikeFrame(), guard(-.53), guard(.53), box(.12, .012, .34, 0, .76, -.5, K), ...lamp].map(g => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; })), far = mergeGeometries([ring(-.53), ring(.53), tube([0, .3, -.06], [0, .96, -.22], .017, W, 3), tube([0, .3, -.06], [0, .78, .34], .02, W, 3), tube([0, .8, -.18], [0, .84, .33], .017, W, 3), tube([0, 1.02, .29], [0, .355, .53], .016, W, 3), tube([0, .8, -.18], [0, .355, -.53], .01, W, 3), box(.14, .05, .26, 0, .98, -.23, K), box(.58, .024, .024, 0, 1.03, .24, K), ...lamp]);
    const small = z => paint(new T.CylinderGeometry(.11, .11, .045, 14).rotateZ(Math.PI / 2).translate(0, .11, z), K), sc = mergeGeometries([small(-.46), small(.5), box(.15, .05, .66, 0, .135, -.02, 0xffffff), box(.13, .008, .56, 0, .164, -.04, K), tube([0, .14, .3], [0, .26, .44], .03, W), tube([0, .2, .49], [0, 1.12, .38], .02, K), tube([-.24, 1.13, .37], [.24, 1.13, .37], .015, K), box(.035, .03, .03, 0, 1.06, .405, 0x0000ff), box(.06, .03, .02, 0, .16, -.58, 0xff0000)]);
    this.M = [near, far, sc, bikeCrank()].map((q, i) => { const a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(T.DynamicDrawUsage); q.setAttribute('pt', a); const o = new T.InstancedMesh(q, m, n); o.pt = a; o.frustumCulled = false; o.castShadow = o.receiveShadow = i != 1; o.count = 0; g.add(o); return o; });
    // záře světla: vpředu bílá, vzadu červená
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3)); G.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 6), 3)); this.gl = new T.Points(G, new T.ShaderMaterial({transparent: true, depthWrite: false, ...GLOW, uniforms: {night: U.night, px: {value: 800}}, vertexShader: 'uniform float px;attribute vec3 color;varying vec3 c;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float s=px*.34/-m.z;c=color*clamp(s/2.,.4,1.);gl_PointSize=clamp(s,2.,60.);}', fragmentShader: 'uniform float night;varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.,a=max(0.,1.-r);gl_FragColor=vec4(c*(a*a*a*.8+smoothstep(.22,.08,r))*night,1.);}'})); this.gl.frustumCulled = false; this.gl.renderOrder = 4; g.add(this.gl);
    // kužel světla na zemi před kolem
    this.lt = new T.InstancedMesh(new T.PlaneGeometry(2.6, 8).rotateX(-Math.PI / 2).translate(0, .06, 4.6), new T.ShaderMaterial({transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -20, ...GLOW, uniforms: {night: U.night}, vertexShader: 'varying vec2 u;void main(){u=position.xz;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'uniform float night;varying vec2 u;void main(){float d=u.y-.6,x=u.x/(.22+d*.13);gl_FragColor=vec4(vec3(1.,.95,.84)*.17*exp(-x*x)*smoothstep(0.,1.6,d)*smoothstep(8.,2.5,d)*smoothstep(1.3,.9,abs(u.x))*night,1.);}'}), n); this.lt.frustumCulled = false; this.lt.renderOrder = 3; this.lt.count = 0; g.add(this.lt); return this;
  }
  // mezi F.begin a F.end z people.js; blob jsou měkké stíny na zemi, k je čas od posledního kroku
  put(F, blob, nb, ex, ey, dt, k) {
    const [A, B, S, C] = this.M, N = [0, 0, 0, 0], M = this.m4 ??= new T.Matrix4(), X = this.x4 ??= new T.Matrix4(), E = this.eu ??= new T.Euler(0, 0, 0, 'YXZ'), Q = this.qu ??= new T.Quaternion(), P = this.v3 ??= new T.Vector3(), O = this.o3 ??= new T.Vector3(1, 1, 1), ad = F.all.filter(w => !w.id.includes('Child')), gp = this.gl.geometry.attributes, night = this.gl.material.uniforms.night.value; let ng = 0; if (!ad.length) return nb;
    const PAINT = [[.42, .018, .014], [.02, .022, .025], [.03, .07, .2], [.55, .55, .53], [.05, .16, .09], [.5, .2, .02], [.1, .11, .12], [.02, .16, .2]], add = (i, m, c) => { const o = this.M[i], q = PAINT[c.no % 8]; o.setMatrixAt(N[i], m); o.pt.setXYZW(N[i]++, q[0], q[1], q[2], 0); };
    for (const c of this.list) {
      const [x, y, h] = this.tr.draw(c, k), D = Math.hypot(x - ex, y - ey); if (D < .7) continue; const z = this.zat(x, y, h) + (c.e.c == 11 ? .13 : c.e.c == 8 ? .14 : .18); c.z = c.z == null || Math.abs(c.z - z) > .6 ? z : c.z + (z - c.z) * Math.min(1, dt * 9); c.ln = (c.ln || 0) + (lim(-c.tu, -.3, .3) - (c.ln || 0)) * Math.min(1, dt * 6);
      const st = c.st > .5, sway = st ? 0 : Math.sin(c.cr * 6.283) * .02; c.sd = (c.sd || 0) + ((st ? c.sc ? 0 : -.1 : 0) - (c.sd || 0)) * Math.min(1, dt * 7); M.compose(P.set(x, c.z, -y), Q.setFromEuler(E.set(-Math.atan(c.sl), h + Math.PI / 2, c.ln + c.sd + sway)), O); const w = ad[c.f % ad.length], nr = D < (F.mobile ? 11 : 17); if (!F.put(w, M, c.sc ? POSE.scoot : st ? POSE.halt : POSE.ride, c.cr, c.seed, false, c.wear, nr, c.bag)) continue;
      if (c.sc) add(2, M, c); else if (D < (F.mobile ? 28 : 55)) { add(0, M, c); X.makeRotationX((st ? .25 : c.cr) * 2 * Math.PI).setPosition(0, .3, -.06).premultiply(M); add(3, X, c); } else add(1, M, c);
      if (D < 60 && nb < blob.instanceMatrix.count) { X.compose(P.set(x, c.z + .02, -y), Q.setFromEuler(E.set(-Math.atan(c.sl), h + Math.PI / 2, 0)), P.clone().set(.85, 1, 1.9)); blob.setMatrixAt(nb++, X); }
      if (night > .05) { this.lt.setMatrixAt(ng >> 1, M); const f = ((ex - x) * Math.cos(h) + (ey - y) * Math.sin(h)) / (D || 1); for (const s of [1, -1]) { P.set(0, c.sc ? s > 0 ? 1.06 : .17 : s > 0 ? .95 : .82, s > 0 ? .45 : c.sc ? -.6 : -.29).applyMatrix4(M); const l = lim(f * s * 1.6 + .25, 0, 1) * (s > 0 ? 1 : .8); gp.position.setXYZ(ng, P.x, P.y, P.z); gp.color.setXYZ(ng++, l, s > 0 ? l * .94 : l * .05, s > 0 ? l * .82 : l * .03); } }
    }
    this.M.forEach((o, i) => { o.count = N[i]; o.visible = N[i] > 0; if (N[i]) o.instanceMatrix.needsUpdate = o.pt.needsUpdate = true; }); this.gl.geometry.setDrawRange(0, ng); this.gl.visible = this.lt.visible = ng > 0; this.lt.count = ng >> 1; if (ng) this.lt.instanceMatrix.needsUpdate = gp.position.needsUpdate = gp.color.needsUpdate = true; return nb;
  }
}
