// Riegrova ulice: čp. 7 (tmavě červený), 9 (bílý s lodžií), 13 (secesní s dvěma arkýři) a 8 (žlutý nárožní s věžičkou). Průčelí podle fotografií, dvory a boky odhad.
import {M, hex, mix, arch, rect, slope, site} from '../kit.js';

const dk = hex(0x2c2d2e), pipe = hex(0x4a4542), gl = hex(0x86888a), tile = hex(0x9a5540);
// kvádr na zdi: u drobných jen plochy, které jsou z ulice vidět
function box(K, u0, u1, d0, d1, h0, h1, c, k = 0) {
  const e = d1 - Math.max(d0, 0), H = h1 - h0, U = u1 - u0; if (d0 <= -.4 || Math.max(H, U, d1 - d0) > 8) return K.box(u0, u1, d0, d1, h0, h1, c, k, e > .2); const w = (u, d, h) => K.w(u, d, h), n = (a, b, g) => K.n(a, b, g), q = (...p) => K.quad(...p, c, k);
  q(w(u0, d1, h0), w(u1, d1, h0), w(u1, d1, h1), w(u0, d1, h1), n(0, 1, 0)); if ((e > .13 || H < U && e > .07) && (U > .5 || h0 < 4)) q(w(u0, d0, h1), w(u0, d1, h1), w(u1, d1, h1), w(u1, d0, h1), n(0, 0, 1)); if (e > .32) q(w(u0, d0, h0), w(u1, d0, h0), w(u1, d1, h0), w(u0, d1, h0), n(0, 0, -1));
  if (e > .13 || H >= U && e > .07) { q(w(u0, d0, h0), w(u0, d1, h0), w(u0, d1, h1), w(u0, d0, h1), n(-1, 0, 0)); q(w(u1, d0, h0), w(u1, d0, h1), w(u1, d1, h1), w(u1, d1, h0), n(1, 0, 0)); }
}
const plate = (K, u, h, w, H, d, c) => K.quad(K.w(u - w / 2, d, h), K.w(u + w / 2, d, h), K.w(u + w / 2, d, h + H), K.w(u - w / 2, d, h + H), K.n(0, 1, 0), c);
const knob = (K, u, d, h, r, c) => K.lathe(u, d, h, [[0, -r], [r, 0], [0, r * 1.2]], 5, c, 0);
// římsa podle křivky p, tloušťka t
const rim = (K, p, t, d0, d1, c) => { for (let i = 0; i + 1 < p.length; i++) { const [a, b] = p[i], [u, v] = p[i + 1], l = Math.hypot(u - a, v - b), W = (x, d, y) => K.w(x, d, y), n = s => K.n(s * (b - v) / l, 0, s * (u - a) / l); K.quad(W(a, d1, b - t), W(u, d1, v - t), W(u, d1, v), W(a, d1, b), K.n(0, 1, 0), c); K.quad(W(a, d0, b), W(u, d0, v), W(u, d1, v), W(a, d1, b), n(1), c); K.quad(W(a, d0, b - t), W(u, d0, v - t), W(u, d1, v - t), W(a, d1, b - t), n(-1), c); } };
// zadní zeď: okna jen v líci
const back = (K, L, H, hs, n, c) => { K.prism([[0, -1.5], [L, -1.5], [L, H], [0, H]], [], 0, 0, c); for (const h of hs) for (let i = 0; i < n; i++) K.glass((i + .5) * L / n, h, 1.15, 1.75, .02, 0, (i * .377 + h * .13) % 1, 2); };
// semínka oken, kterým shader ve square.js dá bílý rám
const WHITE = [7, 124, 60, 203, 84, 167, 28, 228, 106, 45, 188, 146, 72].map(v => (v + .5) / 255);
// stěna s okny {u, y, w, h, r oblouk, t druh skla, m členění}
const holes = ws => ws.map(q => q.r ? arch(q.u, q.y, q.w, q.h - q.r, q.r, 6) : rect(q.u, q.y, q.w, q.h));
function wall(K, a, b, h0, h1, ws, c, k = 0, d = 0, t = 5, dp = -.28, rev = c) {
  K.prism([[a, h0], [b, h0], [b, h1], [a, h1]], holes(ws), dp, d, c, k, rev);
  ws.forEach((q, i) => K.glass(q.u, q.y - .03, q.w + .06, q.h + .06, dp + .08, q.t ?? t, (q.t ?? t) ? (i * .377 + a * .13 + 1 + h0 * .07) % 1 : WHITE[(i * 5 + Math.round(h0 * 3 + a * 7) + 20) % 13], q.m ?? 2));
}
// šambrána kolem okna a parapet
const ring = (K, q, c, f = .15, d = .08, s = 1) => {
  const n = q.r ? 6 : 0, a = q.w / 2, o = e => [[q.u - a - e, q.y], ...(n ? Array.from({length: n + 1}, (_, i) => { const x = Math.PI * (1 - i / n); return [q.u + Math.cos(x) * (a + e), q.y + q.h - q.r + Math.sin(x) * (q.r + e)]; }) : [[q.u - a - e, q.y + q.h + e], [q.u + a + e, q.y + q.h + e]]), [q.u + a + e, q.y]], A = o(0), B = o(f);
  for (let i = 0; i + 1 < A.length; i++) { const [p, r, x, y] = [A[i], A[i + 1], B[i], B[i + 1]], l = Math.hypot(y[0] - x[0], y[1] - x[1]); K.quad(K.w(p[0], d, p[1]), K.w(r[0], d, r[1]), K.w(y[0], d, y[1]), K.w(x[0], d, x[1]), K.n(0, 1, 0), c); if (d > .09) K.quad(K.w(x[0], 0, x[1]), K.w(y[0], 0, y[1]), K.w(y[0], d, y[1]), K.w(x[0], d, x[1]), K.n((x[1] - y[1]) / l, 0, (y[0] - x[0]) / l), c); }
  if (s) box(K, q.u - a - f - .07, q.u + a + f + .07, 0, d + .12, q.y - .14, q.y, c);
};
const band = (K, a, b, l, c, d0 = 0) => { for (const [h0, h1, d] of l) box(K, a, b, d0, d, h0, h1, c); };
// prohnutá nadokenní římsa: a poloviční šířka, r vzepětí
const hat = (K, u, h, a, r, c, d = .3) => { const p = [[-a, 0], [-a * .68, .05], [-a * .4, r], [a * .4, r], [a * .68, .05], [a, 0]]; for (let i = 0; i < 5; i++) { const [x, y] = p[i], [v, w] = p[i + 1], l = Math.hypot(v - x, w - y), n = s => K.n(s * (y - w) / l, 0, s * (v - x) / l), W = (a, b, e) => K.w(u + a, e, h + b); K.quad(W(x, y, d), W(v, w, d), W(v, w + .15, d), W(x, y + .15, d), K.n(0, 1, 0), c); K.quad(W(x, y, 0), W(v, w, 0), W(v, w, d), W(x, y, d), n(-1), c); } };
// štukový reliéf: kartuše s křídly
const orn = (K, u, h, a, b, c, d = .1, d0 = 0) => { const p = [[-1, .1], [-.42, -.3], [0, -1], [.42, -.3], [1, .1], [.36, .5], [0, 1], [-.36, .5]], t = K.w(u, d0 + d * 1.7, h); for (let i = 0; i < 8; i++) { const [x, y] = p[i], [v, w] = p[(i + 1) % 8], X = (x + v) / 2, Y = (y + w) / 2, l = Math.hypot(X, Y, .8); K.tri(K.w(u + x * a, d0, h + y * b), K.w(u + v * a, d0, h + w * b), t, K.n(X / l, .8 / l, Y / l), c); } };
const bal = (K, a, b, d, h, H, n, c) => { for (let i = 0; i < n; i++) K.lathe(a + (i + .5) * (b - a) / n, d, h, [[.05, 0], [.11, H * .3], [.045, H]], 3, c, 0, Math.PI / 6); };
// zadní a boční zdi a střecha podle řezu p = [[d, výška], …] od průčelí dozadu
function shell(K, F, L, p, c, rc, rk, over = .5) {
  const D = -p[p.length - 1][0], H = p[p.length - 1][1], s = f => [[f(0), -1.5], [f(D), -1.5], ...p.slice().reverse().map(([d, h]) => [f(-d), h])], side = q => { for (let i = 2; i < q.length; i++) { const v = j => K.w(q[j % q.length][0], 0, q[j % q.length][1]); K.tri(v(1), v(i), v(i + 1), K.n(0, 1, 0), c); } };
  F(L, 0, L, -D); side(s(u => u)); F(0, -D, 0, 0); side(s(u => D - u));
  F(L, -D, 0, -D); back(K, L, H, [1, 4.2, 7.4], Math.round(L / 3.2), c);
  F(0, 0, L, 0); const q = [[over, p[0][1] - .02], ...p.slice(1, -1), [-D - .3, H - .1]]; for (let i = 1; i < q.length; i++) slope(K, [[0, ...q[i - 1]], [L, ...q[i - 1]], [L, ...q[i]], [0, ...q[i]]], rc, rk);
}
// hranol nad lomeným půdorysem (arkýř), jen boky a volitelně vršek a spodek
function prow(K, F, P, h0, h1, c, top = 0, bot = 0) {
  for (let i = 0; i + 1 < P.length; i++) { const l = F(...P[i], ...P[i + 1]); K.quad(K.w(0, 0, h0), K.w(l, 0, h0), K.w(l, 0, h1), K.w(0, 0, h1), K.n(0, 1, 0), c); }
  F(0, 0, 1, 0); for (const [on, h, s] of [[top, h1, 1], [bot, h0, -1]]) if (on) for (let i = 1; i + 1 < P.length; i++) K.tri(K.w(...P[0], h), K.w(...P[i], h), K.w(...P[i + 1], h), K.n(0, 0, s), s > 0 ? c : mix(c, [0, 0, 0], .2));
}

// ---------- čp. 7
const S7 = {A: [71.8, 434.1], u: [.98545, -.16995], box: [2, 7, -12, -4], at: [1, 4.5, 8], solid: []};
function dum7(K, z) {
  const F = site(K, S7, z), L = 8.83, r = hex(0x7e5650), t = hex(0x754e47), g = hex(0x6fc24f), gy = hex(0x77787a), br = hex(0x3b2a26), E = 12.35;
  shell(K, F, L, [[0, E], [-5.2, 15.6], [-16.3, 10.4]], hex(0xa87a70), tile, M.TILE, .72);
  // obchod
  wall(K, 0, L, -1.5, 3.2, [{u: 1.12, y: 0, w: 1.6, h: 2.95, t: 2}, {u: 4.17, y: .55, w: 1.95, h: 2.4, t: 1, m: 1}, {u: 7.45, y: .55, w: 1.75, h: 2.4, t: 1, m: 1}], gy, 0, 0, 5, -.28, br);
  for (const u of [4.17, 7.45]) K.prism(rect(u, .5, 2.05, 2.5), [arch(u, .62, 1.55, 1.75, .4, 6)], -.18, .06, br);
  for (const u of [.13, 2.12, 2.97, 5.4, 6.3, 8.68]) K.lathe(u, .22, 0, [[.1, 0], [.1, 3.1]], 5, gl, 0);
  for (const [a, b] of [[2.24, 2.85], [5.52, 6.18]]) box(K, a, b, 0, .14, .4, 2.95, g);
  box(K, .02, L - .02, 0, .42, 3.1, 3.9, g); box(K, 1.5, 1.62, .42, 1.05, 3.05, 3.95, hex(0xd0a040));
  // první patro
  const W = [1.3, 3.7, 5.1, 7.5], q = W.map(u => ({u, y: 4.75, w: 1.05, h: 1.95})), v = W.map(u => ({u, y: 8.8, w: 1.05, h: 1.95, r: .5}));
  wall(K, 0, L, 3.2, 8.6, q, r, M.BOSS, 0, 0); wall(K, 0, L, 8.6, E - .1, v, r, 0, 0, 0);
  for (const a of q) ring(K, a, t, .16, .1, 0);
  for (const [u, a] of [[1.3, .88], [4.4, 1.6], [7.5, .88]]) { box(K, u - a, u + a, 0, .34, 4.58, 4.74, t); bal(K, u - a + .22, u + a - .22, .2, 3.9, .68, a > 1 ? 7 : 4, t); for (const e of [-1, 1]) { box(K, u + e * (a - .13) - .12, u + e * (a - .13) + .12, 0, .3, 3.9, 4.58, t); box(K, u + e * (a - .17) - .12, u + e * (a - .17) + .12, 0, .2, 6.95, 7.4, t); } hat(K, u, 7.4, a + .08, a > 1 ? .5 : .32, t, .36); orn(K, u, 7.2, a * .62, a > 1 ? .5 : .36, t, .14); }
  // hlavičky pod římsou, druhé patro
  band(K, 0, L, [[8.5, 8.62, .3], [8.62, 8.76, .4], [8.05, 8.12, .06]], t); for (let i = 0; i < 13; i++) box(K, .12 + i * .69, .34 + i * .69, 0, .24, 8.14, 8.5, t);
  for (const a of v) { ring(K, a, t, .17, .12, 0); box(K, a.u - .11, a.u + .11, 0, .24, 10.7, 11.12, t); for (const e of [-1, 1]) box(K, a.u + e * .68 - .13, a.u + e * .68 + .13, 0, .18, 10.05, 10.32, t); plate(K, a.u, 11.25, .7, .22, .03, dk); }
  for (const u of [.3, 2.5, 6.3, 8.53]) { box(K, u - .26, u + .26, 0, .07, 8.95, 11.05, r); orn(K, u, 10.6, .27, .42, t, .1, .07); K.prism([[u - .1, 10.1], [u, 9.55], [u + .1, 10.1]], [], .07, .13, t); for (const e of [-.16, .16]) box(K, u + e - .1, u + e + .1, 0, .34, 11.1, 11.68, t); }
  band(K, 0, L, [[11.05, 11.12, .1], [11.66, 11.82, .4], [11.82, 12.05, .56], [12.05, E, .74]], r);
  // atika
  box(K, 2.6, 6.2, -.45, .1, E, 13.15, r); box(K, 2.5, 6.3, -.45, .2, 13.15, 13.3, t); for (const u of [2.85, 5.95]) box(K, u - .28, u + .28, -.45, .2, E, 13.45, r); orn(K, 4.4, 12.8, 1.1, .22, t, .07, .1);
  K.limb([L - .1, .3, 12], [L - .1, .12, 11.3], .05, .05, tile, 0, 3); box(K, L - .15, L - .05, .02, .12, 3.9, 11.3, tile, 0, false);
}

// ---------- čp. 9
const S9 = {A: [80.5, 432.3], u: [.98558, -.16924], box: [2, 8, -12, -4], at: [1, 5, 9], solid: []};
function dum9(K, z) {
  const F = site(K, S9, z), L = 10.03, E = 15.2, w = hex(0xbfbcb1), t = hex(0xc3c0b6), s = hex(0xb5ad9c), sl = hex(0x43474a), gn = hex(0x35513a), m = 5.02;
  shell(K, F, L, [[0, E], [-.9, 16.7], [-4.2, 17.4], [-16.2, 14.2]], hex(0xb79a90), sl, M.SEAM, .7);
  // přízemí s rustikou
  const g = [1.54, 4.05, 5.98].map(u => ({u, y: 1.75, w: 1, h: 2, r: .48})), door = {u: 8.52, y: 0, w: 1.5, h: 3.65, r: .72, t: 2};
  wall(K, 0, L, -1.5, 4.7, [...g, door], s, M.BOSS, 0, 5, -.35); band(K, 0, 7.6, [[1.5, 1.68, .16], [.95, 1.05, .1]], s); box(K, 0, 7.55, 0, .07, -1.5, .95, s, M.STONE);
  for (const a of [...g, door]) { ring(K, {...a, y: Math.max(a.y, .02)}, s, .22, .1, 0); K.prism([[a.u - .14, a.y + a.h - .05], [a.u + .14, a.y + a.h - .05], [a.u + .3, 4.6], [a.u - .3, 4.6]], [], 0, .2, s); } for (const e of [-1, 1]) box(K, 8.52 + e * .37 - .34, 8.52 + e * .37 + .34, -.26, -.2, .05, 2.1, gn, 0, false); for (const u of [4.05, 5.98]) plate(K, u, .2, .6, .5, .09, dk);
  band(K, 0, L, [[4.68, 4.8, .14], [4.8, 4.94, .24]], s);
  // patra a rizalit
  const a1 = [1.54, 8.52].map(u => ({u, y: 5.8, w: 1.08, h: 2.25})), b1 = [4.05, 5.98].map(u => ({u, y: 5.1, w: 1, h: 2.95})), a2 = [1.54, 8.52].map(u => ({u, y: 10.35, w: 1.12, h: 2.15, r: .55})), b2 = [4.05, 5.98].map(u => ({u, y: 10.35, w: 1.15, h: 1.85}));
  wall(K, 0, L, 4.7, 13.9, [...a1, ...a2], w, M.BOSS); wall(K, 2.75, 7.28, 4.7, 13.9, [...b1, ...b2], w, 0, .27, 5, .01);
  for (const q of a1) { ring(K, q, t, .22, .1, 0); box(K, q.u - .92, q.u + .92, 0, .3, 5.6, 5.76, t); bal(K, q.u - .55, q.u + .55, .14, 4.94, .66, 5, t); for (const e of [-1, 1]) { box(K, q.u + e * .72 - .16, q.u + e * .72 + .16, 0, .24, 4.94, 5.6, t); box(K, q.u + e * .66 - .13, q.u + e * .66 + .13, 0, .22, 8.2, 8.5, t); K.prism([[q.u + e * .1, 8.95], [q.u + e * .85, 8.95], [q.u + e * .42, 9.45], [q.u + e * .3, 9.75], [q.u + e * .12, 9.6]], [], .05, .26, t); knob(K, q.u + e * .24, .2, 9.85, .12, t); } orn(K, q.u, 8.42, .5, .16, t, .1); box(K, q.u - .95, q.u + .95, 0, .36, 8.72, 8.9, t); box(K, q.u - .9, q.u + .9, 0, .06, 8.9, 10, t); }
  for (const q of a2) { ring(K, q, t, .25, .12, 0); K.prism([[q.u - .1, 12.45], [q.u + .1, 12.45], [q.u + .17, 12.95], [q.u - .17, 12.95]], [], .1, .26, t); for (const e of [-1, 1]) box(K, q.u + e * .72 - .17, q.u + e * .72 + .17, 0, .2, 11.65, 11.95, t); orn(K, q.u, 13.4, .85, .2, t, .08); }
  for (const [a, b] of [[0, .8], [2.28, 2.75], [7.28, 7.78], [9.26, L]]) box(K, a, b, 0, .07, 11.7, 11.9, t); band(K, 0, L, [[10.05, 10.22, .2], [13.02, 13.1, .12]], t);
  for (const u of [3.1, 4.95, 5.1, 6.92]) box(K, u - .14, u + .14, .27, .4, 10.3, 12.4, t, 0, false); orn(K, m, 11.6, .3, .75, t, .1, .4); box(K, 2.95, 7.08, .27, .48, 12.38, 12.52, t); orn(K, m, 12.75, 1.7, .22, t, .08, .27);
  for (let i = 0; i < 7; i++) box(K, 2.86 + i * .68, 3.1 + i * .68, .27, .62, 13.05, 13.85, t); for (let i = 0; i < 6; i++) orn(K, 3.32 + i * .68, 13.45, .17, .17, t, .05, .27);
  band(K, 0, L, [[13.85, 14.1, .3], [14.1, 14.5, .5], [14.5, 14.85, .62], [14.85, E, .78]], t); band(K, 2.7, 7.33, [[13.85, 14.1, .62], [14.1, 14.5, .78], [14.5, 14.85, .9], [14.85, E + .02, 1.05]], t); box(K, 0, L, .74, .86, E - .12, E + .02, sl, 0);
  // lodžie na klenutých krakorcích
  const A = 3, B = 7.04, D = 1.25, ar = u => Array.from({length: 7}, (_, i) => [u - Math.cos(i / 6 * Math.PI) * .72, 3.95 + Math.sin(i / 6 * Math.PI) * .6]);
  K.prism([[A, 4.75], [A, 3.95], ...ar(4.05), ...ar(5.99), [B, 3.95], [B, 4.75]], [], 0, .85, s); for (const u of [3.17, m, 6.87]) K.lathe(u, .2, 3.2, [[0, 0], [.16, .2], [.32, .8]], 6, s, 0);
  band(K, A - .1, B + .1, [[4.7, 4.86, D + .05], [4.86, 5, D + .15]], t); box(K, A, B, D - .2, D, 5, 5.72, t); band(K, A - .06, B + .06, [[5.72, 5.86, D + .08]], t, D - .28); for (const u of [A, B - .2]) { box(K, u, u + .2, .27, D - .2, 5, 5.72, t); box(K, u - .05, u + .25, .27, D - .2, 5.72, 5.86, t); }
  const cx = [A + .2, 4.38, 5.66, B - .2]; for (const u of cx) box(K, u - .19, u + .19, D, D + .05, 5, 5.72, t, 0, false); for (const u of [3.8, 6.24]) orn(K, u, 5.36, .32, .2, t, .05, D); box(K, 4.65, 5.39, D, D + .05, 5.2, 5.56, s, 0, false);
  for (const [u, d] of [...cx.map(u => [u, D - .13]), [A + .2, .42], [B - .2, .42]]) { K.lathe(u, d, 5.86, [[.21, 0], [.2, .75], [.12, .85], [.12, 2.62]], 6, t, 0); box(K, u - .2, u + .2, d - .2, d + .16, 8.48, 8.6, t); }
  band(K, A - .02, B + .02, [[8.6, 8.95, D]], t); box(K, A, B, 0, D - .04, 8.95, 9.2, t); for (let i = 0; i < 9; i++) box(K, A + .02 + i * .478, A + .2 + i * .478, D - .04, D + .08, 8.95, 9.2, t, 0, false); band(K, A - .1, B + .1, [[9.2, 9.4, D + .16]], t);
  box(K, A - .05, B + .05, D - .16, D + .1, 10, 10.14, t); for (const u of [A - .05, B - .19]) { box(K, u, u + .24, .27, D - .16, 10, 10.14, t); for (const d of [.5, .8]) K.lathe(u + .12, d, 9.4, [[.05, 0], [.11, .2], [.045, .6]], 4, t, 0, Math.PI / 4, true); box(K, u - .02, u + .26, D - .18, D + .12, 9.4, 10.18, t); } bal(K, A + .25, 4.3, D - .03, 9.4, .6, 4, t); bal(K, 5.74, B - .25, D - .03, 9.4, .6, 4, t);
  const o = (r, e = 8) => Array.from({length: e}, (_, i) => [m + Math.cos(i / e * 6.2832) * r * 1.08, 9.62 + Math.sin(i / e * 6.2832) * r]); K.prism(o(.72), [], D - .1, D + .2, t); K.prism(o(.56), [], D + .2, D + .26, s); orn(K, m, 9.62, .5, .42, t, .1, D + .26);
  // štít a vikýře
  const top = E, v = [4.42, 5.62].map(u => ({u, y: 15.55, w: .62, h: 1.3, r: .31}));
  wall(K, 3.6, 6.44, top, 17.2, v, t, 0, .3, 3); box(K, 3.6, 6.44, -3.2, -.05, top, 17.2, sl, M.SHEET); for (const u of [3.78, m, 6.26]) box(K, u - .14, u + .14, .3, .4, top, 17, t, 0, false); band(K, 3.45, 6.6, [[17.05, 17.2, .5], [17.2, 17.38, .62]], t, -.4);
  K.prism([[3.75, 17.38], [6.3, 17.38], [6.25, 17.7], [6, 17.85], [5.9, 18.55], [4.14, 18.55], [4.04, 17.85], [3.79, 17.7]], [], -.1, .28, t, 0, null, true); for (const e of [-1, 1]) { box(K, m + e * .62 - .16, m + e * .62 + .16, .28, .36, 17.4, 18.5, t, 0, false); K.lathe(m + e * 1.12, .2, 17.38, [[.17, 0], [.17, .28], [0, .42]], 6, t, 0); } orn(K, m, 17.95, .3, .42, t, .1, .28);
  box(K, 3.98, 6.06, -.4, .42, 18.55, 18.72, t); K.prism([[4, 18.72], [6.04, 18.72], [6.04, 19.1], [m, 19.65], [4, 19.1]], [], -.1, .3, t, 0, null, true); for (const e of [-1, 1]) { const a = [m, 19.65], b = [m + e * 1.15, 19.02]; K.prism([a, b, [b[0], b[1] + .15], [a[0], a[1] + .15]], [], -.15, .44, t, 0, null, true); }
  for (const e of [-1, 1]) { const x = m + e * 1.42, f = r => [[x, top], ...Array.from({length: 6}, (_, i) => [x + e * Math.cos(i / 10 * Math.PI) * r, top + Math.sin(i / 10 * Math.PI) * r * 1.15])]; K.prism(f(1.05), [], -.1, .25, t, 0, null, true); for (let i = 0; i < 4; i++) { const a = (i + .5) / 8 * Math.PI, c = [x + e * Math.cos(a) * .92, top + Math.sin(a) * 1.05], n = [Math.sin(a) * .07, Math.cos(a) * .07]; K.tri(K.w(x, .27, top + .1), K.w(c[0] + n[0], .34, c[1] - n[1]), K.w(c[0] - n[0], .34, c[1] + n[1]), K.n(0, 1, 0), s); } }
  for (const u of [1.45, 8.6]) { wall(K, u - .72, u + .72, top, 17, [{u, y: 15.6, w: .62, h: 1.25, r: .31}], t, 0, .22, 3); box(K, u - .7, u + .7, -2.2, -.06, top, 17.05, sl, M.SHEET); for (const e of [-1, 1]) box(K, u + e * .56 - .12, u + e * .56 + .12, .22, .32, top, 16.8, t, 0, false); box(K, u - .84, u + .84, -.42, .42, 16.95, 17.1, t); K.prism(arch(u, 17.1, 1.6, .02, .5, 6), [], -1.6, .36, t); K.prism(arch(u, 17.14, 1.05, .02, .3, 6), [], .36, .42, s); knob(K, u, .1, 17.7, .15, t); }
  K.limb([L - .1, .7, 15], [L - .1, .12, 13.7], .05, .05, gl, 0, 3); box(K, L - .15, L - .05, .02, .12, 0, 13.7, gl, 0, false);
}

// ---------- čp. 13
const S13 = {A: [107.1, 427.9], u: [.98594, -.16697], box: [5, 14, -13, -4], at: [1, 9, 18], solid: []};
function dum13(K, z) {
  const F = site(K, S13, z), L = 19.17, E = 12.55, c = hex(0xa8987a), t = hex(0xb1a081), rough = hex(0x9c8a68), st = hex(0x8b867c), gn = hex(0x23443c), R = [[0, 4.7], [14.47, L]], C = [2.35, 16.82];
  shell(K, F, L, [[0, E], [-7.8, 15.8], [-16.6, 12.3]], hex(0xa79a86), tile, M.TILE, .55);
  const U = [5.95, 8.3, 10.65, 13], lo = [5.95, 10.65, 13].map(u => ({u, y: 2.75, w: 1.1, h: 2.2})), dv = {u: 8.3, y: .3, w: 1.35, h: 4.4, t: 2}, hi = U.map(u => ({u, y: 6.75, w: 1.1, h: 2.2})), at = U.map(u => ({u, y: 10.85, w: 1.25, h: 1.25}));
  wall(K, 4.7, 14.47, -1.5, 5.45, [...lo, dv], c, M.BOSS, 0, 0); wall(K, 4.7, 14.47, 5.45, E, [...hi, ...at], c, 0, 0, 0);
  for (const [a, b] of [[4.7, 7.35], [9.25, 14.47]]) { box(K, a, b, 0, .06, 1.1, 2.5, rough); box(K, a, b, 0, .12, -1.5, 1.1, st, M.STONE); box(K, a, b, 0, .16, 2.5, 2.64, t); }
  band(K, 4.7, 14.47, [[5.4, 5.52, .14], [5.52, 5.66, .24], [10.5, 10.62, .1], [10.62, 10.74, .2], [12.2, 12.4, .3], [12.4, E, .58]], t); box(K, 4.7, 14.47, .55, .68, E - .1, E + .03, pipe);
  for (const u of [4.92, 7.12, 9.48, 11.82, 14.25]) box(K, u - .22, u + .22, 0, .1, 5.66, 10.5, t, 0, false); for (const u of [4.92, 7.12, 9.48, 11.82, 14.25]) box(K, u - .4, u + .4, 0, .08, 10.74, 12.2, t, 0, false);
  for (const q of hi) { ring(K, q, t, .16, .07); box(K, q.u - .55, q.u + .55, 0, .06, 5.85, 6.5, t); box(K, q.u - .72, q.u + .72, 0, .06, 9.35, 9.5, t); box(K, q.u - .72, q.u + .72, 0, .05, 9.75, 10.3, t); for (const e of [-1, 1]) box(K, q.u + e * .78 - .05, q.u + e * .78 + .05, 0, .06, 8.7, 9.35, t); } for (const q of lo) ring(K, q, t, .14, .05, 0);
  // vchod s vyklenutou římsou
  for (const e of [-1, 1]) { const u = 8.3 + e * .92; box(K, u - .18, u + .18, 0, .32, .5, 5.1, t); box(K, u - .24, u + .24, 0, .5, -1, .55, st, M.STONE); box(K, u - .2, u + .2, 0, .42, 4.65, 5.3, t); box(K, 8.3 + e * .34 - .31, 8.3 + e * .34 + .31, -.24, -.17, .32, 2.85, gn, 0, false); box(K, 8.3 + e * .34 - .2, 8.3 + e * .34 + .2, -.17, -.12, 1.5, 2.6, dk, 0, false); } box(K, 7.62, 8.98, -.24, -.12, 2.85, 3.15, gn); box(K, 7.5, 9.1, 0, .6, -.6, .14, st, M.STONE); box(K, 7.62, 8.98, 0, .3, .1, .3, st, M.STONE); box(K, 7.5, 9.1, 0, .2, 4.72, 5.3, t); orn(K, 8.3, 5, .42, .24, t, .1, .2);
  const oa = (r, h) => Array.from({length: 9}, (_, i) => { const x = i / 4 - 1; return [8.3 + x * r, 5.42 + h * Math.cos(x * Math.PI / 2) ** 1.4]; }); box(K, 7.05, 9.55, 0, .56, 5.28, 5.42, t); K.prism(oa(1.22, .8), [], 0, .3, t); rim(K, oa(1.28, .95), .16, 0, .62, gl); orn(K, 8.3, 5.72, .6, .26, t, .12, .3);
  // boční rizality s arkýřem a vlnitým štítem
  R.forEach(([a, b], n) => { const m = C[n], q = [-.85, .85].map(e => ({u: m + e, y: 2.75, w: 1.15, h: 2.2})), v = {u: m, y: 10.95, w: 1.75, h: 1.55, r: .75, m: 3}, H = b - a, G = [[0, 12.75], [.05, 12.98], [.12, 13.05], [.2, 13.45], [.32, 13.85], [.5, 14.05], [.68, 13.85], [.8, 13.45], [.88, 13.05], [.95, 12.98], [1, 12.75]].map(([x, h]) => [a + x * H, h]);
    F(0, 0, L, 0); wall(K, a, b, -1.5, 5.45, q, c, M.BOSS, .22, 0, -.1); K.prism([[a, 5.45], [b, 5.45], ...G.slice().reverse()], holes([v]), -.1, .22, rough, 0, t, true); K.glass(v.u, v.y, v.w + .05, v.h, 0, 0, .4 + n * .2, 3);
    rim(K, G.map(([u, h]) => [u, h + .16]), .28, -.14, .5, t); ring(K, v, t, .2, .32); for (const e of [-1, 1]) { orn(K, m + e * .55, 13, .26, .34, t, .12, .22); K.quad(K.w(m + e * .72, .3, 12.95), K.w(m + e * .92, .3, 12.9), K.w(m + e * 1.3, .3, 11.6), K.w(m + e * 1.18, .3, 11.6), K.n(0, 1, 0), t); }
    box(K, a, b, .22, .28, 1.1, 2.5, rough); box(K, a, b, .22, .34, -1.5, 1.1, st, M.STONE); band(K, a, b, [[2.5, 2.64, .38]], t); for (const p of q) plate(K, p.u, .3, .8, .65, .36, dk); orn(K, m, 4.95, .42, .5, t, .14, .22); K.prism([[m - .1, 4.4], [m, 3.5], [m + .1, 4.4]], [], .22, .3, t);
    // stříška za štítem
    for (const e of [-1, 1]) slope(K, [[m, -.1, 14.3], [m, -4.6, 14.3], [m + e * 2.3, -.4, 12.72], [m + e * 2.3, -.1, 12.72]], tile, M.TILE);
    const P = (f, o = 0) => [[m - 1.95 * f - o, .2], [m - .98 * f - o * .5, 1.2 * f + o], [m + .98 * f + o * .5, 1.2 * f + o], [m + 1.95 * f + o, .2]];
    prow(K, F, P(.5), 5.1, 5.4, t, 0, 1); prow(K, F, P(.75), 5.4, 5.75, t, 0, 1); prow(K, F, P(1, .06), 5.75, 6.12, t, 0, 1); prow(K, F, P(1, .1), 6.12, 6.2, gl, 1); prow(K, F, P(1), 6.2, 7, t); prow(K, F, P(1, .1), 10.05, 10.2, t, 0, 1); prow(K, F, P(1, .28), 10.2, 10.42, t, 0, 1); prow(K, F, P(1, .32), 10.42, 10.52, pipe, 1);
    const p = P(1); for (let i = 0; i < 3; i++) { const l = F(...p[i], ...p[i + 1]), w = i == 1 ? 1.1 : .55, o = {u: l / 2, y: 7.2, w, h: 2.15, m: i == 1 ? 2 : 1}; wall(K, 0, l, 7, 10.1, [o], c, 0, 0, 0, -.18); ring(K, o, t, .13, .06); box(K, o.u - w / 2 - .25, o.u + w / 2 + .25, 0, .05, 9.65, 9.8, t); if (i == 1) for (const e of [.12, l - .12]) box(K, e - .07, e + .07, 0, .06, 7, 9.9, t, 0, false); }
  });
  F(0, 0, L, 0); for (const u of [4.82, 14.35]) { K.limb([u, .6, 12.4], [u, .3, 11.8], .05, .05, gl, 0, 3); box(K, u - .05, u + .05, .22, .32, 0, 11.8, gl, 0, false); }
}

// ---------- čp. 8 na nároží
const S8 = {A: [263.3, 391.6], u: [-.99807, .06208], box: [6, 16, -10, -4], at: [1, 10, 20], solid: []};
function dum8(K, z) {
  const F = site(K, S8, z), y = hex(0xc0b27a), t = hex(0xc8bb88), o = hex(0xb59a78), sa = hex(0x9c8468), rf = hex(0x7a4d3f), E = 15.3, lc = (x, v) => { const [ax, ay] = S8.A, [ux, uy] = S8.u; return [(x - ax) * ux + (v - ay) * uy, (x - ax) * uy - (v - ay) * ux]; };
  const P = [[263.3, 391.6], [242.4, 392.9], [238.9, 379.1], [251.7, 376], [252.3, 378.7], [262.5, 378.1]].map(p => lc(...p)), N = P.length;
  // průčelí: osy g, dvojitá okna dbl, dveře v ose
  const front = (i, ax, dbl, door) => {
    const L = F(...P[i], ...P[(i + 1) % N]), us = ax.flatMap((u, j) => j == dbl ? [u - .62, u + .62] : [u]), w = j => us.length > ax.length ? .95 : 1.15, a = us.map((u, j) => ax.indexOf(u) == door && door >= 0 ? {u, y: .3, w: 1.35, h: 4.7, t: 2} : {u, y: 3.1, w: w(j), h: 2}), b = us.map((u, j) => ({u, y: 7.15, w: w(j), h: 1.95})), d = us.map((u, j) => ({u, y: 10.95, w: w(j), h: 1.85}));
    wall(K, 0, L, -1.5, 6, a, y, M.BOSS); wall(K, 0, L, 6, E, [...b, ...d], y, 0); const cut = door >= 0 ? [[0, ax[door] - .8], [ax[door] + .8, L]] : [[0, L]]; for (const [p, q] of cut) { box(K, p, q, 0, .1, -1.5, 2, sa, M.STONE); box(K, p, q, 0, .2, 2, 2.16, sa); }
    band(K, 0, L, [[5.95, 6.1, .15], [6.1, 6.28, .32], [14.2, 14.32, .16], [14.62, 14.85, .34], [14.85, 15.05, .55], [15.05, E, .72]], t); box(K, 0, L, 0, .06, 10.25, 10.4, t);
    for (const q of [...a, ...b, ...d]) ring(K, q, t, .13, .07, q.t != 2);
    ax.forEach((u, j) => { const e = j == dbl ? 1.35 : .92; box(K, u - e, u + e, 0, .3, 5.5, 5.66, t); plate(K, u, 5.18, .34, .32, .09, o); plate(K, u, .7, .8, .9, .13, dk);
      box(K, u - e, u + e, 0, .36, 10.05, 10.2, t); orn(K, u, 9.65, e * .6, .26, o, .1); for (const s of [-1, 1]) box(K, u + s * (e - .17) - .1, u + s * (e - .17) + .1, 0, .22, 9.45, 10.05, o);
      hat(K, u, 13.4, e, .4, t, .34); orn(K, u, 13.3, e * .55, .38, o, .12); box(K, u - e * .7, u + e * .7, 0, .07, 10.42, 10.8, t); plate(K, u, 14.36, .6, .2, .03, dk); });
    const ed = [0, ...ax.slice(1).map((u, j) => (u + ax[j]) / 2), L]; ed.forEach((u, j) => { const p = Math.max(0, u - .24), q = Math.min(L, u + .24); box(K, p, q, 0, .1, 6.28, 14.2, t, 0, false); box(K, (p + q) / 2 - .14, (p + q) / 2 + .14, 0, .32, 14, 14.62, o); }); return L;
  };
  front(0, [2.2, 6, 9.2, 12.3, 15.4, 18.5], -1, 2); front(1, [2.9, 7.3, 11.8], 1, -1);
  for (let i = 2; i < N; i++) { const L = F(...P[i], ...P[(i + 1) % N]), n = i == 2 || i == 4 ? 3 : 0; back(K, L, E, [3.1, 7.15, 10.95], n, hex(0xb0a57c)); }
  // valba s okapem nad římsou
  F(0, 0, 1, 0); const Q = [lc(258, 385.2), lc(247.5, 385.8)], c = [lc(263.4, 392.2), lc(241.8, 393.5), lc(238.1, 378.8), lc(251.9, 375.6), lc(252.6, 378.3), lc(262.6, 377.7)].map(p => [...p, E + .02]), [r0, r1] = Q.map(p => [...p, 17.9]);
  for (const p of [[c[0], c[1], r1, r0], [c[1], c[2], r1], [c[2], c[3], r1], [c[3], c[4], r1], [c[4], c[5], r0, r1], [c[5], c[0], r0]]) slope(K, p, rf, M.TILE);
  for (const [u, d] of [[8, -4.6], [14.5, -8.5]]) box(K, u - .5, u + .5, d - .35, d + .35, 16.2, 18.8, hex(0x8d6a58), M.BRICK);
  // nárožní věžička
  const [cu, cd] = lc(242.25, 393.05), r = 1.42, cp = hex(0x35383a), T = (h, l, col, k = 0, n = 13) => K.lathe(cu, cd, h, l, n, col, k, 0, true);
  T(4.9, [[0, .1], [.5, .25], [.95, .72], [1.3, .85], [1.6, 1.22], [1.6, 1.42], [r, 1.5], [r, 5], [1.66, 5.15], [1.66, 5.32], [r, 5.42], [r, 9.35], [1.8, 9.95], [1.8, 10.2], [1.4, 10.35], [1.4, 11.35], [1.68, 11.7], [1.4, 11.85]], t);
  T(16.72, [[1.5, 0], [1.42, .5], [1.1, 1.15], [.42, 1.65], [.46, 1.95], [.1, 2.4], [0, 3.1]], cp, M.SHEET, 10);
  const b0 = Math.atan2(393.05 - 385, 242.25 - 249.5), cx = 242.25, cy = 393.05;
  for (const e of [-.98, -.25, .25, .98]) { const a = b0 + e, nx = Math.cos(a), ny = Math.sin(a), px = cx + nx * r, py = cy + ny * r; K.frame(px + ny * .5, py - nx * .5, px - ny * .5, py + nx * .5, z); const s = K.f.nx * nx + K.f.ny * ny; if (s < 0) K.frame(px - ny * .5, py + nx * .5, px + ny * .5, py - nx * .5, z);
    for (const [h, H] of [[7.25, 2], [11.05, 1.95]]) { const q = {u: .5, y: h, w: .5, h: H}; K.glass(.5, h, .5, H, .035, 5, (e + 2) * .3 % 1, 1); ring(K, q, t, .09, .07, 0); plate(K, .5, h - .12, .68, .12, .07, t); } orn(K, .5, 9.6, .17, .16, o, .07); orn(K, .5, 13.5, .2, .24, o, .07); plate(K, .5, 14.1, .3, .16, .035, dk); orn(K, .5, 15.75, .26, .2, t, .08); }
}

export default [[S7, dum7], [S9, dum9], [S13, dum13], [S8, dum8]];
