// Jírovcova třída a okolí podle fotografií: gymnázium, nárožní dům B. Smetany / Jírovcova a F. Šrámka 29.
// Boky, dvorní strany a zadní křídla jsou odhad, výšky a střechy podle DMP.
import {M, hex, arch, rect, site, slope, hip, bands} from '../kit.js';

const DK = hex(0x25262a), GUT = hex(0x4c4440);
// zeď s okny, oblouky na málo dílků
function wall(K, L, H, ws, c, {k = 0, h0 = -1.5, dp = -.3, rev = c, t = 5, n = 5} = {}) {
  K.prism([[0, h0], [L, h0], [L, H], [0, H]], ws.map(q => q.r ? arch(q.u, q.y, q.w, q.h - q.r, q.r, n) : rect(q.u, q.y, q.w, q.h)), dp, 0, c, k, rev);
  ws.forEach((q, i) => q.no || K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, dp + .08, q.t ?? t, (i * .377 + L * .13) % 1, q.m ?? 2));
}
// plochý obrazec na zdi bez boků
const flat = (K, p, d, c, k = 0) => { for (let i = 2; i < p.length; i++) K.tri(K.w(p[0][0], d, p[0][1]), K.w(p[i - 1][0], d, p[i - 1][1]), K.w(p[i][0], d, p[i][1]), K.n(0, 1, 0), c, k); };
const pan = (K, u, w, a, b, d, c, k = M.STONE) => flat(K, [[u - w / 2, a], [u + w / 2, a], [u + w / 2, b], [u - w / 2, b]], d, c, k);
// lišta: líc, vršek a spodek
const bar = (K, a, b, d, h0, h1, c, k = 0) => { K.quad(K.w(a, d, h0), K.w(b, d, h0), K.w(b, d, h1), K.w(a, d, h1), K.n(0, 1, 0), c, k); K.quad(K.w(a, 0, h1), K.w(b, 0, h1), K.w(b, d, h1), K.w(a, d, h1), K.n(0, 0, 1), c, k); K.quad(K.w(a, 0, h0), K.w(b, 0, h0), K.w(b, d, h0), K.w(a, d, h0), K.n(0, 0, -1), c, k); };
// sloupek nebo konzola na zdi: líc a boky
const post = (K, a, b, d, h0, h1, c, k = 0) => { K.quad(K.w(a, d, h0), K.w(b, d, h0), K.w(b, d, h1), K.w(a, d, h1), K.n(0, 1, 0), c, k); for (const [u, e] of [[a, -1], [b, 1]]) K.quad(K.w(u, 0, h0), K.w(u, d, h0), K.w(u, d, h1), K.w(u, 0, h1), K.n(e, 0, 0), c, k); };
// lišta podél lomené čáry zleva doprava: tloušťka t dovnitř, líc v d, hrana dozadu k e
function strip(K, p, t, d, c, e = 0, k = 0) {
  const N = p.slice(1).map((b, i) => { const x = b[0] - p[i][0], y = b[1] - p[i][1], l = Math.hypot(x, y); return [-y / l, x / l]; }), I = p.map((a, i) => { const m = N[Math.max(0, i - 1)], n = N[Math.min(N.length - 1, i)], x = m[0] + n[0], y = m[1] + n[1], l = Math.max(.6, (x * x + y * y) / 2); return [a[0] - x / l * t, a[1] - y / l * t]; });
  N.forEach((n, i) => { const a = p[i], b = p[i + 1], A = I[i], B = I[i + 1]; K.quad(K.w(a[0], d, a[1]), K.w(b[0], d, b[1]), K.w(B[0], d, B[1]), K.w(A[0], d, A[1]), K.n(0, 1, 0), c, k); if (e != null) K.quad(K.w(a[0], e, a[1]), K.w(b[0], e, b[1]), K.w(b[0], d, b[1]), K.w(a[0], d, a[1]), K.n(n[0], 0, n[1]), c, k); });
}
const arc = (u, h, a, r, n = 5) => Array.from({length: n + 1}, (_, i) => { const g = Math.PI * (1 - i / n); return [u + Math.cos(g) * a, h + Math.sin(g) * r]; });
// šambrána kolem okna i s nohama
const ring = (K, q, f, d, c, leg = q.h) => { const s = q.y + q.h - (q.r || 0), a = q.w / 2 + f, y = Math.max(q.y, s - leg); strip(K, [[q.u - a, y], ...(q.r ? arc(q.u, s, a, q.r + f) : [[q.u - a, s + f], [q.u + a, s + f]]), [q.u + a, y]], f, d, c, null); };
const sill = (K, q, c, e = .12) => { const a = q.u - q.w / 2 - e, b = q.u + q.w / 2 + e, y = q.y; K.quad(K.w(a, .14, y - .13), K.w(b, .14, y - .13), K.w(b, .14, y), K.w(a, .14, y), K.n(0, 1, 0), c); K.quad(K.w(a, 0, y), K.w(b, 0, y), K.w(b, .14, y), K.w(a, .14, y), K.n(0, 0, 1), c); };
// prostá zeď s okny bez ostění pro dvorní strany
const plain = (K, L, H, c, rows, g = 3.7, t = 5) => { pan(K, L / 2, L, -1.5, H, 0, c, 0); const n = Math.floor((L - .8) / g); for (const [y, w, h] of rows) for (let i = 0; i < n; i++) K.glass((i + .5) * L / n, y, w, h, .03, t, (i * .37 + y * .21) % 1, 2); };

// ---------- gymnázium Jírovcova 8
const GY = {A: [263.5, 471.3], u: [-.1011, -.9949], box: [3, 44, -62, -1], at: [2, 22, 42], solid: []};
function gym(K, z) {
  const F = site(K, GY, z), L = 44.5, D = 14.1, C = L / 2, E = 16.05, cr = hex(0xd0b586), or = hex(0xb06d49), wh = hex(0xcfccc4), gy = hex(0xa9a7a2), tl = hex(0x9a5236), sh = hex(0x3a3533);
  const X = [-19.4, -16.15, -12.87, -9.6, -6.35, -3.15, 0, 3.15, 6.35, 9.6, 12.87, 16.15, 19.4].map(v => v + C), P = [1, 11];
  F(0, 0, L, 0);
  const lo = X.map(u => ({u, y: 2.5, w: 1.7, h: 2.75, r: .35, m: 3})).filter((_, i) => !P.includes(i)), mi = X.map(u => ({u, y: 7.1, w: 1.7, h: 2.8, m: 3})), up = X.map(u => ({u, y: 11.7, w: 1.7, h: 2.75, r: .85, m: 3}));
  wall(K, L, 5.1, lo, cr, {k: M.BOSS}); wall(K, L, E, [...mi, ...up], cr, {h0: 5.1});
  // sokl, římsa přízemí stoupá nad každé okno
  const pl = [[0, X[1] - 2.2], [X[1] + 2.2, X[11] - 2.2], [X[11] + 2.2, L]]; for (const [a, b] of pl) post(K, a, b, .12, -1.5, 2, or, M.BOSS);
  for (const [a, b] of pl) strip(K, [[a, 5.12], ...lo.filter(q => q.u > a && q.u < b).flatMap(q => [[q.u - 1.2, 5.12], ...arc(q.u, 5.12, 1.05, .52, 5).slice(1, -1), [q.u + 1.2, 5.12]]), [b, 5.12]], .2, .1, wh, null);
  for (const q of lo) sill(K, q, wh);
  for (const [i, q] of mi.entries()) { sill(K, q, GUT); pan(K, q.u, 1.96, 9.93, 10.17, .08, wh, 0); pan(K, q.u, 1.9, 10.3, 11.25, .03, wh, 0); if (!P.includes(i)) { pan(K, q.u, 1.9, 5.8, 6.65, .03, gy); pan(K, q.u, 1.5, 6.62, 6.9, .04, wh); } }
  for (const q of up) { sill(K, q, GUT, .25); ring(K, q, .2, .09, wh); pan(K, q.u, .34, 14.45, 15.1, .13, wh, 0); }
  // cihlově červené pilastry s kartušemi, mezi okny římsa v patě oblouků
  const O = [-18.4, -15.1, -5.35, 4.35, 14.15, 17.45]; for (const v of O) { const a = C + v, b = a + .95; post(K, a, b, .1, 5.12, 13.45, or, M.BOSS); pan(K, (a + b) / 2, b - a, 13.6, 15.2, .1, or, 0); flat(K, [[a + .12, 13.95], [a + .47, 13.7], [a + .83, 13.95], [a + .9, 14.95], [a + .47, 15.1], [a + .05, 14.95]], .15, wh, M.STONE); }
  for (let i = 0; i <= 13; i++) { const a = i ? X[i - 1] + 1.05 : 0, b = i < 13 ? X[i] - 1.05 : L; pan(K, (a + b) / 2, b - a, 13.45, 13.62, .12, wh, 0); const m = (a + b) / 2; if (!O.some(v => Math.abs(C + v + .47 - m) < .8) && i % 13) pan(K, m, i == 6 || i == 7 ? .9 : .5, 13.85, 14.95, .04, wh); }
  bands(K, 0, L, [[15.2, 15.35, .1], [15.5, 15.78, .35], [15.78, E - .06, .6]], wh); K.box(-.6, L + .6, -.2, .68, E - .06, E + .03, GUT, M.SHEET);
  // vchody v obloukových portálech
  for (const i of P) {
    const u = X[i], pc = hex(0xc9b48c); K.prism([[u - 2.2, -1.5], [u + 2.2, -1.5], [u + 2.2, 5.15], ...arc(u, 5.15, 1.7, .6).reverse(), [u - 2.2, 5.15]], [arch(u, -1.4, 2.3, 5, 1.15, 8)], 0, .7, pc, M.BOSS, cr);
    strip(K, [[u - 2.25, 5.2], ...arc(u, 5.2, 1.7, .62), [u + 2.25, 5.2]], .17, .8, wh); strip(K, arc(u, 3.6, 1.6, 1.6, 8), .18, .74, wh, .7);
    pan(K, u, 2.3, -1.4, 4.75, .02, hex(0x6b5a45)); post(K, u - .95, u + .95, .1, .1, 2.6, hex(0x3d2620), M.WOOD); K.box(u - .02, u + .02, .1, .13, .1, 2.6, DK, M.WOOD, false); K.glass(u, 2.7, 1.9, 1.15, .06, 5, .4, 3); K.box(u - 1.15, u + 1.15, 0, .7, -1.4, .08, gy, M.STONE);
    for (const e of [-1, 1]) strip(K, arc(u + e * 1.85, 5.25, .42, .5, 4), .5, .6, wh);
    K.box(u - 1.55, u + 1.55, 0, .62, 5.6, 6.4, cr); K.box(u - 1.8, u + 1.8, 0, .85, 6.4, 6.58, wh); post(K, u - 1.45, u + 1.45, .6, 6.58, 7.02, cr, 0);
  }
  // střecha hlavního křídla s příčným hřebenem za štítem
  const R = 21.2; slope(K, [[-.1, .6, E], [L + .1, .6, E], [L + .1, -D / 2, R], [-.1, -D / 2, R]], tl, M.TILE); slope(K, [[-.1, -D - .5, E], [L + .1, -D - .5, E], [L + .1, -D / 2, R], [-.1, -D / 2, R]], tl, M.TILE);
  for (const e of [-1, 1]) slope(K, [[C, -.4, R], [C, -D / 2, R], [C + e * 4.3, -.7, 16.95], [C + e * 4.3, -.4, 16.95]], tl, M.TILE);
  // střední štít
  const T = [[5.35, E], [5.35, 16.95], ...arc(4.87, 16.95, .48, .75, 4).reverse().slice(1), [4.33, 17.3], [4, 18.15], [3.4, 18.8], [2.67, 19.35], [2.3, 19.95], [2.22, 20.6], [2.12, 21.15], [1.75, 21.55], [1.3, 21.7], [1.3, 22.3], ...arc(0, 22.3, 1.27, 1.52, 8).reverse().slice(1, 5)], half = (f, s) => f.map(([a, b]) => [C + s * a, b]), G = [...half(T, -1), ...half(T.slice(0, -1), 1).reverse()], gw = {u: C, y: 16.98, w: 1.3, h: 2.6, r: .65, m: 3};
  K.prism(G, [arch(C, gw.y, 1.3, 1.95, .65, 6)], -.45, .02, cr, 0, wh, true); K.glass(C, gw.y, 1.36, 2.64, -.15, 5, .6, 3); ring(K, gw, .2, .1, wh);
  strip(K, G.slice(1, -1), .17, .12, wh, null); K.box(C - 5.5, C + 5.5, 0, .3, 16.75, 16.93, wh); K.box(C - 1.52, C + 1.52, -.5, .32, 21.95, 22.22, wh); for (const e of [-1, 1]) { K.box(C + e * 1.7 - .82, C + e * 1.7 + .82, -.5, .3, 20.35, 20.66, wh); post(K, C + e * 1.12 - .11, C + e * 1.12 + .11, .1, 16.95, 20.35, wh, 0); flat(K, [[C + e * 1.3, 18.3], [C + e * 1.6, 18.5], [C + e * 2.1, 20.3], [C + e * 1.3, 20.3]], .06, wh, M.STONE); post(K, C + e * 4.87 - .48, C + e * 4.87 + .48, .06, E, 16.75, or, 0); pan(K, C + e * 3, 2, 16.25, 16.6, .05, wh); }
  pan(K, C, 2, 16.25, 16.6, .05, wh); flat(K, [[C, 21.05], [C + 1, 21.6], [C + 1, 21.95], [C - 1, 21.95], [C - 1, 21.6]], .06, wh, M.STONE); pan(K, C, .7, 22.6, 23.15, .08, wh); for (let i = 0; i < 7; i++) { const g = Math.PI * (i + .5) / 7, p = (r, o) => [C + Math.cos(g + o) * r, 22.35 + Math.sin(g + o) * r * 1.15]; if (i % 6) flat(K, [p(.62, -.05), p(.98, -.03), p(.98, .03), p(.62, .05)], .05, wh); }
  // nárožní štítky s bání z plechu
  for (const i of P) {
    const u = X[i], q = [[2.05, E], [2.05, 17.05], [2, 17.6], [1.75, 18.05], [1.4, 18.28], [1.02, 18.33], [1.02, 19.1], ...arc(0, 19.1, 1.02, 1.35, 6).reverse().slice(1, 4)], g = f => [...q.map(([a, b]) => [u - a * f, E + (b - E) * f]), ...q.slice(0, -1).map(([a, b]) => [u + a * f, E + (b - E) * f]).reverse()];
    K.prism(g(1.04), [], -4.5, -.3, sh, M.SHEET); K.prism(g(1), [], -.3, .02, cr); strip(K, g(1).slice(1, -1), .16, .1, wh, null); K.box(u - 2.2, u + 2.2, 0, .26, 16.8, 16.98, wh); K.box(u - 1.3, u + 1.3, -.4, .28, 18.95, 19.14, wh); pan(K, u, 1.5, 16.2, 16.65, .05, wh);
    K.glass(u, 17.02, .92, .92, .05, 5, .3, 2); strip(K, arc(u, 17.35, .68, .68), .2, .12, wh); for (const e of [-1, 1]) { post(K, u + e * .95 - .1, u + e * .95 + .1, .08, 17, 18.95, wh, 0); flat(K, [[u + e * .25, 18.75], [u + e * .8, 18], [u + e * .8, 18.75]], .05, wh, M.STONE); }
  }
  // štíty na koncích, dvůr a zadní křídla
  for (const [a, b, c, d] of [[L, 0, L, -D], [0, -D, 0, 0]]) { F(a, b, c, d); K.prism([[0, -1.5], [D, -1.5], [D, E - .1], [D / 2, R - .1], [0, E - .1]], [], -.2, 0, cr); }
  const RW = [[1.6, 1.7, 2.3], [5.6, 1.7, 2.5], [9.6, 1.7, 2.5], [13.2, 1.7, 2.2]]; F(L, -D, 30.9, -D); plain(K, 13.6, E, cr, RW); F(14.1, -D, 0, -D); plain(K, 14.1, E, cr, RW);
  const blk = (a, b, c, d, H, rows, h, col, f, i) => { for (const [n, p] of [[a, d, b, d], [b, d, b, c], [b, c, a, c], [a, c, a, d]].entries()) { const l = F(...p); plain(K, l, H, cr, f.includes(n) ? rows : []); bar(K, -.3, l + .3, .3, H - .22, H, wh); } F(0, 0, 1, 0); if (h > H) hip(K, [a - .4, b + .4, c - .4, d + .4], H, h, col, M.TILE, i); else K.quad(K.w(a, c, H), K.w(b, c, H), K.w(b, d, H), K.w(a, d, H), K.n(0, 0, 1), col, M.SHEET); };
  blk(14.1, 30.9, -23.6, -D, 19.4, [...RW, [16.6, 1.5, 1.6]], 21, sh, [1, 2, 3], 5); blk(19.1, 25.3, -27.5, -23.6, 17.9, RW, 0, sh, []);
  blk(11.5, 35.9, -39.2, -27.5, 16, RW, 19.7, tl, [0, 1, 2, 3]); blk(11.6, 24.5, -42.4, -39.1, 15.6, RW, 0, tl, [1, 2, 3]); blk(12.5, 23, -47.3, -42.4, 5.2, [[1.6, 1.7, 2]], 0, sh, [1, 3]); blk(11.4, 30.5, -61.5, -47.3, 6.4, [[1.6, 2, 2.6]], 8.8, hex(0x6b4a3e), [0, 1, 2, 3]);
}

// ---------- nárožní dům B. Smetany / Jírovcova: zkosené nároží s balkonem
const NA = {A: [281.8, 594], u: [-1, 0], box: [8, 24, -16, -3], at: [2, 14, 26], solid: []};
function corner(K, z) {
  const F = site(K, NA, z), E = 13.5, oc = hex(0xc7a062), pk = hex(0xb98a58), rl = hex(0x86643f), so = hex(0xbf8547), wh = hex(0xc9c9c4), sr = hex(0x5e3428);
  const side = (L, n, gate, w) => {
    const s = L / n, us = Array.from({length: n}, (_, i) => (i + .5) * s), at = (y, w, h, r) => us.map(u => ({u, y, w, h, r})), g = us[gate], lo = at(2.3, 1.05, 1.8).map((q, i) => i == gate ? {u: q.u, y: -.2, w, h: 4, no: 1} : q), a1 = at(5.85, 1.05, 1.85, .5), a2 = at(9.4, 1.05, 1.8, .2);
    wall(K, L, 4.7, lo, oc, {k: M.BOSS, t: 0}); wall(K, L, 9, a1, oc, {h0: 4.7, t: 0, n: 4}); wall(K, L, E, a2, oc, {h0: 9, t: 0, n: 3});
    for (const [a, b] of [[0, g - w / 2], [g + w / 2, L]]) { post(K, a, b, .1, -1.5, 1.35, so, 0); bar(K, a, b, .15, 1.35, 1.5, pk); }
    K.box(g - w / 2, g + w / 2, -.7, -.3, -.2, 3.8, hex(0x4b3324), M.WOOD); K.box(g - .02, g + .02, -.3, -.27, -.2, 2.6, DK, M.WOOD, false); bar(K, g - w / 2, g + w / 2, -.25, 2.6, 2.75, pk);
    bands(K, 0, L, [[4.6, 4.72, .1], [4.72, 4.85, .18], [13.1, 13.28, .38], [13.28, E - .05, .58]], pk); K.box(-.6, L + .6, -.2, .66, E - .05, E + .03, sr, M.SHEET);
    lo.forEach((q, i) => { if (i != gate) { sill(K, q, wh, .06); pan(K, q.u, .5, .45, .95, .11, DK, 0); } for (const e of [-1, 1]) if (i != gate) pan(K, q.u + e * .66, .24, 2.3, 4.15, .04, pk, 0); pan(K, q.u, .26, 4.15, 4.6, .12, rl); });
    a1.forEach(q => { pan(K, q.u, 1.2, 5.72, 5.85, .1, rl); pan(K, q.u, 1.1, 4.95, 5.62, .05, rl); const y = 7.72; flat(K, [[q.u, y + .1], [q.u + .42, y - .08], [q.u + .66, y - .32], [q.u + .6, y + .1], [q.u + .36, y + .38], [q.u + .16, y + .6], [q.u - .16, y + .6], [q.u - .36, y + .38], [q.u - .6, y + .1], [q.u - .66, y - .32], [q.u - .42, y - .08]], .08, rl, M.STONE); });
    a2.forEach((q, i) => { pan(K, q.u, 1.2, 9.27, 9.4, .1, rl); strip(K, [[q.u - .95, 11.62], [q.u - .52, 11.68], [q.u - .22, 12], [q.u + .22, 12], [q.u + .52, 11.68], [q.u + .95, 11.62]], .13, .2, pk, null); flat(K, [[q.u - .6, 11.33], [q.u + .6, 11.33], [q.u + .5, 11.58], [q.u + .2, 11.88], [q.u - .2, 11.88], [q.u - .5, 11.58]], .06, rl, M.STONE); pan(K, q.u, .5, 12.4, 12.64, .06, i % 2 ? rl : DK, 0); });
    for (let i = 0; i <= n; i++) for (const e of i ? i < n ? [-.17, .17] : [-.25] : [.25]) { const u = i * s + e; post(K, u - .11, u + .11, .3, 12.5, 13.1, rl, M.STONE); }
    return s;
  };
  F(0, 0, 25.2, 0); const s = side(25.2, 11, 0, 1.7); K.lathe(s * 5, .14, -.3, [[.06, 0], [.06, 13.4]], 6, sr, M.SHEET);
  F(27.4, -2.1, 27.4, -21.8); side(19.7, 9, 3, 1.25);
  // nároží
  const l = F(25.2, 0, 27.4, -2.1), m = l / 2, a = {u: m, y: 5.1, w: 1.25, h: 2.75, r: .6}, b = {u: m, y: 9.2, w: 1.25, h: 2, r: .2};
  wall(K, l, 4.7, [{u: m, y: 2.3, w: 1.75, h: 2}], oc, {k: M.BOSS, t: 0}); wall(K, l, E, [a, b], oc, {h0: 4.7, t: 0}); post(K, -.04, l + .04, .1, -1.5, 1.35, so, 0); bar(K, -.06, l + .06, .15, 1.35, 1.5, pk); bar(K, m - 1, m + 1, .15, 2.15, 2.3, wh);
  bands(K, 0, l, [[4.6, 4.72, .1], [4.72, 4.85, .18], [13.1, 13.28, .38], [13.28, E - .05, .58]], pk); K.box(-.27, l + .27, -.2, .66, E - .05, E + .03, sr, M.SHEET);
  ring(K, a, .17, .07, pk, .9); flat(K, [[m - .85, 7.85], [m + .85, 7.85], [m + .6, 8.3], [m + .25, 8.68], [m - .25, 8.68], [m - .6, 8.3]], .06, rl, M.STONE); ring(K, b, .15, .06, pk, .6); sill(K, b, rl);
  strip(K, [[m - .98, 11.65], [m - .6, 11.7], [m - .3, 12], [m, 12.08], [m + .3, 12], [m + .6, 11.7], [m + .98, 11.65]], .14, .22, pk); flat(K, [[m - .65, 11.4], [m + .65, 11.4], [m + .25, 11.92], [m - .25, 11.92]], .06, rl, M.STONE); pan(K, m, .75, 12.4, 12.7, .05, DK, 0);
  for (const e of [-1, 1]) { const u = m + e * 1.28; post(K, u - .15, u + .15, .1, 4.85, 12.2, pk, 0); K.box(u - .24, u + .24, 0, .2, 12.2, 12.35, pk); K.box(u - .22, u + .22, 0, .22, 8.75, 9.3, rl, M.STONE); K.box(m + e * .75 - .13, m + e * .75 + .13, 0, .36, 12.4, 13.1, rl, M.STONE); K.box(m + e * .85 - .16, m + e * .85 + .16, 0, .55, 4.2, 4.65, hex(0x6a5a4c), M.STONE); }
  K.box(m - 1.35, m + 1.35, 0, 1, 4.65, 5, wh); for (const h of [5.15, 5.95]) { K.box(m - 1.3, m + 1.3, .92, .95, h, h + .04, DK, M.SHEET); for (const e of [-1.28, 1.28]) K.box(m + e - .015, m + e + .015, 0, .95, h, h + .04, DK, M.SHEET); } for (let i = 0; i < 11; i++) pan(K, m - 1.28 + i * .256, .025, 5, 5.95, .93, DK, M.SHEET);
  for (const [u, h, r, c] of [[-1.05, 5.75, .42, 0x4b5a34], [-.35, 5.7, .36, 0x6a5a40], [.35, 5.62, .36, 0x5a4f38], [1.05, 5.7, .42, 0x4f5636], [-1.15, 6.4, .34, 0x485c30]]) K.lathe(m + u, .85, h - r, [[0, 0], [r, r * .8], [r * .7, r * 1.6], [0, r * 2]], 6, hex(c), M.STONE);
  // dvorní strany a štíty nad sousedy
  const W = [[2.2, 1.1, 1.7], [5.8, 1.1, 1.8], [9.4, 1.1, 1.8]]; for (const [p, r] of [[[27.4, -21.8, 13.4, -21.8], []], [[13.4, -21.8, 13.4, -9], W], [[13.4, -9, 0, -9], W], [[0, -9, 0, 0], []]]) plain(K, F(...p), E, oc, r, 2.6, 0);
  F(0, 0, 1, 0); const Z = v => E + (v + .6) * .6, g = 20.4, t = hex(0x9c5a3c), lx = 20.4;
  // sedlo podél Jírovcovy (hřeben u = 20,4) a nižší podél B. Smetany mají stejný sklon, nároží je zkosené
  const A = Z(7), B = Z(4.5), v = g - (A - B) / .6;
  slope(K, [[-.1, .6, E], [25.3, .6, E], [25.3, -2.1, Z(2.1)], [g, -7, A], [v, -4.5, B], [-.1, -4.5, B]], t, M.TILE); slope(K, [[25.3, .6, E], [28, -2, E], [25.3, -2.1, Z(2.1)]], t, M.TILE);
  slope(K, [[28, -21.9, E], [28, -2, E], [25.3, -2.1, Z(2.1)], [g, -7, A], [g, -21.9, A]], t, M.TILE); slope(K, [[12.8, -21.9, E], [12.8, -9, E], [v, -4.5, B], [g, -7, A], [g, -21.9, A]], t, M.TILE); slope(K, [[-.1, -9.6, E], [12.8, -9.6, E], [v, -4.5, B], [-.1, -4.5, B]], t, M.TILE);
  F(27.4, -21.8, 13.4, -21.8); K.prism([[0, E], [14, E], [7, A - .1]], [], -.2, 0, oc); F(0, -9, 0, 0); K.prism([[0, E], [9, E], [4.5, B - .1]], [], -.2, 0, oc);
  F(0, 0, 1, 0); K.box(10.2, 13.4, -13, -9, -1.5, 9.7, oc); for (const [u, d] of [[19.6, -14], [8, -5.2], [14.5, -5.4]]) { K.box(u - .35, u + .35, d - .6, d + .6, 15, 18.7, hex(0x8f7f70), M.BRICK, false); K.box(u - .42, u + .42, d - .67, d + .67, 18.7, 18.85, hex(0x8c8b85), M.STONE); }
}

// ---------- F. Šrámka 29: bílé průčelí s arkádou mezi dvěma rizality
const FS = {A: [287.2, 793.4], u: [.9797, -.2004], box: [2, 12, -14, -3], at: [2, 7, 12], solid: []};
function sramka(K, z) {
  const F = site(K, FS, z), L = 13.47, a = 3.4, b = 10.08, E = 11.9, D = 17.2, wh = hex(0xcac8c1), w2 = hex(0xbdbab2), pe = hex(0xc0a07f), wd = hex(0x4a3526), rf = hex(0x6b4638), s = (b - a) / 4;
  const rail = (u0, u1, h, d) => { K.box(u0, u1, d - .1, d + .06, h + .42, h + .52, wh); const n = Math.round((u1 - u0) / .3); for (let i = 0; i < n; i++) { const u = u0 + (i + .5) * (u1 - u0) / n; pan(K, u, .13, h, h + .42, d + .02, wh, 0); } };
  const corn = (l, d0) => { bands(K, 0, l, [[10.95, 11.05, .08], [11.5, 11.65, .42], [11.65, E - .04, .55]], pe); const n = Math.round(l / .5); for (let i = 0; i < n; i++) { const u = (i + .5) * l / n; post(K, u - .09, u + .09, .36, 11.1, 11.5, pe); } K.box(-.55, l + .55, -.2, .62, E - .04, E + .04, hex(0x7f8a8c), M.SHEET); pan(K, l / 2, l - .1, 10.6, 10.94, .03, w2); };
  const base = l => { post(K, 0, l, .14, -1.5, .75, pe, 0); bar(K, 0, l, .3, 2.2, 2.5, wh); for (let u = .3; u < l; u += .84) post(K, u - .09, u + .09, .24, 1.98, 2.2, pe, 0); };
  // rizality: vlevo vjezd, vpravo okno
  for (const g of [1, 0]) {
    const l = g ? F(0, .25, a, .25) : F(b, .25, L, .25), m = l / 2, up = {u: m, y: 7.15, w: 1.1, h: 2.15}, lo = g ? {u: m, y: -.3, w: 2.1, h: 5.45, r: .5, no: 1} : {u: m, y: 3.1, w: 1.1, h: 2.15}, ba = g ? [] : [{u: m, y: .85, w: .6, h: .85, t: 5, m: 1}];
    if (!g) wall(K, l, 2.2, ba, pe, {k: M.BOSS});
    if (g) { K.prism([[0, -1.5], [l, -1.5], [l, E], [0, E]], [arch(m, -.3, 2.1, 4.95, .5, 8), rect(m, up.y, up.w, up.h)], -.5, 0, wh); K.glass(m, up.y, 1.14, 2.18, -.25, 5, .4, 2); } else wall(K, l, E, [lo, up], wh, {h0: 2.2});
    ring(K, up, .3, .08, pe); strip(K, [[m - .55, 7.15], [m - .55, 9.3], [m + .55, 9.3], [m + .55, 7.15]], -.07, .11, wh); K.box(m - 1.25, m + 1.25, 0, .42, 10.25, 10.42, pe); K.box(m - 1.1, m + 1.1, 0, .3, 10.12, 10.25, pe); pan(K, m, .95, 9.65, 10.08, .1, w2, 0); for (const e of [-1, 1]) { K.box(m + e * .66 - .09, m + e * .66 + .09, 0, .28, 9.65, 10.12, pe); post(K, m + e * .92 - .2, m + e * .92 + .2, .26, 6.55, 7.1, wh, 0); pan(K, m + e * 1.1, .28, 9, 9.7, .04, w2); }
    rail(m - .72, m + .72, 6.55, .18); bands(K, 0, l, [[6.2, 6.36, .25], [6.36, 6.52, .38]], pe); corn(l);
    if (g) {
      const T = arc(m, 4.65, 1.4, .95, 8); strip(K, [[m - 1.4, -.3], ...T, [m + 1.4, -.3]], .3, .12, pe, 0, M.STONE); strip(K, [[m - 1.12, 3.75], ...arc(m, 4.65, 1.1, .6, 6), [m + 1.12, 3.75]], .17, .06, wh, -.4);
      K.box(m - 1.05, m + 1.05, -.6, -.42, -.3, 5.2, DK); K.box(m - 1.05, m + 1.05, -.42, -.2, 3.55, 3.78, wh); K.glass(m, 3.8, 1.8, 1.2, -.4, 5, .7, 2); K.box(m - .98, m + .98, -.42, -.34, -.2, 2.7, wd, M.WOOD, false); K.glass(m, 2.78, 1.9, .75, -.38, 5, .2, 2);
      for (const e of [-1, 1]) for (const [y0, y1] of [[.15, .75], [.95, 1.75], [1.95, 2.5]]) pan(K, m + e * .49, .64, y0, y1, -.32, hex(0x5c4433), M.WOOD); K.box(m - .03, m + .03, -.34, -.3, -.2, 2.7, wd, M.WOOD, false);
      flat(K, [[m - .7, 5.65], [m + .7, 5.65], [m + .62, 6.1], [m - .62, 6.1]], .14, w2, M.STONE); for (const e of [-1, 1]) K.box(m + e * .95 - .12, m + e * .95 + .12, 0, .24, 5.65, 6.2, pe);
    } else { ring(K, lo, .28, .08, pe); base(l); rail(m - .72, m + .72, 2.5, .18); for (const e of [-1, 1]) { post(K, m + e * .92 - .2, m + e * .92 + .2, .26, 2.5, 3.05, wh, 0); K.box(m + e * .9 - .1, m + e * .9 + .1, 0, .24, 5.65, 6.2, pe); } pan(K, m, 1.2, 5.65, 6.05, .06, w2); }
  }
  // střed: dole okna mezi iónskými sloupy, nahoře arkáda
  const l = F(a, 0, b, 0), us = [0, 1, 2, 3].map(i => (i + .5) * s);
  wall(K, l, 2.2, us.map(u => ({u, y: .85, w: .6, h: .85, t: 5, m: 1})), pe, {k: M.BOSS}); wall(K, l, 6.2, us.map(u => ({u, y: 3.1, w: 1, h: 2.2, r: .16})), wh, {h0: 2.2, n: 4});
  wall(K, l, E, us.map(u => ({u, y: 7.1, w: 1.24, h: 3.05, r: .62, no: 1})), wh, {h0: 6.2, dp: -.45, n: 6}); K.box(0, l, -.6, -.45, 6.2, 10.4, wh, 0, false);
  for (const u of us) { K.glass(u, 7.1, .98, 2.05, -.42, 5, u * .29 % 1, 2); strip(K, [[u - .56, 7.1], [u - .56, 9.22], [u + .56, 9.22], [u + .56, 7.1]], .08, -.38, w2, -.45); flat(K, [[u - .45, 9.35], [u + .45, 9.35], [u + .28, 9.72], [u, 9.88], [u - .28, 9.72]], -.42, w2, M.STONE); strip(K, arc(u, 9.53, .82, .82, 6), .2, .13, wh); flat(K, [[u - .5, 5.75], [u, 5.6], [u + .5, 5.75], [u, 5.95]], .04, w2, M.STONE); rail(u - s / 2 + .2, u + s / 2 - .2, 6.55, .2); rail(u - s / 2 + .2, u + s / 2 - .2, 2.5, .2); }
  base(l); bands(K, 0, l, [[6.2, 6.36, .3], [6.36, 6.52, .42]], pe); corn(l); for (let i = 0; i < 12; i++) if (i % 3) { const u = i / 3 * s; post(K, u - .08, u + .08, .22, 6, 6.2, pe, 0); }
  for (let i = 0; i < 5; i++) { const u = Math.max(.17, Math.min(l - .17, i * s)); for (const [h, H] of [[2.5, 5.55], [6.52, 9.5]]) { post(K, u - .2, u + .2, .34, h, h + .56, wh, 0); K.lathe(u, .15, h + .56, [[.135, 0], [.115, H - h - .85], [.19, H - h - .6]], 6, wh, 0); K.box(u - .2, u + .2, 0, .36, H - .06, H + .06, wh); } K.box(u - .09, u + .09, 0, .26, 5.61, 6.2, pe); if (i % 4) pan(K, u, .4, 9.6, 9.95, .03, w2); }
  // boky, dvůr, střecha
  const hr = 16.2, dr = -8; F(L, .25, L, -D); const N = (h, o) => K.prism([[0, -1.5], [D + .25, -1.5], [D + .25, o ? E : 11.1], [o ? D + dr : .25 - dr, hr - .08], [0, o ? 11.1 : E]], [], -.2, 0, h, 0); N(hex(0xa09a8c), 0); F(0, -D, 0, .25); N(hex(0xa09a8c), 1); F(L, -D, 0, -D); plain(K, L, 11.1, w2, [[3.1, 1.1, 2.1], [7.2, 1.1, 2.1]], 2.6);
  F(0, 0, 1, 0); slope(K, [[-.1, .7, E + .02], [L + .1, .7, E + .02], [L + .1, dr, hr], [-.1, dr, hr]], rf, M.TILE); slope(K, [[-.1, -D - .4, 11], [L + .1, -D - .4, 11], [L + .1, dr, hr], [-.1, dr, hr]], rf, M.TILE); K.box(5.2, 6, -9.6, -8.4, 15, 17.6, hex(0x8a6a58), M.BRICK, false); K.box(5.1, 6.1, -9.7, -8.3, 17.6, 17.75, w2, M.STONE);
}
export default [[GY, gym], [NA, corner], [FS, sramka]];
