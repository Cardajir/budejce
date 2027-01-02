// Jak se auta a autobusy chovají ke kolu hráče: drží za ním odstup, předjíždějí jen s bočním odstupem aspoň 1,5 m
// a volnou protější stranou, na křižovatce mu dají přednost. Kdo za ním dlouho stojí, jednou krátce zatroubí.
import {overlap, shift} from './traffic.js';
const SIDE = 1.5, BAR = .3, lim = (x, a, b) => Math.min(b, Math.max(a, x)), lvl = (a, b) => a.z != null && b.z != null && Math.abs(a.z - b.z) > 2.2;

// na začátku kroku: kde je kolo a jestli stojí před červenou
export function begin(tr, buses) {
  tr.bs = buses; const m = tr.me = buses.find(b => b.rider) || null; if (!m) { tr.pz = null; return; }
  if (m.off) m.eg = null; const e = m.eg?.e, s = m.eg?.s; m.red = e && e.stop != null && s < e.stop + 1 && tr.light(e.X, e.g) < 2 && m.v * m.v / 9 < e.stop - s + 1 ? 1 : 0;
}

// je před vozidlem na předjetí dost místa? lt je posun vlevo, u vzdálenost kola před středem vozu, v rychlost při předjíždění
function free(tr, c, at, l, w, tail, lt, u, v) {
  const me = tr.me, rel = v - me.v; if (rel < 1.5) return false; const T = Math.max(0, u + tail + 5) / rel, D = v * T; if (T > 9) return false;
  // jen v úseku bez křižovatky, zastávky a na vozovce, která je dost široká
  if (c.move) { if (c.S[c.k] - c.F < D + 8 && c.S[c.k] - c.F > -3) return false; for (const z of c.l.zo || []) if (z[1] > c.F && z[0] - c.F < D + 6) return false; }
  else { let e = c.e, d = -c.s, ln = c.l; for (let i = 0; ; i++) { if (tr.off(e, ln) + lt - w / 2 < .25 - e.hw) return false; d += e.L; if (tr.J[e.to] == 1 ? d - e.ri < D + 6 : (e.stop != null || e.yield != null) && d < D + 6) return false; if (d > D + 6) break; const r = c.rt[i]; if (!r) return false; e = r.e; ln = r.l; } }
  const P = []; for (let x = 0; x <= 110; x += 5) { const q = at(x), y = shift(c, x); P.push([q[0] - Math.sin(q[2]) * y, q[1] + Math.cos(q[2]) * y, q[2], Math.sin(q[2]), Math.cos(q[2])]); }
  const I = tr.isc ??= (tr.isl || []).map(p => { let x = 0, y = 0, n = 0; const q = []; for (let i = 0; i < p.length; i += 2) q.push([x += p[i] / 10, y += p[i + 1] / 10]); x = y = 0; for (const a of q) { x += a[0]; y += a[1]; n++; } x /= n; y /= n; return [x, y, Math.max(...q.map(a => Math.hypot(a[0] - x, a[1] - y)))]; });
  const isl = I.filter(i => Math.hypot(i[0] - c.x, i[1] - c.y) < D + 20), pr = {l: 5, w: w + .5, z: c.box.z};
  for (let i = 0; i * 5 <= D + 5 && i < P.length; i++) {
    const q = P[i]; if (q[3] * P[0][4] - q[4] * P[0][3] > (c.move ? .12 : .4) || q[3] * P[0][4] - q[4] * P[0][3] < (c.move ? -.12 : -.4)) return false;   // v zatáčce ne, záď by si ji zkrátila
    pr.x = q[0] + q[3] * lt; pr.y = q[1] - q[4] * lt; pr.h = q[2]; if (tr.hits(pr, c, tr.S)) return false; for (const z of isl) if (Math.hypot(z[0] - pr.x, z[1] - pr.y) < z[2] + w / 2 + .5) return false;
    if (c.move && i % 2 == 0) { let b = null, m = 5; for (const e of tr.near(q[0], q[1])) { const z = tr.proj(e, q[0], q[1]); if (z[0] < m && Math.cos(z[2] - q[2]) > .7) { m = z[0]; b = e; } } if (!b || m + lt - w / 2 < .25 - b.hw) return false; }
  }
  const L = lt - w / 2 - .5, R = w / 2 + .3;
  for (const A of [tr.cars, tr.bs]) for (const o of A) {
    if (o === c || o === me || o.off || Math.abs(o.x - c.x) + Math.abs(o.y - c.y) > 190) continue; const B = o.box || o; if (lvl(B, c.box)) continue;
    let k = 0, b = 1e9; for (let i = 0; i < P.length; i++) { const d = (o.x - P[i][0]) ** 2 + (o.y - P[i][1]) ** 2; if (d < b) { b = d; k = i; } } const q = P[k], dx = o.x - q[0], dy = o.y - q[1], d = k * 5 + dx * q[4] + dy * q[3], m = dx * q[3] - dy * q[4], z = Math.cos(o.h - q[2]), ol = (o.len || 2) / 2, ow = (B.w || 2) / 2;
    if (Math.abs(z) < .5) { if (Math.abs(m) < ol + 3 && d > 0 && d < D + 6) return false; continue; }
    if (m + ow < L || m - ow > R) continue;
    if (z < 0) { if (d > -6 && d - (o.v + 2) * T - ol < D + 4) return false; }
    else if (d > 0) { if (d + o.v * T - ol * (o.move ? 2 : 1) < D + l / 2 + 3) return false; }
    else if (m < -1.7 && -d - ol - tail < Math.max(0, o.v - c.v) * 3 + 3) return false;   // vlevo už někdo jede
  }
  return true;
}

// vzdálenost, kterou smí vozidlo ujet kvůli kolu; tr.rv je rychlost, kterou se má řídit. Nastaví i vybočení (c.lt)
export function follow(tr, c, at, l, w, dt) {
  const me = tr.me; if (!c.ps && c.sr && Math.abs(c.lat) < .02) c.sr = 0; tr.rv = 0;
  const X = me ? me.x - c.x : 1e9, Y = me ? me.y - c.y : 0; if (!me || X * X + Y * Y > 8100 || lvl(me.box, c.box)) { if (c.ps) c.ps = c.lt = 0; c.wq = 0; return 1e3; }
  const H = Math.min(70, 18 + c.v * 4), tail = c.move ? c.len - l / 2 : l / 2; let b = 1e9, q = null, x0 = 0; for (let x = 0; x <= H; x += 2) { const p = at(x), d = (me.x - p[0]) ** 2 + (me.y - p[1]) ** 2; if (d < b) { b = d; q = p; x0 = x; } }
  const C = Math.cos(q[2]), S = Math.sin(q[2]), dx = me.x - q[0], dy = me.y - q[1], u = x0 + dx * C + dy * S, k = Math.cos(me.h - q[2]), L0 = dx * S - dy * C + shift(c, x0), need = w / 2 + BAR + SIDE + .15;
  if (c.ps && (u < -tail - 4.6 || me.off || k < .3)) { c.ps = 0; c.lt = 0; }
  c.sr = c.ps || c.sr ? lim((c.move ? 1.1 : 1.6) / Math.max(c.v, .1), .08, c.move ? .22 : .5) : 0;
  if (k < .6 && me.v > .6 && !me.red) { const g = cross(tr, c, at, l, w); if (g < 1e3) return g; }
  if (me.off || k < .3 || u > H) { c.wq = 0; return 1e3; }
  const want = c.move ? Math.max(9, c.v) : c.e.v * c.ag, v = Math.max(c.v, (c.v + want) / 2), gap = u - l / 2 - 1, lt = Math.min(0, L0 - need); let wait = false;
  if (!c.ps) {
    if (gap < -.2 || L0 >= need || L0 <= -need) { c.wq = 0; return 1e3; }
    if ((c.pq = (c.pq || 0) - dt) <= 0) { c.pq = .4; const z = tr.pz; if (!me.red && gap < 30 && !(z && z.o !== c && !z.o.gone && z.o.ps && tr.t - z.t < 1) && want - me.v > 2 && free(tr, c, at, l, w, tail, lt, u, v)) { c.ps = 1; c.lt = lt; c.pq = .3; } }
    wait = !c.ps;
  } else if ((c.pq -= dt) <= 0) {
    c.pq = .3; if (gap > .3) { if (free(tr, c, at, l, w, tail, lt, u, v)) c.lt = lt; else { c.ps = 0; c.lt = 0; wait = true; } }
    else if (u > -tail - 1 && lt < c.lt) { const r = c.move ? 9 : tr.off(c.e, c.l) + lt - w / 2 + c.e.hw; if (r > .25 && lt > c.lt - .8) c.lt = lt; }   // kolo vybočilo vedle vozu
  }
  if (c.ps) {
    tr.pz = {o: c, t: tr.t}; c.sr ||= .3; c.wq = 0; const r = c.lat - (L0 - need + .15); if (r <= 0 || gap < 0) return 1e3;
    if (gap > r / c.sr * Math.max(0, 1 - me.v * k / Math.max(c.v, .1)) + .5) return 1e3; tr.rv = me.v * k; return Math.max(.05, gap - .5);   // nejdřív vybočit, pak teprve ke kolu
  }
  if (wait) {
    c.wq = c.v < 2.5 && me.v < 2.5 && !me.red && gap < 16 ? (c.wq || 0) + dt : Math.max(0, (c.wq || 0) - dt);
    if (c.wq > 14 && !c.hk && tr.t - (tr.hkt ?? -1e9) > 60 && !tr.hits({x: me.x + Math.cos(me.h) * 5, y: me.y + Math.sin(me.h) * 5, h: me.h, l: 8, w: 1.6, z: me.box.z}, me)) { c.hk = 1; tr.hkt = tr.t; tr.honk = {x: c.x, y: c.y, bus: !!c.move}; }
    tr.rv = Math.max(0, me.v * k); return Math.max(.05, gap - lim(4.9 - me.v * .6, 1.5, 4.9));
  }
  return 1e3;
}

// kolo vjíždí vozidlu do dráhy: kde by se potkali, když oba pojedou dál stejně?
function cross(tr, c, at, l, w) {
  const me = tr.me, v = Math.max(c.v, 2), H = Math.min(45, c.v * c.v / 5 + c.v + 5), C = Math.cos(c.h), S = Math.sin(c.h), cm = Math.cos(me.h), sm = Math.sin(me.h), a = {l, w: w + .6}, b = {h: me.h, l: 2 + me.v * 1.3, w: 1.1};
  for (let x = 0; x < H; x += 1.5) { const t = x / v; if (t > (me.off ? 1.5 : 3)) break; const q = at(x), d = me.v * (t + .35); b.x = me.x + cm * d; b.y = me.y + sm * d; if ((b.x - c.x) * C + (b.y - c.y) * S < l / 2) continue; a.h = q[2]; if (overlap(a, b, b.x - q[0], b.y - q[1])) return Math.max(.05, x - 2); }
  return 1e3;
}

// křižovatka: kříží dráha p vozidla o cestu kola dřív, než by ji stihlo uvolnit?
export function prior(tr, o, p, hd, tl) {
  const me = tr.me; if (!me || o === me || me.v < .6 || me.red || me.off || Math.abs(me.x - o.x) + Math.abs(me.y - o.y) > 90 || lvl(me.box, p)) return false; const C = Math.cos(me.h), S = Math.sin(me.h); let a = 1e9, z = -1e9, n = 1e9, f = -1e9;
  for (const s of p) { const dx = s.x - me.x, dy = s.y - me.y, u = dx * C + dy * S, k = s.c * C + s.s * S; if (u < -1 || u > me.v * 7 + 3 || k > .9) continue; const m = Math.abs(dx * S - dy * C); if (m > .9 + s.w / 2 + 1.7 * Math.abs(s.s * C - s.c * S) * .6) continue; a = Math.min(a, s.d); z = Math.max(z, s.d); n = Math.min(n, u); f = Math.max(f, u); }
  if (a > 1e8) return false; const t0 = Math.max(0, n - 3) / me.v, t1 = (f + 3) / me.v, in0 = Math.max(0, a - 2 - hd) / Math.max(o.v, 8), out = tr.eta(o.v, z + 2 - tl) + 1;
  return t0 < out && t1 > in0;
}
