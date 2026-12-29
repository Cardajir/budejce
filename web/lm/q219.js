// Mladé: vila u Červeného dvora (půdorys z mapy, výšky a tvar střech z výškopisu, okna a barvy odhad) a kurty u fotbalového hřiště
import {M, hex, rect, face, trim, bands, slope, hip, frustum, cols, site} from '../kit.js';

const wh = hex(0xb9b4a8), tr = hex(0xc4c1b9), sl = hex(0x46453f), st = hex(0x8f8a80), ir = hex(0x2c2e30), br = hex(0x7d5546), zn = hex(0x6f7476);
// flat: domy, kterým se v datech nepovedl odhad střechy (výška podle výškopisu, střecha rovná podle snímku)
const VI = {A: [695.2, -2056.8], u: [.9722, .2344], box: [12, 25, -20, -8], at: [4, 18, 34], solid: [], flat: [[901, -1761, 4.5], [1016, -1608, 4.2]]};
function vila(K, z) {
  const F = site(K, VI, z), L = 37.4, D = 33.5, E = 8.05;
  // stěna s okny ve dvou podlažích: us = osy oken, dr = osa dveří
  const wall = (p, us, dr = -1, fine = true) => {
    const l = F(...p), q = us.flatMap(u => [u == dr ? {u, y: .1, w: 1.9, h: 3, t: 5, m: 2} : {u, y: .85, w: 1.2, h: 2.3, t: 5, m: 2}, {u, y: 4.95, w: 1.2, h: 1.95, t: 5, m: 2}]);
    face(K, l, E, q, {c: wh, k: 0, rev: tr}); for (const a of q) if (fine) trim(K, a, tr, {sill: a.y > .5, f: .13}); else K.box(a.u - .75, a.u + .75, 0, .12, a.y - .12, a.y, tr, 0, false); K.box(0, l, 0, .07, -1.5, .55, st, M.STONE, false);
    bands(K, 0, l, [[4.12, 4.32, .1], [7.5, 7.75, .18], [7.75, E - .03, .42]], tr); K.box(-.5, l + .5, .42, .56, E - .12, E, zn, M.SHEET);
  };
  const row = (l, n, o = 1.7) => Array.from({length: n}, (_, i) => o + (l - 2 * o) * i / Math.max(1, n - 1));
  for (const u of [0, 25.1]) wall([u, 0, u + 12.3, 0], [1.6, 6.15, 10.7]);
  wall([12.3, 0, 12.3, -7.2], [3.6]); wall([12.3, -7.2, 25.1, -7.2], row(12.8, 5), 6.4); wall([25.1, -7.2, 25.1, 0], [3.6]);
  wall([L, 0, L, -D], [2.2, 5.8, 16.4, 19.6, 22.8, 26, 29.2, 31.8], -1, false); wall([L, -D, 27.1, -D], [1.6, 5.1, 8.7], -1, false); wall([27.1, -D, 27.1, -22], row(11.5, 4), -1, false); wall([27.1, -22, 10.5, -22], row(16.6, 6, 1.5), -1, false); wall([10.5, -22, 10.5, -D], row(11.5, 4), -1, false); wall([10.5, -D, 0, -D], [1.6, 5.2, 8.8], -1, false); wall([0, -D, 0, 0], [1.7, 4.3, 7.5, 10.7, 13.9, 17.1, 27.7, 31.3], -1, false);
  // arkýře: nízké s terasou na jihu a severu, vysoké na bocích
  const bay = (p, H, y1) => { for (let i = 0; i + 1 < p.length; i++) { const l = F(...p[i], ...p[i + 1]), q = l > 1.5 ? [{u: l / 2, y: .7, w: Math.min(l - .6, 1.7), h: 2.35, t: 5, m: 2}] : []; if (y1 && l > 1.5) q.push({u: l / 2, y: 4.95, w: Math.min(l - .6, 1.7), h: 1.95, t: 5, m: 2}); face(K, l, H, q, {c: wh, k: 0, rev: tr}); K.box(0, l, 0, .07, -1.5, .55, st, M.STONE, false); bands(K, 0, l, [[H - .3, H, .14]], tr); if (!y1) { K.box(0, l, -.16, -.1, H + .86, H + .93, ir, M.SHEET); for (let u = .1; u < l; u += .32) K.box(u - .01, u + .01, -.14, -.12, H, H + .88, ir, M.SHEET, false); } } F(0, 0, L, 0); };
  for (const u of [0, 25.1]) { const p = [[u + 3.2, 0], [u + 3.2, 1.8], [u + 4.7, 4], [u + 7.6, 4], [u + 9.1, 1.8], [u + 9.1, 0]]; bay(p, 3.6); slope(K, p.map(q => [...q, 3.6]), hex(0x9a9083), M.STONE); }
  for (const u of [5.2, 32.2]) { const p = [[u + 2.7, -D], [u + 1.5, -D - 2.5], [u - 1.5, -D - 2.5], [u - 2.7, -D]]; bay(p, 4); slope(K, p.map(q => [...q, 4]), hex(0x9a9083), M.STONE); }
  for (const [u, e] of [[L, 1], [0, -1]]) { const p = [[u, -8.6], [u + e * 1.3, -9.8], [u + e * 1.3, -12.2], [u, -13.4]]; if (e < 0) p.reverse(); bay(p, E - .1, 1); slope(K, [...p.map(q => [...q, E - .08]), [u - e * .4, e > 0 ? -13.4 : -8.6, E + .5], [u - e * .4, e > 0 ? -8.6 : -13.4, E + .5]], sl, M.SLATE); }
  // vstupní dvůr se sloupy a balkonem
  F(0, 0, L, 0); K.box(12.3, 25.1, -7.2, 1.2, -.8, .06, hex(0x94867b), M.STONE); K.box(15, 22.4, -7.2, -4.9, 0, .22, st, M.STONE); cols(K, [15.5, 17.5, 19.9, 21.9], -5.3, .22, 3.7, .2, tr); K.box(15, 22.4, -7.2, -4.9, 3.92, 4.3, tr); K.box(15.1, 22.3, -5.1, -5.04, 5.15, 5.22, ir, M.SHEET); for (let u = 15.1; u < 22.35; u += .32) K.box(u - .01, u + .01, -5.08, -5.06, 4.3, 5.16, ir, M.SHEET, false); for (const u of [15.1, 22.3]) K.box(u - .03, u + .03, -7.2, -5.04, 5.15, 5.22, ir, M.SHEET);
  // střechy: dva stanové pavilony, spojovací trakt, dvě křídla
  for (const [i, u] of [0, 25.1].entries()) {
    const a = u - .55, b = u + 12.85; frustum(K, [a, b, -16.6, .55], E, 6, 11.4, sl, M.SLATE); K.box(a + 5.9, b - 5.9, -10.7, -5.35, 11.2, 11.46, zn, M.SHEET); hip(K, [a + 6.05, b - 6.05, -9.4, -6.7], 11.46, 11.95, hex(0x8d9a9f), M.SHEET);
    hip(K, i ? [26.6, 37.95, -D - .55, -9] : [-.55, 11, -D - .55, -9], E, 9.9, sl, M.SLATE);
    // vikýř nad arkýřem
    const m = u + 6.15; K.box(m - 1.05, m + 1.05, -2.6, -.1, E - .1, 9.35, wh); K.glass(m, 8.3, 1.2, .9, -.08, 5, .3, 2); for (const e of [-1, 1]) slope(K, [[m, .15, 10.15], [m, -4.6, 10.15], [m + e * 1.4, -4.6, 9.2], [m + e * 1.4, .15, 9.2]], sl, M.SLATE); K.prism([[m - 1.05, 9.35], [m + 1.05, 9.35], [m, 10.08]], [], -.4, -.1, wh);
  }
  slope(K, [[5, -6.65, E], [32, -6.65, E], [32, -14.6, 9.8], [5, -14.6, 9.8]], sl, M.SLATE); slope(K, [[5, -22.55, E], [32, -22.55, E], [32, -14.6, 9.8], [5, -14.6, 9.8]], sl, M.SLATE);
  for (const [u, d, h] of [[28.6, -22.4, 13], [28.6, -27.6, 12.2], [8.6, -20.5, 11.8]]) { K.box(u - .4, u + .4, d - .6, d + .6, 8, h, br, M.BRICK); K.box(u - .5, u + .5, d - .7, d + .7, h, h + .12, st, M.STONE); }
  // vjezd ve zdi u ulice U Červeného dvora
  K.frame(754.6, -2008.8, 752.7, -2002.6, z); for (const u of [0, 6.48]) { K.box(u - .3, u + .3, -.4, .4, -1.6, 1.45, wh); K.box(u - .38, u + .38, -.48, .48, 1.45, 1.56, st, M.STONE); } K.box(.3, 6.18, -.3, .3, -.62, 1.2, hex(0x34383a), M.SHEET); for (let u = .45; u < 5.9; u += .38) K.box(u, u + .2, .3, .33, -.55, 1.15, hex(0x45494b), M.SHEET, false);
}
// ---------- dům s rovnou střechou v ulici Vlastimila Rady: dvě podlaží a nízký přístavek k ulici, výšky z výškopisu
const DU = {A: [963.3, -1767.7], u: [.9945, .105], box: [3, 11, -14, -5], at: [2, 9], solid: []};
function dum(K, z) {
  const F = site(K, DU, z), c = hex(0xb0a894), q = (u, y, w = 1.6, h = 1.5) => ({u, y, w, h, t: 5, m: 1});
  const put = (p, H, ws) => { const l = F(...p); face(K, l, H, ws, {c, k: 0, rev: tr, dp: -.2}); for (const a of ws) K.box(a.u - a.w / 2 - .06, a.u + a.w / 2 + .06, 0, .14, a.y - .07, a.y, zn, M.SHEET); K.box(0, l, 0, .03, -1.5, .4, st, M.STONE, false); K.box(-.1, l + .1, -.3, .1, H - .02, H + .1, zn, M.SHEET); };
  put([0, 0, 10.5, 0], 8.5, [2.6, 7.9].flatMap(u => [q(u, 1.8, 2, 1.6), q(u, 5.2, 2, 1.6)])); put([10.5, 0, 10.5, -15.6], 8.5, [q(2.5, 1.8), q(2.5, 5.2), q(6, 5.2), q(10, 5.2), q(13.4, 5.2)]); put([10.5, -15.6, 0, -15.6], 8.5, [q(2.2, 5.2), q(5.2, 5.2, .8, 1.5), q(8.2, 5.2), q(8.2, 1.8)]); put([0, -15.6, 0, 0], 8.5, [2.4, 6, 9.6, 13.2].flatMap(u => [q(u, 1.8), q(u, 5.2)]));
  put([10.5, -7.35, 16.15, -7.35], 3.1, [q(2.8, 1)]); put([16.15, -7.35, 16.15, -16.8], 3.1, [q(3, 1), q(6.5, 1)]); put([16.15, -16.8, 6.8, -16.8], 3.1, [q(6.9, 1)]); put([6.8, -16.8, 6.8, -15.6], 3.1, []);
  // vrata, dveře se stříškou, střechy a komín
  F(16.15, -16.8, 6.8, -16.8); K.box(1.1, 4, 0, .05, -.2, 2.4, hex(0x8a8d8c), M.SHEET); for (let y = .3; y < 2.4; y += .5) K.box(1.15, 3.95, .05, .06, y, y + .02, ir, M.SHEET, false); K.box(8.15, 9.1, 0, .05, -.1, 2.1, br, M.WOOD); K.box(7.9, 9.35, 0, .9, 2.3, 2.4, zn, M.SHEET);
  F(0, 0, 10.5, 0); K.box(.05, 10.45, -15.55, -.05, 8.2, 8.42, hex(0x6d6c68), M.WET); K.box(10.4, 16.1, -16.7, -7.4, 2.8, 3.02, hex(0x6d6c68), M.WET); K.box(6.85, 10.6, -16.7, -15.6, 2.8, 3.02, hex(0x6d6c68), M.WET); K.box(6.4, 7.1, -8.2, -7.4, 8.4, 9.5, c); K.box(6.3, 7.2, -8.3, -7.3, 9.5, 9.6, st, M.STONE);
}
// ---------- kurty: v mapě vedené jako haly, na snímku a ve výškopisu holá plocha; čáry a sítě odhad
const K1 = {A: [1187.8, -1888.4], u: [.9867, .1628], box: [17, 24, 9, 15], at: [8, 20, 32], solid: [], gone: [[1210, -1897]]}, K2 = {A: [1233.6, -1896], u: [.9603, .2791], box: [7, 14, 5, 11], at: [4, 10, 17], solid: [], gone: [[1246, -1901]]};
const rail = (K, a, b, d, H) => { const n = Math.round((b - a) / 3.4); for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; K.box(u - .03, u + .03, d - .03, d + .03, -.6, H, zn, M.SHEET); } for (const h of [.12, H / 2, H - .04]) K.box(a, b, d - .015, d + .015, h, h + .04, zn, M.SHEET); };
const net = (K, u, d0, d1, H, h0) => { for (const d of [d0, d1]) K.box(u - .05, u + .05, d - .05, d + .05, 0, H + .05, ir, M.SHEET); K.box(u - .015, u + .015, d0, d1, H - .07, H, tr, M.SHEET); K.box(u - .01, u + .01, d0, d1, h0, h0 + .04, tr, M.SHEET); for (let d = d0 + .25; d < d1; d += .5) K.box(u - .006, u + .006, d - .008, d + .008, h0, H - .06, ir, M.SHEET, false); for (let h = h0 + .25; h < H - .1; h += .25) K.box(u - .006, u + .006, d0, d1, h, h + .012, ir, M.SHEET); };
const lines = (K, a, b, c, d, y) => { const l = hex(0xb9b7b0), w = .05; for (const u of [a, b]) K.box(u - w, u + w, c, d, y, y + .008, l, 0, false); for (const e of [c, d]) K.box(a, b, e - w, e + w, y, y + .008, l, 0, false); };
function hriste(K, z) {
  z += .15;
  site(K, K1, z)(0, 0, 40.5, 0); K.box(0, 40.5, 0, 23.9, -1.2, .05, hex(0xa0907f)); K.box(1.6, 38.9, 1.6, 22.3, .05, .06, hex(0x947f6c), 0, false);
  for (const u of [7, 20.2, 33.4]) { lines(K, u - 4.5, u + 4.5, 3, 21, .06); K.box(u - 4.5, u + 4.5, 11.95, 12.05, .06, .068, hex(0xb9b7b0), 0, false); }
  const F = site(K, K1, z); F(0, 0, 0, 23.9); for (const u of [7, 20.2, 33.4]) net(K, 12, -u - 5, -u + 5, 2.3, 1.35);
  F(0, 0, 40.5, 0); rail(K, 0, 40.5, .1, 3); rail(K, 0, 40.5, 23.8, 1.1);
}
function plaz(K, z) {
  site(K, K2, z)(0, 0, 21.1, 0); const s = hex(0xa59778), w = hex(0x6b5a48); K.box(0, 21.1, 0, 15.6, -1.2, .06, s, 1); for (const d of [0, 15.6]) K.box(-.08, 21.18, d - .08, d + .08, -1, .2, w, M.WOOD); for (const u of [0, 21.1]) K.box(u - .08, u + .08, 0, 15.6, -1, .2, w, M.WOOD);
  lines(K, 2.6, 18.5, 3.8, 11.8, .06); net(K, 10.55, 3, 12.6, 2.4, 1.4);
}
// kůlna na chodníku ulice Antonína Janouška: na snímku ani ve výškopisu není, zbude po ní jen kus dlažby pod zemí
const PR = {A: [873.8, -1638.2], u: [1, 0], box: [-1.5, 1.5, -1.5, 1.5], at: [0], solid: [], gone: [[873.8, -1638.2]]};
const nic = (K, z) => { site(K, PR, z)(0, 0, 1, 0); K.box(0, 1, 0, 1, -2, -1.5, st); };
export default [[PR, nic], [VI, vila], [DU, dum], [K1, hriste], [K2, plaz]];
