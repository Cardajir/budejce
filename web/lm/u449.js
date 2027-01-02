// Sady podle fotografií: Schwarzova fontána, fontána s volavkami, socha matky s dítětem, pomník Vojtěcha Lanny; u knihovny na Lidické socha Hlava II.
// Místa jsou z mapy a leteckého snímku. Hladiny a vodotrysky (voda) jsou jen v teplé části roku, tvar proudů je odhad. Volavky nejsou podle čeho postavit.
import * as T from 'three';
import {M, hex} from '../kit.js';

const TAU = Math.PI * 2, rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
// oblé těleso z oválných řezů [h, střed u, střed d, poloměr u, poloměr d], fold = záhyby látky [počet, hloubka, posun]
function loft(K, R, n, col, k = 0, fold = null) {
  const P = R.map(([h, cu, cd, a, b], j) => Array.from({length: n}, (_, i) => { const t = i / n * TAU, f = fold ? 1 + fold[1] * Math.cos(t * fold[0] + fold[2] + j * .25) * (j && j < R.length - 1 ? 1 : .5) : 1; return [cu + Math.cos(t) * a * f, cd + Math.sin(t) * b * f, h]; }));
  const N = P.map((r, j) => r.map((_, i) => { const a = r[(i + n - 1) % n], b = r[(i + 1) % n], c = P[Math.max(0, j - 1)][i], d = P[Math.min(P.length - 1, j + 1)][i], x = b.map((v, m) => v - a[m]), y = d.map((v, m) => v - c[m]), v = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...v) || 1; return K.n(v[0] / l, v[1] / l, v[2] / l); }));
  for (let j = 1; j < P.length; j++) for (let i = 0; i < n; i++) { const e = (i + 1) % n; K.quad(K.w(...P[j - 1][i]), K.w(...P[j - 1][e]), K.w(...P[j][e]), K.w(...P[j][i]), [N[j - 1][i], N[j - 1][e], N[j][e], N[j][i]], col, k); }
  const q = P[P.length - 1], c = R[R.length - 1]; for (let i = 0; i < n; i++) K.tri(K.w(c[1], c[2], c[0]), K.w(...q[i]), K.w(...q[(i + 1) % n]), K.n(0, 0, 1), col, k);
}
// socha stojí čelem ve směru a (stupně): u doleva od ní, d dopředu
const face = (K, [x, y], a, z) => { const t = (a + 90) * Math.PI / 180; K.frame(x, y, x + Math.cos(t), y + Math.sin(t), z); };
// profil [odsazení ven, výška] tažený podél uzavřeného obrysu [u, d]
function sweep(K, c, p, col, k) {
  const n = c.length, V = c.map((q, i) => { const a = c[(i + n - 1) % n], b = c[(i + 1) % n], l = Math.hypot(q[0] - a[0], q[1] - a[1]), m = Math.hypot(b[0] - q[0], b[1] - q[1]), x = [(q[1] - a[1]) / l, (a[0] - q[0]) / l], y = [(b[1] - q[1]) / m, (q[0] - b[0]) / m], s = 1 + x[0] * y[0] + x[1] * y[1]; return [(x[0] + y[0]) / s, (x[1] + y[1]) / s]; });
  const at = (i, [o, h]) => K.w(c[i][0] + V[i][0] * o, c[i][1] + V[i][1] * o, h);
  for (let i = 0; i < n; i++) { const e = (i + 1) % n, l = Math.hypot(c[e][0] - c[i][0], c[e][1] - c[i][1]), x = (c[e][1] - c[i][1]) / l, y = (c[i][0] - c[e][0]) / l, g = (w, a, b) => { const m = Math.hypot(...V[w]), s = Math.hypot(x, y) && (V[w][0] * x + V[w][1] * y) / m > .97 ? [V[w][0] / m, V[w][1] / m] : [x, y]; const r = Math.hypot(a, b); return K.n(s[0] * b / r, s[1] * b / r, -a / r); };
    for (let j = 1; j < p.length; j++) { const a = p[j][0] - p[j - 1][0], b = p[j][1] - p[j - 1][1]; K.quad(at(i, p[j - 1]), at(e, p[j - 1]), at(e, p[j]), at(i, p[j]), [g(i, a, b), g(e, a, b), g(e, a, b), g(i, a, b)], col, k); } }
}

// ---------- Schwarzova fontána: čtyřlist s hroty uprostřed stran (obrys a natočení podle leteckého snímku), balvan a pultíky se šikmými deskami
const SC = {A: [227.5, 249.7], u: [-.342, .94], box: [0, .01, 0, .01], at: [0], solid: [[-4.7, 4.7, -4.7, 4.7]]};
const LIST = (() => { const o = [], t = -.06 - Math.atan2(.94, -.342); for (let q = 0; q < 4; q++) { const a = t + q * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), p = (x, y) => o.push([x * c - y * s, -(x * s + y * c)]); p(5.05, 0); for (let i = 0; i <= 12; i++) { const e = (-16 + i * 122 / 12) * Math.PI / 180; p(1.55 + Math.cos(e) * 2.72, 1.55 + Math.sin(e) * 2.72); } } return o.reverse(); })();
function schwarz(K, z) {
  const [x, y] = SC.A, [a, b] = SC.u, dk = hex(0x7d7266), rim = hex(0x968d81), br = hex(0x6a584c), pl = hex(0x6f7579); K.frame(x, y, x + a, y + b, z - .12);
  sweep(K, LIST, [[.3, -.25], [.3, .14], [.2, .19], [.17, .29]], dk, M.WET); sweep(K, LIST, [[.17, .29], [.3, .32], [.36, .38], [.36, .45], [.27, .52], [.1, .56], [-.08, .55], [-.2, .5], [-.25, .43], [-.25, .38], [-.15, .34]], rim, M.WET); sweep(K, LIST, [[-.15, .34], [-.1, .28], [-.1, .02]], br, M.WET);
  for (let i = 0, n = LIST.length; i < n; i++) K.tri(K.w(0, 0, .09), K.w(...LIST[i], .09), K.w(...LIST[(i + 1) % n], .09), K.n(0, 0, 1), hex(0x7b746a), M.WET);
  loft(K, [[.05, 0, .35, .74, .58], [.25, 0, .35, .78, .6], [.45, -.04, .35, .7, .52], [.6, -.1, .33, .48, .38], [.67, -.14, .32, .2, .16]], 11, hex(0x8a7264), M.WET); K.lathe(-.12, .32, .6, [[.03, 0], [.03, .22], [0, .22]], 6, pl, M.SHEET);
  // pultíky: stojky s plechovou deskou skloněnou k divákovi [u, d, výška, natočení]
  for (const [u, d, h, r] of [[-2.6, -.8, .52, .5], [-1.2, 1.2, .42, -.6], [-1.07, -.4, .52, .4], [.1, -1, .5, .1], [.95, -2.4, .52, 0], [1.3, -.1, .5, -.4], [1.15, 1.4, .42, .1], [2.6, 1.5, .42, .2], [0, 2.1, .36, 0]]) {
    const c = Math.cos(r), s = Math.sin(r), p = (x, y, h) => K.w(u + x * c - y * s, d + x * s + y * c, h), n = (x, y, h) => K.n(x * c - y * s, x * s + y * c, h), q = .15, w = .2, H = y => h + .1 - y * .32;
    for (const [x0, y0, x1, y1, nx, ny] of [[-q, q, q, q, 0, 1], [q, q, q, -q, 1, 0], [q, -q, -q, -q, 0, -1], [-q, -q, -q, q, -1, 0]]) K.quad(p(x0, y0, .05), p(x1, y1, .05), p(x1, y1, H(y1)), p(x0, y0, H(y0)), n(nx, ny, 0), br, M.WET);
    K.quad(p(-w, w, H(w) + .05), p(w, w, H(w) + .05), p(w, -w, H(-w) + .05), p(-w, -w, H(-w) + .05), n(0, .305, .952), pl, M.SHEET); for (const [x0, y0, x1, y1, nx, ny] of [[-w, w, w, w, 0, 1], [w, w, w, -w, 1, 0], [w, -w, -w, -w, 0, -1], [-w, -w, -w, w, -1, 0]]) K.quad(p(x0, y0, H(y0)), p(x1, y1, H(y1)), p(x1, y1, H(y1) + .05), p(x0, y0, H(y0) + .05), n(nx, ny, 0), pl, M.SHEET);
  }
}
// ---------- fontána s volavkami: kruhový bazének lemovaný porostem, tři trysky (rozměry podle fotografie přes celý trávník)
const VO = {A: [302, 130.3], u: [.74, .67], box: [0, .01, 0, .01], at: [0], solid: [[-2.3, 2.3, -2.3, 2.3]]};
const JET = [[-1.25, .1, 1.15], [0, -.2, 1.85], [1.2, .15, 1]], RV = 1.95;
// u konce kamenné cestičky porost není
const bare = (u, d) => u < 0 && Math.abs(d + .1 - u * .1) < 1;
const tuft = i => { const a = i * 2.39996, r = RV + .22 + rnd(i) * 1.5; return [Math.cos(a) * r, Math.sin(a) * r, rnd(i + .4) * TAU, .45 + rnd(i + .7) * .5, (rnd(i + .2) - .5) * .5]; };
function volavky(K, z) {
  const [x, y] = VO.A, [a, b] = VO.u; K.frame(x, y, x + a, y + b, z - .12);
  K.lathe(0, 0, 0, [[RV + .3, -.2], [RV + .28, .12], [RV + .2, .17], [RV + .02, .17], [RV - .02, .12], [RV - .1, .03], [1, .05], [0, .06]], 30, hex(0x77736a), M.STONE);
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rnd(i) * .1, r = RV + .12; K.ball(Math.cos(a) * r, Math.sin(a) * r, .14, .15 + rnd(i + .3) * .1, hex(0x8a867d), M.STONE, .6, 6); }
  for (const [u, d] of JET) K.lathe(u, d, .04, [[.16, 0], [.14, .1], [.05, .12], [.045, .2], [0, .2]], 8, hex(0x53585a), M.SHEET);
  // seříznuté zbytky listů zůstávají i v zimě
  for (let i = 0; i < 150; i++) { const [u, d, t] = tuft(i), c = Math.cos(t) * .05, s = Math.sin(t) * .05, h = .12 + rnd(i + .9) * .1; if (bare(u, d)) continue; for (const e of [1, -1]) K.tri(K.w(u - c, d - s, 0), K.w(u + c, d + s, 0), K.w(u + s, d - c, h), K.n(-Math.sin(t) * e, Math.cos(t) * e, .2), hex(0x77704e)); }
}
// ---------- socha matky s dítětem: světlý kámen na cihlovém podstavci; natočení k fontáně je odhad
const MA = {A: [208.3, 222.8], u: [1, 0], box: [0, .01, 0, .01], at: [0], solid: [[-.85, .85, -.85, .85]]};
function matka(K, z) {
  face(K, MA.A, 48, z - .12); const s = hex(0xb9ab90), d = hex(0x7d776b), cap = hex(0x7d7361);
  K.box(-.85, .85, -.85, .85, -.3, .12, hex(0x8b7a66), M.BRICK); K.box(-.46, .46, -.46, .46, .12, .24, cap, M.STONE, false); K.box(-.52, .52, -.52, .52, .24, .68, hex(0x8f6a58), M.BRICK); K.box(-.51, .51, -.51, .51, .68, .86, cap, M.STONE); K.box(-.36, .36, -.34, .38, .86, .91, hex(0x9f988a), M.STONE);
  const g = .9, L = (a, b, r0, r1 = r0, c = s) => K.limb([a[0], a[1], a[2] + g], [b[0], b[1], b[2] + g], r0, r1, c, M.SHEET, 9), F = (r, n, c = s, f = null) => loft(K, r.map(([h, ...q]) => [h + g, ...q]), n, c, M.SHEET, f);
  // nohy: levá mírně vpředu
  for (const [u, e] of [[-.1, -.1], [.1, .07]]) { L([u, e, .07], [u * .95, e * .8 - .02, .42], .042, .07); L([u * .95, e * .8 - .02, .42], [u * .8, e * .5, .66], .07, .075); L([u, e - .03, .045], [u * 1.15, e + .15, .025], .047, .035); }
  // šaty: úzká sukně, pas, hruď, ramena
  F([[.53, 0, .01, .21, .18], [.56, 0, .01, .215, .185], [.8, 0, 0, .22, .19], [1, 0, -.01, .215, .185], [1.12, 0, -.01, .185, .155], [1.2, 0, -.005, .17, .14], [1.35, 0, .01, .195, .155], [1.5, 0, 0, .215, .14], [1.57, 0, -.01, .2, .11], [1.62, 0, -.01, .1, .08], [1.66, 0, 0, .058, .06]], 16, s, [7, .012, 0]);
  L([0, 0, 1.62], [0, .03, 1.76], .055, .052); F([[1.71, 0, .05, .04, .05], [1.76, 0, .05, .066, .082], [1.84, 0, .04, .076, .098], [1.91, 0, .02, .07, .088], [1.96, 0, 0, .035, .045]], 12); L([0, .125, 1.83], [0, .145, 1.8], .014, .016);
  // vlasy se svázaným uzlem
  F([[1.75, 0, -.05, .06, .05], [1.84, 0, -.03, .088, .09], [1.92, 0, -.01, .084, .095], [1.99, 0, 0, .04, .05]], 11, hex(0xa79a80)); L([0, -.13, 1.8], [0, -.15, 1.76], .05, .045, hex(0xa79a80));
  // paže objímají dítě u levého ramene
  L([.215, -.01, 1.52], [.25, .05, 1.24], .066, .056, d); L([.25, .05, 1.24], [-.02, .215, 1.25], .054, .038, d); L([-.02, .215, 1.25], [-.1, .2, 1.26], .035, .03, d); L([-.215, -.01, 1.52], [-.26, .06, 1.26], .066, .056, d); L([-.26, .06, 1.26], [.08, .22, 1.42], .054, .038, d); L([.08, .22, 1.42], [.15, .2, 1.45], .035, .03, d);
  F([[1.14, .05, .19, .05, .05], [1.22, .06, .17, .095, .085], [1.38, .08, .15, .1, .085], [1.5, .09, .13, .085, .07], [1.55, .09, .13, .04, .04]], 11); L([.07, .2, 1.2], [.02, .2, 1.06], .045, .035); L([.02, .2, 1.06], [.02, .23, 1.03], .032, .025); F([[1.53, .1, .14, .04, .045], [1.58, .1, .15, .068, .075], [1.64, .1, .14, .072, .08], [1.7, .1, .13, .045, .05]], 11, d);
}
// ---------- pomník Vojtěcha Lanny: žulový sokl, bronzový podstavec s deskami a postavami řemesel, Lanna v plášti s napřaženou pravicí; čelem k ústí Lannovy třídy
const LA = {A: [324.2, 21.7], u: [1, 0], box: [0, .01, 0, .01], at: [-3, 0, 3], solid: [[-3.3, 3.3, -3.3, 3.3]]};
function lanna(K, z) {
  face(K, LA.A, -52, z - .12); const gr = hex(0x7d5a50), gl = hex(0x8e6d62), br = hex(0x404a45), lt = hex(0x58645d), dk = hex(0x2b302d), B = M.COPPER;
  const sq = (w, h0, h1, c, k, w2 = w) => K.lathe(0, 0, 0, [[w * Math.SQRT2, h0], [w2 * Math.SQRT2, h1], [0, h1]], 4, c, k, Math.PI / 4, true), oct = (w, h0, h1, c, k, w2 = w) => K.lathe(0, 0, 0, [[w / .9239, h0], [w2 / .9239, h1], [0, h1]], 8, c, k, Math.PI / 8, true);
  // stupně a sokl
  sq(2.45, -.3, .17, gr, M.STONE); sq(2.15, .17, .36, gr, M.STONE); oct(1.62, .36, .98, gr, M.STONE, 1.58); oct(1.66, .98, 1.1, gl, M.STONE, 1.5);
  // díl s deskami, na nárožích voluty, uprostřed stran erby
  oct(1.3, 1.1, 1.22, br, B); oct(1.22, 1.22, 1.72, br, B, 1.12); oct(1.26, 1.72, 1.84, br, B, 1.2);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), p = (o, t, h) => [c * o - s * t, s * o + c * t, h]; K.limb(p(1.22, 0, 1.3), p(1.15, 0, 1.66), .15, .2, lt, B, 7); for (const e of [-1, 1]) K.limb(p(1.24, e * .24, 1.36), p(1.15, e * .2, 1.66), .05, .08, lt, B, 5);
    const b = a + Math.PI / 4, C = Math.cos(b), S = Math.sin(b), q = (o, h) => [C * o, S * o, h]; K.limb(q(1.44, 1.24), q(1.24, 1.7), .17, .1, lt, B, 7); K.limb(q(1.44, 1.22), q(1.56, 1.16), .15, .1, lt, B, 7); }
  // kruhový pás s nápisem
  K.lathe(0, 0, 0, [[1.14, 1.84], [1.16, 1.9], [1.02, 1.96], [.98, 2.2], [1.06, 2.26], [1.08, 2.34], [.94, 2.4], [.72, 2.44]], 24, br, B); for (let i = 0; i < 44; i++) if (i % 11 > 1) { const a = i / 44 * TAU, c = Math.cos(a), s = Math.sin(a), q = (o, t, h) => K.w(c * o - s * t, s * o + c * t, h); K.quad(q(1.015, -.035, 2.03), q(1.015, .035, 2.03), q(1.0, .035, 2.14), q(1.0, -.035, 2.14), K.n(c, s, 0), hex(0x6f8a7f), B); }
  K.lathe(0, 0, 0, [[.66, 2.42], [.62, 2.55], [.6, 3.5], [.66, 3.6], [.82, 3.72], [.88, 3.84], [.88, 3.94], [.7, 4.02], [.62, 4.1], [0, 4.12]], 24, br, B);
  // postavy kolem válce: sedící a stojící střídavě, s nářadím
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .2, c = Math.cos(a), s = Math.sin(a), m = i % 2 ? 1 : -1, h = [1, .9, 1.04, .84, .97][i % 5], L = (q, w, r0, r1 = r0, t = lt) => K.limb([c * q[0] - s * q[1], s * q[0] + c * q[1], 2.42 + q[2] * h], [c * w[0] - s * w[1], s * w[0] + c * w[1], 2.42 + w[2] * h], r0, r1, t, B, 6);
    if (i % 3 == 2) { L([.86, -.1, .04], [.88, -.08, .32], .05, .06); L([.9, .1, .04], [.9, .08, .32], .05, .06); L([.88, -.08, .33], [.7, -.07, .38], .07, .09); L([.9, .08, .33], [.7, .07, .38], .07, .09); L([.7, 0, .38], [.74, 0, .68], .12, .13); L([.76, 0, .86], [.77, 0, .9], .065, .06); L([.74, .15, .66], [.88, .1 * m, .46], .05, .04); }
    else { L([.8, -.07, .03], [.76, -.06, .44], .05, .07); L([.84, .09, .03], [.77, .06, .44], .05, .07); L([.75, 0, .46], [.76, 0, .76], .11, .13); L([.77, .02 * m, .95], [.78, .02 * m, .99], .065, .06); L([.77, .16 * m, .78], [.9, .2 * m, .55], .05, .04); L([.77, -.15 * m, .78], [.86, -.2 * m, .5], .05, .04); L([.93, .22 * m, .03], [.88, .18 * m, .95], .02, .02, dk); } }
  // Lanna: kabát a dlouhý plášť se záhyby, pravice vpřed, levá drží plášť
  const g = 4.1, q = 1.62, L = (a, b, r0, r1 = r0, c = lt) => K.limb([a[0] * q, a[1] * q, a[2] * q + g], [b[0] * q, b[1] * q, b[2] * q + g], r0 * q, r1 * q, c, B, 9), F = (r, n, c = lt, f = null) => loft(K, r.map(([h, ...w]) => [h * q + g, ...w.map(v => v * q)]), n, c, B, f);
  K.lathe(0, 0, g - .02, [[.56, 0], [.52, .1], [0, .12]], 16, br, B); for (const [u, d] of [[-.1, .12], [.1, .04]]) { L([u, d, .1], [u * .9, d * .4, .6], .06, .085, br); L([u, d, .09], [u * 1.2, d + .15, .07], .055, .045, br); }
  F([[.16, 0, -.07, .235, .15], [.3, 0, -.06, .25, .17], [.6, 0, -.04, .24, .17], [.9, 0, -.02, .225, .165], [1.1, 0, 0, .225, .165], [1.3, 0, 0, .25, .16], [1.45, 0, -.01, .25, .13], [1.52, 0, -.01, .17, .1], [1.57, 0, 0, .08, .08]], 22, lt, [9, .07, .6]);
  L([0, 0, 1.55], [0, .02, 1.63], .06, .055); F([[1.58, 0, .04, .045, .05], [1.63, 0, .04, .075, .085], [1.72, 0, .03, .08, .1], [1.79, 0, .01, .07, .088], [1.84, 0, 0, .03, .04]], 12); L([0, .12, 1.7], [0, .14, 1.67], .014, .016); L([.07, .05, 1.62], [.075, .02, 1.74], .025, .02); L([-.07, .05, 1.62], [-.075, .02, 1.74], .025, .02);
  // u míří od sochy doleva, pravice je na záporné straně
  L([-.22, 0, 1.42], [-.34, .08, 1.18], .085, .072); L([-.34, .08, 1.18], [-.44, .34, 1.13], .065, .042); L([-.44, .34, 1.13], [-.47, .44, 1.11], .035, .025); L([.23, 0, 1.42], [.29, .06, 1.14], .09, .078); L([.29, .06, 1.14], [.08, .2, 1.2], .07, .042); L([.2, .12, 1.15], [.22, .14, .4], .09, .045); L([-.2, -.05, 1.46], [.18, .14, 1.08], .05, .06);
  // obrubník a sloupky s řetězy
  K.frame(...LA.A, LA.A[0] + 1, LA.A[1], z - .12); const H = 3.3, ks = hex(0x8f8a82), fe = hex(0x26292b), P = []; for (const [a0, a1, d0, d1] of [[-H, H, H - .1, H + .1], [-H, H, -H - .1, -H + .1], [-H - .1, -H + .1, -H, H], [H - .1, H + .1, -H, H]]) K.box(a0, a1, d0, d1, -.2, .12, ks, M.STONE, false);
  for (const [a, b, c, d] of [[-1, -1, 1, 0], [1, -1, 0, 1], [1, 1, -1, 0], [-1, 1, 0, -1]]) for (let i = 0; i < 3; i++) P.push([a * 3.12 + c * i * 2.08, b * 3.12 + d * i * 2.08]);
  P.forEach(([u, d], i) => { K.lathe(u, d, -.1, [[.1, 0], [.085, .12], [.065, .8], [.09, .84], [.06, .9], [.07, .96], [0, 1.02]], 8, fe, M.SHEET); const [x, y] = P[(i + 1) % P.length], n = 9, a = j => { const t = j / n; return [u + (x - u) * t, d + (y - d) * t, .7 - 4 * t * (1 - t) * .22]; }; for (let j = 0; j < n; j++) K.limb(a(j), a(j + 1), .022, .022, fe, M.SHEET, 4); });
}
// ---------- Hlava II u vědecké knihovny: žulový balvan s profilem obličeje a rám z rezavé oceli na betonové desce; natočení podle fotografie
const HL = {A: [99.7, -439.4], u: [-.66, -.75], box: [0, .01, 0, .01], at: [0], solid: [[-1.6, 1.6, -.9, .9]]};
function hlava(K, z) {
  const [x, y] = HL.A, [a, b] = HL.u; K.frame(x, y, x + a, y + b, z - .12); const g = .38, st = hex(0x8f8d89), ru = hex(0x76513f);
  K.box(-1.65, 1.65, -.85, .85, -.2, g, hex(0xb5a88e), M.STONE); for (const u of [-1.08, -.02, 1.05]) for (const e of [-.05, .05]) K.box(u + e - .018, u + e + .018, .84, .856, .05, .3, hex(0x4a443a), 0, false);
  // obrys podle fotografie po řadách [výška, levý kraj, pravý kraj], líc i rub lámané do plošek
  const O = [[0, -.3, .57], [.12, -.55, .58], [.48, -.56, .61], [.85, -.57, .62], [1.02, -.52, .69], [1.17, -.52, .84], [1.42, -.64, .92], [1.62, -.7, .9], [1.9, -.94, .79], [2.22, -.96, .76], [2.42, -.66, .75], [2.55, -.27, .7], [2.68, -.03, .66], [2.76, .25, .62]], n = 12;
  const R = O.map(([h, a, b], j) => Array.from({length: n}, (_, i) => { const f = i < 6, c = (f ? i : 11 - i) / 5, e = c > 0 && c < 1, w = (.2 + .34 * Math.sin(c * Math.PI) ** .6) * (j > 10 ? 1 - (j - 10) * .14 : 1), s = i + j * 17; return [a + (b - a) * c + (e ? (rnd(s) - .5) * .2 : 0) * (b - a), (f ? w : -w * 1.15) + (rnd(s + .3) - .5) * .17, g + h + (j && j < O.length - 1 && e ? (rnd(s + .6) - .5) * .16 : 0)]; }));
  const fl = (p, q, r, s) => { const a = q.map((v, i) => v - p[i]), b = r.map((v, i) => v - p[i]), m = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...m); if (l < 1e-5) return; const v = (.88 + .2 * rnd(s)); K.tri(K.w(...p), K.w(...q), K.w(...r), K.n(-m[0] / l, -m[1] / l, -m[2] / l), st.map(t => t * v), M.STONE); };
  for (let j = 1; j < R.length; j++) for (let i = 0; i < n; i++) { const e = (i + 1) % n, [a, b, c, d] = [R[j - 1][i], R[j - 1][e], R[j][e], R[j][i]], s = i + j * 31; if ((i + j) % 2) { fl(a, b, c, s); fl(a, c, d, s + .5); } else { fl(a, b, d, s); fl(b, c, d, s + .5); } }
  { const t = R[R.length - 1]; for (let i = 1; i < n - 1; i++) fl(t[0], t[i], t[i + 1], 900); }
  // rám: stojka s patou, ramena jdou před balvanem i za něj
  const bar = (p, q, w = .085) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), c = (q[0] - p[0]) / l, s = (q[1] - p[1]) / l, W = (o, t, h) => K.w(p[0] + c * o - s * t, p[1] + s * o + c * t, p[2] + h), N = (o, t, h) => K.n(c * o - s * t, s * o + c * t, h), a = -w, b = l + w; for (const [v, m] of [[[[a, w, -w], [b, w, -w], [b, w, w], [a, w, w]], [0, 1, 0]], [[[a, -w, -w], [b, -w, -w], [b, -w, w], [a, -w, w]], [0, -1, 0]], [[[a, -w, w], [b, -w, w], [b, w, w], [a, w, w]], [0, 0, 1]], [[[a, -w, -w], [b, -w, -w], [b, w, -w], [a, w, -w]], [0, 0, -1]], [[[a, -w, -w], [a, w, -w], [a, w, w], [a, -w, w]], [-1, 0, 0]], [[[b, -w, -w], [b, w, -w], [b, w, w], [b, -w, w]], [1, 0, 0]]]) K.quad(...v.map(t => W(...t)), N(...m), ru, M.STONE); };
  const u = -.25, d = .72; K.box(u - .085, u + .085, d - .085, d + .085, g, g + 3.05, ru, M.STONE); K.quad(...[[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([e, t]) => K.w(u + e * .085, d - .085, g + t * 3.05)), K.n(0, -1, 0), ru, M.STONE);
  bar([u, d, g + 2.965], [.72, -.75, g + 2.965]); bar([u, d, g + 2], [.42, 1.06, g + 2]); bar([.42, 1.06, g + 2], [1.15, .5, g + 2]); bar([u, d, g + .98], [-.95, .9, g + .98]); bar([u, d, g + .086], [.05, .5, g + .086]);
}

// ---------- voda: hladiny, pěnivé vodotrysky a zelené listy kolem bazénku; group je skupina, kterou zima schová, [hladina, , proudy] jsou její první sítě
export function voda(group, zat) {
  const [pool, , jet] = group.children; if (!jet) return; const P = [], U = [], G = [], V = [], up = () => [0, 1, 0];
  const at = S => { const [x, y] = S.A, [a, b] = S.u, z = zat(x + b * 5, y - a * 5); return (u, d, h) => [x + a * u + b * d, z + h, -(y + b * u - a * d)]; };   // stejná výška jako v Landmarks.one
  // pás mezi dvěma body dráhy, šířka w ve směru (c, s); uv.x ubírá krytí
  const strip = (W, f, n, c, s, t0, t1) => { for (let i = 0; i < n; i++) { const a = f(i / n), b = f((i + 1) / n), q = [[a, -1, i], [b, -1, i + 1], [b, 1, i + 1], [a, 1, i]]; for (const j of [0, 1, 2, 0, 2, 3]) { const [p, e, k] = q[j]; P.push(...W(p[0] + c * p[3] * e, p[1] + s * p[3] * e, p[2])); U.push(t0 + (t1 - t0) * k / n, e / 2 + .5); } } };
  const geyser = (W, u, d, h0, H, w, seed) => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + seed; strip(W, t => [u, d, h0 + H * t * (.82 + .18 * rnd(i + seed)), w * (1 - t * .78)], 5, Math.cos(a), Math.sin(a), 0, .5); } for (let i = 0; i < 9; i++) { const a = i * 2.4 + seed, c = Math.cos(a), s = Math.sin(a), r = w * (2 + 2.4 * rnd(i + seed)), v = H * (.55 + .4 * rnd(i * 3 + seed)); strip(W, t => [u + c * r * t, d + s * r * t, h0 + 4 * v * t * (1 - t) + .02, .035 + .09 * t], 7, -s, c, .1, .9); } };
  const disk = (W, c, h) => { const p = [], m = []; for (let i = 0; i < c.length; i++) { const e = c[(i + 1) % c.length], q = [W(0, 0, h), W(...c[i], h), W(...e, h)], k = (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]) - (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]); p.push(...q[0], ...(k < 0 ? [...q[1], ...q[2]] : [...q[2], ...q[1]])); m.push(...up(), ...up(), ...up()); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(m, 3)); const o = new T.Mesh(g, pool.material); o.receiveShadow = true; group.add(o); };
  { const W = at(SC); disk(W, LIST, .29); geyser(W, -.12, .32, .5, 2.3, .2, 1); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; strip(W, t => [-.12 + Math.cos(a) * 1.9 * t, .32 + Math.sin(a) * 1.9 * t, .6 + 4.6 * t - 4.84 * t * t, .03 + .1 * t], 10, -Math.sin(a), Math.cos(a), 0, 1); } }
  const W = at(VO); disk(W, Array.from({length: 30}, (_, i) => [Math.cos(i / 30 * TAU) * (RV - .03), Math.sin(i / 30 * TAU) * (RV - .03)]), .12); JET.forEach(([u, d, H], i) => geyser(W, u, d, .12, H, .15, i + 2));
  for (let i = 0; i < 420; i++) { const [u, d, t, h, l] = tuft(i), c = Math.cos(t), s = Math.sin(t), b = l * .45, m = .58; if (bare(u, d)) continue; for (const q of [[-.016, 0, 0], [.016, 0, 0], [.013, m, .35], [-.016, 0, 0], [.013, m, .35], [-.013, m, .35], [-.013, m, .35], [.013, m, .35], [0, 1, 1]]) { G.push(...W(u + c * q[0] - s * b * q[2], d + s * q[0] + c * b * q[2], h * q[1])); const v = W(-s * .5, c * .5, 1), o = W(0, 0, 0); V.push(...v.map((e, j) => (e - o[j]) / 1.118)); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); group.add(new T.Mesh(g, jet.material));
  const l = new T.BufferGeometry(); l.setAttribute('position', new T.Float32BufferAttribute(G, 3)); l.setAttribute('normal', new T.Float32BufferAttribute(V, 3)); const m = new T.Mesh(l, new T.MeshStandardMaterial({color: 0x3c5a22, roughness: .8, side: T.DoubleSide})); m.receiveShadow = true; group.add(m);
}
export default [[SC, schwarz], [VO, volavky], [MA, matka], [LA, lanna], [HL, hlava]];
