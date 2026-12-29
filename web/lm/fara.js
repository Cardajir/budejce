// Fara u kostela sv. Jana Nepomuckého, vila čp. 52 v ulici B. Němcové a brána Koh-i-noor, podle fotografií
import {M, hex, arch, rect, text, face, slope, hip, site} from '../kit.js';

const ir = hex(0x26272a), zn = hex(0x74797a), tl = hex(0x9c533a), dk = hex(0x2a221e);
// body mapy v souřadnicích domu
const loc = ({A, u: [ux, uy]}) => (x, y) => { x -= A[0]; y -= A[1]; return [x * ux + y * uy, x * uy - y * ux]; };
// vodorovné spáry s mezerami pro okna: g = [[od, do, spodek, vršek], …]
function joints(K, a, b, y0, y1, st, g, c) {
  for (let y = y0; y < y1; y += st) { let s = a; for (const [p, q, lo, hi] of [...g, [b, b, -9, 99]]) { if (y < lo - .05 || y > hi + .05) continue; if (p - s > .06) K.box(s, p, 0, .012, y - .018, y + .018, c, 0, false); s = Math.max(s, q); } }
}
// ---------- fara: průčelí na východ do ulice, u běží od jihu k severu
// flat: lávce Koh-i-nooru (postavená níž, pod ní vede ulice) se sníží hmota z mapy, aby se do ní nekreslil průjezd domem; musí být před GB
const FA = {A: [-154.75, -1296.7], u: [-.0209, .9998], box: [-1, 24, -13, -2], at: [10.2], solid: [[-4.6, 9, 2.75, 3.05], [11.4, 27, 2.75, 3.05]], flat: [[-154, -660.3, .7]]};
const fc = hex(0x857b6d), fu = hex(0x91887a), jt = hex(0x5e564c), gr = hex(0x1f6f5e), fm = hex(0x7a7164), st = hex(0xa09c90);
// okno s půlkruhem, zelený rám s poutcem a dvěma sloupky; paprsky klenáků kolem
function gwin(K, q, col = gr, ray = true) {
  const a = q.w / 2, r = q.r, H = q.h - r, f = .08, o = arch(q.u, q.y, q.w, H, r, 10), y = q.y + H - .12;
  K.prism(o, [arch(q.u, q.y + f, q.w - 2 * f, H - f, r - f, 10)], -.24, -.15, col, M.WOOD);
  if (q.w > .8) { K.box(q.u - a, q.u + a, -.21, -.12, y - .06, y + .06, col, M.WOOD); for (const e of [-1, 1]) K.box(q.u + e * a * .36 - .035, q.u + e * a * .36 + .035, -.21, -.14, q.y, y, col, M.WOOD, false); K.box(q.u - .03, q.u + .03, -.21, -.14, y, q.y + q.h - .04, col, M.WOOD, false); }
  if (!ray) return;
  K.prism(arch(q.u, q.y, q.w + .3, H, r + .15, 10), [o], 0, .035, fm);
  const R = a + .62; for (let i = 0; i <= 6; i++) { const t = Math.PI * i / 6, c = Math.cos(t), s = Math.sin(t), n = .014, p = (k, m) => [q.u + c * k - s * m, q.y + H + s * k + c * m]; K.prism([p(a + .16, -n), p(R, -n), p(R, n), p(a + .16, n)], [], 0, .012, jt); }
  K.box(q.u - a - .16, q.u + a + .16, 0, .14, q.y - .13, q.y, st);
}
const gap = q => [q.u - q.w / 2 - .16, q.u + q.w / 2 + .16, q.y - .13, q.y + q.h + .15];
function fara(K, z) {
  const F = site(K, FA, z), L = 21.5, D = 14.9, E = 9.4, sc = 6.72, T0 = 7.15, T1 = 13.15, TE = 13.1, c = hex(0x4a2028);
  const win = u => ({u, y: 1.55, w: 1.22, h: 3.2, r: .61, t: 5, m: 1}), up = u => ({u, y: sc + .1, w: 1.22, h: 1.95, r: .61, t: 5, m: 1});
  // stěna o dvou podlažích: dole pásová bosáž, nahoře hladká s nárožními lizénami
  const wall = (l, us, {a = 0, b = l, low = us, ends = [1, 1]} = {}) => {
    const g = low.map(win), h = us.map(up); face(K, l, sc, g, {c: fc, k: 0, rev: fm}); face(K, l, E, h, {c: fu, k: 0, rev: fm, h0: sc}); for (const q of [...g, ...h]) gwin(K, q);
    joints(K, a, b, 1.95, sc - .2, .46, g.map(gap), jt); K.box(a, b, 0, .09, -1.5, 1.35, hex(0x8d877b), M.STONE, false);
    if (ends[0]) { K.box(a, a + .95, 0, .05, sc + .1, E - .35, fc, 0, false); } if (ends[1]) K.box(b - .95, b, 0, .05, sc + .1, E - .35, fc, 0, false);
    K.box(a, b, -.1, .17, sc - .12, sc + .06, fm); K.box(a, b, -.1, .1, E - .42, E - .28, fm); K.box(a, b, -.1, .32, E - .28, E - .06, fm);
  };
  // průčelí mimo střední rizalit
  F(0, 0, L, 0); const us = [2.25, 4.85, 15.9, 18.95]; wall(L, us, {b: T0}); joints(K, T1, L, 1.95, sc - .2, .46, us.slice(2).map(u => gap(win(u))), jt);
  K.box(T1, L, 0, .09, -1.5, 1.35, hex(0x8d877b), M.STONE, false); K.box(L - .95, L, 0, .05, sc + .1, E - .35, fc, 0, false); K.box(T1, L, -.1, .17, sc - .12, sc + .06, fm); K.box(T1, L, -.1, .1, E - .42, E - .28, fm); K.box(T1, L, -.1, .32, E - .28, E - .06, fm);
  // rizalit s portálem, sdruženými okénky a věžovitým patrem
  F(T0, .35, T1, .35); { const l = T1 - T0, m = l / 2, dr = arch(m, 0, 1.8, 3.7, .9, 14), tri = (y, w, h, s, e) => [-1, 0, 1].map(i => ({u: m + i * s, y, w, h: h + (i ? 0 : e), r: w / 2, t: 5, m: 1})), t1 = tri(sc + .12, .44, 1.6, .64, .5), t2 = tri(10.2, .42, 1.75, .6, 0);
    const cut = [...t1, ...t2]; K.prism([[0, -1.5], [l, -1.5], [l, TE], [0, TE]], [dr, ...cut.map(q => arch(q.u, q.y, q.w, q.h - q.r, q.r, 10))], -.32, 0, fu, 0, fm);
    for (const [i, q] of cut.entries()) { K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, -.22, 5, i * .23 % 1, 1); gwin(K, q, gr, false); }
    for (const [t, y, w, h] of [[t1, sc + .12, .44, 1.14], [t2, 10.2, .42, 1.54]]) for (const q of t) K.prism(arch(q.u, q.y + q.h - q.r - .02, q.w + .16, .02, q.r + .08, 10), [arch(q.u, q.y + q.h - q.r - .02, q.w, .02, q.r, 10)], 0, .05, fc);
    K.prism(arch(m, sc + 1.6, 2.25, .15, 1.12, 14), [arch(m, sc + 1.6, 2, .15, 1, 14)], 0, .035, fc); K.box(m - 1.1, m + 1.1, 0, .1, 9.72, 9.85, fm);
    for (const e of [-1, 1]) { K.box(m + e * 1.03 - .1, m + e * 1.03 + .1, 0, .04, sc + .12, sc + 1.7, fc, 0, false); K.box(m + e * 1 - .08, m + e * 1 + .08, 0, .04, 10, 12.1, fc, 0, false); } K.box(m - 1.08, m + 1.08, 0, .04, 12.1, 12.2, fc);
    // nárožní lizény se spárami
    for (const [a, b] of [[0, 1.15], [l - 1.15, l]]) for (const [y0, y1] of [[1.35, sc - .14], [sc + .08, 9], [9.55, 12.5]]) { K.box(a, b, 0, .06, y0, y1, fc, 0, false); for (let y = y0 + .45; y < y1 - .1; y += .46) K.box(a, b, .06, .07, y - .018, y + .018, jt, 0, false); }
    for (const [a, b] of [[0, m - 1.35], [m + 1.35, l]]) K.box(a, b, 0, .09, -1.5, 1.35, hex(0x8d877b), M.STONE, false);
    K.box(-.05, l + .05, -.3, .2, sc - .12, sc + .06, fm); K.box(-.05, l + .05, -.3, .12, 9, 9.12, fm); K.box(-.05, l + .05, -.3, .36, 9.12, 9.36, fm);
    // portál, vrata s půlkruhovým světlíkem, medailon s křížem
    K.prism(arch(m, 0, 2.7, 3.7, 1.35, 14), [arch(m, 0, 2.3, 3.7, 1.15, 14)], 0, .14, fm); K.prism(arch(m, 0, 2.3, 3.7, 1.15, 14), [dr], 0, .07, fc);
    K.prism(rect(m, 0, 1.8, 3.62), [], -.32, -.24, c, M.WOOD); K.glass(m, 3.6, 1.8, 1.05, -.26, 3, .4, 1); K.box(m - .9, m + .9, -.26, -.17, 3.55, 3.7, c, M.WOOD); K.box(m - .03, m + .03, -.24, -.2, .05, 3.55, dk, M.WOOD);
    for (const e of [-1, 1]) { for (const [y, h] of [[.3, .85], [1.35, 1.2]]) K.prism(rect(m + e * .45, y, .62, h), [rect(m + e * .45, y + .07, .48, h - .14)], -.24, -.21, dk, M.WOOD); const w = []; for (let i = 0; i < 12; i++) w.push([m + e * .45 + Math.cos(i / 6 * Math.PI) * .2, 3.05 + Math.sin(i / 6 * Math.PI) * .2]); K.prism(w, [], -.24, -.21, dk, M.WOOD); }
    for (let i = -2; i <= 2; i++) K.box(m + i * .3 - .012, m + i * .3 + .012, -.2, -.18, 3.7, 3.7 + Math.sqrt(.81 - i * i * .09) - .03, ir, M.SHEET, false); K.box(m - .75, m + .75, -.2, -.18, 4.05, 4.08, ir, M.SHEET);
    for (const [i, d] of [[0, 1.1], [1, .75]]) K.box(m - 1.2, m + 1.2, 0, d, -.6, -.16 + i * .14, st, M.STONE);
    const o = r => Array.from({length: 20}, (_, i) => [m + Math.cos(i / 10 * Math.PI) * r, 5.72 + Math.sin(i / 10 * Math.PI) * r]); K.prism(o(.46), [o(.37)], 0, .07, fm); K.box(m - .3, m + .3, 0, .05, 5.67, 5.77, fm); K.box(m - .05, m + .05, 0, .051, 5.42, 6.02, fm);
    K.box(m - .56, m - .3, -.24, -.2, 2.55, 2.75, hex(0x9a2420), M.SHEET); K.box(m - .54, m - .32, -.24, -.2, 2.3, 2.48, hex(0xc9c9c6), M.SHEET);
    K.box(m - 1.75, m - 1.45, 0, .42, 3.5, 3.56, ir, M.SHEET); K.lathe(m - 1.6, .28, 3.28, [[.05, 0], [.13, .05], [.15, .22]], 8, ir, M.SHEET);
    for (const u of [-.16, l + .16]) { K.limb([u, -.22, -.3], [u, -.22, 9], .055, .055, zn, M.SHEET, 6); K.box(u - .1, u + .1, -.35, -.1, 8.95, 9.25, zn, M.SHEET); }
    // boky a záda patra, střecha
    F(T1, .35, T1, -6.5); face(K, 6.85, TE, [], {c: fu, k: 0, h0: -1.5}); K.box(0, 6.85, 0, .3, TE - .24, TE - .02, fm); F(T0, -6.5, T0, .35); face(K, 6.85, TE, [], {c: fu, k: 0, h0: -1.5}); K.box(0, 6.85, 0, .3, TE - .24, TE - .02, fm); F(T1, -6.5, T0, -6.5); face(K, l, TE, [], {c: fu, k: 0, h0: E});
    F(T0, .35, T1, .35); K.box(-.3, l + .3, -.3, .3, TE - .24, TE - .02, fm); K.box(-.05, l + .05, -.05, .1, TE - .5, TE - .24, fm);
    hip(K, [-.55, l + .55, -7.4, .55], TE, 15.6, tl, M.TILE); K.box(-.5, l + .5, -.3, .52, TE - .05, TE - .03, fm); K.box(-.55, l + .55, .52, .64, TE - .1, TE + .01, hex(0x55524c), M.SHEET);
  }
  // zadní a boční stěny
  F(L, 0, L, -D); wall(D, [2.3, 12.4], {low: [2.3]}); F(L, -D, 0, -D); wall(L, [2.5, 5.2, 7.8, 14.5, 17, 19.5]); F(0, -D, 0, 0); wall(D, [2.5, 5.2, 7.8, 10.4, 12.9], {low: []});
  // schodišťový rizalit do zahrady
  F(13.6, -D - 1.1, 9.2, -D - 1.1); { const l = 4.4; face(K, l, TE, [{u: 2.2, y: 3.4, w: 1.1, h: 2.4, r: .55, t: 5, m: 1}, {u: 2.2, y: 7.6, w: 1.1, h: 2.2, r: .55, t: 5, m: 1}, {u: 2.2, y: 10.7, w: .9, h: 1.3, r: .45, t: 5, m: 1}], {c: fu, k: 0, rev: fm}); K.box(-.2, l + .2, -.2, .3, TE - .24, TE - .02, fm); K.box(-.05, l + .05, -.2, .15, sc - .12, sc + .06, fm); }
  for (const f of [[9.2, -D - 1.1, 9.2, -D + 5], [13.6, -D + 5, 13.6, -D - 1.1]]) face(K, F(...f), TE, [], {c: fu, k: 0});
  F(0, 0, L, 0); hip(K, [8.7, 14.1, -D - 1.6, -D + 6], TE, 15.6, tl, M.TILE);
  // valbová střecha, okapy, vikýře, okna ve střeše, komíny
  hip(K, [-.6, L + .6, -D - .6, .6], E - .04, 17.05, tl, M.TILE); for (const [a, b] of [[-.6, T0 - .1], [T1 + .1, L + .6]]) K.box(a, b, .56, .68, E - .13, E, hex(0x5f625f), M.SHEET); K.box(-.6, L + .6, -D - .6, .59, E - .08, E - .05, fm);
  const ry = 7.65 / 8.05, at = d => E - .04 + (.6 - d) * ry, wd = hex(0x452c22);
  for (const u of [5.1, 15.7]) { const d = -1.5, h = at(d); K.box(u - .85, u + .85, d - 1, d, h - .1, h + .42, wd, M.WOOD); K.glass(u, h + .06, 1.45, .3, d + .01, 3, .3, 3); K.box(u - 1.02, u + 1.02, d - 1.1, d + .22, h + .42, h + .52, wd, M.WOOD); slope(K, [[u - 1.02, d + .22, h + .54], [u + 1.02, d + .22, h + .54], [u + 1.02, d - 1.1, h + .98], [u - 1.02, d - 1.1, h + .98]], tl, M.TILE); }
  for (const u of [2.9, 13.9]) { const p = d => at(d) + .07; slope(K, [[u - .42, -.9, p(-.9)], [u + .42, -.9, p(-.9)], [u + .42, -1.6, p(-1.6)], [u - .42, -1.6, p(-1.6)]], hex(0x8d9498), M.SHEET); }
  for (const [u, d, h] of [[14.6, -6.6, 18.4], [11.2, -8.6, 18.2]]) { K.box(u - .75, u + .75, d - .35, d + .35, 13.5, h, hex(0xbcb8ae)); K.box(u - .85, u + .85, d - .45, d + .45, h, h + .14, fm); }
  // jižní přízemní přístavek s terasou, severní vchod
  const pr = (a, b, d0, d1, H, qs) => [[a, d1, b, d1], [b, d1, b, d0], [b, d0, a, d0], [a, d0, a, d1]].forEach((f, i) => { const l = F(...f), q = (qs[i] ?? []).map(([u, y, w, h]) => ({u, y, w, h, r: w / 2, t: 5, m: 1})); face(K, l, H, q, {c: fc, k: 0, rev: fm}); for (const w of q) gwin(K, w, i ? gr : hex(0x35403c)); joints(K, 0, l, 1.95, H - .8, .46, q.map(gap), jt); K.box(0, l, 0, .09, -1.5, 1.35, hex(0x8d877b), M.STONE, false); K.box(0, l, -.1, .18, H - .78, H - .62, fm); });
  pr(-2.5, 0, -14, -.05, 6.45, [[[1.3, 2.05, 1.2, 2.3]], [], [], [[2.4, 2, 1.2, 2.3], [5.2, 2, 1.2, 2.3], [8, 2, 1.2, 2.3], [10.8, 2, 1.2, 2.3]]]);
  F(0, 0, L, 0); K.box(-2.62, 0, -14.1, .05, 6.4, 6.5, hex(0x4f7466), M.SHEET); for (const h of [6.95, 7.35]) { K.box(-2.4, 0, -.2, -.16, h, h + .04, zn, M.SHEET); K.box(-2.42, -2.38, -13.8, -.16, h, h + .04, zn, M.SHEET); } for (let i = 0; i < 9; i++) K.box(-2.42, -2.38, -.2 - i * 1.7, -.16 - i * 1.7, 6.5, 7.4, zn, M.SHEET, false);
  pr(L, L + 1.9, -11, -3.8, 4, [[[1, 1.9, .7, 1.4]]]); F(0, 0, L, 0); slope(K, [[L, -11.2, 4.6], [L, -3.6, 4.6], [L + 2.2, -3.6, 3.95], [L + 2.2, -11.2, 3.95]], hex(0x6a4436), M.SHEET); K.tri(K.w(L, -3.8, 4), K.w(L + 1.9, -3.8, 4), K.w(L, -3.8, 4.6), K.n(0, 1, 0), fc); K.tri(K.w(L, -11, 4), K.w(L + 1.9, -11, 4), K.w(L, -11, 4.6), K.n(0, -1, 0), fc);
  // nízká zídka předzahrádky, u dveří přerušená
  for (let u = -4.6; u < 26.9; u += 2.9) { const b = Math.min(27, u + 2.88), h = .5 + (10 - u) * .02, d = 2.9; for (const [p, q] of u < 9 && b > 9 ? [[u, 9]] : u < 11.4 && u > 9 ? [[11.4, b]] : [[u, b]]) if (q > p) { K.box(p, q, d - .14, d + .14, -1.2, h, hex(0x7f7a70), M.STONE); K.box(p - .01, p + .22, d - .18, d + .18, -1.2, h + .05, hex(0x89847a), M.STONE); } }
}
// ---------- vila čp. 52 na nároží: jižní průčelí s arkýřem a terasou, východní strana do ulice B. Němcové; u běží od západu k východu
const VI = {A: [-261.8, -1463], u: [.99963, .0272], box: [2, 9, -13, -3], at: [2, 6, 12], solid: []};
function vila(K, z) {
  const F = site(K, VI, z), W = 11, N = 15.9, B = 2.4, P = 7.9, E = 11.15, c = hex(0x918776), rv = hex(0x7d7364), wn = hex(0x33271f), sd = hex(0x7a5546), sa = hex(0xb39c72), O = {c, k: 0, rev: rv, dp: -.2}, w = (u, y, l, h, m = 1) => ({u, y, w: l, h, t: 5, m});
  const put = (l, H, q, h0 = -1.5) => { face(K, l, H, q, {...O, h0}); for (const a of q) { K.prism(rect(a.u, a.y, a.w, a.h), [rect(a.u, a.y + .08, a.w - .16, a.h - .16)], -.12, -.03, wn, M.WOOD); K.box(a.u - a.w / 2, a.u + a.w / 2, -.12, -.05, a.y + a.h * .74, a.y + a.h * .74 + .06, wn, M.WOOD); } };
  const sill = (a, b, y) => K.box(a, b, 0, .22, y - .14, y, sd, M.STONE);
  // vypouklá kovaná mříž
  const grille = (a, b, y0, y1) => { const n = Math.round((b - a) / .16), d = .3; for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; K.box(u - .012, u + .012, d - .012, d + .012, y0 + .12, y1 - .12, ir, M.SHEET, false); for (const [p, q] of [[y0 + .12, y0], [y1 - .12, y1]]) K.limb([u, d, p], [u, .02, q], .012, .012, ir, M.SHEET, 3); } for (const y of [y0 + .12, (y0 + y1) / 2, y1 - .12]) { K.box(a - .02, b + .02, d - .025, d + .02, y - .015, y + .015, ir, M.SHEET); for (const u of [a, b]) K.box(u - .015, u + .015, 0, d, y - .015, y + .015, ir, M.SHEET); } };
  // sokl z lámaného pískovce po řádcích
  const base = l => { K.box(0, l, 0, .06, -1.5, 1.2, sa, M.STONE, false); for (let r = 0; r < 4; r++) { let u = .02, i = 0; while (u < l - .1) { const q = Math.min(l - .02, u + .42 + ((i * 7 + r * 5) % 5) * .13); K.box(u, q - .03, .06, .09 + ((i + r) % 3) * .012, r * .3 + .02, r * .3 + .29, [sa, hex(0xbfa980), hex(0xa58d64)][(i * 2 + r) % 3], M.STONE, false); u = q; i++; } } };
  // jih: přízemí a patro pod terasou
  F(0, 0, W, 0); put(W, P, [w(1.8, 2.1, .95, 1.15), w(3.4, 2.1, .95, 1.15), w(7.15, 2.1, 1, 1.15), w(8.85, 2.1, 1, 1.15), w(2, 4.75, 1.1, 1.7), w(3.55, 4.75, 1.1, 1.7)]); base(W); sill(1.2, 4.3, 4.75); grille(1.2, 4.05, 1.95, 3.4); grille(6.5, 7.8, 1.95, 3.4); grille(8.2, 9.5, 1.95, 3.4);
  { const a = 5.65, b = 9.75, d = .95, h0 = 3.6, h1 = 6.85; for (const f of [[a, d, b, d], [b, d, b, 0], [a, 0, a, d]]) { const l = F(...f); if (l > 2) put(l, h1, [w(1.55, 4.75, 2.6, 1.75, 3)], h0); else K.prism([[0, h0], [l, h0], [l, h1], [0, h1]], [], -.1, 0, c); }
    F(0, 0, W, 0); K.box(a, b, 0, d - .01, h0 - .06, h0 + .02, rv); slope(K, [[a - .2, d + .3, h1 - .02], [b + .2, d + .3, h1 - .02], [b - .5, 0, h1 + .6], [a + .5, 0, h1 + .6]], tl, M.TILE); for (const [u, v] of [[a - .2, a + .5], [b + .2, b - .5]]) slope(K, [[u, d + .3, h1 - .02], [u, 0, h1 - .02], [v, 0, h1 + .6]], tl, M.TILE); K.box(a - .2, b + .2, 0, d + .29, h1 - .1, h1 - .04, sd, M.WOOD); F(a, d, b, d); sill(.1, 3, 4.75); }
  // terasa: atika kolem dokola a podlaha
  F(0, 0, W, 0); K.box(0, W, -B - .1, -.2, 7, 7.05, hex(0x77736b), M.PLA, false); K.box(-.04, W + .04, -.24, .05, P, P + .07, sd, M.SHEET); for (const u of [0, W]) K.box(u - (u ? .24 : .05), u + (u ? .05 : .24), -B, -.24, P, P + .07, sd, M.SHEET); K.quad(K.w(0, -.2, 7), K.w(W, -.2, 7), K.w(W, -.2, P), K.w(0, -.2, P), K.n(0, -1, 0), c); for (const [u, e] of [[.2, 1], [W - .2, -1]]) K.quad(K.w(u, -B, 7), K.w(u, -.2, 7), K.w(u, -.2, P), K.w(u, -B, P), K.n(e, 0, 0), c);
  // východní strana
  F(W, 0, W, -N); { const low = [w(1.55, 2.1, .85, 1.15), w(6.3, 1.9, 1.3, 1.4, 2), w(13.4, 2.1, 1, 1.15), w(4.5, 4.95, 1, 1.6), w(6, 4.95, 1, 1.6), w(7.5, 4.95, 1, 1.6), w(10.5, 4.95, 1.1, 1.6), w(12, 4.95, 1.1, 1.6)], hi = [w(4.45, 8.25, 1, 1.6), w(5.95, 8.25, 1.05, 1.6), w(10.4, 8.25, 1.15, 1.6), w(12, 8.25, 1.15, 1.6)];
    K.prism([[0, -1.5], [N, -1.5], [N, E + .3], [B, E + .3], [B, P], [0, P]], [...low, ...hi].map(a => rect(a.u, a.y, a.w, a.h)), -.2, 0, c, 0, rv); for (const [i, a] of [...low, ...hi].entries()) { K.glass(a.u, a.y - .04, a.w + .08, a.h + .08, -.12, 5, i * .377 % 1, a.m); K.prism(rect(a.u, a.y, a.w, a.h), [rect(a.u, a.y + .08, a.w - .16, a.h - .16)], -.12, -.03, wn, M.WOOD); K.box(a.u - a.w / 2, a.u + a.w / 2, -.12, -.05, a.y + a.h * .74, a.y + a.h * .74 + .06, wn, M.WOOD); }
    for (const q of hi.slice(2)) K.box(q.u - q.w / 2 + .08, q.u + q.w / 2 - .08, -.11, -.06, q.y + 1, q.y + 1.52, hex(0x6b5a48), M.WOOD);
    base(N); sill(3.9, 8.2, 4.95); sill(9.85, 12.7, 4.95); for (const q of hi) K.box(q.u - q.w / 2, q.u + q.w / 2, 0, .06, q.y - .08, q.y, sd); grille(1.05, 2.05, 1.95, 3.4); grille(5.55, 7.05, 1.75, 3.45);
    // zádveří se stříškou a mřížovaným oknem
    K.box(7.5, 10.7, 0, 1, -1.5, 2.95, c, 0, false); K.box(7.45, 10.75, 0, 1.07, -1.5, 1.2, sa, M.STONE); K.box(7.3, 10.9, 0, 1.3, 2.95, 3.13, hex(0x5d5850)); K.glass(9, 1.75, 1.3, .95, 1.02, 3, .4, 3); for (let i = 0; i <= 5; i++) K.box(8.35 + i * .26 - .02, 8.35 + i * .26 + .02, 1.02, 1.05, 1.75, 2.7, wn, M.WOOD, false); for (let i = 0; i <= 3; i++) K.box(8.33, 9.67, 1.02, 1.055, 1.73 + i * .32, 1.77 + i * .32, wn, M.WOOD);
    // svody a anténní talíře
    const gn = hex(0x2b3d35); K.limb([.42, .1, -.4], [.42, .1, 7], .055, .055, gn, M.SHEET, 6); K.box(.27, .57, .02, .26, 7, 7.25, gn, M.SHEET); K.limb([N - .3, .1, -.4], [N - .3, .1, 10.9], .055, .055, ir, M.SHEET, 6);
  }
  // jižní stěna horního patra, západ a sever
  F(0, -B, W, -B); put(W, E + .3, [w(2.2, 8.85, .8, .8), w(4.1, 8.85, .8, .8), w(8.3, 7.1, .9, 2.1)], 6.9); for (const u of [3.15, 5.05]) K.box(u - .42, u + .42, 0, .05, 8.87, 9.63, hex(0x8d8a80), M.WOOD);
  let l = F(0, -4.5, 0, 0); K.prism([[0, -1.5], [l, -1.5], [l, P], [l - B, P], [l - B, E + .3], [0, E + .3]], [rect(2.2, 5, .9, 1.4)], -.2, 0, c, 0, rv); K.glass(2.2, 4.96, .98, 1.48, -.12, 5, .3, 1);
  // západní část přečnívající o dva metry
  F(-2, -4.5, 0, -4.5); put(2, E + .3, [w(1, 5, .8, 1.3)]); l = F(-2, -N, -2, -4.5); put(l, E + .3, [2, 5.5, 9].flatMap(u => [w(u, 5, 1.1, 1.5), w(u, 8.3, 1.1, 1.5)])); base(l);
  l = F(W, -N, -2, -N); put(l, E + .3, [2, 5, 8, 11].flatMap(u => [w(u, 2, 1.1, 1.2), w(u, 5, 1.1, 1.5), w(u, 8.3, 1.1, 1.5)])); base(l);
  // široce přesahující valbová střecha s dřevěným podbitím
  F(0, 0, W, 0); { const r = [-3.3, W + 1.25, -N - 1.2, -1.05], q = o => [r[0] + o, r[1] - o, r[2] + o, r[3] - o], sf = hex(0x5b4a3a), o = 1.4, a = q(0), b = q(o); hip(K, r, E - .02, 14.6, tl, M.TILE);
    const ring = ([p, s, t, v], h) => [[p, v, h], [s, v, h], [s, t, h], [p, t, h]], x = ring(a, E - .12), y = ring(b, E + .28); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, t = [x[i], x[j], y[j], y[i]].map(p => K.w(...p)); K.quad(...t, K.n(0, 0, -1), sf, M.WOOD); }
    K.box(a[0], a[1], a[3] - .06, a[3] + .02, E - .14, E, sf, M.WOOD); K.box(a[0], a[1], a[2] - .02, a[2] + .42, E - .14, E - .03, sf, M.WOOD); for (const e of [0, 1]) K.box(a[e] - .04, a[e] + .04, a[2], a[3], E - .14, E, sf, M.WOOD); K.box(a[0], a[1], a[3] + .02, a[3] + .15, E - .08, E + .03, ir, M.SHEET);
    const m = (a[0] + a[1]) / 2; K.box(m - .5, m + .5, -7.4, -6.6, 13, 16, hex(0x9a6a50), M.BRICK); K.box(m - .6, m + .6, -7.5, -6.5, 16, 16.12, st, M.STONE); K.box(m - .02, m + .02, -7.02, -6.98, 16.1, 19, zn, M.SHEET); for (const [h, s] of [[17.4, 1.3], [18.2, .9]]) { K.box(m - s, m + s, -7.02, -6.99, h, h + .03, zn, M.SHEET); for (let i = -4; i <= 4; i++) K.box(m + i * s / 4 - .01, m + i * s / 4 + .01, -7.35, -6.65, h + .03, h + .05, zn, M.SHEET); }
  }
  // talíře u rohu terasy
  F(0, 0, W, 0); for (const [u, d, r, k] of [[W - .4, -1.7, .42, 0xb9bab8], [W - 1.7, -1.2, .4, 0x77736c]]) { K.limb([u, -B, 8.8], [u, d, 8.8], .025, .025, zn, M.SHEET, 4); const o = Array.from({length: 14}, (_, i) => [u + Math.cos(i / 7 * Math.PI) * r, 9 + Math.sin(i / 7 * Math.PI) * r * 1.08]); K.prism(o, [], d, d + .05, hex(k), M.SHEET, null, true); }
  // pískovcová podezdívka plotu po hranici zahrady
  const q = [[-268, -1467.4], [-247.9, -1466.8], [-245, -1464.5], [-244.95, -1449]]; for (let i = 0; i < 3; i++) { const n = K.frame(...q[i], ...q[i + 1], z); K.box(-.05, n + .05, -.17, .17, -1.2, .62, sa, M.STONE); K.box(-.08, n + .08, -.21, .21, .62, .7, hex(0xa9a394), M.STONE); for (let r = 0; r < 2; r++) { let u = 0, j = i; while (u < n - .1) { const e = Math.min(n, u + .45 + (j * 3 + r * 2) % 4 * .13); K.box(u + .015, e - .015, .17, .195 + j % 3 * .012, r * .31, r * .31 + .29, [sa, hex(0xbfa980), hex(0xa58560)][(j + r) % 3], M.STONE, false); u = e; j++; } } }
}
// ---------- brána Koh-i-noor v Gerstnerově ulici; průčelí na východ, u běží od jihu k severu
const GB = {A: [-163, -655], u: [.02, .9998], box: [-5.7, -4.7, 8.3, 9.9], at: [5], solid: [[.3, 2.75, -1.1, -.2], [7.45, 9.9, -1.1, -.2]]};
const pk = hex(0xbd7a72), pd = hex(0xa5544c), yl = hex(0xb58a3c), yd = hex(0x9a7434), bn = hex(0x6e4a34), rd = hex(0x6e2a28), pg = hex(0xc39a96);
function brana(K, z) {
  const F = site(K, GB, z), g = loc(GB), G = (a, b, o = .3) => { const [x0, y0] = g(...a), [x1, y1] = g(...b), l = Math.hypot(x1 - x0, y1 - y0), nx = (y1 - y0) / l * -o, ny = (x1 - x0) / l * o; return F(x0 + nx, y0 + ny, x1 + nx, y1 + ny); };
  // obklad křídla: líc před domem z mapy, dvě patra a přízemí s bosáží, rohy zakryté
  const H = 14.55, wing = (l, us, c, t, lo, pink, skip = -1) => {
    const q = us.flatMap((u, i) => [...(i == skip ? [] : [{u, y: 1.25, w: 1.15, h: 2.55}]), {u, y: 5.75, w: 1.15, h: 2.35}, {u, y: 10.45, w: 1.15, h: 2.25}].map(a => ({...a, t: 5, m: 2})));
    for (const [y0, y1, k] of [[-1.5, 4.65, lo], [4.65, H, c]]) K.prism([[-.3, y0], [l + .3, y0], [l + .3, y1], [-.3, y1]], q.filter(a => a.y > y0 && a.y < y1).map(a => rect(a.u, a.y, a.w, a.h)), -.28, 0, k, 0, t);
    for (const [i, a] of q.entries()) { K.glass(a.u, a.y - .04, a.w + .08, a.h + .08, -.16, 5, i * .377 % 1, 2); K.prism(rect(a.u, a.y, a.w, a.h), [rect(a.u, a.y + .07, a.w - .14, a.h - .14)], -.16, -.07, rd, M.WOOD); K.box(a.u - a.w / 2, a.u + a.w / 2, -.16, -.08, a.y + a.h * .64, a.y + a.h * .64 + .07, rd, M.WOOD); K.box(a.u - .035, a.u + .035, -.16, -.09, a.y, a.y + a.h, rd, M.WOOD, false);
      K.box(a.u - a.w / 2 - .22, a.u + a.w / 2 + .22, 0, .16, a.y - .16, a.y, t); if (a.y > 5) { K.prism(rect(a.u, a.y, a.w + .34, a.h + .17), [rect(a.u, a.y, a.w, a.h)], 0, .05, t); K.box(a.u - a.w / 2 - .26, a.u + a.w / 2 + .26, 0, .15, a.y + a.h + .3, a.y + a.h + .42, t); } else if (pink) K.prism([[a.u - .8, 3.85], [a.u + .8, 3.85], [a.u + .85, 4.15], [a.u, 4.4], [a.u - .85, 4.15]], [], 0, .07, t); }
    joints(K, -.3, l + .3, 1.4, 4.4, .5, q.filter(a => a.y < 2).map(a => [a.u - a.w / 2 - .23, a.u + a.w / 2 + .23, a.y - .17, a.y + a.h + (pink ? .65 : .05)]), t);
    K.box(-.36, l + .36, -.2, .08, -1.5, .9, pd, 0, false); for (const y of [4.6, 9.55]) K.box(-.42, l + .42, -.2, .14, y, y + .16, t); K.box(-.4, l + .4, -.2, .12, H - .55, H - .3, t); K.box(-.55, l + .55, -.2, .3, H - .3, H - .02, t);
  };
  const pit = (n, a, l) => Array.from({length: n}, (_, i) => a + i * l);
  let l;
  // severní křídlo: žluté do ulice i do vjezdu
  l = G([-162.8, -644.9], [-162.2, -619.8]); wing(l, pit(7, 2.6, 3.4), yl, bn, hex(0xc09632), false, 0);
  K.box(2, 3.2, 0, .1, 1.1, 3.35, hex(0x7d8286), M.SHEET); K.box(1.95, 3.25, .1, .16, 2.75, 3.45, hex(0x1d2f52), M.SHEET); K.box(2.25, 2.95, .1, .13, 1.75, 2.5, hex(0x20262c), M.SHEET); K.box(2.25, 2.95, .1, .22, 1.55, 1.68, zn, M.SHEET); K.box(.75, 1.45, 0, .05, 2.65, 3.45, hex(0x3a3330), M.STONE);
  l = G([-177.9, -644.8], [-162.8, -644.9]); wing(l, pit(4, 2.2, 3.4), hex(0xb89a62), bn, hex(0xb5975e), false);
  // jižní křídlo: růžové do ulice (mezi lávkou a branou a dál k hlavní silnici), žluté do vjezdu
  l = G([-163.1, -658.4], [-163, -655]); wing(l, [.95, 2.45], pk, pd, pk, true); l = G([-163.6, -680], [-163.2, -663.3]); wing(l, pit(5, 2, 3.2), pk, pd, pk, true);
  l = G([-163.2, -663.3], [-163.1, -658.4], .27); K.prism([[0, -1.5], [l, -1.5], [l, H], [0, H]], [], -.2, 0, pk); K.box(0, l, -.2, .06, -1.5, .9, pd, 0, false); K.box(0, l, -.2, .3, H - .3, H - .02, pd);
  l = G([-163, -655], [-177.9, -654.8]); wing(l, pit(4, 2.6, 3.4), yl, bn, yl, false); K.box(-.3, .5, 0, .05, .9, H - .56, pk, 0, false);
  // krytá lávka přes ulici ke správní budově: tmavý pás oken nad světlým parapetem
  for (const f of [[[-163.4, -662.9], [-144.9, -661.9]], [[-144.9, -657.8], [-163.4, -658.7]]]) { l = G(...f, 0); K.box(0, l, -.3, 0, 8.1, 9.15, hex(0xb9b8b2), M.SHEET); K.box(0, l, -.3, 0, 10.75, 11.35, hex(0xb9b8b2), M.SHEET); const n = 10; for (let i = 0; i < n; i++) K.glass((i + .5) * l / n, 9.15, l / n, 1.6, -.08, 5, i * .37 % 1, 2); for (let i = 0; i <= n; i++) K.box(Math.max(0, i * l / n - .05), Math.min(l, i * l / n + .05), -.2, 0, 9.15, 10.75, hex(0x4a4d4e), M.SHEET, false); }
  { const c = [[-163.4, -662.9], [-144.9, -661.9], [-144.9, -657.8], [-163.4, -658.7]].map(p => g(...p)); F(0, 0, 1, 0); K.quad(...c.map(([u, d]) => K.w(u, d, 11.36)), K.n(0, 0, 1), hex(0x8b8d8c), M.SEAM); K.quad(...c.map(([u, d]) => K.w(u, d, 8.09)), K.n(0, 0, -1), hex(0x7d7c77)); }
  // pilíře, postranní branky, otevřená křídla vrat a kovaný oblouk
  F(.35, -.65, 9.75, -.65); const w = 9.4, wa = 2.05, wb = w - wa, P = 4.15, dp = hex(0x3d3130), sg = hex(0x9c978a);
  for (const [u, s, c, h] of [[.22, .22, sg, 4.35], [wa, .3, dp, P], [wb, .3, dp, P], [w - .22, .22, sg, 4.35]]) { K.box(u - s, u + s, -s - .1, s, -1.2, h, c, M.STONE); K.box(u - s - .07, u + s + .07, -s - .17, s + .07, h, h + .16, c, M.STONE); K.box(u - s - .05, u + s + .05, -s - .15, s + .05, -1.2, .35, c, M.STONE); }
  // závitnice: spirála od středu se stáčí na poloměr r, t úhel konce, e smysl
  const scroll = (u, h, r, t, e, n = 9, d = 0) => { let p = null; for (let i = 0; i <= n; i++) { const a = t + e * i / n * Math.PI * 2.6, q = r * (1 - .8 * i / n), v = [u + Math.cos(a) * q, d, h + Math.sin(a) * q]; if (p) K.limb(p, v, .016, .016, ir, M.SHEET, 3); p = v; } };
  const bar = (a, b, r = .022) => K.limb([a[0], 0, a[1]], [b[0], 0, b[1]], r, r, ir, M.SHEET, 4);
  const leaf = (a, b, d = 0) => { K.box(a, b, d - .03, d + .03, .12, 1.75, hex(0x1d1e20), M.SHEET); for (const y of [1.75, 2.15, 3.1]) K.box(a, b, d - .025, d + .025, y, y + .05, ir, M.SHEET); const n = Math.round((b - a) / .17); for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n, h = 3.35 + (i % 2) * .16; K.box(u - .012, u + .012, d - .012, d + .012, 1.75, h, ir, M.SHEET, false); K.lathe(u, d, h, [[.03, 0], [0, .12]], 4, ir, M.SHEET); if (i < n) K.prism([[u + .03, 1.98], [u + .085, 1.86], [u + .14, 1.98], [u + .085, 2.1]], [], d - .01, d + .01, ir, M.SHEET, null, true); } };
  leaf(.46, wa - .32); leaf(wb + .32, w - .46);
  for (const [u, e] of [[.22, 1], [w - .22, -1]]) { const v = u + e * (wa - .22); for (const h of [4.5, 4.95]) bar([u, h], [v, h]); for (const x of [u, v]) { bar([x, 4.3], [x, 5.5]); scroll(x - .17, 5.3, .17, 0, 1); scroll(x + .17, 5.3, .17, Math.PI, -1); scroll(x, 5.65, .12, -Math.PI / 2, 1, 7); } for (let i = 1; i < 4; i++) { const x = u + (v - u) * i / 4; scroll(x, 4.72, .19, i * 2, i % 2 ? 1 : -1); } scroll((u + v) / 2, 5.16, .2, -Math.PI / 2, e); }
  { const m = w / 2, N = 8, cu = (t, o) => [wa + (m - .45 - wa) * t, P + .35 + 2.55 * (t * .75 + t * t * .25) + o]; for (const e of [-1, 1]) { const X = p => e < 0 ? p : [2 * m - p[0], p[1]]; for (const o of [0, -.28]) for (let i = 0; i < N; i++) bar(X(cu(i / N, o)), X(cu((i + 1) / N, o)), o ? .016 : .026); bar(X([wa, P]), X(cu(0, 0))); for (let i = 1; i < N; i++) bar(X(cu(i / N, 0)), X(cu(i / N, -.28)), .012);
      for (const [t, r, s] of [[.16, .24, 1], [.36, .27, -1], [.56, .27, 1], [.76, .23, -1]]) { const p = X(cu(t, r + .04)); scroll(...p, r, -Math.PI / 2, s * e); const v = X(cu(t + .06, -.3 - r)); scroll(...v, r * .9, Math.PI / 2, s * e); }
      bar(X(cu(1, 0)), X([m - .45, 7.75])); bar(X([m - .45, 7.75]), X([m, 7.98])); scroll(X([m - .62, 7.75])[0], 7.75, .15, e < 0 ? 0 : Math.PI, -e); } bar([m, 7.98], [m, 8.65]); bar([m - .16, 8.35], [m + .16, 8.35]); K.lathe(m, 0, 8.6, [[.05, 0], [.07, .08], [0, .28]], 6, ir, M.SHEET); }
  for (const [u, e] of [[wa, 1], [wb, -1]]) { F(.35 + u + e * .34, -.95, .35 + u + e * .34, -3.35); leaf(0, 2.3); }
  // lampičky na pilířích
  F(.35, -.65, 9.75, -.65); for (const [u, e] of [[.5, 1], [w - .5, -1]]) { K.limb([u - e * .2, .2, 4.55], [u + e * .25, .45, 4.72], .02, .02, zn, M.SHEET, 4); K.ball(u + e * .42, .5, 4.7, .12, hex(0xb9b9b4), M.SHEET, .6); }
  // růžový štít tovární budovy v pozadí dvora s nápisem
  l = G([-201.7, -655.5], [-201.5, -643.9], .45); { const s = l / 11.6, E = 12.4, x = u => u * s, q = [...[2.9, 5.8, 8.6].flatMap(u => [{u: x(u), y: 9.05, w: 1.15, h: 1.75}, {u: x(u), y: 4.95, w: 1.15, h: 1.75}])], c = pg, d = {u: x(6.45), y: 0, w: 1.6, h: 2.45};
    K.prism([[0, -1.5], [l, -1.5], [l, E], [l / 2 + 2, 15], [l / 2 - 2, 15], [0, E]], [...q, d].map(a => rect(a.u, a.y, a.w, a.h)), -.44, 0, c, 0, pd); for (const [i, a] of q.entries()) { K.glass(a.u, a.y - .04, a.w + .08, a.h + .08, -.2, 5, i * .3 % 1, 2); K.prism(rect(a.u, a.y, a.w + .3, a.h + .3), [rect(a.u, a.y, a.w, a.h)], 0, .04, pd); K.box(a.u - .8, a.u + .8, 0, .12, a.y - .12, a.y, pd); }
    K.prism(rect(d.u, 0, 1.6, 2.45), [], -.3, -.2, hex(0xa01c20), M.WOOD); K.box(d.u - .02, d.u + .02, -.2, -.18, 0, 2.45, dk); for (const e of [-1, 1]) K.box(d.u + e * .4 - .14, d.u + e * .4 + .14, -.2, -.18, .5, 1.9, dk);
    for (const [a, b] of [[0, d.u - .8], [d.u + .8, l]]) K.box(a, b, 0, .06, -1.5, 1.35, pd, 0, false); for (const [a, h, o] of [[8, .16, .1], [E - .16, .2, .16]]) K.box(0, l, -.1, o, a, a + h, pd);
    text(K, x(5.75), 11.15, .82, 'KOH I NOOR', .04, dk, M.SHEET); const p = .82 * .92, u0 = x(5.75) - (10 * p - (p - .82 * .62)) / 2; for (const i of [3, 5]) K.box(u0 + i * p + .08, u0 + i * p + .42, .04, .09, 11.5, 11.62, dk, M.SHEET); K.box(x(9.4), x(10.2), 0, .04, 2, 2.6, zn, M.SHEET); }
}

export default [[FA, fara], [VI, vila], [GB, brana]];
