// Zemědělská a technologická fakulta: čtyři pavilony spojené halou a krčky, blok s větracími stroji na střeše. Půdorysy, výšky a střechy podle mapy, výškopisu a leteckého snímku, členění zdí je odhad
import {M, hex, rect, frustum, xy} from '../kit.js';

// u podél jižní zdi jihozápadního pavilonu na východ, v na sever (d = -v); F(u0, v0, u1, v1) nastaví rám zdi, ven je vpravo od směru
const at = (K, S, z) => (u0 = 0, v0 = 0, u1 = 1, v1 = 0) => K.frame(...xy(S, u0, -v0), ...xy(S, u1, -v1), z);
const A = [-1786.5, 45.1], U = [.9701, .2425], SH = M.SHEET;
const wt = hex(0xbfc0bd), gy = hex(0x8c8e8d), dk = hex(0x33373b), ro = hex(0x9a9a96), wa = hex(0xb3aea2), gl = hex(0x34424d), og = hex(0xa85a3a);
const flat = (K, u0, u1, v0, v1, h, c, k = 0) => K.quad(K.w(u0, -v0, h), K.w(u1, -v0, h), K.w(u1, -v1, h), K.w(u0, -v1, h), K.n(0, 0, 1), c, k);
// zeď s okny jako face z kit.js, jen s vybranými semínky
const zed = (K, L, H, ws, {c, k = 0, h0 = -1, dp = -.25}, s = 0) => { K.prism([[0, h0], [L, h0], [L, H], [0, H]], ws.map(q => rect(q.u, q.y, q.w, q.h)), dp, 0, c, k, dk); ws.forEach((q, i) => K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, dp + .1, q.t ?? 0, sd(i * 5 + s), q.m)); };
const sides = (u0, v0, u1, v1) => [[u0, v0, u1, v0], [u1, v0, u1, v1], [u1, v1, u0, v1], [u0, v1, u0, v0]];
const SD = [0, 10, 18, 15, 34, 35, 50, 60, 58, 65, 84, 81, 100, 110, 101, 115, 134, 125, 150, 160, 147, 165, 184, 171, 200, 210, 189, 215, 234, 218, 250], sd = i => (SD[i % SD.length] + .5) / 255;   // semínka kancelářských oken: světlý rám, bez závěsů
const step = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);

const ZF = {A, u: U, box: [-24, 62, -84, 0], at: [5, 25, 50], solid: []};
const T = [41.9, 25.2, 73.7, 57.1];   // vysoký pavilon
// přízemní pavilon s převislou střechou; a = 0 dvorek uprostřed, 1 skleněný jehlan
function pavilon(K, F, u0, v0, a, door) {
  const S = 32.3, u1 = u0 + S, v1 = v0 + S, H = 3.45, R = 4.1, n = 9, w = S / n, cu = u0 + S / 2, cv = v0 + S / 2, e = 5.1;
  sides(u0, v0, u1, v1).forEach((f, j) => {
    F(...f); zed(K, S, H, Array.from({length: n}, (_, i) => j == door && i == 4 ? {u: (i + .5) * w, y: .05, w: 2.6, h: 2.75, t: 2, m: 2} : {u: (i + .5) * w, y: .95, w: 2.9, h: 1.85, m: 2}), {c: wa}, j * 7 + a * 3 + (v0 | 0));
    K.box(-.9, S + .9, -.4, .9, H, R + .1, wt, SH); for (let i = 0; i <= n; i++) K.box(i * w - .16, i * w + .16, 0, .22, -1, H, gy, 0, false);
    if (j == door) K.box(S / 2 - 1.8, S / 2 + 1.8, .2, 2.2, -.3, .06, gy);
  });
  F(); for (const q of [[u0 - .9, u1 + .9, v0 - .9, cv - e], [u0 - .9, u1 + .9, cv + e, v1 + .9], [u0 - .9, cu - e, cv - e, cv + e], [cu + e, u1 + .9, cv - e, cv + e]]) flat(K, ...q, R + .11, ro);
  for (const [x, y] of [[6, 7], [25, 6.5], [7.5, 26], [24, 25.5], [16, 27]]) K.box(u0 + x - .35, u0 + x + .35, -v0 - y - .35, -v0 - y + .35, R + .1, R + .75, gy, SH, false);
  if (a) {
    F(); K.box(cu - e - .1, cu + e + .1, -cv - e - .1, -cv + e + .1, R, R + .4, wt, SH, false); frustum(K, [cu - e, cu + e, -cv - e, -cv + e], R + .4, e - .05, R + 2.4, gl, SH);
    // příčky jehlanu jdou od okapu k nároží
    const h = t => R + .43 + 2 * t; for (const s of [-1, 1]) for (let i = -3; i <= 3; i++) { const x = i * e / 4, t = 1 - Math.abs(i) / 4, r = e * (1 - t); K.limb([cu + x, -cv + s * e, h(0)], [cu + x, -cv + s * r, h(t)], .035, .035, wt, SH, 3); K.limb([cu + s * e, -cv + x, h(0)], [cu + s * r, -cv + x, h(t)], .035, .035, wt, SH, 3); }
    for (const s of [-1, 1]) for (const t of [-1, 1]) K.limb([cu + s * e, -cv + t * e, h(0)], [cu, -cv, h(1)], .07, .07, wt, SH, 4);
  } else for (const [a0, b0, a1, b1] of sides(cu - e, cv - e, cu + e, cv + e)) { F(a1, b1, a0, b0); zed(K, 2 * e, R + .1, [0, 1, 2].map(i => ({u: (i + .5) * e * 2 / 3, y: .7, w: 2.7, h: 2.2, m: 2})), {c: wa, h0: -.6, dp: -.25}); }
}
function fakulta(K, z) {
  const F = at(K, ZF, z);
  pavilon(K, F, -7, -.4, 0, 0); pavilon(K, F, -22.3, 48.8, 1, 3); pavilon(K, F, 26.9, 65.05, 1, 1);
  // hala mezi pavilony s devíti světlíky a prosklené krčky
  const h = 3.7; for (const [f, n] of [[[15.5, 37.9, 36.7, 37.9], 7], [[36.7, 37.9, 36.7, 58.8], 7], [[36.7, 58.8, 15.5, 58.8], 7], [[15.5, 58.8, 15.5, 37.9], 7]]) { const l = F(...f), w = l / n; zed(K, l, h, step(0, l, n).slice(1).map(u => ({u: u - w / 2, y: .35, w: w - .4, h: 2.55, m: 1})), {c: wa, h0: -1, dp: -.2}); K.box(-.3, l + .3, -.35, .3, h - .5, h + .15, wt, SH); }
  F(); flat(K, 15.3, 36.9, 37.7, 59, h + .1, ro); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const u = 21.1 + i * 5, v = 43.3 + j * 5; K.box(u - 1.7, u + 1.7, -v - 1.7, -v + 1.7, h, h + .55, gy, SH, false); frustum(K, [u - 1.6, u + 1.6, -v - 1.6, -v + 1.6], h + .55, 1.1, h + .95, gl, SH); }
  for (const [a, b, c, d, y] of [[33.6, 58.8, 36.9, 65.1, 1], [10, 55.7, 15.6, 58.8, 0], [15.4, 31.8, 18.6, 38, 1], [36.6, 37.9, 42, 41.2, 0]]) {
    for (const f of y ? [[c, b, c, d], [a, d, a, b]] : [[a, b, c, b], [c, d, a, d]]) { const l = F(...f), n = Math.round(l / 1.5); zed(K, l, 2.95, step(0, l, n).slice(1).map(u => ({u: u - l / n / 2, y: .3, w: l / n - .14, h: 2.35, m: 0})), {c: dk, k: SH, h0: -1, dp: -.1}); K.box(0, l, -.2, .15, 2.85, 3.15, wt, SH); } F(); flat(K, a, c, b, d, 3.12, ro); }
  // vysoký pavilon: vodorovné pásy, dvě dvojice svislých zářezů na každé straně a ustoupená nástavba se světlíkem
  const H = 18.9, fh = H / 6, G = [[0, 5.4], [6.6, 8.5], [9.7, 21.2], [22.4, 24.2], [25.4, 31.8]];
  sides(...T).forEach((f, j) => {
    const L = F(...f); K.quad(K.w(0, 0, -1), K.w(L, 0, -1), K.w(L, 0, H), K.w(0, 0, H), K.n(0, 1, 0), gy, 0);
    for (let i = 0; i < 6; i++) { const y = i * fh; G.forEach(([a, b], g) => { const e = g == 4 ? L : b, n = Math.max(1, Math.round((e - a) / 2.9)), w = (e - a) / n; if (j == 1 && i == 0 && g == 2) { for (let k = 0; k < n; k++) K.glass(a + (k + .5) * w, .05, w, 2.7, .04, k == 1 || k == 2 ? 2 : 3, sd(k * 3), 1); K.box(a, e, 0, .5, 2.75, fh, wt); return; }
      K.box(a, e, 0, .5, i ? y - .35 : -1, y + 1, wt, 0, i > 0); for (let k = 0; k < n; k++) K.glass(a + (k + .5) * w, y + 1, w, 1.8, .05, 0, sd(k * 7 + i * 5 + j * 11 + g * 3), 2); for (let k = 1; k < n; k++) K.box(a + k * w - .07, a + k * w + .07, .04, .2, y + 1, y + 2.8, gy, SH, false); }); }
    for (const [a, b] of G) { const e = b > 31 ? L : b; K.box(a, e, 0, .5, H - .35, H + .55, wt); } for (const u of [5.4, 6.4, 8.5, 9.5, 21.2, 22.2, 24.2, 25.2]) K.box(u, u + .2, 0, .8, -1, H + .55, wt, 0, false);
    if (j == 1) { K.box(10.5, 20.5, .4, 3.4, 2.85, 3.1, wt, SH); for (const u of [11, 20]) K.box(u - .1, u + .1, 3, 3.2, -1, 2.85, gy, SH, false); K.box(10.5, 20.5, .3, 3.6, -.6, .05, gy); K.box(13.6, 17.4, 3.6, 9.5, -.6, -.02, gy); }
  });
  F(); flat(K, T[0], T[2], T[1], T[3], H, ro); const a = 49, b = 67, c = 33, d = 50.5, h2 = H + 4.3;
  for (const f of sides(a, c, b, d)) { const l = F(...f); zed(K, l, h2, step(0, l, 6).slice(1).map(u => ({u: u - l / 12, y: H + 1.3, w: l / 6 - .5, h: 1.3, m: 1})), {c: gy, k: SH, h0: H, dp: -.15}); K.box(-.1, l + .1, -.3, .1, h2, h2 + .2, wt, SH); }
  F(); flat(K, a, b, c, d, h2 + .02, ro); K.box(54, 62, -45, -39, h2, h2 + .7, wt, SH, false); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) K.box(54.25 + i * 1.95, 55.9 + i * 1.95, -41.85 - j * 3, -39.3 - j * 3, h2 + .7, h2 + .78, gl, SH, false);
  for (const [u, v] of [[45, 40], [45, 47], [70, 36], [70, 49], [58, 54]]) K.box(u - .5, u + .5, -v - .5, -v + .5, H, H + .9, gy, SH, false);
}

// blok u Studentské: dům z mapy s rovnou střechou, na ní dvě oranžové klece s větracími stroji; skleník u silničky stejně tak
const pt = (u, v) => [A[0] + U[0] * u - U[1] * v, A[1] + U[1] * u + U[0] * v];
const VZ = {A, u: U, box: [0, 0, 0, 0], at: [62, 70, 79], solid: [], flat: [[...pt(70.1, -27.6), 12], [...pt(-50.7, 33), 3.4], [...pt(77.8, 14.3), 2.8]]};
function strojovny(K, z) {
  const F = at(K, VZ, z), h = 11.6, H = 15.2;
  for (const [u0, u1, v0, v1, m] of [[69.1, 78, -25.1, -12.4, 1], [66.2, 77.6, -51.4, -39.4, 2]]) {
    for (const f of sides(u0, v0, u1, v1)) { const l = F(...f), n = Math.round(l / 1.1); for (let i = 0; i < n; i++) K.box(i * l / n - .06, i * l / n + .06, -.06, .06, h, H, og, SH, false); for (const y of [12.5, 13.8, H - .15]) K.box(0, l, -.1, .1, y, y + .15, og, SH); K.box(0, l, -.03, .03, 12.65, 13.4, og, SH); }
    F(); for (let i = 0; i < m; i++) { const u = u0 + (u1 - u0) * (i + 1) / (m + 1); K.box(u - .9, u + .9, -v1 + 1.5, -v0 - 1.5, h, 14, gy, SH, false); for (let v = v0 + 2.5; v < v1 - 2; v += 2.4) K.lathe(u, -v, 14, [[.6, 0], [.6, .35], [0, .3]], 10, dk, SH); }
  }
  F(); K.box(61.9, 72, 56.4, 60, h, 14.2, gy, SH, false); for (const [u, v] of [[64, -5], [73, -31], [71, -33], [75, -34], [66, -30]]) K.box(u - .4, u + .4, -v - .4, -v + .4, h, 13, gy, SH, false);
}

export default [[ZF, fakulta], [VZ, strojovny]];
