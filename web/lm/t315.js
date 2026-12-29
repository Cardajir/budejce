// Panská ulice, západní řada: žlutozelený dům č. 6 s dřevěným patrem a věžičkou, nárožní č. 8, červený č. 10 s vlnitým štítem, růžové č. 18 a č. 22.
// Průčelí jsou podle fotografií, zadní strany a dvorní křídla jsou odhad.
import {M, hex, mix, arch, rect, face, trim as trimA, bands, slope, text} from '../kit.js';

const at = (A, B) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]); return {A, u: [(B[0] - A[0]) / l, (B[1] - A[1]) / l]}; };
// bod mapy v souřadnicích právě nastaveného průčelí
const loc = (K, p, h) => { const f = K.f, x = p[0] - f.ax, y = p[1] - f.ay; return [x * f.ux + y * f.uy, x * f.nx + y * f.ny, h]; };
const TI = hex(0x96553c), TD = hex(0x6d4238), GR = hex(0x6c6f77), WH = hex(0xc9c6bf), ZN = hex(0x5b5f61), WD = hex(0x45291c), OC = hex(0x9a6a2e);
// kvádr bez ploch, které nejsou vidět: malba na zdi má jen líc, díly u země nemají spodek
const front = (K, u0, u1, d, h0, h1, c, k = 0) => K.quad(K.w(u0, d, h0), K.w(u1, d, h0), K.w(u1, d, h1), K.w(u0, d, h1), K.n(0, 1, 0), c, k);
const bx = (K, u0, u1, d0, d1, h0, h1, c, k = 0, bot = h0 > 1.5) => d1 - d0 < .065 && Math.abs(d0) < .5 && d1 < .15 ? front(K, u0, u1, d1, h0, h1, c, k) : K.box(u0, u1, d0, d1, h0, h1, c, k, bot);
const plain = (K, z, a, b, H, c, top) => { const L = K.frame(...a, ...b, z); K.prism([[0, -1.5], [L, -1.5], [L, H], ...(top ? [[top[0] * L, top[1]]] : []), [0, H]], [], -.3, 0, c, 0); return L; };
const gut = (K, u0, u1, d, h, c = ZN) => bx(K, u0, u1, d - .02, d + .13, h - .13, h, c, M.SHEET);
// ploché ostění okna s bočními hranami, hřebenáče a květ jako úsporné tvary
const trim = (K, q, t, o) => { if (q.r) return trimA(K, q, t, o); const f = o.f, a = q.w / 2, y = q.y + q.h, d = .06; front(K, q.u - a - f, q.u - a, d, q.y, y + f, t); front(K, q.u + a, q.u + a + f, d, q.y, y + f, t); front(K, q.u - a, q.u + a, d, y, y + f, t); for (const e of [-1, 1]) { const u = q.u + e * (a + f); K.quad(K.w(u, 0, q.y), K.w(u, d, q.y), K.w(u, d, y + f), K.w(u, 0, y + f), K.n(e, 0, 0), t, 0); } K.quad(K.w(q.u - a - f, 0, y + f), K.w(q.u + a + f, 0, y + f), K.w(q.u + a + f, d, y + f), K.w(q.u - a - f, d, y + f), K.n(0, 0, 1), t, 0); };
const ridge = (K, p, q, r, _, c, k) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1, X = y / l * r * 1.5, Y = -x / l * r * 1.5; for (const s of [-1, 1]) slope(K, [[p[0] + s * X, p[1] + s * Y, p[2] - .05 - r], [q[0] + s * X, q[1] + s * Y, q[2] - .05 - r], [q[0], q[1], q[2] + r], [p[0], p[1], p[2] + r]], c, k); };
const bud = (K, u, d, h, r, c) => K.lathe(u, d, h, [[0, -r], [r, 0], [0, r]], 5, c, 0);
const pipe = (K, u, H, c = ZN, d = .1) => { K.lathe(u, d, -.3, [[.055, 0], [.055, H + .1]], 6, c, M.SHEET); K.lathe(u, d, H - .25, [[.06, 0], [.14, .15], [.14, .4], [0, .41]], 6, c, M.SHEET); };
const chim = (K, u, d, h0, h1, c, k = 0, a = .3) => { bx(K, u - a, u + a, d - a, d + a, h0, h1, c, k); K.quad(K.w(u - a, d - a, h0), K.w(u + a, d - a, h0), K.w(u + a, d - a, h1), K.w(u - a, d - a, h1), K.n(0, -1, 0), c, k); bx(K, u - a - .06, u + a + .06, d - a - .06, d + a + .06, h1, h1 + .1, mix(c, [0, 0, 0], .15), k); };
// lem podél křivky štítu, body jdou zleva doprava
const inset = (p, w) => p.map((q, i) => { let x = 0, y = 0; for (const [a, b] of [[p[i - 1], q], [q, p[i + 1]]]) if (a && b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); x += (b[1] - a[1]) / l; y -= (b[0] - a[0]) / l; } const l = Math.hypot(x, y) || 1, m = w / Math.max(.6, l / 2 * (p[i - 1] && p[i + 1] ? 1 : 2)); return [q[0] + x / l * m, q[1] + y / l * m]; });
const edge = (K, p, w, d, c) => { const q = inset(p, w), n = K.n(0, 1, 0); for (let i = 0; i + 1 < p.length; i++) K.quad(K.w(p[i][0], d, p[i][1]), K.w(p[i + 1][0], d, p[i + 1][1]), K.w(q[i + 1][0], d, q[i + 1][1]), K.w(q[i][0], d, q[i][1]), n, c, 0); };
const cope = (K, p, c, k, d0 = -.35, d1 = .13, w = .08) => { const q = inset(p, -w); for (let i = 0; i + 1 < p.length; i++) K.prism([p[i], p[i + 1], q[i + 1], q[i]], [], d0, d1, c, k); };
// dřevěný rám okna v ostění
const wood = (K, q, c, d = -.2) => { const a = q.w / 2, y1 = q.y + q.h, f = .08; for (const [u, v] of [[-a, f - a], [-.06, .06], [a - f, a]]) front(K, q.u + u, q.u + v, d + .035, q.y, y1, c, M.WOOD); for (const y of [q.y, y1 - f]) for (const e of [-1, 1]) front(K, q.u + Math.min(e * .06, e * (a - f)), q.u + Math.max(e * .06, e * (a - f)), d + .035, y, y + f, c, M.WOOD); };
// nárožní kvádry malované v omítce
const quoin = (K, u, e, h0, h1, c) => { for (let i = 0, y = h0; y < h1 - .2; i++, y += .33) { const a = i % 2 ? .34 : .52; bx(K, Math.min(u, u + e * a), Math.max(u, u + e * a), 0, .015, y, y + .29, c, 0, false); } };

// ---------- č. 6
const a6 = [-170.2, 283.2], b6 = [-169.3, 293.4], c6 = [-175.2, 293.4], d6 = [-180.2, 285.9], m6 = [-166.6, 301.9], n6 = [-169, 302.7], e6 = [-163.4, 307.4];
const S6 = {...at(a6, b6), box: [4, 13, -6, 3], at: [2, 6, 10], solid: []};
function no6(K, z) {
  const c = hex(0xaab07c), w = hex(0xc6c3b4), so = hex(0x66758a), dk = hex(0x33241c), L = K.frame(...a6, ...b6, z), P = [[0, 6.45], [4, 10.1], [7.35, 7.02], [7.6, 6.85], [L, 6.75]], T = 5;
  const up = [1.35, 3, 6.5, 9.15].map(u => ({u, y: 4.2, w: .85, h: 1.45, t: T})), lo = [{u: 1.25, y: 1.1, w: .75, h: 1.45, t: T}, {u: 2.75, y: .05, w: .95, h: 2.45, r: .47, t: 2, m: 1}, {u: 6.1, y: .75, w: 1.15, h: 1.95, t: 1, m: 1}, {u: 9.15, y: .9, w: .85, h: 1.65, t: T}], hi = [3.05, 4.95].map(u => ({u, y: 6.95, w: .62, h: .95, t: T})), all = [...lo, ...up, ...hi];
  K.prism([[0, -1.5], [L, -1.5], ...[...P].reverse()], all.map(q => q.r ? arch(q.u, q.y, q.w, q.h - q.r, q.r, 10) : rect(q.u, q.y, q.w, q.h)), -.32, 0, c, 0, w); all.forEach((q, i) => K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, -.22, q.t, (i * .377 + .2) % 1, q.m ?? 2));
  bx(K, 0, L, 0, .04, -1.5, .62, so); for (const q of all) { trim(K, q, w, {f: .2, sill: 0}); const y = q.y + q.h; K.prism([[q.u - .08, y - .02], [q.u + .08, y - .02], [q.u + .13, y + .36], [q.u - .13, y + .36]], [], .08, .13, q.y > 3 ? GR : so); if (q.t == 5) bx(K, q.u - q.w / 2, q.u + q.w / 2, -.2, .06, q.y - .05, q.y, ZN, M.SHEET); }
  bx(K, 0, L, 0, .025, 3.35, 3.72, w); bx(K, 0, 7.6, 0, .025, 6.3, 6.55, w); for (const [u, v] of [[0, .22], [7.6, 7.95], [L - .32, L]]) for (const [y0, y1] of [[.62, 3.35], [3.72, v > 8 ? 6.6 : u ? 6.8 : 6.3]]) bx(K, u, v, 0, .025, y0, y1, w);
  edge(K, [[.9, 6.55], [4, 9.35], [7.1, 6.55]], .24, .025, w); { const u = 4.75, a = .62; for (const [x0, x1, y0, y1] of [[u - a, u + a, 4.05, 4.09], [u - a, u + a, 5.86, 5.9], [u - a, u - a + .04, 4.09, 5.86], [u + a - .04, u + a, 4.09, 5.86]]) bx(K, x0, x1, 0, .02, y0, y1, w); }
  cope(K, P, TI, M.TILE, -.3, .16, .09); for (const [u, x, col] of [[1.9, 1.25, hex(0x6b3a22)], [3.85, 1.2, dk], [7.1, 1.15, dk]]) { bx(K, u - .3, u + .3, .0, .12, x, x + 1, col, M.WOOD); bx(K, u - .24, u + .24, .12, .13, x + .07, x + .9, hex(0xaaa89f)); } pipe(K, .08, 6.3, hex(0x4a3a34)); pipe(K, L - .08, 6.6, hex(0x4a3a34));
  // střecha: hlavní hřeben kolmo k ulici, vedle ní nižší pole stoupající od průčelí
  const R = [4, -5.6, 10.1], D = loc(K, d6, 6.6), C = loc(K, c6, 6.6); slope(K, [[0, -.02, 6.48], [4, -.02, 10.13], R, D], TI, M.TILE); slope(K, [[4, -.02, 10.13], [8.1, -.02, 6.35], C, R], TI, M.TILE); slope(K, [D, C, R], TI, M.TILE); slope(K, [[5.7, -.02, 6.9], [L, -.02, 6.76], [L, -3.4, 8.5], [5.4, -3.4, 8.5]], TI, M.TILE); slope(K, [[5.4, -3.4, 8.5], [L, -3.4, 8.5], C], TI, M.TILE); ridge(K, [4, 0, 10.14], [4, -5.6, 10.12], .1, .1, TI, M.TILE);
  // znak pivovaru na výložníku kolmo ke zdi (bez písma)
  { const q = at(a6, b6), u = L - .45, x = a6[0] + q.u[0] * u, y = a6[1] + q.u[1] * u; K.frame(x, y, x + q.u[1], y - q.u[0], z); const ov = (r, s) => Array.from({length: 20}, (_, i) => [.85 + Math.cos(i * .31416) * r, 4.05 + Math.sin(i * .31416) * s]); bx(K, 0, 1.5, -.05, .05, 4.5, 4.66, ZN, M.SHEET); K.prism(ov(.72, .42), [], -.09, .09, hex(0x55575a), 0, null, true); K.prism(ov(.64, .35), [], -.11, .11, hex(0xa01f22), 0, null, true); for (const s of [-1, 1]) bx(K, .45, 1.25, s < 0 ? -.125 : .11, s < 0 ? -.11 : .125, 4.02, 4.1, w); }
  { const l = K.frame(...b6, ...c6, z); K.prism([[0, -1.5], [l, -1.5], [l, 6.6], [3.4, 8.5], [0, 6.75]], [], -.3, 0, WH); } plain(K, z, c6, d6, 6.6, WH);
  // --- zeď s vraty a zapuštěné dřevěné patro
  const pl = hex(0xc2b8b0), l = K.frame(...b6, ...m6, z), G = {u: 3.1, w: 1.7, y: 0, h: 2.3, r: .3};
  K.prism([[0, -1.5], [l + .15, -1.5], [l + .15, 2.55], [0, 2.55]], [arch(G.u, 0, G.w, G.h - G.r, G.r, 10)], -.5, 0, pl); bx(K, G.u - .85, G.u + .85, -.46, -.4, 0, 2.3, dk, M.WOOD); for (const u of [G.u - .42, G.u + .42]) for (const y of [.2, 1.2]) bx(K, u - .33, u + .33, -.4, -.37, y, y + .85, mix(dk, WD, .6), M.WOOD); for (const e of [-1, 1]) { const x = G.u + e * 1.32; bx(K, x - .44, x + .44, .0, .07, .05, 2.25, WD, M.WOOD); for (const y of [.35, 1.85]) bx(K, x - .42, x + .42, .07, .09, y, y + .08, dk, M.SHEET); }
  bx(K, 0, G.u - .85, 0, .03, -1.5, .6, so); bx(K, G.u + .85, l, 0, .03, -1.5, .6, so); slope(K, [[0, .18, 2.45], [l, .18, 2.45], [l, -.75, 2.85], [0, -.75, 2.85]], TI, M.TILE); bx(K, 0, l, .0, .18, 2.38, 2.45, TI, M.TILE);
  const F = -.7, H = 5.45, ws = [2.6, 4.9, 7.1]; bx(K, .02, l, F - .1, F, 2.6, H, dk, M.WOOD); for (let u = .2; u < l; u += .37) ws.every(q => Math.abs(u - q) > .62) && bx(K, u - .03, u + .03, F, F + .03, 2.8, H - .2, WD, M.WOOD, false); for (const u of [.12, 1.7, 3.75, 6, 8.1]) bx(K, u - .09, u + .09, F, F + .07, 2.7, H, WD, M.WOOD); for (const y of [3.3, H - .25]) bx(K, .02, l, F, F + .06, y, y + .14, WD, M.WOOD);
  ws.forEach((u, i) => { bx(K, u - .56, u + .56, F, F + .08, 3.45, 5.05, WD, M.WOOD); K.glass(u, 3.55, .96, 1.4, F + .09, 5, i * .3 + .1, 2); });
  { const n = loc(K, n6, H), q = loc(K, c6, H), r0 = [q[0] * .5, (F + q[1]) / 2, 6.75], r1 = [l, (F + n[1]) / 2, 6.55]; slope(K, [[0, F + .3, H - .05], [l, F + .3, H - .05], r1, r0], TD, M.TILE); slope(K, [n, q, r0, r1], TD, M.TILE); gut(K, 0, l, F + .3, H - .05); } plain(K, z, n6, c6, 5.45, WH);
  // --- věžička se štítem k severu a nárožní přístavek s valbou
  const e = K.frame(...m6, ...e6, z), D0 = -2.35, t0 = -.1, t1 = 3.4, tw = hex(0xc9c4b6), q = {u: 4.35, y: 0, w: .8, h: 2.25, r: .4};
  K.prism([[t0, -1.5], [e, -1.5], [e, 2.95], [t1, 2.95], [t1, 5.3], [t0, 5.3]], [arch(q.u, 0, q.w, q.h - q.r, q.r, 10)], -.5, 0, tw); bx(K, q.u - .4, q.u + .4, -.3, -.24, 0, 2.3, WD, M.WOOD); K.prism(arch(q.u, -.5, q.w + .4, q.h - q.r + .5, q.r + .2, 10), [arch(q.u, -.4, q.w, q.h - q.r + .4, q.r, 10)], 0, .04, so); for (const [a, b] of [[t0, q.u - .6], [q.u + .6, e]]) bx(K, a, b, 0, .035, -1.5, .6, so);
  bx(K, 1.6, 2, 0, .03, 4.05, 4.85, hex(0x8f9a70)); bx(K, 1.72, 1.88, .03, .04, 4.15, 4.75, dk); bx(K, 3.35, 4.05, 0, .03, 2.45, 2.72, hex(0x9c2426));
  const A = K.f, pt = (u, d) => [A.ax + A.ux * u + A.nx * d, A.ay + A.uy * u + A.ny * d];
  for (const [u, s] of [[t1, 1], [t0, 0]]) { const n = K.frame(...(s ? [...pt(u, 0), ...pt(u, D0)] : [...pt(u, D0), ...pt(u, 0)]), z); K.prism([[0, 1], [n, 1], [n, 5.3], [n / 2, 7.15], [0, 5.3]], [], -.3, 0, tw); } plain(K, z, pt(t1, D0), pt(t0, D0), 5.3, tw); plain(K, z, pt(e, D0 + .25), pt(t1 - .1, D0 + .1), 2.95, tw);
  { const n = K.frame(...pt(e, 0), ...pt(e, D0 + .25), z); K.prism([[0, -1.5], [n, -1.5], [n, 2.95], [0, 2.95]], [], -.3, 0, tw); bx(K, 0, n, 0, .035, -1.5, .6, so); }
  K.f = A; for (const [d, s] of [[.2, 1], [D0 - .2, -1]]) slope(K, [[t0 - .1, d, 5.14], [t1 + .12, d, 5.14], [t1 + .12, D0 / 2, 7.25], [t0 - .1, D0 / 2, 7.25]], TI, M.TILE); bx(K, t0 - .1, t1 + .12, D0 / 2 - .09, D0 / 2 + .09, 7.18, 7.31, TI, M.TILE);
  { const y = 2.9, h = 3.85, x = e + .28, B = D0 + .02, r = [t1, D0 / 2, h], s = [e - .95, D0 / 2, h]; slope(K, [[t1 - .3, .28, y], [x, .28, y], s, [t1 - .3, D0 / 2, h]], TI, M.TILE); slope(K, [[t1, B, y], [x, B, y], s, r], TI, M.TILE); slope(K, [[x, .28, y], [x, B, y], s], TI, M.TILE); bx(K, t1, x, B, .28, y - .07, y - .01, TI, M.TILE); for (const d of [.28, B]) ridge(K, [x, d, y + .04], [...s.slice(0, 2), h + .04], .09, .09, TI, M.TILE); ridge(K, [t1, D0 / 2, h + .04], [s[0], s[1], h + .04], .09, .09, TI, M.TILE); }
  // kohout na korouhvi
  bx(K, .28, .32, D0 / 2 - .02, D0 / 2 + .02, 7.2, 7.95, dk, M.SHEET); bx(K, .05, .55, D0 / 2 - .012, D0 / 2 + .012, 7.5, 7.54, dk, M.SHEET); K.prism([[-.3, .5], [-.36, .22], [-.12, .1], [-.04, 0], [.08, 0], [.2, .18], [.24, .42], [.34, .45], [.24, .56], [.12, .52], [.06, .3], [-.1, .3], [-.18, .5]].map(([a, b]) => [.3 + a, 7.86 + b]), [], D0 / 2 - .015, D0 / 2 + .015, dk, M.SHEET, null, true);
}

// ---------- č. 8
const s0 = [-175.8, 268.6], s1 = [-172.1, 267.8], n1 = [-170.2, 283.2], n0 = [-180.2, 285.9], w1 = [-182.6, 282.2], w0 = [-187.3, 271.9];
const S8 = {...at(s1, n1), box: [6, 12, -9, -3], at: [1, 7, 13], solid: []};
function no8(K, z) {
  const c = hex(0xcbc9c5), g = GR, E = 6.95, O = {c, k: 0, rev: c}, L = K.frame(...s1, ...n1, z);
  const up = [2.5, 6.1, 9.2, 11.5, 13.7].map(u => ({u, y: 4.5, w: .95, h: 1.45})), lo = [{u: 3.75, y: .8, w: 1.3, h: 1.9, t: 1, m: 1}, {u: 6.1, y: 1.05, w: .8, h: 1.45}, {u: 9.4, y: .05, w: .95, h: 2.55, r: .47, t: 2, m: 1}, {u: 11.7, y: 1, w: .8, h: 1.4}, {u: 13.9, y: 1, w: .8, h: 1.4}];
  face(K, L, E, [...up, ...lo], O); for (const q of up) trim(K, q, g, {f: .12, sill: 0}); for (const q of [...up, ...lo]) q.r || (bx(K, q.u - q.w / 2, q.u + q.w / 2, -.2, .05, q.y - .05, q.y, WD, M.WOOD), wood(K, q, WD));
  { const q = lo[0]; for (const e of [-1, 1]) bx(K, q.u + e * .72 - .07, q.u + e * .72 + .07, 0, .05, q.y - .1, 2.78, g); for (const [y, h, d, a] of [[2.78, .1, .05, .82], [2.88, .08, .1, .88], [2.96, .08, .16, .94]]) bx(K, q.u - a, q.u + a, 0, d, y, y + h, g); }
  for (const [a, b] of [[0, 8.92], [9.88, L]]) bx(K, a, b, 0, .03, -1.5, .72, g); bx(K, 0, L, 0, .025, 3.3, 3.72, g); bx(K, 0, L + .02, -.1, .3, 6.62, E, g); K.prism([[0, 6.35], [L, 6.35], [L, 6.62], [0, 6.62]], [], -.1, .12, g); quoin(K, 0, 1, .75, 3.25, g); quoin(K, 0, 1, 3.78, 6.3, g); quoin(K, L, -1, .75, 3.25, g); quoin(K, L, -1, 3.78, 6.3, g); gut(K, -.3, L, .36, E + .02); pipe(K, L - .12, 6.8);
  // jižní průčelí s hluboko zapuštěným oknem a prkennými okenicemi u vchodu
  const l = K.frame(...s0, ...s1, z), q = {u: 1.75, y: 4.35, w: 1.5, h: 1.75}, p = {u: 1.75, y: 0, w: 1.05, h: 2.45}, N = [[0, -1.5], [l, -1.5], [l, E], [0, E]]; K.prism(N, [rect(q.u, q.y, q.w, q.h), rect(p.u, p.y, p.w, p.h)], -.6, 0, c, 0, g); bx(K, q.u - .8, q.u + .8, -.66, -.6, q.y - .05, q.y + 1.8, g); { const f = {u: q.u + .1, y: 4.45, w: .95, h: 1.4}; K.glass(f.u, f.y, f.w, f.h, -.55, 5, .3, 2); wood(K, f, WD, -.52); } trim(K, q, g, {f: .15, sill: 0});
  bx(K, p.u - .55, p.u + .55, -.62, -.5, 0, 2.5, c); bx(K, p.u - .1, p.u + .5, -.5, -.45, 0, 2.3, hex(0x33241c), M.WOOD); for (const e of [-1, 1]) { const x = p.u + e * .86; bx(K, x - .3, x + .3, 0, .09, .02, 2.45, hex(0x5b3220), M.WOOD); bx(K, x - .15, x + .15, .09, .11, .55, 2.32, hex(0x8d8f93)); if (e < 0) [...'STUDIO'].forEach((s, i) => text(K, x, 2.1 - i * .23, .16, s, .11, hex(0x7a6038), 0)); }
  bx(K, 0, p.u - 1.16, 0, .03, -1.5, .72, g); bx(K, p.u + 1.16, l, 0, .03, -1.5, .72, g); bx(K, 0, l, 0, .025, 3.3, 3.72, g); bx(K, 0, l + .3, -.1, .3, 6.62, E, g); K.prism([[0, 6.35], [l + .12, 6.35], [l + .12, 6.62], [0, 6.62]], [], -.1, .12, g); for (const [u, e] of [[0, 1], [l, -1]]) { quoin(K, u, e, .75, 3.25, g); quoin(K, u, e, 3.78, 6.3, g); } gut(K, 0, l + .3, .36, E + .02); pipe(K, l - .35, 6.8); K.lathe(l + .12, .12, -.3, [[.2, 0], [.18, .9], [.08, 1.05], [0, 1.06]], 7, hex(0x8a8476), M.STONE);
  plain(K, z, n1, n0, E, c, [.592, 10.85]); plain(K, z, n0, w1, E, c); { const L = K.frame(...w1, ...w0, z), b = [2, 5, 8.2].map(u => ({u, y: 4.4, w: .9, h: 1.3})); face(K, L, E, b, O); } plain(K, z, w0, s0, E, c);
  // valbová střecha, na severu končí štítem u č. 6
  K.frame(...s1, ...n1, z); const q0 = (x, h = E) => loc(K, x, h), R0 = q0([-178.6, 275.2], 10.9), R1 = q0([-176.1, 284.8], 10.9), a = q0([s1[0] + .34, s1[1] - .36]), b = q0([n1[0] + .36, n1[1]]), e = q0([s0[0] - .1, s0[1] - .36]), f = q0([w0[0] - .2, w0[1] - .3]); slope(K, [a, b, R1, R0], TD, M.TILE); slope(K, [f, a, R0], TI, M.TILE); slope(K, [f, e, a], TI, M.TILE); slope(K, [R0, R1, q0(n0), q0(w1), f], TI, M.TILE); for (const [p, q] of [[a, R0], [f, R0], [R0, R1]]) ridge(K, [p[0], p[1], p[2] + .05], [q[0], q[1], q[2] + .05], .11, .11, TI, M.TILE);
  chim(K, 3.9, -2.9, 8.2, 11.3, hex(0xbdb7a6), 0, .38); chim(K, 9.5, -5, 9, 11.8, hex(0xa58c5e), M.BRICK);
}

// ---------- č. 10
const a10 = [-175.3, 259.1], b10 = [-175.5, 267.9], S10 = {...at(a10, b10), box: [3, 9, -13, -5], at: [1, 4.4, 8], solid: []};
function no10(K, z) {
  const L = K.frame(...a10, ...b10, z), c = hex(0xa95540), w = hex(0xc9c6bd), g = GR, d = hex(0x5e211c), m = L / 2, cu = (u0, h0, u1, h1, s, n = 5) => Array.from({length: n + 1}, (_, i) => { const t = i / n * Math.PI / 2; return s ? [u0 + (u1 - u0) * Math.sin(t), h0 + (h1 - h0) * (1 - Math.cos(t))] : [u0 + (u1 - u0) * (1 - Math.cos(t)), h0 + (h1 - h0) * Math.sin(t)]; });
  // vlna štítu: dva duté oblouky a půlkruhový vrchol
  const half = [[0, 7.3], [.3, 7.35], ...cu(.34, 7.42, 2.1, 8.75, 1), [2.28, 8.82], ...cu(2.32, 8.88, 3.05, 9.6, 1, 4), ...cu(3.1, 9.75, m, 10.95, 0, 6)], P = [...half, ...[...half].reverse().slice(1).map(([u, h]) => [L - u, h])];
  const up = [[1.5, 1.3], [3.55, 1.25], [5.5, 1.2], [7.55, 1.15]].map(([u, w]) => ({u, y: 4.4, w, h: 1.6, t: 0})), hi = [3.2, 5.85].map(u => ({u, y: 7.25, w: .85, h: 1, t: 0})), lo = [{u: 3.4, y: 1.05, w: 1.2, h: 1.65, t: 0}, {u: 7.7, y: 1.05, w: 1, h: 1.7, t: 0}, {u: 1.2, y: .1, w: 1.15, h: 2.5, t: 2, m: 1}, {u: 5.6, y: .05, w: .95, h: 2.7, r: .47, t: 2, m: 1}], all = [...up, ...hi, ...lo];
  K.prism([[0, -1.5], [L, -1.5], ...[...P].reverse()], all.map(q => q.r ? arch(q.u, q.y, q.w, q.h - q.r, q.r, 10) : rect(q.u, q.y, q.w, q.h)), -.32, 0, c, 0, g); all.forEach((q, i) => q.t == 2 || K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, -.12, 0, (i * .377 + .13) % 1, 2)); for (const q of all) trim(K, q, g, {f: .19, sill: 0}); for (const q of [...up, ...hi, lo[0], lo[1]]) bx(K, q.u - q.w / 2 - .19, q.u + q.w / 2 + .19, 0, .08, q.y - .19, q.y, g);
  // vlnitý lem a pásy
  edge(K, P, .27, .03, w); for (const [y0, y1, e] of [[3.3, 3.72, 0], [6.42, 6.76, 0], [8.62, 8.82, 2.2], [9.62, 9.77, 3.15]]) bx(K, e, L - e, 0, .028, y0, y1, w); for (const u of [0, L - .27]) for (const [y0, y1] of [[.7, 3.3], [3.72, 6.42], [6.76, 7.1]]) bx(K, u, u + .27, 0, .028, y0, y1, w); cope(K, P, hex(0x3d3835), M.SHEET, -.35, .12, .06);
  for (const [a, b] of [[0, .43], [1.97, 4.93], [6.27, L]]) bx(K, a, b, 0, .035, -1.5, .7, g);
  // dveře do obchodu a klenutý vchod s klenákem
  { const q = lo[2]; bx(K, q.u - .6, q.u + .6, -.3, -.2, 0, 2.62, d, M.WOOD); K.glass(q.u, 1.25, .78, 1.1, -.18, 5, .4, 1); for (const e of [-1, 1]) bx(K, q.u + e * .24 - .19, q.u + e * .24 + .19, -.2, -.17, .3, 1.05, mix(d, [0, 0, 0], .25), M.WOOD); bx(K, q.u - .75, q.u + .75, 0, .32, -.6, .08, hex(0x8f897c), M.STONE); }
  { const q = lo[3]; bx(K, q.u - .5, q.u + .5, -.3, -.24, 0, 2.2, d, M.WOOD); bx(K, q.u - .5, q.u + .5, -.24, -.2, 2.16, 2.26, d, M.WOOD); K.glass(q.u, 2.26, .95, .5, -.24, 5, .7, 2); bx(K, q.u - .012, q.u + .012, -.24, -.23, .1, 2.15, hex(0x25120f), 0); for (const e of [-1, 1]) bx(K, q.u + e * .57 - .13, q.u + e * .57 + .13, 0, .12, 2.17, 2.3, g); K.prism([[q.u - .1, 2.72], [q.u + .1, 2.72], [q.u + .17, 3.12], [q.u - .17, 3.12]], [], .08, .14, g); bx(K, q.u - .7, q.u + .7, 0, .28, -.6, .04, hex(0x8f897c), M.STONE); }
  bx(K, 4.42, 4.86, 0, .03, 2.75, 3.12, g); bx(K, 2.08, 2.14, 0, .1, 2.4, 3.15, hex(0x25262a), M.SHEET); bx(K, 1.95, 2.27, .02, .05, 2.6, 2.64, hex(0x25262a), M.SHEET);
  // květiny na okně
  for (let i = 0; i < 9; i++) bud(K, 2.95 + i * .11, -.02 + (i % 3) * .02, 1.17 + (i % 2) * .09, .075, i < 3 ? hex(0xc7c3b4) : i < 6 ? hex(0x9a5c8c) : hex(0x4f6b33));
  // tělo domu, hřeben kolmo k ulici, nižší dvorní křídlo
  const D = -8.7, W = hex(0xb9b1a0), A = K.f, pt = (u, d) => [A.ax + A.ux * u + A.nx * d, A.ay + A.uy * u + A.ny * d], q = [pt(0, D), pt(L, D)]; plain(K, z, pt(L, -.3), q[1], 7, W); plain(K, z, q[1], q[0], 7, W, [.5, 10.1]); plain(K, z, q[0], pt(0, -.3), 7, W);
  const r = [[-184, 270.2], [-187.3, 271.9], [-193, 259.3], [-184, 258.4]]; plain(K, z, r[0], r[1], 6, W); { const l = K.frame(...r[1], ...r[2], z); face(K, l, 6, [2.5, 6, 9.8].flatMap(u => [{u, y: 1.1, w: .9, h: 1.2}, {u, y: 3.7, w: .9, h: 1.3}]), {c: W, k: 0}); } plain(K, z, r[2], r[3], 6, W);
  K.f = A; for (const [u, e] of [[0, -.05], [L, .05]]) slope(K, [[u + e, -.3, 6.95], [u + e, D - .15, 6.95], [m, D - .15, 10.15], [m, -.3, 10.15]], TI, M.TILE); ridge(K, [m, -.3, 10.2], [m, D - .15, 10.2], .1, .1, TI, M.TILE); { const k = r.map((p, i) => loc(K, p, i % 3 ? 5.95 : 7.4)); slope(K, k, TI, M.TILE); for (const [i, j] of [[0, 1], [3, 2]]) { const p = K.w(...k[i]), s = K.w(...k[j]), b = K.w(k[i][0], k[i][1], 5.95); K.tri(p, s, b, K.n(i ? -1 : 1, 0, 0), W, 0); } const a = k[0], b = k[3]; K.quad(K.w(...a), K.w(...b), K.w(b[0], b[1], -1), K.w(a[0], a[1], -1), K.n(0, 1, 0), W, 0); } chim(K, 5.6, -5, 9, 11, W);
}

// ---------- č. 18
const a18 = [-171.9, 228.7], b18 = [-173.2, 237.9], S18 = {...at(a18, b18), box: [2, 7, -14, -6], at: [1, 5, 8], solid: []};
function no18(K, z) {
  const L = K.frame(...a18, ...b18, z), c = hex(0xbb8a8d), w = hex(0xcbcac7), E = 7.25, gn = hex(0x55705f), us = [1.2, 2.95, 5.55, 7.75];
  const up = us.map(u => ({u, y: 4.45, w: 1.05, h: 1.6, t: 0, m: 2})), lo = [us[0], us[2], us[3]].map(u => ({u, y: .85, w: 1.05, h: 1.65, t: 0, m: 2})), p = {u: 3.15, y: 0, w: 1.15, h: 2.45, t: 2, m: 1}, all = [...up, ...lo, p];
  K.prism([[0, -1.5], [L, -1.5], [L, E], [0, E]], all.map(q => rect(q.u, q.y, q.w, q.h)), -.36, 0, c, 0, w); [...up, ...lo].forEach((q, i) => K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, -.26, 0, (i * .377 + .07) % 1, 2)); for (const q of all) trim(K, q, w, {f: .17, sill: 0});
  for (const q of up) { bx(K, q.u - .82, q.u + .82, 0, .14, q.y - .13, q.y, w); bx(K, q.u - .76, q.u + .76, 0, .08, q.y - .22, q.y - .13, w); } for (const q of lo) { bx(K, q.u - .695, q.u + .695, 0, .08, q.y - .17, q.y, w); bx(K, q.u - .52, q.u + .52, -.25, .02, q.y, q.y + .04, ZN, M.SHEET); }
  { const d = hex(0x2b1e19); bx(K, p.u - .6, p.u + .6, -.34, -.26, 0, 2.5, d, M.WOOD); for (const e of [-1, 1]) for (const [y, h] of [[.2, .55], [.9, .55], [1.6, .65]]) bx(K, p.u + e * .28 - .2, p.u + e * .28 + .2, -.26, -.235, y, y + h, mix(d, [.3, .2, .15], .15), M.WOOD); bx(K, p.u - .57, p.u + .57, -.24, .1, -.5, .05, hex(0x8f897c), M.STONE); }
  bands(K, 0, L, [[3.42, 3.75, .06], [3.75, 3.84, .12], [3.84, 3.9, .17]].map(q => q), w); for (const [y0, y1, d] of [[6.5, 6.62, .06], [6.62, 6.9, .1], [6.9, 7.02, .2], [7.02, 7.2, .32]]) bx(K, 0, L, -.1, d, y0, y1, w); gut(K, 0, L, .42, 7.32, gn); pipe(K, .1, 7.1, gn);
  bx(K, p.u - .32, p.u - .04, 0, .03, 2.85, 3.08, hex(0x9c2426)); bx(K, p.u + .04, p.u + .3, 0, .03, 2.85, 3.08, w); bx(K, 4.25, 4.6, 0, .03, .85, 1.65, hex(0xb9a94a));
  // muškáty na oknech patra
  for (const [u, n] of [[1.05, 3], [2.8, 3], [5.55, 9]]) for (let i = 0; i < n; i++) { const x = u + (i - n / 2) * .1; bud(K, x, .04, 4.52 + (i % 2) * .06, .1, hex(0x4a6630)); bud(K, x + .03, .11, 4.6 + (i % 3) * .06, .06, hex(0xa82a30)); }
  const A = K.f, B = [-193.3, 235.2], C = [-192.1, 225.9], T = -7.4, U = -14, pt = (u, d) => [A.ax + A.ux * u + A.nx * d, A.ay + A.uy * u + A.ny * d], W = hex(0xb7a89a); K.f = A; const x = loc(K, B, 6.3), y = loc(K, C, 6.3);
  for (const s of [0, 1]) { const u = s ? L : 0, D = s ? x[1] : y[1]; s ? K.frame(...pt(u, 0), ...pt(u, D), z) : K.frame(...pt(u, D), ...pt(u, 0), z); const q = [[0, -1.5], [-D, -1.5], [-D, 6.25], [-U, 6.95], [-T, 11], [0, E]]; K.prism(s ? q : q.map(([a, b]) => [-D - a, b]), [], -.3, 0, W); }
  { const l = K.frame(...B, ...C, z); face(K, l, 6.25, [2, 4.6, 7.2].flatMap(u => [{u, y: 1, w: .95, h: 1.3, t: 0}, {u, y: 3.9, w: .95, h: 1.4, t: 0}]), {c: W, k: 0}); }
  K.f = A; slope(K, [[0, .42, 7.22], [L, .42, 7.22], [L, T, 11.03], [0, T, 11.03]], TD, M.SLATE); slope(K, [[0, T, 11.03], [L, T, 11.03], [L, U, 6.98], [0, U, 6.98]], TI, M.TILE); slope(K, [[0, U, 6.98], [L, U, 6.98], [L, x[1] - .2, 6.26], [0, y[1] - .2, 6.26]], TI, M.TILE); bx(K, 0, L, T - .1, T + .1, 10.98, 11.12, TD, M.TILE);
  for (let i = 0; i < 6; i++) bx(K, .7 + i * 1.5, .95 + i * 1.5, -.35, -.2, 7.52, 7.72, TD, M.SHEET); bx(K, 1.7, 2.35, -3.1, -2.4, 8.6, 8.95, ZN, M.SHEET); chim(K, L - .6, -5.6, 9.6, 11.6, hex(0xa58c62), M.BRICK, .36);
}

// ---------- č. 22
const a22 = [-170.4, 210.6], b22 = [-170.7, 219.1], S22 = {...at(a22, b22), box: [2, 7, -14, -7], at: [1, 4, 8], solid: []};
function no22(K, z) {
  const c = hex(0xc4938c), w = hex(0xccb9b4), L = K.frame(...a22, ...b22, z), A = K.f, H = 10.55, st = hex(0x8c7f68), pt = (u, d) => [A.ax + A.ux * u + A.nx * d, A.ay + A.uy * u + A.ny * d];
  // přízemí ustupuje pod tři oblouky na krakorcích
  const G = .16, sp = [[.32, 3.5, 1.02], [3.86, 6.5, .75], [6.86, L - .12, .55]], S = 2.35, cut = sp.flatMap(([a, b, r]) => Array.from({length: 13}, (_, i) => { const t = Math.PI * (1 - i / 12); return [(a + b) / 2 + Math.cos(t) * (b - a) / 2, S + Math.sin(t) * r]; }));
  const up = [1.4, 3.05, 5.55, 7.5].map(u => ({u, y: 4.05, w: 1.05, h: 1.45})), hi = [2.35, 4.3, 6.25].map(u => ({u, y: 7.35, w: .98, h: 1.05})), N = {u: 4.25, y: 5.9, w: .62, h: 1}, lo = [5.65, 7.55].map(u => ({u, y: 1, w: 1.08, h: 1.4}));
  K.prism([[0, S], ...cut, [L, S], [L, H], [0, H]], [...up, ...hi].map(q => rect(q.u, q.y, q.w, q.h)).concat([arch(N.u, N.y, N.w, .78, .22, 8)]), -.34, 0, c, 0, c);
  for (const [i, q] of [...up, ...hi].entries()) { K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, -.24, 5, (i * .377 + .31) % 1, 2); wood(K, q, OC); trim(K, q, w, {f: .15, sill: 0}); bx(K, q.u - q.w / 2 - .15, q.u + q.w / 2 + .15, 0, .08, q.y - .17, q.y - .04, w); bx(K, q.u - q.w / 2 - .06, q.u + q.w / 2 + .06, -.2, .12, q.y - .04, q.y, hex(0x3d3835), M.SHEET); }
  // výklenek s Pannou Marií
  { bx(K, N.u - .34, N.u + .34, -.34, -.3, N.y - .02, N.y + 1.05, hex(0xb9bcc0)); K.prism(arch(N.u, N.y - .08, N.w + .16, .86, .3, 8), [arch(N.u, N.y, N.w, .78, .22, 8)], 0, .05, OC, M.WOOD); K.prism(arch(N.u, N.y + .76, N.w + .26, .02, .34, 8), [arch(N.u, N.y + .7, N.w + .16, .08, .3, 8)], 0, .12, hex(0x3d3835), M.SHEET); const b = hex(0xc6c4bd); K.lathe(N.u, -.15, N.y, [[.13, 0], [.1, .3], [.09, .46], [.045, .54], [.06, .62], [.04, .7], [0, .71]], 8, b, 0); bx(K, N.u - .03, N.u + .03, -.06, -.03, N.y + .1, N.y + .4, hex(0x6d93b4), 0); for (const e of [-1, 1]) K.limb([N.u + e * .09, -.13, N.y + .46], [N.u, -.03, N.y + .4], .03, .025, b, 0, 5); }
  // spodní stěna, krakorce, vrata
  K.frame(...pt(0, -G), ...pt(L, -G), z); const g = {u: 1.98, w: 2.35, h: 2.55, r: .55}; K.prism([[0, -1.5], [L, -1.5], [L, 3.6], [0, 3.6]], [arch(g.u, 0, g.w, g.h - g.r, g.r, 12), ...lo.map(q => rect(q.u, q.y, q.w, q.h))], -.34, 0, c); lo.forEach((q, i) => { K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, -.24, 5, i * .4 + .2, 2); wood(K, q, OC); trim(K, q, w, {f: .15, sill: 0}); bx(K, q.u - q.w / 2 - .15, q.u + q.w / 2 + .15, 0, .08, q.y - .17, q.y - .04, w); bx(K, q.u - q.w / 2 - .06, q.u + q.w / 2 + .06, -.2, .12, q.y - .04, q.y, hex(0x3d3835), M.SHEET); });
  bx(K, g.u - 1.2, g.u + 1.2, -.34, -.28, 0, 2.6, OC, M.WOOD); bx(K, g.u - 1.17, g.u + 1.17, -.28, -.25, 0, .2, hex(0x3a2a1e), M.SHEET); for (const x of [-.42, .42]) bx(K, g.u + x - .04, g.u + x + .04, -.28, -.23, .2, 2.5, mix(OC, [0, 0, 0], .25), M.WOOD); for (const e of [-1, 1]) for (const [y, h] of [[.3, .45], [.9, 1]]) for (let i = 0; i < 4; i++) K.prism([[-.24, 0], [.24, .14], [.24, .19], [-.24, .05]].map(([a, b]) => [g.u + e * (.79 + a), y + i * h / 4 + b]), [], -.28, -.25, mix(OC, [0, 0, 0], .22), M.WOOD); for (const x of [-.17, .17]) for (let i = 0; i < 3; i++) front(K, g.u + x - .13, g.u + x + .13, -.245, 1.05 + i * .42, 1.39 + i * .42, hex(0x23282c), M.SHEET);
  bx(K, 4.05, 4.55, 0, .02, .75, 1.4, hex(0x8f9294), M.SHEET); bx(K, .2, .62, 0, .14, 1.35, 2, hex(0x33363a), M.SHEET);
  K.f = A; for (const u of [.16, 3.68, 6.68]) { bx(K, u - .17, u + .17, -G - .02, .03, S - .14, S + .02, st, M.STONE); bx(K, u - .13, u + .13, -G - .02, -.02, S - .3, S - .14, st, M.STONE); bx(K, u - .09, u + .09, -G - .02, -.08, S - .42, S - .3, st, M.STONE); }
  // atika s taškami nahoře, za ní hřeben kolmo k ulici
  bx(K, 0, L, -.5, .1, H - .2, H, c); slope(K, [[0, .2, H], [L, .2, H], [L, -.55, H + .3], [0, -.55, H + .3]], TI, M.TILE); bx(K, 0, L, .0, .2, H - .05, H - .005, TI, M.TILE); K.quad(K.w(0, -.5, 7), K.w(L, -.5, 7), K.w(L, -.5, H + .3), K.w(0, -.5, H + .3), K.n(0, -1, 0), c, 0);
  const D = -20.9, r = 3.6, W = hex(0xb7a08f); for (const s of [0, 1]) { const u = s ? L : 0, p = pt(u, 0), q = pt(u, D); s ? K.frame(...p, ...q, z) : K.frame(...q, ...p, z); const x = -D, o = [[0, -1.5], [x, -1.5], [x, 7.5], [.5, 7.5], [.5, H], [0, H]]; K.prism(s ? o : o.map(([a, b]) => [x - a, b]), [], -.3, 0, s ? c : c); }
  { const l = K.frame(...pt(L, D), ...pt(0, D), z); K.prism([[0, 7.5], [l, 7.5], [l - r, 10.35]], [], -.3, 0, W); face(K, l, 7.5, [1.5, 4.2, 6.9].flatMap(u => [{u, y: 1, w: .95, h: 1.3}, {u, y: 4.2, w: .95, h: 1.4}]), {c: W, k: 0}); }
  K.f = A; for (const [u, e] of [[0, -.02], [L, .02]]) slope(K, [[u + e, -.45, 7.45], [u + e, D - .25, 7.45], [r, D - .25, 10.42], [r, -.45, 10.42]], TI, M.TILE); ridge(K, [r, -.5, 10.46], [r, D - .25, 10.46], .1, .1, TI, M.TILE); chim(K, 5.2, -11, 8.8, 11.2, W); pipe(K, .06, 7.3, hex(0x3f2f2b));
}
export default [[S6, no6], [S8, no8], [S10, no10], [S18, no18], [S22, no22]];
