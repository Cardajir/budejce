// Severní Krajinská ulice: č. 23 (červený dům s podloubím), č. 35 (dům s beránkem), č. 41 (Zátkův dům) a č. 43 (nárožní dům se štítem) podle fotografií
import {M, hex, mix, rect, slope, hip, frustum, site} from '../kit.js';

const wh = hex(0xb9b5a8), bk = hex(0x1b1a19), pav = hex(0x6b6862), tile = hex(0x87492f), old = hex(0x5b3a2c), tin = hex(0x7d8285), dw = hex(0x35211a);
// obrys oblouku od pravé paty k levé, p = lomený; otvor a pás kolem něj
const arc = (u, h, w, r, n = 8, p = 0) => Array.from({length: n + 1}, (_, i) => { const t = Math.cos(i / n * Math.PI); return [u + t * w / 2, h + r * (p ? Math.sqrt(1 - ((Math.abs(t) + p) / (1 + p)) ** 2) / Math.sqrt(1 - (p / (1 + p)) ** 2) : Math.sin(i / n * Math.PI))]; });
const hole = q => q.o ?? (q.r ? [[q.u - q.w / 2, q.y], [q.u + q.w / 2, q.y], ...arc(q.u, q.y + q.h - q.r, q.w, q.r, 8, q.p)] : rect(q.u, q.y, q.w, q.h));
// pás mezi dvěma stejně dlouhými čarami: líc v hloubce d, s = i vnější hrana
const strip = (K, a, b, d, c, s = 0) => { const n = K.n(0, 1, 0); for (let i = 1; i < a.length; i++) { K.quad(K.w(a[i - 1][0], d, a[i - 1][1]), K.w(a[i][0], d, a[i][1]), K.w(b[i][0], d, b[i][1]), K.w(b[i - 1][0], d, b[i - 1][1]), n, c); if (s) { const x = a[i][0] - a[i - 1][0], y = a[i][1] - a[i - 1][1], l = Math.hypot(x, y) || 1; K.quad(K.w(a[i - 1][0], 0, a[i - 1][1]), K.w(a[i][0], 0, a[i][1]), K.w(a[i][0], d, a[i][1]), K.w(a[i - 1][0], d, a[i - 1][1]), K.n(y / l, 0, -x / l), c); } } };
// zeď s otvory; okno s x = 1 je průchod bez skla
const fc = v => v - Math.floor(v), SEED = Array.from({length: 254}, (_, i) => i + 1).filter(v => { let x = fc(v * 123.34), y = fc(7.7 * 456.21); const d = x * (x + 45.32) + y * (y + 45.32); return fc((x + d) * (y + d)) < .7; }), sd = (n, t) => t ? fc(n) : (SEED[Math.floor(Math.abs(n) * 101) % SEED.length] + .5) / 255;   // bílé rámy: stejný výpočet jako ve shaderu skla
const wall = (K, L, H, ws, c, {h0 = -1.5, dp = -.25, rev = c, k = 0} = {}) => { K.prism([[0, h0], [L, h0], [L, H], [0, H]], ws.map(hole), dp, 0, c, k, rev); ws.forEach((q, i) => q.x || K.glass(q.u, q.y - .03, q.w + .06, q.h + .06, dp + .06, q.t ?? 5, sd(i * .377 + L * .13, q.t ?? 5), q.m ?? 2)); };
// šambrána kolem okna, s = plastická
const ring = (K, q, t, f = .16, d = .05, sill = .12, s = 0) => { const a = q.w / 2, x = [q.u + a, q.y], y = [q.u - a, q.y], X = [q.u + a + f, q.y], Y = [q.u - a - f, q.y], h = q.y + q.h; if (q.r) strip(K, [X, ...arc(q.u, h - q.r, q.w + f * 2, q.r + f), Y], [x, ...arc(q.u, h - q.r, q.w, q.r), y], d, t, s); else { const o = sill ? 0 : f, A = [[X[0], q.y - o], [X[0], h + f], [Y[0], h + f], [Y[0], q.y - o]], B = [x, [x[0], h], [y[0], h], y]; strip(K, A, B, d, t, s); if (!sill) strip(K, [A[3], A[0]], [B[3], B[0]], d, t); } if (sill) K.box(q.u - a - f - .08, q.u + a + f + .08, 0, sill, q.y - .13, q.y, t); };
// nízký štuk: jen přední plocha z vypuklého obrysu
const flat = (K, p, d, c, k = 0) => { const n = K.n(0, 1, 0), q = p.map(a => K.w(a[0], d, a[1])); for (let i = 2; i < q.length; i++) K.tri(q[0], q[i - 1], q[i], n, c, k); };
const pl = (K, a, b, y, x, d, c, k) => flat(K, [[a, y], [b, y], [b, x], [a, x]], d, c, k);
const disc = (K, u, h, r, d, c, k) => flat(K, Array.from({length: 10}, (_, i) => [u + Math.cos(i * .6283) * r, h + Math.sin(i * .6283) * r]), d, c, k);
// holá stěna mezi dvěma body půdorysu a vodorovná plocha z obrysu
const side = (K, F, a, b, H, c, h0 = -1.5) => { const L = F(...a, ...b); K.quad(K.w(0, 0, h0), K.w(L, 0, h0), K.w(L, 0, H), K.w(0, 0, H), K.n(0, 1, 0), c, 0); return L; };
const deck = (K, p, h, c, k = 0) => slope(K, p.map(q => [...q, h]), c, k);
const back = (K, L, ys, n, t = 0) => { for (const y of ys) for (let i = 0; i < n; i++) K.glass(L * (i + .5) / n, y, 1.05, 1.5, .02, t, sd(i * .37 + y * .11, t), 2); };
// pás taškové stříšky nad římsou
const lip = (K, u0, u1, d, h, w, c) => { K.quad(K.w(u0, d + w, h), K.w(u1, d + w, h), K.w(u1, d, h + w * .6), K.w(u0, d, h + w * .6), K.n(0, .5, .86), c, M.TILE); K.quad(K.w(u0, d + w, h - .07), K.w(u1, d + w, h - .07), K.w(u1, d + w, h), K.w(u0, d + w, h), K.n(0, 1, 0), mix(c, [0, 0, 0], .2), M.TILE); K.quad(K.w(u0, d, h - .07), K.w(u1, d, h - .07), K.w(u1, d + w, h - .07), K.w(u0, d + w, h - .07), K.n(0, 0, -1), mix(c, [0, 0, 0], .4), 0); };
const P = ({A, u: [a, b]}, x, y) => [(x - A[0]) * a + (y - A[1]) * b, (x - A[0]) * b - (y - A[1]) * a];

// ---------- č. 23: ustoupená jižní část a předsunutá severní s podloubím; u od jihu k severu
const RD = {A: [-26.5, 206.9], u: [.1469, .9892], box: [1, 17, -40, 2.4], at: [2, 9, 17], solid: []};
function red(K, z) {
  const F = site(K, RD, z), c = hex(0xb7573d), t = hex(0xc4c0b2), br = hex(0x2f1d18), gy = hex(0x6d7276), rf = hex(0x5b5a58), H = 8.75, W = 10.15, E = 18.2, D = 2.4, O = {rev: t};
  // štuk pod okny a nad nimi: křídla s terčem a hřeben
  const orn = (u, y, up) => { for (const e of [-1, 1]) { flat(K, up ? [[u + e * .16, y + .04], [u + e * .16, y + .17], [u + e * .72, y + .24], [u + e * .72, y]] : [[u + e * .14, y + .1], [u + e * .14, y + .24], [u + e * .74, y + .4], [u + e * .74, y + .16]], .03, t); if (!up) pl(K, u + e * .74 - .09, u + e * .74 + .09, y - .05, y + .2, .032, t); } disc(K, u, y + (up ? .12 : .16), up ? .11 : .14, .04, t); };
  const comb = (u, y) => { pl(K, u - .75, u + .75, y + .16, y + .34, .03, t); for (const e of [-.66, 0, .66]) pl(K, u + e - .11, u + e + .11, y, y + .16, .03, t); };
  const shut = (u, y, w, h) => { pl(K, u - w / 2, u + w / 2, y, y + h, -.06, br, M.WOOD); for (let i = 1; i < 6; i++) pl(K, u - w / 2 + .06, u + w / 2 - .06, y + i * h / 6 - .02, y + i * h / 6 + .02, -.05, bk); };
  const wins = (us, y1, y2, sh) => [...us.map(u => ({u, y: y1, w: 1.1, h: 1.5})), ...us.map((u, i) => ({u, y: y2, w: 1.05, h: 1.3, x: sh[i]}))];
  const deco = ws => { for (const q of ws) { ring(K, q, t, .17); if (q.y > 6) { orn(q.u, q.y + q.h + .27, 1); orn(q.u, q.y - .72, 0); if (q.x) shut(q.u, q.y, q.w, q.h); } else comb(q.u, q.y - .6); } };
  const cor = (a, b) => { for (const [y, x, d] of [[H, H + .2, .12], [H + .2, H + .42, .28]]) K.box(a, b, -.1, d, y, x, t); lip(K, a, b, -.3, H + .44, .7, tile); };
  // jižní část: velký výklad a prosklený vchod v oblouku
  { F(0, 0, W, 0); const g = [{u: 2.9, y: .45, w: 3.6, h: 3, r: .95, t: 5, m: 5}, {u: 8.6, y: .1, w: 1.95, h: 3.25, r: .9, t: 5, m: 2}], ws = wins([1.35, 3.85, 6.35, 8.8], 4.2, 6.85, [1, 0, 0, 1]);
    wall(K, W, H, [...g, ...ws], c, O); deco(ws); ring(K, {...g[0], y: .42, h: 3.03}, t, .18, .05, 0); ring(K, g[1], t, .18, .05, 0); pl(K, 0, 7.4, -1, .42, .07, gy, M.STONE); pl(K, 9.8, W, -1, .42, .07, gy, M.STONE);
    for (const [q, y] of [[g[0], 2.42], [g[1], 2.42]]) K.box(q.u - q.w / 2, q.u + q.w / 2, -.2, -.1, y, y + .13, br, M.WOOD); pl(K, 5.05, 5.17, 1, 2.2, .06, hex(0x6d5a3c)); pl(K, 5.17, 6.1, 1, 2.2, .06, hex(0xc3aa76)); pl(K, 6.1, 6.2, 1, 2.2, .06, hex(0x6d5a3c)); disc(K, 2.9, 2.75, .42, -.09, hex(0xa02c26)); disc(K, 2.9, 2.75, .3, -.08, hex(0x8a5a50));
    pl(K, 0, W, 3.42, 3.56, .06, t); pl(K, 0, .42, 3.56, H, .06, t); cor(0, W - .1); }
  // předsunutá část: boční okna nad průchodem, tři osy do ulice, široký oblouk
  { const L = F(W, 0, W, D), q = {u: 1.15, y: 3.6, w: 1, h: 1.5}, r = {u: 1.15, y: 6.6, w: 1, h: 1.25, x: 1}, p = {u: 1.05, y: -1.4, w: 1.9, h: 4, r: .3, x: 1}; wall(K, L, H, [q, r, p], c, O); deco([q, r]); pl(K, L - .3, L, 2.95, H, .05, t); for (const [y, x, d] of [[H, H + .2, .12], [H + .2, H + .42, .28]]) K.box(0, L + d, -.1, d, y, x, t); lip(K, 0, L + .3, -.3, H + .44, .7, tile); K.box(.2, 1.7, 0, .1, 2.68, 3, hex(0xc3aa76)); pl(K, .3, 1.6, 2.76, 2.92, .11, dw); K.box(L - .5, L + .1, -.1, .25, 2.35, 2.75, hex(0x5c5a4c), M.STONE); }
  { const L = F(W, D, E, D), ws = wins([1.6, 4.1, 6.5], 3.6, 6.6, [1, 0, 1]), a = {u: 4.9, y: -1.4, w: 4.7, h: 4, r: 1.95, x: 1}; wall(K, L, H, [a, ...ws], c, O); deco(ws); pl(K, 0, L, 2.92, 3.05, .06, t); pl(K, 0, .42, 3.05, H, .055, t); pl(K, L - .3, L, 3.05, H, .055, t); cor(-.3, L);
    for (const e of [-1, 1]) K.box(4.1 + e * .85 - .26, 4.1 + e * .85 + .26, .02, .08, 6.6, 7.85, br, M.WOOD); K.lathe(1.02, .16, .1, [[.07, 0], [.07, 6.2], [.17, 6.3], [.2, 6.8]], 6, br, M.SHEET); for (const u of [4.8, 6.9]) K.box(u - .1, u + .1, .05, .3, 3.12, 3.3, br, M.SHEET); }
  // vnitřek podloubí
  { F(W, 0, E, 0); const L = E - W; wall(K, L, 3, [{u: 1.2, y: .05, w: 1.1, h: 2.3, r: .4, t: 2}, {u: 5.6, y: .05, w: 1.3, h: 2.4, t: 2}, {u: 3.4, y: .9, w: 1.3, h: 1.3}], hex(0xb5a58c)); K.quad(K.w(0, 0, 2.93), K.w(L, 0, 2.93), K.w(L, D, 2.93), K.w(0, D, 2.93), K.n(0, 0, -1), wh, 0); K.quad(K.w(0, 0, .02), K.w(L, 0, .02), K.w(L, D, .02), K.w(0, D, .02), K.n(0, 0, 1), pav, M.STONE); side(K, F, [E, D], [E, 0], 3, wh); }
  // severní bok, dvůr a střechy: dva dlouhé hřebeny do hloubky pozemku
  side(K, F, [E, D], [E, -38], H + .4, wh); side(K, F, [0, -38], [0, 0], H + .4, wh); back(K, side(K, F, [E, -38], [0, -38], H + .4, wh), [1.4, 4.4, 7], 6);
  F(0, 0, 1, 0); hip(K, [0, W, -38, -.25], H + .44, 11.6, rf, M.SHEET, 4); hip(K, [W, E, -38, D - .25], H + .44, 10.5, rf, M.SHEET, 3.5); frustum(K, [W + 1.6, W + 5.4, -18.5, -14.7], 10, 1.86, 12.4, hex(0x8b979c), M.SHEET);
  for (const d of [-7, -11]) K.box(5.6, 6.5, d - .5, d + .5, 10.6, 11.6, wh, M.SHEET); K.box(8.2, 9, -9, -8, 9.4, 12.2, hex(0x9a8f80));
}

// ---------- č. 35: podloubí o pěti obloucích, beránek mezi okny
const RM = {A: [-16, 275.9], u: [.0307, .9995], box: [2, 15, -18, -1], at: [1, 8, 15], solid: []};
function ram(K, z) {
  const F = site(K, RM, z), c = hex(0xcbb08a), t = hex(0xc4936e), pw = hex(0xb3aa98), st = hex(0x6f675c), br = hex(0x4a2718), L = 16.3, H = 7.35, D = 18.7, dg = hex(0x5f5a50);
  F(0, 0, L, 0); const ar = [[1.6, 1.95, 3.05, 1.45, .3], [4.55, 2.1, 3.05, 1.5, .3], [8.15, 2, 3.3, .75], [11.2, 2.75, 3.3, .8], [14.25, 1.95, 3.25, .7]].map(([u, w, h, r, p = 0]) => ({u, y: -1.4, w, h: h + 1.4, r, p, x: 1})), us = [1.8, 3.5, 5.25, 8.3, 10.35, 12.45, 14.5], ws = us.map(u => ({u, y: 4.68, w: 1.15, h: 1.8}));
  // tři pravé oblouky dosedají na sloupy, otvor je pod hlavicemi společný
  const o3 = [[7.15, -1.4], [15.225, -1.4], ...ar.slice(2).reverse().flatMap(q => [[q.u + q.w / 2, 1.95], ...arc(q.u, q.y + q.h - q.r, q.w, q.r), [q.u - q.w / 2, 1.95]])]; wall(K, L, H, [ar[0], ar[1], {o: o3, x: 1}, ...ws], c, {dp: -.45, rev: pw});
  for (const [i, q] of ar.entries()) { const y = q.y + q.h, f = v => arc(q.u, y - q.r, q.w + v * 2, q.r + v, 8, q.p); strip(K, f(.3), f(.2), .04, mix(c, [0, 0, 0], .1), 1); K.prism([[q.u - .16, y + .06], [q.u + .16, y + .06], [q.u + .27, y + .52], [q.u - .27, y + .52]], [], 0, .1, mix(c, t, .3)); }
  // bosáž přízemí mezi oblouky, patky opěráků a kamenné sloupy
  for (const y of [1.5, 2.1, 2.7, 3.3]) for (const [a, b] of [[0, y > 2.8 ? 1 : .4], [5.85, 6.95], [15.55, 16.3]]) pl(K, a, b, y, y + .035, .012, mix(c, [0, 0, 0], .3));
  for (const [a, b] of [[0, .6], [2.6, 3.48], [5.62, 7.12], [15.25, 16.3]]) K.prism([[a, -1.5], [b, -1.5], [b, 1.5], [a, 1.5]], [], -.4, .06, c); for (const u of [9.49, 12.92]) { K.box(u - .42, u + .42, -.56, .1, 1.62, 1.95, st, M.STONE); K.box(u - .35, u + .35, -.5, .04, 1.45, 1.62, st, M.STONE); K.lathe(u, -.23, -1, [[.3, 0], [.27, 2.45]], 8, st, M.STONE); }
  // vývěsní štít v pravém oblouku a skříň v podloubí
  flat(K, [[13.29, 2.3], [15.21, 2.3], ...arc(14.25, 2.56, 1.92, .66)], -.12, hex(0xc6c6c2)); pl(K, 13.5, 15, 2.36, 2.42, -.11, hex(0x34406a)); for (let i = 0; i < 9; i++) pl(K, 13.55 + i * .16, 13.65 + i * .16, 2.5, 2.62, -.11, hex(0x34406a));
  K.box(-.02, L + .02, 0, .1, 3.83, 3.95, c); K.box(-.02, L + .02, 0, .16, 3.95, 4, st, M.SHEET);
  for (const q of ws) { ring(K, q, t, .13, .05, .14); K.box(q.u - .85, q.u + .85, 0, .08, q.y - .24, q.y - .13, t); const y = q.y + q.h; flat(K, [[q.u - .19, y + .02], [q.u + .19, y + .02], [q.u + .28, y + .56], [q.u - .28, y + .56]], .09, t); for (const e of [-1, 1]) { flat(K, [[q.u + e * .3, y + .2], [q.u + e * .55, y + .42], [q.u + e * .82, y + .24], [q.u + e * .82, y + .14]], .06, t); pl(K, q.u + e * .78 - .05, q.u + e * .78 + .05, y - .3, y + .2, .035, t); } }
  // domovní znamení: beránek na podstavci v nice, hlava k jihu
  { const u = 6.8, y = 4.7, d = .2, q = dg; K.box(u - .38, u + .38, 0, .32, y - .16, y, hex(0x4c443c), M.STONE); strip(K, [[u + .42, y], ...arc(u, y + .95, .84, .36), [u - .42, y]], [[u + .35, y], ...arc(u, y + .95, .7, .3), [u - .35, y]], .05, mix(c, wh, .3), 1); K.limb([u - .12, d, y + .56], [u + .2, d, y + .54], .13, .14, q, M.STONE, 7); K.limb([u - .16, d, y + .62], [u - .24, d, y + .86], .09, .07, q, M.STONE, 6); K.limb([u - .24, d, y + .92], [u - .37, d, y + .84], .075, .05, q, M.STONE, 6); K.box(u - .23, u - .14, d - .09, d + .09, y + .93, y + .97, q); for (const [a, b] of [[-.16, -.06], [-.1, .06], [.2, -.06], [.27, .06]]) K.box(u + a - .025, u + a + .025, d + b - .025, d + b + .025, y, y + .5, q, M.STONE); K.box(u + .31, u + .35, d - .03, d + .03, y + .28, y + .6, q); }
  for (const [y, x, d] of [[H - .4, H - .28, .08], [H - .1, H + .1, .16], [H + .1, H + .26, .34]]) K.box(0, L, -.1, d, y, x, c); K.box(0, L, .3, .46, H + .2, H + .32, hex(0xb9aa88), M.SHEET); for (const u of [.12, L - .2]) K.lathe(u, .14, 0, [[.06, 0], [.06, H]], 5, c, M.SHEET);
  // podloubí: zadní zeď s vraty a výkladem, strop, dlažba
  { const B = -3; F(0, B, L, B); wall(K, L, 3.9, [{u: 8.6, y: .7, w: 1.7, h: 1.9, t: 1, m: 1}, {u: 5.6, y: .05, w: 1, h: 2.4, t: 2}, {u: 3.6, y: .7, w: 1, h: 1.7}], wh); pl(K, 10.4, 12.3, 0, 2.9, .06, br, M.WOOD); pl(K, 13.6, 14.7, 0, 2.6, .06, dw, M.WOOD); pl(K, 11.33, 11.37, 0, 2.9, .07, bk); for (const [n, h] of [[1, 3.7], [-1, .02]]) K.quad(K.w(0, 0, h), K.w(L, 0, h), K.w(L, -B, h), K.w(0, -B, h), K.n(0, 0, -n), n > 0 ? wh : pav, 0); side(K, F, [0, B], [0, 0], 3.9, wh); side(K, F, [L, 0], [L, B], 3.9, wh); }
  // boky, dvůr, sedlová střecha a tři obloukové vikýře
  const R = -10, T = 13.2, y0 = H + .3; for (const u of [0, L]) { F(0, 0, 1, 0); const s = [[u, 0, -1.5], [u, 0, y0], [u, R, T], [u, -D, 8.5], [u, -D, -1.5]].map(q => K.w(...q)); for (let i = 2; i < 5; i++) K.tri(s[0], s[i - 1], s[i], K.n(u ? 1 : -1, 0, 0), wh, 0); }
  back(K, side(K, F, [L, -D], [0, -D], 8.5, wh), [1.2, 4.6], 6); F(0, 0, L, 0); slope(K, [[0, .42, y0], [L, .42, y0], [L, R, T], [0, R, T]], old, M.TILE); slope(K, [[0, R, T], [L, R, T], [L, -D - .3, 8.35], [0, -D - .3, 8.35]], old, M.TILE); K.box(0, L, R - .13, R + .13, T - .06, T + .08, old, M.TILE);
  for (const u of [4.6, 8.9, 12.9]) { const f = -.95, q = {u, y: 8.38, w: .72, h: 1.32, r: .3, m: 2, t: 0}; K.prism(hole({u, y: 8, w: 1.3, h: 1.9, r: .5}), [], f - 3.2, f, tin, M.SHEET); flat(K, [[u - .54, 8.2], [u + .54, 8.2], ...arc(u, 9.4, 1.08, .42)], f + .03, hex(0xb48a42), M.WOOD); K.glass(u, q.y, q.w, q.h, f + .05, 0, sd(u * .13, 0), 2); { const o = arc(u, 9.36, 1.44, .6), v = arc(u, 9.36, 1.24, .48); strip(K, o, v, f + .16, hex(0x3b2a22)); for (let i = 1; i < o.length; i++) slope(K, [[o[i - 1][0], f - .3, o[i - 1][1]], [o[i][0], f - .3, o[i][1]], [o[i][0], f + .16, o[i][1]], [o[i - 1][0], f + .16, o[i - 1][1]]], hex(0x3b2a22), M.SHEET); } }
  K.box(1.2, 1.9, R - 1.4, R - .5, 12, 14.3, hex(0x8f6a55), M.BRICK);
}

// ---------- č. 41 Zátkův dům: atika s obloučky, portál s bosovaným ostěním; za ním bílý dům v ohybu ulice
const ZA = {A: [-20.8, 307], u: [-.1184, .993], box: [1, 25, -27, 0], at: [1, 8, 15], solid: []};
// písmena nápisu jako tahy v jednotkovém poli
const hk = [.5, 1.08, .75, 1.3], AB = {H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, .5, 1, .5]], O: [[0, .2, 0, .8], [1, .2, 1, .8], [.25, 0, .75, 0], [.25, 1, .75, 1], [0, .2, .25, 0], [0, .8, .25, 1], [1, .2, .75, 0], [1, .8, .75, 1]], T: [[.5, 0, .5, 1], [0, 1, 1, 1]], E: [[0, 0, 0, 1], [0, 0, .9, 0], [0, .5, .7, .5], [0, 1, .9, 1]], L: [[0, 0, 0, 1], [0, 0, .9, 0]], Z: [[0, 1, 1, 1], [0, 0, 1, 1], [0, 0, 1, 0]], Á: [[0, 0, .5, 1], [.5, 1, 1, 0], [.22, .36, .78, .36], hk], K: [[0, 0, 0, 1], [0, .4, .95, 1], [.35, .62, 1, 0]], Ů: [[0, .2, 0, 1], [1, .2, 1, 1], [0, .2, .3, 0], [1, .2, .7, 0], [.3, 0, .7, 0], [.35, 1.1, .65, 1.1], [.35, 1.35, .65, 1.35], [.35, 1.1, .35, 1.35], [.65, 1.1, .65, 1.35]], V: [[0, 1, .5, 0], [.5, 0, 1, 1]], D: [[0, 0, 0, 1], [0, 1, .6, 1], [0, 0, .6, 0], [.6, 1, 1, .7], [1, .7, 1, .3], [1, .3, .6, 0]], M: [[0, 0, 0, 1], [0, 1, .5, .3], [.5, .3, 1, 1], [1, 1, 1, 0]]};
const word = (K, u, h, s, str, d, c) => { for (const ch of str) { for (const [a, b, e, f] of AB[ch] || []) { const x = (e - a) * .62, y = f - b, l = Math.hypot(x, y), n = [-y / l * s * .055, x / l * s * .055], A = [u + a * s * .62, h + b * s], B = [u + e * s * .62, h + f * s]; flat(K, [[A[0] + n[0], A[1] + n[1]], [B[0] + n[0], B[1] + n[1]], [B[0] - n[0], B[1] - n[1]], [A[0] - n[0], A[1] - n[1]]], d, c); } u += s * (ch == ' ' ? .55 : .86); } };
function zatka(K, z) {
  const F = site(K, ZA, z), L = 15.4, c = hex(0xc3bda6), t = hex(0xb09c66), gy = hex(0x5d6064), p1 = P(ZA, -27.6, 323), H = 9.45; F(0, 0, L, 0);
  const po = {u: 4.45, y: -1.4, w: 2.5, h: 4.35, r: 1.25, x: 1}, d1 = {u: 1.2, y: .05, w: 1.25, h: 2.6, t: 2, m: 1}, d2 = {u: 7.55, y: .05, w: 1.15, h: 2.6, t: 2, m: 1}, up = [1.65, 3.95, 6, 8.25, 10.85, 13].map(u => ({u, y: 4.75, w: 1.2, h: 1.5, t: 0, m: 2})), dn = [10.85, 13].map(u => ({u, y: 1.65, w: 1.2, h: 1.5, t: 0, m: 2})), at = [[1.75, 1], [5.7, 0], [7.55, 1], [9.4, 0], [13.2, 1]].map(([u, v]) => ({u, y: 7.95, w: .82, h: .62, x: 1, v}));
  wall(K, L, H, [po, d1, d2, ...up, ...dn, ...at], c, {dp: -.3}); for (const q of [...up, ...dn, ...at]) ring(K, q, t, .15, .03, 0);
  // větrací mřížky a slepá okénka v atice
  for (const q of at) { pl(K, q.u - .42, q.u + .42, 7.94, 8.58, q.v ? -.15 : -.07, q.v ? hex(0x55565a) : c); if (q.v) for (let i = 0; i < 5; i++) pl(K, q.u - .38, q.u + .38, 8.02 + i * .11, 8.07 + i * .11, -.14, wh); }
  for (const [u, w, y] of [[.32, .5, 7.35], [3.9, .42, 7.35], [7.55, .4, 8.95], [11.2, .42, 7.35], [15.08, .6, 7.35]]) pl(K, u - w / 2, u + w / 2, y, H, .04, t);
  K.box(-.05, L + .05, 0, .1, 6.72, 6.95, t); K.box(-.05, L + .1, 0, .25, 6.95, 7.08, t); lip(K, -.05, L + .2, 0, 7.1, .48, tile);
  // koruna atiky: čtyři pole, v každém oblouk s makovicí mezi dvěma nižšími
  K.box(-.05, L + .1, -.4, .14, H, H + .09, gy, M.SHEET); const pn = [.36, 3.92, 7.55, 11.2, 15.04], Y = H + .09, nob = (u, h, s) => K.lathe(u, -.13, h, [[.2, 0], [.27, .22], [.27, .36], [0, .62]].map(q => [q[0] * s, q[1] * s]), 5, c, 0);
  for (let i = 0; i < 5; i++) { K.box(pn[i] - .19, pn[i] + .19, -.35, .1, Y, Y + .5, c); nob(pn[i], Y + .5, 1); if (i == 4) break; const m = (pn[i] + pn[i + 1]) / 2; for (const e of [-1, 1]) lun(m + e * 1.05, 1.1, .56, -.3, -.04); lun(m, 1.5, .8, -.32, .03); nob(m, Y + .76, .85); }
  function lun(u, w, r, a, b) { K.prism(arc(u, Y, w + .1, r + .06, 7), [], a, b, t, 0, null, true); flat(K, arc(u, Y, w - .06, r - .05, 7), b + .02, c); }
  // portál: klenáky z šedého kamene, vrata v hloubi
  { const a0 = 1.25, a1 = 1.85, y = 1.7; for (const e of [-1, 1]) for (let i = 0; i < 3; i++) K.box(po.u + (e > 0 ? a0 : -a1), po.u + (e > 0 ? a1 : -a0), 0, .12, i * .567 + .015, i * .567 + .55, gy, M.STONE); K.box(po.u - a1 - .02, po.u - a0, 0, .1, -1, .02, gy); K.box(po.u + a0, po.u + a1 + .02, 0, .1, -1, .02, gy); for (let i = 0; i < 9; i++) { const f = [i + .03, i + .97].map(v => v / 9 * Math.PI); K.prism([[a0, 0], [a1, 0], [a1, 1], [a0, 1]].map(([r, j]) => [po.u + Math.cos(f[j]) * r, y + Math.sin(f[j]) * r]), [], 0, .12, gy, M.STONE); } K.box(po.u - 1.3, po.u + 1.3, -1.7, -1.5, -1, 3.1, hex(0x2a1c15), M.WOOD); K.box(po.u - .02, po.u + .02, -1.5, -1.47, 0, 2.9, bk); for (const e of [-1, 1]) K.quad(K.w(po.u + e * 1.25, -.3, -1), K.w(po.u + e * 1.25, -1.6, -1), K.w(po.u + e * 1.25, -1.6, 3), K.w(po.u + e * 1.25, -.3, 3), K.n(-e, 0, 0), mix(c, [0, 0, 0], .35), 0); K.quad(K.w(po.u - 1.3, -.3, .02), K.w(po.u + 1.3, -.3, .02), K.w(po.u + 1.3, -1.6, .02), K.w(po.u - 1.3, -1.6, .02), K.n(0, 0, 1), pav, 0); }
  // sokl, obruby vchodů, vývěsky, medailon, nápis, svody
  for (const [a, b] of [[0, .5], [1.9, 2.58], [6.34, 6.9], [8.2, L]]) pl(K, a, b, -1, .75, .05, gy); for (const q of [d1, d2]) ring(K, q, dw, .12, .06, 0); K.box(.42, 1.98, 0, .1, 2.8, 3.1, dw, M.WOOD); K.box(.55, 1.85, .02, .12, 3.2, 3.5, hex(0xb8863a)); for (const u of [.28, 2.2]) pl(K, u - .26, u + .26, .9, 2.35, .07, wh); for (const u of [8.65, 9.3]) pl(K, u - .26, u + .26, 1.35, 1.95, .07, dw, M.WOOD);
  disc(K, 4.55, 4.12, .4, .03, hex(0x2b2826), M.SHEET); disc(K, 4.55, 4.12, .32, .05, hex(0x3f3a36), M.SHEET); K.ball(4.55, .06, 4.2, .13, hex(0x322e2b), M.SHEET, 1.2, 6);
  word(K, 7, 3.9, .46, 'HOTEL', .02, bk); word(K, 9.2, 3.9, .46, 'ZÁTKŮV', .02, bk); word(K, 12.05, 3.9, .46, 'DŮM', .02, bk);
  for (const u of [.06, L - .72]) { K.lathe(u, .12, 0, [[.06, 0], [.06, 6.2]], 5, dw, M.SHEET); K.box(u - .14, u + .14, 0, .28, 6.2, 6.68, dw, M.SHEET); }
  // hmota za průčelím a dvorní křídlo s pultovou střechou
  const s0 = P(ZA, -34, 307), s1 = P(ZA, -34, 322.7), c0 = P(ZA, -34, 313.5), w0 = P(ZA, -54, 307.1), w1 = P(ZA, -52.2, 314.2);
  side(K, F, [L, 0], p1, H, c); side(K, F, p1, s1, H - .9, c); back(K, side(K, F, s1, c0, H - .9, c), [1.4, 4.6], 2); back(K, side(K, F, c0, w1, 8.6, c), [1.2, 4.6], 5); side(K, F, w1, w0, 9, c); side(K, F, w0, [0, 0], H - .4, c); F(0, 0, L, 0); K.quad(K.w(0, -.3, H - 1.6), K.w(L, -.3, H - 1.6), K.w(L, -.3, H), K.w(0, -.3, H), K.n(0, -1, 0), c, 0);
  deck(K, [[0, -.3], [L, -.3], p1, s1, s0], H - .95, tin, M.SHEET); slope(K, [[...s0, 10.2], [...c0, 8.6], [...w1, 8.6], [...w0, 10.2]], tile, M.TILE); K.box(3, 3.8, -9, -8.2, 8, 11.2, hex(0x8f6a55), M.BRICK);
  // bílý dům v ohybu
  const w = hex(0xb7b7b4), q = [p1, P(ZA, -28.2, 328.8), P(ZA, -33.2, 331.1), P(ZA, -45.7, 335.1), P(ZA, -49.5, 322.9), P(ZA, -44.6, 321.9), P(ZA, -43.2, 325.3), s1], h = 10;
  for (let i = 0; i < 7; i++) { const l = Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]), us = i > 5 ? [] : i == 0 ? [3.2] : i == 1 ? [2.7] : i == 2 ? [1.6, 4.3, 7, 9.7, 12] : []; F(...q[i], ...q[i + 1]); const ws = us.flatMap(u => i ? [1.2, 4, 6.8].map(y => ({u, y, w: .95, h: y > 6 ? 1.2 : 1.45, t: 0})) : [4, 6.8].map(y => ({u, y, w: 1, h: y > 6 ? 1.15 : 1.45, t: 0}))); ws.length ? wall(K, l, h, ws, w) : K.quad(K.w(0, 0, -1.5), K.w(l, 0, -1.5), K.w(l, 0, h), K.w(0, 0, h), K.n(0, 1, 0), w); if (i > 5) back(K, l, [1.2, 4, 7], 3); if (i < 3) { for (const v of ws) if (v.y > 2) { ring(K, v, gy, .14, .04, .1); K.box(v.u - .78, v.u + .78, 0, .16, v.y + v.h + .3, v.y + v.h + .42, gy); } pl(K, 0, l, -1, .7, .05, gy); lip(K, -.1, l + .1, -.35, h, .5, tile); } }
  F(0, 0, L, 0); deck(K, [q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]].slice(0, 3).concat([q[6], q[7]]), h - .3, wh, M.SHEET); deck(K, [q[2], q[3], q[4], q[5], q[6]], h - .3, wh, M.SHEET);
}

// ---------- č. 43: okrový nárožní dům, štít k mostu; u po jižním průčelí od západu k východu
const CO = {A: [-20.4, 325.9], u: [.9398, -.3417], box: [-6, 12, -17, 0], at: [0, 6, 11], solid: []};
function corner(K, z) {
  const F = site(K, CO, z), p = (x, y) => P(CO, x, y), B = p(-9.4, 321.9), N = p(-7.75, 337.8), Q = p(-18.2, 341.7), V = p(-19.5, 331), L = B[0], G = 3.62, H = 10.45, R = 17.3, c = hex(0xc0964c), t = hex(0xc5bb9d), gr = hex(0x4b4b4a), dk = hex(0x2d2725);
  // okno s ušima, klenákem a závěsem pod parapetem
  const win = (q, top) => { ring(K, q, t, .19, .06, .15, 1); pl(K, q.u - .76, q.u + .76, q.y - .05, q.y, .155, gr, M.SHEET); const y = q.y + q.h + .19; flat(K, [[q.u - .7, q.y - .13], [q.u + .7, q.y - .13], [q.u + .62, q.y - .3], [q.u + .3, q.y - .36], [q.u, q.y - .68], [q.u - .3, q.y - .36], [q.u - .62, q.y - .3]], .04, t); flat(K, [[q.u - .13, y - .14], [q.u + .13, y - .14], [q.u + .23, y + .42], [q.u - .23, y + .42]], .09, t); for (const e of [-1, 1]) pl(K, q.u + e * .74 - .07, q.u + e * .74 + .07, y - .45, y, .05, t); if (!top) { K.box(q.u - .85, q.u + .85, 0, .24, y + .43, y + .58, t); for (const e of [-1, 1]) pl(K, q.u + e * .55 - .14, q.u + e * .55 + .14, y + .1, y + .4, .045, t); } };
  const pil = (us, l) => { for (const u of us) K.box(Math.max(0, u - .3), Math.min(l, u + .3), 0, .07, G + .2, H - .55, t); };
  const cor = (a, b) => { K.box(a, b, 0, .09, H - .55, H - .4, t); for (const [y, x, d] of [[H - .2, H, .14], [H, H + .2, .28], [H + .2, H + .38, .46]]) K.box(a, b, -.1, d, y, x, t); };
  const base = (l, gs) => { K.box(0, l, 0, .09, G - .14, G + .12, t); K.box(0, l, 0, .15, G + .12, G + .2, gr, M.SHEET); for (const y of [.6, 1.2, 1.8, 2.4, 3]) { let a = 0; for (const [u, w] of [...gs, [l, 0]]) { if (u - w > a) pl(K, a, u - w, y, y + .04, .012, mix(c, [0, 0, 0], .32)); a = u + w; } } };
  const keyst = (u, y, h) => K.prism([[u - .15, y], [u + .15, y], [u + .25, h], [u - .25, h]], [], 0, .12, t);
  // jižní průčelí
  { const l = F(0, 0, ...B), us = [2.05, 4.25, 7.15, 9.45], a = us.map(u => ({u, y: 4.7, w: .98, h: 1.65, t: 0, m: 2})), b = us.map(u => ({u, y: 7.85, w: .98, h: 1.65, t: 0, m: 2})), g = [{u: 2.4, y: .25, w: 1.7, h: 2.6, r: .85, t: 5, m: 1}, {u: 5.75, y: -.3, w: 1.5, h: 2.95, r: .65, t: 2, m: 2}, {u: 9.4, y: .25, w: 2, h: 2.65, r: .95, t: 5, m: 1}];
    wall(K, l, H, [...g, ...a, ...b], c, {dp: -.3}); a.forEach(q => win(q)); b.forEach(q => win(q, 1)); pil([.3, 5.7, 10.85], l); cor(0, l + .3); base(l, [[2.4, 1.15], [5.75, 1.9], [9.4, 1.3]]); for (const q of [g[0], g[2]]) { ring(K, q, t, .24, .08, .14); keyst(q.u, 3.05, G - .1); }
    // portál s taškovou stříškou
    ring(K, g[1], t, .16, .07, 0); for (const e of [-1, 1]) { const u = 5.75 + e * 1.45; K.box(u - .28, u + .28, 0, .2, -1, 3.1, t); K.box(u - .4, u + .4, 0, .36, 3.1, 3.35, t); } K.box(3.95, 7.55, 0, .26, 3.35, 3.6, t); lip(K, 3.85, 7.65, 0, 3.64, .5, tile); keyst(5.75, 2.7, 3.1); K.box(.02, .1, .02, .16, .1, H, dk, M.SHEET); pl(K, 7.75, 8.05, 2.5, 2.95, .1, hex(0x9c2b26)); }
  // východní bok se třemi osami a štít
  { const l = F(...B, ...N), m = 8.2, us = [2.75, 7.6, 12.7], a = us.map(u => ({u, y: 4.7, w: .98, h: 1.65, t: 0, m: 2})), b = us.map(u => ({u, y: 7.85, w: .98, h: 1.65, t: 0, m: 2})), g = [3.3, 7.9, 12.6].map(u => ({u, y: 1, w: 1.25, h: 1.95, r: .62, t: 5, m: 1}));
    wall(K, l, H, [...g, ...a, ...b], c, {dp: -.3}); a.forEach(q => win(q)); b.forEach(q => win(q, 1)); pil([.95, 5.2, 10.15, l - .5], l); cor(-.3, l); lip(K, -.3, l, 0, H + .4, .5, old); base(l, g.map(q => [q.u, .85])); for (const q of g) { ring(K, q, t, .2, .07, .14); keyst(q.u, 3, G - .1); }
    const s = [[4.2, 11.6], [8.1, 11.6], [12, 11.6], [6.3, 13.9], [10, 13.9]].map(([u, y]) => rect(u, y, .72, 1.1)), o = Array.from({length: 10}, (_, i) => [m + Math.cos(i * .6283) * .32, 16 + Math.sin(i * .6283) * .32]), k = [[0, H + .38], [l, H + .38], [m, R], [3.1, 13.35], [2.75, 12.75]];
    K.prism(k, [...s, o], -.35, 0, c, 0); s.forEach((q, i) => { const v = {u: q[0][0] + .36, y: q[0][1], w: .72, h: 1.1}; ring(K, v, t, .13, .04, .1); K.glass(v.u, v.y - .02, .76, 1.14, -.25, 0, sd(i * .23, 0), 2); }); disc(K, m, 16, .35, -.25, bk);
    const cop = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], n = Math.hypot(x, y), e = [-y / n * .24, x / n * .24]; K.prism([a, b, [b[0] - e[0], b[1] - e[1]], [a[0] - e[0], a[1] - e[1]]], [], 0, .08, t); }; cop([.35, H + .74], [2.75, 12.75]); cop([3.1, 13.35], [m, R]); { const a = [m, R], b = [l - .3, H + .62]; cop(a, b); } K.box(2.5, 3.3, -.3, .1, 12.75, 12.9, t); }
  // západní a severní strana, přístavek
  const W1 = p(-24.9, 334.4), W2 = p(-22.4, 343.9), wn = l => [1.4, 4.7, 7.85].flatMap(y => l.map(u => ({u, y, w: .95, h: 1.5, t: 0})));
  const rear = (l, h) => K.quad(K.w(0, 0, -1.5), K.w(l, 0, -1.5), K.w(l, 0, h), K.w(0, 0, h), K.n(0, 1, 0), c, 0);
  { let l = F(...N, ...Q); rear(l, H); back(K, l, [1.4, 4.7, 7.85], 3); cor(0, l); l = F(...V, 0, 0); wall(K, l, H, wn([2.6]), c); cor(0, l); l = F(...Q, ...V); K.quad(K.w(0, 0, 8), K.w(l, 0, 8), K.w(l, 0, H + .3), K.w(0, 0, H + .3), K.n(0, 1, 0), c); l = F(...Q, ...W2); rear(l, 9.6); l = F(...W2, ...W1); rear(l, 9.6); back(K, l, [1.4, 4.7], 2); l = F(...W1, ...V); rear(l, 9.6); back(K, l, [1.4, 4.7], 1); }
  // střechy: hlavní hřeben od štítu na západ s valbou, přístavek s nižší valbou
  F(0, 0, L, 0); const e = H + .38, g = p(-8.6, 330.05), r = p(-14.2, 331.8), o = (q, u, d) => [q[0] + u, q[1] + d, e], a = o([0, 0], -.4, .45), b = o(B, 0, .45), n = o(N, 0, -.4), q = o(Q, -.4, -.4), r1 = [...r, R], g1 = [...g, R];
  slope(K, [a, b, g1, r1], tile, M.TILE); slope(K, [n, q, r1, g1], old, M.TILE); slope(K, [q, a, r1], tile, M.TILE); { const x = p(-21.6, 337.8), y = p(-16.5, 335.8), h = 13.4, w = q => [...q, 9.6]; slope(K, [w(W1), w(V), [...y, h], [...x, h]], tile, M.TILE); slope(K, [w(Q), w(W2), [...x, h], [...y, h]], old, M.TILE); slope(K, [w(W2), w(W1), [...x, h]], tile, M.TILE); }
  K.box(L - 5.6, L - 4.5, -9.2, -8.3, 15, 18.6, hex(0x99948a));
  // vikýře ve dvou řadách
  const S = (R - e) / 8.6, dor = (u, d) => { const y = e + (.45 - d) * S; K.box(u - .62, u + .62, d - 2.1, d, y - .25, y + 1.15, dk, M.SHEET); K.box(u - .75, u + .75, d - 2.4, d + .2, y + 1.15, y + 1.27, dk, M.SHEET); K.glass(u, y + .12, .84, .84, d + .02, 0, sd(u * .17, 0), 2); }; for (const u of [4, 6.7, 9.2]) dor(u, -1.3); for (const u of [6.4, 8.8]) dor(u, -4.1);
}
export default [[RD, red], [RM, ram], [ZA, zatka], [CO, corner]];
