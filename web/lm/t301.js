// Kostel Božského srdce Páně u Pražské a Lipenské ulice a boží muka na zahradě církevní školky, podle fotografií
import {M, hex, arch, rect, face, slope, frustum, site} from '../kit.js';

// jižní průčelí s okny do ulice, u běží od západu k východu; na východě půlkruhový závěr
const CH = {A: [653.2, 174.3], u: [.9498, .3128], box: [8, 15, -9, -4], at: [3, 11, 20], solid: []};
const pk = hex(0xc98b8a), lo = hex(0xc9716c), cr = hex(0xc6bc98), cd = hex(0xb3a985), gr = hex(0x827c74), dk = hex(0x3a3733), ir = hex(0x25272a), tw = hex(0x343b36), td = hex(0x272c29), cu = hex(0x9c4a31), cs = hex(0x7d3825), pipe = hex(0x7e3a2a), gold = hex(0xc79a3c), tl = hex(0x8b5341);
const cs2 = hex(0xa59b78), L = 22, D = 12.6, m = -D / 2, EV = 14.3, RG = 21.4, sl = (RG - EV) / (D / 2 + .7), top = d => RG - Math.abs(d - m) * sl;
const R = 5.83, U = L + 4.6 - R, AW = Math.asin(5.7 / R);   // oblouk závěru
const ell = (u, y, a, b, n = 12) => Array.from({length: n + 1}, (_, i) => { const t = i / n * Math.PI; return [u + Math.cos(t) * a, y + Math.sin(t) * b]; });
const band = (K, u, y, a, b, a1, b1, d0, d1, c, k = 0, n = 10) => K.prism([...ell(u, y, a, b, n), ...ell(u, y, a1, b1, n).reverse()], [], d0, d1, c, k);
const B = (K, u, w, d, h0, h1, c, k = 0, bot = false) => K.box(u - w / 2, u + w / 2, -.12, d, h0, h1, c, k, bot);
// úsporné štukové drobnosti: knoflík a ploché žebro v rovině zdi od [u, h] k [u, h]
const knob = (K, u, d, h, r, c, k = 0, n = 6) => K.lathe(u, d, h, [[0, -r], [r * .85, -r * .5], [r * .85, r * .5], [0, r]], n, c, k);
const bar = (K, [a, b], [e, f], r0, r1, d0, d1, c) => { const l = Math.hypot(e - a, f - b), x = -(f - b) / l, y = (e - a) / l; K.prism([[a + x * r0, b + y * r0], [a - x * r0, b - y * r0], [e - x * r1, f - y * r1], [e + x * r1, f + y * r1]], [], d0, d1, c); };
// korintská hlavice z listů a závitnic
function capital(K, a, b, d, h0, h1) {
  const w = b - a, H = h1 - h0, n = Math.max(2, Math.round(w / .36)), s = w / n; B(K, (a + b) / 2, w, d + .02, h0, h1 - .1, cs2); B(K, (a + b) / 2, w + .1, d + .07, h0 - .05, h0 + .04, cr, 0, true); B(K, (a + b) / 2, w + .2, d + .2, h1 - .12, h1, cr, 0, true);
  const leaf = (u, y, h, t) => { const p = [[u - s * .34, y], [u + s * .34, y], [u + s * .46, y + h * .6], [u, y + h], [u - s * .46, y + h * .6]]; for (let i = 0; i < 5; i++) { const [a, b] = p[i], [e, f] = p[(i + 1) % 5], v = [a - u, -t, b - y - h * .6], w = [e - u, -t, f - y - h * .6], q = [v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0]], l = Math.hypot(...q) * Math.sign(q[1]); K.tri(K.w(a, d + .02, b), K.w(e, d + .02, f), K.w(u, d + .02 + t, y + h * .6), K.n(...q.map(x => x / l)), cr); } };
  for (let i = 0; i < n; i++) leaf(a + s * (i + .5), h0 + .05, H * .44, .15); for (let i = 1; i < n; i++) leaf(a + s * i, h0 + .1, H * .66, .08);
  for (const e of [-1, 1]) { const u = (a + b) / 2 + e * (w / 2 - .04); knob(K, u, d + .06, h1 - .25, .15, cr); bar(K, [u - e * w * .3, h0 + H * .55], [u - e * .06, h1 - .17], .05, .06, d, d + .14, cr); }
}
// pilastr na soklu: c0, c1 hlavice, e0 vršek vlysu
function pil(K, a, b, d, c0, c1, e0) {
  const w = b - a, u = (a + b) / 2; B(K, u, w + .24, d + .14, -1.5, .5, gr, M.STONE); B(K, u, w + .12, d + .06, .5, 2.1, cr); B(K, u, w + .36, d + .22, 2.12, 2.38, cd, 0, true);
  B(K, u, w + .24, d + .13, 2.38, 2.56, cr); B(K, u, w + .12, d + .07, 2.56, 2.76, cr); B(K, u, w, d, 2.76, c0, cr); capital(K, a, b, d, c0, c1);
  B(K, u, w + .04, d + .03, c1, c1 + .3, cr); B(K, u, w + .16, d + .1, c1 + .3, c1 + .42, cr, 0, true); B(K, u, w, d, c1 + .42, e0, cr); B(K, u, w + .14, d + .16, e0, e0 + .16, cr, 0, true);
}
// podokenní římsa se závěsky a kapkami
function sill(K, u, w, y) {
  B(K, u, w, .32, y - .2, y - .03, cr, 0, true); B(K, u, w + .06, .35, y - .03, y + .01, dk, M.SHEET); B(K, u, w - .2, .2, y - .34, y - .2, cr); B(K, u, w - .4, .09, y - .56, y - .34, cr);
  for (const e of [-1, 1]) { B(K, u + e * (w / 2 - .32), .28, .12, y - .92, y - .34, cr); }
  for (let i = -1; i <= 1; i++) K.box(u + i * .16 - .04, u + i * .16 + .04, 0, .04, y - 1.15 + Math.abs(i) * .25, y - .56, cd, 0, false);
}
// rám okna: sloupky, patky oblouku a štuková kartuše pod záklenkem
const IM = 9.2, WW = 1.35;
function frame(K, u, y0) {
  const a = WW / 2;
  for (const e of [-1, 1]) { const v = u + e * (a + .17); K.box(v - .17, v + .17, 0, .07, y0, IM - .2, cr, 0, false); K.lathe(v, .07, y0 + .2, [[.1, 0], [.09, IM - y0 - .45]], 6, cr, 0); K.box(v - .19, v + .19, 0, .2, y0, y0 + .2, cr); K.box(v - .2, v + .2, 0, .2, IM - .25, IM - .13, cr, 0, false); K.box(v - .26, v + .26, 0, .26, IM - .13, IM, cr);
    K.box(u + e * 1.24 - .11, u + e * 1.24 + .11, 0, .2, 10.1, 10.62, cr); bar(K, [u + e * 1.24, 10.1], [u + e * 1.18, 9.45], .1, .04, 0, .12, cr); K.box(u + e * 1.4 - .24, u + e * 1.4 + .24, 0, .36, 10.6, 10.76, cr); K.box(u + e * 1.42 - .27, u + e * 1.42 + .27, 0, .4, 10.76, 10.8, dk, M.SHEET);
    for (const [p, q, y1, y2, r] of [[.75, .95, 9.55, 10.1, .08], [.6, .75, 9.95, 10.55, .08], [.35, .55, 10.35, 10.85, .07], [.3, .12, 10.5, 11, .07]]) bar(K, [u + e * p, y1], [u + e * q, y2], r, .05, .05, .15, cr); }
  K.prism([[u + 1.12, IM], [u + 1.12, 10.7], ...ell(u, 10.7, 1.12, .8, 10), [u - 1.12, IM], [u - a, IM], ...ell(u, IM, a, .66, 10).reverse(), [u + a, IM]], [], 0, .05, cr); band(K, u, IM, a + .16, .82, a, .66, .05, .11, cr, 0, 10);
  K.prism(ell(u, 10.35, .24, .36, 5).concat(ell(u, 10.35, -.24, -.36, 5).slice(1, -1)), [], .05, .17, cd); knob(K, u, .1, 10.02, .15, cr); knob(K, u, .12, 10.72, .1, cr);
  band(K, u, 10.72, 1.3, 1.02, 1.12, .84, 0, .22, cr); band(K, u, 10.72, 1.44, 1.14, 1.3, 1.02, 0, .36, cr); band(K, u, 10.74, 1.5, 1.18, 1.44, 1.13, 0, .42, dk, M.SHEET);
}
// svod dešťové vody
const drain = (K, u, d, h) => { K.limb([u, d, .4], [u, d, h], .06, .06, pipe, M.SHEET, 6); K.limb([u, d, -.3], [u, d, .5], .08, .08, dk, M.SHEET, 6); };

function church(K, z) {
  const F = site(K, CH, z), WU = [4, 8.35, 12.65, 16.95], y0 = i => i ? 4.55 : 5.8, dl = 3.2, dr = 4.8, dt = 3.75;
  // jižní stěna: dole tmavší pole soklu, nahoře růžová s okny
  F(0, 0, L, 0);
  K.prism([[0, -1.5], [dl, -1.5], [dl, 2.2], [0, 2.2]], [], -.9, 0, lo); K.prism([[dr, -1.5], [L, -1.5], [L, 2.2], [dr, 2.2]], [], -.9, 0, lo);
  K.prism([[0, 2.2], [dl, 2.2], [dl, dt], [dr, dt], [dr, 2.2], [L, 2.2], [L, EV], [0, EV]], WU.map((u, i) => arch(u, y0(i), WW, IM - y0(i), .66, 10)), -.5, 0, pk, 0, cr);
  for (const [i, u] of WU.entries()) { const y = y0(i); K.glass(u, y - .03, WW + .06, IM - y + .75, -.4, 3, .2 + i * .17, 0); frame(K, u, y); if (i) sill(K, u, 2.5, y); for (let h = y + .62; h < IM + .5; h += .62) K.box(u - WW / 2, u + WW / 2, -.4, -.35, h - .02, h + .02, ir, M.SHEET, false); for (const e of [-.22, .22]) K.box(u + e - .012, u + e + .012, -.4, -.37, y, IM + .55, ir, M.SHEET, false); }
  // vchod: dveře v hlubokém ostění, sloupky, kladí a prohnutý štítek
  { const u = 4, dd = hex(0x4e2b22), rd = hex(0xb5463c); K.box(dl, dr, -1, -.72, 0, dt, dd, M.WOOD); K.box(u - .02, u + .02, -.72, -.69, .1, dt, ir, M.WOOD); for (const e of [-1, 1]) for (const [a, b] of [[.35, 1.2], [1.4, 3.3]]) K.prism(rect(u + e * .39, a, .56, b - a), [rect(u + e * .39, a + .07, .42, b - a - .14)], -.72, -.68, dd, M.WOOD);
    K.quad(K.w(dl + .01, -.72, 1.1), K.w(dl + .01, 0, 1.1), K.w(dl + .01, 0, dt), K.w(dl + .01, -.72, dt), K.n(1, 0, 0), rd); K.quad(K.w(dr - .01, -.72, 1.1), K.w(dr - .01, 0, 1.1), K.w(dr - .01, 0, dt), K.w(dr - .01, -.72, dt), K.n(-1, 0, 0), rd); K.box(dl, dr, -.72, .05, -.6, .1, gr, M.STONE); K.box(dl - .1, dr + .1, 0, .38, -.6, -.03, gr, M.STONE);
    for (const e of [-1, 1]) { const v = u + e * 1.04; B(K, v, .52, .3, -1.5, .5, gr, M.STONE); B(K, v, .46, .22, .5, 3.45, cr); B(K, v, .28, .27, .8, 3.2, cd); B(K, v, .54, .3, 3.45, 3.6, cr); B(K, v, .62, .34, 3.6, 3.75, cr); B(K, v, .46, .24, 3.75, 4.6, cr); }
    B(K, u, 2.5, .2, 3.75, 3.92, cr); B(K, u, 2.4, .12, 3.92, 4.6, cr); K.prism([[u - .6, 4.05], [u + .6, 4.05], [u + .6, 4.35], [u + .35, 4.35], [u + .35, 4.47], [u - .35, 4.47], [u - .35, 4.35], [u - .6, 4.35]], [], .12, .17, cd); B(K, u, 2.8, .36, 4.6, 4.75, cr); B(K, u, 3.05, .46, 4.75, 4.88, cr);
    const c = t => [t * 1.6, 4.88 + (Math.abs(t) > .62 ? .3 * (1 - (Math.abs(t) - .62) / .38) ** 1.6 : .3 + .72 * Math.cos(Math.abs(t) / .62 * Math.PI / 2) ** .7)], p = Array.from({length: 17}, (_, i) => c(1 - i / 8)).map(([a, b]) => [u + a, b]);
    K.prism([[u - 1.6, 4.87], [u + 1.6, 4.87], ...p.slice(1, -1)], [], 0, .14, pk); K.prism([...p.map(q => [q[0], q[1] + .02]), ...p.map(q => [u + (q[0] - u) * .88, Math.max(4.88, q[1] - .2)]).reverse()], [], 0, .44, cr); K.prism([...p.map(q => [q[0], q[1] + .1]), ...p.map(q => [q[0], q[1] + .02]).reverse()], [], 0, .5, dk, M.SHEET); knob(K, u, .16, 5.25, .17, cr); for (const e of [-1, 1]) bar(K, [u + e * .12, 5.2], [u + e * .6, 5.08], .08, .04, .14, .22, cr); }
  // sokl, průběžná římsa a kladí
  for (const [a, b] of [[0, dl - .3], [dr + .3, L]]) { K.box(a, b, 0, .12, -1.5, .5, gr, M.STONE, false); K.box(a, b, 0, .1, 2.08, 2.2, cr); K.box(a, b, 0, .2, 2.2, 2.36, cd); K.box(a, b, 0, .23, 2.36, 2.39, dk, M.SHEET); }
  K.box(0, L, 0, .08, 12, 12.24, cr); K.box(0, L, 0, .15, 12.24, 12.38, cr); K.box(0, L, 0, .1, 13.2, 13.4, cr);
  for (const [h, h1, d] of [[13.4, 13.56, .22], [13.56, 13.8, .32], [13.8, 14, .48], [14, 14.22, .6]]) K.box(0, L + d, -.3, d, h, h1, cr); K.box(0, L + .5, .6, .76, 14.14, 14.32, dk, M.SHEET);
  for (const [a, b] of [[5.65, 6.75], [9.95, 11.05], [14.25, 15.35]]) pil(K, a, b, .13, 11.05, 12, 13.2);
  for (const [a, b, d] of [[1.35, 2.25, .1], [0, 1.4, .24], [18.5, 19.7, .12], [19.7, 22.02, .26]]) pil(K, a, b, d, 11.05, 12, 13.2);
  for (const [a, b] of [[6.95, 9.75], [11.25, 14.05], [15.55, 18.3]]) K.prism(rect((a + b) / 2, .75, b - a - .3, 1.1), [rect((a + b) / 2, .8, b - a - .4, 1)], 0, .03, lo);
  K.box(20.3, 20.75, .26, .29, 3.05, 3.35, hex(0xa8322c), M.SHEET);
  // východní štít se štukovými pásy, zbylé stěny
  F(L, 0, L, -D); const g = d => top(-d) - .06; K.prism([[0, -1.5], [D, -1.5], [D, g(D)], [D / 2, g(D / 2)], [0, g(0)]], [], -.3, 0, pk);
  const mir = q => q.map(([a, b]) => [D - a, b]), low = [[.75, 13.5], [2.1, 13.5], [4.3, 15.7], [4.2, 15.9], [2.45, 15.75], [.75, 13.9]], mid = [[2.95, 16.25], [4.2, 16.4], [4.75, 16.7], [4.5, 17], [4.4, 18], [2.95, 16.5]];
  K.prism([[0, 12.9], [D, 12.9], [D, g(D)], [D / 2, g(D / 2)], [0, g(0)]], [low, mir(low), mid, mir(mid), [[4.95, 17.3], [5.15, 17.25], [5.4, 17.05], [7.2, 17.05], [7.45, 17.25], [7.65, 17.3], [7.65, 18.7], [6.3, 20], [4.95, 18.7]]], 0, .09, cr);
  for (const e of [0, 1]) for (const [a, b, d, c, k] of [[.1, -.04, .5, dk, M.SHEET], [-.04, -.3, .4, cr, 0], [-.3, -.52, .28, cr, 0], [-.52, -.78, .17, cd, 0]]) { const q = [[0, g(0) + b], [D / 2, g(D / 2) + b], [D / 2, g(D / 2) + a], [0, g(0) + a]]; K.prism(e ? mir(q) : q, [], 0, d, c, k); }
  for (const [h, h1, d] of [[-1.5, .5, .2], [.5, 13.2, .1], [13.2, 13.56, .2]]) K.box(-.02, .62, 0, d, h, h1, d == .2 && h < 0 ? gr : cr, d == .2 && h < 0 ? M.STONE : 0); capital(K, .02, .6, .1, 11.05, 12); for (const [h, h1, d] of [[13.56, 13.8, .32], [13.8, 14, .48], [14, 14.22, .6]]) K.box(-d, .75, 0, d, h, h1, cr);
  F(L, -D, 0, -D); K.prism([[0, -1.5], [L, -1.5], [L, 14.9], [0, 14.9]], [], -.3, 0, cr); F(0, -D, 0, 0); K.prism([[0, -1.5], [D, -1.5], [D, g(0)], [D / 2, g(D / 2)], [0, g(D)]], [], -.3, 0, cr);
  // sedlová střecha, hřebenáče, okna ve střeše, kříž na štítu
  F(0, 0, L, 0); const X = L + .5; slope(K, [[0, .7, EV], [X, .7, EV], [X, m, RG], [0, m, RG]], tl, M.TILE); slope(K, [[X, -D - .7, EV], [0, -D - .7, EV], [0, m, RG], [X, m, RG]], tl, M.TILE); K.quad(K.w(0, 0, EV - .02), K.w(X, 0, EV - .02), K.w(X, .7, EV - .02), K.w(0, .7, EV - .02), K.n(0, 0, -1), cd); K.limb([0, m, RG], [X, m, RG], .13, .13, tl, M.TILE, 7);
  for (const [u, d] of [[8.6, -.9], [18.6, -.9]]) { const h = q => top(q) + .09; slope(K, [[u - .4, d, h(d)], [u + .4, d, h(d)], [u + .4, d - .75, h(d - .75)], [u - .4, d - .75, h(d - .75)]], ir, M.SHEET); }
  for (let u = 1; u < L; u += 2.2) K.box(u - .03, u + .03, -.12, -.02, top(-.07), top(-.07) + .22, ir, M.SHEET, false);
  K.box(L - .3, L + .3, m - .3, m + .3, 21.1, 21.75, cd, M.STONE); K.box(L - .38, L + .38, m - .38, m + .38, 21.75, 21.85, cr, M.STONE); cross(K, m, L, 21.85, 1.55); K.limb([17.6, m, RG], [17.6, m, RG + 2.6], .015, .012, ir, M.SHEET, 4);
  apse(K, F); tower(K, F);
}
// litinový kříž s trojlisty, rovina kříže leží napříč střechou
function cross(K, d, u, h, H) {
  const y = h + H * .68, c = ir; K.box(u - .03, u + .03, d - .035, d + .035, h, h + H, c, M.SHEET); K.box(u - .03, u + .03, d - H * .3, d + H * .3, y - .035, y + .035, c, M.SHEET); for (const [a, b] of [[0, H * .32], [H * .3, 0], [-H * .3, 0]]) for (const [p, q] of [[.09, 0], [-.09, 0], [0, .09]]) knob(K, u, d + a + (a ? q * Math.sign(a) : p), y + b + (a ? p : q), .06, c, M.SHEET, 5);
  for (const e of [-1, 1]) for (const f of [-1, 1]) K.limb([u, d, y], [u, d + e * H * .15, y + f * H * .15], .02, .012, c, M.SHEET, 3); for (const e of [-1, 1]) K.limb([u, d + e * .2, h], [u, d + e * .03, h + H * .35], .02, .02, c, M.SHEET, 3);
}
// půlkruhový závěr: obloukové pásy z rovných dílků (shader omítky potřebuje v ploše stálou normálu), čtyři pole se slepými okny mezi pilastry
function apse(K, F) {
  const P = (r, a, h) => K.w(U + r * Math.cos(a), m + r * Math.sin(a), h), ring = (q, c, k = 0, n = 22) => { for (let j = 1; j < q.length; j++) { const [r0, h0] = q[j - 1], [r1, h1] = q[j], l = Math.hypot(r1 - r0, h1 - h0), nr = (h1 - h0) / l, nh = (r0 - r1) / l; for (let i = 0; i < n; i++) { const a = -AW + i / n * 2 * AW, b = -AW + (i + 1) / n * 2 * AW, e = (a + b) / 2, na = K.n(Math.cos(e) * nr, Math.sin(e) * nr, nh); K.quad(P(r0, a, h0), P(r0, b, h0), P(r1, b, h1), P(r1, a, h1), na, c, k); } } };
  const at = a => { const c = Math.cos(a), s = Math.sin(a), u = U + R * c, d = m + R * s; F(u - s * 2, d + c * 2, u + s * 2, d - c * 2); };
  F(0, 0, L, 0); ring([[R + .14, -1.5], [R + .14, .5], [R, .52]], gr, M.STONE); ring([[R, .5], [R, 2.1]], lo); ring([[R, 2.08], [R + .1, 2.08], [R + .1, 2.2], [R + .2, 2.2], [R + .2, 2.36], [R, 2.4]], cr); ring([[R, 2.38], [R, 10.8]], pk);
  ring([[R, 9.6], [R + .08, 9.6], [R + .08, 9.84], [R + .15, 9.84], [R + .15, 9.96], [R, 9.98]], cr); ring([[R, 10.5], [R + .1, 10.5], [R + .1, 10.7], [R + .2, 10.72], [R + .24, 10.95], [R + .4, 11], [R + .42, 11.2], [R + .55, 11.25], [R + .55, 11.45]], cr); ring([[R + .55, 11.38], [R + .7, 11.38], [R + .72, 11.56], [R + .5, 11.6]], cs, M.SHEET);
  // plechový kužel se stojatými drážkami
  const V = [L + .02, m, 16.8], N = 22, bs = i => { const a = -AW - .02 + i / N * (2 * AW + .04), r = R + .68; return [U + r * Math.cos(a), m + r * Math.sin(a), 11.55]; }, fix = p => [Math.max(L + .02, p[0]), p[1], p[2]];
  for (let i = 0; i < N; i++) slope(K, [fix(bs(i)), fix(bs(i + 1)), V], cu, M.SHEET); for (let i = 1; i < N; i += 1) { const p = bs(i), q = p.map((v, j) => v + (V[j] - v) * .97); const a = -AW - .02 + i / N * (2 * AW + .04), x = -Math.sin(a) * .05, y = Math.cos(a) * .05, t = [p[0], p[1], p[2] + .07]; if (p[0] > L) for (const e of [-1, 1]) slope(K, [[p[0] + e * x, p[1] + e * y, p[2]], t, q], cs, M.SHEET); }
  K.lathe(L + .1, m, 16.5, [[.42, 0], [.3, .28], [0, .42]], 8, cs, M.SHEET);
  for (const i of [1, .5, 0, -.5, -1]) { at(AW * i - Math.sign(i) * (Math.abs(i) == 1 ? .07 : 0)); const w = Math.abs(i) == 1 ? .4 : .52; pil(K, 2 - w, 2 + w, .13, 8.75, 9.6, 10.5); }
  for (const i of [.76, .25, -.25, -.76]) { at(AW * i); const u = 2, Y = 4.4, I = 7.05, a = .55;
    // slepé okno: rám, patky, mušle, trojúhelníkový štítek
    sill(K, u, 2.1, Y); K.box(u - a, u + a, -.1, .015, Y, I, pk, 0, false); for (const e of [-1, 1]) { const v = u + e * (a + .15); K.box(v - .15, v + .15, -.1, .12, Y, I - .2, cr, 0, false); K.box(v - .19, v + .19, -.1, .19, Y, Y + .2, cr); K.box(v - .2, v + .2, -.1, .18, I - .2, I - .1, cr); K.box(v - .25, v + .25, -.1, .24, I - .1, I, cr); bar(K, [u + e * .93, I + .05], [u + e * .9, I + .8], .05, .09, 0, .13, cr); knob(K, u + e * .92, .08, I + .95, .11, cr); }
    K.prism([[u + .84, I], [u + .84, 8.5], [u - .84, 8.5], [u - .84, I], [u - a, I], ...ell(u, I, a, .6, 10).reverse(), [u + a, I]], [], -.1, .06, cr); band(K, u, I, a + .16, .76, a, .6, .06, .13, cr, 0, 10);
    for (let j = -2; j <= 2; j++) bar(K, [u + j * .02, I + .66], [u + j * .13, I + 1.16 - Math.abs(j) * .1], .03, .07, .06, .17 - Math.abs(j) * .02, cr); for (const e of [-1, 1]) bar(K, [u + e * .1, I + .74], [u + e * .42, I + .72], .06, .02, .06, .13, cr);
    B(K, u, 1.95, .2, 8.42, 8.52, cr); B(K, u, 2.25, .34, 8.52, 8.66, cr); K.prism([[u - 1, 8.66], [u + 1, 8.66], [u, 9.2]], [], -.1, .06, pk); for (const e of [-1, 1]) { const q = (o, p) => [[u + e * 1.12, 8.66 + o], [u, 9.3 + o], [u, 9.3 + p], [u + e * 1.12, 8.66 + p]]; K.prism(q(-.0, .0 - .17).map(s => [s[0], Math.max(8.66, s[1])]), [], -.1, .3, cr); K.prism(q(.05, 0), [], -.1, .37, dk, M.SHEET); }
    K.prism(rect(u, .72, 3, 1.12), [rect(u, .77, 2.9, 1.02)], -.2, .03, lo); }
  F(0, 0, L, 0); drain(K, L + .28, -.36, 11.3); drain(K, L + .28, -D + .36, 11.3);
}
// sanktusník: hranolová zvonice s žaluziemi, cibule, zlatá makovice
function tower(K, F) {
  const u0 = 4.2, s = 1.5, q = 1.42, O = [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]], S = M.SHEET, sq = (r, h, h1, c = tw) => K.box(u0 - r, u0 + r, m - r, m + r, h, h1, c, S);
  F(0, 0, L, 0); sq(s, 17.5, 22.95); sq(s + .12, 22.95, 23.08); sq(s + .26, 23.08, 23.24); sq(s + .36, 23.24, 23.36, td); sq(1.05, 23.3, 26.2, td); sq(s + .06, 26.05, 26.25); sq(s + .2, 26.25, 26.5); sq(s + .34, 26.5, 26.7); sq(s + .46, 26.7, 26.86, td); frustum(K, [u0 - 1.96, u0 + 1.96, m - 1.96, m + 1.96], 26.86, .75, 27.45, tw, S);
  for (const [a, b, c, d] of O) { const l = F(u0 + a * q, m + b * q, u0 + c * q, m + d * q), w = l / 2, y = 23.36; K.prism([[0, y], [l, y], [l, 26.1], [0, 26.1]], [arch(w, y + .22, 1.05, 1.35, .52, 10)], -.3, 0, tw, S, td);
    for (let i = 0; i < 9; i++) { const h = y + .27 + i * .2, e = h > y + 1.57 ? Math.sqrt(Math.max(.02, 1 - ((h - y - 1.57) / .52) ** 2)) * .52 : .52; slope(K, [[w - e, -.08, h], [w + e, -.08, h], [w + e, -.26, h + .17], [w - e, -.26, h + .17]], hex(0x7c807a), S); }
    for (const v of [.18, l - .18]) { K.box(v - .2, v + .2, -.05, .08, y, 26.1, tw, S); K.box(v - .23, v + .23, -.05, .12, 24.5, 24.6, td, S); } band(K, w, y + 1.57, .72, .72, .56, .56, 0, .07, td, S, 10); for (const e of [-1, 1]) K.box(w + e * .64 - .08, w + e * .64 + .08, 0, .07, y, y + 1.57, td, S, false); K.box(w - .13, w + .13, 0, .12, y + 2.05, 26.1, tw, S); 
    F(u0 + a * s, m + b * s, u0 + c * s, m + d * s); K.prism(rect(s, 20.6, 2.5, 2.2), [rect(s, 20.7, 2.3, 2)], 0, .03, td, S); }
  F(0, 0, L, 0); K.lathe(u0, m, 27.3, [[1.36, 0], [1.36, .25], [1.24, .32], [1.24, .5], [1.42, .56], [1.76, .82], [1.97, 1.16], [1.98, 1.36], [1.84, 1.66], [1.5, 1.95], [1.02, 2.2], [.8, 2.26], [.82, 2.34], [.6, 2.6], [.42, 3], [.34, 3.45], [.36, 3.52], [.52, 3.56], [.63, 3.82], [.62, 4.02], [.46, 4.3], [.32, 4.46], [.36, 4.54], [.37, 4.72], [.24, 4.95], [.13, 5.15], [.09, 5.75]], 8, tw, S, Math.PI / 8, true);
  K.ball(u0, m, 33.25, .25, gold, M.GOLD, 1, 7); K.box(u0 - .025, u0 + .025, m - .025, m + .025, 33.4, 35.3, gold, M.GOLD); K.box(u0 - .02, u0 + .02, m - .42, m + .42, 34.66, 34.72, gold, M.GOLD); for (const e of [-1, 1]) { knob(K, u0, m + e * .42, 34.69, .06, gold, M.GOLD, 5); for (const f of [-1, 1]) K.limb([u0, m, 34.69], [u0, m + e * .22, 34.69 + f * .22], .015, .008, gold, M.GOLD, 3); }
}
// ---------- boží muka: okosený dřík, kaplička s obrazy, prejzová stříška a zlatý kříž; natočení je odhad
const BM = {A: [653.75, 192.35], u: [-.86, .51], box: [0, .01, 0, .01], at: [0], solid: [[-.4, .4, -.4, .4]]};
function shrine(K, z) {
  const F = site(K, BM, z), w = hex(0xcabdb0), wd = hex(0xb9ab9e), sn = hex(0x8f7a55), t = hex(0xb9705a), o = [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]];
  // osmiboký hranol s úzkými okosenými rohy
  const cut = (r, c, h, h1, col, k) => { const p = [[-r + c, r], [r - c, r], [r, r - c], [r, -r + c], [r - c, -r], [-r + c, -r], [-r, -r + c], [-r, r - c]]; F(0, 0, 1, 0); for (let i = 0; i < 8; i++) { const [a, b] = p[i], [e, f] = p[(i + 1) % 8], l = Math.hypot(e - a, f - b); K.quad(K.w(a, b, h), K.w(e, f, h), K.w(e, f, h1), K.w(a, b, h1), K.n((b - f) / l, (e - a) / l, 0), col, k); if (i > 1 && i < 7) K.tri(K.w(...p[0], h1), K.w(a, b, h1), K.w(e, f, h1), K.n(0, 0, 1), col, k); } K.tri(K.w(...p[0], h1), K.w(...p[1], h1), K.w(...p[2], h1), K.n(0, 0, 1), col, k); };
  const sq = (r, h, h1, c = w) => K.box(-r, r, -r, r, h, h1, c);
  cut(.36, .09, -.5, .36, sn, M.STONE); cut(.27, .07, .36, 1.5, w); F(0, 0, 1, 0); sq(.27, 1.46, 1.52); sq(.3, 1.52, 1.56); sq(.33, 1.56, 1.62); sq(.31, 1.62, 1.68); sq(.38, 1.68, 1.8); sq(.2, 1.8, 2.5, wd);
  for (const [i, [a, b, c, d]] of o.entries()) { const r = .285, l = F(a * r, b * r, c * r, d * r), q = arch(r, 1.9, .27, .4, .09, 8), f = -.035, P = (p, x, y, col) => K.prism(p.map(([e, g]) => [r + e, 1.9 + g]), [], x, y, col); K.prism([[0, 1.8], [l, 1.8], [l, 2.46], [0, 2.46]], [q], -.05, 0, w);
    const el = (u, y, m, n) => Array.from({length: 10}, (_, j) => [u + Math.cos(j / 5 * Math.PI) * m, y + Math.sin(j / 5 * Math.PI) * n]), sk = hex(0xc9a083), G = hex(0xc9a24a), bl = hex(0x9fb4bd), rd = hex(0x8e4334), wh = hex(0xc4beb2), hr = hex(0x5b3c2a);
    P(q.map(([e, g]) => [e - r, g - 1.9]), f - .01, f, i % 2 ? hex(0x5c7f80) : bl);
    if (i % 2) { P([[-.1, .005], [.1, .005], [.11, .2], [.05, .29], [-.05, .29], [-.11, .2]], f, f + .004, rd); P([[-.05, .005], [.04, .005], [.05, .25], [-.05, .25]], f, f + .007, wh); P(el(0, .36, .062, .066), f, f + .005, G); P(el(0, .345, .04, .055), f, f + .008, hr); P(el(0, .35, .025, .034), f, f + .011, sk); P(el(.01, .2, .015, .018), f, f + .011, hex(0xa5302a)); }
    else { for (let j = -3; j <= 3; j++) P([[j * .012, .2], [j * .044 + .008, .01], [j * .044 - .008, .01]], f, f + .003, G); P([[-.09, .25], [.09, .25], [.07, .36], [-.07, .36]], f, f + .005, rd); P([[-.05, .27], [.05, .27], [.03, .36], [-.03, .36]], f, f + .007, wh); P(el(0, .41, .052, .05), f, f + .005, G); P(el(0, .4, .024, .034), f, f + .009, sk); P(el(0, .28, .036, .036), f, f + .009, G); P(el(0, .275, .019, .025), f, f + .012, sk); P([[-.028, .05], [.028, .05], [.035, .25], [-.035, .25]], f, f + .01, sk); P([[-.11, .23], [-.03, .225], [.03, .225], [.11, .23], [.11, .245], [-.11, .245]], f, f + .01, sk); P([[-.04, .1], [.04, .1], [.034, .16], [-.034, .16]], f, f + .013, wh); } }
  F(0, 0, 1, 0); sq(.31, 2.46, 2.51); sq(.34, 2.51, 2.57); sq(.37, 2.57, 2.66); 
  // stříška z bobrovek, na nárožích prejzy
  const e = .47, h0 = 2.62, h1 = 3; for (const [a, b, c, d] of o) { slope(K, [[a * e, b * e, h0], [c * e, d * e, h0], [0, 0, h1]], t, M.STONE); const nx = (a + c) / 2, ny = (b + d) / 2, tx = (c - a) / 2, ty = (d - b) / 2;
    for (let r = 0; r < 3; r++) { const v = .06 + r * .29, k = e * (1 - v), n = 3 - r; for (let j = 0; j < n; j++) { const s = (j - (n - 1) / 2) * .2, p = (x, y) => { const q = v + y, R0 = e * (1 - q); return [nx * R0 + tx * (s + x), ny * R0 + ty * (s + x), h0 + (h1 - h0) * q + .022]; }; slope(K, [p(-.09, .0), p(-.05, -.06), p(.05, -.06), p(.09, 0), p(.085, .2), p(-.085, .2)], j % 2 ? t : hex(0xc27c66), 0); } }
    K.limb([a * e, b * e, h0 + .02], [a * .22, b * .22, h0 + .23], .062, .055, t, 0, 6); K.limb([a * .25, b * .25, h0 + .21], [0, 0, h1 + .01], .06, .05, t, 0, 6); }
  K.quad(K.w(-e, -e, h0), K.w(e, -e, h0), K.w(e, e, h0), K.w(-e, e, h0), K.n(0, 0, -1), wd); K.box(-.018, .018, -.015, .015, 3, 3.34, gold, M.GOLD); K.box(-.1, .1, -.017, .017, 3.2, 3.24, gold, M.GOLD); for (const [u, h] of [[-.1, 3.22], [.1, 3.22], [0, 3.34]]) K.box(u - .022, u + .022, -.018, .018, h - .024, h + .024, gold, M.GOLD);
}
export default [[CH, church], [BM, shrine]];
