// Výtvarná díla podle fotografií: skleněné tabule s postavami na Lannově třídě u nádraží a betonová Zvířena na Výstavišti.
import {M, hex} from '../kit.js';

// ---------- pět stěn s dějinami města: místo podle stínů na leteckém snímku, sklo je čiré, kreslí se jen lišty a potisk
const TA = {A: [957.46, 26.5], u: [.2584, -.966], box: [0, .01, 0, .01], at: [0, 7, 14], solid: [0, 1, 2, 3, 4].map(i => { const u = i * 3.55, d = i % 2 ? -1.75 : -.1; return [u - 1.8, u + 1.8, d - .12, d + .12]; })};
const GREEN = hex(0x1d5a38), BLUE = hex(0x2b74c0), INK = hex(0x25282c), RAIL = hex(0x9b9ea0), FOOT = hex(0x8d8883);
// obrysy v metrech od země: chodec s čepicí, žena, pán se psem, rodič s kočárkem
const HEAD = [[.09, 1.42], [.1, 1.55], [.05, 1.64], [-.05, 1.64], [-.1, 1.55], [-.08, 1.42]];
const MEN = [
  [[[-.13, .02], [.02, .02], [.02, .66], [.07, .66], [.09, .04], [.24, .02], [.21, .7], [.25, 1.3], [.12, 1.42], [-.12, 1.42], [-.27, 1.28], [-.29, .74], [-.17, .7]], HEAD],
  [[[-.26, .06], [-.14, .02], [.02, .62], [.08, .62], [.03, .32], [.2, .06], [.28, .1], [.14, .34], [.2, .66], [.14, 1], [.24, .84], [.29, .9], [.13, 1.38], [-.11, 1.38], [-.3, .92], [-.24, .88], [-.13, 1.05], [-.2, .66], [-.05, .64]], HEAD.map(q => [q[0] * .9, q[1] - .03])],
  [[[-.32, .06], [-.2, .02], [.03, .62], [.1, .02], [.24, .02], [.19, .76], [.22, 1.3], [.1, 1.42], [-.12, 1.42], [-.25, 1.26], [-.2, .7]], HEAD, [[.44, .02], [.49, .02], [.5, .18], [.72, .18], [.74, .02], [.79, .02], [.79, .26], [.89, .36], [.84, .3], [.8, .32], [.5, .32], [.42, .42], [.34, .34], [.44, .24]], [[.19, .82], [.21, .84], [.47, .34], [.45, .32]]],
  [[[-.15, .02], [.12, .02], [.14, .78], [.2, 1.2], [.52, .92], [.55, .97], [.2, 1.36], [.08, 1.42], [-.1, 1.42], [-.21, 1.28], [-.18, .72]], HEAD, [[.5, .95], [.54, .97], [.98, .3], [.94, .28]], [[.62, .3], [.66, .3], [.88, .78], [1.06, .62], [1, .48], [.8, .5]], [.66, .16], [1, .18]]
];
const ring = ([x, y], r, n = 10) => Array.from({length: n}, (_, i) => [x + Math.cos(i / n * 6.2832) * r, y + Math.sin(i / n * 6.2832) * r]);
function panes(K, z) {
  const [x, y] = TA.A, [a, b] = TA.u; K.frame(x, y, x + a, y + b, z - .1);
  for (let i = 0; i < 5; i++) {
    const c = i * 3.55, D = i % 2 ? -1.75 : -.1, B = (u0, u1, t, h0, h1, col, k = 0) => { K.box(c + u0, c + u1, D - t, D + t, h0, h1, col, k, false); K.quad(K.w(c + u0, D - t, h0), K.w(c + u1, D - t, h0), K.w(c + u1, D - t, h1), K.w(c + u0, D - t, h1), K.n(0, -1, 0), col, k); };
    B(-1.8, 1.8, .11, -.35, .26, FOOT, M.STONE); B(-1.8, 1.8, .025, 2.16, 2.2, RAIL, M.SHEET); for (const u of [-1.8, -.605, .595, 1.79]) B(u, u + .012, .008, .26, 2.16, RAIL, M.SHEET);
    const print = (q, col, e = 0) => K.prism(q.map(p => [c + p[0], p[1]]), [], D - .007 - e, D + .007 + e, col, 0, null, true);
    // modrá stuha řeky se zlomy
    const w = u => .6 + .2 * Math.sin(u * 1.9 + 1 + i * 1.3) + u * .12, S = []; for (let j = 0; j <= 16; j++) S.push([-1.76 + j * .22, 0]); print([...S.map(([u]) => [u, w(u)]), ...S.reverse().map(([u]) => [u, w(u) + .12])], BLUE);
    // postavy, na každé stěně jiné pořadí
    for (let j = 0; j < 4; j++) { const s = MEN[(i + j) % 4], u = [-1.08, -.32, .3, 1.02][j], e = .62, m = (i + j) % 2 || j == 0 || j == 2 ? 1 : -1, h = .92 + .07 * (j % 2); for (const q of s) print((q[0].length ? q : ring(q, q[1] > .2 ? .24 : .13)).map(p => [u + p[0] * e * m, h + p[1] * e]), GREEN, .002); }
    // letopočty a počty obyvatel jako drobné řádky při okrajích
    for (let j = 0; j < 22; j++) { const h = 2.02 - j * .072; const dash = (u0, u1, e) => { for (const f of [-1, 1]) K.quad(K.w(c + u0, D + f * .005, h), K.w(c + u1, D + f * .005, h), K.w(c + u1, D + f * .005, h + e), K.w(c + u0, D + f * .005, h + e), K.n(0, f, 0), INK); }; for (let q = 0; q < 4; q++) dash(-1.7 + q * .045, -1.68 + q * .045, .04); dash(1.61, 1.7, .025); }
  }
}

// ---------- Zvířena: dvě zakřivené skořepiny, zlatá koule a pás s reliéfem zvířat; čelem k severoseverozápadu
const ZV = {A: [-1179.2, 1062.4], u: [-.896, -.444], box: [0, .01, 0, .01], at: [0], solid: [[-1.2, 1.2, -1.1, 1.1]]};
const WHITE = hex(0xcdccc7), RIB = hex(0xb4b4b0), R = Math.PI / 180;
// lomená čára [úhel, výška]
const pl = q => a => { let i = 1; while (i < q.length - 1 && a > q[i][0]) i++; const [x, y] = q[i - 1], [z, w] = q[i], t = Math.max(0, Math.min(1, (a - x) / (z - x))); return y + (w - y) * t; };
// svislá skořepina: střed, vnější poloměr, tloušťka, úhly (90 = dopředu), spodek a vršek podle úhlu, případně kruhový výřez [u, h, r]
function shell(K, cu, cd, r, t, a0, a1, bot, top, n, rib = 0, hole = null) {
  const p = (a, q) => [cu + Math.cos(a * R) * q, cd + Math.sin(a * R) * q], N = (a, s) => K.n(Math.cos(a * R) * s, Math.sin(a * R) * s, 0), da = (a1 - a0) / n, W = (a, q, h) => K.w(...p(a, q), h);
  const part = (a, b, f0, f1) => {
    K.quad(W(a, r, f0(a)), W(b, r, f0(b)), W(b, r, f1(b)), W(a, r, f1(a)), [N(a, 1), N(b, 1), N(b, 1), N(a, 1)], WHITE);
    // vnitřek má svislé žlábky
    if (rib) { const m = (a + b) / 2, q = r - t; for (const [x, y, x1, y1, c] of [[a, q, m, q - .05, WHITE], [m, q - .05, b, q, RIB]]) K.quad(W(x, y, f0(x)), W(x1, y1, f0(x1)), W(x1, y1, f1(x1)), W(x, y, f1(x)), N(m, -1), c); }
    else K.quad(W(a, r - t, f0(a)), W(b, r - t, f0(b)), W(b, r - t, f1(b)), W(a, r - t, f1(a)), [N(a, -1), N(b, -1), N(b, -1), N(a, -1)], WHITE);
    for (const [f, s] of [[f0, -1], [f1, 1]]) K.quad(W(a, r - t, f(a)), W(b, r - t, f(b)), W(b, r, f(b)), W(a, r, f(a)), K.n(0, 0, s), WHITE);
  };
  const cap = (a, s, h0, h1) => h1 > h0 && K.quad(W(a, r - t, h0), W(a, r, h0), W(a, r, h1), W(a, r - t, h1), K.n(-Math.sin(a * R) * s, Math.cos(a * R) * s, 0), WHITE);
  const cut = a => { if (!hole || Math.sin(a * R) < 0) return 0; const e = hole[2] ** 2 - (p(a, r)[0] - hole[0]) ** 2; return e > 0 ? Math.sqrt(e) : 0; };
  for (let i = 0; i < n; i++) { const a = a0 + i * da, b = a + da; if (cut(a) || cut(b)) { part(a, b, bot, x => hole[1] - cut(x)); part(a, b, x => hole[1] + cut(x), top); } else part(a, b, bot, top); }
  for (const [a, s] of [[a0, -1], [a1, 1]]) { const c = cut(a); if (c) { cap(a, s, bot(a), hole[1] - c); cap(a, s, hole[1] + c, top(a)); } else cap(a, s, bot(a), top(a)); }
}
function fauna(K, z) {
  const [x, y] = ZV.A, [a, b] = ZV.u; K.frame(x, y, x + a, y + b, z - .1);
  K.lathe(0, 0, 0, [[1.24, -.3], [1.24, .2], [1.2, .24], [0, .24]], 28, WHITE, M.STONE);
  const g = .22, base = () => g;
  // vysoká skořepina vzadu, žebrovaná uvnitř, a nižší válec vpravo s výřezem pro kouli
  shell(K, -.1, -.05, .76, .17, 152, 285, base, pl([[152, 6.9], [175, 6.78], [200, 6.2], [232, 5.9], [256, 6.1], [285, 6.62]]), 24, 1);
  shell(K, .3, .16, .56, .1, -62, 172, base, pl([[-62, 5.4], [-30, 5.05], [20, 4.95], [80, 5.12], [125, 5.35], [172, 5.72]]), 30, 0, [-.24, 4.22, .6]);
  // pás s reliéfem, vlevo stojí na podstavci, vpravo visí
  shell(K, .2, 0, 1.06, .13, 12, 158, pl([[12, .8], [104, .78], [118, .68], [128, .5], [136, g], [158, g]]), () => 1.74, 26);
  K.box(-1.32, -1.08, -.5, -.02, .76, 1.76, WHITE); for (const h of [.98, 1.5]) K.box(-1.08, -.78, -.3, -.24, h, h + .06, WHITE);
  // zvířata: plochý reliéf, články zpola utopené v pásu
  const P = (s, h, o = 0) => { const q = (90 - s / 1.06 / R) * R; return [.2 + Math.cos(q) * (1.06 + o), Math.sin(q) * (1.06 + o), h]; };
  const beast = (s, h, k, m, horn) => { const L = (x0, y0, x1, y1, r0, r1 = r0) => K.limb(P(s + x0 * k * m, h + y0 * k, -r0 * k * .3), P(s + x1 * k * m, h + y1 * k, -r1 * k * .3), r0 * k, r1 * k, WHITE, 0, 6);
    L(-.32, .5, 0, .5, .15, .14); L(0, .5, .3, .53, .14, .16); L(.36, .58, .52, .72, .1, .07); L(.52, .74, .68, .66, .075, .045); for (const [x, e] of [[-.36, -.08], [-.24, .06], [.26, -.05], [.36, .1]]) L(x, .4, x + e, .02, .075, .045); L(-.46, .55, -.56, .25, .025); if (horn) { L(.54, .8, .42, .92, .03); L(.42, .92, .34, .82, .028, .015); } else L(.53, .8, .6, .94, .03, .012); };
  beast(.55, .9, .85, 1, 1); beast(-.25, .84, .5, 1, 1); beast(-.85, 1.0, .62, 1, 0);
  // koule z mosazných prstenců, osa míří doprava dopředu
  const C = [-.08, .24, 4.2], q = .5, ax = [.72, .62, .3], l = Math.hypot(...ax), A = ax.map(v => v / l), e = [-A[1], A[0], 0], el = Math.hypot(...e), E = e.map(v => v / el), F = [A[1] * E[2] - A[2] * E[1], A[2] * E[0] - A[0] * E[2], A[0] * E[1] - A[1] * E[0]], GOLD = hex(0xc79a3a), DARK = hex(0x2a2118), T = [0, 24, 30, 47, 53, 68, 73, 88, 92, 107, 112, 127, 133, 150, 156, 180];
  const v = (t, f) => A.map((c, i) => c * Math.cos(t * R) + (E[i] * Math.cos(f) + F[i] * Math.sin(f)) * Math.sin(t * R));
  for (let j = 1; j < T.length; j++) for (let i = 0, n = 20; i < n; i++) { const f0 = i / n * 6.28319, f1 = (i + 1) / n * 6.28319, r = j % 2 ? q : q - .025, o = [v(T[j - 1], f0), v(T[j - 1], f1), v(T[j], f1), v(T[j], f0)], w = o.map(d => K.w(...d.map((c, m) => C[m] + c * r))), nn = o.map(d => K.n(...d)); if (j == 1) K.tri(w[0], w[2], w[3], [nn[0], nn[2], nn[3]], GOLD, M.GOLD); else if (j == T.length - 1) K.tri(w[0], w[1], w[2], [nn[0], nn[1], nn[2]], GOLD, M.GOLD); else K.quad(...w, nn, j % 2 ? GOLD : DARK, j % 2 ? M.GOLD : 0); }
}
export default [[TA, panes], [ZV, fauna]];
