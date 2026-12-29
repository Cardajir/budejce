// Pražské předměstí: hotel Clarion (dříve Gomel), střecha a mosty IGY, kancelářská kostka u Skuherského.
// Půdorysy jsou z mapy, výšky a střechy z DMP a leteckého snímku; členění průčelí, barvy a nápisy na domech jsou odhad.
import {M, hex, rect, slope, hip, site, text} from '../kit.js';

const LIGHT = hex(0xbdb9af), BAND = hex(0x4a4d50), DARK = hex(0x2b2e31), CONC = hex(0x9b9a95), ROOF = hex(0x99968d), GREY = hex(0x8b8f92), SAIL = hex(0xd6d6d2), WHITE = hex(0xcfd0ce), BLUE = hex(0x3f6ea6), GLASS = hex(0x4d6878);
const rnd = i => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
// semínka skel bez záclon a s tmavým rámem
const CLR = [9, 10, 26, 29, 37, 39, 44, 54, 56, 59, 71, 87, 89, 90, 94, 106, 121, 133, 137, 139, 140, 155, 156, 170, 183, 187, 189, 190, 205, 206, 220, 233, 237, 239, 240].map(v => (v + .3) / 255), clr = i => CLR[(i * 11 + (i / 35 | 0) * 6) % 35];
// pásová okna: n polí na délku u0..u1 v pásu od y výšky h
function strip(K, u0, u1, y, h, n, i0, {band = BAND, t = () => 5, m = 1, g = .16, s} = {}) {
  K.box(u0, u1, 0, .05, y, y + h, band, M.SHEET, false); const w = (u1 - u0) / n;
  for (let i = 0; i < n; i++) K.glass(u0 + (i + .5) * w, y + .08, w - g, h - .16, .08, t(i0 + i), s ? s(i0 + i) : rnd(i0 + i * 7 + y), m);
}
// kvádr bez spodku: zdi po obvodu a plochá střecha s atikou
function block(K, F, [a, b, c, d], H, col, {rim = .45, r = ROOF, k = 0, h0 = -1.5} = {}) {
  F(0, 0, 1, 0); K.box(a, b, c, d, h0, H, col, k, false); K.box(a + .3, b - .3, c + .3, d - .3, H - .1, H + .02, r, 0, false);
  if (rim) for (const [p, q, s, t] of [[a, b, d - .25, d], [a, b, c, c + .25], [a, a + .25, c, d], [b - .25, b, c, d]]) K.box(p, q, s, t, H, H + rim, col, k);
}
const walls = ([a, b, c, d]) => [[a, d, b, d], [b, d, b, c], [b, c, a, c], [a, c, a, d]];

// ---------- hotel: u podél průčelí k jihovýchodu, d k jihozápadu, kolmo je příjezd s kruhovým objezdem
const HO = {A: [-148.3, 780.2], u: [.6111, -.79155], box: [18, 34, -36, -20], at: [2, 20], solid: []}, TW = [9.6, 33.3, -35.1, -11.8];
function hotel(K, z) {
  const F = site(K, HO, z), H = 60.6, y0 = 8.9, fl = (H - y0 - .9) / 17;
  // podnož, nižší křídlo se zubatou hranou a schodišťový přístavek
  block(K, F, [0, 44.6, -43.7, 0], 8.9, LIGHT, {rim: .9}); block(K, F, [44.6, 51.2, -12.5, 0], 8, LIGHT); block(K, F, [44.6, 57.4, -75.7, 0], 4, LIGHT, {rim: .25}); block(K, F, [25, 44.6, -57.8, -43.7], 4.1, LIGHT, {rim: 0}); block(K, F, [25, 57.4, -50.2, -43.7], 6.6, GREY, {rim: .2, k: M.SHEET});
  for (const [a, b, c, d] of [[27.1, 44.6, -63.8, -57.8], [33.2, 44.6, -69.8, -63.8], [39, 44.6, -75.7, -69.8], [21.2, 25, -57.8, -50.2]]) block(K, F, [a, b, c, d], 4.1, LIGHT, {rim: 0});
  block(K, F, [24.3, 32.2, 0, 14.4], 13.9, LIGHT);
  let L = F(0, -43.7, 0, 0); strip(K, .8, L - .8, 5.2, 1.9, 14, 3); strip(K, .8, 12.4, .5, 2.9, 5, 40, {s: clr}); strip(K, 20.6, L - .8, .5, 2.9, 9, 60, {s: clr}); K.box(-.05, L + .05, 0, .12, 4, 4.35, WHITE, M.SHEET);
  L = F(0, 0, 24.3, 0); for (const y of [.9, 5.2]) strip(K, .8, L - .5, y, 1.9, 8, 90 + y | 0); L = F(57.4, 0, 57.4, -75.7); strip(K, 1, L - 1, 1, 1.8, 24, 120); L = F(27, -50.2, 25, -50.2);
  for (const [a, b, c, d] of [[21.2, -57.8, 21.2, -50.2], [27.1, -63.8, 27.1, -57.8], [33.2, -69.8, 33.2, -63.8], [39, -75.7, 39, -69.8]]) { L = F(a, b, c, d); strip(K, .5, L - .5, .8, 2.2, 2, a | 0); }
  L = F(25, -43.8, 0, -43.7); strip(K, 1, L - 1, 5.2, 1.9, 8, 160); strip(K, 1, L - 1, .9, 1.9, 8, 170); L = F(32.2, 14.4, 24.3, 14.4);
  // vstup: stříška na sloupech, zasklené zádveří a tabule se jménem
  F(0, 0, 1, 0); K.box(-6.6, 0, -31, -23.4, 3.35, 3.95, WHITE, M.SHEET); for (const d of [-30.4, -24]) K.lathe(-6, d, 0, [[.16, 0], [.16, 3.4]], 8, GREY, M.SHEET); L = F(0, -31.3, 0, -23.1); strip(K, 0, L, .1, 3.1, 4, 200, {t: () => 6, m: 0}); F(-6.62, -31, -6.62, -23.4); text(K, 3.8, 3.42, .42, 'HOTEL', .02, DARK, M.SHEET);
  // věž: sedmnáct pater pásových oken mezi světlými parapety, světlá nároží
  F(0, 0, 1, 0); K.box(TW[0], TW[1], TW[2], TW[3], y0 - .1, H, LIGHT, 0, false); K.box(TW[0] + .4, TW[1] - .4, TW[2] + .4, TW[3] - .4, H - .1, H + .03, ROOF, 0, false);
  walls(TW).forEach(([a, b, c, d], s) => { const l = F(a, b, c, d); for (let i = 0; i < 17; i++) { const y = y0 + .95 + i * fl; strip(K, .75, l - .75, y, 1.62, 8, s * 200 + i * 9, {m: 1, g: .3}); K.box(.75, l - .75, 0, .14, y - .12, y - .02, WHITE, M.SHEET, false); } K.box(-.12, l + .12, -.3, .12, H - .1, H + .75, WHITE, M.SHEET); });
  for (const [a, b, c, d] of [walls(TW)[3], walls(TW)[1]]) { const l = F(a, b, c, d); text(K, l / 2, H + 1.05, 2, 'CLARION', .02, WHITE, M.SHEET); K.box(l / 2 - 7, l / 2 + 7, -.06, 0, H + .9, H + 1, DARK, M.SHEET); }
  // technika na střeše
  F(0, 0, 1, 0); K.box(17, 25, -27, -19, H, H + 1.6, GREY, M.SHEET); for (const [u, d, w, h] of [[13, -15, 3, .9], [12.5, -31, 2.4, 1.1], [29, -16, 3, .9], [29, -31, 2, 1.2], [20, -31.5, 4, .7]]) K.box(u - w / 2, u + w / 2, d - 1, d + 1, H, H + h, GREY, M.SHEET); K.limb(K.w(21, -23, H + 1.6), K.w(21, -23, H + 7), .09, .04, GREY, M.SHEET, 5);
  for (let i = 0; i < 6; i++) K.box(3, 6.4, -39 + i * 6, -37 + i * 6, 8.9, 10.1, GREY, M.SHEET);
  // bílé plachty letní zahrádky
  for (const [u, d, r] of [[25.6, 22.6, 6.2], [33.9, 19.4, 5.6], [38.8, 10.4, 6]]) { const n = 6, P = Array.from({length: n * 2}, (_, i) => { const a = i / n * Math.PI, q = i % 2 ? r * .68 : r, h = i % 2 ? 3.7 : 3; return [u + Math.cos(a) * q, d + Math.sin(a) * q, h]; });
    P.forEach((p, i) => { const q = P[(i + 1) % P.length], e = .34, a = [u + (p[0] - u) * e, d + (p[1] - d) * e, 4.3], b = [u + (q[0] - u) * e, d + (q[1] - d) * e, 4.3]; const t = [u, d, 6.1], dn = K.n(0, 0, -1), g = o => K.w(o[0], o[1], o[2] - .02); slope(K, [p, q, b, a], SAIL, M.SHEET); slope(K, [a, b, t], SAIL, M.SHEET); K.quad(g(p), g(q), g(b), g(a), dn, SAIL, M.SHEET); K.tri(g(a), g(b), g(t), dn, SAIL, M.SHEET); });
    K.lathe(u, d, 0, [[.09, 0], [.07, 6.2]], 6, WHITE, M.SHEET); for (let i = 0; i < P.length; i += 2) K.limb(K.w(P[i][0], P[i][1], 0), K.w(...P[i]), .05, .05, WHITE, M.SHEET, 5); }
}

// ---------- IGY: u od severní hrany IGY2 k jihu, d k západu na Pražskou
const IG = {A: [-165.7, 982.6], u: [0, -1], box: [-12, -5, -86, -27], at: [2, 40], solid: [], flat: [[-101.26, 1043.91, 9.8], [-101.47, 1043.97, .5]], gone: [[-136.45, 991.63], [-81.9, 990.17]]}, DK = 15.2;
function igy(K, z) {
  const F = site(K, IG, z), P = (x, y) => [982.6 - y, -x - 165.7]; F(0, 0, 1, 0);
  // dva mosty mezi domy nad Pekárenskou: pod nimi vede ulice
  for (const [a, b] of [[-152.6, -120.9], [-96.9, -69.2]]) { K.box(-18.6, .1, -b - 165.7, -a - 165.7, 5.3, 11.7, CONC, 0); for (const [u, d, e, f] of [[-18.2, -a - 165.7, 0, -a - 165.7], [0, -b - 165.7, -18.2, -b - 165.7]]) { const l = F(u, d, e, f); strip(K, .6, l - .6, 6.7, 3.4, 6, a | 0, {s: clr, m: 0, g: .1}); K.box(0, l, 0, .1, 11.35, 11.8, DARK, M.SHEET); } F(0, 0, 1, 0);
    for (let x = a + 4; x < b - 2; x += 7) for (const u of [-13, -5]) K.box(u - .7, u + .7, -x - 165.9, -x - 165.5, 5.24, 5.3, WHITE, M.LAMP); }
  // zasklený klín nad pasáží, přístřešek a strojovny na parkovací střeše
  const w = [P(-157, 961), P(-97, 961), P(-97, 950.5), P(-157, 957.8)], hi = 20.6, lo = 19.3, sk = q => slope(K, q, GLASS, M.SHEET), v = (p, h) => [...p, h]; sk([v(w[0], hi), v(w[1], hi), v(w[2], lo), v(w[3], lo)]);
  for (const [i, j] of [[1, 0], [2, 1], [3, 2], [0, 3]]) { const h = k => k < 2 ? hi : lo, l = F(...w[i], ...w[j]); K.prism([[0, DK - .1], [l, DK - .1], [l, h(j)], [0, h(i)]], [], -.05, 0, GREY, M.SHEET, null, true); } F(0, 0, 1, 0);
  for (let i = 0; i <= 15; i++) { const t = i / 15, a = w[0].map((c, k) => c + (w[1][k] - c) * t), b = w[3].map((c, k) => c + (w[2][k] - c) * t); K.limb(K.w(...a, hi + .05), K.w(...b, lo + .05), .07, .07, WHITE, M.SHEET, 4); }
  const bx = (x0, x1, y0, y1, a, b, c, k = 0) => K.box(982.6 - y1, 982.6 - y0, -x1 - 165.7, -x0 - 165.7, a, b, c, k);
  bx(-157.5, -146, 974, 979, 19.6, 19.8, SAIL, M.SHEET); bx(-157.5, -153, 963.5, 974, 19.6, 19.8, SAIL, M.SHEET); for (const [x, y] of [[-157, 978.5], [-151, 978.5], [-146.4, 978.5], [-157, 970], [-157, 964]]) bx(x - .07, x + .07, y - .07, y + .07, DK, 19.6, GREY, M.SHEET);
  bx(-123, -111, 974, 979.4, DK - .1, 20, GREY, M.SHEET); bx(-82.4, -69, 947, 979, DK - .1, 19, CONC); bx(-92, -82.4, 945.5, 960, DK - .1, 18.3, CONC); bx(-81.4, -70, 948, 978, 19, 19.02, ROOF); for (const y of [952, 958, 964, 970]) bx(-79, -73, y, y + 3.4, 19, 20.4, GREY, M.SHEET);
  // stání na střeše
  for (const [y0, y1, a, b] of [[973.5, 978.5, -144, -125], [973.5, 978.5, -109, -84], [964, 968.8, -150, -101], [937, 941.8, -151, -99], [929, 933.8, -151, -96]]) for (let x = a; x <= b; x += 2.5) bx(x, x + .12, y0, y1, DK + .02, DK + .05, WHITE);
  // předsazené panely do Pražské, pod nimi výlohy a vstup
  { const l = F(1, 0, 54.5, 0); K.box(0, l, 0, 1.5, 4.1, 11.9, CONC, 0); for (let u = 3; u < l; u += 3) K.box(u - .025, u + .025, 1.5, 1.515, 4.1, 11.9, DARK, 0, false); K.box(0, l, 0, .3, 11.8, 15.7, GREY, M.SHEET); K.box(0, l, 0, 1.54, 3.95, 4.12, DARK, M.SHEET); K.box(.4, l - .4, .02, .06, .1, 3.9, DARK, M.SHEET, false); const n = 13, q = (l - 1) / n; for (let i = 0; i < n; i++) K.glass(.5 + (i + .5) * q, .3, q - .25, 3.4, .1, i == 6 ? 6 : 1, rnd(i + 5), 1);
    // nápis IGY
    const s = 2.3, b = 7.4, e = .36, ln = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), a = -(y1 - y0) / L * e / 2, c = (x1 - x0) / L * e / 2; K.prism([[x0 + a, y0 + c], [x1 + a, y1 + c], [x1 - a, y1 - c], [x0 - a, y0 - c]], [], 1.5, 1.68, DARK, M.SHEET); }, o = l / 2 - 4;
    for (const [x0, y0, x1, y1] of [[0, 0, 0, 1], [.35, 0, .35, 1], [.28, 0, 1.05, 0], [.28, 1, 1.05, 1], [1, 0, 1, .5], [.65, .5, 1.07, .5], [1.75, 0, 1.75, .5], [1.75, .47, 1.4, 1], [1.75, .47, 2.1, 1]]) ln(o + x0 * s, b + y0 * s, o + x1 * s, b + y1 * s); }
}
// nájezd na parkovací střechu, v mapě zakreslený jako dům
const RA = {A: IG.A, u: IG.u, box: [70, 75, -80, -77], at: [70, 100], solid: [[65.6, 109.6, -82.2, -74.4]], gone: [[-87.04, 909.91]]};
function ramp(K, z) {
  const F = site(K, RA, z), a = 109.6, b = 65.6, d0 = -82, d1 = -74.5; F(0, 0, 1, 0);
  slope(K, [[a, d1, .15], [a, d0, .15], [b, d0, 8.2], [b, d1, 8.2]], hex(0x6c6b67), 0);
  for (const [p, q] of [[d1 - .28, d1], [d0, d0 + .28]]) { K.prism([[b, -1], [a, -1], [a, 1.2], [b, 9.25]], [], p, q, CONC, 0, null, true); K.quad(K.w(a, p, 1.2), K.w(a, q, 1.2), K.w(b, q, 9.25), K.w(b, p, 9.25), K.n(.18, 0, .98), WHITE, M.SHEET); K.quad(K.w(a, p, -1), K.w(a, q, -1), K.w(a, q, 1.2), K.w(a, p, 1.2), K.n(1, 0, 0), CONC); }
  // vjezd do domu
  K.box(36.4, b, -83.6, d1, 12, DK, CONC); K.box(36.4, b - 5, -83.6, d1, -1, 12, CONC, 0, false); for (const d of [d0, d1 - .4]) K.box(b - 5, b, d, d + .4, -1, 12, CONC, 0, false); F(b - 4.9, d1, b - 4.9, d0); K.box(.4, 7.1, 0, .03, 8, 12, DARK, 0, false); K.box(1.2, 6.3, 5, 5.06, 12.3, 12.9, hex(0xd0a020), M.SHEET); F(0, 0, 1, 0);
}

// ---------- kancelářská kostka s válcem a prosklenou halou
const CU = {A: [-76.8, 941.8], u: [0, -1], box: [-16, 53, -29, -13], at: [2, 50], solid: []};
function cube(K, z) {
  const F = site(K, CU, z), B = [0, 43.8, -43.7, 0], H = 29.2, fl = (H - 1.2) / 8; block(K, F, B, H, DARK, {rim: .5, k: M.SHEET, r: hex(0x4a4b4c)});
  walls(B).forEach(([a, b, c, d], s) => { const l = F(a, b, c, d), n = 14, w = (l - 1) / n; for (let i = 0; i < 8; i++) { const y = .55 + i * fl; for (let j = 0; j < n; j++) K.glass(.5 + (j + .5) * w, y, w - .14, fl - .75, .05, 5, clr(s * 71 + i * 24 + j), 1); K.box(0, l, 0, .22, y + fl - .72, y + fl - .5, GREY, M.SHEET); } for (let j = 0; j <= n; j += 2) K.box(.5 + j * w - .05, .5 + j * w + .05, .02, .3, .3, H, GREY, M.SHEET, false); });
  // strojovna uprostřed a řady panelů
  F(0, 0, 1, 0); K.box(11.8, 27, -36.5, -16, H, H + 3.4, GREY, M.SHEET); for (let r = 0; r < 9; r++) if (r < 2 || r > 5) for (let i = 0; i < 2; i++) K.quad(...[[r * 4.6 + 2, 0, .3], [r * 4.6 + 4.6, 0, .75], [r * 4.6 + 4.6, 1, .75], [r * 4.6 + 2, 1, .3]].map(([u, e, h]) => K.w(u, -2 - i * 20.4 - e * 18.6, H + h)), K.n(-.17, 0, .98), hex(0x2c3a4c), M.SHEET);
  // válec na severu s modrou obrubou
  const c = [-13.2, -27.1], R = 8.9; K.lathe(...c, -1, [[R, 0], [R, 31.3]], 24, DARK, M.SHEET); K.lathe(...c, 30.1, [[R + .1, 0], [0, .05]], 24, DARK, M.SHEET); K.lathe(...c, 29.7, [[R, 0], [R + .5, 0], [R + .5, 1], [R - .3, 1], [R - .3, .4]], 24, BLUE, M.SHEET);
  const ring = (p, r, n, f) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, q = t => [p[0] + Math.cos(t) * r, p[1] + Math.sin(t) * r]; f(F(...q(b), ...q(a)), i); } F(0, 0, 1, 0); };
  ring(c, R + .08, 24, (l, i) => { for (let k = 0; k < 8; k++) K.glass(l / 2, .5 + k * 3.65, l - .12, 2.8, .05, 5, clr(i * 5 + k * 3), 0); });
  // hala na jihu: bílá skořepina na skle
  const h = [50.6, -15.2]; K.lathe(...h, -1, [[7, 0], [7, 12.4]], 18, DARK, M.SHEET); ring(h, 7.1, 18, (l, i) => { for (let k = 0; k < 3; k++) K.glass(l / 2, .3 + k * 3.8, l - .1, 3.6, .04, 5, clr(i * 3 + k), 0); }); K.lathe(...h, 11.4, [[7.2, -.35], [7.8, 0], [7.4, .5], [5, 1.1], [0, 1.5]], 24, WHITE, M.SHEET); K.box(42.5, 47, -20.5, -10, 0, 11.2, DARK, M.SHEET);
}

// ---------- evangelický kostel v řadě domů: věžička na hřebeni podle DMP, portál je odhad
const EV = {A: [44.3, 773], u: [-.121, -.9927], box: [0, 0, 0, 0], at: [4, 16], solid: []};
function church(K, z) {
  const F = site(K, EV, z), u = 10.9, d = -1.3, st = hex(0xb9b3a4), sl = hex(0x4b4a49); F(0, 0, 1, 0);
  K.box(u - .95, u + .95, d - .95, d + .95, 10.6, 17.2, st); for (const [a, b, c, e] of [[u - 1, d + .95, u + 1, d + .95], [u - .95, d - 1, u - .95, d + 1], [u + .95, d + 1, u + .95, d - 1]]) { const l = F(a, b, c, e); K.box(l / 2 - .38, l / 2 + .38, 0, .03, 14.9, 16.5, sl, M.WOOD, false); for (let i = 0; i < 6; i++) K.box(l / 2 - .38, l / 2 + .38, .02, .08, 15 + i * .25, 15.08 + i * .25, st, M.WOOD); K.box(-.1, l + .1, -.1, .16, 17, 17.25, st); }
  F(0, 0, 1, 0); K.lathe(u, d, 17.2, [[1.6, 0], [.85, .9], [.1, 3.5], [0, 3.55]], 4, sl, M.SHEET, Math.PI / 4, true); K.box(u - .04, u + .04, d - .04, d + .04, 20.6, 21.8, sl, M.SHEET); K.box(u - .04, u + .04, d - .32, d + .32, 21.3, 21.38, sl, M.SHEET);
  const p = 10.3; K.box(p - 1.3, p + 1.3, 0, .14, 0, 3, st, M.STONE); K.box(p - .85, p + .85, .1, .16, .12, 2.6, hex(0x4a3223), M.WOOD); K.box(p - .02, p + .02, .16, .19, .12, 2.6, sl, M.WOOD); K.box(p - 1.5, p + 1.5, 0, .34, 2.95, 3.12, st, M.STONE); K.box(p - 1.4, p + 1.4, 0, .6, -.4, .12, st, M.STONE);
}

// ---------- škola J. Š. Baara na rohu Jírovcovy: pět vysokých podlaží a taškové střechy podle DMP, členění a barva jsou odhad
const SK = {A: [222, 472], u: [1, 0], box: [-6, 6, -8, 8], at: [21, 24], solid: []}, SP = [[193.3, 468.5], [205.3, 468.4], [205.8, 477.2], [227.8, 476.6], [226.6, 461], [221.2, 461], [220.5, 446.8], [240, 447.2], [244.3, 488.2], [242.8, 489.6], [205.1, 488.3], [193.9, 488.1]];
function school(K, z) {
  const H = 24.3, c = hex(0xa89a78), t = hex(0xbab29c), so = hex(0x827d73), tl = hex(0x8a4a35), wh = [1, 2, 9, 12, 15, 18, 25, 27, 28, 33].map(v => (v + .3) / 255), F = (a, b) => K.frame(...a, ...b, z);
  SP.forEach((a, i) => { const b = SP[(i + 1) % SP.length], l = F(a, b), st = i > 6 && i < 11, n = l > 4 ? Math.floor((l - 1.6) / 2.7) : 0, w = (l - 1.6) / Math.max(1, n), ws = [], ent = i == 7 ? n >> 1 : -1;
    for (let f = 0; f < 5; f++) for (let j = 0; j < n; j++) if (f || j != ent) ws.push({u: .8 + (j + .5) * w, y: 2 + f * 4.4, w: 1.5, h: 2.55 - (f == 4 ? .3 : 0)});
    K.prism([[0, -1.5], [l, -1.5], [l, H], [0, H]], st ? ws.map(q => rect(q.u, q.y, q.w, q.h)) : [], -.3, 0, c, 0, t); ws.forEach((q, k) => K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, st ? -.2 : .03, 0, wh[(k * 7 + i) % 10], 2));
    K.box(-.03, l + .03, 0, .12, -1.5, 1.1, so, M.STONE); K.box(-.4, l + .4, -.2, .5, H - .35, H, t); K.box(-.2, l + .2, 0, .25, H - .75, H - .35, t);
    if (st) { K.box(-.05, l + .05, 0, .14, 5.6, 5.9, t); for (const q of ws) K.box(q.u - .9, q.u + .9, 0, .13, q.y - .14, q.y, t); for (const u of n ? [0, l - .8] : []) K.box(u, u + .8, 0, .09, 5.9, H - .75, t); }
    if (ent >= 0) { const u = .8 + (ent + .5) * w; K.box(u - 1.6, u + 1.6, 0, .35, 0, 4.4, so, M.STONE); K.box(u - 1, u + 1, .3, .38, .2, 3.4, hex(0x4a2f20), M.WOOD); K.box(u - .02, u + .02, .38, .41, .2, 2.6, so, M.WOOD); K.glass(u, 2.65, 1.7, .65, .4, 0, wh[3], 2); K.box(u - 1.9, u + 1.9, 0, .7, 4.35, 4.6, t); K.box(u - 1.5, u + 1.5, 0, 1, -.5, .16, so, M.STONE); } });
  // střechy křídel a nízká tělocvična ve dvoře
  for (const [a, b, d, h] of [[[244.4, 489], [193.9, 488.2], 12.2, 27], [[240, 447.2], [244.3, 488.3], 16.6, 27.1], [[193.3, 468.5], [205.3, 468.4], 19.8, 28], [[220.5, 446.8], [240, 447.2], 14.4, 27.6]]) { const l = F(a, b); hip(K, [-.5, l + .5, -d, .5], H - .02, h, tl, M.TILE); }
  F([205.8, 462], [227, 461]); K.box(0, 21.8, -15.6, 0, -1.5, 7.6, c, 0, false); for (let i = 0; i < 5; i++) K.glass(2.6 + i * 4.1, 3, 2.8, 2.6, .04, 0, wh[i], 3);
}
export default [[HO, hotel], [IG, igy], [RA, ramp], [CU, cube], [EV, church], [SK, school]];
