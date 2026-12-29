// Mariánská kasárna: třípodlažní empírový blok z roku 1844 na rohu Mariánského náměstí. Východní průčelí s tympanonem je podle fotografií po opravě,
// jižní křídlo podle fotografie před opravou (barvy a počet os odhad), dvůr s parkovištěm podle leteckého snímku a výškopisu.
import {M, hex, mix, rect, bands, slope, site, text} from '../kit.js';

// u běží podél jižního křídla od západu k východu, východní průčelí má u = W a d od 0 do -N
const S = {A: [-185.4, 384.4], u: [.95597, .29346], box: [35, 55, -26, -10], at: [80, 87], solid: []}, W = 89.96, N = 44.5;
const CR = hex(0xc9c4b0), TA = hex(0xb8a582), TD = hex(0xa2906e), SO = hex(0x9a8f78), TI = hex(0x925c46), DK = hex(0x26241f), SH = hex(0x6b6a66), GR = hex(0xa3a29c), YE = hex(0xe0b81c);
const H = 13.45, R = 19.75, G = .681, at = d => R - G * (d + 8.4);   // výška římsy a hřebene, sklon, výška střechy nad lícem zdi
const seed = u => Math.abs(u * .377 + .13) % 1;
// kus zdi od u0 do u1 s okny {u, y, w, h, t, m, kd}, líc v hloubce d
const seg = (K, u0, u1, h0, h1, q, c, k = 0, d = 0, rev = c) => { K.prism([[u0, h0], [u1, h0], [u1, h1], [u0, h1]], q.map(a => rect(a.u, a.y, a.w, a.h)), d - .3, d, c, k, rev); for (const a of q) K.glass(a.u, a.y - .03, a.w + .06, a.h + .06, d - .2, a.t ?? 5, seed(a.u + a.y), a.m ?? 2, a.kd ?? 0); };
// štuková šambrána, v prvním patře i s římsou nad oknem
const cas = (K, a, d, top, rich) => { const f = .17; const o = rect(a.u, a.y - f, a.w + 2 * f, a.h + 2 * f), i = rect(a.u, a.y, a.w, a.h), e = d + .07; for (let j = 0; j < 4; j++) { const k = (j + 1) % 4; K.quad(K.w(o[j][0], e, o[j][1]), K.w(o[k][0], e, o[k][1]), K.w(i[k][0], e, i[k][1]), K.w(i[j][0], e, i[j][1]), K.n(0, 1, 0), TA); K.quad(K.w(o[j][0], d, o[j][1]), K.w(o[k][0], d, o[k][1]), K.w(o[k][0], e, o[k][1]), K.w(o[j][0], e, o[j][1]), K.n([0, 1, 0, -1][j], 0, [-1, 0, 1, 0][j]), TA); }
  if (top) { if (rich) K.box(a.u - .82, a.u + .82, d, d + .12, a.y + a.h + f, a.y + a.h + .42, TA, 0, false); K.box(a.u - 1.02, a.u + 1.02, d, d + .26, a.y + a.h + .42, a.y + a.h + .54, TD); } else if (rich) K.box(a.u - .85, a.u + .85, d, d + .17, a.y - f - .08, a.y - f + .02, TD, 0, false); };
const one = u => ({u, y: 5.75, w: 1.2, h: 2.1}), two = u => ({u, y: 10, w: 1.2, h: 2.05});
// vikýř se štítem; o = vzdálenost líce zdi od hřebene
const dorm = (K, u, o = 8.4) => {
  const h = d => R - G * (d + o), D = y => (y - R) / G + o, y = 16.6, a = 1.02, t = 17.5, f = -.95; K.prism([[u - a, h(f) - .1], [u + a, h(f) - .1], [u + a, y], [u, t], [u - a, y]], [rect(u, 14.95, 1.3, 1.55)], f - .2, f, CR, 0, TA); K.glass(u, 14.92, 1.36, 1.61, f - .14, 5, seed(u), 2);
  for (const e of [-1, 1]) { K.tri(K.w(u + e * a, f, h(f) - .1), K.w(u + e * a, f, y), K.w(u + e * a, -D(y), y), K.n(e, 0, 0), CR, 0); slope(K, [[u + e * 1.3, f + .25, y - .16], [u, f + .25, t + .1], [u, -D(t + .1), t + .1], [u + e * 1.3, -D(y - .16), y - .16]], TI, M.TILE); if (o > 8.3) K.prism([[u, t + .08], [u + e * 1.3, y - .18], [u + e * 1.3, y - .38], [u, t - .14]], [], f, f + .24, TA); }
};
const eave = (K, a, b, q = [[12.95, 13.12, .12], [13.12, 13.32, .32], [13.32, H + .06, .62]]) => bands(K, a, b, q, TA);
const pipe = (K, u, d) => K.box(u - .06, u + .06, d, d + .16, .3, 12.9, SH, M.SHEET, false);
// nápis BILLA (písmeno B chybí ve společném písmu)
const sign = (K, u, h, s, d) => { K.box(u, u + .13, d, d + .1, h, h + s, YE); for (const y of [0, .435, .87]) K.box(u + .13, u + .42, d, d + .1, h + y * s, h + (y + .13) * s, YE); for (const y of [.13, .565]) K.box(u + .36, u + .5, d, d + .1, h + y * s, h + (y + .305) * s, YE); K.box(u + .66, u + .79, d, d + .1, h, h + s, YE); for (const x of [.95, 1.45]) { K.box(u + x, u + x + .13, d, d + .1, h, h + s, YE); K.box(u + x + .13, u + x + .4, d, d + .1, h, h + .13 * s, YE); } K.prism([[0, 0], [.14, 0], [.32, .8], [.5, 0], [.64, 0], [.4, 1], [.24, 1]].map(([x, y]) => [u + 1.92 + x, h + y * s]), [], d, d + .1, YE); K.box(u + 2.1, u + 2.38, d, d + .1, h + .24 * s, h + .37 * s, YE); };

function east(K, F) {
  F(W, 0, W, -N); const c = N / 2, a = [-19.1, -15.2, -11.4, -7.6, -3.85, 0, 3.85, 7.6, 11.4, 15.2, 19.1].map(e => c + e), r0 = c - 6.65, r1 = c + 6.65, g = .16, P = [[0, 2, 0], [2, r0, 0], [r0, r1, g], [r1, N - 2, 0], [N - 2, N, 0]], inn = (q, p) => q.filter(o => o.u > p[0] && o.u < p[1]);
  const low = a.map((u, i) => i == 5 ? {u, y: .1, w: 2.75, h: 3.3, t: 5, m: 3} : {u, y: i % 10 ? .55 : .12, w: 1.65, h: i % 10 ? 2.65 : 3.08, t: i % 10 ? 1 : 2, m: 1, kd: i % 10 ? 1 : 0}), up = [...a.map(one), ...a.map(two)];
  P.forEach((p, i) => { const t = i % 2 == 0; seg(K, p[0], p[1], -1.5, 4.3, inn(low, p), t ? TA : CR, t ? M.BOSS : 0, p[2], TD); seg(K, p[0], p[1], 4.3, H, inn(up, p), i % 4 ? CR : TA, 0, p[2]); });
  for (const [u0, u1, d] of [[0, r0, 0], [r0, r1, g], [r1, N, 0]]) { bands(K, u0 + (d ? 0 : .01), u1, [[4.3, 4.45, d + .08], [4.45, 4.68, d + .24]], TA); K.box(u0, u1, d, d + .05, 12.45, 12.95, TA, 0, false); }
  { let u = 0; for (const q of [...low.filter((q, i) => i % 10 == 0 || i == 5), {u: N + 1, w: 2}]) { const e = q.u - q.w / 2; for (const [x, y, d] of [[0, r0, 0], [r0, r1, g], [r1, N, 0]]) { const i = Math.max(u, x), j = Math.min(e, y); if (j > i + .01) K.box(i, j, d, d + .07, -1.5, .42, SO, M.STONE); } u = q.u + q.w / 2; } }
  up.forEach((q, i) => cas(K, q, Math.abs(q.u - c) < 6 ? g : 0, i < 11, true));
  // tmavé štíty nad výlohami, dveře průchodu a nápisy
  low.forEach((q, i) => { const d = i > 3 && i < 7 ? g : 0; if (i != 5) { K.box(q.u - .88, q.u + .88, d, d + .14, 3.22, 3.92, DK); K.box(q.u - .55, q.u + .55, d + .14, d + .16, 3.5, 3.6, hex(0xb9b6ac), 0, false); } });
  sign(K, c - 1.28, 3.55, .7, .42);
  for (const e of [-6.05, -1.92, 1.92, 6.05]) { K.box(c + e - .58, c + e + .58, g, g + .1, 4.68, 12.45, TA, 0, false); K.box(c + e - .64, c + e + .64, g, g + .15, 4.68, 5, TD, 0, false); }
  for (const [i, s] of ['H', 'O', 'T', 'E', 'L'].entries()) text(K, c + (i - 2) * 1.93, 8.85, .52, s, g + .1, DK, 0);
  eave(K, 0, N); K.box(r0 - .15, r1 + .15, -.2, .72, 13.1, H + .06, TA);
  // tympanon: štít, šikmé římsy a jeho stříška
  const T = 16.3; K.prism([[r0, H], [r1, H], [c, T]], [], -.2, g + .05, TA); for (const e of [-1, 1]) { K.prism([[c, T + .05], [c + e * 7.35, H + .02], [c + e * 6.6, H + .02], [c, T - .36]], [], .1, .72, TD); slope(K, [[c + e * 7.45, .8, 13.52], [c, .8, T + .1], [c, -(T + .1 - at(0)) / G - .1, T + .1]], TI, M.TILE); }
  text(K, c, 14.45, .42, 'MARIÁNSKÁ', g + .05, DK, 0); text(K, c, 14.02, .2, 'KASÁRNA', g + .05, DK, 0);
  for (const e of [-13.3, -9.1, 9.1, 13.3]) dorm(K, c + e); for (const u of [r0 - .12, r1 + .12]) pipe(K, u, 0);
  for (const e of [-16.3, -6.9, 5.4, 6.9, 16.3]) slope(K, [[c + e - .4, -2.7, at(-2.7) + .06], [c + e + .4, -2.7, at(-2.7) + .06], [c + e + .4, -3.7, at(-3.7) + .06], [c + e - .4, -3.7, at(-3.7) + .06]], DK, M.SHEET);
}
function south(K, F) {
  F(0, 0, W, 0); const E = 13.6, m = (W - 2 * E) / 18, a = [0, 1, 2, 3].map(i => 1.75 + i * 3.37), b = [...a, ...Array.from({length: 18}, (_, i) => E + (i + .5) * m), ...a.map(u => W - u).reverse()];
  for (const [u0, u1, d] of [[0, E, .1], [E, W - E, 0], [W - E, W, .1]]) { const x = b.filter(u => u > u0 && u < u1), q = [...x.map(one), ...x.map(two)]; seg(K, u0, u1, -1.5, 4.3, x.map(u => ({u, y: 1.15, w: 1.1, h: 2.1})), TA, M.BOSS, d, TD); seg(K, u0, u1, 4.3, H, q, CR, 0, d); q.forEach((o, i) => cas(K, o, d, i < x.length)); K.box(u0, u1, d, d + .07, -1.5, .5, SO, M.STONE); K.box(u0, u1, d, d + .05, 12.45, 12.95, TA, 0, false); bands(K, u0 + (d ? 0 : .01), u1, [[4.3, 4.45, d + .08], [4.45, 4.68, d + .24]], TA); }
  eave(K, 0, W); for (const u of [E + .15, W / 2, W - E - .15]) pipe(K, u, 0); for (let i = -4; i < 5; i++) dorm(K, W / 2 + i * 9.2);
}
function rest(K, F) {
  // západní konec s nízkým křídlem do dvora
  F(0, -24.6, 0, 0); { const a = [2.4, 5.9, 9.4, 13.2, 16.9, 20.6], q = [...a.map(one), ...a.map(two)]; seg(K, 0, 24.6, -1.5, 4.3, a.map(u => ({u, y: 1.15, w: 1.1, h: 2.1})), TA, M.BOSS, 0, TD); seg(K, 0, 24.6, 4.3, H, q, CR); q.forEach((o, i) => cas(K, o, 0, i < 6)); bands(K, 0, 24.6, [[4.3, 4.45, .08], [4.45, 4.68, .24]], TA); eave(K, 0, 24.6); K.box(0, 24.6, 0, .07, -1.5, .5, SO, M.STONE); dorm(K, 17.6); }
  F(7, -24.6, 0, -24.6); seg(K, 0, 7, -1.5, H, [], CR); F(7, -16.6, 7, -24.6); seg(K, 0, 8, 3, H, [2, 5.6].flatMap(u => [{...one(u), y: 6.4}, two(u)]), CR);
  { const x = [-.62, 7.5], z = 3.4, y = 15.7, e = 13.5; F(0, 0, W, 0); slope(K, [[x[0], -14, e], [x[0], -25.1, e], [z, -21.5, y], [z, -14, y]], TI, M.TILE); slope(K, [[x[1], -14, e], [x[1], -25.1, e], [z, -21.5, y], [z, -14, y]], TI, M.TILE); slope(K, [[x[0], -25.1, e], [x[1], -25.1, e], [z, -21.5, y]], TI, M.TILE); K.box(x[0], x[1], -25.1, -16.7, e - .12, e - .04, TD); }
  // dvorní zdi hlavních křídel a přístavek u severního štítu
  F(73.3, -16.6, 7, -16.6); { const a = Array.from({length: 15}, (_, i) => 3 + i * 4.3); seg(K, 0, 66.3, 3, 13.9, a.flatMap(u => [{...one(u), y: 6.4}, two(u)]), CR); K.box(0, 66.3, -.2, .5, 13.3, 13.5, TA); for (let i = 0; i < 7; i++) dorm(K, 73.3 - 64.6 + i * 9.2, 8.2); }
  F(73.3, -N, 73.3, -16.6); { const a = [8.2, 12.1, 16, 19.9, 23.8]; seg(K, 0, N - 16.6, 3, 13.9, a.flatMap(u => [{...one(u), y: 6.4}, two(u)]), CR); K.box(5.2, N - 16.6, -.2, .5, 13.3, 13.5, TA); for (const d of [35.2, 27.4, 20.1]) dorm(K, N - d, 8.2); }
  F(66, -39.3, 73.3, -39.3); seg(K, 0, 7.3, 3, 13.9, [2, 5.2].flatMap(u => [{...one(u), y: 6.4}, two(u)]), CR); slope(K, [[-.2, .5, 13.8], [7.3, .5, 13.8], [7.3, -5.7, 16.7], [-.2, -5.7, 16.7]], TI, M.TILE); F(66, -45, 66, -39.3); K.prism([[0, 3], [5.7, 3], [5.7, 14], [0, 16.6]], [], -.3, 0, CR); F(73.3, -45, 66, -45); seg(K, 0, 7.3, -1.5, 16.6, [], CR);
  F(W, -N, 73.3, -N); K.prism([[0, -1.5], [W - 73.3, -1.5], [W - 73.3, 14.1], [W - 81.56, R - .05], [0, 14]], [], -.3, 0, CR);
  // střechy: čtyři sklony se společným hřebenem, nároží a úžlabí
  F(0, 0, W, 0); const o = .72, e = at(o), r = 81.56, b = -17.52, w = W - 17.52, q = [[[-o, o, e], [W + o, o, e], [r, -8.4, R], [8.4, -8.4, R]], [[W + o, o, e], [W + o, -N, e], [r, -N, R], [r, -8.4, R]], [[r, -8.4, R], [r, -N, R], [w, -N, e], [w, b, e]], [[8.4, -8.4, R], [r, -8.4, R], [w, b, e], [-o, b, e]], [[-o, o, e], [8.4, -8.4, R], [-o, b, e]]]; for (const p of q) slope(K, p, TI, M.TILE);
  const rt = mix(TI, [0, 0, 0], .15); K.box(8.4, r, -8.52, -8.28, R - .05, R + .1, rt, M.TILE); K.box(r - .12, r + .12, -N, -8.4, R - .05, R + .1, rt, M.TILE); for (const [u, d, x] of [[W + o, o, r], [-o, o, 8.4]]) K.limb([u, d, e + .03], [x, -8.4, R + .03], .11, .11, rt, M.TILE, 5);
  // dvůr nad prodejnou, střešní parkoviště a nástavba
  K.box(7, 73.3, -45, -16.6, 5, 5.2, GR); K.box(2.6, 21, -45.6, -24.7, 11.7, 11.92, GR); K.box(21, 66, -45.6, -32, 11.7, 11.92, GR); K.box(20.5, 52, -41.6, -33, 11.9, 14.65, GR); K.box(42, 48.5, -33, -27.4, 5, 15.1, GR);
  const wl = (u0, d0, u1, d1, h0) => { const l = F(u0, d0, u1, d1); K.box(0, l, -.25, 0, h0, 12.85, GR); K.box(-.03, l + .03, -.3, .06, 12.85, 12.95, SH, M.SHEET); for (const h of [6.6, 10]) K.box(.8, l - .8, 0, .03, h, h + 1.1, DK, 0, false); };
  wl(2.6, -45.6, 2.6, -24.7, -1.5); wl(2.6, -24.7, 21, -24.7, 4); wl(21, -24.7, 21, -32, 4); wl(21, -32, 66, -32, 4); wl(66, -32, 66, -45.6, 4);
}
export default [[S, (K, z) => { const F = site(K, S, z - .1); east(K, F); south(K, F); rest(K, F); }]];
