// Jihočeský vědeckotechnický park, Lipová 9: bílošedý hlavní dům s červeným rámem vstupu a šachovnicový pavilon s oranžovými poli
import {Kit, M, hex, face, slope, site} from '../kit.js';

// u běží po severním průčelí od východu k západu, d < 0 je dovnitř areálu
const A = [-1405.4, 293.4], U = [-.97594, -.21811];
const S1 = {A, u: U, box: [20, 49, -47, 2], at: [1, 14, 28, 41, 48], solid: [[0, 27.2, -17.2, 0], [27.2, 49.2, -20, 2.1], [30.1, 47.2, -47.1, -20]]};
const S2 = {A: [-1397.9, 259.83], u: U, box: [0, 14, -16, -2], at: [-1, 7, 15], solid: [[-2.3, 15.7, -18, 0]]};

const gy = hex(0x87827d), wh = hex(0xc6c5c0), tw = hex(0x7d7a77), rd = hex(0xb5141c), fr = hex(0x34373a), st = hex(0x9b9fa1), rf = hex(0x8f908e), pv = hex(0x1a2029), al = hex(0xa9adae);
const W = (us, y, w, h, m = 2, t = 5) => us.map(u => ({u, y, w, h, t, m}));

// stěna od bodu a k bodu b, nahoře plechová atika; vrací délku
const wall = (K, F, a, b, h0, H, ws, c, rim = 1) => {
  const L = F(...a, ...b); face(K, L, rim ? H - .3 : H, ws, {c, k: M.PLA, rev: c, h0, dp: -.22}); if (rim) { K.box(0, L, -.42, 0, H - .3, H - .08, c); K.box(0, L, -.45, .05, H - .08, H, st, M.SHEET); }
  for (const q of ws) K.box(q.u - q.w / 2 - .04, q.u + q.w / 2 + .04, -.12, .05, q.y - .05, q.y, st, M.SHEET, false); return L;
};
// vodorovná plocha střechy
const deck = (K, F, u0, u1, d0, d1, h, c = rf, k = 0) => { F(0, 0, 1, 0); K.quad(K.w(u0, d0, h), K.w(u0, d1, h), K.w(u1, d1, h), K.w(u1, d0, h), K.n(0, 0, 1), c, k); };
// prosklená stěna: tabule po polích xs a řadách ys, mezi nimi lišty; tmavé sklo má vlastní světlý rám, lišty ho musí zakrýt
const curtain = (K, xs, ys, d, c = fr, seed = .2) => {
  for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < ys.length; j++) K.glass((xs[i] + xs[i + 1]) / 2, ys[j], xs[i + 1] - xs[i], ys[j + 1] - ys[j], d, 3, (seed + i * .377 + j * .23) % 1, 0);
  for (const x of xs) K.box(x - .085, x + .085, d, d + .09, ys[0], ys[ys.length - 1], c, M.SHEET, false); for (const y of ys) K.box(xs[0], xs[xs.length - 1], d, d + .07, y - .085, y + .085, c, M.SHEET, false);
};
const even = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);

// tenké písmo z tahů, buňka 0..1 × 0..1
const O = [.25, 0, .75, 0, .75, 0, 1, .22, 1, .22, 1, .78, 1, .78, .75, 1, .75, 1, .25, 1, .25, 1, 0, .78, 0, .78, 0, .22, 0, .22, .25, 0];
const C = [1, .2, .75, 0, .75, 0, .25, 0, .25, 0, 0, .22, 0, .22, 0, .78, 0, .78, .25, 1, .25, 1, .75, 1, .75, 1, 1, .8], E = [0, 0, 0, 1, 0, 1, 1, 1, 0, .52, .85, .52, 0, 0, 1, 0], Y = [0, 1, .5, .45, 1, 1, .5, .45, .5, .45, .5, 0], CA = [.25, 1.26, .5, 1.1, .5, 1.1, .75, 1.26];
const GL = {O, C, E, Č: [...C, ...CA], Ě: [...E, ...CA], Ý: [...Y, .4, 1.1, .7, 1.28], I: [.5, 0, .5, 1], V: [0, 1, .5, 0, .5, 0, 1, 1], T: [0, 1, 1, 1, .5, 0, .5, 1], P: [0, 0, 0, 1, 0, 1, .8, 1, .8, 1, 1, .85, 1, .85, 1, .6, 1, .6, .8, .45, .8, .45, 0, .45],
  J: [.8, 1, .8, .2, .8, .2, .6, 0, .6, 0, .2, 0, .2, 0, 0, .2], D: [0, 0, 0, 1, 0, 1, .65, 1, .65, 1, 1, .7, 1, .7, 1, .3, 1, .3, .65, 0, .65, 0, 0, 0], K: [0, 0, 0, 1, 0, .4, 1, 1, .35, .6, 1, 0], H: [0, 0, 0, 1, 1, 0, 1, 1, 0, .52, 1, .52], N: [0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1], A: [0, 0, .5, 1, .5, 1, 1, 0, .2, .38, .8, .38], S: [0, .15, .25, 0, .25, 0, .75, 0, .75, 0, 1, .25, 1, .25, 0, .75, 0, .75, .25, 1, .25, 1, .75, 1, .75, 1, 1, .85]};
GL.R = [...GL.P, .5, .45, 1, 0];
// up = nápis běží odspodu nahoru
const write = (K, u, h, H, s, d, c, {up = 0, w = .62, b = .07} = {}) => { let x = 0; for (const ch of s) { const g = GL[ch]; if (g) for (let i = 0; i < g.length; i += 4) { const p = [x + g[i] * H * w, g[i + 1] * H], q = [x + g[i + 2] * H * w, g[i + 3] * H], l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = b * H / 2, a = [(q[0] - p[0]) / l * e, (q[1] - p[1]) / l * e];
    const v = [[p[0] - a[0] - a[1], p[1] - a[1] + a[0]], [p[0] - a[0] + a[1], p[1] - a[1] - a[0]], [q[0] + a[0] + a[1], q[1] + a[1] - a[0]], [q[0] + a[0] - a[1], q[1] + a[1] + a[0]]].map(([m, n]) => up ? K.w(u - n, d, h + m) : K.w(u + m, d, h + n)); K.quad(...v, K.n(0, 1, 0), c); }
  x += H * (ch == ' ' ? .4 : ch == 'I' ? w * .75 : w + .2); } };

// solární pole: řady stříšek podél d, čela otevřená s nosníky
const solar = (K, F, us, w, d0, d1, h, H) => { F(0, 0, 1, 0); for (const [u, e = 0] of us) { const a = d0 + e, m = u + w * .45, q = [[u, h], [m, H], [u + w, h + .1]];
  for (const [p, r] of [[q[0], q[1]], [q[1], q[2]]]) { slope(K, [[p[0], a, p[1]], [r[0], a, r[1]], [r[0], d1, r[1]], [p[0], d1, p[1]]], pv, M.SHEET); const n = Math.round((d1 - a) / 1.7); for (let i = 0; i <= n; i++) { const d = a + (d1 - a) * i / n; K.limb([p[0], d, p[1] + .02], [r[0], d, r[1] + .02], .025, .025, st, M.SHEET, 3); }
    K.quad(K.w(p[0], a, p[1] - .06), K.w(r[0], a, r[1] - .06), K.w(r[0], d1, r[1] - .06), K.w(p[0], d1, p[1] - .06), K.n((r[1] - p[1]) / 2, 0, -.8), fr, M.SHEET); }
  for (const d of [a, d1]) { K.limb([u, d, h], [u + w, d, h + .1], .04, .04, al, M.SHEET, 4); K.limb([m, d, h], [m, d, H], .04, .04, al, M.SHEET, 4); K.limb([u + w * .22, d, h], [m, d, H], .03, .03, al, M.SHEET, 4); K.limb([u + w * .75, d, h], [m, d, H], .03, .03, al, M.SHEET, 4); } } };

function main(K, z) {
  const F = site(K, S1, z), w = (...a) => wall(K, F, ...a), D = (...a) => deck(K, F, ...a), H = 12.1, G = 4.86, B = 3.85;
  // ---------- severní křídlo: šedé přízemí, na východě vystupuje, nad ním dvě bílá patra
  const XS = [11.4, 14.9, 18.4, 21.9, 25.2];
  w([0, 0], [6.3, 0], -1.5, G, W([1.7], 2.4, 1.8, .6, 1), gy); F(0, 0, 1, 0); K.box(0, 27.2, 0, .012, 2.4, 3, tw, 0, false);
  F(6.3, 0, 27.2, 0); { const q = W(XS.map(u => u - 6.3), .9, 1.45, 2.3); face(K, 20.9, B, q, {c: gy, k: 0, rev: gy, dp: -.22}); for (const a of q) { K.box(a.u + 1.1, a.u + 1.25, 0, .14, 2.5, 2.75, al, M.SHEET); } }
  w([6.3, 0], [27.2, 0], B, H, [{u: 1.6, y: B + .1, w: 1.5, h: 7.2, t: 5, m: 1}, ...W(XS.map(u => u - 6.3), 5.1, 1.7, 1.75), ...W(XS.map(u => u - 6.3), 8.45, 1.7, 1.75)], wh);
  F(6.3, 0, 27.2, 0); for (const y of [5.7, 7.5, 9.3]) K.box(.86, 2.34, -.2, -.06, y - .05, y + .05, fr, M.SHEET); K.box(3, 3.4, 0, .02, 7.6, 7.95, fr);
  for (const u of [2.9, 12, 19]) { K.box(u, u + .3, 0, .28, 11.35, 11.52, al, M.SHEET); }
  // východní čelo přízemí: vchod se stříškou, žaluzie a úzké okno
  w([0, -17.2], [0, 0], -1.5, G, [{u: 15.4, y: 2.4, w: 1.95, h: .6, t: 5, m: 1}, {u: 9.5, y: .05, w: 1.5, h: 2.75, t: 2, m: 2}, {u: 5.6, y: .9, w: 3.5, h: 2, t: 3, m: 1}], gy);
  for (let i = 0; i < 16; i++) K.box(3.9, 7.3, -.1, -.03, .94 + i * .122, 1.03 + i * .122, st, M.SHEET, false); K.box(16.4, 17.2, 0, .012, 2.4, 3, tw, 0, false);
  K.box(7.1, 10.7, 0, 1.3, 3.25, 3.33, al, M.SHEET); for (const u of [7.4, 10.4]) K.limb([u, .02, 3.75], [u, 1.2, 3.33], .025, .025, al, M.SHEET, 4); K.box(12.6, 13, 0, .05, 3.3, 3.6, fr); K.box(1, 1.5, 0, .05, 3.2, 3.6, fr);
  for (const u of [8.1, 11.4]) K.box(u - .03, u + .03, .9, .96, -.3, .95, al, M.SHEET); K.box(8.1, 11.4, .9, .96, .92, .98, al, M.SHEET);
  // jižní strana ke dvoru
  w([27.2, -17.2], [0, -17.2], -1.5, G, W([4, 8, 12, 16, 20, 24], 1, 1.6, 1.9), gy);
  D(0, 27.2, -17.2, 0, G - .3);
  w([6.3, -8.7], [6.3, 0], G - .4, H, [...W([2.85], 5.75, 2.4, .75, 2), ...W([2.85], 9.15, 2.4, .9, 2)], wh); K.box(7.6, 7.95, 0, .3, 10.9, 11.1, fr, M.SHEET); K.box(1.1, 1.4, 0, .02, 9.3, 9.6, fr);
  w([10.5, -8.7], [6.3, -8.7], G - .4, H, [], wh); w([10.5, -15], [10.5, -8.7], G - .4, H - .5, W([3.1], 9, 1.7, 1.2), wh);
  { const q = [2.5, 6, 9.5, 13, 16.5 - .8]; w([27.5, -15], [10.5, -15], G - .4, H - .5, [...W(q, 5.2, 1.7, 1.75), ...W(q, 8.5, 1.7, 1.75)], wh); }
  D(6.3, 27.5, -8.7, 0, H - .28); D(10.5, 27.5, -15, -8.7, H - .55);
  // ---------- šedá věž schodiště a spojovací krček
  w([27.2, -1.5], [34.2, -1.5], G - .4, 14.6, [{u: 5.6, y: 5, w: 1.9, h: 6.2, t: 5, m: 2}], tw); F(27.2, -1.5, 34.2, -1.5); for (const y of [6.6, 8.2, 9.8]) K.box(4.65, 6.55, -.2, -.08, y - .06, y + .06, fr, M.SHEET); K.box(4.68, 5.55, -.1, -.05, 8.3, 9.7, hex(0x7d1f25), M.SHEET);
  w([34.2, -1.5], [34.2, -14], H - .5, 14.6, [], tw); w([34.2, -14], [27.2, -14], G - .4, 14.6, W([2, 5], 8.6, 1.4, 1.6), tw); w([27.2, -14], [27.2, -1.5], H - .8, 14.6, [], tw); D(27.2, 34.2, -14, -1.5, 14.3);
  F(0, 0, 1, 0); K.box(28.6, 30.4, -9, -7, 14.3, 15.2, al, M.SHEET); K.ball(29.5, -3.2, 15.3, .5, wh, M.SHEET); K.lathe(29.5, -3.2, 14.3, [[.05, 0], [.05, .6]], 5, al, M.SHEET);
  // ---------- prosklené přízemí vstupu od krčku po západní nároží
  F(27.2, 2.15, 49.26, 2.15); K.box(0, 22.06, -.4, -.1, -1.5, 4.7, fr); K.box(0, 22.06, -.1, .05, -1.5, .08, st, M.STONE);
  curtain(K, even(0, 9.6, 6), [.08, 2.75, 3.65, 4.5], -.08); curtain(K, even(12.3, 22.06, 7), [.08, 3.65, 4.5], -.08, fr, .5);
  for (let i = 0; i < 4; i++) K.box(.1 + i * 1.6, 1.5 + i * 1.6, -.07, -.05, 3.72, 4.42, hex(i % 2 ? 0x5a2329 : 0x7d2a30), M.SHEET, false); K.box(17, 18.6, -.06, .06, .9, 1, fr, M.SHEET); K.box(17, 18.6, -.06, .06, 3, 3.1, fr, M.SHEET);
  K.box(0, 22.1, -.45, .08, 4.5, 4.72, st, M.SHEET);
  // vstupní portál
  K.box(9.6, 12.3, -.3, .63, 2.95, 3.6, fr, M.SHEET); K.box(9.6, 9.85, -.3, .63, -.3, 2.95, fr, M.SHEET); K.box(12.05, 12.3, -.3, .63, -.3, 2.95, fr, M.SHEET); K.glass(10.95, .05, 2.2, 2.88, .2, 2, .35, 2); K.box(9.6, 12.3, -.35, 1.2, -.4, .04, st, M.STONE);
  // východní bok krčku, západní bok s lamelami a pásem skla nahoře
  w([27.2, 0], [27.2, 2.15], -1.5, 4.7, [], tw);
  F(49.26, 2.15, 49.26, -20); K.box(0, 22.15, -.4, -.12, -1.5, 4.5, fr); K.box(0, 22.15, -.12, .04, -1.5, .15, st, M.STONE); curtain(K, even(0, 22.15, 15), [3.55, 4.5], -.1, st, .7); K.box(0, 22.15, -.45, .08, 4.5, 4.72, st, M.SHEET);
  for (let i = 0; i < 26; i++) K.box(.12, 22.05, -.1, .02, .2 + i * .128, .29 + i * .128, al, M.SHEET, false); for (let u = 0; u <= 22.15; u += 22.15 / 6) K.box(u - .05, u + .05, -.1, .05, .1, 3.55, st, M.SHEET, false);
  w([49.26, -20], [47.2, -20], -1.5, 4.72, [], gy, 0);
  D(27.2, 49.26, -20, 2.15, 4.71);
  // ---------- červený kvádr nad vstupem: rám 13,3 × 8,7 m, sklo zapuštěné
  const u0 = 34, L = 13.3, y0 = 4.1, y1 = 12.9, d1 = 2.95, dE = -14; F(u0, d1, u0 + L, d1);
  K.prism([[0, y0], [L, y0], [L, y1], [0, y1]], [[[.75, 4.75], [12.55, 4.75], [12.55, 11.95], [.75, 11.95]]], -1.05, 0, rd);
  { const xs = [.75, 1.55, 3.35, 4.75, 7.45, 10, 12.55], ys = [4.75, 6.4, 7.55, 9.35, 10.6, 11.95], d = -1; curtain(K, xs, ys, d);
    K.box(xs[2], xs[3], d, d + .1, 4.75, 11.95, hex(0x3a3d40), M.SHEET); for (const [i, c] of [[0, 0x7a2a30], [2, 0x7a2a30], [3, 0x6b2a48]]) K.box(.8, 1.5, d + .01, d + .03, ys[i] + .1, ys[i] + .9, hex(c), M.SHEET, false);
    for (const [a, h] of [[3, 7.75], [4, 9.55], [3, 10.0], [4, 5.4], [5, 6.65], [5, 10.05]]) for (const e of [0, 1]) { const g = (xs[a + 1] - xs[a]) / 2, v = xs[a] + e * g; for (const y of [h, h + .5]) K.box(v + .1, v + g - .1, d, d + .06, y - .03, y + .03, fr, M.SHEET, false); }
    const t = hex(0xa4abb0), e = d + .1; write(K, 4.55, 5.5, 1, 'JVTP', e + .02, hex(0xc4c8ca), {up: 1, w: .95, b: .12});
    write(K, 4.95, 11.05, .55, 'VĚDECKOTECHNICKÝ', e, t, {w: .42}); write(K, 10.75, 11.05, .55, 'PARK', e, t, {w: .5}); write(K, 10.1, 9.75, .55, 'VĚDECKO', e, t, {w: .42});
    write(K, 4.95, 8.2, .85, 'TECHNICKÝ', e, t, {w: .45}); write(K, 10.7, 8.2, .85, 'PARK', e, t, {w: .33}); write(K, 8.7, 7.05, .55, 'JIHOČESKÝ', e, t, {w: .55}); write(K, 4.95, 5.25, .55, 'VĚDECKOTECHNICKÝ', e, t, {w: .42}); write(K, 10.75, 5.25, .55, 'PARK', e, t, {w: .5}); }
  K.quad(K.w(0, 0, y0), K.w(L, 0, y0), K.w(L, -2, y0), K.w(0, -2, y0), K.n(0, 0, -1), rd); K.box(-.03, L + .03, -.45, .04, y1, y1 + .07, st, M.SHEET);
  { const LL = d1 - dE, q = []; for (const y of [5.05, 9.1]) for (let i = 0; i < 3; i++) q.push({u: 7.2 + i * 3.15, y, w: 3, h: y > 8 ? 1.95 : 1.75, t: 5, m: 2});
    F(u0 + L, d1, u0 + L, dE); face(K, LL, y1, q, {c: rd, k: 0, rev: st, h0: y0, dp: -.2}); K.box(0, LL, -.45, .04, y1, y1 + .07, st, M.SHEET); for (const a of q) for (const e of [-1.42, .06]) if (a.u > 8) for (let j = 0; j < 9; j++) K.box(a.u + e, a.u + e + 1.36, -.09, -.05, a.y + .06 + j * .19, a.y + .2 + j * .19, al, M.SHEET, false);
    for (const u of [2, 11, 15.5]) K.box(u, u + .35, 0, .4, 11.75, 11.92, fr, M.SHEET);
    F(u0, dE, u0, d1); face(K, LL, y1, [], {c: rd, k: 0, h0: y0, dp: -.2}); K.box(0, LL, -.45, .04, y1, y1 + .07, st, M.SHEET); wall(K, F, [u0 + L, dE], [u0, dE], 11, y1, [], rd); }
  D(u0, u0 + L, dE, d1, 12.55); solar(K, F, [[35, 5.5], [38.9], [42.8]], 3.7, -12.6, 2, 12.65, 14.6); F(0, 0, 1, 0); K.box(34.8, 38.2, -13, -8, 12.55, 13.1, hex(0x2c4658), M.SHEET);
  // ---------- šedý mezičlánek a jižní křídlo
  w([46.7, -14], [46.7, -20], 4.6, H, [...W([2.6], 5.2, 1.1, .9, 1), ...W([2.6], 9.1, 1.1, .9, 1)], tw); D(33.8, 46.7, -20, -14, H - .28); w([33.8, -20], [33.8, -14], 4.4, H, W([3], 8.5, 1.6, 1.7), tw);
  { const q = [2.2, 5.6, 9, 12.4, 15.8, 19.2], N = 12.4; F(47.2, -20, 47.2, -47.1); face(K, 27.1, B, W([...q, 23, 25.4], .9, 1.35, 2.3), {c: gy, k: 0, rev: gy, dp: -.22});
    w([47.2, -20], [47.2, -41.2], B, N, [...W(q, 5.1, 1.55, 1.75), ...W(q, 8.45, 1.55, 1.75)], wh); w([47.2, -20], [47.2, -20.05], B, N, [], wh); w([47.2, -20], [33.8, -20], H - .4, N, [], wh); w([33.8, -20], [47.2, -20], H - .4, N, [], wh);
    // prosklené schodiště na jihozápadním nároží
    F(47.2, -41.2, 47.2, -47.1); K.box(0, 5.9, -.4, -.12, B, N + .3, tw); curtain(K, even(0, 5.9, 4), [B, 5.6, 7.3, 9, 10.7, N + .1], -.08, fr, .4); K.box(-.05, 5.95, -.45, .05, N + .1, N + .35, st, M.SHEET);
    F(47.2, -47.1, 41, -47.1); K.box(0, 6.2, -.4, -.12, B, N + .3, tw); curtain(K, even(0, 6.2, 4), [B, 5.6, 7.3, 9, 10.7, N + .1], -.08, fr, .6); K.box(-.05, 6.25, -.45, .05, N + .1, N + .35, st, M.SHEET);
    F(47.2, -47.1, 30.1, -47.1); face(K, 17.1, B, W([2, 5, 8.4], .9, 1.5, 2.3), {c: gy, k: 0, rev: gy, dp: -.22}); w([41, -47.1], [33.8, -47.1], B, N, [...W([2, 5.2], 5.1, 1.6, 1.75), ...W([2, 5.2], 8.45, 1.6, 1.75)], wh); w([33.8, -47.1], [30.1, -47.1], B - .02, 4.7, [], gy);
    const p = Array.from({length: 7}, (_, i) => 2.6 + i * 3.7); w([33.8, -47.1], [33.8, -20], 4.3, N, [...W(p, 5.1, 1.6, 1.75), ...W(p, 8.45, 1.6, 1.75)], wh);
    w([30.1, -47.1], [30.1, -20], -1.5, 4.7, [...W(p.slice(1, 6), 1, 1.6, 1.9), {u: 2.4, y: .05, w: 1.8, h: 2.3, t: 2, m: 2}], gy); w([30.1, -20], [27.2, -20], -1.5, 4.7, [], gy); w([27.2, -20], [27.2, -17.2], -1.5, 4.7, [], gy);
    D(30.1, 33.8, -47.1, -20, 4.45); D(27.2, 33.8, -20, -14, 4.45); D(33.8, 47.2, -47.1, -20, N - .28);
    solar(K, F, [[36.4], [40], [43.6]], 3.3, -38.5, -21.4, N - .2, N + 1); F(0, 0, 1, 0); K.box(41.2, 46.8, -46.7, -41.4, N - .28, N + .15, hex(0x3f7480), M.SHEET); for (let i = 1; i < 6; i++) K.box(41.2 + i * .93, 41.25 + i * .93, -46.7, -41.4, N + .15, N + .2, al, M.SHEET, false);
    for (let i = 0; i < 5; i++) { K.box(34.5, 35.7, -44 + i * 4.4, -41.4 + i * 4.4, N - .28, N + .7, al, M.SHEET); } K.lathe(38.6, -44, N - .28, [[.5, 0], [.5, 1.2], [.3, 1.5], [0, 1.5]], 10, al, M.SHEET); }
  // technika na střeše severního křídla a hromosvody
  F(0, 0, 1, 0); for (let i = 0; i < 5; i++) for (const d of [-9.6, -11.2]) { K.box(12.4 + i * 1.7, 13.9 + i * 1.7, d - .7, d + .7, H - .55, H + .5, al, M.SHEET); K.lathe(13.15 + i * 1.7, d, H + .5, [[.55, 0], [.55, .1], [0, .1]], 8, fr, M.SHEET); }
  K.box(12.5, 24, -2.6, -1.8, H - .1, H + .45, al, M.SHEET); K.box(23.2, 24, -12, -2.62, H - .1, H + .45, al, M.SHEET); K.box(8.6, 11, -7.4, -5.4, H - .28, H + .7, al, M.SHEET);
  for (const [u, d, h] of [[6.9, -.8, H], [10.9, -8, H], [17, -7.6, H], [26.6, -.9, H], [33.6, -2.1, 14.6], [46.6, 2.2, 12.9], [34.4, -46.4, 12.4], [47.6 - 1, -21, 12.4]]) K.lathe(u, d, h - .3, [[.025, 0], [.015, 2.6], [0, 2.7]], 4, al, M.SHEET);
  // pět vlajek před vchodem: EU, Jihočeský kraj, park, Česko, EU
  const bl = hex(0x23377f), yl = hex(0xd6b02e), wt = hex(0xc9cac8); [0, 1, 2, 3, 0].forEach((k, i) => { const u = 27.4 + i * 1.75, d = 5.4; F(0, 0, 1, 0); K.lathe(u, d, -.6, [[.07, 0], [.045, 9.2], [.09, 9.25], [0, 9.4]], 7, al, M.SHEET);
    const cl = (a, b, h0, h1, c, e = 0) => { for (const s of [1, -1]) K.quad(K.w(u + a, d + e * s + a * .12, h0 - a * .12), K.w(u + b, d + e * s + b * .12, h0 - b * .12), K.w(u + b, d + e * s + b * .12, h1 - b * .12), K.w(u + a, d + e * s + a * .12, h1 - a * .12), K.n(0, s, 0), c); };
    if (k == 0) { cl(.06, 1.36, 6.2, 8.3, bl); for (let j = 0; j < 12; j++) { const a = j / 12 * 6.2832, x = .71 + Math.cos(a) * .4, y = 7.25 + Math.sin(a) * .4; cl(x - .055, x + .055, y - .055, y + .055, yl, .012); } }
    if (k == 1) { cl(.06, 1.36, 6.2, 8.3, wt); cl(.4, 1, 6.9, 7.7, hex(0xa8232b), .012); cl(.4, .7, 6.9, 7.3, yl, .02); cl(.7, 1, 7.3, 7.7, bl, .02); }
    if (k == 2) { cl(.06, 1.36, 6.2, 8.3, hex(0x7fa838)); cl(.3, 1.1, 6.35, 6.7, hex(0x4f9fc4), .012); cl(.5, 1.1, 7.1, 7.3, wt, .012); }
    if (k == 3) { cl(.06, .71, 6.2, 8.3, wt); cl(.71, 1.36, 6.2, 8.3, hex(0xb01f2a)); for (const s of [1, -1]) K.tri(K.w(u + .06, d + .02 * s + .007, 8.29), K.w(u + 1.36, d + .02 * s + .163, 8.14), K.w(u + .71, d + .02 * s + .085, 7.25), K.n(0, s, 0), bl); } });
}

// ---------- pavilon: světlá šachovnice s tmavými pásy a oranžovými poli
const LG = hex(0xaeb1b2), DG = hex(0x5e6165), SL = hex(0x4c5057), OR = hex(0xcf7a1e);
function pavilon(K, z) {
  const F = site(K, S2, z), E0 = -2.3, E1 = 15.7, B0 = -18, B1 = 0, H = 12.3, L = 18;
  // jedna strana: ws okna [u, y, š, v, druh], or oranžová pole [u0, u1, h0, h1], hs a vs tmavé pásy, dk tmavý svislý díl
  const side = (a, b, ws, or, vs, dk) => {
    const rot = F(...a, ...b), dir = [(b[0] - a[0]) / rot, (b[1] - a[1]) / rot], part = (p, q, c) => { F(a[0] + dir[0] * p, a[1] + dir[1] * p, a[0] + dir[0] * q, a[1] + dir[1] * q); face(K, q - p, H - .35, ws.filter(o => o[0] > p && o[0] < q).map(([u, y, w, h, t = 0]) => ({u: u - p, y, w, h, t, m: t == 2 ? 2 : w > 1.6 ? 2 : 1})), {c, k: 0, rev: SL, dp: -.2}); };
    if (dk) { part(0, dk[0], LG); part(...dk, SL); part(dk[1], L, LG); } else part(0, L, LG);
    F(...a, ...b); const R = (u0, u1, h0, h1, c, d) => { if (u1 > u0 && h1 > h0) K.quad(K.w(u0, d, h0), K.w(u1, d, h0), K.w(u1, d, h1), K.w(u0, d, h1), K.n(0, 1, 0), c); }, t = .2;
    const spans = dk ? [[0, dk[0]], [dk[1], L]] : [[0, L]]; for (const [p, q] of spans) for (const y of [4.15, 5.12, 7.5, 8.45, 10.8]) R(p, q, y, y + t, DG, .02);
    for (const [u, h0, h1] of vs) R(u - t / 2, u + t / 2, h0, h1, DG, .025);
    for (const [u, y, w, h, k = 0] of ws) if (!dk || u < dk[0] || u > dk[1]) { for (const e of [-1, 1]) { const x = u + e * (w / 2 + t / 2); R(x - t / 2, x + t / 2, y - t, y + h + t, DG, .03); } R(u - w / 2, u + w / 2, y + h, y + h + t, DG, .03); if (k != 2) R(u - w / 2, u + w / 2, y - t, y, DG, .03); }
    for (const [u0, u1, h0, h1] of or) { R(Math.max(0, u0 - t), Math.min(L, u1 + t), h0 - t, h1 + t, DG, .035); R(u0, u1, h0, h1, OR, .05); }
    K.box(0, L, -.42, .02, H - .35, H - .1, SL); K.box(0, L, -.45, .06, H - .1, H, st, M.SHEET);
  };
  const north = [[3.45, 8.75, 2.1, 1.85], [3.45, 5.4, 2.1, 1.85], [6.8, 8.75, 1.2, 1.75], [5.1, 0, 2.4, 2.45, 3], [8.65, 9, .8, 1.75], [9.95, 9, 1, 1.75], [9.5, 5.45, 1.5, 1.8], [9.4, .02, 1.6, 2.2, 2], [12.2, 8.9, 1.3, 1.7], [12.2, 5.5, 1.3, 1.75], [15.1, 8.7, 2.1, 1.85], [15.1, 5.45, 2.1, 1.8], [11.9, 1.6, .9, 1.1]];
  const nOr = [[0, 3.4, 10.95, 11.75], [0, 2, 7.6, 8.55], [0, 2, 4.2, 5.1], [3.9, 6.2, 3.25, 3.95], [6.5, 7.75, 4.3, 6.2], [10.95, 11.2, 7, 10.6], [16.6, 18, 9.2, 11.3], [12.8, 14.6, 3.1, 4], [13.4, 14.3, .1, 1.6]];
  const nV = [[2.1, 0, 4.2], [7.8, 0, 11.9], [6, 5.2, 10.9], [5.2, 10.9, 11.9], [16.4, 0, 9], [13.4, 4.2, 11.9], [1, 5.2, 7.5]];
  const NF = [[E0, B1], [E1, B1]]; side(...NF, north, nOr, nV, [8, 10.8]);
  // východní bok měřený od jihu, pole u severního nároží navazují na průčelí
  const f = u => L - u, east = [[f(1.4), 8.75, 1.6, 1.85], [f(1.4), 5.4, 1.6, 1.85], [f(8.2), 8.75, 1.9, 1.85], [f(8.2), 5.4, 1.9, 1.85], [f(15.2), 8.75, 1.7, 1.85], [f(15.2), 5.4, 1.7, 1.75], [f(1.5), 2.2, 1.6, 1.4], [f(4.6), 2.2, 1.5, 1.4], [f(8), 2.6, 1.6, 1], [f(11.6), 2.2, 1.2, 1.4]];
  const eOr = [[f(2.8), L, 7.6, 8.4], [f(2.8), L, 4.2, 5], [f(6.8), f(4.6), 10, 11.7], [f(13), f(10.6), 6.3, 7.6], [0, 1.4, 7, 10], [.6, 2.4, 2.4, 4.5], [f(7.6), f(5.9), .2, 2], [0, 1.6, 11, 11.8]], eV = [[f(3.6), 0, 11.9], [f(10.2), 0, 11.9], [f(13.4), 2, 11.9], [f(5.6), 5.2, 9.8], [f(17), 0, 4]];
  side([E0, B0], [E0, B1], east, eOr, eV);
  // zadní strany bez předlohy opakují stejný rastr
  side([E1, B0], [E0, B0], north.filter(q => q[3] < 2.4), nOr, nV, [8, 10.8]); side([E1, B1], [E1, B0], east, eOr, eV);
  // vchod, stříšky, vrata, skříňky a svody na severní straně
  F(...NF[0], ...NF[1]); K.box(3.7, 6.5, 0, 1.1, 2.55, 2.65, al, M.SHEET); K.box(8.3, 10.6, 0, 1.1, 2.4, 2.5, al, M.SHEET); for (let i = 0; i < 5; i++) K.box(3.95, 6.25, -.08, -.05, .4 + i * .45, .43 + i * .45, st, M.SHEET, false); K.box(3.92, 6.28, -.1, -.08, 0, 2.43, hex(0x6b6e72), M.SHEET);
  K.box(1.4, 2.6, 0, .12, .7, 1.7, wh); K.box(2.7, 3.3, 0, .12, .7, 1.7, wh); K.box(11.1, 11.5, 0, .1, 3.2, 3.5, fr);
  // ocelová mříž předsazená před východní stěnou, převyšuje střechu
  F(E0, B0, E0, B1); for (let i = 0; i <= 9; i++) K.box(3.1 + i * .98, 3.15 + i * .98, 1.1, 1.16, 6.4, 13.9, st, M.SHEET, false); for (let i = 0; i <= 8; i++) K.box(3.1, 11.97, 1.04, 1.1, 6.4 + i * .93, 6.45 + i * .93, st, M.SHEET, false);
  for (const u of [3.12, 7.5, 11.94]) { for (const h of [6.6, 9.4, 11.8]) K.limb([u, 0, h], [u, 1.1, h], .05, .05, st, M.SHEET, 4); K.box(u - .06, u + .06, .92, 1.04, 6.3, 14, st, M.SHEET); }
  // střecha s nástavbou
  deck(K, F, E0, E1, B0, B1, H - .3); for (const [a, b] of [[[4, -5.6], [9.8, -5.6]], [[9.8, -5.6], [9.8, -13.6]], [[9.8, -13.6], [4, -13.6]], [[4, -13.6], [4, -5.6]]]) wall(K, F, a, b, H - .4, 14.9, [], LG); deck(K, F, 4, 9.8, -13.6, -5.6, 14.62);
  F(0, 0, 1, 0); for (const u of [0, 2.2, 11.4]) K.box(u, u + 1.6, -16.2, -14.8, H - .3, H + .6, al, M.SHEET); for (let i = 0; i < 7; i++) K.box(-.5 + i * 2, 1.2 + i * 2, -3.2, -3.1, H - .3, H + .15, al, M.SHEET, false);
  for (const [u, d] of [[-1.6, -.7], [15, -.7], [15, -17.3], [-1.6, -17.3]]) K.lathe(u, d, H - .3, [[.025, 0], [0, 2]], 4, al, M.SHEET);
}

export default [[S1, main], [S2, pavilon]];
