// Čtyři Dvory: novostavby Na Zlaté stoce a u Husovy třídy; půdorys a výšky podle výškopisu a leteckého snímku, členění průčelí je odhad
import * as T from 'three';
import {M, hex, rect, slope} from '../kit.js';

const wh = hex(0xc9c7c1), gy = hex(0x8b8a87), sd = hex(0xb3a995), dk = hex(0x3b3f43), st = hex(0x9b9fa1), rf = hex(0xa9a69f), gl = hex(0x74838a);
// semínka oken se světlým rámem: stejný výpočet jako ve shaderu skla
const fc = v => v - Math.floor(v), SEED = Array.from({length: 254}, (_, i) => i + 1).filter(v => { let x = fc(v * 123.34), y = fc(7.7 * 456.21); const d = x * (x + 45.32) + y * (y + 45.32); return fc((x + d) * (y + d)) < .7; }), sd1 = n => (SEED[Math.floor(Math.abs(n)) * 37 % SEED.length] + .5) / 255;
// od čtvrtého patra jsou okna bez ostění, zdola to není poznat a šetří to paměť
const wall = (K, L, H, ws, {c, h0}, s) => { K.prism([[0, h0], [L, h0], [L, H], [0, H]], ws.filter(q => q.y < 9).map(q => rect(q.u, q.y, q.w, q.h)), -.2, 0, c, M.PLA, c); ws.forEach((q, i) => K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, q.y < 9 ? -.1 : .02, q.t, sd1(s + i), q.m)); };
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
// vodorovná plocha nad mnohoúhelníkem ve skutečných souřadnicích
const flat = (K, q, h, c, up = 1) => { K.frame(0, 0, 1, 0, K.f.z); const w = ([x, y]) => K.w(x, -y, h), n = K.n(0, 0, up); for (const t of T.ShapeUtils.triangulateShape(q.map(p => new T.Vector2(...p)), [])) K.tri(...t.map(i => w(q[i])), n, c, M.PLA); };
// hranol z obrysu proti směru hodin: g výška přízemí, fl výška patra, skip strany bez oken, wide strany s francouzskými okny
function block(K, z, q, h0, H, {c = wh, base = gy, g = 0, fl = 3, skip = [], wide = [], shop = [], step = 3.3, old = 0} = {}) {
  q.forEach((a, i) => { const b = q[(i + 1) % q.length], L = K.frame(...a, ...b, z), n = skip.includes(i) || L < (shop.includes(i) ? 1.4 : 2.4) ? 0 : Math.max(1, Math.round((L - .8) / step)), v = L / (n || 1), ws = [], lo = [], W = wide.includes(i);
    for (let k = 0; k < n; k++) { const u = (k + .5) * v; for (let y = h0 + g, j = 0; y + fl < H + .3; y += fl, j++) { const big = !old && (W || (k + i) % 3 == 1); ws.push(big ? {u, y: y + .12, w: Math.min(2.2, v - .8), h: 2.25, t: 0, m: 2} : {u, y: y + .9, w: Math.min((k + i) % 3 ? 1.3 : 1.7, v - .7), h: 1.45, t: 0, m: (k + i) % 3 ? 1 : 2}); }
      if (g) lo.push(shop.includes(i) ? {u, y: .25, w: v - (v < 2.4 ? .3 : .6), h: g - 1, t: 3, m: 2} : {u, y: 1.2, w: 1.4, h: 1.2, t: 0, m: 1}); }
    if (g) wall(K, L, h0 + g, lo, {c: base, h0: h0 || -1.5}, i * 7 + L); wall(K, L, H, ws, {c, h0: h0 + g || -1.5}, i * 13 + L * 3);
    for (const o of ws) if (o.h < 2 && o.y < 9) K.box(o.u - o.w / 2 - .04, o.u + o.w / 2 + .04, -.1, .05, o.y - .05, o.y, st, M.SHEET, false);
    K.box(0, L, -.3, .04, H - .07, H, st, M.SHEET); K.quad(K.w(0, -.3, H - .5), K.w(L, -.3, H - .5), K.w(L, -.3, H), K.w(0, -.3, H), K.n(0, -1, 0), c); });
  flat(K, q, H - .45, rf);
}
// souvislý balkon podél lomené čáry p vysazený o o; plný bílý nebo skleněný líc
function band(K, z, p, o, h, c = wh, rail = null) {
  const N = p.slice(1).map((b, i) => { const l = len(p[i], b); return [(b[1] - p[i][1]) / l, (p[i][0] - b[0]) / l]; }), e = p.map((a, i) => { const m = N[Math.max(0, i - 1)], n = N[Math.min(N.length - 1, i)], k = o / (1 + m[0] * n[0] + m[1] * n[1]); return [a[0] + (m[0] + n[0]) * k, a[1] + (m[1] + n[1]) * k]; });
  for (let i = 0; i + 1 < p.length; i++) { const L = K.frame(...e[i], ...e[i + 1], z); K.box(0, L, -.08, 0, h - .16, h + (rail ? .04 : .95), c); if (rail) { K.box(0, L, -.05, -.02, h + .04, h + .92, rail, M.SHEET); K.box(0, L, -.07, .01, h + .92, h + .97, st, M.SHEET); } const q = [p[i], e[i], e[i + 1], p[i + 1]]; flat(K, q, h, rf); flat(K, q, h - .16, wh, -1); }
  for (const [a, b] of [[p[0], e[0]], [e[e.length - 1], p[p.length - 1]]]) { const L = K.frame(...a, ...b, z); K.box(0, L, -.05, .02, h - .16, h + .95, c); }
}
const door = (K, z, a, b, u) => { K.frame(...a, ...b, z); K.box(u - 1, u + 1, 0, .06, -.2, 2.75, dk, M.SHEET); K.glass(u, .08, 1.7, 2.5, .09, 2, sd1(u), 1); K.box(u - 1.5, u + 1.5, 0, 1.4, 2.9, 3.05, st, M.SHEET); };
const vents = (K, z, l, h) => { K.frame(0, 0, 1, 0, z); for (const [x, y, w, d, t] of l) K.box(x - w / 2, x + w / 2, -y - d / 2, -y + d / 2, h - .5, h + t, t > 1 ? gy : st, M.SHEET, false); };

// ---------- nárožní dům s oblým balkonem na východní straně ulice, v mapě chybí
const ND = {A: [-1268, 179.5], u: [.9748, .2234], box: [0, .01, 0, .01], at: [2, 12, 22], solid: [[1, 24, -10, -1], [4, 24, -15, -10], [7, 24, -20, -15], [9.5, 21, -26, -20], [12.5, 22, -31.5, -26], [16, 24, -39, -31.5], [23, 30, -13, -1]]};
function corner(K, z) {
  const SW = [[-1263.7, 207], [-1269.6, 186.5], [-1269.3, 183.2], [-1268, 181], [-1265.5, 180], [-1255, 182.5]], q = [...SW.slice(1, 5), [-1244, 185], [-1246.8, 197], [-1252.5, 199.3], [-1253, 207], SW[0]];
  block(K, z, q, 0, 16.4, {g: 3.4, fl: 3.2, wide: [3, 8], shop: [0, 1, 2, 3, 8], step: 3.6}); for (let i = 0; i < 4; i++) band(K, z, SW, 1.3, 3.4 + i * 3.2);
  block(K, z, [[-1244, 185], [-1238.6, 186.3], [-1241.3, 198.3], [-1246.8, 197]], 0, 13.2, {g: 3.4, fl: 3.2, skip: [3], c: sd});
  block(K, z, [[-1253, 207], [-1253, 213], [-1262.2, 213], [-1263.7, 207]], 0, 13.2, {g: 3.4, fl: 3.2, skip: [3], c: sd}); block(K, z, [[-1253, 213], [-1253, 221.5], [-1260.3, 221.5], [-1262.2, 213]], 0, 10, {g: 3.4, fl: 3.2, skip: [3], shop: [2]});
  door(K, z, [-1265.5, 180], [-1244, 185], 9);
  vents(K, z, [[-1257, 196, 2.4, 2.4, .5], [-1254, 191, 1.2, 1.2, .9], [-1261, 189, .7, .7, .8], [-1261, 200, .8, .8, .7]], 16.4);
}
// ---------- osmipatrový bílý dům naproti, s nízkou přístavbou a pobytovou terasou
const OD = {A: [-1323, 184], u: [1, 0], box: [15, 40, -26, 5], at: [1, 20, 36], gone: [[-1288.46, 181.6]], flat: [[-1379.1, 273.6, 3]], solid: [[21.7, 44.4, -33.4, -24], [24, 43, -24, -14], [30, 39.4, -14, -3.6]]};
function tower(K, z) {
  block(K, z, [[-1292, 187.6], [-1283.6, 187.6], [-1283.6, 210.8], [-1279.5, 210.8], [-1278.6, 217.8], [-1301.2, 217.3]], 0, 24.9, {g: 3.7, skip: [2], wide: [1], shop: [1, 3], step: 3.6});
  for (let i = 0; i < 7; i++) for (const a of [188.4, 196, 203.4]) band(K, z, [[-1283.6, a], [-1283.6, a + 6.6]], 1.5, 3.7 + i * 3, wh, gl);
  block(K, z, [[-1323.3, 199.5], [-1318.8, 183.9], [-1303, 188.5], [-1307.5, 204.4]], 0, 7.4, {g: 3.7, fl: 3.4, shop: [0, 1], c: wh, step: 3.9}); block(K, z, [[-1303, 188.5], [-1292.3, 191.2], [-1297.4, 207.3], [-1307.5, 204.4]], 0, 4.1, {fl: 3.8, wide: [0, 2], skip: [1, 3]});
  door(K, z, [-1283.6, 187.6], [-1283.6, 210.8], 11.6);
  vents(K, z, [[-1290, 208, 2.6, 2.2, 1.8], [-1289, 200, .9, .9, .8], [-1288, 194, .8, .8, .7], [-1293, 212, 1.4, .8, .7]], 24.9); vents(K, z, [[-1301, 199, 2.2, 1.4, .3], [-1304, 195, 1.6, 1.6, .2]], 4.1);
}
// ---------- blok mezi Husovou třídou a Čtyřmi Dvory: podnož, bytové věže a oblé nároží
const CD = {A: [-1274, 352], u: [1, 0], box: [24, 45, -48, -40], at: [2, 25, 50], solid: []}, VD = {A: [-1290, 405], u: [1, 0], box: [38, 43, -36, -31], at: [2, 12, 40], solid: []};
function south(K, z) {
  block(K, z, [[-1271.7, 407.4], [-1257.7, 351.3], [-1219.1, 361], [-1222.8, 375.8], [-1228.1, 374.6], [-1237.6, 412.7]], 0, 5.6, {fl: 4.6, shop: [], skip: [0, 4, 5], step: 4.2, c: gy});
  const w = [[-1264.8, 405], [-1256.3, 370.3], [-1239, 374.4], [-1247.2, 407.4]]; block(K, z, w, 5.2, 20.6, {wide: [0, 1], skip: [3]}); for (let i = 1; i < 5; i++) for (const t of [.04, .37, .7]) { const p = k => [w[0][0] + (w[1][0] - w[0][0]) * k, w[0][1] + (w[1][1] - w[0][1]) * k]; band(K, z, [p(t), p(t + .26)], 1.5, 5.2 + i * 3, wh, gl); }
  block(K, z, [[-1255.2, 365.4], [-1237.8, 369.6], [-1239, 374.4], [-1256.3, 370.3]], 5.2, 14.5, {wide: [0], skip: [2]});
  block(K, z, [[-1258.3, 407.6], [-1239.8, 407.6], [-1240, 422.6], [-1257.5, 416]], 0, 18.2, {g: 3.4, skip: [2]});
  block(K, z, [[-1240, 412.4], [-1224, 415.8], [-1223.5, 420], [-1214, 420.5], [-1207.5, 423], [-1202.5, 411.2], [-1197.1, 420.8], [-1192.7, 423.3], [-1201, 437.5], [-1240, 422.7]], 0, 16, {g: 3.4, shop: [7], skip: [5, 8, 9]});
  const r = [[-1204.2, 386], [-1188.8, 407.1], [-1187.8, 409], [-1187.8, 411], [-1189, 412.9], [-1190.8, 413.9], [-1193.1, 413.9], [-1197.1, 420.8]]; block(K, z, [...r, [-1202.5, 411.2], [-1215.5, 389.5]], 0, 18.9, {g: 3.6, shop: [0, 1, 2, 3, 4, 5], wide: [0], skip: [7], step: 3.6}); for (let i = 1; i < 5; i++) band(K, z, r.slice(1, 7), .7, 3.6 + i * 3, wh); block(K, z, [[-1211.6, 378.2], [-1208.7, 378.9], [-1204.2, 386], [-1215.5, 389.5]], 0, 10, {g: 3.6, skip: [2]});
  door(K, z, [-1204.2, 386], [-1188.8, 407.1], 13);
  vents(K, z, [[-1250, 390, 2.6, 2.6, 1.9], [-1252, 398, 1, 1, .9], [-1248, 380, 1, 1, .8], [-1254, 384, .8, 1.6, .7]], 20.6); vents(K, z, [[-1200, 402, 2, 1.6, 1.5], [-1204, 394, .9, .9, .8]], 18.9); vents(K, z, [[-1213, 428, 2.2, 2.2, 1.7], [-1226, 423, 1, 1, .8]], 16);
}
function north(K, z) {
  block(K, z, [[-1290.3, 438.9], [-1281.1, 405.9], [-1275.8, 407.3], [-1284.9, 440.4]], 0, 5.6, {fl: 4.6, step: 4.2, skip: [2], c: gy});
  block(K, z, [[-1284.9, 440.4], [-1275.8, 407.3], [-1265.2, 410.2], [-1270.8, 431.9], [-1262.5, 435.5], [-1265.2, 445.5]], 0, 17.6, {g: 5.6, wide: [0], skip: [3, 4]}); for (let i = 1; i < 4; i++) for (const t of [.05, .37, .69]) { const p = k => [-1284.9 + 9.1 * k, 440.4 - 33.1 * k]; band(K, z, [p(t), p(t + .26)], 1.5, 5.6 + i * 3, wh, gl); }
  block(K, z, [[-1262.5, 435.5], [-1256.9, 437.2], [-1248.5, 440.3], [-1240.6, 443.9], [-1226.9, 450.1], [-1224.8, 450.9], [-1216.7, 431.6], [-1201, 437.5], [-1212.6, 464.4], [-1230.3, 457.9], [-1265.2, 445.5]], 0, 20.3, {g: 5.3, shop: [7], wide: [4], skip: [6]});
  door(K, z, [-1201, 437.5], [-1212.6, 464.4], 14);
  vents(K, z, [[-1215, 445, 2.6, 2.4, 1.8], [-1219, 454, 1.2, 1.2, .9], [-1240, 449, 1.8, 1.2, .9], [-1252, 445, 1.2, 1.2, .8]], 20.3); vents(K, z, [[-1277, 425, 2.4, 2, 1.5], [-1272, 415, 1, 1, .8]], 17.6);
}
// ---------- patrový dům do pravého úhlu s taškovou valbou, výška okapu a hřebene z výškopisu
const LD = {A: [-1265.6, 92.6], u: [.9768, .214], box: [15, 30, -36, -22], at: [1, 9], solid: []};
function wings(K, z) {
  const q = [[-1265.6, 92.6], [-1255.1, 94.9], [-1261.2, 122.4], [-1216.9, 132.4], [-1219.2, 143], [-1274, 130.4]], H = 5.3, c = hex(0xc9bfa8), t = hex(0xa85f40), R1 = [-1261.5, 99], R2 = [-1267.6, 126.4], R3 = [-1218, 137.7];
  block(K, z, q, 0, H, {fl: 2.7, old: 1, c, skip: [3], step: 3.5}); door(K, z, q[1], q[2], 13);
  const e = q.map((a, i) => { const p = q[(i + 5) % 6], n = q[(i + 1) % 6], l = len(p, a), m = len(a, n), g = [(a[1] - p[1]) / l, (p[0] - a[0]) / l], h = [(n[1] - a[1]) / m, (a[0] - n[0]) / m], k = .5 / (1 + g[0] * h[0] + g[1] * h[1]); return [a[0] + (g[0] + h[0]) * k, a[1] + (g[1] + h[1]) * k]; });
  K.frame(0, 0, 1, 0, z); const E = i => [e[i][0], -e[i][1], H - .1], R = p => [p[0], -p[1], 8.7], S = (...p) => slope(K, p, t, M.TILE), r3 = [R3[0] + .5, R3[1] + .1];
  S(E(5), E(0), R(R1), R(R2)); S(E(0), E(1), R(R1)); S(E(1), E(2), R(R2), R(R1)); S(E(2), E(3), R(r3), R(R2)); S(E(4), E(5), R(R2), R(r3));
  K.tri(K.w(q[3][0], -q[3][1], H - .1), K.w(q[4][0], -q[4][1], H - .1), K.w(R3[0], -R3[1], 8.65), K.n(1, 0, 0), c, M.PLA);
  e.forEach((a, i) => { if (i == 3) return; const L = K.frame(...a, ...e[(i + 1) % 6], z); K.box(-.06, L + .06, -.02, .12, H - .2, H - .06, st, M.SHEET); K.quad(K.w(0, 0, H - .12), K.w(L, 0, H - .12), K.w(L, -.6, H - .12), K.w(0, -.6, H - .12), K.n(0, 0, -1), wh); });
  K.frame(0, 0, 1, 0, z); for (const [x, y] of [[-1264.4, 111], [-1240, 132.3]]) { K.box(x - .5, x + .5, -y - .4, -y + .4, 7.5, 9.7, hex(0x9a6a55), M.BRICK); K.box(x - .58, x + .58, -y - .48, -y + .48, 9.7, 9.85, st); }
}
export default [[LD, wings], [ND, corner], [OD, tower], [CD, south], [VD, north]];
