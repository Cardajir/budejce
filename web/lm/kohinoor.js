// Koh-i-noor Hardtmuth: růžová správní budova na nároží Gerstnerovy a Pražské, podle fotografií; průčelí na západ, u běží od severu k jihu
import {Kit, M, hex, mix, arch, rect, face, trim, bands, slope} from '../kit.js';

const KN = {A: [-139.9, -597.1], u: [-.0982, -.99517], box: [0, 80, -48, 1], at: [5, 40, 70], solid: []};
const pk = hex(0xbd8a80), dp = hex(0xb47565), or = hex(0xa9685a), lt = hex(0xc6a195), pl = hex(0x9a6256), ti = hex(0x7c4436), zn = hex(0x6c706e), dk = hex(0x3a2b28);
// stěna délky l s n osami: sklepní okénka, přízemí s klenutými nadokenicemi a dvě patra; lv = výšky [spodek, výška] pater
function front(K, l, n, {gate = -1, E = 15.3, sp = 5.95, gr = [2.3, 2.95], up = [[7.05, 2.55], [11.3, 2.3]]} = {}) {
  const p = l / n, us = Array.from({length: n}, (_, i) => (i + .5) * p), w = Math.min(1.5, p * .46);
  const G = us.map((u, i) => i == gate ? {u, y: 0, w: 2.5, h: 4.7, r: 1.2, t: 3, m: 2} : {u, y: gr[0], w, h: gr[1], r: .18});
  const B = us.filter((u, i) => i != gate).map(u => ({u, y: .4, w: 1.15, h: .95, t: 3, m: 1}));
  const U = up.flatMap(([y, h]) => us.map(u => ({u, y, w: w * .95, h})));
  face(K, l, sp, [...B, ...G], {c: dp, k: 0, rev: lt}); face(K, l, E, U, {c: pk, k: 0, rev: or, h0: sp});
  // sokl mezi okénky
  let a = 0; for (const q of [...us.map(u => ({u, w: u == us[gate] ? 2.5 : 1.15})), {u: l, w: 0}]) { const b = q.u - q.w / 2; if (b - a > .02) K.box(a, b, 0, .07, -1.2, 1.55, pl, 0, false); a = q.u + q.w / 2; }
  // bosování na pilířích
  a = 0; for (const q of [...G, {u: l, w: 0}]) { const b = q.u - q.w / 2 - .12; if (b - a > .15) for (let h = 2.3; h < sp - .7; h += .52) K.box(a, b, 0, .025, h, h + .035, pl, 0, false); a = q.u + q.w / 2 + .12; }
  for (const q of G) { const y = q.y + q.h - q.r; K.prism(arch(q.u, y - .1, q.w + .5, .1, q.r + .26, 8), [arch(q.u, y - .11, q.w, .11, q.r + .01, 8)], 0, .1, lt); K.box(q.u - .13, q.u + .13, 0, .15, q.y + q.h - .05, q.y + q.h + .4, lt, 0, false); if (q.y) K.box(q.u - q.w / 2 - .15, q.u + q.w / 2 + .15, 0, .16, q.y - .15, q.y, lt); }
  U.forEach(q => trim(K, q, or, {f: .17, ped: q.y < up[1][0] ? 1 : 0}));
  bands(K, 0, l, [[1.55, 1.72, .1], [sp - .1, sp + .22, .16], [up[1][0] - .75, up[1][0] - .55, .1]], or);
  bands(K, 0, l, [[E - .75, E - .55, .08], [E - .28, E - .08, .26], [E - .08, E + .08, .4]], or);
}
function kohinoor(K, z) {
  const W = (a, b) => K.frame(...a, ...b, z), pipe = (u, H) => { K.box(u - .06, u + .06, .05, .17, 0, H - .4, zn, M.SHEET, false); K.box(u - .14, u + .14, 0, .34, H - .45, H - .15, zn, M.SHEET); };
  const NW = [-139.9, -597.1], Mw = [-144.5, -643.7], C = [-144.9, -673.4], C2 = [-142.6, -675.5];
  const G = (t, s) => [C2[0] + .974 * t - .2276 * s, C2[1] + .2276 * t + .974 * s], SE = G(14, 0), NE = [-129.4, -597.5];
  // západní průčelí do Gerstnerovy
  let l = W(NW, Mw); front(K, l, 13, {gate: 1}); pipe(.3, 15.3); pipe(l - .15, 15.3);
  l = W(Mw, C); front(K, l, 8); pipe(l - .3, 15.3);
  l = W(C, C2); face(K, l, 15.3, [], {c: pk, k: 0}); bands(K, 0, l, [[1.55, 1.72, .1], [5.85, 6.17, .16], [15.02, 15.22, .26], [15.22, 15.38, .4]], or);
  // nárožní část do Pražské, zadní a severní stěna
  l = W(C2, SE); front(K, l, 4); pipe(l - .2, 15.3);
  l = W(SE, NE); face(K, l, 15.3, Array.from({length: 20}, (_, i) => (i + .5) * l / 20).flatMap(u => [2.4, 7.1, 11.3].filter(y => y > 10 || u > 14).map(u_y => ({u, y: u_y, w: 1.3, h: 2.2}))), {c: pk, k: 0, rev: lt});
  l = W(NE, NW); face(K, l, 15.3, [2, 5.3, 8.6].flatMap(u => [2.4, 7.1, 11.3].map(y => ({u, y, w: 1.3, h: 2.3}))), {c: pk, k: 0, rev: lt});
  // nižší křídlo podél Pražské: [t0, t1, hloubka, okap, hřeben, počet os]
  const S = [[14, 48, 14, 11.7, 15.2, 10], [48, 61, 18, 9.5, 11.6, 4], [61, 75.6, 10, 8.3, 9.9, 4]];
  for (const [t0, t1, D, E, H, n] of S) {
    const two = E < 10, o = {E, sp: two ? 4.7 : 4.5, gr: [1.9, 2.1], up: two ? [[E - 3.4, 2.1], [E - 3.4, 2.1]] : [[5.1, 2], [8.25, 2.1]]};
    l = W(G(t0, 0), G(t1, 0));
    if (two) { const p = l / n; face(K, l, E, Array.from({length: n}, (_, i) => (i + .5) * p).flatMap(u => [1.9, 5.2].map(y => ({u, y, w: 1.3, h: 2}))), {c: pk, k: 0, rev: lt}); K.box(0, l, 0, .07, -1.2, 1.4, pl, 0, false); bands(K, 0, l, [[4.45, 4.65, .1], [E - .25, E - .05, .2], [E - .05, E + .08, .34]], or); }
    else front(K, l, n, o);
    pipe(l - .25, E);
    l = W(G(t1, D), G(t0, D)); face(K, l, E, Array.from({length: n}, (_, i) => (i + .5) * l / n).flatMap(u => [2, 5.6].map(y => ({u, y, w: 1.3, h: 1.9}))), {c: pk, k: 0, rev: lt});
    l = W(G(t1, 0), G(t1, D)); face(K, l, E, [], {c: pk, k: 0}); l = W(G(t0, D), G(t0, 0)); face(K, l, E, [], {c: pk, k: 0});
    W(G(0, 0), G(75.6, 0)); const m = -D / 2, e = t1 > 75 ? D / 2 : 0, a = [t0, .4, E + .05], b = [t1 + .2, .4, E + .05], c = [t1 + .2, -D - .4, E + .05], d = [t0, -D - .4, E + .05], p = [t0, m, H], q = [t1 - e, m, H];
    slope(K, [a, b, q, p], ti, M.TILE); slope(K, [c, d, p, q], ti, M.TILE); slope(K, [b, c, q], ti, M.TILE); slope(K, [d, a, p], ti, M.TILE);
  }
  // valbová střecha hlavního křídla (v souřadnicích mapy)
  W([0, -1000], [1, -1000]); const v = ([x, y], h) => [x, -1000 - y, h], e = 15.36, R1 = [-134.8, -603], R2 = [-137.6, -643], R3 = [-137, -667], Mb = [-129.8, -643];
  const o = (p, dx, dy = 0) => [p[0] + dx, p[1] + dy], a = o(NW, -.4, .4), b = o(Mw, -.4), c = o(C, -.4), c2 = o(C2, 0, -.4), s = o(SE, .3, -.4), mb = o(Mb, .4), ne = o(NE, .4, .4);
  for (const [p, q] of [[a, b], [b, c]]) slope(K, [v(p, e), v(q, e), v(q == b ? R2 : R3, 18.7), v(p == a ? R1 : R2, 18.7)], ti, M.TILE);
  for (const f of [[c, c2, R3], [c2, s, R3], [ne, a, R1]]) slope(K, f.map((p, i) => v(p, i < 2 ? e : 18.7)), ti, M.TILE);
  slope(K, [v(s, e), v(mb, e), v(R2, 18.7), v(R3, 18.7)], ti, M.TILE); slope(K, [v(mb, e), v(ne, e), v(R1, 18.7), v(R2, 18.7)], ti, M.TILE);
  for (const [x, y] of [[-135.6, -615], [-136.8, -632], [-138, -655]]) K.box(x - .4, x + .4, -1000 - y - .6, -1000 - y + .6, 17.8, 19.7, hex(0x8a5a48), M.BRICK);
  // dvorní haly s plochými střechami
  for (const [x0, x1, y0, y1, h, col, roof] of [[-129.6, -88.5, -610.5, -598.4, 9.5, 0xaaa69c, 0xa9aba8], [-129.6, -92, -621.5, -610.5, 4.4, 0xaaa69c, 0x87473c], [-129.6, -113, -635, -621.5, 7.8, 0x9f998e, 0x7a5348]]) {
    K.box(x0, x1, -1000 - y1, -1000 - y0, -1.5, h, hex(col), M.PLA, false); K.box(x0 - .1, x1 + .15, -1000 - y1 - .15, -1000 - y0 + .1, h, h + .18, hex(roof), M.SEAM);
    for (let x = x0 + 3; x < x1 - 2; x += 4.5) K.box(x - .9, x + .9, -1000 - y0, -1000 - y0 + .05, 1, Math.min(3, h - .8), dk, 0, false);
  }
}
export default [[KN, kohinoor]];
