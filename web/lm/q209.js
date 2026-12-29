// Pražská třída: budova hasičů a bytový dům do U za ní; půdorysy z mapy, tvar střech a výšky z výškopisu, průčelí jsou odhad
import {M, hex, mix, rect, face, slope, site, hip, text} from '../kit.js';

const RED = hex(0x8c2f28), PIPE = hex(0x5b4a40), WHITE = hex(0xc6c4bc), STEP = hex(0x8f8d88), DARK = hex(0x3a3c3e);
// zeď s pravidelnými osami oken v řadách ys [parapet, výška]; skip vynechá okno
function wall(K, l, H, ys, {c, w = 1.2, step = 3.2, h0 = -1.5, skip, extra = [], sill = 1, pl}) {
  const n = l < 2.2 ? 0 : Math.max(1, Math.round(l / step)), q = []; for (let i = 0; i < n; i++) for (const [y, h] of ys) { const u = (i + .5) * l / n; if (!skip?.(u, y)) q.push({u, y, w: Math.min(w, l / n - .5), h, t: 0, m: 2}); }
  face(K, l, H, [...q, ...extra], {c, k: 0, rev: mix(c, [1, 1, 1], .12), h0, dp: -.2}); if (sill) for (const a of q) K.box(a.u - a.w / 2 - .06, a.u + a.w / 2 + .06, 0, .09, a.y - .06, a.y, WHITE, M.SHEET);
  if (pl) { let a = 0; for (const e of [...extra].sort((a, b) => a.u - b.u)) { K.box(a, e.u - e.w / 2 - .05, 0, .05, h0, .7, pl); a = e.u + e.w / 2 + .05; } K.box(a, l, 0, .05, h0, .7, pl); }
}
const pipe = (K, u, H) => K.box(u - .06, u + .06, .03, .15, .2, H, PIPE, M.SHEET, false);
const chimney = (K, u, d, h0, h1, c) => { K.box(u - .35, u + .35, d - .5, d + .5, h0, h1, c, M.BRICK); K.box(u - .43, u + .43, d - .58, d + .58, h1, h1 + .12, STEP); };

// ---------- hasiči: dva příčné trakty na koncích, mezi nimi delší trakt a do dvora krátké křídlo; u běží od severu k jihu podél Pražské
const HA = {A: [-33.3, 1521.9], u: [-.4585, -.8887], box: [25, 40, -14, -4], at: [3, 32, 62], solid: []};
function fire(K, z) {
  const F = site(K, HA, z), L = 64.95, H = 11.7, c = hex(0xbdb193), pl = hex(0x827c72), ti = hex(0x6d443a), ys = [[1.2, 1.7], [4.85, 1.7], [8.5, 1.6]], O = {c, pl, step: 3.3}, eav = l => { K.box(-.05, l + .05, 0, .2, H - .35, H, WHITE); };
  const P = [[0, 0], [15.9, 0], [15.9, -1.9], [49, -1.9], [49, 0], [L, 0], [L, -14.35], [49, -14.35], [49, -12.45], [38.2, -12.45], [38.2, -19.3], [26.8, -19.3], [26.8, -12.45], [15.9, -12.45], [15.9, -14.35], [0, -14.35], [0, 0]];
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b] = P[i], [e, f] = P[i + 1], l = Math.hypot(e - a, f - b); F(a, b, e, f);
    const door = i == 2 ? [{u: l / 2, y: 0, w: 1.8, h: 2.7, t: 2, m: 2}] : i == 10 ? [{u: l / 2, y: 0, w: 1.5, h: 2.4, t: 2, m: 1}] : [];
    wall(K, l, H, ys, {...O, extra: door, skip: (u, y) => door.length && y < 3 && Math.abs(u - l / 2) < 1.8}); eav(l); if (l > 10) { pipe(K, .3, H); pipe(K, l - .3, H); }
    if (i == 2) { const m = l / 2; for (const s of [-1, 1]) K.box(m + s * 1.2 - .22, m + s * 1.2 + .22, 0, .16, -.4, 3, WHITE); K.box(m - 1.7, m + 1.7, 0, 1.1, 3, 3.18, DARK, M.SHEET); K.box(m - 1.4, m + 1.4, 0, .9, -.8, 0, STEP, M.STONE); K.box(m - 2.1, m + 2.1, 0, .08, 3.5, 4.5, RED, M.SHEET); text(K, m, 3.7, .5, 'HASICI', .08, WHITE, 0); for (const s of [-1, 1]) K.prism([[m + .69, 4.24], [m + .69 + s * .15, 4.36], [m + .69 + s * .15, 4.42], [m + .69, 4.31]], [], .08, .13, WHITE); }
  }
  // střechy: valby nad konci, sedlo mezi nimi zajíždí do valeb
  F(0, 0, L, 0); const o = .55, T = M.TILE; for (const [a, b] of [[0, 15.9], [49, L]]) { hip(K, [a - o, b + o, -14.35 - o, o], H, 15.3, ti, T); K.box(a - o + .05, b + o - .05, -14.35 - o + .05, o - .05, H - .12, H, WHITE); }
  { const d0 = -1.9 + o, d1 = -12.45 - o, m = (d0 + d1) / 2, r = 14.6, a = 15.9, b = 49, i = 6.3; slope(K, [[a, d0, H], [b, d0, H], [b + i, m, r], [a - i, m, r]], ti, T); slope(K, [[b, d1, H], [a, d1, H], [a - i, m, r], [b + i, m, r]], ti, T); K.box(a, b, d1 + .05, d0 - .05, H - .12, H, WHITE);
    const e = 26.8 - o, f = 38.2 + o, u = (e + f) / 2, g = -19.3 - o, k = 14.3; slope(K, [[e, g, H], [f, g, H], [u, g + 6, k]], ti, T); slope(K, [[f, g, H], [f, d1, H], [u, m - .5, k], [u, g + 6, k]], ti, T); slope(K, [[e, d1, H], [e, g, H], [u, g + 6, k], [u, m - .5, k]], ti, T); K.box(e + .05, f - .05, g + .05, d1, H - .12, H, WHITE); }
  for (const [a, b, d] of [[0, 15.9, o], [15.9, 49, o - 1.9], [49, L, o]]) K.box(a - (d > 0 ? o : 0), b + (d > 0 ? o : 0), d, d + .13, H - .08, H + .05, PIPE, M.SHEET);
  for (const [u, d] of [[8, -6], [24, -8.2], [41, -8.2], [57, -8.4]]) chimney(K, u, d, 13, 15.7, hex(0x8a5a4a));
}

// ---------- bytový dům z roku 2006: dvě křídla do dvora, severní průčelí s arkýři a terasami; u běží od východu k západu
const BD = {A: [26.2, 1320.3], u: [-.9887, .1499], box: [28, 60, -20, 0], at: [3, 40, 84], solid: []};
function court(K, z) {
  const F = site(K, BD, z), c = hex(0xc9bd9c), c2 = hex(0xc0ae8b), yl = hex(0xb89a5c), pl = hex(0x7d766b), ti = hex(0x5f4a40), T = M.TILE, Y = [[.95, 1.5], [4.05, 1.5], [7.15, 1.5], [10.25, 1.5]], low = H => Y.filter(q => q[0] + q[1] < H - .3);
  const flat = (u0, u1, d0, d1, h, col, k = 0) => K.quad(K.w(u0, d1, h), K.w(u1, d1, h), K.w(u1, d0, h), K.w(u0, d0, h), K.n(0, 0, 1), col, k);
  // obvodové zdi: od, do, výška, barva; druhé číslo výšky je spodek zdi nad terasou
  const W = (u0, d0, u1, d1, H, col = c, h0 = -1.5, ys = low(H).filter(q => q[0] > h0 + .2), extra) => { F(u0, d0, u1, d1); wall(K, Math.hypot(u1 - u0, d1 - d0), H, ys, {c: col, h0, w: 1.45, step: 3.5, pl: h0 < 0 ? pl : null, extra, skip: extra && ((u, y) => y < 3 && extra.some(e => Math.abs(e.u - u) < 2))}); };
  const E = 13.2, G = 87.7;
  // hlavy křídel a křídla
  for (const [a, b, s] of [[0, 25.6, 0], [62.2, G, 1]]) {
    W(a, 0, b, 0, E, c, 12.4, []); if (s) W(b, 0, b, -16.4, E); else W(a, -16.4, a, 0, E);
    const p = s ? 62.2 : 4.4, q = s ? 83.3 : 25.6; W(p, 2.7, q, 2.7, 12.6, c2, -1.5, low(12.6), [{u: (q - p) / 2, y: 0, w: 1.6, h: 2.4, t: 2, m: 1}]); W(q, 2.7, q, 0, 12.6, c2); W(p, 0, p, 2.7, 12.6, c2); W(a, 0, s ? a : p, 0, 12.6, c); if (s) W(q, 0, b, 0, 12.6); 
    F(0, 0, G, 0); flat(p, q, 0, 2.7, 11.75, STEP); for (let u = p + .06; u <= q; u += (q - p - .12) / 14) K.box(u - .03, u + .03, 2.55, 2.6, 12.6, 13.15, DARK, M.SHEET, false); K.box(p, q, 2.53, 2.62, 13.12, 13.18, DARK, M.SHEET, false);
    const x0 = s ? 68.4 : 1.8, x1 = s ? 90.1 : 19.6, D = -37.1, m = (x0 + x1) / 2; W(x1, -16.4, x1, D, E); W(x1, D, x0, D, E); W(x0, D, x0, -16.4, E);
    if (s) { W(b, -16.4, x1, -16.4, E, c, -1.5, []); W(x0, -16.4, a, -16.4, E); } else { W(b, -16.4, x1, -16.4, E); W(x0, -16.4, a, -16.4, E, c, -1.5, []); }
    // štít křídla do zahrady
    F(x1, D, x0, D); { const l = x1 - x0; K.prism([[0, E], [l, E], [l / 2, 19.2]], [rect(l / 2, 14, 1.8, 2)], -.2, 0, c); K.glass(l / 2, 13.96, 1.9, 2.1, -.1, 0, .4, 2); }
    F(0, 0, G, 0); const o = .4, r = 20.2, d = -8.2, i = 6.5, u0 = s ? a : a - o, u1 = s ? b + o : b, g0 = s ? a : i, g1 = s ? b - i : b, B = -16.4 - o; slope(K, [[u0, o, E], [u1, o, E], [g1, d, r], [g0, d, r]], ti, T); slope(K, [[u1, B, E], [u0, B, E], [g0, d, r], [g1, d, r]], ti, T); if (s) slope(K, [[u1, o, E], [u1, B, E], [g1, d, r]], ti, T); else slope(K, [[u0, B, E], [u0, o, E], [g0, d, r]], ti, T);
    slope(K, [[x1 + o, D - o, E - .2], [x1 + o, -12, E - .2], [m, -9, 19.35], [m, D - o, 19.35]], ti, T); slope(K, [[x0 - o, -12, E - .2], [x0 - o, D - o, E - .2], [m, D - o, 19.35], [m, -9, 19.35]], ti, T);
    // podbití přesahů, střechu zespodu není vidět
    K.box(u0 + .03, u1 - .03, B + .03, o - .03, E - .14, E - .01, WHITE); K.box(x0 - o + .03, x1 + o - .03, D - o + .03, B, E - .34, E - .21, WHITE);
    // stěna hlavy nad nižším středem
    const e = s ? a : b; s ? F(e, -16.4, e, 0) : F(e, 0, e, -16.4); K.prism([[0, E], [16.4, E], [8.2, r - .1]], [], -.1, 0, c);
    // balkony na vnější straně křídel
    s ? F(x1, -16.4, x1, D) : F(x0, D, x0, -16.4); for (const u of [5.2, 15.5]) for (const y of [3.9, 7, 10.1]) { K.box(u - 1.6, u + 1.6, 0, 1.25, y - .16, y, STEP); K.box(u - 1.6, u + 1.6, 1.19, 1.25, y, y + 1, yl, M.SHEET); for (const v of [-1, 1]) K.box(u + v * 1.57 - .03, u + v * 1.57 + .03, 0, 1.2, y, y + 1, yl, M.SHEET); }
  }
  // střed: vyšší trakt, před ním nízké přízemí s terasou, věžový rizalit a zahradní terasy
  const a = 25.6, b = 62.2, H = 15.6; W(a, 0, b, 0, H, c, 5.8, [[7.15, 1.5], [10.25, 1.5], [13.2, 1.5]]); W(b, -13.4, a, -13.4, H, c, 3.6, [[4.05, 2], [7.15, 1.5], [10.25, 1.5], [13.2, 1.5]]);
  W(a, 2.6, 33.9, 2.6, 6.7, c2); W(33.9, 2.6, 33.9, 0, 6.7, c2); W(33.9, 0, 38.2, 0, 5.8, c, -1.5, [], [{u: 2.15, y: 0, w: 2.4, h: 2.6, t: 2, m: 2}]); W(46.2, 2.6, b, 2.6, 6.7, c2); W(b, -16.8, a, -16.8, 4.5, c);
  W(38.2, 5, 46.2, 5, 16, c); W(38.2, 0, 38.2, 5, 16, c); W(46.2, 5, 46.2, 0, 16, c);
  // boky středu nad střechami hlav a zdi hlav nad zahradní terasou
  F(a, -13.4, a, 0); K.prism([[0, 13], [13.4, 13], [13.4, H], [6.8, 19.45], [0, H]], [], -.1, 0, c); F(b, 0, b, -13.4); K.prism([[0, 13], [13.4, 13], [13.4, H], [6.6, 19.45], [0, H]], [], -.1, 0, c); W(a, -13.4, a, -16.4, E, c, -1.5, []); W(b, -16.4, b, -13.4, E, c, -1.5, []);
  F(38.2, 5, 46.2, 5); K.prism([[0, 16], [8, 16], [4, 19]], [], -.2, 0, c);
  F(0, 0, G, 0); for (const [p, q, d0, d1, h] of [[a, 33.9, 0, 2.6, 5.85], [46.2, b, 0, 2.6, 5.85], [a, b, -16.8, -13.4, 3.65]]) flat(p, q, d0, d1, h, STEP);
  slope(K, [[a, .4, H], [b, .4, H], [b, -6.6, 19.5], [a, -6.6, 19.5]], ti, T); slope(K, [[b, -13.8, H], [a, -13.8, H], [a, -6.6, 19.5], [b, -6.6, 19.5]], ti, T); slope(K, [[38, 5.4, 15.85], [38, -6, 15.85], [42.2, -6, 19.1], [42.2, 5.4, 19.1]], ti, T); slope(K, [[46.4, -6, 15.85], [46.4, 5.4, 15.85], [42.2, 5.4, 19.1], [42.2, -6, 19.1]], ti, T);
  K.box(a, b, -13.77, .37, H - .14, H - .01, WHITE); K.box(38.03, 46.37, .37, 5.37, 15.7, 15.84, WHITE);
  // vikýře
  const dorm = (u, d, h) => { for (const s of [-1, 1]) K.box(u + s * 1.25 - .15, u + s * 1.25 + .15, d - 3.6, d, h, h + 2.2, ti, M.SHEET); K.box(u - 1.1, u + 1.1, d - .3, d - .1, h, h + .5, c); K.glass(u, h + .5, 2.2, 1.45, d - .1, 0, u * .13 % 1, 2); K.box(u - 1.6, u + 1.6, d - 4.4, d + .2, h + 2, h + 2.25, ti, M.SHEET); };
  for (const u of [9, 20, 71, 81]) dorm(u, -1.2, 14); for (const u of [30, 52, 58]) dorm(u, -.6, 15.9);
  F(0, 0, 0, -37); F(1.8, -37.1, 1.8, -16.4); for (const u of [5.2, 15.5]) dorm(u, -1.2, 13.8); F(90.1, -16.4, 90.1, -37.1); for (const u of [5.2, 15.5]) dorm(u, -1.2, 13.8);
  F(0, 0, G, 0); for (const [u, d, h] of [[16, -9.6, 20], [66, -9.8, 20], [11.6, -26, 19], [80, -26, 19], [35, -7.6, 19], [55, -7.6, 19]]) chimney(K, u, d, h - 1.2, h + 1.1, hex(0x8a6a58));
}
export default [[HA, fire], [BD, court]];
