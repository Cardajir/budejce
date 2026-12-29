// Sídliště Vltava: rampa do patra pavilonu, trafostanice mezi paneláky, dlažba a záhony náměstí
import {M, hex, face, site} from '../kit.js';

// ---------- rampa před pavilonem: dvě ramena s obloukem, osa z OSM; u běží na západ, d > 0 na sever
const RP = {A: [-1404.4, 1688], u: [-1, 0], box: [6, 18, -1, 5], at: [2, 10, 20], gone: [[-1415.5, 1689.9]], solid: [],
  // domy v okolí, které mají na snímku rovnou střechu, výška je odhad
  flat: [[-1344.9, 1842.6, 4.8], [-1247, 1577, 9.9], [-1227, 1594, 3.6], [-1294, 1512.7, 3.4], [-930, 1794.5, 3.3], [-888, 1816.5, 3.1]]};
function ramp(K, z) {
  site(K, RP, z)(0, 0, 1, 0); const co = hex(0xa9a69d), top = hex(0xbdbab1), as = hex(0x6f6d69), al = hex(0x8f9497), dk = hex(0x3b3d42), T = 3.42, W = 1.05, p = [[6, 0], [12.8, 0], [19.6, 0]], cos = Math.cos, sin = Math.sin, P = Math.PI;
  for (let i = 1; i < 7; i++) p.push([19.6 + sin(i * P / 7) * 1.95, 1.95 - cos(i * P / 7) * 1.95]); p.push([19.6, 3.9], [11.6, 3.9], [3.9, 3.9]); for (let i = 1; i < 5; i++) p.push([3.9 - sin(i * P / 10) * 3.9, cos(i * P / 10) * 3.9]); p.push([0, 0], [0, -3.1]);
  // stoupání podle ujité délky, napojení boků v osách rohů
  const s = [0], N = p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (i) s.push(s[i - 1] + Math.hypot(q[0] - a[0], q[1] - a[1])); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), h = i => .03 + (T - .03) * Math.min(1, s[i] / 43), at = (i, o, y) => K.w(p[i][0] + N[i][0] * o, p[i][1] + N[i][1] * o, y);
  for (let i = 0; i + 1 < p.length; i++) {
    const j = i + 1, a = h(i), b = h(j), low = a < 1, f = low ? -.8 : a - .32, g = low ? -.8 : b - .32, n = [(N[i][0] + N[j][0]) / 2, (N[i][1] + N[j][1]) / 2];
    K.quad(at(i, -W, a), at(j, -W, b), at(j, W, b), at(i, W, a), K.n(0, 0, 1), as, 0); if (!low) K.quad(at(i, -W - .15, f), at(j, -W - .15, g), at(j, W + .15, g), at(i, W + .15, f), K.n(0, 0, -1), co, 0);
    for (const e of [-1, 1]) { const o = e * W, w = e * (W + .15), H = .72; K.quad(at(i, w, f), at(j, w, g), at(j, w, b + H), at(i, w, a + H), K.n(e * n[0], e * n[1], 0), co, 0); K.quad(at(i, o, a), at(j, o, b), at(j, o, b + H), at(i, o, a + H), K.n(-e * n[0], -e * n[1], 0), co, 0); K.quad(at(i, o, a + H), at(j, o, b + H), at(j, w, b + H), at(i, w, a + H), K.n(0, 0, 1), top, 0); const m = e * (W + .07); K.limb([p[i][0] + N[i][0] * m, p[i][1] + N[i][1] * m, a + 1], [p[j][0] + N[j][0] * m, p[j][1] + N[j][1] * m, b + 1], .025, .025, al, 8, 5); }
  }
  for (const [i, u, d] of [[10, 11.6, 3.9], [11, 5, 3.9], [16, 0, -.4]]) K.box(u - .9, u + .9, d - .15, d + .15, -.8, h(i) - .3, co);
  // dveře do patra (odhad)
  K.box(-1, 1, -3.4, -3.02, T, T + 2.5, dk, 8); K.glass(0, T + .05, 1.7, 2.3, -3, 2, .4, 1);
}

// ---------- přízemní stavba mezi paneláky je podle rozměrů trafostanice (odhad), výškopis jí přičetl strom
const TR = {A: [-1763.55, 2253.35], u: [1, 0], box: [0, 5.5, -5.5, 0], at: [0, 5], solid: []};
function trafo(K, z) {
  const F = site(K, TR, z), wl = hex(0xb3ada0), so = hex(0x7d7a74), gr = hex(0x59685f), dk = hex(0x3c4440), S = 5.5, H = 3;
  for (const [i, f] of [[0, 0, S, 0], [S, 0, S, -S], [S, -S, 0, -S], [0, -S, 0, 0]].entries()) {
    F(...f); face(K, S, H, [], {c: wl, k: 0}); K.box(0, S, -.2, .04, -1, .3, so);
    const door = (u, w) => { K.box(u - w / 2 - .06, u + w / 2 + .06, 0, .04, .05, 2.3, dk, 8, false); for (const e of [-1, 1]) K.box(u + e * w / 4 - w / 4 + .02, u + e * w / 4 + w / 4 - .02, .04, .07, .1, 2.24, gr, 8, false); for (let j = 0; j < 5; j++) K.box(u - w / 2 + .12, u + w / 2 - .12, .07, .09, 1.72 + j * .08, 1.76 + j * .08, dk, 8, false); }, vent = u => { for (let j = 0; j < 6; j++) K.box(u - .45, u + .45, 0, .05, 2 + j * .1, 2.05 + j * .1, dk, 8, false); };
    if (!i) { door(1.5, 1.8); door(4, 1.8); } else if (i == 2) { door(2.7, 1.5); vent(1); vent(4.6); } else { vent(1.4); vent(4.1); }
    if (!i) { K.prism([[2.6, 1.5], [2.9, 1.5], [2.75, 1.78]], [], 0, .03, hex(0xc9a92a), 8); }
  }
  F(0, 0, S, 0); K.box(-.25, S + .25, -S - .25, .25, H, H + .2, so); K.box(-.28, S + .28, -S - .28, .28, H + .16, H + .24, dk, 8);
}
export default [[RP, ramp], [TR, trafo]];

// dlažba náměstí podle leteckého snímku, v metrech; 1 dlažba, 1.1 písková dlažba, 3 velké desky
const Q = [[3, -1440.8, 1697, -1435, 1697, -1435, 1779.4, -1440.8, 1779.4], [3, -1445, 1752, -1440.8, 1752, -1440.8, 1759.4, -1445, 1759.4], [3, -1445, 1711, -1440.8, 1711, -1440.8, 1720, -1445, 1720],
  [1.1, -1435, 1774.8, -1386.3, 1774.8, -1386.3, 1779.4, -1435, 1779.4], [1.1, -1397.5, 1696.5, -1386.3, 1696.5, -1386.3, 1774.8, -1397.5, 1774.8], [1.1, -1435, 1696.5, -1397.5, 1696.5, -1397.5, 1698.2, -1435, 1698.2],
  [1, -1435, 1727, -1419.5, 1727, -1419.5, 1745, -1435, 1745], [1, -1419.5, 1742, -1397.5, 1742, -1397.5, 1745, -1419.5, 1745], [1, -1419.5, 1727, -1397.5, 1727, -1397.5, 1730, -1419.5, 1730],
  // pěšiny mezi záhony
  [3, -1409.9, 1745, -1407.9, 1745, -1407.9, 1774.8, -1409.9, 1774.8], [3, -1410.2, 1698.2, -1408.3, 1698.2, -1408.3, 1727, -1410.2, 1727],
  [1, -1431.8, 1745, -1429.4, 1745, -1425.5, 1752, -1420.5, 1761, -1409.9, 1772, -1409.9, 1774.8, -1411.5, 1773.5, -1417.5, 1768.6, -1421.7, 1763.2, -1425, 1756.5, -1429.2, 1749],
  [1, -1431.2, 1727, -1429, 1727, -1425, 1720, -1418, 1712.4, -1410.2, 1702.4, -1410.2, 1698.2, -1411.5, 1699, -1420, 1710.8, -1426.7, 1719.2]];
export const PAVE = Q.map(([k, ...b]) => [k, b.concat(b.slice(0, 2))]).map(([k, a]) => [k, a.map((v, i) => Math.round(v * 10) - (i > 1 ? Math.round(a[i - 2] * 10) : 0))]);
// záhony trvalek a nízkých keřů mezi pěšinami: druh (beds.js), střed, délka a šířka; druhy jsou odhad
export const BEDS = [[7, -1423.5, 1772.7, 20, 2.6], [7, -1426, 1769, 14, 2.4], [4, -1428, 1765.4, 11, 2.6], [5, -1429.6, 1761.6, 8, 2.2], [4, -1430.8, 1757.8, 6.6, 2.6], [2, -1432, 1753.8, 4.4, 2.6], [7, -1419, 1747, 15, 2.4], [7, -1412.2, 1748.8, 3, 1.2],
  [7, -1432.8, 1723, 3.2, 5], [2, -1430.6, 1717.6, 7.4, 3], [4, -1428.2, 1713.4, 12, 3], [2, -1426, 1709.6, 14.6, 2.4], [4, -1424, 1705.8, 19, 3], [7, -1422.8, 1701.4, 22, 3], [7, -1419, 1724.6, 14, 2.6], [5, -1416.6, 1720.8, 11, 2.4], [4, -1414.8, 1717, 7.6, 2.6], [7, -1412.8, 1713, 3.6, 2.6]];
// přidá záhony k datům z beds.json (rozdíly poloh v decimetrech)
export function plant(J) { let X = 0, Y = 0; const b = J.b; for (let i = 0; i < b.length; i += 6) { X += b[i + 1]; Y += b[i + 2]; } for (const [k, x, y, l, w] of BEDS) { const a = Math.round(x * 10), c = Math.round(y * 10); b.push(k, a - X, c - Y, 0, l * 10, w * 10); X = a; Y = c; } return J; }
