// Nové Hodějovice: kaple Panny Marie, královny andělů a základní škola. Hmota, střechy a výšky podle výškopisu a leteckého snímku,
// rozvržení oken, dveře a barvy omítek jsou odhad.
import {M, hex, arch, rect, face, bands, slope, site} from '../kit.js';

const ti = hex(0x985b40), wh = hex(0xb9b4a6), st = hex(0x8f8b81), wd = hex(0x4a3122), sh = hex(0x5b6063), dk = hex(0x3a3d40);
// ---------- kaple: severní strana do ulice Ke Studánce, u běží od východu k západu
const KA = {A: [1990.8, -2616.3], u: [-.9968, .0792], box: [6, 15, -8, -2], at: [3, 10, 18], solid: []};
const kc = hex(0xb8ab8c);
function kaple(K, z) {
  const F = site(K, KA, z), L = 21.4, D = 10.1, m = D / 2, E = 8.1, R = 10.95, T = 2.6, h = u => E + (R - E) * (1 - Math.abs(u - m) / m);
  const win = u => ({u, y: 2.5, w: 1.25, h: 4.1, r: .62, t: 3, m: 2}), lez = (a, b) => K.box(a, b, 0, .09, 1.1, E - .4, wh, 0, false);
  const wall = (l, ws, ends = true) => {
    face(K, l, E, ws, {c: kc, k: 0, rev: wh, h0: -1.2}); K.box(0, l, 0, .1, -1.2, 1.1, st, M.STONE);
    for (const q of ws) if (q.r) { K.prism(arch(q.u, q.y, q.w + .36, q.h - q.r, q.r + .18, 10), [arch(q.u, q.y, q.w, q.h - q.r, q.r, 10)], 0, .06, wh); K.box(q.u - .9, q.u + .9, 0, .16, q.y - .14, q.y, st); }
    if (ends) { lez(0, .7); lez(l - .7, l); }
  };
  const ax = [2.7, 6.7, 10.7, 14.7, 18.7].map(win);
  F(0, 0, L, 0); wall(L, ax); bands(K, 0, L, [[E - .4, E - .2, .12], [E - .2, E, .3]], wh);
  F(L, -D, 0, -D); wall(L, ax); bands(K, 0, L, [[E - .4, E - .2, .12], [E - .2, E, .3]], wh);
  F(L, 0, L, -D); wall(D, [win(2.6), win(D - 2.6)]); K.box(m - .55, m + .55, 0, .08, .15, 2.35, wd, M.WOOD); bands(K, 0, D, [[E - .4, E, .2]], wh);
  // východní štít ke křižovatce: portál, kruhové okno, kříž
  F(0, -D, 0, 0); const o = Array.from({length: 16}, (_, i) => [m + Math.cos(i / 8 * Math.PI) * .75, 6.6 + Math.sin(i / 8 * Math.PI) * .75]), p = arch(m, .25, 1.9, 2.3, .95, 12);
  K.prism([[0, -1.2], [D, -1.2], [D, E], [m, R], [0, E]], [o, p], -.35, 0, kc, 0, wh); K.glass(m, 5.8, 1.6, 1.6, -.2, 3, .4, 1); K.prism(p, [], -.32, -.22, wd, M.WOOD); K.box(m - .02, m + .02, -.22, -.19, .25, 3.4, dk);
  K.prism(arch(m, 0, 2.5, 2.55, 1.25, 12), [p], 0, .12, wh); lez(0, .7); lez(D - .7, D);
  for (const [a, b] of [[0, m - 1.25], [m + 1.25, D]]) K.box(a, b, 0, .1, -1.2, 1.1, st, M.STONE); K.box(m - 1.7, m + 1.7, 0, 1.1, -1, .22, st, M.STONE); K.box(m - 1.9, m + 1.9, 1.1, 1.5, -1, .08, st, M.STONE);
  for (const e of [-1, 1]) K.prism([[m, R - .3], [m, R + .06], [m + e * (m + .3), E - .11], [m + e * (m + .3), E - .47]], [], -.1, .22, wh);
  // sedlová střecha, na západě s valbou
  F(0, 0, L, 0); const lo = E - .17, t = .12;
  slope(K, [[-.3, .4, lo + t], [L + .4, .4, lo + t], [L - 6.6, -m, R + t], [-.3, -m, R + t]], ti, M.TILE); slope(K, [[-.3, -D - .4, lo + t], [L + .4, -D - .4, lo + t], [L - 6.6, -m, R + t], [-.3, -m, R + t]], ti, M.TILE); slope(K, [[L + .4, .4, lo + t], [L + .4, -D - .4, lo + t], [L - 6.6, -m, R + t]], ti, M.TILE);
  for (const d of [.46, -D - .46]) K.limb([0, d, lo + .06], [L + .3, d, lo + .06], .07, .07, sh, M.SHEET, 5);
  // sanktusník nad východním štítem
  const w = .95; K.box(T - w, T + w, -m - w, -m + w, R - .9, R + 1.9, sh, M.SHEET); K.box(T - w - .15, T + w + .15, -m - w - .15, -m + w + .15, R + 1.9, R + 2.05, dk, M.SHEET);
  for (const e of [-1, 1]) { for (let i = 0; i < 5; i++) { K.box(T - .5, T + .5, -m + e * (w + .03) - .03, -m + e * (w + .03) + .03, R + .65 + i * .22, R + .77 + i * .22, dk, M.WOOD); K.box(T + e * (w + .03) - .03, T + e * (w + .03) + .03, -m - .5, -m + .5, R + .65 + i * .22, R + .77 + i * .22, dk, M.WOOD); } }
  K.lathe(T, -m, R + 2.05, [[1.5, 0], [.95, .55], [.4, 1.35], [.09, 2.1], [0, 2.2]], 4, hex(0x6e2f27), M.SHEET, Math.PI / 4, true); K.ball(T, -m, R + 4.25, .13, hex(0xa98a3c), M.GOLD); K.box(T - .025, T + .025, -m - .025, -m + .025, R + 4.3, R + 5.2, dk, M.SHEET); K.box(T - .025, T + .025, -m - .28, -m + .28, R + 4.85, R + 4.9, dk, M.SHEET);
}
// ---------- škola: hlavní budova průčelím k západu do Novohradské, u běží od severu k jihu
const SK = {A: [2044.5, -2755.9], u: [.02, -.9998], box: [10, 19, -23, -13], at: [3, 10, 17], solid: []};
const sc = hex(0xb9ab88), sw = hex(0xbfbbb0), gy = hex(0x4c4f52);
function skola(K, z) {
  const F = site(K, SK, z), L = 20, W = 16.2, E = 11, mid = 6.55;
  const win = (u, y, h = 2.15) => ({u, y, w: 1.7, h, m: 2}), us = (l, n) => Array.from({length: n}, (_, i) => 1.9 + (l - 3.8) * i / (n - 1));
  const wall = (l, n) => {
    const a = us(l, n), ws = [...a.map(u => win(u, 2.95)), ...a.map(u => win(u, 7.35))]; face(K, l, E, [...ws, ...a.map(u => ({u, y: .55, w: 1.1, h: .75, m: 1}))], {c: sc, k: 0, rev: sw});
    for (const [p, q] of [[-1.5, .5], [1.35, 2.05]]) K.box(0, l, 0, .1, p, q, st, M.STONE, false); K.box(0, l, 0, .14, 2.05, 2.2, sw); for (const q of ws) { K.box(q.u - 1.02, q.u + 1.02, 0, .14, q.y - .13, q.y, sw); K.prism(rect(q.u, q.y, 2, q.h + .15), [rect(q.u, q.y, 1.7, q.h)], 0, .05, sw); }
    bands(K, 0, l, [[mid - .1, mid + .12, .1], [E - .55, E - .3, .1], [E - .3, E, .3]], sw); for (const [p, q] of [[0, .55], [l - .55, l]]) K.box(p, q, 0, .07, 2.2, E - .55, sw, 0, false);
  };
  F(0, 0, L, 0); wall(L, 6); F(0, -W, 0, 0); wall(W, 5); F(L, -W, 0, -W); wall(L, 6); F(L, 0, L, -W); wall(W, 5);
  F(0, 0, L, 0); const e = E - .35 + .12, R = 15.9, a = W / 2, q = [[-.6, .6], [L + .6, .6], [L + .6, -W - .6], [-.6, -W - .6]].map(p => [...p, e]), r0 = [a + .1, -a, R], r1 = [L - a - .1, -a, R];
  slope(K, [q[0], q[1], r1, r0], ti, M.TILE); slope(K, [q[1], q[2], r1], ti, M.TILE); slope(K, [q[2], q[3], r0, r1], ti, M.TILE); slope(K, [q[3], q[0], r0], ti, M.TILE);
  K.box(-.6, L + .6, -W - .6, .6, E - .02, E + .04, sw); for (const d of [.67, -W - .67]) K.limb([-.6, d, e], [L + .6, d, e], .08, .08, sh, M.SHEET, 5);
  K.box(4.2, 5.3, -W + .2, -W + .9, E + .4, 16.3, hex(0x8a4c38), M.BRICK); K.box(4.1, 5.4, -W + .1, -W + 1, 16.3, 16.45, st); K.box(11.8, 12.5, -a - .9, -a - .2, 15, 17, hex(0x8a4c38), M.BRICK);
  // spojovací křídlo se vchodem a nižší přístavky vzadu
  const C0 = -10.6, C1 = -22, S = 6.5, Ew = 9.2, H = 9.9, Ee = 4.7;
  F(L, C0, L + S, C0); face(K, S, Ew, [{u: 2, y: .15, w: 1.9, h: 2.7, t: 2, m: 2}, win(2, 5.4), win(5, 5.4), {...win(5, 1.6), w: 1.4}], {c: sc, k: 0, rev: sw}); K.box(.6, 3.4, 0, 1.5, 3.05, 3.2, gy, M.SHEET); K.box(.7, 3.3, 0, 1.3, -1, .12, st, M.STONE);
  F(L + S, C1, L, C1); face(K, S, Ee, [win(1.7, 1.5, 1.8), win(4.6, 1.5, 1.8)], {c: sc, k: 0, rev: sw});
  for (const [u, s] of [[L + S, 1], [L + .02, -1]]) { F(u, s > 0 ? C0 : C1, u, s > 0 ? C1 : C0); const l = C0 - C1, x = s > 0 ? 4.4 : l - 4.4; K.prism(s > 0 ? [[0, -1.5], [l, -1.5], [l, Ee], [x, H], [0, Ew]] : [[0, -1.5], [l, -1.5], [l, Ew], [x, H], [0, Ee]], [], -.3, 0, sc); }
  F(0, 0, L, 0); slope(K, [[L, C0 + .4, Ew + .05], [L + S, C0 + .4, Ew + .05], [L + S, C0 - 4.4, H + .1], [L, C0 - 4.4, H + .1]], gy, M.SHEET); slope(K, [[L, C1 - .4, Ee - .15], [L + S, C1 - .4, Ee - .15], [L + S, C0 - 4.4, H + .1], [L, C0 - 4.4, H + .1]], gy, M.SHEET);
  // krček a tělocvična
  F(L, C1, L - 3.4, C1); const Hk = 5.2, Hg = 6.7, d0 = -24, d1 = -45, g0 = 13.2, g1 = 22.8;
  F(L - 3.4, d0, L - 3.4, -W); face(K, W * -1 - d0, Hk, [{u: 3.9, y: 1.7, w: 4.5, h: 2, m: 3}], {c: sc, k: 0, rev: sw}); F(L, C1, L, d0); face(K, C1 - d0, Hk, [], {c: sc, k: 0}); F(0, 0, L, 0); K.box(L - 3.5, L, d0, -W, Hk, Hk + .25, gy);
  const gym = (l, n) => { face(K, l, Hg, n ? Array.from({length: n}, (_, i) => ({u: (i + .5) * l / n, y: 3.6, w: l / n - .7, h: 1.9, m: 2})) : [], {c: sc, k: 0, rev: sw}); K.box(-.2, l + .2, -.3, .2, Hg - .1, Hg + .3, gy, M.SHEET); };
  F(g0, d1, g0, d0); gym(d0 - d1, 6); F(g1, d0, g1, d1); gym(d0 - d1, 6); F(g1, d1, g0, d1); gym(g1 - g0, 0); F(g0, d0, g1, d0); gym(g1 - g0, 0); F(0, 0, L, 0); K.box(g0, g1, d1, d0, Hg, Hg + .12, gy);
}
export default [[KA, kaple], [SK, skola]];
