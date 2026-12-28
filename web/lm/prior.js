// Obchodní dům Prior, Lannova třída: hnědý keramický obklad nad podloubím, ustupující šedé patro a kruhový děrovaný věnec na nároží
import {Kit, M, hex, text, face, bands, site} from '../kit.js';

// u běží po severním průčelí od východu k západu (0 až 53), d < 0 je dovnitř domu
const PR = {A: [706.6, -41], u: [-.99539, -.09594], box: [-2, 60, -95, -3], at: [3, 27, 50], solid: []};
function prior(K, z) {
  const F = site(K, PR, z), W = 53.3, G = 3.9, B = 10.4, E = 13.9;
  const gr = hex(0xa9a8a2), lt = hex(0xb2b0a9), dk = hex(0x46474a), fr = hex(0x2c2e31), bl = hex(0x23418f), bl2 = hex(0x1f48c4), rf = hex(0x4a4c4f), md = hex(0x8d8d8a), du = hex(0xa6a8a8), rust = hex(0x6e3f34);
  const O = {c: gr, k: 0, rev: md, dp: -.25};
  const tiles = [0x74503f, 0x614238, 0x836052, 0x513b37, 0x6e584e, 0x7a503f, 0x66473f].map(c => hex(c));
  // vodorovná plocha v rámu domu
  const deck = (u0, u1, d0, d1, h, c = rf, k = 0) => { F(0, 0, 1, 0); K.quad(K.w(u0, d0, h), K.w(u0, d1, h), K.w(u1, d1, h), K.w(u1, d0, h), K.n(0, 0, 1), c, k); };
  // keramický obklad: drobné dlaždice v několika odstínech na tmavém podkladu
  const brown = (L, seed) => { K.box(0, L, -.35, 0, G, B, hex(0x3d2b27)); const nx = Math.round(L / .46), a = L / nx, ny = 14, b = (B - G - .1) / ny;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const r = Math.abs(Math.sin(i * 12.9898 + j * 78.233 + seed) * 43758.5453) % 1, u = i * a, h = G + .05 + j * b; K.quad(K.w(u + .02, .015, h + .02), K.w(u + a - .02, .015, h + .02), K.w(u + a - .02, .015, h + b - .02), K.w(u + .02, .015, h + b - .02), K.n(0, 1, 0), tiles[r * tiles.length | 0], M.STONE); }
    K.box(0, L, -.35, .06, B, B + .14, md); K.box(0, L, -.35, .05, G - .12, G, dk); };
  // přízemí ustoupené do podloubí: výlohy, dveře a modré sloupy
  const ground = (L, doors, seed) => { const D = -2.4, n = Math.round(L / 3.3), w = L / n; K.box(0, L, D - .4, D - .2, -1.5, G, hex(0x34363a));
    for (let i = 0; i < n; i++) { const u = (i + .5) * w, door = doors.includes(i); K.glass(u, door ? 0 : .35, w - .2, door ? 2.9 : 2.55, D - .17, door ? 2 : 1, (i * .377 + seed) % 1, door ? 2 : 1); K.box(u - w / 2 - .09, u - w / 2 + .09, D - .2, D, 0, 3.1, fr, M.SHEET); if (!door) K.box(u - w / 2 + .09, u + w / 2 - .09, D - .2, D - .1, -.4, .35, md, M.STONE); }
    K.box(0, L, D - .2, D + .05, 3, G - .12, dk, M.SHEET); K.box(0, L, D + .05, D + .09, 3.12, 3.62, hex(0x2d3f6e), M.SHEET);
    K.quad(K.w(0, D, G - .12), K.w(L, D, G - .12), K.w(L, -.3, G - .12), K.w(0, -.3, G - .12), K.n(0, 0, -1), md, 0);
    const c = Math.round(L / 5.3); for (let i = 0; i <= c; i++) { const u = .45 + i * (L - .9) / c; K.lathe(u, -.45, -.6, [[.24, 0], [.24, G + .5]], 10, bl, M.SHEET); K.lathe(u, -.45, 0, [[.3, 0], [.3, .15], [.24, .18]], 10, fr, M.SHEET); } };

  // severní průčelí do Lannovy třídy: obklad, nahoře šedé patro, na západním konci otevřený rám
  F(0, 0, W, 0); ground(W, [6, 7, 12], .1); brown(W, 1);
  F(0, 0, 36.5, 0); { const q = [3, 6, 9, 12, 25, 28, 31].map(u => ({u, y: 11.1, w: 1.2, h: 1.7, t: 3, m: 1})); face(K, 36.5, E, q, {...O, h0: B + .14}); for (const a of q) K.box(a.u - .7, a.u + .7, 0, .12, a.y - .14, a.y, md); for (let u = .1; u < 36.5; u += 3.04) K.box(u - .03, u + .03, 0, .02, B + .14, E - .3, md, 0, false); bands(K, 0, 36.5, [[E - .3, E + .06, .14]], lt); }
  // západní průčelí k parkovišti
  F(W, 0, W, -36); ground(36, [3, 4], .5); brown(36, 7);
  F(W, -18, W, -36); { const q = [4.4, 7.2, 10, 12.8].map(u => ({u, y: 11, w: 1.25, h: 1.85, t: 3, m: 1})); face(K, 18, E, q, {...O, h0: B + .14}); for (const a of q) K.box(a.u - .72, a.u + .72, 0, .12, a.y - .14, a.y, md); for (const u of [.2, 2.6, 5.8, 8.6, 11.4, 14.2, 17.7]) K.box(u - .03, u + .03, 0, .02, B + .14, E - .3, md, 0, false); bands(K, 0, 18, [[E - .3, E + .06, .12]], lt); }
  // otevřený rám kolem věnce: trám, rezavé sloupky a zábradlí
  for (const [a, b, L, us] of [[[36.5, 0], [W, 0], 16.8, [.2, 8.4, 16.55]], [[W, 0], [W, -18], 18, [.25, 9, 17.8]]]) { F(...a, ...b); K.box(0, L, -.45, .05, E - .8, E, lt); for (const u of us) K.box(u - .16, u + .16, -.3, .02, B + .14, E - .8, rust, M.SHEET); for (let u = .6; u < L; u += .55) K.box(u - .02, u + .02, -.12, -.08, B + .14, B + 1.05, md, M.SHEET, false); K.box(0, L, -.14, -.06, B + 1.05, B + 1.13, md, M.SHEET); }
  // zadní stěny otevřené části
  F(36.5, -18, 36.5, 0); face(K, 18, E, [], {...O, h0: B - .4}); F(W, -18, 36.5, -18); face(K, 16.8, E, [{u: 8.4, y: B, w: 3, h: 2.5, t: 2}], {...O, h0: B - .4});
  deck(36.5, W - .3, -18, -.3, B - .15, hex(0x8a6458), M.STONE);
  // kruhový věnec: dole stojky, uprostřed deska, nahoře jemná mříž a plný betonový prstenec
  { F(0, 0, 1, 0); const u = 45.6, d = -8.9, R = 7.3, c = hex(0xbcb7ab), c2 = hex(0x9a968c);
    const ring = (r0, r1, h0, h1) => K.lathe(u, d, 0, [[r0, h0], [r1, h0], [r1, h1], [r0, h1], [r0, h0]], 40, c, 0, 0, true);
    ring(R - .45, R, 15.1, 16.4); ring(R - .5, R + .12, 13.15, 13.6); ring(R - .35, R, B - .15, B + .35);
    const P = (a, h) => [u + Math.cos(a) * (R - .2), d + Math.sin(a) * (R - .2), h];
    for (let i = 0; i < 72; i++) { const a = i / 72 * 6.2832, b = a + 6.2832 / 72, [x, y] = P(a, 0);
      K.lathe(x, y, 13.6, [[.11, 0], [.11, 1.5]], 4, c, 0, a); if (i % 2 == 0) K.lathe(x, y, B + .35, [[.1, 0], [.1, 2.8]], 4, c2, 0, a);
      for (const h of [i % 4 < 2 ? 11.3 : 11.75, i % 4 < 2 ? 12.35 : 11.95, 14.05 + (i % 2) * .4]) K.limb(P(a, h), P(b, h), .07, .07, c, 0, 4); }
    K.lathe(u, d, B - .15, [[4.6, 0], [4.4, .5], [1.6, 1.3], [1.6, 1.9], [1.2, 2.5], [0, 2.8]], 24, hex(0x8f8577), M.SHEET); }
  // billboard a modrý nápis se stříškou
  const sign = u => { for (const [e, d] of [[-.05, .12], [.05, .13]]) text(K, u + e, 5.05, 1.15, 'PRIOR', d, bl2, M.SHEET); K.box(u - 2.7, u + 2.7, .05, .14, 4.82, 4.98, bl2, M.SHEET); K.prism([[u - 2.9, 6.4], [u, 7.35], [u + 2.9, 6.4], [u + 2.9, 6.62], [u, 7.6], [u - 2.9, 6.62]], [], .05, .17, bl2, M.SHEET); };
  F(W, 0, W, -36); K.box(1.4, 6.4, .02, .14, 4.15, 9.9, hex(0x9a9c9e), M.SHEET); K.box(1.52, 6.28, .14, .16, 4.27, 9.78, hex(0x1d2c55)); K.box(2.1, 5.7, .16, .18, 8.3, 8.7, lt); K.box(2.5, 5.3, .16, .18, 7.5, 7.9, lt); for (let i = 0; i < 4; i++) K.box(2.6, 5.6 - i * .25, .16, .17, 6.6 - i * .38, 6.76 - i * .38, md);
  sign(10.3); F(0, 0, W, 0); sign(19);
  // stříšky nad vchody
  for (const [a, b, u] of [[[0, 0], [W, 0], 24], [[W, 0], [W, -36], 16.5]]) { F(...a, ...b); K.box(u - 3.2, u + 3.2, -2.4, .9, 3.02, 3.24, hex(0x5b5e63), M.SHEET); K.box(u - 3.2, u + 3.2, .9, .95, 3.06, 3.3, bl2, M.SHEET); }

  // světlá část na jihozápadě vystupuje před obklad: hladké stěny s římsami a pásem oken
  const wall = (a, b, H, ws = [], shop = 0) => { const L = F(...a, ...b); face(K, L, H, ws, {...O, c: lt, h0: -1.5}); if (H > 5) bands(K, 0, L, [[G, G + .28, .14], [H - .3, H + .08, .12]], gr); if (H > 12) bands(K, 0, L, [[9.9, 10.05, .06]], md);
    if (shop) for (let i = 0, n = Math.floor(L / 3.4); i < n; i++) { const u = (i + .5) * L / n; K.glass(u, .3, 2.7, 2.6, .02, 1, i / n, 1); K.box(u - 1.45, u + 1.45, 0, .07, 2.9, 3.05, fr, M.SHEET); } };
  const win = (L, y) => Array.from({length: Math.floor(L / 4)}, (_, i) => ({u: 2.4 + i * 4, y, w: 1.3, h: 1.6, t: 3, m: 1}));
  wall([53.3, -34.5], [64.2, -34.5], E, [{u: 5.5, y: 11.1, w: 1.2, h: 1.7, t: 3, m: 1}], 1);
  wall([64.2, -34.5], [64.2, -74], E, win(39.5, 11.2), 1); wall([64.2, -74], [64.2, -85], 10, [], 1);
  F(64.2, -34.5, 64.2, -45); K.box(1, 8.5, 0, 1.1, 2.95, 3.2, bl, M.SHEET); text(K, 4.75, 3.3, .55, 'SCHLECKER', .15, bl2, M.SHEET);
  wall([64.2, -85], [.6, -85], 10, win(63, 6.5)); wall([.6, -85], [.6, -72.5], 10);
  wall([.6, -72.5], [-12, -72.5], E); wall([-12, -72.5], [-12, -8.7], E, win(63.8, 7)); wall([-12, -8.7], [0, -8.7], E); wall([0, -8.7], [0, 0], E);
  wall([.6, -74], [64.2, -74], E);   // stupeň k nižší jižní střeše
  // schodišťová věž
  for (const [a, b] of [[[57, -40], [64.3, -40]], [[64.3, -40], [64.3, -48]], [[64.3, -48], [57, -48]], [[57, -48], [57, -40]]]) { const L = F(...a, ...b); K.box(0, L, -.35, 0, E - .3, 17, lt); K.box(-.1, L + .1, -.35, .14, 16.75, 17.1, gr); }
  deck(57, 64.3, -48, -40, 17.05);

  // ploché střechy, uprostřed nižší světlá
  deck(0, 36.5, -19, -.1, E); deck(25, 36.5, -43, -19, E); deck(36.5, W, -36, -18, E); deck(0, 3, -43, -19, E);
  deck(0, 25, -74, -43, E); deck(25, W, -74, -36, E); deck(W, 64.2, -74, -34.5, E); deck(.6, 64.2, -85, -74, 10); deck(-12, 0, -72.5, -8.7, E);
  deck(3, 25, -43, -19, 10, hex(0xaaa79e));
  for (const [a, b] of [[[3, -19], [25, -19]], [[25, -19], [25, -43]], [[25, -43], [3, -43]], [[3, -43], [3, -19]]]) { const L = F(...a, ...b); K.box(0, L, -.4, 0, 9.9, E + .35, gr); }
  // nízké atiky po obvodu
  for (const [a, b, h] of [[[64.2, -34.5], [64.2, -74], E], [[-12, -72.5], [-12, -8.7], E], [[64.2, -85], [.6, -85], 10]]) { const L = F(...a, ...b); K.box(0, L, -.45, -.15, h, h + .4, md, M.SHEET); }
  // technika na střeše: světlíky, komory vzduchotechniky, potrubí a ventilátory
  F(0, 0, 1, 0); const dome = (u, d) => { K.box(u - .5, u + .5, d - .5, d + .5, E, E + .22, md, 0, false); K.lathe(u, d, E + .22, [[.42, 0], [.3, .22], [0, .32]], 6, hex(0xc3c6c6), M.SHEET); };
  for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) dome(11 + i * 2.9, -4.5 - j * 3.3);
  for (let i = 0; i < 13; i++) for (let j = 0; j < 4; j++) if ((i * 7 + j * 3) % 9) dome(5 + i * 3.5, -47 - j * 4.4);
  for (const [u0, u1, d0, d1, h] of [[39, 43.5, -71, -62, 16.6], [19, 28.5, -72, -63, 17.4]]) { K.box(u0, u1, d0, d1, E, h, hex(0x55575a)); K.box(u0 - .12, u1 + .12, d0 - .12, d1 + .12, h, h + .15, md, M.SHEET); }
  const duct = (u0, u1, d0, d1, h = E + .5, t = .8) => K.box(u0, u1, d0, d1, h, h + t, du, M.SHEET);
  duct(31.5, 33, -24, -14, E + .3, 1.1); duct(33.6, 35, -23, -14, E + .3, 1.1); duct(37.2, 38, -45, -26); duct(38.02, 50, -27, -26.2);
  for (const u of [-11.4, -2.2]) duct(u, u + 1.4, -66, -17, E + .9, 1);
  for (const d of [-20, -36, -46, -63]) duct(-9.98, -2.22, d, d + 1.3, E + 1, .85);
  for (const d of [-32, -56]) { K.box(-9.5, -3, d, d + 9, E, E + 2.4, hex(0x55585b), M.SHEET); for (const u of [-8, -4.6]) for (const e of [2.3, 6]) { K.box(u - 1.2, u + 1.2, d + e - 1.2, d + e + 1.2, E + 2.4, E + 2.7, lt, M.SHEET); K.lathe(u, d + e, E + 2.7, [[.95, 0], [.95, .12], [.2, .2], [0, .2]], 10, dk, M.SHEET); } }
  for (const [u, d] of [[-7, -15], [-5, -15]]) K.lathe(u, d, E, [[.55, 0], [.55, 2], [.8, 2.2], [0, 2.6]], 8, du, M.SHEET);
}

export default [[PR, prior]];
