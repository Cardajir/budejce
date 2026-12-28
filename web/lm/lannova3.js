// Lannova 11/3: světle modrý secesní dům s růžovými pruhy, oblým arkýřem a vlnitým štítem (1907); na střeše moderní nástavba
import {Kit, M, hex, mix, arch, rect, face, bands, slope, urn, site} from '../kit.js';

const S = {A: [389.8, -21.1], u: [.99983, -.01864], box: [6, 14, -23, -10], at: [1, 8, 15], solid: []};

// pásy mezi dvěma obrysy z bodů [u, d, h]; normála míří od osy [um, dm]
function loft(K, a, b, um, dm, col, k, up = 0) {
  for (let i = 0; i + 1 < a.length; i++) { const q = [a[i], a[i + 1], b[i + 1], b[i]], w = q.map(p => K.w(...p)), x = w[2].map((v, j) => v - w[0][j]), y = w[3].map((v, j) => v - w[1][j]);
    let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = Math.hypot(...n); if (l < 1e-5) continue;
    const m = [0, 1, 2].map(j => (w[0][j] + w[1][j] + w[2][j] + w[3][j]) / 4), o = K.w(um, dm, m[1] - K.f.z), s = n[0] * (m[0] - o[0]) + n[2] * (m[2] - o[2]) + n[1] * up; n = n.map(v => v / l * (s < 0 ? -1 : 1));
    K.tri(w[0], w[1], w[2], n, col, k); K.tri(w[0], w[2], w[3], n, col, k); }
}
// lomená čára z oblých článků (štukové rozviliny)
const scroll = (K, p, d, r, c) => { for (let i = 0; i + 1 < p.length; i++) K.limb([p[i][0], d, p[i][1]], [p[i + 1][0], d, p[i + 1][1]], r, r * .85, c, 0, 5); };
// bílé příčle půlkruhového světlíku
function fan(K, u, h, rx, ry, d, c, n = 5) {
  for (let i = 1; i < n; i++) { const a = i / n * Math.PI, x = Math.cos(a), y = Math.sin(a); K.prism([[u + x * .3 * rx - y * .025, h + y * .3 * ry + x * .025], [u + x * rx - y * .025, h + y * ry + x * .025], [u + x * rx + y * .025, h + y * ry - x * .025], [u + x * .3 * rx + y * .025, h + y * .3 * ry - x * .025]], [], d, d + .03, c); }
  K.prism(arch(u, h, rx * .66, 0, ry * .33, 10), [arch(u, h + .03, rx * .55, 0, ry * .27, 10)], d, d + .035, c); K.box(u - rx, u + rx, d, d + .05, h - .05, h + .04, c);
}
// sedmisegmentové číslice letopočtu
function year(K, u, h, d, s, c) {
  const G = {1: 'bc', 9: 'abcdfg', 0: 'abcdef', 7: 'abc'}, B = {a: [0, 1, 1.8, 2], b: [.8, 1, 1, 2], c: [.8, 1, 0, 1], d: [0, 1, 0, .2], e: [0, .2, 0, 1], f: [0, .2, 1, 2], g: [0, 1, .9, 1.1]};
  [...'1907'].forEach((z, i) => [...G[z]].forEach((g, j) => { const [a, b, e, f] = B[g]; K.box(u + (i * 1.35 + a) * s, u + (i * 1.35 + b) * s, d, d + .03 + j * .001, h + e * s, h + f * s, c); }));
}

function lannova3(K, z) {
  const F = site(K, S, z), L = 16.1, E = 13.1, c = hex(0xa4bbd2), t = hex(0xbccbdb), wh = hex(0xc6c9ce), pk = hex(0xc6927d), cr = hex(0xc0ad84), gr = hex(0x969694), dk = hex(0x55585c), ir = hex(0x8c9096), br = hex(0x7d6c50), gl = hex(0x33404c), ro = hex(0x5d6064);
  const O = {c, k: 0, rev: t, dp: -.34}, um = 7.85;
  F(0, 0, L, 0);
  const cel = [2.05, 5.55, 7.95, 10].map(u => ({u, y: .45, w: 1.05, h: 1.05, r: .5, t: 0, m: 2})), low = [[2.3, 1.85], [5.7, 1], [um, 1.8], [10, 1]].map(([u, w]) => ({u, y: 3.25, w, h: 2.25, t: 0, m: w > 1.5 ? 3 : 2})), big = [2.37, 13.65].map(u => ({u, y: 7.6, w: 1.95, h: 2.55, r: .95, t: 0, m: 3})), door = {u: 13.65, y: 0, w: 2.05, h: 4.6, r: 1.02, t: 2, m: 2};
  face(K, L, E, [...cel, ...low, ...big, door], O);
  // sokl a šedé rámy sklepních oken
  for (const [a, b] of [[0, 1.4], [2.7, 4.9], [6.2, 7.3], [8.6, 9.35], [10.65, 12.55], [14.75, L]]) K.box(a, b, 0, .09, -1.5, .72, gr, M.STONE);
  for (const q of cel) { K.box(q.u - .66, q.u + .66, 0, .12, -1.2, q.y, gr, M.STONE); K.prism(arch(q.u, q.y, 1.5, .62, .68, 10), [arch(q.u, q.y, q.w, q.h - q.r, q.r, 10)], 0, .07, gr, M.STONE); K.box(q.u - .2, q.u + .2, 0, .1, 1.62, 1.95, gr, M.STONE); for (const e of [-1, 1]) K.box(q.u + e * .72 - .14, q.u + e * .72 + .14, 0, .09, .95, 1.3, gr, M.STONE); }
  // přízemí: bosované pásy, šambrány a parapety
  for (let y = 2.05; y < 6.2; y += .52) for (const [a, b] of [[.1, 1.22], [3.38, 4.2], [11.6, 12.4], [14.9, 16]]) if (a < 12 || y < 4 || y > 5.3) K.box(a, b, 0, .06, y, y + .2, t, M.STONE, false);
  for (const q of low) { const a = q.w / 2; for (const e of [-1, 1]) K.box(q.u + e * (a + .07) - .07, q.u + e * (a + .07) + .07, 0, .1, q.y, q.y + q.h, wh); K.box(q.u - a - .2, q.u + a + .2, 0, .2, q.y - .16, q.y, wh); K.box(q.u - a - .16, q.u + a + .16, 0, .14, q.y + q.h, q.y + q.h + .18, t); K.box(q.u - .17, q.u + .17, 0, .17, q.y + q.h, q.y + q.h + .55, t); K.box(q.u - a - .1, q.u + a + .1, 0, .04, 2.35, 2.85, t, M.STONE); }
  // růžové pruhy: pilastry po stranách arkýře a mezi okny přízemí
  for (let y = 3.3; y < 6.2; y += .8) for (const [a, b] of [[3.95, 4.9], [6.4, 6.75], [8.95, 9.3], [10.75, 11.65]]) K.box(a, b, 0, .035, y, y + .4, pk);
  for (const [a, b] of [[4.2, 5.3], [10.4, 11.55]]) { for (let y = 6.75; y < 10.6; y += .86) K.box(a, b, 0, .045, y, y + .43, pk); K.box(a, b, 0, .07, 10.65, 11.9, pk); for (let i = 0; i < 4; i++) K.box(a + .17 + i * .22, a + .23 + i * .22, .07, .1, 10.75, 11.6, c); K.box(a - .1, b + .1, 0, .16, 11.55, 11.75, pk); for (const u of [a + .25, b - .25]) K.box(u - .14, u + .14, 0, .24, 11.9, 12.7, pk); }
  for (const u of [6.55, 9.15]) K.box(u - .12, u + .12, 0, .24, 12, 12.7, pk); K.box(5.45, 10.25, 0, .03, 12.1, 12.35, pk);
  // portál s klenáky
  K.prism(arch(door.u, 0, 2.6, 3.58, 1.3, 14), [arch(door.u, 0, door.w, door.h - door.r, door.r, 14)], 0, .12, t);
  for (let i = 1; i < 8; i++) { const a = i / 8 * Math.PI, p = (x, r) => [door.u + Math.cos(x) * r, 3.58 + Math.sin(x) * r], R = i == 4 ? 2.25 : 1.85; K.prism([p(a + .1, 1.32), p(a - .1, 1.32), p(a - .09, R), p(a + .09, R)], [], 0, .15, wh, M.STONE); }
  K.box(12.66, 14.64, -.2, -.14, 3.35, 3.5, wh); K.box(13.15, 14.15, -.2, -.17, 3.8, 4.15, dk); for (const u of [12.75, 13.62, 13.7, 14.55]) K.box(u - .03, u + .03, -.2, -.15, 0, 3.35, ir, 8); for (const e of [-1, 1]) scroll(K, [[13.2, 1.2], [13.2 + e * .28, 1.55], [13.2, 1.9], [13.2 - e * .15, 1.65]], -.17, .035, wh);
  K.box(15.2, 15.55, 0, .14, 3.15, 3.55, hex(0x8c2a28)); K.box(15.15, 15.6, 0, .13, 1.6, 2.3, dk);
  // římsy
  bands(K, 0, 12.3, [[1.82, 1.98, .08]], t); bands(K, 0, 12.3, [[6.18, 6.34, .12]], t); K.box(14.95, L, -.1, .12, 6.18, 6.34, t); bands(K, 0, L, [[6.62, 6.76, .2], [E - .4, E - .2, .22], [E - .2, E, .42]], t);
  for (const u of [.9, 1.9, 3.5, 4.0, 12.1, 12.6, 14.2, 15.2]) { K.box(u - .1, u + .1, 0, .2, 12, 12.7, wh); K.box(u - .14, u + .14, 0, .26, 12.5, 12.62, wh); }
  // okna v patře: oblouk, světlík, nadokenní římsa a parapet s koulemi
  for (const q of big) { const u = q.u, sp = q.y + q.h - q.r;
    fan(K, u, sp, q.w / 2, q.r, -.22, wh); K.prism(arch(u, q.y, q.w + .34, q.h - q.r, q.r + .17, 12), [arch(u, q.y, q.w, q.h - q.r, q.r, 12)], 0, .1, wh);
    for (const e of [-1, 1]) { K.box(u + e * 1.4 - .13, u + e * 1.4 + .13, 0, .11, q.y, 10.6, t); K.box(u + e * 1.4 - .1, u + e * 1.4 + .1, .11, .24, 9.6, 10.6, wh); K.ball(u + e * 1.4, .2, 11.25, .17, wh, 0); K.box(u + e * 1.45 - .16, u + e * 1.45 + .16, 0, .45, 6.76, 7.35, t); K.ball(u + e * 1.45, .28, 7.85, .19, wh, 0); K.box(u + e * .62 - .11, u + e * .62 + .11, .12, .27, 6.76, 7.25, wh); }
    K.box(u - 1.65, u + 1.65, 0, .3, 10.6, 10.76, wh); K.box(u - 1.75, u + 1.75, 0, .38, 10.76, 10.86, t); K.box(u - 1.15, u + 1.15, 0, .07, 11.15, 11.55, wh); K.box(u - 1.25, u + 1.25, 0, .13, 11.55, 11.65, t);
    K.box(u - 1.65, u + 1.65, 0, .36, q.y - .18, q.y, wh); K.box(u - 1.2, u + 1.2, 0, .08, 6.9, 7.3, wh); }
  // arkýř s balkonem
  const P = [[5.2, 0], [5.45, .6], [6.3, 1.05], [9.4, 1.05], [10.25, .6], [10.5, 0]], ring = (s, h, sd = s) => P.map(([u, d]) => [um + (u - um) * s, d * sd, h]);
  for (let i = 0; i < 5; i++) { const l = F(...P[i], ...P[i + 1]), m = l / 2, q = i == 2 ? {u: m, y: 7.9, w: 1.9, h: 2.75, r: .95, t: 0, m: 3} : i == 1 || i == 3 ? {u: m, y: 7.9, w: .62, h: 2.05, t: 0, m: 1} : null;
    face(K, l, 11.05, q ? [q] : [], {c, k: 0, rev: t, h0: 7, dp: -.14}); for (let y = 7.95; y < 10.8; y += .45) if (i == 0 || i == 4) K.box(0, l, 0, .03, y, y + .07, t);
    if (i == 2) { fan(K, m, 9.7, .95, .95, -.02, wh); K.prism(arch(m, 7.9, 2.2, 1.8, 1.1, 12), [arch(m, 7.9, 1.9, 1.8, .95, 12)], 0, .08, wh); for (const e of [-1, 1]) { K.box(m + e * 1.28 - .1, m + e * 1.28 + .1, 0, .1, 7.9, 10.9, wh); K.box(m + e * 1.28 - .1, m + e * 1.28 + .1, .1, .2, 10.2, 10.9, wh); } }
    else if (q) { K.box(m - .4, m + .4, 0, .06, 9.95, 10.1, wh); K.box(m - .42, m + .42, 0, .12, 7.8, 7.9, wh); } }
  F(0, 0, L, 0);
  // parapet balkonu, mísa pod ním a římsa nahoře
  loft(K, ring(1.04, 6.85, 1.18), ring(1.04, 7.72, 1.18), um, -.5, wh, 0); loft(K, ring(1.04, 7.72, 1.18), ring(.97, 7.72, .98), um, 0, wh, 0, 9); loft(K, ring(1.08, 7.72, 1.27), ring(1.08, 7.88, 1.27), um, -.5, t, 0); loft(K, ring(1.08, 7.88, 1.27), ring(1, 7.88, 1), um, 0, t, 0, 9); loft(K, ring(1.08, 7.72, 1.27), ring(1.04, 7.72, 1.18), um, 0, t, 0, -9);
  loft(K, ring(1.1, 6.72, 1.3), ring(1.1, 6.9, 1.3), um, -.5, t, 0); loft(K, ring(1.1, 6.9, 1.3), ring(1.04, 6.9, 1.18), um, 0, t, 0, 9);
  { const R = [[1.1, 6.72, 1.3], [1.0, 6.45, 1.2], [.92, 6.15, 1], [.82, 5.95, .65], [.72, 5.85, .15]]; for (let i = 0; i + 1 < R.length; i++) loft(K, ring(...R[i]), ring(...R[i + 1]), um, -.3, i % 2 ? t : wh, 0, -.02); }
  for (const u of [6.7, 7.05, 7.4, 7.75, 8.1, 8.45, 8.8]) K.box(u, u + .14, .9, 1.16, 6.2, 6.68, t, 0, false);
  for (const u of [6.6, 9.1]) { K.ball(u, 1.3, 8.1, .2, wh, 0); urn(K, u + (u < um ? .5 : -.5), 1.27, 7.05, .4, wh); } K.box(um - .4, um + .4, 1.24, 1.29, 7.1, 7.55, t);
  loft(K, ring(1.01, 11, 1.05), ring(1.07, 11.1, 1.18), um, -.5, t, 0, -.05); loft(K, ring(1.07, 11.1, 1.18), ring(1.07, 11.28, 1.18), um, -.5, wh, 0); loft(K, ring(1.07, 11.28, 1.18), ring(.3, 11.75, .2), um, 0, cr, 0, 9);
  K.prism([[um - 1.15, 11.05], [um + 1.15, 11.05], [um + .95, 11.55], ...arch(um, 11.55, 1.4, 0, .55, 10).slice(2), [um - .95, 11.55]], [], 1.05, 1.24, wh);
  year(K, um - .42, 11.28, 1.24, .17, br); for (const e of [-1, 1]) scroll(K, [[um + e * .95, 11.15], [um + e * .6, 11.22], [um + e * .55, 11.55], [um + e * .72, 11.6], [um + e * .7, 11.45]], 1.27, .07, cr); scroll(K, [[um - .4, 11.75], [um, 11.9], [um + .4, 11.75]], 1.24, .08, cr);
  for (const u of [5.6, 10.1]) { K.box(u - .12, u + .12, .6, .95, 10, 11, wh); }
  for (const u of [6.1, 9.6]) K.box(u - .2, u + .2, 0, .6, 5.6, 6.2, pk);
  // vlaječky
  for (const u of [4.35, 11.35]) { K.limb([u, 0, 4.6], [u, .9, 5.6], .025, .025, ir, 8, 5); K.box(u - .012, u + .012, .45, .9, 4.4, 5.3, wh); }
  // štít: boční křídla s oválnými okénky a střední pole s půlkruhovým oknem
  for (const e of [0, 1]) { const x = u => e ? L - u : u, p = [[0, E], [4.5, E], [4.5, 15.4], [3.9, 14.85], [3.2, 14.55], [2.2, 14.55], [1.4, 14.4], [.85, 13.9], [0, 13.55]].map(([u, h]) => [x(u), h]); K.prism(p, [], -.4, -.02, c, 0, null, true); scroll(K, p.slice(2).map(([u, h]) => [u, h + .03]), .0, .1, t);
    const el = (rx, ry) => Array.from({length: 18}, (_, i) => [x(2.25) + Math.cos(i / 9 * Math.PI) * rx, 13.85 + Math.sin(i / 9 * Math.PI) * ry]); K.prism(el(.72, .46), [el(.55, .31)], -.02, .08, wh); K.prism(el(.55, .31), [], -.02, .0, gl); for (const v of [-.2, .2]) K.box(x(2.25) + v - .025, x(2.25) + v + .025, 0, .03, 13.6, 14.1, wh); K.box(x(2.25) - .52, x(2.25) + .52, 0, .035, 13.83, 13.88, wh); }
  const W = {u: um + .1, y: 13.6, w: 3.15, h: 2.05, r: 1.05}, wq = () => arch(W.u, W.y, W.w, W.h - W.r, W.r, 16);
  K.prism([[4.45, E], [11.55, E], [11.55, 16.35], [12, 16.35], [12, 16.6], [11.2, 16.65], [10.6, 16.85], [10.05, 17.35], [9.3, 17.7], [8, 17.82], [6.7, 17.7], [5.95, 17.35], [5.4, 16.85], [4.8, 16.65], [4, 16.6], [4, 16.35], [4.45, 16.35]], [wq()], -.45, 0, c, 0, t, true);
  K.glass(W.u, W.y - .03, W.w + .06, W.h + .06, -.22, 0, .37, 4); for (let i = -3; i <= 3; i++) K.box(W.u + i * .39 - .02, W.u + i * .39 + .02, -.21, -.18, W.y, W.y + 1.75 - Math.abs(i) * .08, wh); for (const y of [14.2, 14.6]) K.box(W.u - 1.55, W.u + 1.55, -.2, -.17, y, y + .045, wh);
  // růžové pole kolem okna a krémové štuky
  K.prism([[5.55, 13.3], [10.55, 13.3], [10.55, 16.3], [9.7, 17], [8.9, 17.3], [7.2, 17.3], [6.4, 17], [5.55, 16.3]], [arch(W.u, W.y - .12, W.w + .5, W.h - W.r + .12, W.r + .25, 16)], 0, .035, pk);
  K.prism(arch(W.u, W.y, W.w + .5, W.h - W.r, W.r + .25, 16), [wq()], 0, .1, t); K.box(W.u - 2, W.u + 2, 0, .24, 13.42, 13.6, wh);
  for (const e of [-1, 1]) { const u = um + .1; scroll(K, [[u, 16.25], [u + e * .5, 16.1], [u + e * 1.2, 16.35], [u + e * 1.9, 16.05], [u + e * 2.3, 16.2], [u + e * 2.1, 16.4]], .08, .1, cr); scroll(K, [[u, 16.6], [u + e * .45, 16.45], [u + e * .9, 16.75], [u + e * .55, 16.9], [u + e * .4, 16.7]], .08, .09, cr); scroll(K, [[u + e * 1.2, 16.35], [u + e * 1.05, 16.65], [u + e * 1.4, 16.7]], .08, .07, cr); for (let i = 0; i < 7; i++) K.ball(u + e * 2.32, .09, 15.85 - i * .25, .085, cr, 0, 1.3, 6); }
  K.ball(um + .1, .1, 17.1, .24, cr, 0, 1.2); K.ball(um + .1, .1, 16.35, .2, cr, 0);
  for (const u of [4.95, 11.1]) { K.box(u - .45, u + .45, 0, .1, E, 16.05, c); for (const v of [-.22, .22]) K.box(u + v - .09, u + v + .09, .1, .22, 15.85, 16.35, cr); K.box(u - .2, u + .2, .1, .16, 15.2, 15.4, cr); K.box(u - .6, u + .6, 0, .28, 16.35, 16.5, t); urn(K, u, -.15, 16.6, .48, t); }
  scroll(K, [[4.2, 16.63], [4.8, 16.7], [5.4, 16.9], [5.95, 17.4], [6.7, 17.76], [8, 17.9], [9.3, 17.76], [10.05, 17.4], [10.6, 16.9], [11.2, 16.7], [11.8, 16.63]], -.03, .13, t);
  // boky a zadní stěny podle půdorysu; výška podle hloubky (nízký okap vpředu, vzadu plochá část)
  const H = d => d >= -.5 ? E : d <= -5 ? 18 : E + (18 - E) * (-d - .5) / 4.5;
  const Q = [[16.1, -.02], [18.71, -15.95], [20.84, -35.6], [20.05, -35.4], [13.6, -37.4], [11.9, -36.7], [11, -32.9], [7.4, -32.6], [6.9, -30.8], [3.4, -31.1], [1.72, -14.9], [.8, -15.1], [0, -.02]];
  for (let i = 0; i + 1 < Q.length; i++) { const a = Q[i], b = Q[i + 1], l = F(...a, ...b);
    if (a[1] < -5 && b[1] < -5) { face(K, l, 18, l > 4 ? Array.from({length: Math.floor(l / 3.2)}, (_, j) => (j + .5) * l / Math.floor(l / 3.2)).flatMap(u => [1.2, 4.6, 8.2, 11.6, 14.8].map(y => ({u, y, w: 1.1, h: 1.75, t: 0}))) : [], {c: hex(0xb4b6b4), k: 0}); continue; }
    const us = [0, l]; for (const d of [-.5, -5]) { const s = (d - a[1]) / (b[1] - a[1]); if (s > 0 && s < 1) us.push(s * l); } us.sort((x, y) => x - y);
    K.prism([[0, -1.5], [l, -1.5], ...us.reverse().map(u => [u, H(a[1] + (b[1] - a[1]) * u / l)])], [], -.3, 0, hex(0xb4b6b4), 0); }
  // střecha
  F(0, 0, L, 0); slope(K, [[0, -.35, E - .05], [L, -.35, E - .05], [16.92, -5, 18], [.27, -5, 18]], ro, M.SEAM);
  slope(K, [[.27, -5, 18], [16.92, -5, 18], [18.56, -15, 18], [.8, -15, 18]], ro, M.SHEET); slope(K, [[1.72, -15, 18], [18.56, -15, 18], [20.3, -31, 18], [3.4, -31, 18]], ro, M.SHEET);
  slope(K, [[6.9, -31, 18], [20.3, -31, 18], [20.84, -35.6, 18], [13.6, -37.4, 18], [11.9, -36.7, 18], [11, -32.9, 18], [7.4, -32.6, 18]], ro, M.SHEET);
  // moderní nástavba: vlevo prosklený kvádr, vpravo trojúhelníkový štít se špicí
  K.box(.25, 5.3, -6.5, -2.3, 13.3, 18.7, br, M.SHEET);
  K.box(.5, 5, -2.3, -2.26, 13.6, 17.6, gl); for (const u of [.5, 2, 3.5, 4.95]) K.box(u, u + .05, -2.26, -2.22, 13.6, 17.6, ir, 8); for (const y of [15.4, 17.55]) K.box(.5, 5, -2.26, -2.21, y, y + .06, ir, 8);
  K.prism([[11, 13.4], [15.9, 13.4], [15.5, 21.2], [11, 15.6]], [], -5.5, -2.4, br, M.SHEET, null, true);
  K.prism([[12, 15.4], [14.9, 15.4], [14.8, 19.3], [12, 16]], [], -2.4, -2.36, gl); for (const [u, h] of [[12.9, 17], [13.85, 18.15]]) K.box(u, u + .05, -2.36, -2.32, 15.4, h, ir, 8); K.box(12, 14.85, -2.36, -2.31, 15.95, 16, ir, 8);
  K.box(5.3, 11, -9, -5.2, 17.6, 18.5, br, M.SHEET);
}

export default [[S, lannova3]];
