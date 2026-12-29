// Areál Branišovská a okraj sídliště Máj: hlavní budova Biologického centra, membránový pavilon v parku, nízká betonová stavba u parkoviště.
// Místo, velikost a výšky podle mapy, snímku a výškopisu, členění průčelí je odhad
import {M, hex, site, slope} from '../kit.js';

const wt = hex(0xbdbbb4), pn = hex(0xa9a79f), bd = hex(0x7d8a92), dk = hex(0x3a3e41), co = hex(0x9d9a92), rf = hex(0x8c8a84), al = hex(0xb4b7b8), gl = hex(0x33424c), wh = hex(0xd6d7d5), U = [.9697, .2443];
// zeď s průběžnými pásy oken: n polí, pater od h0 po r metrech; w výška okna, dr = pole se vchodem
const band = (K, L, H, h0, r, fl, n, w, s, dr = -1) => {
  const c = (L - .8) / n; K.box(0, L, -.3, 0, -1.2, H, wt);
  for (let f = 0; f < fl; f++) { const y = h0 + f * r; if (f) K.quad(K.w(.4, .02, y - r + w), K.w(L - .4, .02, y - r + w), K.w(L - .4, .02, y), K.w(.4, .02, y), K.n(0, 1, 0), f % 2 ? pn : bd, 0); for (let i = 0; i < n; i++) { const d = i == dr && !f; K.glass(.4 + (i + .5) * c, d ? 0 : y, c - .16, d ? 2.7 : w, .03, d ? 2 : 0, ((i * 7 + f * 11 + s) % 32 + .5) / 32, d ? 1 : 2); } K.box(.3, L - .3, 0, .1, y - .1, y, al, M.SHEET, false); }
  K.box(-.05, L + .05, -.1, .12, H, H + .16, al, M.SHEET);
};
// ---------- Biologické centrum: věž 19 m, před ní nízká část
const BC = {A: [-1929.2, 263], u: U, box: [2, 36, -49, -2], at: [2, 18, 32], solid: []};
function centrum(K, z) {
  const F = site(K, BC, z), T = 19, G = 5.6, top = (a, b, c, d, h) => { K.box(a, b, -d, -c, -1, h, wt, 0, false); K.quad(K.w(a + .3, -c - .3, h + .02), K.w(b - .3, -c - .3, h + .02), K.w(b - .3, -d + .3, h + .02), K.w(a + .3, -d + .3, h + .02), K.n(0, 0, 1), hex(0xb7b2a7)); };
  F(0, 0, 1, 0); top(.1, 32.8, .1, 26.4, G); top(30.2, 38, 25.6, 45, 5.4); top(.1, 30.3, 26.5, 50.8, T);
  // nástavba, vzduchotechnika a světlíky
  K.box(11.5, 19, -47.6, -35, T, T + 2.7, pn, M.SHEET, false); K.box(11.4, 19.1, -47.7, -34.9, T + 2.7, T + 2.85, al, M.SHEET);
  for (let i = 0; i < 6; i++) { const u = 5 + i % 2 * 3.1, v = 29.4 + (i >> 1) * 3; K.box(u - .9, u + .9, -v - .7, -v + .7, T + .3, T + 1.6, al, M.SHEET); } K.box(21, 24.5, -34.6, -33, T, T + 1.5, wh, M.SHEET, false);
  for (const [u, v, a] of [[14, 6, .7], [16.4, 6.4, .7], [23, 14, .5], [23, 11.4, .5], [23, 8.8, .5]]) K.box(u - a, u + a, -v - .5, -v + .5, G, G + .7, al, M.SHEET); K.box(3.5, 11.5, -24, -16.5, G + .02, G + .1, rf, 0, false);
  // průčelí: věž má pět pater
  F(30.4, -50.9, 0, -50.9); band(K, 30.4, T, 1, 3.7, 5, 9, 1.9, 1, 4);
  F(0, -50.9, 0, -26.4); band(K, 24.5, T, 1, 3.7, 5, 7, 1.9, 5); F(30.4, -26.4, 30.4, -50.9); band(K, 24.5, T, 1, 3.7, 5, 7, 1.9, 9);
  F(0, -26.4, 30.4, -26.4); K.box(0, 30.4, -.3, 0, G, T, wt); for (let f = 0; f < 3; f++) { const y = 8.4 + f * 3.7; for (let i = 0; i < 9; i++) K.glass(2 + i * 3.3, y, 3.1, 1.9, .03, 0, ((i * 5 + f * 13) % 32 + .5) / 32, 2); K.box(.3, 30.1, 0, .55, y - 1.5, y - .1, bd); } K.box(0, 30.4, 0, .12, T, T + .16, al, M.SHEET); for (const u of [0, 29.6]) K.box(u, u + .8, 0, 1.5, G, T - .8, wt);
  // nízká část: tři strany, vjezd na východě
  F(0, 0, 32.9, 0); band(K, 32.9, G, 1.2, 4, 1, 10, 2.6, 3); F(0, -26.4, 0, 0); band(K, 26.4, G, 1.2, 4, 1, 8, 2.6, 7); F(32.9, 0, 32.9, -25.6); band(K, 25.6, G, 1.2, 4, 1, 8, 2.6, 11, 5);
  F(38.1, -25.6, 38.1, -45); band(K, 19.4, 5.4, 1.2, 4, 1, 6, 2.4, 4); F(32.9, -25.5, 38.1, -25.5); band(K, 5.2, 5.4, 1.2, 4, 1, 2, 2.4, 6, 0);
  F(16.4, -50.9, 14, -50.9); K.box(-2.5, 4.9, 0, 2.6, 3, 3.22, al, M.SHEET); for (const u of [-2.2, 4.5]) K.box(u, u + .12, 2.3, 2.42, -.4, 3, dk, M.SHEET);
}
// ---------- bílá membrána na pěti stožárech
const TE = {A: [-1877.3, 373], u: [1, 0], box: [0, 0, 0, 0], at: [-3, 0, 3], solid: [[-.15, .15, -.15, .15]]};
function tent(K, z) {
  site(K, TE, z)(0, 0, 1, 0); const N = 10, S = 5, pt = (i, s) => { const o = i % 2, a = Math.PI / 2 + i * Math.PI / N * 2, t = s / S, R = .25 + ((o ? 4.1 : 6.6) - .25) * t, h = 5.7 - 3 * Math.pow(t, .55) + (o ? .25 : -.35) * t * t; return [Math.cos(a) * R, -Math.sin(a) * R, h]; };
  for (let i = 0; i < N; i++) for (let s = 0; s < S; s++) { const a = pt(i, s), b = pt(i + 1, s), c = pt(i + 1, s + 1), d = pt(i, s + 1); slope(K, [a, b, c, d], wh, 0); const w = p => K.w(p[0], p[1], p[2] - .03); K.quad(w(a), w(b), w(c), w(d), K.n(0, .3, -.95), hex(0xb5b6b3), 0); }
  K.lathe(0, 0, -.3, [[.11, 0], [.09, 6.2], [0, 6.3]], 8, al, M.SHEET); for (let i = 0; i < N; i += 2) { const [u, d, h] = pt(i, S), k = 1.05; K.limb([u * k, d * k, -.3], [u, d, h + .15], .055, .05, al, M.SHEET, 6); K.limb([u, d, h + .1], [u * 1.32, d * 1.32, 0], .015, .015, dk, M.SHEET, 4); }
}
// ---------- betonová deska 1,5 m nad zemí s kruhovými šachtami
const SL = {A: [-2132.9, 211.4], u: [.98, .1995], box: [1, 10.5, -30, -4], at: [1, 6, 11], solid: []};
function slab(K, z) {
  site(K, SL, z)(0, 0, 1, 0); K.box(0, 11.5, -34.4, 0, -1.4, 1.25, co, M.STONE, false); K.box(-.15, 11.65, -34.55, .15, 1.25, 1.42, rf, M.STONE);
  for (let i = 0; i < 13; i++) for (let j = 0; j < 4; j++) if ((i * 3 + j * 5) % 7) { const u = 1.6 + j * 2.75 + i % 2 * .5, v = 1.6 + i * 2.6; K.lathe(u, -v, 1.4, [[.5, 0], [.5, .4], [.36, .4], [.36, .1], [0, .1]], 10, co, M.STONE); }
}
// ---------- prosklené jehlany nad dvoranami Zemědělské fakulty
const jeh = (x, y) => [{A: [x, y], u: U, box: [0, 0, 0, 0], at: [-10, 0, 10], solid: []}, (K, z) => {
  site(K, {A: [x, y], u: U}, z)(0, 0, 1, 0); const h = 4.15, a = 4.6, t = 7; K.box(-a, a, -a, a, h - .3, h + .35, al, M.SHEET, false);
  for (const [p, q] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const P = (s, k) => [p * a * (1 - k) - q * s * a, q * a * (1 - k) + p * s * a, h + .35 + (t - h - .35) * k]; slope(K, [P(-1, 0), P(1, 0), P(0, 1)], gl, M.SHEET); for (const s of [-1, -.5, 0, .5]) K.limb(P(s, 0), s == -1 ? P(0, 1) : P(s, 1 - Math.abs(s)), .05, .05, al, M.SHEET, 4); }
}];
// ---------- střecha budovy A Přírodovědecké fakulty: světlíky a sluneční panely podle snímku
const PA = {A: [-2044.6, 232.8], u: [.967, .255], box: [0, 0, 0, 0], at: [2, 11, 20], solid: []};
function solar(K, z) {
  site(K, PA, z)(0, 0, 1, 0); const h = 12.55; for (let i = 0; i < 4; i++) for (const u of [8, 14.6]) { const v = 13.5 + i * 5.5; K.box(u - 1.5, u + 1.5, -v - 1.1, -v + 1.1, h, h + .3, al, M.SHEET); K.box(u - 1.35, u + 1.35, -v - .95, -v + .95, h + .3, h + .42, gl, M.SHEET); }
  for (let i = 0; i < 10; i++) { const v = 12.5 + i * 2.15; for (const [a, b] of [[1.6, 5.4], [17.4, 21]]) { slope(K, [[a, -v, h + .2], [b, -v, h + .2], [b, -v - 1.05, h + .5], [a, -v - 1.05, h + .5]], hex(0x1c2430), M.SHEET); K.box(a, b, -v - 1.08, -v - 1.04, h, h + .5, al, M.SHEET, false); } }
}
// parkoviště, kde mapa vede dům; ostatní jsou domy, kterým mapa dala sedlo a špatnou výšku: [x, y, výška, bez střešních věcí, druh, podlaží]
const PK = [{A: [-1972.8, 129.3], u: U, box: [2, 13, -12, 0], at: [1, 14], gone: [[-1967, 137]], solid: [], flat: [[-2265, 446, 20, 0, 2, 7], [-2228, 454, 20, 0, 2, 7], [-2246, 449, 2.6, 1, 4, 1], [-2270, 507, 19, 0, 2, 6], [-2296, 451, 7, 0, 5, 2], [-2037, 254, 12.6, 0, 5, 4], [-2020, 328, 4.7, 0, 5, 1], [-2118, 573, 2.9, 1, 4, 1], [-1808, 107, 4.3, 0, 5, 1], [-1764, 134, 4.3, 0, 5, 1], [-1773, 99, 3.6, 0, 5, 1], [-1740, 99, 20.5, 0, 5, 6], [-1844, 65, 4.1, 0, 5, 1], [-1944, 382, 10.4, 0, 5, 3], [-1773, 331, 4, 1, 5, 1]]}, (K, z) => { site(K, PK[0], z)(0, 0, 1, 0); for (const q of [[0, 15, -6.4, -6.2], [0, 15, -12.7, -12.5], [0, .2, -12.5, -6.4], [14.8, 15, -12.5, -6.4]]) K.box(...q, -.5, .06, co, M.STONE); }];
export default [[BC, centrum], [TE, tent], [SL, slab], [PA, solar], jeh(-1808.5, 106.8), jeh(-1764.7, 134), PK];
