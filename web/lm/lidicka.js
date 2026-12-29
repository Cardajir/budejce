// Rožnov a Roudenská: statek Lidická 215 s bránou, knihovna Lidická 240 a Dům-socha čp. 523
import {Kit, M, hex, mix, arch, rect, text, face, slope, site, along, hip} from '../kit.js';

// sedlová střecha nad obdélníkem, hřeben rovnoběžně s d; e přesah okapu, g přesah štítu, ov převis za roh
const gableD = (K, [a, b, c, d], h, H, col, e = .35, g = .15, m = (a + b) / 2) => { for (const [p, s] of [[a, -1], [b, 1]]) { const q = h - (H - h) * e / Math.abs(m - p); slope(K, [[p + s * e, d + g, q], [p + s * e, c - g, q], [m, c - g, H], [m, d + g, H]], col, M.TILE); for (const v of [d + g, c - g]) { const n = v > c ? 1 : -1; K.quad(K.w(p + s * e, v, q - .14), K.w(m, v, H - .14), K.w(m, v, H), K.w(p + s * e, v, q), K.n(0, n, 0), mix(col, [0, 0, 0], .25), M.TILE); K.quad(K.w(p + s * e, v, q - .14), K.w(m, v, H - .14), K.w(m, v - n * (g + .02), H - .14), K.w(p + s * e, v - n * (g + .02), q - .14), K.n(0, 0, -1), mix(col, [0, 0, 0], .4), M.WOOD); } } };

// ---------- Lidická 215: štít se čtyřmi okny, branka, vjezd a zeď se stínkami
const LI = {A: [-655.7, -3029.1], u: [.0712, -.9975], box: [2, 20, -50, -20], at: [2, 10, 20], solid: [[9, 26.5, -.45, .05]]};
function farm(K, z) {
  const F = site(K, LI, z), L = 8.95, E = 3.95, R = 7.8, c = hex(0xc9c8c3), t = hex(0xc4a468), te = hex(0x3f807c), td = hex(0x47706d), ti = hex(0x5d4238), rt = hex(0x9a5236), pl = hex(0x8c857a), wd0 = hex(0x6b9692), O = {c, k: 0, rev: t}, D = 41.9;
  // štít do ulice
  F(0, 0, L, 0); const q = [1.3, 3, 4.75, 6.5].map(u => ({u, y: 1.15, w: .95, h: 1.65, t: 3, m: 0})), hi = [3.6, 5.45].map(u => ({u, y: 4.75, w: .62, h: .95, t: 3, m: 0})), top = L / 2;
  K.prism([[0, -1.5], [L, -1.5], [L, E], [top, R], [0, E]], [...q, ...hi].map(a => rect(a.u, a.y, a.w, a.h)), -.28, 0, c, 0, c);
  for (const a of [...q, ...hi]) { const u0 = a.u - a.w / 2, u1 = a.u + a.w / 2, y = a.y + a.h, b = a.h > 1; K.glass(a.u, a.y, a.w, a.h, -.2, 5, a.u / 9, 0);
    for (const [p, r, s, v] of [[u0, u0 + .08, a.y, y], [u1 - .08, u1, a.y, y], [u0, u1, a.y, a.y + .08], [u0, u1, y - .08, y], [a.u - .035, a.u + .035, a.y, b ? y - .55 : y], [u0, u1, y - (b ? .6 : .48), y - (b ? .5 : .43)]]) K.box(p, r, -.2, -.13, s, v, te, M.WOOD, false);
    // šambrána s lomeným vrškem a vykrojenou suknicí
    if (b) K.prism([[u0 - .2, a.y - .55], [u0, a.y - .55], [u0 + .06, a.y - .4], [a.u - .25, a.y - .36], [a.u, a.y - .42], [a.u + .25, a.y - .36], [u1 - .06, a.y - .4], [u1, a.y - .55], [u1 + .2, a.y - .55], [u1 + .2, a.y - .15], [u1 + .16, a.y + .1], [u1 + .16, y + .1], [u1 + .22, y + .2], [a.u, y + .42], [u0 - .22, y + .2], [u0 - .16, y + .1], [u0 - .16, a.y + .1], [u0 - .2, a.y - .15]], [rect(a.u, a.y, a.w, a.h)], 0, .05, t); else K.prism(rect(a.u, a.y - .14, a.w + .28, a.h + .28), [rect(a.u, a.y, a.w, a.h)], 0, .05, t);
    if (b) { K.box(u0 - .03, u1 + .03, 0, .1, a.y - .05, a.y, te, M.WOOD); K.prism([[u0 - .16, a.y - .38], [u1 + .16, a.y - .38], [u1 + .16, a.y - .05], [u0 - .16, a.y - .05]], [], 0, .045, t); } }
  for (const [a, b] of [[0, .32], [L - .5, L]]) K.box(a, b, 0, .07, .55, E - .2, t); K.box(0, L, 0, .09, E - .2, E + .08, t);
  for (const s of [-1, 1]) { const p = v => [top + s * (top - v), E + (R - E) * v / top]; K.prism([p(0), p(top), [top, R - .42], p(.02).map((v, i) => i ? v - .05 : v - s * .42)], [], 0, .1, t); }
  K.box(-.02, L, 0, .05, -1.5, .34, pl, M.STONE); K.box(0, L, 0, .04, .34, .5, hex(0x55524f), M.STONE); for (const [u, a, b] of [[7.55, .5, 1.2], [8.1, .5, 1.3]]) K.box(u - .22, u + .22, 0, .12, a, b, hex(0x8b9194), M.SHEET); K.box(7.7, 7.95, 0, .05, 3.2, 3.42, hex(0x5a2f22));
  for (let i = 0; i < 4; i++) K.box(top - .42 + i * .05, top + .42 - i * .05, 0, .02, 6.35 + i * .07, 6.385 + i * .07, hex(0x77777a), 0, false); K.box(top - .1, top + .1, 0, .025, 6.25, 6.68, hex(0x77777a), 0, false);
  // dlouhé stavení za štítem a příčné křídlo na konci dvora
  along(F, [[L, 0], [L, -D], [0, -D], [0, 0]], (l, i) => { const w = i == 0 ? [4, 8, 13, 17.5, 24, 30, 36].map((u, j) => j % 3 == 2 ? {u, y: 0, w: 1.1, h: 2.1, t: 2} : {u, y: 1.1, w: .95, h: 1.3, t: 0}) : []; face(K, l, E, w, O); if (i == 1) K.prism([[0, E], [l, E], [l / 2, R]], [], -.3, 0, c); });
  F(0, 0, L, 0); gableD(K, [0, L, -14.5, 0], E, R, ti, .3); gableD(K, [0, L, -D, -14.8], E, R - .05, rt, .4, .1); K.box(2.6, 3.2, -9.3, -8.7, 6, 8.5, hex(0x8a5a48), M.BRICK); K.box(5.6, 6.2, -26.3, -25.7, 6, 8.4, hex(0x8a5a48), M.BRICK);
  const w0 = -1.2, w1 = 28.5, g0 = -58.6, g1 = -49.2; along(F, [[w0, g1], [w1, g1], [w1, g0], [w0, g0], [w0, g1]], (l, i) => { face(K, l, 4.2, i ? [] : [8, 12, 16, 21, 25].map((u, j) => j == 2 ? {u, y: 0, w: 2.6, h: 2.8, t: 2} : {u, y: 1.2, w: .9, h: 1.1, t: 0}), O); if (i % 2) K.prism([[0, 4.2], [l, 4.2], [l / 2, 8]], [], -.3, 0, c); });
  F(0, 0, L, 0); { const m = (g0 + g1) / 2; for (const [p, s] of [[g0, -1], [g1, 1]]) slope(K, [[w0 - .15, p + s * .4, 3.88], [w1 + .15, p + s * .4, 3.88], [w1 + .15, m, 8.05], [w0 - .15, m, 8.05]], rt, M.TILE); }
  along(F, [[4, -D], [4, g1]], l => face(K, l, 3.5, [{u: 3.6, y: 0, w: 2.8, h: 2.8, t: 2}], O)); along(F, [[w0, g1], [w0, -D]], l => face(K, l, 4.2, [], O)); F(0, 0, L, 0); slope(K, [[4.3, -D, 3.4], [4.3, g1, 3.4], [w0 - .2, g1, 4.7], [w0 - .2, -D, 4.7]], rt, M.TILE);
  // branka a vysoká zeď s vjezdem
  const wood = (m, y, w, h, r, n) => { K.prism(arch(m, y, w, h - r, r, 14), [], -.3, -.22, wd0, M.WOOD); for (let i = 1; i < n; i++) K.box(m - w / 2 + w * i / n - .012, m - w / 2 + w * i / n + .012, -.22, -.21, y, y + h - r - .06, td, M.WOOD, false); K.box(m - w / 2, m + w / 2, -.22, -.18, y + h - r - .06, y + h - r + .06, wd0, M.WOOD); for (let i = 1; i < n; i++) { const a = Math.PI * i / n, x = Math.cos(a), v = Math.sin(a), e = .014; K.prism([[m + x * .24 * w / 3 + v * e, y + h - r + .07 + v * .24], [m + x * w / 2 + v * e, y + h - r + v * r], [m + x * w / 2 - v * e, y + h - r + v * r], [m + x * .24 * w / 3 - v * e, y + h - r + .07 + v * .24]], [], -.22, -.21, td, M.WOOD); } };
  const g = 14.7, wall = (a, b, h, holes) => K.prism([[a, -1.5], [b, -1.5], [b, h], [a, h]], holes, -.42, 0, c, 0, c, true);
  wall(L, 10.95, 3.25, [arch(9.95, 0, .95, 1.5, .48, 12)]); K.box(L, 10.95, -.5, .1, 3.25, 3.42, t); wood(9.95, 0, .95, 1.98, .48, 7); K.box(9.75, 10.1, -.2, -.05, 1.05, 1.3, hex(0x4e2a20), M.SHEET);
  K.prism([[10.95, -1.5], [17.9, -1.5], [17.9, 4.75], [15.6, 4.72], [13.2, 4.6], [10.95, 4.4]], [arch(g, 0, 3.3, 1.85, 1.65, 18)], -.42, 0, c, 0, c, true); K.prism([[10.88, 4.4], [13.2, 4.6], [15.6, 4.72], [17.97, 4.75], [17.97, 4.97], [15.6, 4.94], [13.2, 4.82], [10.88, 4.62]], [], -.52, .1, t, 0, null, true);
  wood(g, 0, 3.3, 3.5, 1.65, 18); K.box(g - .05, g + .05, -.22, -.15, 0, 3.45, wd0, M.WOOD); for (const e of [-1, 1]) K.box(g + e * .85 - .72, g + e * .85 + .72, -.22, -.17, .12, .24, wd0, M.WOOD);
  // zeď se stínkami
  wall(17.9, 26.55, 2.95, []); for (let i = 0; i < 11; i++) { const u = 18.25 + i * .79; K.box(u - .2, u + .2, -.42, 0, 2.95, 3.3, c); K.box(u - .24, u + .24, -.46, .04, 3.3, 3.37, hex(0xa9a59c), 0, false); }
  K.prism([[18, 1], [26.4, .75], [26.4, 1.5], [25, 2.2], [23.6, 2], [22.2, 2.45], [20.4, 2.15], [18.6, 2.35], [18, 1.9]], [], -.01, .006, hex(0xb9b8b3)); for (const [a, b, h] of [[L, 9.42, .42], [10.48, 13.05, .42], [16.35, 26.55, .4]]) K.box(a, b, 0, .04, -1.5, h, hex(0x55524f), M.STONE);
}

// ---------- Lidická 240, knihovna: přízemní dům podél ulice, za ním dvorní křídlo
const KN = {A: [-683.7, -2921.7], u: [-.0499, .9988], box: [2, 22, -26, -2], at: [2, 10, 18], solid: []};
function library(K, z) {
  const F = site(K, KN, z), L = 20.03, E = 3.32, R = 7.05, r = -6.3, B = -9.3, c = hex(0xccba92), w = hex(0xcccbc6), ti = hex(0x7c4433), br = hex(0x6a3a2c), dk = hex(0x1f1e20), pl = hex(0x96979a), O = {c, k: 0, rev: w};
  F(0, 0, L, 0); const q = [[2.5, .78], [4.7, .82], [7.48, .88], [9.65, .96], [14.63, 1.06], [17.4, 1.05]].map(([u, w]) => ({u, y: 1.02, w, h: 1.62, t: 5, m: 1})), dr = {u: 12.13, y: .02, w: 1.4, h: 2.28, t: 5, m: 0}; face(K, L, E, [...q, dr], O);
  for (const a of [...q, dr]) { const u0 = a.u - a.w / 2, u1 = a.u + a.w / 2, y = a.y + a.h, b = a == dr ? .1 : a.y; for (const [p, s] of [[u0 - .15, u0], [u1, u1 + .15]]) K.box(p, s, 0, .035, b, y + .15, w, 0, false); K.box(u0, u1, 0, .035, y, y + .15, w); if (a != dr) { K.box(u0 - .2, u1 + .2, 0, .12, a.y - .08, a.y, br, M.TILE); K.box(u0, u1, -.24, -.18, y - .52, y - .45, dk, M.WOOD); } }
  for (const u of [11.48, 12.62]) K.box(u - .05, u + .05, -.22, -.14, 0, 2.28, dk, M.SHEET); K.box(11.4, 12.85, -.22, -.14, 1.85, 1.95, dk, M.SHEET); K.box(12.2, 12.55, -.14, -.13, .95, 1.5, w); K.box(12.2, 12.55, -.14, -.13, .2, .75, w); K.box(11.4, 12.86, 0, .3, -.8, .02, pl, M.STONE);
  text(K, 12.05, 2.52, .27, 'KNIHOVNA', .01, hex(0x1f8a93), 0); K.box(10.3, 10.98, 0, .04, 1.55, 2.36, hex(0x2a6d97)); K.box(10.3, 10.98, .04, .05, 2.18, 2.36, hex(0xb5552a)); K.box(10.55, 10.95, .04, .05, 1.82, 2.12, w); for (const y of [1.6, 1.7]) K.box(10.35, 10.93, .04, .05, y, y + .06, w); K.box(13.08, 13.32, 0, .03, 2.34, 2.5, hex(0x8e2422)); K.box(13.08, 13.32, 0, .03, 2.14, 2.3, hex(0x8e2422)); K.box(10.55, 10.9, 0, .03, .35, .85, hex(0x77564a), M.SHEET);
  // odřený sokl, okap a svod
  K.box(0, 11.4, 0, .03, -1.5, .3, pl, M.STONE); K.box(12.86, L, 0, .03, -1.5, .3, pl, M.STONE); for (let i = 0; i < 9; i++) { const u = 1.1 + i * 2.3, a = .5 + i * 37 % 5 * .1; if (Math.abs(u - 12.1) > 1.4) K.prism([[u - a, .16], [u - a * .3, .1], [u + a, .14], [u + a * .8, .27], [u + .1, .36], [u - a * .7, .31]], [], 0, .034, hex(0xa5a39d), M.STONE); }
  K.limb([-.1, .42, 3.07], [L + .1, .42, 3.07], .07, .07, br, M.SHEET, 6); K.box(8.32, 8.42, .02, .12, .1, 2.7, br, M.SHEET); K.limb([8.37, .07, 2.7], [8.37, .4, 3.03], .05, .05, br, M.SHEET, 6);
  // štíty, zadní stěna a střecha
  const back = 3.75, gab = p => [[p(0), E], [p(-r), R - .05], [p(-B), back]];
  F(L, 0, L, B); face(K, -B, E, [{u: 6.3, y: 1, w: .9, h: 1.3}], O); K.prism([[0, E], [-B, E], ...gab(v => v).slice(1).reverse()], [rect(6, 4.2, .7, .9)], -.3, 0, c); K.glass(6, 4.18, .74, .94, -.2, 0, .4, 1); F(0, B, 0, 0); face(K, -B, E, [], O); K.prism([[0, E], [-B, E], ...gab(v => -B - v).slice(1)], [rect(-B - 6, 4.2, .7, .9)], -.3, 0, c); K.glass(-B - 6, 4.18, .74, .94, -.2, 0, .7, 1);
  F(L, B, 0, B); face(K, L, back, [9.5, 12.5, 15.5].map((u, i) => i == 1 ? {u, y: 0, w: 1.1, h: 2.1, t: 2} : {u, y: 1, w: 1, h: 1.4}), O);
  F(0, 0, L, 0); slope(K, [[-.12, .42, 3.12], [L + .12, .42, 3.12], [L + .12, r, R], [-.12, r, R]], ti, M.TILE); slope(K, [[-.12, B - .35, 3.45], [L + .12, B - .35, 3.45], [L + .12, r, R], [-.12, r, R]], ti, M.TILE); K.box(-.12, L + .12, r - .12, r + .12, R - .06, R + .05, mix(ti, [1, .6, .4], .12), M.TILE); K.box(-.1, L + .1, 0, .4, 3.05, 3.12, br, M.WOOD);
  for (const u of [-.12, L + .12]) { const n = K.n(Math.sign(u), 0, 0); for (const [d, h] of [[.42, 3.12], [B - .35, 3.45]]) K.quad(K.w(u, d, h - .14), K.w(u, r, R - .14), K.w(u, r, R), K.w(u, d, h), n, br, M.WOOD); }
  K.box(8, 8.7, -7.3, -6.7, 6, 7.55, hex(0x8a5a48), M.BRICK); for (const u of [4.5, 7.6, 14]) K.limb([u, r, R], [u, r, R + 1.1], .015, .01, dk, M.SHEET, 4);
  // dvorní křídlo podle výšek z leteckého měření
  const P = [[L, -8.1], [18, -29.6], [10.7, -28.5], [12.65, -8.8]], e = 2.9, H = 6.5; along(F, P, (l, i) => { face(K, l, e, i == 2 ? [3, 6.5, 10, 14].map((u, j) => j == 1 ? {u, y: 0, w: 1, h: 2, t: 2} : {u, y: 1, w: .9, h: 1.2}) : [], O); if (i == 1) K.prism([[0, e], [l, e], [l / 2, H]], [], -.3, 0, c); });
  F(0, 0, L, 0); const a = [16.4, -7, H], b = [14.32, -29.3, H]; slope(K, [[L + .25, -8.2, e - .2], [18.25, -29.9, e - .2], b, a], ti, M.TILE); slope(K, [[12.35, -8.8, e - .2], [10.4, -28.7, e - .2], b, a], ti, M.TILE);
  // zeď dvora na severu
  K.box(L + .13, 28.8, -.4, -.05, -1.5, 2.6, hex(0xa5684a), M.BRICK); K.box(L + .13, 28.8, -.48, .03, 2.6, 2.72, hex(0x6f3b2c), M.TILE);
}

// ---------- Dům-socha, Roudenská čp. 523: oblé těleso ze tří dílů přistavěné k domu
const DS = {A: [180.3, -1617], u: [.9670, -.2549], box: [8, 20, -9, 1.5], at: [24], solid: []}, wd = (x, y) => { const a = x - DS.A[0], b = y - DS.A[1]; return [DS.u[0] * a + DS.u[1] * b, DS.u[1] * a - DS.u[0] * b]; };
const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sb = (a, b) => a.map((v, i) => v - b[i]), nz = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
// uzavřená hladká křivka bodů, n dílků na úsek
const loop = (p, n = 4) => p.flatMap((_, i) => { const l = p.length, [a, b, c, d] = [p[(i + l - 1) % l], p[i], p[(i + 1) % l], p[(i + 2) % l]]; return Array.from({length: n}, (_, j) => { const t = j / n; return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)); }); });
// hladká plocha z řad uzavřených křivek [u, d, h]
function skin(K, g, m, col, k = 0) {
  const n = g[0].length, W = g.map(r => r.map(p => K.w(...p))), C = K.w(...m), N = W.map((r, j) => r.map((p, i) => { const a = sb(r[(i + 1) % n], r[(i + n - 1) % n]), b = sb((W[j + 1] ?? r)[i], (W[j - 1] ?? r)[i]), q = nz(cr(a, b)), o = sb(p, C); return q[0] * o[0] + q[1] * o[1] + q[2] * o[2] < 0 ? q.map(v => -v) : q; }));
  for (let j = 1; j < g.length; j++) for (let i = 0; i < n; i++) { const e = (i + 1) % n; K.quad(W[j - 1][i], W[j - 1][e], W[j][e], W[j][i], [N[j - 1][i], N[j - 1][e], N[j][e], N[j][i]], col, k); }
}
// trubka podél čáry; ref = směr, který není rovnoběžný s čarou
function tube(K, p, r, col, k = 0, seg = 5, ref = [0, 0, 1], closed = false) {
  const n = p.length, R = p.map((q, i) => { const t = nz(sb(p[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], p[closed ? (i + n - 1) % n : Math.max(0, i - 1)])), a = nz(cr(t, ref)), b = cr(a, t); return Array.from({length: seg}, (_, j) => { const f = j / seg * Math.PI * 2, d = a.map((v, m) => v * Math.cos(f) + b[m] * Math.sin(f)); return [K.w(...q.map((v, m) => v + d[m] * r)), K.n(...d)]; }); });
  for (let i = closed ? 0 : 1; i < n; i++) { const A = R[(i + n - 1) % n], B = R[i]; for (let j = 0; j < seg; j++) { const e = (j + 1) % seg; K.quad(A[j][0], A[e][0], B[e][0], B[j][0], [A[j][1], A[e][1], B[e][1], B[j][1]], col, k); } }
}
const circ = (u, h, r, d, n = 20) => Array.from({length: n}, (_, i) => [u + Math.cos(i / n * Math.PI * 2) * r, d, h + Math.sin(i / n * Math.PI * 2) * r]);
// kulaté okno s mozaikovým rámem v rovině rámu zdi
const port = (K, u, h, r, d, rd, dk, gl) => { tube(K, circ(u, h, r, d), r * .27, rd, 0, 6, [0, 1, 0], true); tube(K, circ(u, h, r * .74, d + .02), r * .12, dk, M.SHEET, 5, [0, 1, 0], true); K.prism(circ(u, h, r * .72, 0).map(p => [p[0], p[2]]), [], d - .02, d + .04, gl, M.SHEET); };
function sculpture(K, z) {
  const F = site(K, DS, z), P0 = 15, c = hex(0xab9154).map(v => v * .8), cw = hex(0xab9154), hy = hex(0xc7b062), rd = hex(0x98303a), dr = hex(0x5e161c), gl = hex(0x20262b), ti = hex(0x6e4034), ir = hex(0xa5a9ab), wh = hex(0xcdcdca), dk = hex(0x43302a), dots = [hex(0xc9c6bb), hex(0xb9643a), hex(0xd0cdc4), hex(0x8f7f5c), hex(0xb7b8b4)], O = {c: hy, k: 0, rev: hy};
  // starší dům: hladké žluté stěny, mansarda, vikýř se dvěma okny
  const L = 7.45, D = 10.8, E = 7.9; along(F, [[0, 0], [L, 0], [L, -D], [0, -D], [0, 0]], (l, i) => { const w = [[1.9, 5.4], [], [2, 5.4], [2.4, 5.4, 8.4]][i].flatMap(u => [1.1, 4].map(y => ({u, y, w: 1.15, h: 1.45, t: 5}))); face(K, l, E, w, O); if (!i) for (const y of [1.1, 4]) { K.box(1.3, 2.5, -.2, .02, y - .02, y + 1.47, dk, M.WOOD); for (let h = y + .06; h < y + 1.4; h += .12) K.box(1.36, 2.44, .02, .04, h, h + .05, mix(dk, [1, 1, 1], .12), M.WOOD, false); } K.box(-.02, l + .02, 0, .05, 3.55, 3.63, rd); });
  F(0, 0, L, 0); { const q = [0, L, -D, 0], f = (o, h) => [[-o, o, h], [L + o, o, h], [L + o, -D - o, h], [-o, -D - o, h]], a = f(.45, E - .1), b = f(-1.5, 10.2); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; slope(K, [a[i], a[j], b[j], b[i]], ti, M.TILE); } K.box(-.45, L + .45, -D - .45, .45, E - .2, E - .1, dk, M.WOOD); hip(K, [1.5, L - 1.5, -D + 1.5, -1.5], 10.2, 11.5, ti, M.TILE);
    K.box(2.4, 5.2, -2.2, .02, E - .2, 9.75, hy); for (const u of [3.15, 4.45]) { K.prism(rect(u, 8.15, 1.02, 1.32), [rect(u, 8.25, .84, 1.12)], 0, .06, wh); K.glass(u, 8.25, .84, 1.12, .04, 0, u / 7, 1); } slope(K, [[2.1, .3, 9.7], [5.5, .3, 9.7], [5.2, -2.6, 10.6], [2.4, -2.6, 10.6]], ti, M.TILE); K.box(5.6, 6.2, -6.4, -5.8, 10, 12, hex(0x8a5a48), M.BRICK); }
  K.box(L, 13.2, -9.9, -2.5, -1.5, 8, cw); hip(K, [L - .3, 13.5, -10.2, -2.5], 8, 9.7, ti, M.TILE);
  // zadní válec s terasou a červenou kopulí
  const [cu, cd] = wd(193, -1616.5), N = 40, ring = (r, h) => Array.from({length: N}, (_, i) => { const a = i / N * Math.PI * 2; return [cu + Math.cos(a) * r, cd + Math.sin(a) * r, typeof h == 'function' ? h(a) : h]; });
  const dp = [[-1.5, 5.1], [1.5, 5.2], [4.4, 5.22], [4.9, 5.12], [6.4, 5.02], [7.6, 4.9], [8.15, 4.72], [8.3, 4.5], [8.25, 4.35]], rad = h => { for (let i = 1; i < dp.length; i++) if (h <= dp[i][0]) { const [a, p] = dp[i - 1], [b, q] = dp[i]; return p + (q - p) * (h - a) / (b - a); } return 4.4; };
  skin(K, dp.map(([h, r]) => ring(r, h)), [cu, cd, 3], c, P0); K.lathe(cu, cd, 8.1, [[4.45, 0], [0, .01]], N, hex(0x8b857b), M.STONE);
  for (const [h, w, r] of [[6.35, .12, .035], [7.35, .2, .04], [4.75, .08, .03]]) tube(K, Array.from({length: N}, (_, i) => { const a = i / N * Math.PI * 2, y = h + Math.sin(a * 2 + h) * w, q = rad(y) + .01; return [cu + Math.cos(a) * q, cd + Math.sin(a) * q, y]; }), r, rd, 0, 4, [0, 0, 1], true);
  const dot = (u, d, h, i) => K.lathe(u, d, h, [[0, -.07 - i % 3 * .015], [.07 + i % 3 * .015, 0], [0, .07 + i % 3 * .015]], 5, dots[i * 7 % 5], M.SHEET); for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2 + i % 5 * .02; for (const h of [7.85, 5]) { const y = h + i * 3 % 7 * .025 - .07; dot(cu + Math.cos(a) * (rad(y) - .04), cd + Math.sin(a) * (rad(y) - .04), y, i); } }
  K.lathe(cu, cd, 8.1, [[2.9, 0], [2.85, 1.05], [3, 1.1], [2.85, 1.4], [2.4, 2.05], [1.6, 2.6], [.7, 2.9], [0, 2.98]], 24, rd, M.SHEET); K.limb([cu - 2.6, cd + 1.8, 8], [cu - 2.6, cd + 1.8, 11.6], .03, .015, ir, M.SHEET, 4);
  // zábradlí: sloupky a tenké vodorovné pruty mírně vykloněné ven
  const rail = (p, closed) => { p = p.filter((_, i) => i % 2 == 0); const n = p.length, m = p.reduce((a, q) => [a[0] + q[0] / n, a[1] + q[1] / n], [0, 0]), o = (q, t) => { const x = q[0] - m[0], y = q[1] - m[1], l = Math.hypot(x, y); return [q[0] + x / l * t * .22, q[1] + y / l * t * .22, q[2] + t]; }; for (let j = 1; j < 8; j++) tube(K, p.map(q => o(q, j * .14)), j == 7 ? .028 : .013, ir, M.SHEET, 3, [0, 0, 1], closed); for (let i = 0; i < n; i += 2) K.limb(o(p[i], -.05), o(p[i], .98), .022, .022, ir, M.SHEET, 4); };
  rail(ring(4.45, 8.25), true);
  // okna válce: kulatá na jihu, velké oblé k jihovýchodu; a = úhel v půdorysu
  const at = (a, h) => { const r = rad(h), p = [cu + Math.cos(a) * r, cd + Math.sin(a) * r], t = [Math.sin(a), -Math.cos(a)]; F(p[0], p[1], p[0] + t[0], p[1] + t[1]); };
  for (const [a, h, r] of [[2.62, 5.85, .42], [1.98, 5.9, .44], [1.5, 5.85, .33]]) { at(a, h); port(K, 0, h, r, .02, rd, dr, gl); }
  at(.95, 6.9); { const q = loop([[-1.15, 6.55], [-.4, 6.15], [.6, 6.05], [1.1, 6.6], [.95, 7.25], [0, 7.4], [-1, 7.2]], 3); K.prism(q, [], -.5, .1, gl, M.SHEET); tube(K, q.map(p => [p[0], .1, p[1]]), .09, rd, 0, 5, [0, 1, 0], true); }
  // přední věž s terasou
  F(0, 0, L, 0); const tw = loop([[196, -1611.9], [198.6, -1612.2], [200.6, -1613.4], [201.7, -1616], [202.3, -1618.9], [203, -1621.4], [202.9, -1623.6], [201.3, -1625], [199, -1624.6], [197.3, -1622.8], [196, -1619], [195, -1615]].map(p => wd(...p)), 4), tm = tw.reduce((a, q) => [a[0] + q[0] / tw.length, a[1] + q[1] / tw.length], [0, 0]), tr = (s, h) => tw.map(q => [tm[0] + (q[0] - tm[0]) * s, tm[1] + (q[1] - tm[1]) * s, h]);
  skin(K, [[-1.5, 1.1], [1, 1.1], [2.6, 1.07], [3.6, 1.01], [4.6, .95], [5.1, .92], [5.25, .87], [5.2, .83]].map(([h, s]) => tr(s, h)), [...tm, 2], c, P0); { const q = tr(.85, 5.12); for (let i = 0; i < q.length; i++) K.tri(K.w(...tm, 5.12), K.w(...q[i]), K.w(...q[(i + 1) % q.length]), K.n(0, 0, 1), hex(0x8b857b), M.STONE); rail(tr(.88, 5.2), true); }
  tube(K, tr(.965, 4.55), .035, rd, 0, 4, [0, 0, 1], true); tr(.935, 5).forEach((q, i) => { dot(q[0], q[1], 4.95 + i * 3 % 5 * .03, i); });
  // vstupní část: klenutý hřbet stoupá od ulice k věži
  const fr = loop([[197.6, -1621.5], [197.2, -1624.2], [197.1, -1626.6], [197.6, -1628.2], [199, -1628.75], [201.2, -1628.9], [203.4, -1628.95], [204.9, -1628.3], [205.3, -1626.6], [204.6, -1624], [203.5, -1621], [200.4, -1619.5]].map(p => wd(...p)), 4), [a0, a1] = [wd(200.7, -1627), wd(200.2, -1621.6)], e3 = 4.6;
  const surf = (i, f) => { const q = fr[(i + fr.length) % fr.length], v = sb(a1, a0), t = Math.max(0, Math.min(1, ((q[0] - a0[0]) * v[0] + (q[1] - a0[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2))), H = 3.65 + 1.4 * t * t * (3 - 2 * t), m = [a0[0] + v[0] * t, a0[1] + v[1] * t], s = f <= 0 ? 1 : (1 - Math.min(1, f) ** e3) ** (1 / e3); return [m[0] + (q[0] - m[0]) * s, m[1] + (q[1] - m[1]) * s, f * H]; };
  skin(K, [-.4, 0, .25, .45, .6, .72, .82, .9, .955, .988, 1].map(f => fr.map((_, i) => surf(i, f))), [...wd(200.5, -1624.5), 1], c, P0);
  // červené mozaikové pruhy: sokl a pruh stoupající doprava, tenké linky na hřbetu
  const line = (i0, i1, f, r) => tube(K, Array.from({length: i1 - i0 + 1}, (_, j) => surf(i0 + j, f(j / (i1 - i0)))), r, rd, 0, 5); line(19, 40, () => .035, .1); line(19, 40, t => .07 + .2 * Math.min(1, t * 1.7), .065); line(22, 42, t => .8 - .06 * Math.sin(t * 5), .03);
  // vchod: tlustý oblý límec, prosklená stěna s červenými rámy
  { const p = wd(197.45, -1628.6), q = wd(201.75, -1629), W = F(...p, ...q), m = W / 2, A = (w, hs, r) => arch(m, -.3, w, hs + .3, r, 16), pth = (w, hs, r, d) => { const o = A(w, hs, r); return [o[0], ...o.slice(2).reverse(), o[1]].map(v => [v[0], d, v[1]]); };
    tube(K, pth(3.9, 1.25, 1.85, .12), .42, c, P0, 8, [0, 1, 0]); tube(K, pth(3.08, 1.2, 1.48, .3), .08, rd, M.SHEET, 5, [0, 1, 0]); K.prism(A(3.2, 1.2, 1.55), [], -.02, .2, hex(0x17191b), M.SHEET);
    for (const u of [m - .9, m, m + .9]) K.box(u - .055, u + .055, .2, .32, 0, u == m ? 2.15 : 2.35, rd, M.SHEET); K.box(m - 1.4, m + 1.4, .2, .33, 2.12, 2.24, rd, M.SHEET); K.box(m - 1.5, m + 1.5, .2, .3, -.3, .05, rd, M.SHEET); K.box(m - .98, m - .92, .32, .36, .95, 1.25, wh, M.SHEET); K.ball(m - .4, .5, 2.95, .07, wh, 0); }
  // velké kulaté okno, hranaté okno a trubka ve věži
  F(...wd(202.9, -1629.02), ...wd(204.9, -1628.42)); port(K, 1.05, 1.75, .56, .12, rd, dr, gl);
  { const p = wd(202.95, -1622.9), q = wd(202.75, -1620.6); F(...p, ...q); const o = [[.5, 3.35], [1.55, 3.3], [1.5, 4.25], [1.05, 4.45], [.55, 4.4]]; K.prism(o, [], -.6, .16, gl, M.SHEET); tube(K, o.map(v => [v[0], .16, v[1]]), .07, dr, M.SHEET, 5, [0, 1, 0], true); }
  F(0, 0, L, 0); { const [u, d, h] = surf(25, .9); tube(K, [[u, d - .5, h - .1], [u, d + .1, h], [u, d + .3, h + .1], [u + .02, d + .36, h + .3], [u + .14, d + .4, h + .42], [u + .42, d + .45, h + .45]], .085, rd, M.SHEET, 8, [.3, 0, 1]); K.ball(u + .42, d + .45, h + .45, .1, dr, M.SHEET, 1, 6); }
  // bílá lampa s hlavou na ohnutém krku
  { const [u, d] = wd(206.4, -1628.4), P = [[u, d, -1.5], [u + .02, d, 1], [u + .1, d, 2.1], [u + .08, d, 2.6], [u - .18, d, 3.05], [u - .5, d, 3.4], [u - .6, d, 3.7]]; for (let i = 1; i < P.length; i++) K.limb(P[i - 1], P[i], [.15, .14, .13, .125, .12, .1, .09][i - 1], [.14, .13, .125, .12, .1, .09][i - 1], wh, 0, 9);
    const hu = u - .62, h = 4.08; K.ball(hu, d, h + .1, .29, wh, 0, 1.45, 14); K.ball(hu - .02, d + .06, h - .18, .21, wh, 0, 1.15, 10); K.limb([hu, d + .27, h + .16], [hu, d + .33, h - .08], .025, .05, wh, 0, 6); for (const e of [-1, 1]) { K.ball(hu + e * .11, d + .22, h + .1, .055, hex(0x9d9d9b), 0, .5, 6); K.limb([hu + e * .17, d + .22, h + .2], [hu + e * .05, d + .27, h + .19], .018, .018, wh, 0, 4); } K.limb([hu - .06, d + .27, h - .23], [hu + .06, d + .27, h - .23], .02, .02, hex(0xa9a5a3), 0, 5); K.ball(u - .1, d + .18, 2.95, .07, dk, M.SHEET); }
}

export default [[LI, farm], [KN, library], [DS, sculpture]];
