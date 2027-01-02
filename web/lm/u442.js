// Nádražní a Lannova třída: nároží u nádraží, dům v Lannově a dům v Nádražní se střechami podle výškopisu, přízemí Mercury centra do Dvořákovy a Žižkovy.
// Půdorysy, výšky okapů a hřebenů jsou z mapy a výškopisu; průčelí, barvy, okna a celé členění stěn Mercury jsou odhad.
import {M, hex, face, trim, bands, slope, site} from '../kit.js';

const box = [0, .01, 0, .01], RED = hex(0x9a5a42), DRK = hex(0x7d4c3b), FAS = hex(0x6b6560);
// okap posunutý o o ven z lomené čáry, ven je vlevo (s = 1) nebo vpravo (s = -1) od směru
const off = (O, o, s) => O.map((p, i) => {
  const n = j => { const a = O[j], b = O[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l * s, (b[0] - a[0]) / l * s]; }, a = n(Math.max(0, i - 1)), b = n(Math.min(O.length - 2, i)), k = o / (1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
});
// pás střechy mezi okapem O (výška e) a hřebenem R (výška r), m = ke kterému bodu hřebene patří bod okapu; výšky nad nulou modelu, w = šířka roviny
function strip(K, z, O, R, m, e, r, w, s, c, o = .42) {
  K.frame(0, 0, 1, 0, z); const Q = off(O, o, s), h = e - (r - e) / w * o, P = (q, v) => [q[0], -q[1], v - z];
  for (let i = 0; i + 1 < O.length; i++) {
    const a = Q[i], b = Q[i + 1], f = [P(a, h), P(b, h), P(R[m[i + 1]], r)]; if (m[i] != m[i + 1]) f.push(P(R[m[i]], r)); slope(K, f, c, M.TILE);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * s, 0, -(b[0] - a[0]) / l * s], W = (q, v) => K.w(...P(q, v)); K.quad(W(a, h - .24), W(b, h - .24), W(b, h + .01), W(a, h + .01), n, FAS, M.SHEET); K.quad(W(a, h - .24), W(b, h - .24), W(O[i + 1], h - .24), W(O[i], h - .24), [0, -1, 0], FAS, M.PLA);
  }
}
// štítová zeď mezi okapy a hřebenem, n = směr ven; hřebenáče a komíny na hřebeni [úsek, poloha, výška]
const gable = (K, z, a, b, t, e, r, n, c) => { K.frame(0, 0, 1, 0, z); const P = (q, v) => K.w(q[0], -q[1], v - z); K.tri(P(a, e - .1), P(b, e - .1), P(t, r), [n[0], 0, -n[1]], c, M.PLA); };
const ridge = (K, z, R, r, c, ch = []) => { for (let i = 0; i + 1 < R.length; i++) { const L = K.frame(...R[i], ...R[i + 1], z); K.box(0, L, -.13, .13, r - z - .06, r - z + .09, c, M.TILE); for (const [j, t, h] of ch) if (j == i) { const b = hex(0x8c6a58); K.box(t * L - .5, t * L + .5, .5, 1.2, r - z - 1.2, r - z + h, b, M.BRICK); K.box(t * L - .58, t * L + .58, .42, 1.28, r - z + h, r - z + h + .12, FAS, M.STONE); } } };

// přístřešek zastávky v záznamu flat má za výšku jen tloušťku střechy
// ---------- nároží Nádražní a Lannovy a sousední dům: společný hřeben, skosený roh s valbou
const N1 = {A: [959, 52], u: [1, 0], box, at: [0], solid: [], flat: [[959.21, 51.94, 15.34, 1, 0, 5], [950.9, 73.78, 15.28, 1, 0, 5], [943.08, -7, 4.1, 1, 0, 1], [969.24, 24.57, .38, 1, 4, 1]]};
function corner(K, z) {
  const e = 16.68, r = 20, R = [[949.7, 89.3], [961.4, 50.4], [950.6, 45.8]], w = hex(0xb0aba0);
  strip(K, z, [[956, 91.2], [969.1, 48], [967.7, 45.8], [953.2, 39.7]], R, [0, 1, 1, 2], e, r, 6.6, 1, RED); strip(K, z, [[949, 49.8], [954.2, 51.9], [943.3, 87.4]], R, [2, 1, 0], e, r, 6.6, 1, RED, .3);
  gable(K, z, [953.2, 39.7], [949, 49.8], R[2], e, r, [-.92, -.39], w); gable(K, z, [956, 91.2], [943.3, 87.4], R[0], e, r, [-.29, .96], w); ridge(K, z, R, r, RED, [[0, .2, .7], [0, .55, .8], [0, .8, .6], [1, .6, .8]]);
}
// ---------- nároží Lannovy a Chelčického: dvě křídla s valbou nad rohem
const N2 = {A: [929, 41], u: [1, 0], box, at: [0], solid: [], flat: [[929.43, 40.91, 8.2, 1, 0, 2]]};
function corner2(K, z) {
  const e = 9.3, r = 13.5, R = [[923.9, 50], [928.3, 36.7], [939.5, 40.9]], w = hex(0xa9a59b);
  strip(K, z, [[917.2, 47.6], [924, 27.8], [941.9, 34]], R, [0, 1, 2], e, r, 7.1, -1, RED); strip(K, z, [[937.2, 47.5], [932.9, 46], [930.7, 52.2]], R, [2, 1, 0], e, r, 7.1, -1, DRK, .3);
  gable(K, z, [941.9, 34], [937.2, 47.5], R[2], e, r, [.945, .327], w); gable(K, z, [917.2, 47.6], [930.7, 52.2], R[0], e, r, [-.32, .95], w); ridge(K, z, R, r, RED, [[0, .3, .6], [1, .55, .7]]);
}
// ---------- Lannova u Dvořákovy: uliční dům, dvorní křídlo má rovnou střechu
const N3 = {A: [820, 7], u: [1, 0], box, at: [0], solid: [], flat: [[818.22, 15.96, 9.95, 1, 0, 3], [641.38, -52.31, 2.3, 1, 4, 1]]};
function row(K, z) {
  const e = 10.64, r = 13.8, R = [[813.7, 5.6], [825.8, 8.9]], w = hex(0xa9a497); strip(K, z, [[816.1, -1], [828.2, 2.3]], R, [0, 1], e, r, 7, -1, DRK); strip(K, z, [[823.5, 15.5], [811.4, 12.2]], R, [1, 0], e, r, 7, -1, DRK, .3);
  gable(K, z, [816.1, -1], [811.4, 12.2], R[0], e, r, [-.94, -.34], w); gable(K, z, [828.2, 2.3], [823.5, 15.5], R[1], e, r, [.94, .34], w); ridge(K, z, R, r, DRK, [[0, .25, .7], [0, .8, .6]]);
}
// ---------- Nádražní: dvoupodlažní dům se sedlovou střechou, průjezd a nízké dvorní stavby
const N4 = {A: [889.1, 409.7], u: [-.2814, .9596], box: [10, 19, -15, -8], at: [0, 8, 16], solid: [], flat: [[865.05, 462.35, 7.65, 1, 0, 2], [872.63, 430.8, 2.9, 1, 0, 1], [878.72, 432.61, 2.3, 1, 0, 1]]};
function house(K, z) {
  const F = site(K, N4, z), L = 13.86, D = -12.4, H = 8.7, T = 13.1, c = hex(0xb5a684), t = hex(0xc4bda9), pl = hex(0x8a857a), g = hex(0x8f8c84), dr = hex(0x5a4331);
  const wall = (u0, d0, u1, d1, h, ws, o = {}) => { const l = F(u0, d0, u1, d1); face(K, l, h, ws, {c, k: 0, rev: t, ...o}); return l; };
  const us = [1.75, 4.35, 9.5, 12.1], up = [1.75, 4.35, 6.95, 9.5, 12.1].map(u => ({u, y: 5.05, w: 1.15, h: 1.85, t: 0})), dn = us.map(u => ({u, y: 1.45, w: 1.15, h: 1.75, t: 0}));
  wall(0, 0, L, 0, H, [...up, ...dn, {u: 6.95, y: .1, w: 1.35, h: 2.85, t: 2}]); for (const q of [...up, ...dn]) trim(K, q, t, {ped: q.y > 4 ? 1 : 0}); K.box(6.95 - .95, 6.95 + .95, 0, .5, 3.1, 3.24, t); K.box(6.95 - .9, 6.95 + .9, 0, .38, -.5, .1, pl, M.STONE);
  for (const [a, b] of [[0, 6.05], [7.85, L]]) K.box(a, b, 0, .07, -1, .85, pl, M.STONE); bands(K, 0, L, [[4.1, 4.3, .1], [H - .5, H - .3, .14], [H - .3, H - .12, .3]], t); for (const u of [.12, L - .12]) K.limb([u, .14, 0], [u, .14, H - .2], .06, .06, FAS, M.SHEET, 6);
  { const q = [2.6, 6.2, 9.8].map(u => ({u, y: 5.05, w: 1, h: 1.6})); wall(L, 0, L, D, H, q); for (const a of q) trim(K, a, t); for (const u of [4.9, 7.5]) { K.glass(u, 9.3, .8, 1.2, .03, 0, u * .1, 1); trim(K, {u, y: 9.3, w: .8, h: 1.2}, t, {f: .1}); } } wall(0, D, 0, 0, H, []); wall(L, D, 0, D, H, up.map(q => ({...q, w: 1.05, h: 1.6})));
  for (const [p, s] of [[L, 1], [0, -1]]) { F(0, 0, 1, 0); K.tri(K.w(p, 0, H), K.w(p, D, H), K.w(p, D / 2, T), K.n(s, 0, 0), c, M.PLA); }
  F(0, 0, 1, 0); for (const [a, s] of [[0, 1], [D, -1]]) { const q = a + s * .45, h = H - .36; slope(K, [[-.1, q, h], [L + .1, q, h], [L + .1, D / 2, T], [-.1, D / 2, T]], RED, M.TILE); K.box(-.1, L + .1, Math.min(q, q - s * .1), Math.max(q, q - s * .1), h - .16, h + .02, FAS, M.SHEET); } K.box(-.1, L + .1, D / 2 - .13, D / 2 + .13, T - .06, T + .09, RED, M.TILE);
  for (const u of [3.4, 10.6]) { K.box(u - .5, u + .5, D / 2 - 1.2, D / 2 - .5, T - 1.2, T + .7, hex(0x8c6a58), M.BRICK); K.box(u - .58, u + .58, D / 2 - 1.28, D / 2 - .42, T + .7, T + .82, FAS, M.STONE); }
  // přízemní přístavek s vraty, za ním dvorní křídla
  const low = (a, b, c0, d0, h, ws = []) => { wall(a, d0, b, d0, h, ws, {c: g, rev: pl}); wall(b, d0, b, c0, h, [], {c: g}); wall(b, c0, a, c0, h, [], {c: g}); wall(a, c0, a, d0, h, [], {c: g}); F(0, 0, 1, 0); K.box(a - .1, b + .1, c0 - .1, d0 + .12, h, h + .14, FAS, M.SHEET); };
  low(L, 19, -24.5, -.05, 4.4, [{u: 2.57, y: 0, w: 3.1, h: 3.1, t: 3}]); F(L, -.05, 19, -.05); K.box(1.06, 4.08, -.2, -.14, -.3, 3.06, dr, M.WOOD); K.box(2.54, 2.6, -.14, -.1, 0, 3.06, hex(0x30251c), M.WOOD); K.box(.8, 4.34, 0, .1, 3.1, 3.3, t);
  low(19, 34, -19, -13.2, 4.4); low(4.5, L, -26, -21, 4.5);
  // zeď dvora k ulici
  F(19, -.25, 23.4, -.25); K.box(0, 4.4, -.45, 0, -1, 2.1, g); K.box(-.05, 4.45, -.5, .06, 2.1, 2.2, pl, M.STONE);
}
// ---------- Mercury centrum: sokl, prosklené přízemí u křižovatky, větrací žaluzie a únikové dveře v dosud holé stěně
function side(K, L, a, b) {
  const dk = hex(0x3a3f43), pl = hex(0x77767a), sl = hex(0x8d9296), lt = hex(0xa9adaf);
  const sh = b > a, ps = []; if (sh) { const n = Math.round((b - a) / 3.8), w = (b - a) / n; K.box(a - .2, b + .2, 0, .07, -.8, 4.3, dk, M.SHEET); for (let i = 0; i < n; i++) { const u = a + (i + .5) * w, d = i == 1; K.glass(u, d ? .05 : .5, w - .35, d ? 3.95 : 3.5, .1, d ? 2 : 3, (i * .37 + .2) % 1, 3); } K.box(a - .4, b + .4, 0, 1.25, 4.3, 4.55, lt, M.SHEET); for (let i = 0; i < n; i++) K.box(a + (i + .5) * w - .5, a + (i + .5) * w + .5, .5, .65, 4.27, 4.3, hex(0xe8e4d8), M.LAMP); }
  for (const [p, q] of sh ? [[.1, a - .2], [b + .2, L - .1]] : [[.1, L - .1]]) if (q > p + .5) { K.box(p, q, 0, .06, -.8, 1.1, pl, M.STONE); K.box(p, q, 0, .1, 1.1, 1.18, lt, M.SHEET); }
  const m = Math.floor(L / 6.6), w = L / m; for (let i = 0; i < m; i++) { const u = (i + .5) * w; K.box(u - 2.3, u + 2.3, 0, .05, 5.9, 8.1, dk, M.SHEET); for (let j = 0; j < 9; j++) K.box(u - 2.25, u + 2.25, .05, .12, 5.98 + j * .235, 6.1 + j * .235, sl, M.SHEET); K.box(u - 2.4, u + 2.4, 0, .16, 8.1, 8.18, lt, M.SHEET); if (!(u > a - 3 && u < b + 3)) ps.push(u); }
  ps.forEach((u, i) => { if (i % 3 == 1) { K.box(u - .62, u + .62, .06, .09, -.3, 2.35, dk, M.SHEET); K.box(u - .52, u + .52, .09, .12, -.3, 2.25, sl, M.SHEET); K.box(u + .32, u + .42, .12, .18, 1, 1.06, lt, M.SHEET); K.box(u - .2, u + .2, .06, .24, 2.6, 2.74, hex(0xe8e4d8), M.LAMP); } else for (const e of [-1.6, 0, 1.6]) { K.box(u + e - .72, u + e + .72, .0, .04, 1.5, 4.1, lt, M.SHEET); K.box(u + e - .66, u + e + .66, .04, .055, 1.56, 4.04, pl, M.SHEET); } });
}
const MW = {A: [895, -189.4], u: [.2815, -.9596], box, at: [2, 40, 76], solid: []}, MN = {A: [952.2, -160.2], u: [-.958, -.2868], box, at: [2, 24, 44], solid: []}, ME = {A: [989, -156.5], u: [-.9931, -.1172], box, at: [2, 18, 34], solid: []};
const west = (K, z) => { site(K, MW, z)(0, .02, 1, .02); side(K, 79.9, 1.6, 20.6); }, north = (K, z) => { site(K, MN, z)(0, .02, 1, .02); side(K, 46, 29, 44.4); }, east = (K, z) => { site(K, ME, z)(0, .02, 1, .02); side(K, 35.8); };

export default [[N1, corner], [N2, corner2], [N3, row], [N4, house], [MW, west], [MN, north], [ME, east]];
