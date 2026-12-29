// Eggertova vila, U Sv. Josefa (Na Sadech 19), Malé divadlo a vánoční perníková chaloupka podle fotografií; strany, které na nich nejsou, jsou odhad
import {M, hex, text, face as face0, bands, slope, hip, site} from '../kit.js';

const rng = (n, a, s) => Array.from({length: n}, (_, i) => a + i * s), disc = (u, h, r, n = 14) => Array.from({length: n}, (_, i) => [u + Math.cos(i / n * 6.2832) * r, h + Math.sin(i / n * 6.2832) * r]), wall = (K, p, c, k = 0) => K.prism(p, [], -.3, 0, c, k);

// čísla skel s bílým rámem (stejný výpočet jako ve shaderu skel), na všech fotografiích jsou okna bílá
const fr = x => x - Math.floor(x), h1 = (x, y) => { x = fr(x * 123.34); y = fr(y * 456.21); const q = x * (x + 45.32) + y * (y + 45.32); return fr((x + q) * (y + q)); }, WS = Array.from({length: 254}, (_, i) => i + 1).filter(i => h1(i, 7.7) < .74), wt = s => (WS[Math.floor(fr(s) * WS.length)] + .5) / 255;
const face = (K, L, H, ws, o) => face0({prism: (...a) => K.prism(...a), glass: (u, y, w, h, d, t, s, m) => K.glass(u, y, w, h, d, t, t ? s : wt(s), m)}, L, H, ws, o);

// ---------- Eggertova vila: u od rohu u Sadů ke dvoru, d ven do dvora; dvě prosklené verandy v koutech, půlkulatý arkýř do Sadů
const V = {A: [145.9, 338.3], u: [.5523, .8337], box: [2, 26, -21, -2], at: [0, 14, 28], solid: [[4.8, 7.7, 0, 2.5], [4.8, 7.7, -25.7, -23.2]]}, VL = 12.5, VD = -23.2;
const oc = hex(0xcba66c), o2 = hex(0xcfae7c), pl = hex(0x8f8a7e), re = hex(0x5c111b), r2 = hex(0x6b1a24), st = hex(0x84868a), ir = hex(0x202225), sl = hex(0x4c4c4e), gu = hex(0x34393a);
// zeď vily: l dolní okna, h horní okna, o od které výšky je vidět
function side(K, L, l, h, o = -1.5, full = true) {
  face(K, L, 8.9, [...(o < 0 ? l : []).map(u => ({u, y: 2.25, w: 1.1, h: 2.35, t: 0})), ...h.map(u => ({u, y: 6.92, w: .9, h: 1.05, t: 0}))], {c: oc, k: 0, rev: o2, h0: o});
  bands(K, 0, L, [[6.62, 6.86, .13], [8.02, 8.12, .09], [8.45, 8.62, .16], [8.62, 8.8, .3]], o2); if (o > 0) return;
  K.box(0, L, -.1, .07, -1.5, 1.5, pl); bands(K, 0, L, [[2.02, 2.16, .1]], o2);
  for (const u of l) { K.box(u - .85, u + .85, 0, .3, 5.16, 5.3, o2); if (!full) continue; for (const e of [-.68, .68]) K.box(u + e - .07, u + e + .07, 0, .2, 4.74, 5.16, o2, 0, false); K.glass(u, .55, .7, .48, .085, 0, wt(.4), 1); }
}
// prosklená stěna verandy mezi a a b: n polí na šířku, tři na výšku
function panes(K, a, b, n) {
  K.glass((a + b) / 2, 2.12, b - a + .24, 2.6, -.12, 3, .3, 0); for (let i = 1; i < n; i++) { const u = a + (b - a) * i / n, w = n == 4 && i == 2 ? .07 : .035; K.box(u - w, u + w, -.1, -.02, 2.28, 4.58, re, 0, false); } for (const h of [3.02, 3.8]) K.box(a, b, -.1, -.035, h - .035, h + .035, re, 0, false);
  K.box(a, b, -.1, .02, .95, 1.1, st); K.box(a - .1, b + .1, -.1, .16, 2.12, 2.27, st); K.quad(K.w(a, -.06, 1.1), K.w(b, -.06, 1.1), K.w(b, -.06, 2.12), K.w(a, -.06, 2.12), K.n(0, 1, 0), o2);
  const m = Math.round((b - a) / .36); for (let i = 0; i < m; i++) { const u = a + (i + .5) * (b - a) / m; for (const [w, a, b] of [[.045, 1.1, 2.12], [.11, 1.5, 1.72]]) K.quad(K.w(u - w, .02, a), K.w(u + w, .02, a), K.w(u + w, .02, b), K.w(u - w, .02, b), K.n(0, 1, 0), ir); }
}
const post = (K, u, w = .2) => { K.box(u - w, u + w, -.2, .06, 1, 2.12, oc); K.box(u - w, u + w, -.2, .06, 2.27, 5.5, re); K.box(u - w - .05, u + w + .05, 0, .11, 2.27, 2.75, r2, 0, false); K.box(u - w - .07, u + w + .07, 0, .14, 4.28, 4.62, r2); };
const fas = (K, a, b, n) => { K.box(a, b, -.2, .02, 4.58, 5.5, re); K.box(a, b, 0, .12, 4.62, 4.74, r2); for (let i = 0; i < n; i++) { const p = (b - a) / n; K.quad(K.w(a + i * p + .16, .03, 4.86), K.w(a + (i + 1) * p - .16, .03, 4.86), K.w(a + (i + 1) * p - .16, .03, 5.3), K.w(a + i * p + .16, .03, 5.3), K.n(0, 1, 0), r2); } };
function veranda(K, F, s) {
  const L = VL - .05, m = u => s ? L - u : u, bx = (a, b, ...q) => K.box(Math.min(m(a), m(b)), Math.max(m(a), m(b)), ...q), pn = (a, b, n) => panes(K, Math.min(m(a), m(b)), Math.max(m(a), m(b)), n), c = L / 2;
  if (s) F(VL, VD + .05, .05, VD + .05); else F(0, -.05, L, -.05);
  bx(0, L, -.2, 0, -1.5, .95, pl); for (const u of [.2, 4.2, 8.25, L - .2]) post(K, m(u)); pn(.4, 4, 4); pn(8.45, L - .4, 4); fas(K, 0, L, 9);
  // dveře: dvě křídla mezi pevnými poli, nad nimi světlíky
  K.glass(m(c), 2.06, 3.9, 2.66, -.12, 3, .6, 0); bx(4.4, 8.05, -.2, -.06, 1.3, 2.2, re); for (const u of [4.45, 5.3, c, 7.15, 8]) bx(u - .06, u + .06, -.1, 0, 1.3, 4.58, re, 0, false); bx(4.4, 8.05, -.1, .01, 3.72, 3.84, re); bx(4.4, 8.05, -.1, -.03, 2.9, 2.96, re, 0, false);
  for (let i = 0; i < 7; i++) bx(c - 1.4, c + 1.4, 0, .4 + (6 - i) * .33, i ? i * .185 : -1, (i + 1) * .185, i % 2 ? st : mixd); for (const e of [-1, 1]) for (const [a, b, h] of [[0, .9, 1.6], [.9, 1.7, 1.05], [1.7, 2.45, .5]]) bx(c + e * 1.4, c + e * 1.75, a, b, -1, h, st);
  const R = [[-.3, .35, 5.5], [L, .35, 5.5], [L, -2.8, 6.15], [2.2, -2.8, 6.15]].map(q => [m(q[0]), q[1], q[2]]); slope(K, R, gu, M.SEAM); slope(K, [[m(-.3), -2.75, 5.5], R[0], R[3]], gu, M.SEAM); bx(-.3, L, -2.7, .35, 5.42, 5.5, gu, M.SHEET);
  if (s) F(.05, VD + .05, .05, VD + 2.8); else F(.05, -2.8, .05, -.05); K.box(0, 2.75, -.2, 0, -1.5, .95, pl); fas(K, 0, 2.75, 2); panes(K, .35, 2.4, 3); for (const u of [.18, 2.57]) post(K, u, .17);
}
const mixd = hex(0x74777a);
function villa(K, z) {
  const F = site(K, V, z), L = 28.8, b5 = rng(5, 1.85, 3.15);
  F(VL, 0, L, 0); side(K, L - VL, b5, b5); K.box(.12, .24, .1, .22, 0, 8.6, gu, M.SHEET, false); F(L, VD, VL, VD); side(K, L - VL, b5, b5, -1.5, false); F(L, 0, L, VD); side(K, -VD, rng(6, 2.6, 3.6), rng(6, 2.6, 3.6), -1.5, false);
  F(VL, -2.8, VL, 0); side(K, 2.8, [], [1.4], 5.3); F(VL, VD, VL, VD + 2.8); side(K, 2.8, [], [1.4], 5.3); F(0, -2.8, VL, -2.8); side(K, VL, [], [2.1, 6.2, 10.3], 5.3); F(VL, VD + 2.8, 0, VD + 2.8); side(K, VL, [], [2.2, 6.3, 10.4], 5.3);
  veranda(K, F, 0); veranda(K, F, 1);
  F(0, VD + 2.8, 0, -2.8); side(K, 17.6, [2, 3.55, 14.05, 15.6], [2, 3.55, 6.6, 8.8, 11, 14.05, 15.6]); for (const u of [5.3, 12.3]) K.box(u - .06, u + .06, .1, .22, 0, 8.6, gu, M.SHEET, false);
  K.lathe(8.8, 0, -1.5, [[2.67, 0], [2.67, 3], [2.6, 3], [2.6, 6.3]], 18, oc, 0); K.lathe(8.8, 0, 2, [[2.6, 0], [2.7, 0], [2.7, .15], [2.6, .15]], 18, o2, 0, 0, true); K.lathe(8.8, 0, 4.6, [[2.6, 0], [2.95, .2], [2.95, .3], [0, 1.35]], 18, gu, M.SEAM);
  for (const a of [-.95, 0, .95]) { const d = VD + 2.8 + 8.8 + Math.sin(a) * 2.6, u = -Math.cos(a) * 2.6, x = Math.sin(a) * .5, y = Math.cos(a) * .5; F(u - x, d - y, u + x, d + y); K.box(-.12, 1.12, 0, .05, 2.2, 4.62, o2, 0, false); K.glass(.5, 2.3, 1, 2.2, .06, 0, wt(a * .2 + .5)); }
  F(0, 0, L, 0); K.box(-.5, VL, VD + 2.3, -2.3, 8.8, 8.92, gu, M.SHEET); K.box(VL - .5, L + .5, VD - .5, .5, 8.8, 8.92, gu, M.SHEET); hip(K, [VL - .5, L + .5, VD - .5, .5], 8.92, 12.15, sl, M.SLATE);
  const e = -11.6, r = [7.8, e, 12.15], q = [20.4, e, 12.15]; slope(K, [[-.5, -2.3, 8.92], [VL - .5, -2.3, 8.92], q, r], sl, M.SLATE); slope(K, [[VL - .5, VD + 2.3, 8.92], [-.5, VD + 2.3, 8.92], r, q], sl, M.SLATE); slope(K, [[-.5, VD + 2.3, 8.92], [-.5, -2.3, 8.92], r], sl, M.SLATE);
  // zděné sloupky a podezdívka plotu do Sadů, po trase plotu z mapy
  const tl = hex(0x8c4c36); for (const [a, b, c, d, n] of [[107, 353.6, 119.1, 346.1, 3], [119.1, 346.1, 145.9, 329.7, 7]]) { const l = K.frame(a, b, c, d, z - .1), g = n == 7 ? 3 : -1; for (let i = 0; i <= n; i++) { if (n == 3 && i == n) continue; const u = i * l / n; K.box(u - .36, u + .36, -.36, .36, -.6, 2.45, oc, M.BOSS, false); K.box(u - .44, u + .44, -.44, .44, 2.45, 2.55, o2); K.lathe(u, 0, 2.55, [[.64, 0], [0, .24]], 4, tl, M.TILE, Math.PI / 4, true); if (i < n && i != g) K.box(u + .36, u + l / n - .36, -.2, .2, -.6, .5, st, M.STONE); } }
}

// ---------- U Sv. Josefa: růžový třípodlažní dům se štítem, u od severu k jihu, za ním křídla kolem dvora
const J = {A: [280.45, 282.7], u: [.0622, -.9981], box: [0, 30.4, -62, -8], at: [2, 15, 28], solid: []}, JL = 30.53, JM = JL / 2;
const pk = hex(0xc49484), p2 = hex(0xb98676), cr = hex(0xcfb6a8), bn = hex(0x9a6455), ti = hex(0x6f5247), wh = hex(0xbdb9ad), bz = hex(0x5b3a30);
// dvorní zeď s okny v líci, bez ostění
const yard = (K, L, n, H, ok = () => true) => { wall(K, [[0, -1.5], [L, -1.5], [L, H], [0, H]], wh); const p = L / n; for (const y of [1.4, 4.9, 8.2, 11.4]) for (const u of rng(n, p / 2, p)) if (y + 1.8 < H && ok(u)) K.glass(u, y, 1.05, 1.65, .03, 0, wt(u * .37 + y * .13)); };
function josef(K, z) {
  const F = site(K, J, z), ax = [-13.45, -11.95, -9.28, -6.4, -3.55, -.75, .75, 3.55, 6.4, 9.28, 11.95, 13.45].map(u => JM + u), D = -19.6; F(0, 0, JL, 0);
  const g = ax.filter((_, i) => i != 8).map(u => ({u, y: 1.78, w: 1.02, h: 1.96, t: 0})), a = ax.map(u => ({u, y: 5.97, w: 1.02, h: 2.2, t: 0})), b = ax.map(u => ({u, y: 10.22, w: 1.02, h: 1.75, t: 0})), dr = JM + 6.4, hole = (q, e) => [[q.u - q.w / 2 - e, q.y - e], [q.u + q.w / 2 + e, q.y - e], [q.u + q.w / 2 + e, q.y + q.h + e], [q.u - q.w / 2 - e, q.y + q.h + e]];
  face(K, JL, 4.6, [...g, {u: dr, y: 0, w: 2.36, h: 3.75, r: .3, t: 3, m: 0}], {c: p2, rev: cr}); face(K, JL, 13.3, [...a, ...b], {c: pk, k: 0, rev: cr, h0: 4.6});
  // štít s nápisem a křížkem
  K.prism([[JM - 8.1, 13.3], [JM + 8.1, 13.3], [JM + 8.1, 14.75], [JM, 16.6], [JM - 8.1, 14.75]], [], -.45, 0, pk, 0, null, true); K.prism([[JM - 5.3, 13.6], [JM + 5.3, 13.6], [JM + 5.3, 15.05], [JM, 16.25], [JM - 5.3, 15.05]], [], 0, .05, cr);
  for (const e of [-1, 1]) K.prism([[JM + e * 8.25, 14.7], [JM, 16.58], [JM, 16.82], [JM + e * 8.25, 14.94]], [], -.5, .2, bn, M.SHEET, null, true); K.box(JM - .035, JM + .035, -.2, -.13, 16.8, 17.7, ir, M.SHEET); K.box(JM - .3, JM + .3, -.2, -.13, 17.3, 17.37, ir, M.SHEET);
  text(K, JM + .1, 14.15, .42, 'U SV JOSE A', .06, ir); { const s = .42, p = s * .92, x = JM + .1 - (11 * p - .3 * s) / 2 + 9 * p; K.box(x, x + .07, .06, .11, 14.15, 14.57, ir, 0, false); K.box(x, x + .26, .06, .11, 14.5, 14.57, ir, 0, false); K.box(x, x + .21, .06, .11, 14.33, 14.4, ir, 0, false); }
  // světlá pole kolem oken: v patře rámy, nahoře celé pásy
  for (const [u0, u1] of [[.35, JM - 8.45], [JM - 5.3, JM + 5.3], [JM + 8.45, JL - .35]]) { K.prism([[u0, 10.12], [u1, 10.12], [u1, 12.85], [u0, 12.85]], b.filter(q => q.u > u0 && q.u < u1).map(q => hole(q, .02)), 0, .04, cr); K.box(u0 - .1, u1 + .1, 0, .22, 9.98, 10.12, bn); for (let u = u0 + .3; u < u1; u += 1.42) if (b.every(q => Math.abs(q.u - u) > .75)) K.box(u - .14, u + .14, .04, .1, 11.9, 12.85, pk, 0, false); }
  for (const e of [-6.4, 6.4]) { const u = JM + e; K.prism(hole({u, y: 8.6, w: 1.02, h: 3.6}, .28), [hole(b[e < 0 ? 3 : 8], .02)], 0, .04, cr); K.box(u - .85, u + .85, 0, .4, 12.5, 12.75, bn); K.box(u - .75, u + .75, 0, .2, 9.98, 10.12, bn); }
  for (const l of [[0, 1], [2], [3], [4], [5, 6], [7], [8], [9], [10, 11]]) { const u0 = a[l[0]].u - .82, u1 = a[l[l.length - 1]].u + .82; K.prism([[u0, 5.75], [u1, 5.75], [u1, 8.5], [u0, 8.5]], l.map(i => hole(a[i], .02)), 0, .05, cr); K.box(u0 - .08, u1 + .08, 0, .2, 5.7, 5.88, bn); }
  for (const q of g) K.box(q.u - .6, q.u + .6, 0, .16, 1.64, 1.77, bn, 0, false);
  // římsa nad přízemím s medailony, hlavní římsa po úsecích
  bands(K, 0, JL, [[4.5, 4.66, .1], [4.66, 4.86, .22]], bn); for (const u of [JM - 12.7, JM, JM + 12.7]) { K.prism(disc(u, 4.62, .72), [], 0, .26, pk); K.prism(disc(u, 4.62, .47), [], .26, .3, bz); } for (const u of ax) K.box(u - .17, u + .17, 0, .1, 4.05, 4.4, cr, 0, false);
  for (const [u0, u1] of [[0, JM - 8.15], [JM - 5.6, JM + 5.6], [JM + 8.15, JL]]) { K.box(u0, u1, -.2, .45, 12.95, 13.12, bn); K.box(u0, u1, -.2, .8, 13.12, 13.34, bn); }
  K.box(0, JL, -.1, .08, -1.5, .75, p2); for (const e of [-1, 1]) K.box(dr + e * 1.6 - .3, dr + e * 1.6 + .3, 0, .16, -1, 4.45, p2, M.BOSS); for (let i = -4; i <= 4; i++) K.box(dr + i * .26 - .02, dr + i * .26 + .02, -.2, -.14, 0, 3.7, ir, M.SHEET, false); for (const h of [1.1, 2.6]) K.box(dr - 1.18, dr + 1.18, -.2, -.13, h, h + .08, ir, M.SHEET, false);
  for (const u of [27.2, 29.1]) { K.box(u - .85, u + .85, .08, .2, .85, 1.55, st, M.SHEET); K.box(u - .76, u + .76, .2, .21, .92, 1.48, hex(0xb9b78f), 0, false); } for (const u of [JL - .15]) K.box(u - .07, u + .07, .1, .24, 0, 13, ir, M.SHEET, false);
  // hlavní těleso: boky, dvorní zeď, sedlová střecha
  const S = [[0, -1.5], [-D, -1.5], [-D, 14.1], [-D - 9.4, 19.3], [0, 13.3]]; F(0, D, 0, 0); wall(K, S.map(([x, h]) => [-D - x, h]), wh); F(JL, 0, JL, D); wall(K, S, wh); F(JL, D, 0, D); yard(K, JL, 9, 14.1, u => u > 6.5 && u < 20);
  F(0, 0, JL, 0); slope(K, [[0, .8, 13.34], [JL, .8, 13.34], [JL, -10.2, 19.4], [0, -10.2, 19.4]], ti, M.TILE); slope(K, [[0, D - .4, 14], [JL, D - .4, 14], [JL, -10.2, 19.4], [0, -10.2, 19.4]], ti, M.TILE);
  // severní křídlo s pultovou střechou
  const E = -60.6; slope(K, [[0, D + 5, 20.5], [10.6, D + 5, 14.2], [10.6, E, 14.2], [0, -48.6, 20.5]], ti, M.TILE); slope(K, [[0, -48.6, 20.5], [10.6, E, 14.2], [0, E, 11.5]], ti, M.TILE);
  F(0, E, 0, D); { const l = D - E; wall(K, [[0, -1.5], [l + 5, -1.5], [l + 5, 20.4], [12, 20.4], [0, 11.4]], wh); } F(10.4, E, 0, E); wall(K, [[0, -1.5], [10.4, -1.5], [10.4, 11.4], [0, 14.1]], wh); F(10.4, D, 10.4, E); yard(K, D - E, 11, 14.2);
  // východní dům napříč dvorem a jižní spojovací křídlo
  const w = -40, e = -59.4, r = -48.8, u0 = 13.3; F(u0, w, JL, w); yard(K, JL - u0, 5, 14.6, u => u < 11); F(JL, e, u0, e); yard(K, JL - u0, 5, 13.2);
  F(u0, e, u0, w); wall(K, [[0, -1.5], [w - e, -1.5], [w - e, 14.6], [r - e, 20.3], [0, 13.2]], wh); F(JL, w, JL, e); wall(K, [[0, -1.5], [w - e, -1.5], [w - e, 13.2], [w - r, 20.3], [0, 14.6]], wh);
  F(24.4, w, 24.4, D); yard(K, D - w, 5, 13.2); F(JL, D, JL, w); wall(K, [[0, -1.5], [D - w, -1.5], [D - w, 17], [0, 17]], wh);
  F(0, 0, JL, 0); slope(K, [[u0 - .3, w + .4, 14.5], [JL, w + .4, 14.5], [JL, r, 20.4], [u0 - .3, r, 20.4]], ti, M.TILE); slope(K, [[u0 - .3, e - .4, 13.1], [JL, e - .4, 13.1], [JL, r, 20.4], [u0 - .3, r, 20.4]], ti, M.TILE); slope(K, [[24, w, 13], [24, D, 13], [JL, D, 17.1], [JL, w, 17.1]], ti, M.TILE);
}

// ---------- Malé divadlo v Hradební: hladká bílá zeď, šedý sokl, červené dveře se třemi kulatými okny, skříňka s plakátem
const D = {A: [98, 265.1], u: [.7822, -.623], box: [1, 20, -16, -2], at: [1, 10, 20], solid: []}, w1 = hex(0xc3c1b8), gr = hex(0x929494), rd = hex(0xb83414), zn = hex(0x8f959a), rf = hex(0x7a4a3a);
function theatre(K, z) {
  const F = site(K, D, z), L = 21.4, c = 8.3, H = 6.7; F(0, 0, L, 0); const up = [2.4, 5.6, 11.3, 14.6, 18.2].map(u => ({u, y: 3.85, w: 1.05, h: 1.6, t: 0})), dn = [3.2, 14.2, 18].map(u => ({u, y: 1.45, w: 1, h: 1.35, t: 0}));
  face(K, L, H, [...up, ...dn, {u: c, y: 0, w: 1.16, h: 2.2, t: 3, m: 0}], {c: w1, k: 0, h0: -1.5}); for (const q of [...up, ...dn]) K.box(q.u - .6, q.u + .6, -.1, .08, q.y - .05, q.y, zn, M.SHEET);
  for (const [a, b] of [[0, c - .58], [c + .6, L]]) { K.box(a, b, -.1, .05, -1.5, 1.1, gr); K.box(a, b, -.1, .12, 1.1, 1.15, zn, M.SHEET); } K.box(0, L, -.2, .3, H - .25, H, w1);
  // dveře: červený rám, křídlo s kulatými skly, nerezový okopový plech
  K.prism([[c - .58, 0], [c + .58, 0], [c + .58, 2.2], [c - .58, 2.2]], [[[c - .47, .03], [c + .47, .03], [c + .47, 2.08], [c - .47, 2.08]]], -.3, -.04, rd); K.prism([[c - .47, .03], [c + .47, .03], [c + .47, 2.08], [c - .47, 2.08]], [.68, 1.17, 1.66].map(h => disc(c, h, .145, 12)), -.16, -.1, rd); K.box(c - .43, c + .43, -.1, -.085, .05, .36, zn, M.SHEET, false); K.box(c - .42, c - .37, -.1, -.07, .92, 1.2, zn, M.SHEET, false); K.box(c - .42, c - .27, -.07, -.03, 1.12, 1.15, zn, M.SHEET, false);
  // světelná skříň s obrysem loga, zespodu čtyři světla
  K.box(c - .66, c + .72, 0, .5, 2.2, 2.85, hex(0x9b9d9f), M.SHEET); for (const [a, b, e, f] of [[-.32, -.06, 2.72, 2.74], [-.32, -.3, 2.5, 2.74], [.12, .4, 2.29, 2.31], [.38, .4, 2.29, 2.56]]) K.box(c + a, c + b, .5, .505, e, f, ir, 0, false); text(K, c + .02, 2.56, .13, 'MALE', .5, ir); K.box(c + .2, c + .24, .5, .505, 2.7, 2.73, ir, 0, false); text(K, c + .05, 2.37, .11, 'DIVADLO', .5, ir); for (const e of [-.5, .56]) for (const d of [.12, .38]) K.box(c + e - .04, c + e + .04, d - .04, d + .04, 2.185, 2.199, ir, M.LAMP);
  // skříňka s programem
  const v = c + 1.55; K.prism([[v - .5, 1.16], [v + .5, 1.16], [v + .5, 2.72], [v - .5, 2.72]], [[[v - .38, 1.28], [v + .38, 1.28], [v + .38, 2.6], [v - .38, 2.6]]], 0, .09, rd); K.box(v - .38, v + .38, 0, .02, 1.28, 1.98, hex(0xb9b2b4), 0, false); K.box(v - .38, v + .38, 0, .02, 1.98, 2.6, hex(0x24282d), 0, false); K.box(v + .33, v + .36, .02, .04, 1.3, 2.58, w1, M.LAMP, false);
  // ostatní strany a střechy podle výškopisu
  const B = -10.4, R = 9.7; F(0, B, 0, 0); wall(K, [[0, -4], [-B, -4], [-B, H], [5.2, R], [0, H]], w1); F(17.2, 0, 17.2, B); wall(K, [[0, -4], [-B, -4], [-B, H], [5.2, R], [0, H]], w1); F(17.2, B, -2.5, B); face(K, 19.7, H, [], {c: w1, k: 0, h0: -4}); F(-2.5, B, -2.5, -5.2); wall(K, [[0, -4], [5.2, -4], [5.2, R], [0, H]], w1); F(-2.5, -5.2, 0, -5.2); wall(K, [[0, -4], [2.5, -4], [2.5, R], [0, R]], w1);
  F(L, 0, L, -7.3); wall(K, [[0, -4], [7.3, -4], [7.3, H], [3.65, 8.75], [0, H]], w1); F(L, -7.3, 17.2, -7.3); wall(K, [[0, -4], [4.2, -4], [4.2, H], [0, H]], w1);
  const h2 = 6.1; for (const [a, b, d, e] of [[7.4, -17, 7.4, B], [19.5, -12.5, 19.5, -17], [19.5, -17, 7.4, -17], [17.2, -12.5, 19.5, -12.5], [17.2, B, 17.2, -12.5]]) { const l = F(a, b, d, e); face(K, l, h2, l > 6.5 ? rng(Math.floor(l / 3), l / Math.floor(l / 3) / 2, l / Math.floor(l / 3)).flatMap(u => [1.2, 3.9].map(y => ({u, y, w: 1.1, h: 1.5, t: 0}))) : [], {c: w1, k: 0, h0: -5}); }
  F(0, 0, L, 0); slope(K, [[-.1, .4, H], [17.3, .4, H], [17.3, -5.2, R], [-.1, -5.2, R]], rf, M.TILE); slope(K, [[-2.6, B - .3, H], [17.3, B - .3, H], [17.3, -5.2, R], [-2.6, -5.2, R]], rf, M.TILE); slope(K, [[17.2, .4, H], [L, .4, H], [L, -3.65, 8.8], [17.2, -3.65, 8.8]], rf, M.TILE); slope(K, [[17.2, -7.6, H], [L, -7.6, H], [L, -3.65, 8.8], [17.2, -3.65, 8.8]], rf, M.TILE); hip(K, [7.1, 19.8, -17.3, B + 1.5], h2, 8.6, rf, M.TILE);
}

// ---------- perníková chaloupka v Sadech: stojí jen od 1. adventní neděle do 6. ledna (rozhoduje den načtení)
const C = {A: [179.6, 261.4], u: [.1736, -.9848], box: [0, .01, 0, .01], at: [0, 4.8], solid: [[0, 4.8, -3.5, 0]]}, ch = hex(0x4f2d17), sn = hex(0xc6cacf), s2 = hex(0xd2d5d8), bk = hex(0x17100d), go = hex(0xb08a3a), rb = hex(0xa01222);
function hut(K, z) {
  const F = site(K, C, z - .12), L = 4.8, W = 3.5, m = W / 2, H = 1.55, R = 4.7, fr = (p, q, d = .06) => K.prism(p, q, 0, d, s2);
  // stěny a bílý lem u země
  const win = (u, h, a, b) => { K.box(u - a, u + a, 0, .02, h - b, h + b, bk, 0, false); fr([[u - a - .06, h - b - .06], [u + a + .06, h - b - .06], [u + a + .06, h + b + .06], [u - a - .06, h + b + .06]], [[[u - a, h - b], [u + a, h - b], [u + a, h + b], [u - a, h + b]]]); K.box(u - .025, u + .025, 0, .055, h - b, h + b, s2, 0, false); K.box(u - a, u + a, 0, .055, h - .025, h + .025, s2, 0, false); };
  const gable = () => { K.prism([[0, -.3], [W, -.3], [W, H], [m, R - .1], [0, H]], [], -.1, 0, ch); K.box(0, W, 0, .06, -.1, .2, sn); K.prism(disc(m, 2.75, .3).map(([u, h]) => [u, 2.75 + (h - 2.75) * 1.5]), [disc(m, 2.75, .23).map(([u, h]) => [u, 2.75 + (h - 2.75) * 1.5])], 0, .06, s2); K.prism(disc(m, 2.75, .23).map(([u, h]) => [u, 2.75 + (h - 2.75) * 1.5]), [], 0, .02, bk); K.box(m - .025, m + .025, 0, .055, 2.4, 3.1, s2, 0, false); K.box(m - .23, m + .23, 0, .055, 2.73, 2.78, s2, 0, false); };
  F(0, -W, 0, 0); gable(); win(.72, 1.05, .2, .27); { const u = 2.55, q = (a, h) => [[u - a, .02], [u + a, .02], ...rng(9, 0, Math.PI / 8).map(t => [u + Math.cos(t) * a, h + Math.sin(t) * a])]; K.prism(q(.27, 1.03), [], 0, .02, bk); K.prism(q(.35, 1.03), [q(.27, 1.03)], 0, .07, s2); }
  F(L, 0, L, -W); gable(); for (const u of [1.05, 2.45]) win(u, .95, .27, .3); for (let i = 0; i < 12; i++) K.box(.1 + i * .275, .38 + i * .275, 0, .06, 1.5 + (i % 2) * .09, 1.58 + (i % 2) * .09, s2, 0, false);
  for (const s of [0, 1]) {
    if (s) F(L, -W, 0, -W); else F(0, 0, L, 0); K.box(0, L, -.1, 0, -.3, H, ch); K.box(-.03, L + .03, 0, .06, -.1, .2, sn);
    // lízátko: spirála z krátkých úseček
    for (let i = 0; i < 34; i++) { const f = t => { const r = .06 + t * .0147, a = t * .553; return [2.75 + Math.cos(a) * r, .95 + Math.sin(a) * r]; }, [a, b] = f(i), [c, d] = f(i + 1), l = Math.hypot(c - a, d - b), x = -(d - b) / l * .013, y = (c - a) / l * .013; K.quad(K.w(a - x, .03, b - y), K.w(c - x, .03, d - y), K.w(c + x, .03, d + y), K.w(a + x, .03, b + y), K.n(0, 1, 0), s2, M.LAMP); }
    // zasněžená střecha s mřížkou světelných hadic a baňkami
    const o = .22, sl = (R - H) / m, P = (u, t, e = 0) => [u, o - t * (m + o) + e * .9, H - o * sl + t * (R - H + o * sl) + e * .5]; slope(K, [P(-.2, 0, .08), P(L + .2, 0, .08), P(L + .2, 1, .08), P(-.2, 1, .08)], sn, 0); K.quad(K.w(...P(-.2, 0, .08)), K.w(...P(L + .2, 0, .08)), K.w(...P(L + .2, 0, -.05)), K.w(...P(-.2, 0, -.05)), K.n(0, .6, -.8), sn); K.quad(K.w(...P(-.2, 0, -.05)), K.w(...P(L + .2, 0, -.05)), K.w(...P(L + .2, 1, -.05)), K.w(...P(-.2, 1, -.05)), K.n(0, -.8, -.6), sn);
    for (const [u, k] of [[-.2, -1], [L + .2, 1]]) K.quad(K.w(...P(u, 0, -.06)), K.w(...P(u, 0, .08)), K.w(...P(u, 1, .08)), K.w(...P(u, 1, -.06)), K.n(k, 0, 0), sn);
    for (const [a, b, c, d] of [[.2, .9, 1.7, .1], [1.5, .95, 3.4, .1], [3.1, .95, 4.6, .3], [.3, .5, 1.6, .95], [.6, .1, 3.1, .95], [2.4, .1, 4.5, .85]]) K.limb(P(a, b, .13), P(c, d, .13), .014, .014, s2, M.LAMP, 3);
    [[.25, .93], [.55, .58], [.75, .1], [1.75, .77], [1.95, .35], [2.6, .55], [2.8, .9], [3.6, .3], [3.55, .75], [4.4, .93], [4.55, .55], [4.6, .08]].forEach(([u, t], i) => K.lathe(...P(u, t, .06), [[0, 0], [.065, .065], [0, .13]], 5, i % 5 < 2 ? rb : go, M.GOLD));
  }
  F(0, 0, L, 0); K.box(.95, 1.5, -W + .5, -W + 1.05, 3, 4.55, ch);
}
const day = new Date, yr = day.getFullYear(), xm = new Date(yr, 11, 25), first = new Date(yr, 11, 25 - (xm.getDay() || 7) - 21), on = day >= first || day < new Date(yr, 0, 7);
export default [[V, villa], [J, josef], [D, theatre], ...(on ? [[C, hut]] : [])];
