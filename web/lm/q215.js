// Park Stromovka: molo na Bagru, hřiště na pétanque a plastiky. Místa a rozměry mola a hřišť podle mapy a leteckého snímku, tvar plastik je odhad.
import {M, hex, xy} from '../kit.js';

const WOOD = hex(0x8a7a66), GREY = hex(0x8f8b83), DARK = hex(0x5b4c3d), rnd = i => { const s = Math.sin(i * 127.1) * 43758.5; return s - Math.floor(s); };
const S = (x, y, a, o = {}) => ({A: [x, y], u: [Math.cos(a), Math.sin(a)], box: [0, .01, 0, .01], at: [0], solid: [], ...o});
const go = (K, s, z) => { const [a, b] = xy(s, 0, 0), [c, d] = xy(s, 1, 0); K.frame(a, b, c, d, z - .12); };

const SAND = hex(0xa89d86), RUB = hex(0x45413f);
// písek nebo guma kousek nad trávníkem: obrys [u, d], sklon terénu z výškopisu f(u, d)
function pad(K, q, f, col, h = .055) {
  const n = q.length, c = [0, 1].map(k => q.reduce((s, v) => s + v[k], 0) / n), w = ([u, d], e = 0) => K.w(u, d, f(u, d) + h - e);
  for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = [(b[1] - a[1]) / l, (a[0] - b[0]) / l], o = (a[0] - c[0]) * g[0] + (a[1] - c[1]) * g[1] < 0 ? -1 : 1; K.tri(w(c), w(a), w(b), K.n(0, 0, 1), col, 0); K.quad(w(a, .3), w(b, .3), w(b), w(a), K.n(g[0] * o, g[1] * o, 0), col, 0); }
}

// ---------- molo: u vede od břehu nad vodu, z je výška břehu pět metrů za patou
const PI = S(-1196, -368, Math.atan2(2.9, -9.6), {at: [-6, -3]});
function pier(K, z) {
  go(K, PI, z); const h = .02;
  for (let u = -.6, i = 0; u < 9.7; u += .2, i++) K.box(u, u + .185, -.85, .85, h, h + .05, GREY.map(v => v * (.82 + .3 * rnd(i))), M.WOOD);
  for (const d of [-.7, .7]) { K.box(-.6, 9.7, d - .06, d + .06, h - .2, h, DARK, M.WOOD); for (const u of [1.6, 4.2, 6.8, 9.4]) K.lathe(u, d, h - 3, [[.09, 0], [.09, 3]], 7, DARK, M.WOOD); }
}
// ---------- dvě hřiště na pétanque 15 x 4,6 m vedle sebe, mezi nimi dlážděný pruh, kolem trámy
const PE = S(-1147.9, -229.6, Math.atan2(-1.2, 15.1));
function boules(K, z) {
  go(K, PE, z); const f = u => -.0075 * u, T = .12;
  for (const [d, o] of [[0, 0], [6.42, -.98]]) {
    pad(K, [[o, d], [o + 7.6, d], [o + 15.2, d], [o + 15.2, d + 4.6], [o + 7.6, d + 4.6], [o, d + 4.6]], f, SAND);
    for (const e of [0, 4.6]) for (let i = 0; i < 5; i++) { const u = o + i * 3.04; K.box(u, u + 3, d + e - .08, d + e + .08, -.4, T + f(u + 1.5), DARK, M.WOOD); } for (const u of [o, o + 15.2]) K.box(u - .08, u + .08, d, d + 4.6, -.4, T + f(u), DARK, M.WOOD);
  }
}
// ---------- dětské hřiště: písek a gumové plochy pod herními prvky podle leteckého snímku, velké pískoviště podle mapy
const PL = S(-753, -545, 0), PV = S(-745.5, -582, 0), px = l => l.map(([x, y]) => [x / 12 - 37, y / 12 - 35]);
function play(K, z) {
  go(K, PL, z); const f = (u, d) => .0085 * u - .003 * (d - 5), O = (x, y, r) => Array.from({length: 10}, (_, i) => [x + Math.cos(i * .628) * r, y + Math.sin(i * .628) * r]);
  for (const q of [[[395, 470], [402, 515], [425, 528], [455, 510], [480, 475], [492, 430], [485, 405], [455, 390], [425, 395], [405, 430]], [[353, 380], [370, 370], [400, 385], [413, 402], [395, 412], [365, 400]], O(352, 452, 18), O(252, 312, 18)]) pad(K, px(q), f, SAND);
  pad(K, px([[450, 345], [480, 320], [535, 345], [512, 408], [470, 395], [446, 375]]), f, SAND, .06); pad(K, px([[192, 343], [262, 372], [232, 445], [165, 418]]), f, RUB, .05);
}
function pit(K, z) { go(K, PV, z); pad(K, [[3.7, -2.2], [-7.7, 1.5], [-3.5, 12.6], [7.5, 8.8]], u => .0048 * u, SAND); }
// ---------- plastiky
const LU = S(-793, -163, .03, {solid: [[-.2, 2.7, -.35, .35]]}), ME = S(-844, -418, .5, {solid: [[-.55, .55, -.45, .45]]}), VA = S(-1150, -256.5, .45, {solid: [[-1.5, 1.5, -.25, .25]]}), SO = S(-708.7, -425.6, 1.2, {solid: [[-.4, .4, -.4, .4]]});
// žížala: článkované tělo leží na trávníku, uprostřed se zvedá do oblouku
function worm(K, z) {
  go(K, LU, z); K.box(.3, 2.3, -.35, .35, -.9, -.3, DARK); const A = hex(0x97806c), B = hex(0x7d6858), n = 44, p = i => { const t = i / n, q = Math.sin(t * Math.PI); return [t * 2.6, Math.sin(t * 8) * .2, .1 + .62 * q ** 4 + .16 * Math.max(0, t - .85) / .15]; };
  for (let i = 0; i < n; i++) { const t = i / n, r = .15 * Math.min(1, .5 + 5 * Math.min(t, 1 - t)) + (i % 2 ? .01 : 0); K.limb(p(i), p(i + 1), r, r, t > .66 && t < .78 ? hex(0xa8927c) : i % 2 ? A : B, 0, 9); }
}
// menhir: hrubý kámen, nahoře užší
function menhir(K, z) {
  go(K, ME, z); const C = hex(0x9c978c), R = [[-.4, .58, .42], [.35, .6, .44], [1, .55, .38], [1.6, .47, .33], [2.05, .33, .25], [2.3, .12, .1]], N = 9;
  const P = (j, i) => { const [h, a, b] = R[j], q = i % N / N * 6.2832, k = .86 + .28 * rnd(j * 9 + i % N); return [Math.cos(q) * a * k + h * .06, Math.sin(q) * b * k, h + (j && j < 5 ? (rnd(i % N + j * 31) - .5) * .16 : 0)]; };
  const face = (...q) => { const [a, b, c] = q, x = b.map((v, i) => v - a[i]), y = c.map((v, i) => v - a[i]); let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = Math.hypot(...n) || 1, o = (a[0] + b[0] + c[0]) * n[0] + (a[1] + b[1] + c[1]) * n[1] + n[2] * .3 < 0 ? -1 : 1; K.tri(...q.map(v => K.w(...v)), K.n(...n.map(v => v / l * o)), C.map(v => v * (.88 + .2 * rnd(a[0] * 7 + b[2] * 3))), M.STONE); };
  for (let j = 0; j < 5; j++) for (let i = 0; i < N; i++) { face(P(j, i), P(j, i + 1), P(j + 1, i + 1)); face(P(j, i), P(j + 1, i + 1), P(j + 1, i)); }
  const T = [.14, 0, 2.34]; for (let i = 0; i < N; i++) face(P(5, i), P(5, i + 1), T);
}
// vahadlo: vodorovný trám na sloupku, na obou koncích visí svislá fošna
function beam(K, z) {
  go(K, VA, z); K.box(-1.2, 1.2, -.35, .35, -1, -.4, DARK); /* základ pod zemí drží plastiku i v hrubé podobě */ K.box(-.14, .14, -.14, .14, -.3, 1.95, DARK, M.WOOD); K.box(-1.7, 1.7, -.09, .09, 1.95, 2.17, WOOD, M.WOOD);
  for (const e of [-1, 1]) { const u = e * 1.5; K.box(u - .22, u + .22, -.04, .04, .7, 1.75, WOOD, M.WOOD); for (const q of [-.15, .15]) K.box(u + q - .012, u + q + .012, -.012, .012, 1.74, 1.96, hex(0x3c3e40), M.SHEET); }
}
// vysoká dřevěná plastika: štíhlý kmen s řezbou
function totem(K, z) {
  go(K, SO, z); K.lathe(0, 0, -.2, [[.32, 0], [.3, .5], [.22, .75], [.27, 1.3], [.18, 1.7], [.25, 2.2], [.2, 2.65], [.11, 2.8], [.19, 3], [.17, 3.25], [0, 3.42]], 10, WOOD, M.WOOD); for (let i = 0; i < 9; i++) { const a = i * 2.4, h = .75 + i * .2; K.limb([Math.cos(a) * .2, Math.sin(a) * .2, h], [Math.cos(a + .9) * .22, Math.sin(a + .9) * .22, h + .5], .045, .03, DARK, M.WOOD, 5); }
}
export default [[PI, pier], [PE, boules], [PL, play], [PV, pit], [LU, worm], [ME, menhir], [VA, beam], [SO, totem]];
