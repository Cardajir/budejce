// Suché Vrbné: škola v Třebízského ulici, hala Sokola a zděná čekárna na náměstí.
// Půdorysy, výšky a tvary střech jsou z výškopisu a leteckého snímku; okna, barvy, opláštění haly a malba na čekárně jsou odhad.
import {M, hex, site, face, trim, bands, slope, rect} from '../kit.js';

const wood = hex(0x6b4a30), dk = hex(0x3a3f43);
// ---------- škola: dvě patra pod taškovou střechou, dvorní křídla, vzadu plochá nástavba
const SK = {A: [2172.9, -192.5], u: [.9959, -.0907], box: [-1, 59, -36, 5], at: [5, 28], solid: []};
function skola(K, z) {
  const F = site(K, SK, z), L = 56.3, c = hex(0xcdbd97), t = hex(0xd6cfbd), so = hex(0x9c968b), ti = hex(0x99614b), gr = hex(0x7b8286), O = {c, k: 0, rev: t, dp: -.22}, S = M.TILE;
  const row = (l, n, m = 1.9, skip) => Array.from({length: n}, (_, i) => m + (l - 2 * m) * i / Math.max(1, n - 1)).filter(u => !skip || u < skip[0] || u > skip[1]).flatMap(u => [{u, y: 1.7, w: 1.35, h: 2.05, m: 2}, {u, y: 5.1, w: 1.35, h: 1.95, m: 2}]);
  const wall = (l, H, q) => { if (H < 7) q = q.map(o => o.y > 5 ? {...o, y: 4.62, h: 1.32} : o); /* nízká křídla mají okna až pod okapem */ face(K, l, H, q, O); K.box(0, l, -.1, .07, -1.4, .85, so, M.STONE); K.box(0, l, -.1, .06, 4.25, 4.45, t); q.forEach(o => trim(K, o, t, {f: .12})); };
  // štít nad zdí: obrys v rovině zdi
  const gable = (p, q = []) => { K.prism(p, q.map(o => rect(o.u, o.y, o.w, o.h)), -.25, 0, c, 0, t); q.forEach((o, i) => { K.glass(o.u, o.y - .04, o.w + .08, o.h + .08, -.15, 0, i * .3, 1); trim(K, o, t, {f: .1}); }); };
  F(0, 0, L, 0); wall(L, 7.9, row(L, 19, 2, [8, 14.6])); bands(K, 0, L, [[7.45, 7.62, .15], [7.62, 7.9, .4]], t);
  F(L, 0, L, -32); wall(32, 6.4, row(32, 9, 2.4)); gable([[0, 6.4], [11, 6.4], [5, 12], [0, 7.8]], [{u: 4.6, y: 8, w: 1, h: 1.4}]);
  F(0, -14.2, 0, 0); wall(14.2, 6.2, row(14.2, 4, 2)); gable([[0, 6.2], [14.2, 6.2], [14.2, 7.8], [9.2, 12]], [{u: 7.4, y: 7.6, w: 1, h: 1.5}, {u: 9.9, y: 7.6, w: 1, h: 1.5}]);
  F(4.6, -14.2, 0, -14.2); wall(4.6, 6.2, []);
  F(4.6, -34.2, 4.6, -14.2); wall(20, 7.9, row(20, 7, 1.8)); F(15.2, -34.2, 4.6, -34.2); wall(10.6, 7.9, row(10.6, 3, 2)); F(15.2, -10.6, 15.2, -34.2); wall(23.6, 7.9, row(23.6, 8, 1.8));
  F(45.8, -10.6, 15.2, -10.6); wall(30.6, 9.2, row(30.6, 10, 2)); F(45.8, -32, 45.8, -10.6); wall(21.4, 6.1, row(21.4, 6, 2)); F(L, -32, 45.8, -32); wall(10.5, 6.2, row(10.5, 3, 2)); gable([[0, 6.2], [10.5, 6.2], [5.6, 12]], [{u: 5.4, y: 7.4, w: 1.1, h: 1.5}]);
  // střechy: přední trakt, západní a východní křídlo
  F(0, 0, L, 0); const E = L + .35; slope(K, [[-.35, .55, 7.6], [E, .55, 7.6], [E, -5, 12.2], [-.35, -5, 12.2]], ti, S);
  slope(K, [[-.35, -5, 12.2], [11, -5, 12.2], [11, -14.7, 6.1], [-.35, -14.7, 6.1]], ti, S); slope(K, [[44, -5, 12.2], [E, -5, 12.2], [E, -11.4, 6.1], [44, -11.4, 6.1]], ti, S);
  slope(K, [[4.1, -5, 7.6], [9.9, -5, 12.1], [9.9, -28.9, 12.1], [4.1, -34.7, 7.6]], ti, S); slope(K, [[15.7, -5, 7.6], [9.9, -5, 12.1], [9.9, -28.9, 12.1], [15.7, -34.7, 7.6]], ti, S); slope(K, [[4.1, -34.7, 7.6], [15.7, -34.7, 7.6], [9.9, -28.9, 12.1]], ti, S);
  slope(K, [[45.3, -5, 5.9], [50.7, -5, 12.1], [50.7, -32.4, 12.1], [45.3, -32.4, 5.9]], ti, S); slope(K, [[56.8, -5, 5.9], [50.7, -5, 12.1], [50.7, -32.4, 12.1], [56.8, -32.4, 5.9]], ti, S);
  K.box(11, 47, -10.9, -5.6, 8.9, 9.2, gr, M.SHEET); slope(K, [[11, -5.5, 10.9], [47, -5.5, 10.9], [47, -10.9, 9.2], [11, -10.9, 9.2]], gr, M.SEAM); slope(K, [[11, -5, 12.2], [47, -5, 12.2], [47, -5.6, 10.8], [11, -5.6, 10.8]], ti, S);
  // střešní okna po dvojicích, vikýře do dvora
  for (let i = 0; i < 14; i++) { const u = 16 + (i >> 1) * 5.1 + (i & 1) * 2.1, a = .42; slope(K, [[u - a, -1.55, 9.42], [u + a, -1.55, 9.42], [u + a, -2.6, 10.29], [u - a, -2.6, 10.29]], hex(0x2c3238), M.GOLD); }
  F(15.2, -10.6, 15.2, -34.2); for (let i = 0; i < 5; i++) { const u = 3 + i * 3.3; K.box(u - .85, u + .85, -4, -.7, 7.9, 9.9, c); K.glass(u, 8.5, 1.2, 1.15, -.67, 0, i * .23, 2); slope(K, [[u - 1, -.45, 9.9], [u + 1, -.45, 9.9], [u + 1, -4, 11.1], [u - 1, -4, 11.1]], ti, S); }
  for (const [u, d] of [[21, -5.4], [38, -5.4], [9.9, -20], [50.7, -22]]) { F(0, 0, L, 0); K.box(u - .4, u + .4, d - .4, d + .4, 10.5, 13.4, hex(0x8e5a44), M.BRICK); K.box(u - .5, u + .5, d - .5, d + .5, 13.4, 13.55, so); }
  // vstup se schodištěm v rizalitu
  F(8.6, 4.4, 14, 4.4); face(K, 5.4, 7.9, [{u: 2.7, y: .5, w: 1.9, h: 2.7, t: 2, m: 0}, {u: 2.7, y: 4.4, w: 1.9, h: 2.5, m: 3}], O); trim(K, {u: 2.7, y: 4.4, w: 1.9, h: 2.5}, t); K.box(1.1, 4.3, 0, 1.3, 3.45, 3.6, dk, M.SHEET); for (let i = 0; i < 3; i++) K.box(1.2, 4.2, 0, 1.5 - i * .4, -1.2, .16 * (i + 1), so, M.STONE);
  F(14, 4.4, 14, 0); face(K, 4.4, 7.9, [], O); F(8.6, 0, 8.6, 4.4); face(K, 4.4, 7.9, [], O);
  F(8.6, 4.4, 14, 4.4); bands(K, 0, 5.4, [[7.62, 7.9, .35]], t); slope(K, [[-.5, .5, 7.7], [5.9, .5, 7.7], [2.7, -3, 10.2]], ti, S); for (const u of [-.5, 5.9]) slope(K, [[u, .5, 7.7], [2.7, -3, 10.2], [2.7, -7.2, 10.2], [u, -4.4, 7.7]], ti, S);
}

// ---------- sportovní hala: plechové stěny, nízký sokl a pás oken, mírně klenutá střecha
const HA = {A: [2042.6, -293.5], u: [.9967, -.0818], box: [6, 27, -36, -14], at: [3, 16], solid: []};
function hala(K, z) {
  const F = site(K, HA, z), L = 33, D = 50.2, H = 13.4, c = hex(0xb9bdbd), so = hex(0x8d8d89), wh = hex(0xc9cbc9), O = {c, k: M.SEAM, rev: dk, dp: -.2}, m = L / 2;
  const w = (l, q, lo = -1.5) => { face(K, l, H, q, {...O, h0: lo}); K.box(0, l, -.1, .06, -1.5, 3, so, 0); K.box(0, l, -.12, .1, 3, 3.12, dk, M.SHEET); K.box(-.1, l + .1, -.3, .14, H - .5, H + .06, dk, M.SHEET); };
  const strip = l => Array.from({length: Math.floor((l - 3) / 5)}, (_, i, n) => ({u: l / 2 + (i - (Math.floor((l - 3) / 5) - 1) / 2) * 5, y: 8.4, w: 4.4, h: 1.6, t: 3, m: 1}));
  F(0, 0, L, 0); w(L, []); F(L, 0, L, -D); w(D, strip(D)); F(L, -D, 0, -D); w(L, []); F(0, -D, 0, 0); w(D, strip(D));
  // vstup a únikové dveře v soklu
  K.glass(D - 9, .05, 4.6, 2.7, .09, 1, .3, 1); K.box(D - 11.8, D - 6.2, 0, 1.8, 2.95, 3.15, dk, M.SHEET); for (const u of [6, 24]) K.box(u - .9, u + .9, 0, .1, 0, 2.25, dk, M.SHEET);
  for (const u of [12.4, 25.1, 37.8]) K.box(u - .06, u + .06, .06, .18, 0, H - .4, wh, M.SHEET);
  F(0, 0, L, 0); const N = 6, h = u => H + 1.15 * (1 - ((u - m) / m) ** 2); for (let i = 0; i < N; i++) { const a = L * i / N, b = L * (i + 1) / N; slope(K, [[a, .1, h(a)], [b, .1, h(b)], [b, -D - .1, h(b)], [a, -D - .1, h(a)]], wh, M.SHEET); }
  const p = [[0, H - .1], [L, H - .1], ...Array.from({length: N + 1}, (_, i) => [L - L * i / N, h(L - L * i / N)])]; K.prism(p, [], -.2, .08, c, M.SEAM); F(L, -D, 0, -D); K.prism(p, [], -.2, .08, c, M.SEAM);
}

// ---------- čekárna na náměstí: tři zdi, šikmá střecha, malba v teplých barvách
const CE = {A: [2129.2, -455.5], u: [-.926, .3776], box: [1, 4.3, -2.4, -.2], at: [2.6], solid: []};
function cekarna(K, z) {
  const F = site(K, CE, z), L = 5.3, D = 2.6, b = hex(0xc9b48c), P = [0xb8542c, 0xcf8238, 0x7d2f27, 0xd9a648].map(hex);
  // vlnité pásy přes celou délku zdi
  const paint = (l, s, H) => { K.box(0, l, -.18, 0, -.4, H, b); P.forEach((c, j) => { const y = x => .35 + (3 - j) * .5 + Math.sin(x * (1.3 + j * .37) + s + j * 1.7) * .22, n = 12, p = [[0, .12 + j * .001]]; p.push([l, .12]); for (let i = n; i >= 0; i--) p.push([l * i / n, y(l * i / n)]); K.prism(p, [], 0, .008 + j * .006, c); }); };
  F(L, -D, 0, -D); paint(L, 0, 2.5); F(0, -D, 0, 0); paint(D, 2, 2.5); F(L, 0, L, -D); paint(D, 4, 2.5);
  F(.18, -D + .18, L - .18, -D + .18); paint(L - .36, 1, 2.5); F(.18, 0, .18, -D); paint(D - .2, 3, 2.5); F(L - .18, -D, L - .18, 0); paint(D - .2, 5, 2.5);
  F(0, 0, L, 0); K.box(0, .9, -.18, 0, -.4, 2.5, b); K.box(L - .9, L, -.18, 0, -.4, 2.5, b); K.box(-.35, L + .35, -D - .3, .6, 2.5, 2.68, hex(0x85857f)); K.box(-.4, L + .4, -D - .35, .65, 2.68, 2.76, dk, M.SHEET);
  K.box(.02, L - .02, -D, 0, -.3, .05, hex(0x92908a), M.STONE); K.box(.7, L - .7, -D + .35, -D + .8, .42, .48, wood, M.WOOD); for (const u of [1, L / 2, L - 1]) K.box(u - .05, u + .05, -D + .4, -D + .75, .05, .42, dk, M.SHEET);
}

export default [[SK, skola], [HA, hala], [CE, cekarna]];
