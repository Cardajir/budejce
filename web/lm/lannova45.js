// krémový dům s válcovým arkýřem nad vraty, Lannova 45, podle fotografie; průčelí na jih, u od západu k východu
import {Kit, M, hex, mix, arch, rect, face, bands, slope, xy, site} from '../kit.js';

const S = {A: [804.3, -5.2], u: [.9424, .3357], box: [3, 9.5, -12, -5], at: [1, 6.2, 11.5], solid: []};
function lannova45(K, z) {
  const F = site(K, S, z), L = 12.52, D = 16.85, E = 14.55, m = 6.26, A = [2.9, 9.6];
  const c = hex(0xcbc2a8), t = hex(0xcfc7ae), sh = hex(0xbcae8c), tan = hex(0xc2a77e), lt = hex(0xbdb49b), st = hex(0x8f897c), rd = hex(0x581f1a), ir = hex(0x2b2524), wd = hex(0x3b2119), ti = hex(0xaa4c36), O = {c, k: 0, rev: t};
  const up = (a, e) => a.flatMap(u => [-e, e].map(s => u + s));
  // červené rámy se sloupkem a poutcem v otvoru
  const sash = (q, d) => { const {u, y, w, h, r = 0} = q, o = (e) => r ? arch(u, y + e, w - 2 * e, h - r - e, r - e, 10) : rect(u, y + e, w - 2 * e, h - 2 * e); K.prism(o(.005), [o(.085)], d - .03, d + .03, rd, M.WOOD); const tr = r ? y + h - r : y + h * .7; K.box(u - w / 2 + .05, u + w / 2 - .05, d - .02, d + .035, tr - .035, tr + .035, rd, M.WOOD, false); if (w > .6) K.box(u - .03, u + .03, d - .02, d + .045, y + .05, tr, rd, M.WOOD, false); };
  const arched = (u, y, w, h) => ({u, y, w, h, r: w / 2, m: 1});
  const ring = (u, y, w, h, f, d, col = t) => K.prism(arch(u, y, w + 2 * f, h - w / 2, w / 2 + f, 10), [arch(u, y + .001, w, h - w / 2 - .001, w / 2, 10)], 0, d, col);

  F(0, 0, L, 0);
  const cel = up(A, .95).map(u => ({u, y: 1, w: .85, h: .9, t: 3, m: 1})), low = up(A, .95).map(u => arched(u, 3, 1, 2)), mid = up(A, .65).map(u => arched(u, 7, .95, 2.3)), top = [...up(A, .56), ...up([m], .5)].map(u => ({u, y: u > 4 && u < 8 ? 10.4 : 10.9, w: .84, h: u > 4 && u < 8 ? 2.5 : 2, m: 1})), door = {u: m, y: .02, w: 1.35, h: 3.85, r: .675, t: 3, m: 1};
  face(K, L, E, [...cel, ...low, ...mid, ...top, door], O);
  for (const q of [...low, ...mid, ...top]) sash(q, -.18);
  // bosované přízemí: kvádry kolem otvorů
  const holes = [...cel.map(q => [q.u, .72, .88, 2.1]), ...low.map(q => [q.u, .66, 2.75, 5.2]), [m, .86, -1, 4.15]];
  for (let i = 0; i < 12; i++) { const y0 = .62 + i * .41, y1 = y0 + .36; if (y1 > 2.36 && y0 < 2.62) continue; const cut = holes.filter(q => q[3] > y0 && q[2] < y1).map(q => [q[0] - q[1], q[0] + q[1]]).sort((a, b) => a[0] - b[0]); let a = .04;
    for (const [p, q] of [...cut, [L - .04, L]]) { if (p - a > .12) { const n = Math.max(1, Math.round((p - a) / .7)), w = (p - a) / n; for (let j = 0; j < n; j++) K.box(a + j * w + .03, a + (j + 1) * w - .03, 0, .07, y0, y1, y0 > 2.5 ? tan : lt, 0); } a = Math.max(a, q); } }
  // kamenný sokl, mříže sklepních oken, medailonky
  for (const [a, b] of [[0, m - .82], [m + .82, L]]) { K.box(a, b, 0, .09, -1.5, .55, st, M.STONE); for (let u = a + .7; u < b - .2; u += .9) K.box(u - .012, u + .012, .09, .095, -.2, .55, mix(st, [0, 0, 0], .4), 0, false); }
  for (const q of cel) { K.prism(rect(q.u, .9, 1.07, 1.1), [rect(q.u, 1, .85, .9)], 0, .08, t); for (let i = -3; i <= 3; i++) K.box(q.u + i * .12 - .012, q.u + i * .12 + .012, -.06, -.03, 1, 1.9, ir, 8, false); for (const h of [1.2, 1.5, 1.72]) K.box(q.u - .42, q.u + .42, -.03, -.01, h, h + .025, ir, 8, false);
    K.prism(Array.from({length: 10}, (_, i) => [q.u + Math.cos(i / 5 * Math.PI) * .15, 2.19 + Math.sin(i / 5 * Math.PI) * .17]), [Array.from({length: 10}, (_, i) => [q.u + Math.cos(i / 5 * Math.PI) * .08, 2.19 + Math.sin(i / 5 * Math.PI) * .1])], 0, .08, t); }
  // oblá okna přízemí se šambránou a klenákem
  for (const q of low) { ring(q.u, q.y, q.w, q.h, .13, .1); K.prism([[q.u - .1, 5.08], [q.u + .1, 5.08], [q.u + .19, 5.52], [q.u - .19, 5.52]], [], 0, .17, t); K.ball(q.u, .17, 5.33, .09, sh, 0); }
  for (const [a, b] of [[0, m - .82], [m + .82, L]]) { K.box(a, b, 0, .15, 2.43, 2.55, t); K.box(a, b, 0, .17, 2.55, 2.59, rd, M.SHEET); }
  K.box(0, L, -.2, .12, 5.55, 5.68, t); K.box(0, L, -.2, .24, 5.68, 5.86, t); K.box(0, L, -.2, .26, 5.86, 5.9, rd, M.SHEET);
  // vrata: dřevěná dvě křídla s kazetami, nadsvětlík, ostění a schod
  ring(m, .02, 1.35, 3.85, .16, .13); K.box(m - .66, m + .66, -.24, -.17, 0, 3, wd, M.WOOD); K.box(m - .015, m + .015, -.17, -.15, 0, 3, ir, 0); K.box(m - .68, m + .68, -.24, -.13, 3, 3.14, wd, M.WOOD);
  for (const e of [-1, 1]) for (const [a, b] of [[.2, .85], [1.05, 2.05], [2.25, 2.82]]) K.prism(rect(m + e * .34, a, .46, b - a), [rect(m + e * .34, a + .08, .3, b - a - .16)], -.18, -.13, mix(wd, [1, 1, 1], .06), M.WOOD);
  K.box(m - .9, m + .9, 0, .4, -.6, .08, st, M.STONE);
  K.box(4.9, 5.35, .045, .12, .85, 1.55, hex(0x7c1d18), M.SHEET);
  // lizény na nárožích
  for (const u of [.42, L - .42]) { K.box(u - .28, u + .28, 0, .07, 5.9, 13.9, t); K.box(u - .34, u + .34, 0, .1, 13.5, 13.62, t); }
  // prostřední patro: společné ostění dvojice, parapet a římsa s maskaronem
  for (const u of A) { K.box(u - 1.38, u + 1.38, 0, .2, 6.8, 6.98, t); K.box(u - 1.35, u + 1.35, 0, .21, 6.98, 7.01, rd, M.SHEET); K.box(u - 1.25, u + 1.25, 0, .05, 6.15, 6.7, t);
    for (const e of [-1, 1]) { K.box(u + e * 1.3 - .07, u + e * 1.3 + .07, 0, .09, 6.3, 9.75, t); K.ball(u + e * 1.3, .08, 6.45, .11, t, 0, 1.4); } K.box(u - .09, u + .09, 0, .07, 7, 8.83, t);
    for (const s of [-.65, .65]) ring(u + s, 7, .95, 2.3, .1, .09);
    K.prism([[u - 1.38, 9.75], [u - .62, 9.75], [u - .5, 9.9], [u + .5, 9.9], [u + .62, 9.75], [u + 1.38, 9.75], [u + 1.42, 10.32], [u + .7, 10.3], [u + .42, 10.52], [u - .42, 10.52], [u - .7, 10.3], [u - 1.42, 10.32]], [], 0, .07, c);
    for (const [a, b, h0, h1] of [[-1.48, -.68, 10.27, 10.4], [.68, 1.48, 10.27, 10.4], [-.5, .5, 10.5, 10.63]]) K.box(u + a, u + b, 0, .24, h0, h1, t); for (const e of [-1, 1]) K.limb([u + e * .72, .1, 10.33], [u + e * .42, .1, 10.56], .08, .08, t, 0, 5);
    K.ball(u, .1, 10.12, .2, sh, 0, 1.25); for (const e of [-1, 1]) { K.limb([u + e * .2, .08, 10.05], [u + e * .65, .08, 10.14], .08, .06, sh, 0, 5); K.limb([u + e * .65, .08, 10.14], [u + e * 1.1, .08, 9.94], .06, .09, sh, 0, 5); K.ball(u + e * 1.14, .08, 9.95, .13, sh, 0); } }
  // horní patro: šambrány dvojic a nadokenní římsy
  for (const u of [...A, m]) { const mc = u == m, w = mc ? 1.02 : 1.09, y = mc ? 10.4 : 10.9;
    for (const e of [-1, 1]) K.box(u + e * w - .07, u + e * w + .07, 0, .09, y, 13.02, t); K.box(u - .09, u + .09, 0, .07, y, 12.9, t); K.box(u - w - .07, u + w + .07, 0, .09, 12.9, 13.05, t); K.box(u - w - .12, u + w + .12, 0, .12, 13.32, 13.42, t); K.box(u - w - .2, u + w + .2, 0, .22, 13.42, 13.56, t);
    if (!mc) { K.box(u - 1.28, u + 1.28, 0, .2, 10.74, 10.9, t); K.box(u - 1.1, u + 1.1, 0, .09, 10.5, 10.74, t); } }
  bands(K, 0, L, [[13.82, 13.9, .08], [14.15, 14.3, .14], [14.3, E, .34]], t);

  // válcový arkýř
  const P = [[m - 1.7, 0], [m - 1.5, .54], [m - .9, .96], [m + .9, .96], [m + 1.5, .54], [m + 1.7, 0]];
  const curve = (s, sd = s) => P.map(([u, d]) => [m + (u - m) * s, d * sd]);
  const loft = (a, ha, b, hb, col) => { F(0, 0, L, 0); for (let i = 0; i < a.length - 1; i++) { const p = K.w(...a[i], ha), q = K.w(...a[i + 1], ha), r = K.w(...b[i + 1], hb), s = K.w(...b[i], hb), e = a[i + 1][0] - a[i][0] + b[i + 1][0] - b[i][0], f = a[i + 1][1] - a[i][1] + b[i + 1][1] - b[i][1], l = Math.hypot(e, f) || 1, sl = ((b[i][1] + b[i + 1][1]) - (a[i][1] + a[i + 1][1])) / 2, n = K.n(-f / l, e / l, -sl / (hb - ha || 1) * .6); K.quad(p, q, r, s, n, col); } };
  const lid = (p, h, col, down = false) => { F(0, 0, L, 0); for (let i = 1; i < p.length - 1; i++) K.tri(K.w(...p[0], h), K.w(...p[i], h), K.w(...p[i + 1], h), K.n(0, 0, down ? -1 : 1), col, 0); };
  const slab = (s, sd, h0, h1, col) => { const p = curve(s, sd); loft(p, h0, p, h1, col); lid(p, h1, col); lid(p, h0, mix(col, [0, 0, 0], .2), true); };
  for (let i = 0; i < 5; i++) { const l = F(...P[i], ...P[i + 1]), u = l / 2, q = i == 2 ? [arched(u, 6.1, 1.34, 3.45)] : i % 2 ? [arched(u, 6.1, .46, 2.15)] : [];
    face(K, l + .005, 10, q, {c, k: 0, rev: t, h0: 5.9, dp: -.14}); for (const a of q) { sash(a, -.02); ring(a.u, a.y, a.w, a.h, .09, .06); }
    if (i % 2) { const o = r => Array.from({length: 12}, (_, j) => [u + Math.cos(j / 6 * Math.PI) * r, 9.02 + Math.sin(j / 6 * Math.PI) * r]); K.prism(o(.27), [o(.18)], 0, .07, t); K.prism(o(.18), [], 0, .02, hex(0x2a3038), M.WET); K.box(0, l, 0, .05, 8.45, 8.56, t); } }
  slab(1.02, 1.03, 9.78, 9.92, t); slab(1.07, 1.1, 9.92, 10.12, c); slab(1.14, 1.22, 10.12, 10.38, t);
  // podnož balkonu a zdobená konzola nad vraty
  slab(1.12, 1.25, 5.88, 6.08, t); slab(1.04, 1.1, 5.6, 5.88, c);
  loft(curve(.82, .7), 5.05, curve(1.02, 1.05), 5.6, t); loft(curve(.56, .34), 4.4, curve(.82, .7), 5.05, c); loft(curve(.45, .05), 3.95, curve(.56, .34), 4.4, c);
  F(0, 0, L, 0); K.ball(m, 1.05, 5.55, .2, sh, 0, 1.3); K.ball(m, 1.12, 5.73, .13, t, 0);
  for (const e of [-1, 1]) { const u = m + e * 1.1; K.prism([[u - .1, 3.3], [u + .1, 3.3], [u + .28, 4.6], [u + .42, 5.6], [u - .42, 5.6], [u - .28, 4.6]], [], 0, .14, t); K.ball(u, .14, 3.32, .14, sh, 0); K.ball(u, .5, 5.12, .2, sh, 0, 1.2); K.limb([u, .15, 4.4], [u, .48, 5], .07, .12, c, 0, 6);
    for (let i = 0; i < 4; i++) K.ball(u + e * (i % 2) * .05, .17, 4.55 - i * .27, .09 - i * .008, sh, 0); for (const s of [-1, 1]) K.limb([u, .25, 5.05], [u + s * .42, .2, 5.4], .08, .03, sh, 0, 5); }
  // kovaná zábradlí s vyboulenými pruty
  const rail = (s, sd, y, H, b) => { F(0, 0, L, 0); const p = curve(s, sd), pts = []; for (let i = 0; i < 5; i++) { const [a, c0] = p[i], [e, f] = p[i + 1], l = Math.hypot(e - a, f - c0), n = Math.round(l / .13) || 1; for (let j = 0; j < n; j++) pts.push([a + (e - a) * j / n, c0 + (f - c0) * j / n, (c0 - f) / l, (e - a) / l]); } pts.push([...p[5], 1, 0]);
    const strip = (a, b2) => { const n = K.n(0, 1, 0), v = [a[0], a[1], b2[1], b2[0]].map(q => K.w(...q)); K.quad(...v, n, ir, 8); K.quad(...v, K.n(0, -1, 0), ir, 8); };
    pts.forEach(([u, d, nu, nd], j) => { let prev; for (const [h, o] of [[0, 0], [.22, b], [.48, b * .55], [.75, -.02], [1, .05]]) { const q = [[u - .014 * nd + o * nu, d + .014 * nu + o * nd, y + h * H], [u + .014 * nd + o * nu, d - .014 * nu + o * nd, y + h * H]]; if (prev) strip(prev, q); prev = q; }
      if (j) { const [a, c1, x, w] = pts[j - 1]; for (const [h, o, th] of [[1, .05, .06], [.02, 0, .04], [.22, b, .025]]) strip([[a + x * o, c1 + w * o, y + h * H], [a + x * o, c1 + w * o, y + h * H + th]], [[u + nu * o, d + nd * o, y + h * H], [u + nu * o, d + nd * o, y + h * H + th]]); } }); };
  rail(1.09, 1.18, 6.08, .92, .16); rail(1.1, 1.17, 10.38, .9, .11);

  // okapové svody, střecha, štíty, zadní stěny
  F(0, 0, L, 0); K.box(L - .14, L - .04, .08, .18, 0, E - .1, hex(0x4a3a34), 8);
  const R = 18.5, rm = -D / 2, f = d => E + (R - E) * (d > rm ? (.45 - d) / (.45 - rm) : (d + D + .3) / (rm + D + .3));
  slope(K, [[0, .45, E], [L, .45, E], [L, rm, R], [0, rm, R]], ti, M.TILE); slope(K, [[0, -D - .3, E], [L, -D - .3, E], [L, rm, R], [0, rm, R]], ti, M.TILE); K.box(0, L, rm - .12, rm + .12, R - .06, R + .08, mix(ti, [0, 0, 0], .15), M.TILE);
  for (const u of [5.2, 7.6, 9.2, 10.9]) { const a = -2.2, b = -3.2; slope(K, [[u - .42, a, f(a) + .06], [u + .42, a, f(a) + .06], [u + .42, b, f(b) + .06], [u - .42, b, f(b) + .06]], hex(0x3a4148), M.SHEET); }
  K.box(10.1, 11.5, -6, -5.3, 16, 19.2, hex(0xb7a889), M.BRICK); K.box(10.02, 11.58, -6.08, -5.22, 19.2, 19.35, st, M.STONE);
  for (const u of [3.2, 7.1, 7.5]) K.lathe(u, -5.5, f(-5.5) - .1, [[.07, 0], [.07, .7], [.13, .75], [0, .9]], 6, hex(0x9a9d9e), M.SHEET);
  F(L, 0, L, -D); face(K, D, E, [], O); K.prism([[.3, E], [D - .3, E], [D / 2, R - .15]], [], -.3, 0, c);
  F(0, -D, 0, 0); face(K, D, E, [], O); K.prism([[.3, E], [D - .3, E], [D / 2, R - .15]], [], -.3, 0, c);
  F(L, -D, 0, -D); const bk = [2.2, 6.26, 10.3].flatMap(u => [1.4, 4.2, 7.6, 11.2].map(y => ({u, y, w: 1.1, h: 1.7}))); face(K, L, E, bk, O); bands(K, 0, L, [[E - .25, E, .2]], t);
}

export default [[S, lannova45]];
