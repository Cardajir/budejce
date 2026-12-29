// Průmyslová a Kasárenská: bývalá tabáková továrna s hodinovou věží, modrobílý tovární dům, dům s podlomeným štítem, bílá budova vedle a šedý dům s válcovým nárožím.
// Podle fotografií jsou věž a podstřeší továrny a ulicová průčelí, rozměry z výškopisu a snímku; nižší patra továrny, dvory a zadní strany jsou odhad.
import {M, hex, arch, rect, face, bands, slope, site, xy} from '../kit.js';

const TILE = hex(0x6e4a40), RED = hex(0x9c4a38), GREY = hex(0x8d8f8e), DARK = hex(0x4b4d4f), FLAT = hex(0xa6a6a1), ZINC = hex(0x9ba0a3), GOLD = hex(0xc09a4a);
// plochý obdélník v hloubce d před zdí
const pan = (K, a, b, y, Y, d, c, k = 0) => K.quad(K.w(a, d, y), K.w(b, d, y), K.w(b, d, Y), K.w(a, d, Y), K.n(0, 1, 0), c, k);
const top = (K, a, b, c, d, h, col, k = M.STONE) => slope(K, [[a, d, h], [b, d, h], [b, c, h], [a, c, h]], col, k);
// tenká trojboká tyč mezi body [u, d, h]
const rod = (K, a, b, r, c) => {
  const t = b.map((v, i) => v - a[i]), X = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], N = p => { const m = Math.hypot(...p); return p.map(v => v / m); }, i = N(X(t, Math.abs(t[2]) > Math.abs(t[0]) + Math.abs(t[1]) ? [1, 0, 0] : [0, 0, 1])), j = N(X(t, i));
  const R = [0, 1, 2].map(n => i.map((v, m) => v * Math.cos(n * 2.0944) + j[m] * Math.sin(n * 2.0944))), P = (p, q) => K.w(p[0] + q[0] * r, p[1] + q[1] * r, p[2] + q[2] * r), n = R.map(q => K.n(...q));
  for (let m = 0; m < 3; m++) { const o = (m + 1) % 3; K.quad(P(a, R[m]), P(a, R[o]), P(b, R[o]), P(b, R[m]), [n[m], n[o], n[o], n[m]], c, M.SHEET); }
};
// deska za okny, aby otvory nepropouštěly slunce skrz dům
const back = (K, a, b, y, Y, d = -.5) => pan(K, a, b, y, Y, d, DARK);
// úsporná zeď pro dvorní strany: okna i jejich orámování jsou jen plochy
const flat = (K, l, h0, H, ws, c, t, f = .15) => { pan(K, 0, l, h0, H, 0, c); for (const q of ws) { if (t) pan(K, q.u - q.w / 2 - f, q.u + q.w / 2 + f, q.y - f, q.y + q.h + f, .03, t); K.glass(q.u, q.y, q.w, q.h, .06, q.t ?? 5, (q.u * .37 + q.y * .21) % 1, q.m ?? 2); } };
const grid = (us, rows) => rows.flatMap(([y, h, w, t = 5, m = 2]) => us.map(u => ({u, y, w, h, t, m})));
const row = (a, b, n) => Array.from({length: n}, (_, i) => a + (b - a) * (i + .5) / n);

// ---------- tabáková továrna: čtyři křídla kolem zastřešeného dvora
const TA = {A: [880.4, -437], u: [-.9653, -.261], box: [20, 40, -46, -26], at: [4, 30, 56], solid: [[13, 60.8, 0, 6.2]], flat: [[895, -479.9, 6.9]]};
const TL = 60.8, TD = 72.9, TE = 16.5, TR = 20.8, TU = 30.4, TV = -7.5;
function tobacco(K, z) {
  const F = site(K, TA, z), c = hex(0x909dac), t = hex(0x9da7b0), s = [[0, 0, TL, 0, 12], [TL, 0, TL, -TD, 14], [TL, -TD, 0, -TD, 12], [0, -TD, 0, 0, 14]];
  s.forEach(([a, b, e, f, n], i) => {
    const l = F(a, b, e, f), w = l / n, us = row(0, l, n), low = i < 2 ? us.filter(u => i || u < 12) : [], ws = [...grid(low, [[1.4, 2.8, 1.5]]), ...grid(us, [[7.2, 2.5, 1.5], [11.3, 2.4, 1.5]])];
    if (i) flat(K, l, -1.5, TE, ws, c, t); else { face(K, l, TE, ws, {c, k: 0, rev: t}); back(K, .3, l - .3, 1, 14.2); for (const q of ws) pan(K, q.u - .95, q.u + .95, q.y - .2, q.y, .04, t); }
    bands(K, 0, l, i ? [[13.9, 14.15, .12], [TE - .25, TE + .1, .5]] : [[6.45, 6.75, .12], [10.4, 10.65, .1], [13.9, 14.15, .14], [TE - .25, TE + .1, .5]], t);
    // podstřeší: dvojice okének a mezi nimi dvojice konzol
    if (i % 3 == 0) for (const u of us) for (const o of [-.48, .48]) { K.glass(u + o, 14.88, .44, .64, .05, 5, (u * .3) % 1, 1); }
    if (!i) for (let j = 0; j <= n; j++) for (const o of [-.46, .46]) { const u = Math.max(.2, Math.min(l - .2, j * w + o)); K.box(u - .15, u + .15, 0, .4, 15.55, TE - .25, t, 0, false); K.box(u - .11, u + .11, 0, .2, 15, 15.55, t, 0, false); }
    K.box(-.5, l + .5, .5, .64, TE - .02, TE + .14, hex(0xbdbdb8), M.SHEET, false);
  });
  F(0, 0, TL, 0); const r = (e, h) => [[-e, e, h], [TL + e, e, h], [TL + e, -TD - e, h], [-e, -TD - e, h]], A = r(.55, TE + .08), B = r(-7.5, TR), C = r(-15.5, 15.7);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; slope(K, [A[i], A[j], B[j], B[i]], TILE, M.TILE); slope(K, [B[i], B[j], C[j], C[i]], TILE, M.TILE); }
  top(K, 15.5, TL - 15.5, -TD + 15.5, -15.5, 15.7, FLAT);
  // pět sedlových střech nad dvorem
  for (let i = 0; i < 5; i++) { const a = 16.7, b = TL - 16.7, d = -16 - i * 8.2, e = d - 8, m = d - 4, h = 15.75, H = 17.3; slope(K, [[a, d, h], [b, d, h], [b, m, H], [a, m, H]], TILE, M.TILE); slope(K, [[a, e, h], [b, e, h], [b, m, H], [a, m, H]], TILE, M.TILE); slope(K, [[a, d, h], [a, m, H], [a, e, h]], FLAT, 0); slope(K, [[b, d, h], [b, m, H], [b, e, h]], FLAT, 0); }
  K.box(TL - 6.4, TL - 2.6, -42, -37.5, 17, 19.6, hex(0xb9bab6), M.SHEET); for (const [u, d] of [[18, -3.6], [46, -4.2]]) slope(K, [[u - .4, d + .6, TE + 1.72 + (-d - 3) * .55], [u + .4, d + .6, TE + 1.72 + (-d - 3) * .55], [u + .4, d - .6, TE + 2.38 + (-d - 3) * .55], [u - .4, d - .6, TE + 2.38 + (-d - 3) * .55]], hex(0xb6bcc0), M.SHEET);
  // nakládací přístavek podél severního křídla
  K.box(13, TL, .02, 6.2, -1, 6, hex(0xb4b5b1), M.SHEET); K.box(12.8, TL + .2, .02, 6.4, 6, 6.25, ZINC, M.SHEET); for (const u of row(15, 58, 6)) pan(K, u - 1.7, u + 1.7, 0, 3.6, 6.23, hex(0x7d8488), M.SEAM);
  tower(K, F);
}
// věž na hřebeni severního křídla: plechový hranol s ciferníky, šupinová báň a zvonička
function tower(K, F) {
  const p = hex(0x89949b), q = hex(0x9aa3a8), sc = hex(0x97655f), R = 1.95, H = TR + 6.5, G = H + 2.55, ring = (e, h) => [[TU - e, TV + e, h], [TU + e, TV + e, h], [TU + e, TV - e, h], [TU - e, TV - e, h]];
  const skirt = (l, c, k) => { for (let j = 1; j < l.length; j++) { const a = ring(...l[j - 1]), b = ring(...l[j]); for (let i = 0; i < 4; i++) slope(K, [a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]], c, k); } };
  F(0, 0, TL, 0); const bx = (e, a, b, c = p) => K.box(TU - e, TU + e, TV - e, TV + e, a, b, c, M.SHEET);
  bx(2.12, TR - 1.6, TR + .55); bx(2.2, TR + .55, TR + .68, q); bx(1.98, TR + .68, TR + 1.75); bx(2.2, TR + 1.75, TR + 1.92, q); bx(R - .1, TR + 1.92, H - .5); bx(2.02, H - .95, H - .5); bx(2.16, H - .5, H - .25, q); bx(2.32, H - .25, H, q);
  skirt([[1.95, H], [1.91, H + .5], [1.76, H + 1.1], [1.5, H + 1.65], [1.18, H + 2.1], [.86, G - .05]], sc, M.SLATE);
  for (const [x, y] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const l = [[1.95, 0], [1.91, .5], [1.76, 1.1], [1.5, 1.65], [1.18, 2.1], [.86, 2.5]]; for (let i = 1; i < 6; i++) rod(K, [TU + x * l[i - 1][0], TV + y * l[i - 1][0], H + l[i - 1][1]], [TU + x * l[i][0], TV + y * l[i][0], H + l[i][1]], .07, q); }
  // zvonička: čtyři sloupky, oblouky a zvon
  bx(.95, G - .1, G + .12, q); for (const x of [-1, 1]) for (const y of [-1, 1]) K.box(TU + x * .56 - .14, TU + x * .56 + .14, TV + y * .56 - .14, TV + y * .56 + .14, G + .12, G + 1.75, p, M.SHEET); bx(.95, G + 1.75, G + 1.95, q);
  K.lathe(TU, TV, G + .55, [[.3, 0], [.22, .2], [.17, .45], [0, .55]], 8, hex(0x3b3a34), M.COPPER); K.box(TU - .5, TU + .5, TV - .04, TV + .04, G + 1.1, G + 1.2, DARK, M.WOOD);
  skirt([[.95, G + 1.95], [.62, G + 2.4], [.42, G + 3.2]], sc, M.SLATE); skirt([[.43, G + 3.2], [.14, G + 4.1]], q, M.SHEET);
  K.lathe(TU, TV, G + 4.1, [[.2, 0], [.2, .06], [.07, .16], [.13, .4], [.05, .6], [.1, .8], [.03, 1], [.02, 3.8], [0, 3.82]], 6, q, M.SHEET); K.box(TU - .02, TU + .24, TV - .02, TV + .02, G + 6.5, G + 6.85, q, M.SHEET);
  for (const [x, y] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const o = [TU + x * R - y * R, TV + y * R + x * R], e = [TU + x * R + y * R, TV + y * R - x * R]; F(...o, ...e); const m = R, h = TR + 3.75, ci = (r, n = 16) => Array.from({length: n}, (_, i) => [m + Math.cos(i / n * 6.2832) * r, h + Math.sin(i / n * 6.2832) * r]);
    for (const a of [.27, 2 * R - .27]) { K.box(a - .27, a + .27, -.1, .04, TR + 1.92, H - .95, p, M.SHEET, false); K.box(a - .32, a + .32, -.1, .12, H - 1.2, H - .95, q, M.SHEET, false); }
    { const o = ci(.95), a = ci(1.04); for (let i = 0; i < 16; i++) { const j = (i + 1) % 16; K.quad(K.w(o[i][0], .04, o[i][1]), K.w(o[j][0], .04, o[j][1]), K.w(a[j][0], .02, a[j][1]), K.w(a[i][0], .02, a[i][1]), K.n(0, 1, 0), q, M.SHEET); } for (let i = 0; i < 16; i++) K.tri(K.w(m, .005, h), K.w(o[i][0], .005, o[i][1]), K.w(o[(i + 1) % 16][0], .005, o[(i + 1) % 16][1]), K.n(0, 1, 0), hex(0x1f2022), M.SHEET); }
    // hodinové značky; ručičky se nekreslí, aby neukazovaly smyšlený čas
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, s = Math.sin(a), g = Math.cos(a), P = (w, r) => [m + s * r + g * w, h + g * r - s * w], w = i % 3 ? .045 : .075; K.quad(...[[-w, .6], [w, .6], [w, .84], [-w, .84]].map(([a, r]) => K.w(P(a, r)[0], .012, P(a, r)[1])), K.n(0, 1, 0), GOLD, M.GOLD); }
    for (let i = 0; i < 4; i++) pan(K, m - .26, m + .26, H + .3 + i * .16, H + .4 + i * .16, .125, q, M.SHEET); K.prism(arch(m, H + .02, .84, .85, .4, 6), [], -.7, .1, p, M.SHEET); pan(K, m - .3, m + .3, H + .24, H + .96, .11, DARK, M.SHEET);
  }
}
// středy ciferníků [x, y, výška, natočení] pro živý čas
export const dials = z => { const h = Math.min(...TA.at.map(u => z(...xy(TA, u, 5)))) + TR + 3.75; return [[TA.u[1], -TA.u[0]], TA.u, [-TA.u[1], TA.u[0]], TA.u.map(v => -v)].map(([a, b]) => { const [x, y] = xy(TA, TU, TV); return [x + a * 1.98, y + b * 1.98, h, Math.atan2(a, -b)]; }); };

// ---------- modrobílý dům s dvojicí obloukových štítů
const MB = {A: [902.5, -391.7], u: [-.9653, -.261], box: [17, 29, -21, -9], at: [3, 23, 43], solid: [[30.2, 40.4, 0, 4.4], [45.8, 49.4, -9, -1]]};
function blue(K, z) {
  const F = site(K, MB, z), L = 45.8, D = 30.8, E = 13.6, H = 17.8, c = hex(0xbdbbb4), t = hex(0x6c8fa1), G = [12.9, 32.9], B = 3.6, l = F(0, 0, L, 0);
  const ax = [2.2, 6.2, ...row(17, 28.8, 4), 39.6, 43.6], R = [[1.3, 3, 1.05, 0, 3], [7.1, 3, 1.05, 0, 3]], ws = [...grid(ax, R), ...G.flatMap(g => grid([g - 1.8, g + 1.8], R.slice(0, 1)))];
  face(K, l, E, ws, {c, k: 0, dp: -.25}); back(K, .3, L - .3, 1, 10.5); pan(K, 0, L, -1.5, 1, .05, t);
  for (const q of ws) { const a = q.w / 2, f = .42; for (const e of [-1, 1]) { const x = q.u + e * (a + f / 2); pan(K, x - f / 2, x + f / 2, q.y - .1, q.y + q.h + .5, .04, t); } pan(K, q.u - a, q.u + a, q.y + q.h, q.y + q.h + .5, .04, t);  }
  // pásy a slepá okénka podkroví mezi rizality
  const zone = (a, b) => { K.box(a, b, 0, .1, 6, 6.85, t, 0, false); K.box(a, b, 0, .12, 11.25, 11.6, t, 0, false); K.box(a, b, 0, .3, E - .75, E, t, 0, false); }; zone(0, 9.3); zone(16.5, 29.3); zone(36.5, L); for (const u of ax) pan(K, u - .5, u + .5, 11.95, 12.6, .04, t);
  for (const g of G) {
    // štít: modrý oblouk, bílé pole a půlkruhové okno
    K.prism(arch(g, E - .2, B * 2, .5, B, 16), [arch(g, E + .4, 3.2, .1, 1.7, 12)], -1.2, .16, c, 0, null, true); K.prism(arch(g, E - .2, B * 2, .5, B, 16), [arch(g, E - .2, B * 2 - 1.5, .5, B - .8, 16)], .1, .3, t); K.glass(g, E + .36, 3.3, 1.95, -.05, 0, .4, 3);
    for (const e of [-1, 1]) { K.box(g + e * (B - .36) - .36, g + e * (B - .36) + .36, 0, .24, 1, E - .3, t, 0, false); K.box(g + e * (B - .36) - .46, g + e * (B - .36) + .46, 0, .38, E - .3, E + .05, t); }
    K.prism(rect(g, 6.8, 4.9, 5.3), [rect(g, 7.2, 4.1, 4.5)], 0, .07, t);
  }
  // boky a dvůr
  for (const [a, b, e, f, n] of [[L, 0, L, -D, 7], [L, -D, 0, -D, 11], [0, -D, 0, 0, 7]]) { const l = F(a, b, e, f); flat(K, l, -1.5, E, grid(row(0, l, n), R), c, t, .35); pan(K, 0, l, 6, 6.6, .02, t); bands(K, 0, l, [[E - .6, E, .25]], t); }
  F(0, 0, L, 0); const m = -D / 2, w = L + m * .95, o = .45, e = E + .02;
  slope(K, [[-.2, o, e], [L + o, o, e], [w, m, H], [-.2, m, H]], RED, M.TILE); slope(K, [[-.2, -D - o, e], [L + o, -D - o, e], [w, m, H], [-.2, m, H]], RED, M.TILE); slope(K, [[L + o, o, e], [L + o, -D - o, e], [w, m, H]], RED, M.TILE); F(0, -D, 0, 0); K.prism([[0, E - .02], [D, E - .02], [D / 2, H - .05]], [], -.3, 0, c); F(0, 0, L, 0);
  // podlouhlé střešní světlíky
  const y = d => e + (H - e) * (o - (d < m ? -D - d : d)) / (o - m);
  for (const u of [2.2, 12.4, 22.6, 32.8]) for (const [a, b] of [[-14.2, -7.4], [-19, -26]]) { const p = [[-1.5, .02], [-1.2, .55], [0, .85], [1.2, .55], [1.5, .02]]; for (let i = 1; i < 5; i++) slope(K, [[u + p[i - 1][0], a, y(a) + p[i - 1][1]], [u + p[i][0], a, y(a) + p[i][1]], [u + p[i][0], b, y(b) + p[i][1]], [u + p[i - 1][0], b, y(b) + p[i - 1][1]]], hex(0xb0b8ba), M.SHEET); for (const d of [a, b]) { F(u - 1.5, d, u + 1.5, d); const v = p.map(([a, h]) => K.w(a + 1.5, 0, y(d) + h)); for (let i = 2; i < 5; i++) K.tri(v[0], v[i - 1], v[i], K.n(0, d == Math.max(a, b) ? 1 : -1, 0), ZINC, M.SHEET); } F(0, 0, L, 0); }
  // nízké bílé přístavky ze snímku
  K.box(30.2, 40.4, .3, 4.4, -1, 5.6, c); K.box(30.1, 40.5, .3, 4.5, 5.6, 5.8, ZINC, M.SHEET); K.box(L + .02, L + 3.6, -9, -1, -1, 4.6, c); K.box(L + .02, L + 3.7, -9.1, -.9, 4.6, 4.8, ZINC, M.SHEET);
}

// ---------- okrový dům: západní polovina střechy spadá k nízkému okapu, východní je plochá
const CP = {A: [897.9, -370.3], u: [.999, .0438], box: [8, 17, -9, -3], at: [3, 12, 22], solid: []};
function ochre(K, z) {
  const F = site(K, CP, z), L = 25.1, D = 11.85, W = 8.1, H = 13.5, P = 12.4, c = hex(0xb3a385), g = hex(0x5f8a6b), br = hex(0x5b4532), ax = i => 3.25 + i * 2.5, sl = hex(0x46494d), cut = [[0, -1.5], [L, -1.5], [L, H], [P, H], [0, W]];
  const q = [...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ({u: ax(i), y: 4.4, w: 1.15, h: 1.65})), ...[2, 3, 4, 5, 6, 7, 8].map(i => ({u: ax(i), y: 7.5, w: 1.15, h: 1.7})), ...[5, 6, 7, 8].map(i => ({u: ax(i), y: 10.6, w: 1.15, h: 1.7}))], lo = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ({u: ax(i), y: .05, w: 1.25, h: 2.85}));
  const tr = [[3.3, 6.3, 7.5], [10.4, 13.7, 10.6]].map(([a, b, y]) => [[a, y], [b, y], [b, y + 1.75], [b - .35, y + 1.75]]); F(0, 0, L, 0);
  K.prism(cut, [...q, ...lo].map(o => rect(o.u, o.y, o.w, o.h)).concat(tr), -.35, 0, c); [...q, ...lo].forEach((o, i) => K.glass(o.u, o.y, o.w, o.h, -.24, o.y < 1 ? i % 3 ? 1 : 2 : 5, i * .377 % 1, 2)); for (const o of q) pan(K, o.u - .62, o.u + .62, o.y - .1, o.y, .03, br);
  // zešikmená okna pod štítem
  for (const [i, p] of tr.entries()) { const u = (p[0][0] + p[1][0]) / 2, w = p[1][0] - p[0][0]; K.glass(u, p[0][1], w, 1.8, -.3, 5, .3 + i * .2, 3); rod(K, [p[0][0], -.15, p[0][1]], [p[3][0], -.15, p[3][1]], .05, br); K.box(p[0][0], p[1][0], 0, .07, p[0][1] - .09, p[0][1], br, 0, false); }
  pan(K, 0, L, -1.5, .35, .012, hex(0x8d8778), M.STONE); for (const o of lo) pan(K, o.u - .62, o.u + .62, -.2, .35, .02, hex(0x5a5650));
  // zelená skleněná stříška a cedule
  slope(K, [[2.4, .03, 3.75], [L, .03, 3.75], [L, 1.5, 3.05], [2.4, 1.5, 3.05]], hex(0x86a08f), M.SHEET); for (let u = 2.4; u <= L; u += 1.62) rod(K, [u, .03, 3.8], [u, 1.55, 3.06], .035, g); K.box(2.4, L, 1.46, 1.54, 2.98, 3.08, g, M.SHEET);
  K.box(13.2, 14.4, 0, .1, 6.35, 7.25, hex(0xbfc2c4)); K.box(14.4, 18.9, 0, .1, 6.35, 7.25, hex(0x2b4a8c)); K.box(L + .1, L + 1.3, -.35, -.2, 3.6, 7, hex(0x24407e)); K.box(L + .1, L + 1.3, -.35, -.2, 7, 7.7, hex(0xbfc2c4));
  // ostatní strany
  let l = F(L, 0, L, -D); flat(K, l, -1.5, H, grid(row(.6, l - .6, 4), [[.8, 2, 1.3, 1], [4.4, 1.65, 1.15], [7.5, 1.7, 1.15], [10.6, 1.7, 1.15]]), c, br, .08); F(L, -D, 0, -D); K.prism(cut.map(([u, h]) => [L - u, h]), [], -.3, 0, c); for (const o of q) { K.glass(L - o.u, o.y, o.w, o.h, .03, 5, .3, 2); }
  l = F(0, -D, 0, 0); pan(K, 0, l, -1.5, W, 0, c); K.box(l - 9.1, l - 2, 0, .12, 2.1, 7.6, hex(0xaeaa5c)); K.box(l - 9.1, l - 2, .02, .14, 6.9, 7.6, hex(0x2c5290)); rod(K, [l - 1.1, .1, 0], [l - 1.1, .1, W - .2], .06, g);
  // břidlice, zelené lemování štítu, okna ve střeše
  F(0, 0, L, 0); const y = u => W + (H - W) * u / P; slope(K, [[-.35, .1, y(-.35) + .06], [P, .1, H + .06], [P, -D - .1, H + .06], [-.35, -D - .1, y(-.35) + .06]], sl, M.SLATE); top(K, P, L + .1, -D - .1, .1, H + .06, sl); for (const d of [.12, -D - .12]) { slope(K, [[-.1, d - .14, y(-.1) + .16], [P, d - .14, H + .16], [P, d + .14, H + .16], [-.1, d + .14, y(-.1) + .16]], g, M.SHEET); } K.prism([[-.1, y(-.1) - .12], [P, H - .12], [L + .1, H - .12], [L + .1, H + .1], [P, H + .16], [-.1, y(-.1) + .16]], [], 0, .24, g, M.SHEET); K.box(-.5, -.3, -D, .1, W - .3, W - .12, DARK, M.SHEET);
  for (const [u, d] of [[2.6, -3], [2.6, -4.6], [2.6, -6.2], [8.4, -3.4]]) slope(K, [[u - .7, d - .6, y(u - .7) + .16], [u - .7, d + .6, y(u - .7) + .16], [u + .7, d + .6, y(u + .7) + .16], [u + .7, d - .6, y(u + .7) + .16]], hex(0x7d99ad), M.SHEET);
}

// ---------- bílá budova vedle: hladké čelo s krytým vchodem, na boku zakrytá okna
const WH = {A: [935.6, -386.4], u: [-.96, -.28], box: [4, 14, -30, -12], at: [3, 12], solid: []};
function white(K, z) {
  const F = site(K, WH, z), L = 15, D = 43, H = 13.6, c = hex(0xc0c0bb), g = hex(0x8b97a0); let l = F(0, 0, L, 0);
  K.prism([[0, -1.5], [L, -1.5], [L, H], [0, H]], [rect(8.4, .1, 11, 3.4)], -2.6, 0, c); pan(K, 2.9, 13.9, .1, 3.5, -2.58, hex(0x9d9d98)); K.glass(5, .8, 2.4, 2.5, -2.5, 1, .3, 3); K.glass(10.6, .15, 1.8, 2.5, -2.5, 2, .5, 2); for (const u of [3.4, 13.4]) K.box(u - .3, u + .3, .02, 1.1, 0, 3.7, c); K.box(2.6, 14.2, .02, 1.3, 3.7, 4.3, c);
  K.box(2.4, 8, 0, .1, 4.9, 12.7, hex(0x4f8fb4)); K.box(2.6, 7.8, .1, .12, 6, 7.4, hex(0xc4562f)); K.box(2.4, 8, .1, .12, 4.9, 5.7, hex(0xbfc2c4));
  l = F(L, 0, L, -D); pan(K, 0, l, -1.5, H, 0, c); for (const y of [1.6, 5.7, 9.8]) for (const u of row(1, 33, 7)) { pan(K, u - 1.5, u + 1.5, y, y + 2.6, .02, g, M.SHEET); pan(K, u - 1.6, u + 1.6, y - .12, y, .03, ZINC, M.SHEET); }
  l = F(L, -D, 0, -D); pan(K, 0, l, -1.5, H, 0, c); l = F(0, -D, 0, 0); flat(K, l, -1.5, H, grid(row(1, l - 1, 9), [[1.6, 2.4, 2.8], [5.7, 2.4, 2.8], [9.8, 2.4, 2.8]]), c, null);
  F(0, 0, L, 0); top(K, 0, L, -D, 0, H - .02, DARK); for (const [a, b, e, f] of [[0, L, -.3, .06], [0, L, -D - .06, -D + .3], [-.06, .3, -D, 0], [L - .3, L + .06, -D, 0]]) K.box(a, b, e, f, H - .1, H + .2, ZINC, M.SHEET); K.box(L + .02, L + 8.2, -38.5, -32.9, -1, 4.4, c); for (const [u, d] of [[4, -12], [10, -26]]) K.box(u - 1, u + 1, d - .8, d + .8, H, H + 1.1, GREY, M.SHEET);
}

// ---------- šedý dům v Kasárenské: dvoupodlažní křídlo s pavlačí, válcové nároží se žlutým patrem a modrý blok vzadu
const KA = {A: [809, -344], u: [-.9986, -.052], box: [-5, 14, -24, -4], at: [-8, 3, 12], solid: [[-20.9, -13.4, 1.4, 8.8]]};
function round(K, z) {
  const F = site(K, KA, z), c = hex(0x8a8986), dk = hex(0x6b6966), or = hex(0x98624f), pk = hex(0xb07f76), ye = hex(0xb0965a), bl = hex(0x929ba8), be = hex(0xa59f8f), rail = hex(0x5a4238), X = 9.27, Y = -6.9, R = 6.9, sp = (a, b) => K.box(a, b, 0, .03, 0, 7.4, or, 0, false);
  // nízké křídlo
  let l = F(-13.4, 1.4, 0, 1.4); const uw = [1.8, 5.2, 8.7, 11.9]; face(K, l, 7.5, [...uw.map((u, i) => ({u, y: 4.3, w: i % 2 ? 1.5 : 1.9, h: 2.3, t: 5, m: 2})), {u: 1.8, y: .5, w: 1.7, h: 2.6, t: 1, m: 1}, {u: 5.2, y: .5, w: 1.7, h: 2.6, t: 1, m: 1}, {u: 8.7, y: .1, w: 1.3, h: 2.6, t: 2, m: 1}, {u: 11.9, y: .5, w: 1.6, h: 2.6, t: 1, m: 1}], {c: dk, k: 0, dp: -.22}); back(K, .3, l - .1, 0, 7); for (const u of [3.5, 7, 10.4, 13.1]) sp(u - .16, u + .16);
  for (const [a, b, e, f, n] of [[-13.4, 8.8, -13.4, 1.4, 2], [-20.9, 8.8, -13.4, 8.8, 2], [-20.9, -16.3, -20.9, 8.8, 7], [6, -16.3, -20.9, -16.3, 7]]) { l = F(a, b, e, f); flat(K, l, -1.5, 7.5, grid(row(0, l, n), [[.6, 2.4, 1.5, 1], [4.3, 2.1, 1.5]]), dk, null); }
  l = F(0, 1.4, 0, 0); pan(K, 0, l, -1.5, 7.5, 0, dk); F(0, 0, 1, 0); top(K, -21.1, -13.3, -.2, 9, 7.7, FLAT); K.box(-21.1, -13.3, 8.8, 9.1, 7.4, 7.72, GREY, M.SHEET); top(K, -21.1, 0, -16.5, -.2, 7.7, FLAT); top(K, 0, 6.2, -16.5, -7.9, 7.7, FLAT); slope(K, [[-13.4, 2.4, 7.3], [.7, 2.4, 7.3], [.7, -.2, 7.95], [-13.4, -.2, 7.95]], ZINC, M.SEAM); K.box(-13.4, .7, 2.38, 2.5, 7.15, 7.34, GREY, M.SHEET); K.box(-13.4, .7, 1.4, 2.4, 7.16, 7.24, GREY, M.SHEET);
  // rovná část průčelí a terasa nad ní
  const four = [1.3, 3.5, 5.7, 7.7]; F(0, 0, X, 0); back(K, .1, X - .1, 0, 10.8); face(K, X, 11, [...grid(four, [[4.4, 2.1, 1.35, 5, 2], [7.9, 2.1, 1.35, 5, 2]]), ...grid([1.3, 5.7], [[.3, 2.7, 1.5, 1, 1]]), ...grid([3.5, 7.7], [[.08, 2.8, 1.2, 2, 1]])], {c, k: 0, dp: -.25}); for (const u of [2.4, 4.6, 6.7]) K.box(u - .13, u + .13, 0, .03, 0, 10.9, u < 3 ? or : pk, 0, false); K.box(8.7, 9.15, 0, .05, 0, 14.2, ye, 0, false);
  K.box(0, 8.7, -.25, .06, 10.9, 11.75, hex(0x3f4447), M.SEAM); l = F(0, -7.9, 0, 0); pan(K, 0, l, -1.5, 11.75, 0, be); F(6, -7.9, 0, -7.9); pan(K, 0, 6, 7, 11.2, 0, be); F(0, 0, 1, 0); top(K, 0, X, -7.9, 0, 11.1, GREY); for (const h of [12, 12.3, 12.6]) { K.box(0, 7.4, -.14, -.1, h, h + .05, rail, M.WOOD); K.box(.1, .14, -7.8, -.1, h, h + .05, rail, M.WOOD); } for (const u of row(-.6, 8, 7)) K.box(u - .03, u + .03, -.16, -.08, 11.7, 12.7, rail, M.SHEET, false);
  // válec: do ulice šedý celou výškou, k terase jen žluté patro
  const pt = a => [X + Math.cos(a) * R, Y + Math.sin(a) * R], N = Math.PI / 12; for (let i = 0; i < 6; i++) { l = F(...pt(Math.PI / 2 - i * N), ...pt(Math.PI / 2 - (i + 1) * N)); flat(K, l, -1.5, 14.3, i % 3 == 2 ? [] : grid([l / 2], [[.4, 2.7, 1.3, 1, 1], [4.4, 2.1, 1.2], [7.9, 2.1, 1.2], [11.4, 2.1, 1.2]]), c, dk, .06); }
  for (let i = 0; i < 8; i++) { l = F(...pt(Math.PI / 2 + (i + 1) * N), ...pt(Math.PI / 2 + i * N)); flat(K, l, i < 6 ? 11 : 7.6, 14.3, i % 2 ? [] : grid([l / 2], [[i % 4 ? 11.15 : 11.7, i % 4 ? 2.2 : 1.7, 1.2]]), ye, null); } l = F(16.17, Y, 16.17, -9.4); pan(K, 0, l, -1.5, 14.3, 0, c);
  F(0, 0, 1, 0); K.lathe(X, Y, 14.3, [[R, 0], [R + .55, .04], [R + .55, .28], [0, .75]], 24, ZINC, M.SHEET);
  // modrý blok
  const T = 17.8; for (const [a, b, e, f, h, n, rows] of [[6, -7.9, 15.8, -7.9, 14.2, 3, []], [15.8, -7.9, 15.8, -9.4, 14.2, 0, []], [15.8, -9.4, 19.3, -9.4, -1.5, 1, 5], [19.3, -9.4, 19.3, -33.6, -1.5, 7, 5], [19.3, -33.6, 6, -33.6, -1.5, 4, 5], [6, -33.6, 6, -7.9, -1.5, 7, 3]]) { l = F(a, b, e, f); flat(K, l, h, T, rows ? grid(row(.3, l - .3, n), [[.7, 2.5, 1.7, 1, 2], [4.4, 1.7, 1.6], [7.9, 1.7, 1.6], [11.3, 1.7, 1.6], [14.8, 1.7, 1.6]].slice(5 - (rows.length ?? rows))) : [], bl, hex(0x4e6f9c), .07); K.box(-.05, l + .05, -.25, .08, T - .1, T + .2, ZINC, M.SHEET); }
  F(0, 0, 1, 0); top(K, 6, 19.3, -33.6, -9.4, T, DARK); top(K, 6, 15.8, -9.4, -7.9, T, DARK); top(K, 6.4, 12.4, -33.2, -12, T + .06, FLAT); K.box(7.5, 9.5, -20, -17, T, T + 1.2, GREY, M.SHEET); K.box(.02, 5.98, -22, -16.32, -1, 5, dk); K.box(-.1, 5.98, -22.1, -16.32, 5, 5.15, ZINC, M.SHEET);
  // pavlač se zábradlím, sloupky a točité schody na konci
  K.box(-13.4, 0, 1.42, 2.9, 3.4, 3.62, rail, M.SHEET); K.box(0, 5.5, .02, 2.9, 3.4, 3.62, rail, M.SHEET); for (const h of [3.95, 4.25, 4.6]) K.box(-13.4, 5.5, 2.82, 2.86, h, h + .04, rail, M.SHEET); for (let u = -13.4; u < 5.6; u += 2.1) K.box(u - .025, u + .025, 2.8, 2.88, 3.6, 4.64, rail, M.SHEET, false); for (const u of [-12.4, -8.2, -4, .2, 4.6]) rod(K, [u, 2.6, 0], [u, 2.6, 3.4], .08, u % 2 ? pk : ZINC);
  K.lathe(6.3, 1.95, 3.42, [[.95, 0], [.95, .2], [0, .2]], 10, rail, M.SHEET); K.lathe(6.3, 1.95, 4.58, [[.93, 0], [.97, .02], [.93, .05]], 10, rail, M.SHEET); rod(K, [6.3, 1.95, 0], [6.3, 1.95, 3.4], .07, rail); for (let i = 0; i < 12; i++) { const a = i * .5; rod(K, [6.3, 1.95, .28 + i * .27], [6.3 + Math.cos(a) * .85, 1.95 + Math.sin(a) * .85, .28 + i * .27], .05, rail); }
  // vývěsní tabule nad přízemím bez skutečných nápisů
  F(-13.4, 2.92, 0, 2.92); K.box(8.3, 11.9, -.02, .08, 3.3, 4.6, hex(0x3d6cab)); F(0, 2.92, X, 2.92); K.box(.9, 3.9, -.02, .08, 3.3, 4.5, hex(0x232427)); F(0, 0, 1, 0);
}
export default [[TA, tobacco], [MB, blue], [CP, ochre], [WH, white], [KA, round]];
