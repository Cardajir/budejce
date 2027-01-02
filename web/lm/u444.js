// Tři rodinné domy, které v mapě chybí a na leteckém snímku stojí: dva v ulicích u Pod Drahou a jeden u Ke Špačkům.
// Půdorys, výšky a tvar střech jsou podle snímku a výškopisu; okna, dveře, vrata a barvy jsou odhad.
import {M, hex, face, frustum, site} from '../kit.js';

const wh = hex(0xc4c1b8), gr = hex(0x8d8f8e), sok = hex(0x6a6966), dk = hex(0x33373a), lid = hex(0x5c6063), zn = hex(0x8a8f92), ti = hex(0x4b4d50), pas = hex(0x77736b);
const ok = (u, y, w, h, t = 5) => ({u, y, w, h, t, m: w > 1.9 ? 3 : w > .9 ? 2 : 1});
// kvádr domu: rohy půdorysu v místních souřadnicích, čtyři seznamy oken (zepředu, zprava, zezadu, zleva); plochá střecha s atikou
function box(K, F, [a, b, c, d], H, W, col, flat = true) {
  const P = [[a, d], [b, d], [b, c], [a, c]];
  for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4], L = Math.hypot(q[0] - p[0], q[1] - p[1]); F(...p, ...q); face(K, L, H, W[i], {c: col, k: 0, h0: -2}); K.box(0, L, 0, .04, -2, .32, sok, 0, false); for (const o of W[i]) if (o.t != 2) K.box(o.u - o.w / 2 - .06, o.u + o.w / 2 + .06, 0, .13, o.y - .07, o.y - .02, zn, M.SHEET); if (flat) K.box(-.06, L + .06, -.3, .07, H, H + .07, lid, M.SHEET); }
  F(a, d, b, d); if (flat) K.box(.1, b - a - .1, c - d + .1, -.1, H - .35, H - .22, zn, M.SHEET);
}
const vrata = (K, u, w, h) => { K.box(u - w / 2, u + w / 2, 0, .06, .06, h, lid); for (let i = 1; i < 5; i++) K.box(u - w / 2, u + w / 2, .06, .066, h * i / 5 - .015, h * i / 5 + .015, dk, 0, false); for (const e of [-1, 1]) K.box(u + e * (w / 2 + .05) - .05, u + e * (w / 2 + .05) + .05, 0, .09, 0, h + .1, dk, 0, false); };
const svod = (K, u, H) => { K.limb([u, .1, .1], [u, .1, H - .1], .045, .045, zn, M.SHEET, 6); };

// chatky kolonie pod Říční, kterým výškopis přičetl korunu stromu (půdorys do 34 m2, výška přes 4,3 m): výška je odhad
const CH = [[1159.7, -2646.6, 2.66, 0, 4, 1], [1155.3, -2682.2, 2.42, 0, 4, 1], [1274.2, -2813.6, 2.54, 0, 4, 1], [1298.9, -2769.0, 2.78, 0, 4, 1], [1329.7, -2769.3, 2.54, 0, 4, 1], [1376.8, -2632.1, 2.66, 0, 4, 1], [1402.4, -2754.7, 2.42, 0, 4, 1], [1371.9, -2811.3, 2.54, 0, 4, 1], [1430.3, -2659.1, 2.42, 0, 4, 1], [1435.4, -2811.6, 2.78, 0, 4, 1], [1448.2, -2691.8, 2.78, 0, 4, 1], [1461.0, -2775.5, 2.30, 0, 4, 1], [1508.3, -2744.2, 2.66, 0, 4, 1], [1593.1, -2639.1, 2.42, 0, 4, 1], [1617.5, -2637.8, 2.54, 0, 4, 1], [1732.9, -2798.5, 2.78, 0, 4, 1], [1748.0, -2758.1, 2.42, 0, 4, 1], [1747.6, -2738.0, 2.54, 0, 4, 1], [1719.2, -2809.0, 2.30, 0, 4, 1], [1725.9, -2624.2, 2.66, 0, 4, 1], [1735.0, -2622.3, 2.30, 0, 4, 1], [1699.3, -2624.6, 2.42, 0, 4, 1], [1659.7, -2642.4, 2.66, 0, 4, 1], [1794.0, -2729.5, 2.30, 0, 4, 1]];

// ---------- patrový dům s přízemním křídlem, d míří k jihu do ulice
const DA = {A: [1628.5, -2864.5], u: [1, 0], box: [12, 16, 8, 12], at: [2, 7, 11], solid: [[0, 13, -13, 0], [13, 21, -13, 13]], flat: CH};
function krizovy(K, z) {
  const F = site(K, DA, z);
  box(K, F, [0, 13, -13, 0], 6.2, [[ok(2.6, .1, 2.6, 2.3), ok(7.2, .1, 2.6, 2.3), ok(2.6, 3.5, 1.8, 1.5), ok(7.2, 3.5, 1.8, 1.5), ok(11, 3.5, .8, 1.5)], [ok(3.5, 3.7, 1.6, 1.3), ok(9.5, 3.7, 1.6, 1.3)], [ok(3, .9, 1.4, 1.3), ok(8.5, .9, .8, .7), ok(3, 3.7, 1.4, 1.3), ok(9, 3.7, 1.4, 1.3)], [ok(3.2, .9, 1.5, 1.4), ok(9.4, .9, 1.5, 1.4), ok(3.2, 3.6, 1.5, 1.4), ok(9.4, 3.6, 1.5, 1.4)]], wh);
  F(0, 0, 13, 0); svod(K, 12.4, 6.2); K.box(3.4, 4, -6.6, -6, 5.9, 6.95, gr); K.box(3.32, 4.08, -6.68, -5.92, 6.95, 7.03, lid);
  box(K, F, [13, 21, -13, 13], 3.2, [[], [ok(5, 1.3, 1.6, 1), ok(12, 1.3, 1.6, 1), ok(20, 1.3, 1.6, 1)], [ok(4, 1.1, 1.5, 1.2)], [{...ok(19.5, .1, 2.2, 2.2)}, ok(23.2, .1, 2.2, 2.2)].map(q => ({...q, u: 26 - q.u}))], gr);
  F(13, 13, 21, 13); vrata(K, 3.1, 4.8, 2.3); K.box(6.3, 7.35, 0, .05, .06, 2.2, dk, M.WOOD); K.box(5.9, 7.7, 0, .9, 2.45, 2.55, lid, M.SHEET);
}
// ---------- dům se stanovou střechou a nižší přístavbou k zahradě; d míří k jihu do zahrady, ulice je na severu
const DC = {A: [1631.8, -2991.2], u: [1, 0], box: [0, .01, 0, .01], at: [2, 5.5, 9], solid: [[0, 11, -11.5, 4]]};
function stan(K, z) {
  const F = site(K, DC, z), E = 5.9;
  box(K, F, [0, 11, -11.5, 0], E, [[ok(3, 3.5, 1.5, 1.4), ok(8, 3.5, 1.5, 1.4)], [ok(3, .9, 1.5, 1.4), ok(8.3, .9, 1.5, 1.4), ok(5.7, 3.5, 1.5, 1.4)], [ok(2.3, .9, 1.5, 1.4), ok(2.3, 3.5, 1.5, 1.4), ok(5.5, 3.6, .9, 1.3), ok(8.7, 3.5, 1.5, 1.4)], [ok(3.2, .9, 1.5, 1.4), ok(8.4, 3.5, 1.5, 1.4)]], hex(0xb9b0a0), false);
  F(0, 0, 11, 0); frustum(K, [-.5, 11.5, -12, .5], E - .08, 5.99, 8.1, ti, M.TILE); K.box(-.5, 11.5, -12, .5, E - .2, E - .09, gr);
  for (const d of [.57, -12.07]) K.limb([-.5, d, E - .12], [11.5, d, E - .12], .07, .07, zn, M.SHEET, 5); for (const u of [-.57, 11.57]) K.limb([u, .5, E - .12], [u, -12, E - .12], .07, .07, zn, M.SHEET, 5);
  K.box(7.6, 8.15, -7.2, -6.65, 6.6, 8.6, gr); K.box(7.52, 8.23, -7.28, -6.57, 8.6, 8.68, lid);
  box(K, F, [.6, 10.6, 0, 4], 3.4, [[ok(2.6, .1, 2.6, 2.3), ok(7, .1, 2.6, 2.3)], [], [], [ok(2, .9, 1.2, 1.3)]], hex(0xb9b0a0));
  F(11, -11.5, 0, -11.5); K.box(7.3, 8.35, 0, .05, .1, 2.25, dk, M.WOOD); K.box(6.9, 8.75, 0, 1.1, -1, .1, pas, M.STONE); K.box(6.8, 8.85, 0, 1.2, 2.5, 2.6, lid, M.SHEET); svod(K, .4, E);
}
// ---------- přízemní dům s plochou střechou, vjezd je od jihozápadu
const DE = {A: [1231.3, -2390.3], u: [.8473, -.5311], box: [0, .01, 0, .01], at: [3, 8, 13], solid: [[0, 15.8, -13.3, 0]]};
function rovny(K, z) {
  const F = site(K, DE, z), H = 3.75;
  box(K, F, [0, 15.8, -13.3, 0], H, [[ok(12.6, .9, 2.2, 1.4)], [ok(3.4, .9, 1.6, 1.4), ok(9, .9, 1.6, 1.4)], [ok(3.2, .1, 2.6, 2.3), ok(7.9, .1, 2.6, 2.3), ok(12.6, .9, 1.6, 1.4)], [ok(4, 1.5, 1, .7), ok(9, 1.5, 1, .7)]], wh);
  F(0, 0, 15.8, 0); K.box(.3, 9.9, .05, 7.4, -.6, .06, pas, M.STONE); vrata(K, 3.5, 5, 2.35); K.box(8.1, 9.2, 0, .05, .06, 2.25, dk, M.WOOD); K.box(7.4, 9.9, 0, 1.3, 2.55, 2.67, lid, M.SHEET); svod(K, 15.4, H); K.box(10, 10.5, -7, -6.5, H - .3, H + .7, gr);
}
// ---------- kůlna u Ke Špačkům: skutečná, ale v mapě zasahuje do vozovky, proto stojí o 2,4 m dál od ulice; vzhled je odhad
const KU = {A: [1318.7, -2264.4], u: [.9744, -.2250], box: [3, 7, -4, 0], at: [0, 4], solid: [[0, 4, -4.2, 0]], gone: [[1323.8, -2263.4]]};
function kulna(K, z) { box(K, site(K, KU, z), [0, 4, -4.2, 0], 2.3, [[], [], [], []], hex(0x7a6a58)); site(K, KU, z)(4, 0, 4, -4.2); K.box(1.6, 2.6, 0, .05, .06, 2, hex(0x4a3a2c), M.WOOD); K.box(2.42, 2.5, .05, .08, 1, 1.12, zn, M.SHEET, false); }
// ---------- domky z mapy, které podle leteckého snímku nestojí: stály ve vozovce nebo na parkovišti
const PRY = [[1526.8, -2142.9], [1459.1, -2957.1], [2263.1, -2688.2], [1845.8, -3704]].map(p => ({A: p, u: [1, 0], box: [-1, 1, -1, 1], at: [0], solid: [], gone: [p]}));
// stavba po částech potřebuje aspoň jednu plochu, tahle je pod zemí
export default [[DA, krizovy], [DC, stan], [DE, rovny], [KU, kulna], ...PRY.map(S => [S, (K, z) => { const [x, y] = S.A; K.frame(x, y, x + 1, y, z); K.tri(K.w(-.5, 0, -3), K.w(.5, 0, -3), K.w(0, .6, -3), K.n(0, 0, 1), dk, 0); }])];
