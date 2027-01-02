// Krajinská, Česká a Hroznová: podloubí a výšky domů. Kudy podloubí vede, je z OSM (covered=arcade), výška průčelí z výškopisu DMP.
// Rozdělení oken a oblouků, ozdoby a barvy jsou odhad; podle fotografií jsou jen domy v LOOK.
import {house, cross, shopTop, stalls, hex, mix} from '../square.js';

// domy s rovným vysokým průčelím (atikou), kterým první výškopis dal okap nízko za ní: [těžiště x, y, výška zdi, zbytek výšky střechy, podlaží]
const RAISE = [
  [-142.8, -80.1, 10.2, 0.5, 3], [-148.7, -50.9, 15.6, 0.8, 4], [-131.6, -79.5, 9.8, 0, 3], [-112.1, 11.4, 9.7, 0, 3], [-118.3, -0.7, 9.2, 0, 2], [-120, 96.2, 11, 0, 3], [-86.6, 111, 15.6, 0, 4], [-82.8, 172.4, 10.5, 0, 3], [-81.8, 182.3, 10.3, 0.5, 3], [-83.4, 190.6, 10.8, 0, 3], [-79.4, 209.2, 11.6, 0, 3], [-85, 266.9, 10.2, 0, 3], [-78.8, 279.5, 10.6, 0, 3], [-127.8, 277.7, 11.9, 0, 3], [-112.6, 288.3, 12.8, 0, 3], [-120.3, 324, 8.7, 0, 2], [-131.2, 339.6, 10.6, 1, 3], [69.3, 139, 11.8, 0, 3], [71.7, 108.9, 11.9, 0, 3], [77.4, 138.5, 10.6, 0, 3], [85.5, 137.4, 12.2, 0, 3], [166.4, 125.8, 11.7, 0, 3], [9.1, 236.7, 12.9, 0.6, 3], [9.2, 245.7, 12, 0.7, 3], [7.5, 194.2, 9.9, 0.8, 3], [16.1, 260, 10.9, 0, 3], [4.4, 225.8, 9.6, 0.5, 2], [-2.1, 215.6, 10.9, 0, 3], [3.7, 207.3, 10.7, 0, 3],
];
// domy s podloubím v přízemí: [těžiště x, y, střed průčelí x, y]
const ARC = [
  // Krajinská
  [-54, 74.2, -40.8, 69], [-23.8, 85, -30.1, 85.8], [-52.9, 87.6, -38, 85.5], [-22.9, 92.6, -29.1, 93.8], [-57.5, 96.8, -36.6, 94.3], [-13.2, 99.7, -28.1, 101.6], [-46.7, 104.9, -35.3, 103.1], [-15.3, 108.5, -27.1, 110.2], [-45.7, 113.9, -34.1, 112], [-15.2, 118.2, -25.8, 120.4], [-12.6, 128.3, -25.4, 131.1], [-14.2, 150.2, -21.3, 151.3], [-3.8, 159.5, -20, 161.3], [0.3, 168.6, -18.7, 170.8], [-7.1, 177.2, -17.6, 179.1], [-42.1, 178.8, -27, 176.6], [1.6, 183.1, -16.5, 186.5], [-39.1, 187.2, -26, 185.1], [7.5, 194.2, -15.4, 195.1], [-42.3, 200.6, -24.4, 197.9], [-3.8, 202.1, -14.3, 203], [3.7, 207.3, -13.2, 209.7], [-2.1, 215.6, -12.4, 216.4], [-44.8, 218.9, -22.1, 220.5], [4.4, 225.8, -11.1, 227.2], [-27.4, 228.7, -21.4, 228], [-43.9, 234.9, -20.5, 234.6], [9.1, 236.7, -10.2, 238.6], [-32.5, 241.3, -19.8, 240], [9.2, 245.7, -9.3, 247.6], [-27.5, 248.7, -18.2, 250.3], [3.8, 255, -8.5, 255.7], [16.1, 260, -7.4, 263.5], [-25.1, 268, -16.5, 267.2], [-25.5, 284.3, -15.7, 284.1],
  // Česká
  [-96.5, 94.9, -107.7, 97.1], [-95.7, 103.4, -106.3, 105.3], [-92.1, 121.1, -102.2, 123], [-91.4, 128.2, -100.8, 130.3], [-81.3, 160.7, -93.1, 162.2], [-82.8, 172.4, -92, 172.4], [-81.8, 182.3, -91.7, 181.7], [-83.4, 190.6, -91.5, 190.1], [-108.9, 191.2, -99.8, 193.4], [-77.5, 200, -91.8, 199.5], [-107.5, 203.5, -100, 203.5], [-79.4, 209.2, -92.5, 209.1], [-110.1, 211.9, -100.1, 212.1], [-83.2, 218.3, -92.8, 218], [-111.3, 223.4, -100.2, 223], [-78.1, 230.9, -93.2, 230.6], [-111.5, 233.6, -100, 233.7], [-84.4, 243.5, -93.5, 242.9], [-111.3, 243.9, -100.3, 244.3], [-110.8, 253.5, -100.9, 254.1], [-85.5, 256.1, -94.1, 255.4], [-111, 261.1, -101.3, 261.7], [-85, 266.9, -94.8, 266], [-113, 269.4, -101.8, 269.9], [-127.8, 277.7, -103.1, 278], [-78.8, 279.5, -95.8, 276], [-112.6, 288.3, -104.7, 289.1], [-88.8, 301.5, -98.9, 299.8], [-77.9, 312.8, -100, 307.2],
  // Hroznová
  [213.8, 102.3, 202.3, 103.9], [40.8, 110.5, 42.6, 125.1], [23.6, 156.9, 18.3, 137.1],
];
const LOOK = [
  [-111.5, 233.6, {c: 0xcbc0a2, t: 0xd6ccb2, F: 2, n: 3, ar: 2, o: 1, rus: 1, band: 0}],   // Česká 26: pískový dům s bosovaným podloubím
  [-110.1, 211.9, {c: 0xdba896, t: 0xefe9dd, F: 1, n: 3, ar: 2, o: 0}],   // růžový soused malovaného domu č. 24
  [-14.2, 150.2, {c: 0xb5543f, t: 0xeae5d8, ar: 2, o: 0}],   // Hroznová 30: červená omítka, bílé pásy
];
const COL = [0xe3d3a6, 0xd9b294, 0xc6cdb0, 0xded6c4, 0xcfa69a, 0xe0c184, 0xb9c6c8, 0xd6cdb9, 0xc9b78f, 0xd8c6bd, 0xafbfa6, 0xe2dccb], TRIM = [0xeae5d8, 0xece7db, 0xdcd4c0];

// spouští landmarks.js před stavbou domů; vrátí stavby pro lod.js
export function streets(bld, sqr) {
  const b = bld.b, at = (x, y) => [-.1, .1].flatMap(d => [-.1, .1].flatMap(g => bld.near.get(bld.key(x + d, y + g)) || [])).find(i => Math.hypot(b.c[i * 2] / 100 - x, b.c[i * 2 + 1] / 100 - y) < .12 && !bld.own.has(i)), out = [], tall = new Set(); sqr.far = [{p: [-24.9, 126.5], nx: -.9903, ny: .139, L: 12.22, s: {ar: 3}, party: [1, 1]}];   // č. 12 z t313.js
  for (const [x, y, h, k, f] of RAISE) { const i = at(x, y); if (i == null) continue; b.eave[i] = b.base[i] + h * 100; b.fl[i] = f; for (let v = bld.VI[i]; v < bld.VI[i] + b.nv[i]; v++) b.rv[v * 3 + 2] *= k; if (!k) { b.st[i] |= 16; tall.add(i); } }
  for (const [x, y] of [[-97.7, 299.9], [-98.8, 307.4]]) { const i = at(x, y); if (i != null) bld.own.add(i); }   // patro nad podloubím má mapa podruhé
  ARC.forEach(([x, y, mx, my], j) => {
    const i = at(x, y); if (i == null || bld.arc.has(i) || b.base[i] > 0) return; const n = b.rl[bld.RI[i]], o = bld.RP[i], pt = k => [b.c[i * 2] / 100 + b.rp[(o + k % n) * 2] / 100, b.c[i * 2 + 1] / 100 + b.rp[(o + k % n) * 2 + 1] / 100];
    let e = -1, m = .5; for (let k = 0; k < n; k++) { const p = pt(k), q = pt(k + 1), d = Math.hypot((p[0] + q[0]) / 2 - mx, (p[1] + q[1]) / 2 - my); if (d < m) { m = d; e = k; } } if (e < 0) return;
    const p = pt(e), q = pt(e + 1), L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], sd = b.seed[i] & 255, att = tall.has(i), H = b.eave[i] / 100 - (att ? .95 : 0), g0 = Math.min(4.6, Math.max(3.75, H * .34)), F = Math.max(1, Math.round((H - 1 - g0) / 3.35)), n0 = Math.max(2, Math.round(L / 2.8));
    const s = {c: COL[(j * 5 + sd % 3) % 12], t: TRIM[sd % 3], n: n0, ar: Math.max(1, Math.round(L / 4.3)), F, g0, o: F > 1 ? sd % 3 : sd % 2, p: L > 8 && sd % 4 == 1 ? 1 : 0, band: F > 1 && sd % 2, rus: sd % 5 == 2, key: sd % 3 == 0, ...(att ? {g: sd % 2 ? 'wav' : 'att', gh: sd % 2 ? 1.05 : .95, gn: 0} : {}), ...LOOK.find(q => q[0] == x && q[1] == y)?.[2]}, hc = g0 - .4;
    const shops = (bld.shops.get(i) || []).filter(a => a[1] == e).map(a => ({j: a.j, t: a[2], k: bld.kd[a.j], r: a[3] * .618 % 1})); for (const a of shops) if (bld.sqI.size < 63) bld.sqI.set(a.j, a.q = bld.sqI.size + 1); if (shops.length) stalls(L, s.ar, shops);
    bld.arc.set(i, {e, hc, y: shopTop(s, H) + .08, aw: L / s.ar, at: new Map(shops.map(a => [a.j, a]))}); b.eave[i] = H * 100; b.fc[i] = s.c; b.st[i] = 1 | b.st[i] & 16;
    const party = [b.we[o + (e - 1 + n) % n] & 1, b.we[o + (e + 1) % n] & 1], nx = u[1], ny = -u[0], w = mix(hex(s.c), [.9, .88, .83], .25); sqr.far.push({p, nx, ny, L, s, party});
    const front = (K, z) => { z -= .05; K.frame(...p, ...q, z); house(K, L, H, s, sd, shops); K.frame(...q, q[0] - nx, q[1] - ny, z); cross(K, hc + .02, w, !party[1]); if (!party[0]) { K.frame(p[0] - nx * 3.7, p[1] - ny * 3.7, ...p, z); cross(K, hc + .02, w, true); } };
    front.near = .35; out.push([{A: p, u, box: [0, L, -6, 0], at: [.5, L / 2, L - .5], solid: []}, front]);
  });
  return out;
}
export default [];
