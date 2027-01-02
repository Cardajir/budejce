// Fotbalový stadion na Střeleckém ostrově: čtyři tribuny se sedadly a střechou a stožáry osvětlení; lajny a branky kreslí yard.js
import {Kit, M, hex, mix, slope, xy} from '../kit.js';

// střed a podélná osa hřiště (k jihu), e míří přes hřiště k východu
const C = [-478.4, -870.7], lv = [-.452, -.892], ev = [.892, -.452];
const P = (l, e) => [C[0] + lv[0] * l + ev[0] * e, C[1] + lv[1] * l + ev[1] * e];
const BENCH = 6.4;   // odstup střídaček od tribuny
const stand = (l, e, u, L, D) => ({A: P(l, e), u, box: [-1, L + 1, -D, 1], at: [2, L / 2, L - 2], solid: [], L});

const conc = hex(0x9b9a94), dark = hex(0x3a3c3f), steel = hex(0x7d8286), tin = hex(0x8f9598), teal = hex(0x3f7a86), under = hex(0x34535a), white = hex(0xc4c4c0), black = hex(0x222326), red = hex(0x8e2a26), grey = hex(0x8b96a8), pale = hex(0xaab2c0), cream = hex(0xc4c0b2);

// sedadlo: sedák a opěradlo, jen plochy, které je vidět
function seat(K, u, d, h, col) {
  const q = (a, b, c, e, n) => K.quad(K.w(...a), K.w(...b), K.w(...c), K.w(...e), K.n(...n), col, 0);
  q([u - .2, d, h + .36], [u + .2, d, h + .36], [u + .2, d - .3, h + .36], [u - .2, d - .3, h + .36], [0, 0, 1]);
  q([u - .2, d - .3, h + .36], [u + .2, d - .3, h + .36], [u + .2, d - .36, h + .76], [u - .2, d - .36, h + .76], [0, 1, .15]);
}
// stupně se sedadly; vrátí výšku a hloubku poslední řady
function rows(K, L, n, tread, rise, h0, paint) {
  const aisle = L / Math.round(L / 13);
  K.box(0, L, -.25, 0, -1.5, h0 + .35, white, M.PLA, false);
  for (let i = 0; i < n; i++) {
    const d = -.9 - i * tread, h = h0 + i * rise;
    K.box(0, L, d - tread, i ? d : -.25, -1.5, h, conc, M.STONE, false);
    for (let u = .55; u < L - .4; u += .56) { const a = u % aisle; if (a < .65 || a > aisle - .65) continue; seat(K, u, d - .2, h, paint(u, i)); }
  }
  for (let u = aisle; u < L - 1; u += aisle) for (let i = 0; i < n; i++) K.box(u - .5, u + .5, -.9 - i * tread - tread / 2, -.9 - i * tread, h0 + i * rise, h0 + i * rise + rise / 2, hex(0x94564e), 0, false);
  for (let u = 0; u <= L + .01; u += aisle) { const v = Math.max(.05, Math.min(L - .05, u)); K.box(v - .03, v + .03, -.2, -.14, h0 + .35, h0 + 1.15, steel, M.SHEET, false); }
  K.box(0, L, -.19, -.15, h0 + 1.1, h0 + 1.16, steel, M.SHEET);
  return [h0 + (n - 1) * rise, -.9 - n * tread];
}
// čela tribuny: zídka podle sklonu stupňů se zábradlím
function ends(K, L, top, back, h0) {
  for (const [a, b] of [[-.3, 0], [L, L + .3]]) {
    const u = (a + b) / 2;
    for (let i = 0; i < 6; i++) { const d0 = back * (i + 1) / 6, d1 = back * i / 6, h = h0 + .9 + (top - h0) * (i + .6) / 6; K.box(a, b, d0, d1, -1.5, h, cream, 0, false); K.box(u - .03, u + .03, d0, d1, h + .5, h + .56, steel, M.SHEET); K.box(u - .03, u + .03, d0, d0 + .06, h, h + .5, steel, M.SHEET, false); }
  }
}
// střecha z modrozelených valených kleneb, vazníky a sloupy vzadu
function roof(K, L, d0, d1, h0, h1, bay) {
  const n = Math.round(L / bay), w = L / n, m = 6, rise = j => Math.sin(j / m * Math.PI) * .95;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const a = i * w + j * w / m, b = a + w / m, p = rise(j), q = rise(j + 1);
    slope(K, [[a, d1, h1 + p], [b, d1, h1 + q], [b, d0, h0 + q], [a, d0, h0 + p]], teal, M.SHEET);
    K.quad(K.w(a, d1, h1 + p - .08), K.w(b, d1, h1 + q - .08), K.w(b, d0, h0 + q - .08), K.w(a, d0, h0 + p - .08), K.n(0, 0, -1), under, M.SHEET);
    // ocelový oblouk na obou čelech klenby
    for (const [d, h, e] of [[d1, h1, 1], [d0, h0, -1]]) K.quad(K.w(a, d, h + p - .22), K.w(b, d, h + q - .22), K.w(b, d, h + q), K.w(a, d, h + p), K.n(0, e, 0), steel, M.SHEET);
  }
  for (const [d, h] of [[d1, h1], [d0, h0]]) K.box(0, L, d - .07, d + .07, h - .3, h - .12, steel, M.SHEET);
  for (let i = 0; i <= n; i++) {
    const u = Math.max(.12, Math.min(L - .12, i * w));
    K.box(u - .14, u + .14, d0 + .1, d0 + .38, -1.5, h0 - .1, steel, M.SHEET, false);
    K.limb([u, d0 + .25, h0 - .45], [u, d1 - .1, h1 - .3], .13, .09, steel, M.SHEET, 4);
    K.limb([u, d0 + .25, h0 - 2.6], [u, (d0 + d1) / 2, (h0 + h1) / 2 - .4], .09, .09, steel, M.SHEET, 4);
  }
}
// zadní stěna: betonový sokl s vraty, nahoře plechové obložení
function rear(K, L, d, top, H, open) {
  K.box(0, L, d - .4, d, -1.5, top + 1.1, conc, M.STONE, false);
  if (!open) K.box(0, L, d - .25, d - .1, top + 1.1, H, mix(cream, [0, 0, 0], .1), M.SHEET);
  for (let u = 4; u < L - 3; u += 9.5) { K.box(u - 1.2, u + 1.2, d - .46, d - .4, -.2, 2.5, dark, M.SHEET, false); K.box(u + 2.4, u + 5.4, d - .45, d - .4, 2.9, 3.7, black, 0, false); }
}
// reklamní panely před první řadou
function ads(K, L) {
  const c = [red, white, black, hex(0x2c4a7c), white];
  for (let u = 1, i = 0; u + 5.6 < L; u += 6, i++) K.box(u, u + 5.6, .35, .45, -.1, .85, c[i % 5], 0, false);
}
// sedadla šedomodrá, v každém druhém poli světlejší
const block = L => (u, i) => Math.floor(u / (L / Math.round(L / 13))) % 2 && i > 1 && i < 6 ? pale : grey;

function open(S, {n, tread, rise, depth, H, over, bay}) {
  return (K, z) => {
    K.frame(...S.A, ...xy(S, S.L, 0), z);
    const L = S.L, [top, last] = rows(K, L, n, tread, rise, .9, block(L)), back = -depth;
    K.box(0, L, back, last, -1.5, top, conc, M.STONE, false);
    ends(K, L, top, back, .9); rear(K, L, back, top, H - 1.6, H < 10); roof(K, L, back - .3, over, H - .8, H - .1, bay); ads(K, L);
  };
}
const E = stand(-57.9, 39.35, lv, 117.4, 18), S_ = stand(58.4, 40.3, [-ev[0], -ev[1]], 79.4, 13), N = stand(-58.5, -39.3, ev, 79, 24);
const east = open(E, {n: 13, tread: .95, rise: .46, depth: 14.2, H: 10.9, over: -3, bay: 5.6});
const south = open(S_, {n: 10, tread: .88, rise: .46, depth: 10.6, H: 9.4, over: -1.2, bay: 5.3});
const northBase = open(N, {n: 9, tread: .95, rise: .42, depth: 11, H: 7.3, over: -1.6, bay: 5.3});
// severní tribuna má za sebou nízký přístavek
function north(K, z) {
  northBase(K, z);
  for (const [a, b, c, d] of [[28, 38, -17, -11.4], [33, 44, -20.5, -17]]) { K.box(a, b, c, d, -1.5, 3.4, hex(0xb9b6ac), 0, false); K.box(a - .15, b + .15, c - .15, d, 3.4, 3.55, dark, M.SHEET); }
}

// hlavní západní tribuna: vyšší, se zázemím, kabinami nahoře a rovnou střechou
const W = stand(37.8, -46.4, [-lv[0], -lv[1]], 78.7, 16);
function west(K, z) {
  K.frame(...W.A, ...xy(W, W.L, 0), z);
  const L = W.L, [top, last] = rows(K, L, 11, .82, .48, 1.5, block(L)), back = -13;
  K.box(0, L, last, last + .02, top, top + .1, conc);
  // ochoz a prosklené kabiny
  K.box(0, L, back, last, -1.5, top + 1, conc, M.STONE, false);
  K.box(0, L, back + .2, last - .2, top + 1, top + 4, hex(0x74777a), M.SHEET, false);
  for (let u = 1.6; u < L - 1; u += 3.1) K.glass(u, top + 2, 2.7, 1.5, last - .18, 3, u / L, 2);
  // zadní průčelí s okny ke vstupu a štíty
  K.frame(...xy(W, L, back - .1), ...xy(W, 0, back - .1), z);
  K.box(0, L, -.4, 0, -1.5, 7.2, cream, 0, false); K.box(0, L, 0, .08, 3.6, 4.3, black);
  for (let u = 2.4; u < L - 1.5; u += 3.6) for (const h of [1.1, 4.8]) K.glass(u, h, 2.1, 1.5, .03, 5, (u + h) / 40 % 1, 2);
  K.frame(...W.A, ...xy(W, W.L, 0), z);
  ends(K, L, top, back, 1.5);
  for (const [a, b] of [[-.3, 0], [L, L + .3]]) K.box(a, b, back, last, top + .9, top + 1.2, cream, 0, false);
  // střecha: konzola z vazníků stoupá ke hřišti, čela z šedého plechu
  const n = 14, w = L / n, d0 = back - .8, d1 = .2, h0 = 12.9, h1 = 15.2;
  slope(K, [[-.6, d1, h1 + .35], [L + .6, d1, h1 + .35], [L + .6, d0, h0 + .35], [-.6, d0, h0 + .35]], tin, M.SEAM);
  K.quad(K.w(-.6, d1, h1 - .15), K.w(L + .6, d1, h1 - .15), K.w(L + .6, d0, h0 - .15), K.w(-.6, d0, h0 - .15), K.n(0, 0, -1), hex(0x6b6e70), M.SHEET);
  K.box(-.62, L + .62, d1 - .12, d1, h1 - .7, h1 + .4, steel, M.SHEET); K.box(-.62, L + .62, d0, d0 + .12, h0 - .2, h0 + .4, steel, M.SHEET);
  for (const u of [-.6, L + .6]) K.quad(K.w(u, d0, h0 - .2), K.w(u, d1, h1 - .7), K.w(u, d1, h1 + .35), K.w(u, d0, h0 + .35), K.n(u < 0 ? -1 : 1, 0, 0), steel, M.SHEET);
  for (let i = 0; i <= n; i++) { const u = Math.max(.15, Math.min(L - .15, i * w)); K.box(u - .15, u + .15, back + .1, back + .42, 12, 13.4, steel, M.SHEET, false); K.limb([u, back + .3, 11], [u, -1, 14.7], .17, .1, steel, M.SHEET, 4); K.box(u - .11, u + .11, last - .3, last - .08, top + 4, 13.8, steel, M.SHEET, false); }
  ads(K, L);
  // střídačky u hřiště, podle leteckého snímku až za cestou, která vede podél tribuny
  for (const u of [W.L / 2 - 11, W.L / 2 + 11]) { const d = BENCH; K.box(u - 3, u + 3, d, d + .15, -.1, 1.9, dark, M.SHEET); K.box(u - 3.1, u + 3.1, d, d + 1.3, 1.9, 2, mix(tin, [1, 1, 1], .15), M.SHEET); for (let i = -5; i <= 5; i++) seat(K, u + i * .5, d + .7, -.05, red); for (const e of [-3, 3]) K.box(u + e - .05, u + e + .05, d + .15, d + 1.2, -.1, 1.9, steel, M.SHEET, false); }
}
for (const u of [W.L / 2 - 11, W.L / 2 + 11]) W.solid.push([u - 3.1, u + 3.1, BENCH - .1, BENCH + 1.3]);

// tenká vzpěra: proužek viditelný z obou stran
function strut(K, a, b) {
  const c = [b[0], b[1], b[2] + .11], e = [a[0], a[1], a[2] + .11], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1;
  for (const s of [1, -1]) K.quad(K.w(...a), K.w(...b), K.w(...c), K.w(...e), K.n(-y / l * s, x / l * s, 0), steel, M.SHEET);
}
// příhradové stožáry v rozích, hlavice s reflektory natočená ke středu hřiště
const masts = [[-62.5, -46.5], [-62.5, 46], [65, -47], [64.5, 46.5]].map(([l, e]) => {
  const A = P(l, e), v = [C[0] - A[0], C[1] - A[1]], m = Math.hypot(...v), u = [-v[1] / m, v[0] / m];
  return [{A, u, box: [0, 0, 0, 0], at: [0], solid: [[-1.6, 1.6, -1.6, 1.6]]}, (K, z) => {
    K.frame(...A, A[0] + u[0], A[1] + u[1], z);
    const H = 30, r = h => 1.35 - h / H * .75, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = (i, h) => [c[i % 4][0] * r(h), c[i % 4][1] * r(h), h];
    for (let i = 0; i < 4; i++) K.limb(at(i, -1), at(i, H), .11, .08, steel, M.SHEET, 4);
    for (let h = 0, k = 0; h < H - 1; h += 3.1, k++) for (let i = 0; i < 4; i++) { strut(K, at(i + k % 2, h), at(i + 1 - k % 2, h + 3.1)); strut(K, at(i, h + 3.1), at(i + 1, h + 3.1)); }
    K.box(-2.5, 2.5, -.6, .6, H, H + .15, steel, M.SHEET);
    for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) K.box(x - .06, x + .06, .35, .5, H, H + 5.6, steel, M.SHEET);
    for (let j = 0; j < 5; j++) { const h = H + .5 + j * 1.05; K.box(-2.5, 2.5, .2, .48, h - .12, h, steel, M.SHEET); for (let i = -2; i <= 2; i++) { K.box(i * .96 - .34, i * .96 + .34, .48, .85, h, h + .66, dark, M.SHEET); K.box(i * .96 - .27, i * .96 + .27, .85, .87, h + .07, h + .59, white, 0, false); } }
    K.box(-2.5, 2.5, .3, .5, H + 5.6, H + 5.72, steel, M.SHEET);
  }];
});

export default [[W, west], [E, east], [S_, south], [N, north], ...masts];
