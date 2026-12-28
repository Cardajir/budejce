// Solnice na Piaristickém náměstí: gotický sklad soli se stupňovitým štítem k východu; u běží od jihu k severu
import {Kit, M, hex, arch, rect, text, face, slope, site} from '../kit.js';

const S = {A: [-165.4, 136.3], u: [.1184, .993], box: [-.5, 17, -28.5, .5], at: [1, 8, 15], solid: []};
// hlava z červeného kamene zazděná ve zdi
function mask(K, u, h, s) {
  const c = hex(0x8e4a3c), dk = hex(0x4a241e);
  K.ball(u, .02, h, .24 * s, c, M.STONE, 1.3, 10); K.ball(u, .24 * s, h - .02 * s, .06 * s, c, M.STONE, 1.5, 6);
  for (const e of [-1, 1]) K.ball(u + e * .09 * s, .2 * s, h + .08 * s, .04 * s, dk, M.STONE, 1, 5); K.box(u - .09 * s, u + .09 * s, .1, .23 * s, h - .17 * s, h - .13 * s, dk, M.STONE);
}
// klíčová dírka v zubu atiky
const key = (u, h) => { const q = [[u - .035, h - .27], [u + .035, h - .27]]; for (let i = 0; i <= 8; i++) { const a = -1.17 + i / 8 * (Math.PI + 2.34); q.push([u + Math.cos(a) * .11, h + Math.sin(a) * .11]); } return q; };
// tašková stříška zubu
function cap(K, u0, u1, h, d0 = -.58, d1 = .08) {
  const c = hex(0x6c382c), m = (d0 + d1) / 2; K.box(u0 - .05, u1 + .05, d0, d1, h, h + .07, c, M.STONE);
  slope(K, [[u0 - .05, d1, h + .07], [u1 + .05, d1, h + .07], [u1 + .05, m, h + .24], [u0 - .05, m, h + .24]], c, M.TILE); slope(K, [[u0 - .05, d0, h + .07], [u1 + .05, d0, h + .07], [u1 + .05, m, h + .24], [u0 - .05, m, h + .24]], c, M.TILE);
  for (const [u, e] of [[u0 - .05, -1], [u1 + .05, 1]]) K.tri(K.w(u, d0, h + .07), K.w(u, d1, h + .07), K.w(u, m, h + .24), K.n(e, 0, 0), c, M.STONE);
}
// mřížované nebo dřevěné okénko s mělkým omítkovým rámem
function win(K, q, rim) {
  const wd = hex(0x5a3a2a), ir = hex(0x222325), {u, y, w, h} = q, a = w / 2;
  K.prism(rect(u, y - .16, w + .32, h + .32), [rect(u, y, w, h)], -.05, .025, rim);
  if (q.wood) K.prism(q.r ? arch(u, y, w, h - q.r, q.r, 8) : rect(u, y, w, h), [], -.4, -.22, hex(q.wood), M.WOOD);
  else K.glass(u, y - .02, w + .04, h + .04, -.27, q.t ?? 3, (u * .37 + y * .11) % 1, q.m ?? 1);
  if (q.bar) { for (let i = 1; i < 4; i++) K.box(u - a + w * i / 4 - .016, u - a + w * i / 4 + .016, -.12, -.09, y, y + h, ir, M.SHEET, false); for (let i = 1; i < 3; i++) K.box(u - a, u + a, -.09, -.07, y + h * i / 3 - .016, y + h * i / 3 + .016, ir, M.SHEET, false); }
  if (q.sill) K.box(u - a - .1, u + a + .1, -.2, .1, y - .09, y, wd, M.STONE);
}
function solnice(K, z) {
  const F = site(K, S, z), L = 11, D = 27.4, E = 8.9, R = 17.3, m = L / 2, c = hex(0xc8c7c1), rim = hex(0xbdbcb5), st = hex(0x9c968a), ti = hex(0xa8533a), dk = hex(0x3a2b24), ir = hex(0x2a2a2c), O = {c, k: 0, rev: rim};
  // štítové průčelí: osm stupňů z každé strany a vrcholový zub
  F(0, 0, L, 0);
  const sw = .62, H = i => 11.2 + i * .87, top = 18.15, edge = [[0, -1.5], [L, -1.5]];
  for (let i = 0; i < 8; i++) edge.push([L - i * sw, H(i)], [L - (i + 1) * sw, H(i)]);
  edge.push([L - 8 * sw, top], [8 * sw, top]);
  for (let i = 7; i >= 0; i--) edge.push([(i + 1) * sw, H(i)], [i * sw, H(i)]);
  const bar = (u, y, w = .68, h = .85) => ({u, y, w, h, bar: 1});
  const q = [bar(9.7, 1.6, .72), bar(3.25, 4.35), bar(8.6, 4.35), {u: 6.3, y: 3.2, w: .9, h: 1.75, wood: 0x26201c, sill: 1}, bar(3.85, 7.1, .62, .8), bar(8.5, 7.1, .62, .8), {u: 6.3, y: 6, w: .72, h: 1.8, bar: 1, sill: 1}, bar(4, 10.25, .62, .72), bar(8, 10.25, .62, .72), {u: 6.15, y: 9.9, w: .92, h: .95, t: 5, m: 2, sill: 1},
    {u: 4.55, y: 12.4, w: .92, h: 1.4, r: .18, wood: 0x6e3b2a}, {u: 6.85, y: 13.1, w: .36, h: .55, r: .16, wood: 0x2a1f1a}, {u: 5.3, y: 15.2, w: .45, h: .66, r: .18, wood: 0x2a1f1a}];
  const door = rect(1.88, 0, 1.16, 2.45), gate = arch(6.25, 0, 2.15, 1.85, .8, 12), holes = q.map(a => a.r ? arch(a.u, a.y, a.w, a.h - a.r, a.r, 8) : rect(a.u, a.y, a.w, a.h));
  const keys = []; for (let i = 0; i < 8; i++) for (const u of [(i + .5) * sw, L - (i + .5) * sw]) keys.push(key(u, H(i) - .34)); for (const e of [-.28, .28]) keys.push(key(m + e, top - .42));
  K.prism(edge, [door, gate, ...holes], -.5, 0, c, 0, rim, true);
  const eye = hex(0x55575a); for (const q of keys) K.prism(q, [], 0, .012, eye);
  for (let i = 0; i < 8; i++) { cap(K, i * sw, (i + 1) * sw - .07, H(i)); cap(K, L - (i + 1) * sw + .07, L - i * sw, H(i)); } cap(K, 8 * sw + .03, L - 8 * sw - .03, top);
  for (const a of q) win(K, a, rim);
  // vchody
  K.prism(door, [], -.4, -.2, hex(0x2c2420), M.WOOD); K.box(1.3, 2.46, -.2, .18, -.4, .12, st, M.STONE);
  K.prism(arch(6.25, 0, 2.62, 1.85, 1.04, 12), [gate], -.05, .05, rim, M.STONE); K.prism(gate, [], -.48, -.34, hex(0x241b16), M.WOOD); K.box(6.22, 6.28, -.34, -.3, 0, 2.6, ir, M.SHEET);
  for (const e of [-1, 1]) K.box(6.25 + e * 1.2 - .16, 6.25 + e * 1.2 + .16, 0, .14, -.6, .6, st, M.STONE);
  // nápis restaurace v tenkých rámečcích
  for (const [a, b, s] of [[1.25, 4.95, 'RESTAURACE'], [7.55, 10.45, 'SOLNICE']]) { for (const h of [2.96, 3.66]) K.box(a, b, 0, .02, h, h + .03, ir); for (const u of [a, b]) K.box(u - .015, u + .015, 0, .02, 2.99, 3.66, ir); text(K, (a + b) / 2, 3.13, .36, s, .01, ir, 0); }
  // tři kamenné masky, letopočet, trám s kladkou a hrot
  mask(K, 6.05, 15.85, 1.25); mask(K, 5.6, 13.6, .8); mask(K, .28, 7.3, 1);
  K.box(5.5, 6.05, 0, .05, 12.65, 13.05, st, M.STONE);
  K.box(6.15, 6.45, -.1, .75, 11.55, 11.8, hex(0x6a4630), M.WOOD); K.limb([6.3, .05, 11.15], [6.3, .55, 11.55], .06, .06, hex(0x6a4630), M.WOOD, 6); K.box(6.29, 6.31, .66, .68, 11.2, 11.55, ir, M.SHEET); K.box(6.24, 6.36, .65, .69, 11.12, 11.2, ir, M.SHEET);
  K.box(m - .02, m + .02, -.27, -.23, top + .2, top + 1.6, ir, M.SHEET);
  // boční stěny s okénky ve třech řadách; jižní je vidět z náměstí
  const side = (ys, n) => Array.from({length: n}, (_, i) => 1.7 + i * (D - 3.6) / (n - 1)).flatMap(u => ys.map(y => ({u, y, w: .55, h: .85, t: 3, m: 1})));
  F(0, -D, 0, -.5); { const l = D - .5, w = [...side([4.15, 6.7], 7), {u: 22, y: 1.5, w: .55, h: .9, t: 3, m: 1}, {u: 9, y: .5, w: .55, h: .7, t: 3, m: 1}]; face(K, l, E, w, O); for (const a of w) K.prism(rect(a.u, a.y - .13, a.w + .26, a.h + .26), [rect(a.u, a.y, a.w, a.h)], 0, .03, rim); }
  F(L, -.5, L, -D); face(K, D - .5, E, side([4.15, 6.7], 6), O);
  // západní štít
  F(L, -D, 0, -D); face(K, L, E, [3, 8].flatMap(u => [1.6, 4.4, 6.9].map(y => ({u, y, w: .6, h: .85, t: 3, m: 1}))), O); K.prism([[0, E], [L, E], [m, R - .05]], [[[m - .3, 11.6], [m - .3, 12.6], [m + .3, 12.6], [m + .3, 11.6]]], -.4, 0, c); K.glass(m, 11.55, .66, 1.1, -.2, 3, .4, 1);
  // vysoká sedlová střecha, žlaby a svod
  F(0, 0, L, 0); for (const [u, v] of [[-.3, m], [L + .3, m]]) slope(K, [[u, -.45, E - .12], [u, -D - .15, E - .12], [v, -D - .15, R], [v, -.45, R]], ti, M.TILE);
  K.box(m - .14, m + .14, -D - .15, -.45, R - .06, R + .12, hex(0x6c382c), M.STONE);
  for (const u of [-.34, L + .34]) K.box(u - .07, u + .07, -D - .15, -.45, E - .2, E - .08, dk, M.SHEET);
  K.box(-.17, -.05, -.42, -.3, -.4, E - .15, hex(0x5a3426), M.SHEET);
  for (const d of [-9, -19]) K.box(m - .015, m + .015, d, d + .03, R, R + 1.1, ir, M.SHEET);
  // severní přístavek s cimbuřím
  const A = L, B = 16.85, G = 7.95;
  F(A, 0, B, 0); { const l = B - A, w = {u: 2.4, y: 4.45, w: 1.1, h: .9, bar: 1}, n = {u: 2.45, y: 3.45, w: 1.15, h: .4, r: .18, wood: 0x2a211c}, dr = arch(2.6, 0, 1.15, 2.25, .55, 10), pts = [[0, -1.5], [l, -1.5]], kh = [];
    for (let i = 5; i >= 0; i--) { const u = .08 + i * .97; pts.push([u + .72, G], [u + .72, G + .72], [u, G + .72], [u, G]); kh.push(key(u + .36, G + .34)); }
    pts.splice(2, 0, [l, G]); pts.push([0, G]);
    K.prism(pts, [rect(w.u, w.y, w.w, w.h), arch(n.u, n.y, n.w, n.h - n.r, n.r, 8), dr], -.45, -.002, c, 0, rim, true); for (const q of kh) K.prism(q, [], -.002, .012, hex(0x55575a));
    for (let i = 0; i < 6; i++) cap(K, .08 + i * .97, .8 + i * .97, G + .72, -.52, .07); win(K, w, rim); win(K, n, rim);
    K.prism(arch(2.6, 0, 1.45, 2.25, .7, 10), [dr], -.05, .04, rim, M.STONE); K.prism(dr, [], -.42, -.3, hex(0x4a2a1e), M.WOOD); }
  F(B, -.45, B, -D); face(K, D - .45, 7.4, [3, 7.5, 12, 16.5, 21].flatMap(u => [1.5, 4.3].map(y => ({u, y, w: .8, h: 1.1}))), O);
  F(B, -D, A, -D); face(K, B - A, 7.4, [{u: 2.9, y: 4.3, w: .8, h: 1.1}, {u: 2.9, y: 1.5, w: .8, h: 1.1}], O);
  F(0, 0, L, 0); slope(K, [[A, -D - .2, 8.7], [A, -.45, 8.7], [B + .2, -.45, 7.3], [B + .2, -D - .2, 7.3]], ti, M.TILE);
  K.tri(K.w(A, -D, 7.4), K.w(B, -D, 7.4), K.w(A, -D, 8.7), K.n(0, -1, 0), c, 0); K.tri(K.w(A, -.45, 7.4), K.w(B, -.45, 7.4), K.w(A, -.45, 8.7), K.n(0, 1, 0), c, 0);
}

export default [[S, solnice]];
