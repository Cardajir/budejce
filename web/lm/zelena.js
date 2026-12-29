// Hostinec U Zelené ratolesti: zelené průčelí na sever, tři křídla kolem dvora; u od východu k západu po severním průčelí
import {M, hex, arch, rect, text, face, trim, bands, slope, site, along} from '../kit.js';

const S = {A: [-287.5, 350.6], u: [-.9934, -.1146], box: [16, 28, -30, -16], at: [4, 20, 35], solid: []};
const E = 7.7, H = 13.8, W = 11.8, L = 39.3, C = 19.65;
// bod ze světa do místních souřadnic
const loc = (x, y) => { const a = x - S.A[0], b = y - S.A[1]; return [a * S.u[0] + b * S.u[1], a * S.u[1] - b * S.u[0]]; };
function ratolest(K, z) {
  const F = site(K, S, z), c = hex(0x9ea38f), li = hex(0xa8ac99), so = hex(0x78875f), t = hex(0xc3bda6), dk = hex(0x5b6351), ti = hex(0x84543f), pl = hex(0xc9c4b0), br = hex(0x46291f), gu = hex(0x59625c), pp = hex(0xc6c3ba), O = {c, k: M.PLA, rev: t};
  // spáry kvádrování jako tenké tmavé proužky, vynechávají otvory [u0, u1, h0, h1]
  const joints = (u0, u1, holes) => {
    const q = (a, b, h, g) => K.quad(K.w(a, .045, h), K.w(b, .045, h), K.w(b, .045, g), K.w(a, .045, g), K.n(0, 1, 0), dk);
    for (let i = 0; i <= 7; i++) { const h = .72 + i * .375; let s = [[u0, u1]]; for (const [a, b, m, n] of holes) if (h > m && h < n) s = s.flatMap(([x, y]) => b <= x || a >= y ? [[x, y]] : [[x, a], [b, y]].filter(r => r[1] - r[0] > .05)); for (const [a, b] of s) q(a, b, h, h + .035);
      if (i < 7) for (let u = u0 + (i % 2 ? .55 : 1.1); u < u1 - .1; u += 1.1) if (!holes.some(([a, b, m, n]) => u > a - .05 && u < b + .05 && h + .3 > m && h < n)) q(u - .017, u + .017, h + .035, h + .375); }
  };
  // vikýř na střeše se sklonem k: čelo v hloubce f, s = měřítko
  const dormer = (u, f, k, s = 1) => {
    const r = E + k * (.4 - f), a = .6 * s, h = r + 1.6 * s, b = a + .24 * s, g = h + b * .85, hb = h - .06, K0 = f - (h - r) / k;
    K.prism([[u - a, r - .15], [u + a, r - .15], [u + a, h], [u, h + a * .85], [u - a, h]], [rect(u, r + .35 * s, .68 * s, 1.1 * s)], f - .16, f, pl); K.glass(u, r + .33 * s, .72 * s, 1.14 * s, f - .1, 0, (u * .37) % 1, 2);
    K.box(u - b, u + b, f, f + .16, h - .1, h + .03, pl); K.box(u - .45 * s, u + .45 * s, f, f + .09, r + .24 * s, r + .35 * s, pl);
    for (const e of [-1, 1]) { K.tri(K.w(u + e * a, f, r - .15), K.w(u + e * a, f, h), K.w(u + e * a, K0, h), K.n(e, 0, 0), pl); slope(K, [[u + e * b, f + .22, hb], [u, f + .22, g], [u, f - (g - r) / k, g], [u + e * b, f - (hb - r) / k, hb]], ti, M.TILE);
      K.prism([[u, g], [u + e * b, hb], [u + e * b, hb - .1], [u, g - .13]], [], f, f + .21, gu, M.SHEET); }
  };
  const cornice = l => bands(K, 0, l, [[6.98, 7.08, .06], [7.08, 7.3, .1], [7.3, 7.46, .2], [7.46, 7.6, .32], [7.6, 7.69, .39]], t);
  // prosté stěny: dvě řady oken, sokl, římsy
  const plain = (l, us, door = []) => {
    const lo = us.map((u, i) => door.includes(i) ? {u, y: 0, w: 1.5, h: 2.7, r: .6, t: 2, m: 2} : {u, y: 1, w: 1.1, h: 1.5, t: 0}), up = us.map(u => ({u, y: 4.6, w: 1.1, h: 1.8, t: 0})); face(K, l, E, [...lo, ...up], O);
    for (const q of [...lo, ...up]) trim(K, q, t, {f: .12, sill: q.y ? 1 : 0}); let a = 0; for (const [m, i] of [...door.map(i => [us[i], i]), [l + .75, -1]]) { if (m - .75 > a) K.box(a, m - .75, 0, .06, -1.5, .66, so, 0); a = m + .75; }
    bands(K, 0, l, [[3.5, 3.62, .07], [3.62, 3.74, .14]], t); cornice(l);
  };
  const row = (l, n, m = 1.9) => Array.from({length: n}, (_, i) => n == 1 ? l / 2 : m + (l - 2 * m) * i / (n - 1));

  // ---- severní průčelí do ulice podle fotografií: 3 + 4 + 3 osy, dva vchody
  F(0, 0, L, 0);
  { const up = [-17.1, -13.35, -9.45, -5.15, -1.95, 1.95, 5.15, 9.45, 13.35, 17.1].map(s => ({u: C + s, y: 4.6, w: 1.18, h: 1.85, t: 0, m: 2}));
    const lo = up.map((q, i) => i == 2 || i == 7 ? {u: q.u, y: 0, w: 1.75, h: 2.95, r: .75, t: 3, m: 2} : {u: q.u, y: 1.02, w: 1.12, h: 1.5, t: 0, m: 2});
    face(K, L, E, [...lo, ...up], O);
    // mělce vystouplá pole; kolem vchodů obcházejí oblouk
    const gate = (u, y, w, h, r) => { const [a, b, ...q] = arch(u, y, w, h - y, r, 12); return [a, ...q.reverse(), b]; };
    for (const [a, b] of [[0, 5.1], [7.55, 13.05]].flatMap(([a, b]) => [[a, b], [L - b, L - a]])) { const iq = q => q.u > a && q.u < b, R = q => rect(q.u, q.y, q.w, q.h), o = lo.filter(q => iq(q) && q.r).flatMap(q => gate(q.u, .7, 2, 2.2, .88)); K.prism([[a, .7], ...o, [b, .7], [b, 3.42], [a, 3.42]], lo.filter(q => iq(q) && !q.r).map(R), 0, .03, c); K.prism([[a, 3.75], [b, 3.75], [b, 6.95], [a, 6.95]], up.filter(iq).map(R), 0, .03, li); }
    for (const e of [-1, 1]) { const at = (a, b) => [C + e * a, C + e * b].sort((x, y) => x - y), D = C + e * 9.45, Q = C + e * 17.1;
      joints(...at(6.6, 12.1), [[D - 1.1, D + 1.1, 0, 3.6]]); joints(...at(14.55, 19.6), [[Q - .75, Q + .75, .9, 2.65], [Q - .62, Q + .62, 2.5, 3.5]]);
      // vchod: dřevěná vrata, klenák, konzoly
      K.box(D - .87, D + .87, -.3, -.14, 0, 2.16, br, M.WOOD); K.box(D - .87, D + .87, -.3, -.1, 2.16, 2.27, br, M.WOOD); K.box(D - .03, D + .03, -.14, -.1, 0, 2.16, dk); for (const v of [-.44, .44]) for (const [a, b] of [[.25, .95], [1.1, 1.95]]) K.box(D + v - .28, D + v + .28, -.14, -.11, a, b, hex(0x5a382a), M.WOOD);
      K.prism([[D - 1.03, 0], ...gate(D, 0, 1.75, 2.2, .75), [D + 1.03, 0], ...arch(D, 0, 2.06, 2.2, .9, 12).slice(2)], [], 0, .1, li); K.prism([[D - .15, 2.92], [D + .15, 2.92], [D + .22, 3.42], [D - .22, 3.42]], [], 0, .18, t);
      for (const v of [-1.1, 1.1]) { K.box(D + v - .11, D + v + .11, 0, .16, 2.75, 3.42, t); K.box(D + v - .15, D + v + .15, 0, .22, 3.28, 3.42, t); }
      // krajní okno má vějíř klenáků
      K.prism([[Q - .22, 2.62], [Q + .22, 2.62], [Q + .58, 3.42], [Q - .58, 3.42]], [], 0, .07, li); K.box(Q - .75, Q + .75, 0, .1, 2.52, 2.64, t); }
    // šambrány; trojúhelníkové frontony nad osami podle snímku
    lo.forEach((q, i) => { if (!q.y) return; trim(K, q, t, {f: .1}); if ([1, 3, 4, 8].includes(i)) { const y = 2.78; K.box(q.u - .92, q.u + .92, 0, .2, y, y + .1, t); K.prism([[q.u - .92, y + .1], [q.u + .92, y + .1], [q.u, y + .44]], [], 0, .16, t); for (const e of [-.72, .72]) K.box(q.u + e - .09, q.u + e + .09, 0, .13, y - .16, y, t); } });
    up.forEach((q, i) => { trim(K, q, t, {f: .13, sill: 0}); K.box(q.u - .82, q.u + .82, 0, .1, q.y + q.h + .13, q.y + q.h + .2, t); if (i < 3 || i > 6) { K.box(q.u - .88, q.u + .88, 0, .18, 4.46, 4.6, t); for (const e of [-.68, .68]) K.box(q.u + e - .07, q.u + e + .07, 0, .1, 4.34, 4.46, t); } });
    // sokl mezi vchody, kordonová římsa, pás s nápisem, korunní římsa
    for (const [a, b] of [[0, C - 10.4], [C - 8.5, C + 8.5], [C + 10.4, L]]) K.box(a, b, 0, .07, -1.5, .7, so); for (const e of [-9.45, 9.45]) K.box(C + e - .9, C + e + .9, -.3, .1, -1.5, .04, dk, M.STONE);
    bands(K, 0, L, [[3.42, 3.52, .09], [3.52, 3.66, .2], [3.66, 3.72, .26]], t); K.box(C - 6.6, C + 6.6, 0, .05, 3.72, 4.42, li); K.box(C - 6.7, C + 6.7, 0, .15, 4.42, 4.54, t); cornice(L);
    for (let u = C - 6.6; u < C + 6.6; u += .24) K.box(u, u + .12, .08, .15, 7.16, 7.28, t, 0, false);
    { const s = .34, w = s * .62, p = s * .92, u = C + 1.68, str = 'HOSTINEC U ZELENE RATOLESTI', x = u - (str.length * p - (p - w)) / 2 + 16 * p + w / 2, bk = hex(0x20241f); text(K, u, 3.89, s, str, .06, bk, 0); K.prism([[x - .02, 4.27], [x + .04, 4.26], [x + .11, 4.36], [x + .04, 4.37]], [], .06, .11, bk); }
    // vývěsní tabule v hnědých rámech
    for (const [s, w, a] of [[-18.55, .8, 0x3f6f68], [-11.6, 1.15, 0xa8a48e], [-7.4, 1.15, 0x5b7f96], [-3.5, .9, 0xb3a68f], [.72, .95, 0x4b3f2c], [3.5, .95, 0x3f7f78], [7.45, 1.15, 0x33201b], [11.35, 1.1, 0x6b4436], [18.55, .85, 0xb4ada0]]) { const u = C + s; K.box(u - w / 2, u + w / 2, 0, .12, .98, 2.68, br, M.WOOD); K.box(u - w / 2 + .11, u + w / 2 - .11, .12, .13, 1.12, 2.54, hex(a)); }
    // svody
    for (const u of [C + .1, L - .12]) { K.box(u - .06, u + .06, .08, .2, .3, 7.3, gu, M.SHEET); K.box(u - .14, u + .14, .06, .3, 7.2, 7.5, gu, M.SHEET); }
    const k = (H - E) / 7.6; for (const u of [C - 9.6, C + .2, C + 9.4]) dormer(u, -.75, k); }

  // ---- ostatní strany (okna odhadem, hmota a vikýře podle snímku a výškopisu)
  const w = [[L, 0], [39.5, -45.4], [-.4, -50.1], [-2, -38.6], [6, -37.6], [6.3, -39.8], [28.8, -37.1], [30, -35.4], [30, -13.4], [26.1, -13.4], [26.1, -15.2], [13.4, -15.2], [13.4, -13.4], [0, -13.4], [0, 0]];
  const n = [12, 11, 3, 2, 0, 6, 0, 6, 1, 0, 3, 0, 4, 3], kw = (W - E) / 5.1;
  along(F, w, (l, i) => { const us = n[i] ? row(l, n[i]) : []; plain(l, us, i == 5 ? [1, 4] : i == 7 ? [3] : i == 10 ? [1] : []);
    if (i == 0) for (let j = 0; j < 10; j++) dormer(6.5 + j * 3.6, -.15, kw, .7);
    if (i == 1) for (const u of [5, 9.5, 14, 18.7, 23.4, 27.7, 32]) dormer(u, -.6, .8, .95);
    if (i == 5) for (const u of [4.5, 9.2, 14, 18.5]) dormer(u, -.5, .78, .8);
    if (i == 7) for (const u of [6.2, 9.6, 13]) dormer(u, -.9, kw, 1.05);
    if (i == 12) for (const u of [2.6, 6.6]) dormer(u + 1.2, -.7, .92, .8);
    if (i == 10) for (const u of [2.6, 9]) dormer(u, -.7, .6, .8); });

  // ---- střechy: vyšší severní křídlo s valbou, západní a jižní křídlo do rohu
  F(0, 0, L, 0); const T = p => slope(K, p, ti, M.TILE), G = (x, y, h) => [...loc(x, y), h];
  const e0 = [-.45, .45, E], e1 = [39.8, .45, E], e2 = [-.45, -13.85, E], Q = [7.6, -7.2, H], P = [32.2, -7.2, H], D = [34.7, -9.36, W], V = [29.6, -13.85, E], R1 = [34.7, loc(-316, 305.6)[1], W], R2 = G(-288, 305.6, W), C1 = [40, -45.9, E], C2 = G(-280.9, 300.4, E), C3 = G(-280.7, 312.9, E), C4 = [29.6, loc(-311.5, 310.8)[1], E], g = G(-289.6, 312.9, E), g1 = G(-289.6, 310.8, E);
  T([e0, e1, P, Q]); T([e0, Q, e2]); T([Q, P, D, V, e2]); T([P, e1, D]); T([e1, C1, R1, D]); T([D, R1, C4, V]); T([C1, C2, R2, R1]); T([C2, C3, R2]); T([R1, R2, g1, C4]); T([R2, C3, g]); T([R2, g, g1]);
  { const h = H - 3.3 * (H - E) / 6.65; T([[12.9, -10.5, h], [26.6, -10.5, h], [26.6, -15.65, E], [12.9, -15.65, E]]); for (const [u, s] of [[12.9, -1], [26.6, 1]]) K.tri(K.w(u, -10.5, h), K.w(u, -15.65, E), K.w(u, -13.85, E), K.n(s, 0, 0), c); }
  for (const [a, b] of [[Q, P], [Q, e0], [Q, e2], [P, e1], [P, D], [D, R1], [R1, R2], [R1, C1], [R2, C2], [R2, C3]]) K.limb(a, b, .13, .13, ti, 0, 5);
  // žlab nad ulicí a bílé komíny na hřebeni
  K.box(-.45, 39.8, .4, .54, E - .12, E - .01, gu, M.SHEET);
  for (const [u, a, h] of [[9.7, .42, 15.1], [18.6, .36, 15], [26.4, .3, 14.5], [30.2, .5, 14.45]]) { K.box(u - a, u + a, -7.9, -7.35, 12.4, h, pp); K.box(u - a - .06, u + a + .06, -7.96, -7.29, h, h + .1, gu); }
}

export default [[S, ratolest]];
