// Pivovar Samson v Lidické třídě: křídla, dvůr, haly a tanky. Půdorys, výšky, tvary a barvy střech podle výškopisu a leteckého snímku ČÚZK, okna a omítky jsou odhad.
import {M, hex, mix, face, slope, frustum, site} from '../kit.js';

// u běží po uliční čáře od severu k jihu, d > 0 je do Lidické
const SM = {A: [32, -1183.5], u: [-.3742, -.9273], box: [20, 175, -100, 0], at: [20, 60, 110, 150], solid: [], flat: [[75.8, -1204, 3.8]]};
function samson(K, z) {
  const F = site(K, SM, z), plan = () => F(0, 0, 1, 0), wall = hex(0xc9bd9c), lt = hex(0xd6d0bf), red = hex(0x5a443c), rd2 = hex(0x6b4a40), gr = hex(0x55585b), gr2 = hex(0x6b6e6f), wt = hex(0xbfc1bf), stl = hex(0xa9adae), dk = hex(0x3b3d40);
  const wins = (L, H, [n, w, h, y0, fh, r = .18], o) => { const q = [], m = Math.max(1, Math.round(L / o)); if (L > 2) for (let j = 0; j < n; j++) if (y0 + j * fh + h < H - .4) for (let i = 0; i < m; i++) q.push({u: (i + .5) * L / m, y: y0 + j * fh, w, h, r, m: 2, t: 5}); return q; };
  const side = (f, H, w, c, step = 3.6) => { const L = F(...f); face(K, L, H, w ? wins(L, H, w, step) : [], {c, k: 0, rev: lt, h0: -5, dp: -.25}); K.box(0, L, -.1, .2, H - .34, H - .04, lt, 0); if (w) K.box(0, L, 0, .07, -1, .7, mix(c, dk, .3), M.STONE, false); };
  // hmota s průřezem q = [[souřadnice napříč, výška], …] protažená podél u (x = 1) nebo podél d; w okna na čtyřech stranách
  const mass = (x, a, b, q, col, k, {c = wall, w = [], step} = {}) => {
    const n = q.length - 1, p = q.map(v => [...v]), ov = (i, j) => { const l = Math.sign(q[i][0] - q[j][0]) * .4; p[i] = [q[i][0] + l, q[i][1] + l * (q[i][1] - q[j][1]) / (q[i][0] - q[j][0])]; }; ov(0, 1); ov(n, n - 1);
    const lo = q[0], hi = q[n], end = (f, o, s) => { const L = F(...f); K.prism([[0, -5], [L, -5], ...(s > 0 ? [...q].reverse() : q).map(v => [Math.abs(v[0] - o), v[1]])], [], -.3, 0, c, 0); };
    if (x) { side([a, lo[0], b, lo[0]], lo[1], w[0], c, step); side([b, hi[0], a, hi[0]], hi[1], w[1], c, step); end([b, lo[0], b, hi[0]], lo[0], 1); end([a, hi[0], a, lo[0]], hi[0], -1); }
    else { side([hi[0], a, hi[0], b], hi[1], w[0], c, step); side([lo[0], b, lo[0], a], lo[1], w[1], c, step); end([lo[0], a, hi[0], a], lo[0], 1); end([hi[0], b, lo[0], b], hi[0], -1); }
    plan(); for (let i = 0; i < n; i++) { const [s, h] = p[i], [t, g] = p[i + 1]; slope(K, x ? [[a - .2, s, h], [b + .2, s, h], [b + .2, t, g], [a - .2, t, g]] : [[s, a + .2, h], [s, b - .2, h], [t, b - .2, g], [t, a + .2, g]], Array.isArray(col[0]) ? col[i % col.length] : col, k); }
  };
  const two = [2, 1.15, 2, 1.7, 4.1, .2], yard = [3, 1.2, 1.7, 1.2, 3.9], T = M.TILE;
  // severní křídlo: dva souběžné hřebeny a nízký konec k bráně
  mass(1, .6, 20, [[-1.6, 9.7], [-9, 13], [-14.6, 9.6]], red, T, {w: [two, 0]}); mass(1, .6, 21, [[-14.6, 9.6], [-19.8, 12.7], [-24.6, 9.7]], red, T, {w: [0, yard]}); mass(0, -24.6, -32.6, [[.6, 9.8], [4.4, 12.7], [8, 9.8]], red, T, {w: [yard, yard]});
  // dlouhé křídlo do ulice
  mass(1, 20, 81.5, [[-1.6, 9.5], [-13.5, 16], [-31.4, 9.1]], red, T, {w: [two, yard]});
  // uliční průčelí: soklík, pás mezi podlažími, lizény a parapety
  { F(0, -1.6, 81.5, -1.6); K.box(0, 81.5, 0, .1, 5.15, 5.4, lt); K.box(-.1, 81.6, 0, .32, 9.1, 9.35, lt); K.box(-.1, 81.6, 0, .12, 8.75, 8.9, lt); const cut = [[.6, 20, 5, [0, 2, 3, 5]], [20, 81.5, 17, [0, 3, 6, 9, 11, 14, 17]]]; for (const [a, b, n, l] of cut) for (const i of l) { const u = Math.min(81.2, Math.max(.3, a + (b - a) * i / n)); K.box(u - .3, u + .3, 0, .14, -.8, 8.75, lt); } for (const [a, b, n] of cut) for (let i = 0; i < n; i++) for (const y of [1.7, 5.8]) { const u = a + (i + .5) * (b - a) / n; K.box(u - .75, u + .75, 0, .16, y - .16, y, lt); K.box(u - .16, u + .16, 0, .1, y + 1.98, y + 2.42, lt); } }
  // dvorní část: příčný štít, dvě věžičky a střední trakt
  mass(0, -14, -32.2, [[21, 15.2], [25.5, 18.6], [30, 15.2]], rd2, T, {w: [yard, yard]}); mass(1, 53, 63, [[-19, 16], [-23, 18.8], [-32, 18.2]], rd2, T, {w: [0, yard]});
  for (const [a, b] of [[46, 53.2], [62.6, 69.8]]) { const o = [4, 1.1, 1.8, 1.2, 4]; for (const f of [[a, -23, b, -23], [b, -23, b, -32.6], [b, -32.6, a, -32.6], [a, -32.6, a, -23]]) side(f, 17.4, f[1] == -32.6 && f[3] == -32.6 ? o : 0, wall, 3); plan(); frustum(K, [a, b, -32.6, -23], 17.4, 3.5, 21.9, gr, M.SLATE, -.35); }
  // starší trakt pod šedou střechou s opěráky do ulice
  mass(1, 81.5, 126.5, [[-1, 10.2], [-14, 16.1], [-30.5, 7.6]], gr, M.SLATE, {c: lt, w: [[2, 1.05, 1.7, 1.9, 4, .25], 0], step: 3.75});
  for (let i = 0; i < 7; i++) { F(83 + i * 7.4, -1, 83 + i * 7.4, -2); K.prism([[0, -1.5], [-1.9, -1.5], [-1.9, 5], [0, 8.6]], [], -.85, 0, lt, 0, null, true); }
  // varna a sklady napříč dvorem
  mass(0, -24, -49, [[87, 14.2], [97, 16.6], [106.3, 17.4], [114.6, 12.9]], rd2, T, {c: lt, w: [yard, yard]}); mass(0, -32, -41, [[94, 18], [98.5, 21.2], [103, 18]], red, T, {c: lt, w: [0, 0]});
  // skladové haly na jihu, pilovité střechy
  mass(0, -1.8, -28.5, [[126.5, 6], [131.5, 7.2], [146.6, 15.1], [159.8, 7.7], [165.5, 9.5], [169.6, 7.3]], [gr2, gr, gr2, gr], M.SLATE, {c: lt, w: [0, 0]}); mass(0, -28.5, -56.2, [[126.5, 7.6], [133, 7], [142.6, 12.6], [151.7, 7.6], [161.2, 12.2], [169.8, 7.6]], [gr2, gr, gr2, gr], M.SLATE, {c: lt, w: [0, 0]});
  bandsAt([[127, -1.8, 169.6, -1.8]]);
  function bandsAt(l) { for (const f of l) { const L = F(...f); for (let u = 0; u < L; u += 7) K.box(u, u + .7, 0, .25, -1, 6, wall); K.box(0, L, 0, .16, 5.7, 6, wall); } }
  // stáčírna s nástavbou, spojovací krček a dlouhý sklad ve dvoře
  mass(1, 115, 170, [[-57.2, 13.9], [-64.2, 18], [-66, 20.9], [-69.5, 19.3], [-76, 13.6], [-80.6, 9.4]], [red, dk, red, red, rd2], T, {w: [yard, [2, 1.6, 1.8, 1.2, 4]], step: 4.4}); mass(1, 97, 115.2, [[-57, 6.9], [-72.5, 10.7], [-83, 7.4]], rd2, T, {w: [yard, 0]});
  mass(1, 47.8, 97.2, [[-69.6, 6.4], [-75.4, 9], [-83.4, 6]], [red, rd2], T, {w: [[1, 1.4, 1.5, 1.6, 4], 0]}); mass(1, 126, 168, [[-80.6, 3.2], [-98, 1.7]], rd2, T, {w: [0, 0]});
  { const L = F(47.8, -83.4, 47.8, -69.6), M2 = F(115, -80.6, 115, -57.2); F(47.8, -83.4, 47.8, -69.6); K.box(L / 2 - 1.7, L / 2 + 1.7, 0, .1, -5, 3.3, lt); K.box(L / 2 - 1.5, L / 2 + 1.5, .1, .14, -5, 3.1, dk, M.WOOD); for (const e of [-4.2, 4.2]) { K.box(L / 2 + e - .7, L / 2 + e + .7, 0, .08, 1.4, 3.6, lt); K.glass(L / 2 + e, 1.5, 1.2, 2, .1, 5, .3, 2); }
    F(115, -80.6, 115, -57.2); for (const y of [11.6, 14.4]) for (const e of y < 12 ? [-4, 0, 4] : [-1.6, 1.6]) { K.box(M2 * .6 + e - .7, M2 * .6 + e + .7, 0, .08, y - .1, y + 1.9, lt); K.glass(M2 * .6 + e, y, 1.2, 1.8, .1, 5, .4, 2); } }
  // bílá hala a ploché přístavby
  mass(1, 53, 97.3, [[-101.4, 5], [-112, 5.7], [-122.4, 4.6]], wt, M.SHEET, {c: wt, w: [0, 0]}); mass(1, 97.3, 109, [[-83, 5.1], [-128.4, 4.8]], stl, M.SHEET, {c: stl, w: [0, 0]}); mass(1, 109, 126, [[-83, 2.4], [-97.4, 2.2]], gr2, M.SHEET, {c: stl, w: [0, 0]});
  // nerezové tanky
  plan(); const tank = (u, d, r, h, g = -5) => K.lathe(u, d, g, [[r, 0], [r, h - g - r * .3], [r * .55, h - g - .05], [0, h - g]], 16, stl, M.SHEET);
  for (let i = 0; i < 6; i++) { tank(56.5 + i * 5.2, -86.6, 2.2, i % 2 ? 13.4 : 14); tank(56.5 + i * 5.2, -91.6, 2.2, 14.6); if (i != 1) tank(57 + i * 5.2, -96.6, 2.2, 13.2); } K.box(54, 90, -89.3, -88.9, 11.4, 11.6, dk, 8); K.box(54, 90, -94.3, -93.9, 11.4, 11.6, dk, 8);
  tank(90.4, -59.5, 2.7, 14.4, -1); for (let i = 0; i < 3; i++) tank(120.5, -34 - i * 5.3, 2.2, 6.6, -1);
}
export default [[SM, samson]];
