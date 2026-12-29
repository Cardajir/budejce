// Děkanství u Černé věže (dvě křídla s branou), dům Kanovnická 2 s arkýřem, dřevěná socha Přemysla Otakara II. a kamenné pítko.
// Průčelí, jižní zeď děkanství a severní zeď Kanovnické 2 jsou podle fotografií, výšky podle výškopisu; severní zeď děkanství, dvorní stěny a přesné místo pítka jsou odhad.
import {M, hex, mix, arch, rect, face, slope, hip} from '../kit.js';

const box4 = (K, u0, u1, d0, d1, h0, h1, c, k = 0) => K.box(u0, u1, d0, d1, h0, h1, c, k, false);
// terakotová váza
const urn = (K, u, d, h, s, c) => K.lathe(u, d, h, [[.42, 0], [.4, .2], [.2, .32], [.54, .95], [.46, 1.25], [.25, 1.45], [0, 1.5]].map(q => [q[0] * s, q[1] * s]), 8, c, M.STONE);
const RED = hex(0x7b5342), DK = hex(0x3b2c26), WD = hex(0x5b3524);
// okno děkanství: rám, pole nad oknem s vpadlou výplní, římsa a parapet
function orn(K, {u, y, w, h}, t, fill, sill = 1) {
  const a = w / 2, z = y + h; K.prism([[u - a - .2, y - .04], [u + a + .2, y - .04], [u + a + .2, z + .52], [u - a - .2, z + .52]], [rect(u, y, w, h)], 0, .05, t);
  if (fill) box4(K, u - a - .02, u + a + .02, .05, .065, z + .2, z + .42, fill); K.box(u - a - .3, u + a + .3, 0, .2, z + .52, z + .64, t); if (sill) box4(K, u - a - .26, u + a + .26, 0, .15, y - .16, y - .04, t);
}
// ---------- děkanství
const DE = {A: [132.75, 107.5], u: [-.098, -.9952], box: [-2, 20, -32, -18], at: [2, 10, 18], solid: []};
const q = u => [DE.A[0] + DE.u[0] * u, DE.A[1] + DE.u[1] * u], P = [q(0), q(8.8), [151.8, 97.6], [181.2, 96.7], [182.5, 103.5], [147.8, 107.4]], Q = [q(11.3), q(19.9), [178.5, 80.4], [179.8, 88.9]];
const GR = hex(0x9fa88f), GT = hex(0x808a70), GB = hex(0x848e74), GL = hex(0xb7bfa8), BL = hex(0xa3afae), BT = hex(0x7b8482), TC = hex(0x93604a), SL = hex(0x484a4c), YD = hex(0xa58c7a);
const row = (L, s, o) => Array.from({length: Math.floor((L - 1.6) / s) + 1}, (_, i, n = Math.floor((L - 1.6) / s)) => ({u: (L - n * s) / 2 + i * s, ...o}));
function deanery(K, z) {
  const F = (a, b) => K.frame(...a, ...b, z), W = {w: 1.15, h: 1.85, y: 5.7, t: 0};
  // přízemí obou domů a brána mezi nimi tvoří jednu bosovanou zeď
  let L = F(q(0), q(19.9)); const E = ([x, y], k) => [x + k * .989, y - k * .15]; const gate = [10.05, -.2, 2.5, 2.65, 1.25], ho = [{u: 1.6, y: 1, w: 1.3, h: 2.35, t: 1}, {u: 6.55, y: 1, w: 1.3, h: 2.35, t: 1}, {u: 4.1, y: .1, w: 1.15, h: 3, t: 5}, ...[13, 15.5, 18].map(u => ({u, y: 1.65, w: 1.15, h: 2.1, t: 0}))];
  K.prism([[0, -1.5], [L, -1.5], [L, 5], [0, 5]], [arch(...gate, 12), ...ho.map(o => rect(o.u, o.y, o.w, o.h))], -.32, 0, GB, M.BOSS, GB, true); for (const o of ho) K.glass(o.u, o.y - .04, o.w + .08, o.h + .08, -.2, o.t, .3, 2);
  K.prism(arch(gate[0], gate[1], 2.6, 2.65, 1.3, 12), [], -.3, -.24, DK, M.WOOD, null, true); box4(K, 10.02, 10.08, -.24, -.21, 0, 3.6, WD, M.WOOD);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9, p = (r, e) => [10.05 + Math.cos(a + e) * r, 2.45 + Math.sin(a + e) * r]; K.prism([p(1.29, -.14), p(1.8, -.12), p(1.8, .12), p(1.29, .14)], [], 0, .05, GB); }
  for (const u of [1.6, 6.55]) { box4(K, u - .75, u + .75, 0, .06, 3.35, 3.45, WD, M.WOOD); box4(K, u - .75, u + .75, 0, .05, .92, 1, WD, M.WOOD); for (const e of [-1, 1]) box4(K, u + e * .7 - .05, u + e * .7 + .05, 0, .05, 1, 3.35, WD, M.WOOD); box4(K, u - .6, u + .6, -.19, -.16, 2.8, 3.33, hex(0xc4c6c4)); }
  K.box(2.4, 6.2, 0, .12, 4.02, 4.72, hex(0x7c1f28)); box4(K, 2.5, 6.1, .12, .13, 4.1, 4.64, hex(0x8c2530)); K.box(3.5, 4.7, -.1, .35, -.4, .1, hex(0x99968e), M.STONE);
  for (const o of ho.slice(3)) { box4(K, o.u - .66, o.u + .66, 0, .02, o.y - .05, o.y + o.h + .06, GL); K.glass(o.u, o.y, o.w, o.h, .03, 0, .6, 2); box4(K, o.u - .7, o.u + .7, 0, .04, .72, 1.18, GT); box4(K, o.u - .55, o.u + .55, .04, .055, .82, 1.08, GL); } K.box(11.45, L, 0, .12, 1.36, 1.52, GT);
  K.box(0, L, 0, .1, 4.62, 4.72, GT); K.box(0, L, 0, .16, 4.86, 5, GT); slope(K, [[-.05, .32, 4.98], [L + .05, .32, 4.98], [L + .05, 0, 5.2], [-.05, 0, 5.2]], TC, M.TILE); slope(K, [[8.8, -.45, 4.95], [11.3, -.45, 4.95], [11.3, 0, 5.2], [8.8, 0, 5.2]], TC, M.TILE); box4(K, -.05, L + .05, .28, .32, 4.92, 4.99, TC, M.TILE);
  // levý dům: patro a volutový štít
  let w3 = [2.1, 4.4, 6.75].map(u => ({u, ...W})), pr = (a, b, h0, h1, ws, c) => { K.prism([[a, h0], [b, h0], [b, h1], [a, h1]], ws.map(o => rect(o.u, o.y, o.w, o.h)), -.32, 0, c, 0, hex(0xb9bab4)); for (const o of ws) K.glass(o.u, o.y - .04, o.w + .08, o.h + .08, -.1, 0, o.u * .37 % 1, 2); };
  pr(0, 8.8, 5, 8.55, w3, GR); for (const o of w3) orn(K, o, GT, GL, 0); K.box(-.05, 8.85, 0, .12, 8.4, 8.55, GT); K.box(-.12, 8.92, -.1, .3, 8.55, 8.68, GT); slope(K, [[-.15, .36, 8.66], [8.95, .36, 8.66], [8.95, 0, 8.85], [-.15, 0, 8.85]], TC, M.TILE);
  const hf = [[4.05, 8.6], [4.05, 9.62], [3.55, 9.66], [3.05, 9.86], [2.65, 10.25], [2.38, 10.8], [2.25, 11.4], [2.2, 12.45]], G = [...hf.map(([a, h]) => [4.4 + a, h]), ...hf.slice().reverse().map(([a, h]) => [4.4 - a, h])], gw = {u: 4.4, y: 9.9, w: .8, h: 1.5};
  K.prism(G, [rect(gw.u, gw.y, gw.w, gw.h)], -.4, 0, GR, 0, GR, true); K.glass(gw.u, gw.y - .04, .88, 1.58, -.12, 0, .4, 1); orn(K, gw, GT, GL, 0);
  K.box(.35, 8.45, 0, .1, 9.56, 9.7, GT); for (const e of [-1, 1]) { const x = v => 4.4 + e * v, b = (a, c, ...r) => box4(K, Math.min(x(a), x(c)), Math.max(x(a), x(c)), ...r); b(1.35, 1.95, 0, .1, 9.7, 12.1, GT); b(1.28, 2.02, 0, .15, 11.75, 11.85, GT); b(1.28, 2.02, 0, .15, 9.7, 9.9, GT); b(1.35, 1.95, 0, .08, 8.7, 9.56, GT); b(2.25, 3.75, 0, .04, 8.98, 9.4, GL);
    K.prism(arch(x(3.0), 9.98, .74, .001, .37, 7).slice(2).concat(arch(x(3.0), 9.98, .74, .001, -.37, 7).slice(2).reverse()), [], 0, .07, GT); box4(K, x(3.0) - .1, x(3.0) + .1, .07, .12, 9.88, 10.08, GR);
    for (let i = 2; i < hf.length - 1; i++) { const [a, h] = hf[i], [c, g] = hf[i + 1], l = Math.hypot(c - a, g - h), n = (g - h) / l * .1, m = (a - c) / l * .1; K.prism([[x(a), h], [x(c), g], [x(c + n), g + m], [x(a + n), h + m]], [], -.42, .08, GT); }
    urn(K, x(3.72), -.2, 9.62, .52, TC); }
  box4(K, 3.4, 5.4, 0, .04, 8.98, 9.4, GL); K.box(1.95, 6.85, -.45, .22, 12.4, 12.56, GT); K.prism(arch(4.4, 12.56, 4.7, 0, 1.0, 14).slice(2), [], -.4, .02, GR, 0, null, true); K.prism(arch(4.4, 12.56, 4.9, .02, 1.08, 14), [arch(4.4, 12.6, 4.1, 0, .72, 12).slice(2)], -.4, .16, GT); K.prism([...arch(4.4, 12.56, 5.2, .02, 1.24, 14).slice(2), ...arch(4.4, 12.56, 4.9, .02, 1.08, 14).slice(2).reverse()], [], -.5, .26, TC, M.TILE, null, true); urn(K, 4.4, -.15, 13.72, .5, TC);
  // pravý dům: patro
  w3 = [13, 15.5, 18].map(u => ({u, ...W})); pr(11.3, L, 5, 8.3, w3, GR); for (const o of w3) orn(K, o, GT, GL, 0); K.box(11.25, L + .05, 0, .14, 8.14, 8.3, GT);
  // jižní zeď do zahrady: přízemí bez oken, dvoje dveře, šedý pás, okna patra po 2,95 m
  L = F(E(Q[1], .02), Q[2]); const s = Array.from({length: 16}, (_, i) => ({u: 2.05 + i * 2.95, ...W})), dv = [33.35, 45.1].map(u => ({u, y: -.1, w: 1.05, h: 2.65, t: 2})); K.prism([[0, -1.5], [L, -1.5], [L, 8.3], [0, 8.3]], [...s, ...dv].map(o => rect(o.u, o.y, o.w, o.h)), -.32, 0, BL, 0, BL); for (const o of s) { K.glass(o.u, o.y - .04, o.w + .08, o.h + .08, -.1, 0, o.u * .29 % 1, 2); orn(K, o, BT, 0); }
  for (const o of dv) { K.glass(o.u, o.y, o.w + .06, o.h + .04, -.24, 3, .3, 0); box4(K, o.u - .52, o.u + .52, -.23, -.18, -.1, 2.55, WD, M.WOOD); for (const h of [.25, 1, 1.75]) box4(K, o.u - .34, o.u + .34, -.18, -.15, h, h + .6, mix(WD, [0, 0, 0], .2), M.WOOD); K.prism([[o.u - .72, -.1], [o.u + .72, -.1], [o.u + .72, 2.8], [o.u - .72, 2.8]], [rect(o.u, -.1, 1.05, 2.65)], 0, .06, BT); box4(K, o.u - .78, o.u + .78, 0, .12, 2.8, 2.9, BT); }
  K.box(0, L, 0, .05, 4.72, 5.1, BT); K.box(0, L, 0, .12, 7.98, 8.12, BT); K.box(-.05, L, 0, .28, 8.12, 8.3, BT); for (const u of [21.5, 35.7]) K.lathe(u, .14, -.3, [[.06, 0], [.06, 8.4]], 6, WD, M.SHEET); for (const [a, b] of [[33.9, 44.5], [45.65, L]]) box4(K, a, b, 0, .015, -.5, .28, hex(0xb9bdbb));
  // střecha pravého domu: vpředu břidlicová valba, dál tašky
  const e = .45, h = 8.22, R = 10.65, m = -4.3, D = -8.6, c = 11.8; slope(K, [[-e, e, h], [c, e, h], [c, m, R], [4.4, m, R]], SL, M.SLATE); slope(K, [[-e, D - e, h], [c, D - e, h], [c, m, R], [4.4, m, R]], SL, M.SLATE); slope(K, [[-e, e, h], [-e, D - e, h], [4.4, m, R]], SL, M.SLATE);
  slope(K, [[c, e, h], [L, e, h], [L, m, R], [c, m, R]], RED, M.TILE); slope(K, [[c, D - e, h], [L, D - e, h], [L, m, R], [c, m, R]], RED, M.TILE); box4(K, 4.4, L, m - .12, m + .12, R - .06, R + .08, RED, M.TILE); box4(K, -e, L, e - .04, e + .08, h - .1, h + .02, DK, M.SHEET); K.box(-e, L, 0, e, h - .14, h - .08, BT); K.box(-e, L, D - e, D, h - .14, h - .08, BT); K.box(-e, 0, D, 0, h - .14, h - .08, GT); box4(K, -e - .08, -e + .04, D - e, e, h - .1, h + .02, DK, M.SHEET);
  for (const [u, d] of [[17.5, -6.9], [26.8, -6.6], [38.4, -6.3]]) K.box(u - .45, u + .45, d - .3, d + .3, 8.8, 11.3, hex(0xb0aca2), 0); K.lathe(5, m, R - .1, [[.03, 0], [.03, 3]], 5, DK, M.SHEET); for (const [y, a] of [[1.7, .8], [2.2, .6], [2.7, .4]]) K.box(5 - a, 5 + a, m - .015, m + .015, R + y, R + y + .03, DK, M.SHEET);
  // severní a dvorní zdi
  for (const [a, b, cl, s, hh, full] of [[P[5], P[0], GR, 3.5, 8.5, 1], [P[4], P[5], GR, 3.5, 8.5, 1], [E(P[1], .36), P[2], YD, 5.2, 8.5, 0], [P[2], P[3], YD, 5.2, 8.5, 0], [Q[3], E(Q[0], .36), YD, 5.2, 8.3, 0]]) {
    const l = F(a, b), up = row(l, s, W), lo = row(l, s, {w: 1, h: 1.45, y: 1.75, t: 0}); if (full) { face(K, l, 5, lo, {c: GB, k: M.BOSS, rev: GB}); pr(0, l, 5, hh, up, GR); for (const o of up) orn(K, o, GT, GL, 0); K.box(0, l, 0, .14, 4.86, 5.02, GT); K.box(0, l, 0, .22, hh - .2, hh, GT); } else face(K, l, hh, [...up, ...lo], {c: cl, k: 0, rev: cl}); }
  // střecha levého domu: hřeben sleduje zalomený půdorys
  K.frame(0, 0, 1, 0, z); const g = (p, h, o = 0) => [p[0], -p[1] - o, h], A = [133.1, 103.1], B = [149, 102.4], C = [181.8, 100.1], N = 8.18, S = 12.5; const w0 = [133.1, 107.5], s0 = [132.3, 98.72];
  for (const p of [[g(w0, N, -.4), g(P[5], N, -.4), g(B, S), g(A, S)], [g(P[5], N, -.4), g(P[4], N, -.4), g(C, S), g(B, S)], [g(s0, N, .4), g(P[2], N, .4), g(B, S), g(A, S)], [g(P[2], N, .4), g(P[3], N, .4), g(C, S), g(B, S)]]) slope(K, p, RED, M.TILE);
  for (const [a, b] of [[P[5], w0], [P[4], P[5]], [s0, P[2]], [P[2], P[3]]]) { const l = F(a, b); box4(K, 0, l, .3, .44, N - .1, N + .03, DK, M.SHEET); } for (const [x, y] of [[139.6, 105.3], [161.2, 103.1], [150, 100.6]]) { K.frame(x, y, x + 1, y - .1, z); K.box(-.4, .4, -.3, .3, 9.5, 13.1, hex(0xa39c90)); }
}

// ---------- Kanovnická 2 (čp. 76): severní zeď a střecha, průčelí do náměstí kreslí square.js
const KA = {A: [122.91, 26.06], u: [-.9905, .1379], box: [12, 16, -5, -2], at: [2, 12, 24], solid: []};
const OC = hex(0xb99b69), RT = hex(0x8a5a45), WH = hex(0xc9c6bc), GY = hex(0x8f8a80), BR = hex(0x6b3c24);
function canon(K, z) {
  const L = 27.56, H = 7.95; K.frame(...KA.A, KA.A[0] + KA.u[0], KA.A[1] + KA.u[1], z);
  // horní okna [osa, šířka, výška, parapet, okraj rámu do stran, nahoru a dolů]
  const up = [[1.05, .85, 1.7, 4.3, .5, .3], [4.05, .95, 1.75, 4.25, .55, .35], [8.1, 1, 1.75, 4.2, .6, .45], [17.5, 1.02, 1.75, 4.15, .62, .45], [21.95, 1.02, 1.75, 4.15, .62, .45], [25.75, 1.02, 1.75, 4.15, .62, .45], [14.2, .52, .95, 5.15, .27, .27], [13, .52, .95, 2.4, .35, .3]], up5 = up.map(([u, w, h, y]) => ({u, y, w, h, t: 5, m: w > .6 ? 2 : 1}));
  const lo = [{u: 1.05, y: .55, w: 1.15, h: 1.7, r: .5, t: 1, m: 1}, {u: 3.45, y: 0, w: 1.2, h: 2.35, r: .55, t: 2}, {u: 6.55, y: 0, w: 1.65, h: 2.35, r: .6, t: 3, dr: 1}, {u: 10.9, y: 0, w: 1.12, h: 2.6, r: .5, t: 3, dr: 1}, {u: 17.55, y: .55, w: 1.45, h: 1.8, r: .4, t: 1, m: 1}, {u: 21.75, y: .55, w: 1.45, h: 1.8, r: .4, t: 1, m: 1}];
  const ga = (a, b, r) => arch(L - 1.95, -1.2, 2.66 + a, 3.17 + b, 1.13 + r, 12);
  K.prism([[0, -1.5], [L, -1.5], [L, H], [0, H]], [...up5.map(o => rect(o.u, o.y, o.w, o.h)), ...lo.map(o => arch(o.u, o.y, o.w, o.h - o.r, o.r, 8)), ga(0, 0, 0)], -.25, 0, OC, 0, WH);
  for (const o of [...up5, ...lo]) K.glass(o.u, o.y - .04, o.w + .08, o.h + .08, -.18, o.t, o.u * .31 % 1, o.m ?? 1);
  up.forEach(([u, w, h, y, a, b], i) => { K.prism(rect(u, y - b, w + a * 2, h + b * 2), [rect(u, y, w, h)], 0, .025, WH); if (i > 5 || i < 1) return; const z = y + h + b, l = w / 2 + a; K.prism([[u - l + .04, z], [u + l - .04, z], [u + l + .1, z + .2], [u - l - .1, z + .2]], [], 0, .06, WH); for (let k = 0; k < 6; k++) { const x = u - l + (k + .5) * l * 2 / 6; K.prism([[x - .1, z + .04], [x + .1, z + .04], [x, z + .15]], [], .06, .07, GY); } });
  for (const o of lo) { K.prism(arch(o.u, o.y - (o.y ? .16 : .3), o.w + .34, o.h - o.r + (o.y ? .16 : .3), o.r + .17, 8), [arch(o.u, o.y, o.w, o.h - o.r, o.r, 8)], 0, .03, o.u == 6.55 ? OC : WH); if (o.dr) { K.prism(arch(o.u, -.1, o.w + .04, o.h - o.r + .1, o.r + .02, 8), [], -.17, -.12, BR, M.WOOD); box4(K, o.u - .02, o.u + .02, -.12, -.1, 0, o.h - .1, DK, M.WOOD); } }
  K.prism(arch(6.55, 1.75, 1.95, .02, .78, 8).slice(2), [arch(6.55, 1.7, 1.62, .02, .62, 8).slice(2).map(([u, h]) => [u, h + .04])], .03, .1, GY); K.glass(10.9, 1.15, .28, .6, -.11, 3, .2, 0);
  // arkýř nad dveřmi na kamenných krakorcích
  K.box(9.8, 12, 0, .62, 3.3, 6.95, OC); K.prism([[9.8, 3.3], [9.8, 2.95], [10.05, 2.95], ...arch(10.9, 2.9, 1.7, .001, .36, 8).slice(2).reverse(), [12, 2.95], [12, 3.3]], [], 0, .62, OC); for (const u of [9.8, 11.72]) { K.box(u, u + .28, 0, .55, 2.62, 2.95, GY, M.STONE); K.box(u, u + .28, 0, .3, 2.35, 2.62, GY, M.STONE); }
  K.prism(rect(10.9, 4.0, 1.75, 2.6), [rect(10.9, 4.35, 1.05, 1.75)], .62, .65, WH); K.glass(10.9, 4.35, 1.05, 1.75, .64, 5, .7, 2); box4(K, 10.4, 11.4, .62, .65, 3.42, 3.82, WH); for (const [a, b] of [[10.5, 10.54], [10.72, 10.86], [10.95, 11.09], [11.18, 11.3]]) box4(K, a, b, .65, .66, 3.5, 3.74, GY); K.box(9.65, 12.15, 0, .74, 6.95, 7.12, WH); slope(K, [[9.55, .84, 7.1], [12.25, .84, 7.1], [11.75, 0, 7.6], [10.05, 0, 7.6]], hex(0x4c4d4e), M.SHEET); slope(K, [[9.55, .84, 7.1], [9.55, 0, 7.1], [10.05, 0, 7.6]], hex(0x4c4d4e), M.SHEET); slope(K, [[12.25, .84, 7.1], [12.25, 0, 7.1], [11.75, 0, 7.6]], hex(0x4c4d4e), M.SHEET);
  // sgrafitový pás oblouku a nároží
  K.prism(ga(.72, 0, .36), [ga(0, 0, 0)], 0, .02, WH); for (let i = 0; i < 11; i++) { const a = Math.PI * (i + .5) / 11, p = (r, e) => [L - 1.95 + Math.cos(a + e) * (1.33 + r), 1.97 + Math.sin(a + e) * (1.13 + r)]; K.prism([p(.1, -.09), p(.27, -.08), p(.27, .08), p(.1, .09)], [], .02, .03, OC); }
  box4(K, L - .46, L, 0, .022, 3.4, H, WH); for (let i = 0; i < 11; i++) box4(K, L - (i % 2 ? .4 : .34), L - .08, .022, .032, 3.5 + i * .4, 3.76 + i * .4, i % 2 ? OC : GY); K.box(L - .5, L, 0, .1, -.6, 1.15, hex(0x7d776c), M.STONE);
  // fabion, taškové střechy s volskými oky
  K.quad(K.w(0, 0, 7.6), K.w(L - .1, 0, 7.6), K.w(L - .1, .42, 8.02), K.w(0, .42, 8.02), K.n(0, .7, -.7), WH); box4(K, 0, L - .1, .44, .56, 7.98, 8.1, DK, M.SHEET); hip(K, [-.1, L - .34, -7.15, .5], 8.02, 12.4, RT, M.TILE, 1.7); K.box(1.6, L - 2.1, -3.45, -3.2, 12.34, 12.48, RT, M.TILE);
  for (const u of [3, 12.6, 23.2]) { K.prism(arch(u, 8.75, 2.1, .001, .72, 10).slice(2), [], -1.4, .02, RT, M.TILE); K.prism(arch(u, 8.8, 1.45, .001, .5, 8).slice(2), [], 0, .04, DK, M.WOOD); K.quad(K.w(u - 1.5, .3, 8.32), K.w(u + 1.5, .3, 8.32), K.w(u + 1.05, .02, 8.76), K.w(u - 1.05, .02, 8.76), K.n(0, .84, .54), RT, M.TILE); }
  box4(K, .4, L - 1, .1, .14, 8.67, 8.75, WD, M.SHEET);   // zábrana proti sněhu
  // boky a zvýšená atika na nároží
  K.prism([[L - 2.9, 8], [L, 8], [L, 12.5], [L - .75, 12.5]], [], -.4, .02, OC, 0, null, true); box4(K, L - .4, L, .02, .04, 8, 12.3, WH); for (let i = 0; i < 10; i++) box4(K, L - .33, L - .08, .04, .05, 8.15 + i * .41, 8.4 + i * .41, i % 2 ? OC : GY); K.box(L - .9, L + .15, -.45, .16, 12.35, 12.6, WH);
  K.frame(95.6, 29.8, 94.7, 22.9, z); K.box(.1, 6.8, -.42, -.02, 11, 12.4, OC); K.box(-.05, 6.95, -.5, .22, 12.35, 12.6, WH); K.frame(122, 19.1, 122.9, 26, z); K.prism([[0, -1], [6.96, -1], [6.96, 8], [0, 8]], [], 0, .01, OC);
}

// ---------- dřevěná socha krále (místo z mapy)
const PO = {A: [150.7, 81.9], u: [.9885, -.1513], box: [0, .01, 0, .01], at: [0], solid: [[-.75, .75, -.75, .75]]};
function king(K, z) {
  const w = hex(0x8a5a38), l = hex(0xa87a52), d = hex(0x4a2f22), k = M.WOOD; K.frame(...PO.A, PO.A[0] + PO.u[0], PO.A[1] + PO.u[1], z - .12);
  for (let i = 0; i < 4; i++) K.box(-.76 + i * .385, -.4 + i * .385, -.76, .76, -.3, .3, d, k); K.lathe(0, 0, .3, [[.56, 0], [.57, .5], [.54, .58], [0, .58]], 16, l, k);
  // plášť, trup v kroužkové zbroji, hlava s vlasy a vousem
  K.limb([0, -.1, 1], [0, -.06, 1.85], .47, .42, l, k, 10); K.limb([-.25, -.04, 1.98], [.25, -.04, 1.98], .2, .2, l, k, 8); K.limb([0, .16, 1.3], [0, .17, 1.92], .3, .22, d, k, 8); K.lathe(0, .02, 2.08, [[.27, 0], [.29, .06], [.2, .13]], 10, d, k);
  K.ball(0, .04, 2.42, .165, w, k, 1.25, 9); K.ball(0, -.03, 2.45, .2, d, k, 1.15, 9); K.ball(0, .15, 2.31, .1, d, k, 1.2, 7); K.box(-.025, .025, .18, .235, 2.38, 2.47, w, k);
  // nohy, truhla s letopočtem, paže a meč
  for (const e of [-1, 1]) { K.limb([e * .2, .05, 1.2], [e * .37, .42, 1.3], .17, .15, w, k); K.limb([e * .37, .42, 1.3], [e * .36, .4, .92], .14, .12, w, k); K.limb([e * .36, .36, .93], [e * .36, .56, .92], .08, .07, d, k, 6); }
  K.box(-.28, .32, .12, .62, .86, 1.34, w, k); K.box(-.24, .28, .16, .58, 1.34, 1.44, d, k); for (const u of [-.14, -.03, .06]) K.ball(u, .42, 1.49, .065, w, k, 1, 6);
  K.limb([.34, 0, 1.92], [.42, .16, 1.62], .14, .11, l, k); K.limb([.42, .16, 1.62], [.16, .44, 1.52], .1, .07, w, k); K.limb([-.34, 0, 1.92], [-.44, .3, 1.78], .14, .11, l, k); K.limb([-.44, .3, 1.78], [-.43, .5, 2.16], .1, .08, w, k); K.ball(-.43, .53, 2.22, .1, w, k, 1, 7);
  K.box(-.49, -.37, .51, .56, .88, 2.02, w, k); K.box(-.57, -.29, .47, .6, 2.02, 2.1, d, k); K.box(-.46, -.4, .5, .56, 2.1, 2.36, d, k); K.ball(-.43, .53, 2.39, .06, d, k, 1, 6);
}

// ---------- kamenné pítko u katedrály: mísa na kouli, lomený oblouk a koule nahoře
const PI = {A: [123.4, 42.2], u: [-.66, .751], box: [0, .01, 0, .01], at: [0], solid: [[-.38, .38, -.38, .38]]};
function tap(K, z) {
  const c = hex(0x6e6459), k = M.STONE; K.frame(...PI.A, PI.A[0] + PI.u[0], PI.A[1] + PI.u[1], z - .12); K.box(-.5, .5, -.5, .5, -.3, .03, hex(0x6b6b6b), k); K.lathe(0, 0, .03, [[.33, 0], [.33, .2], [.29, .26], [0, .27]], 12, c, k); K.ball(0, 0, .47, .21, c, k, .9, 9);
  K.lathe(0, 0, .6, [[.12, 0], [.26, .06], [.34, .18], [.355, .29], [.37, .3], [.37, .35], [.31, .35], [.24, .27], [0, .25]], 12, c, k);
  const o = [[.35, 0], [.335, .3], [.27, .56], [.16, .76], [0, .84]], i = [[.2, 0], [.19, .2], [.13, .42], [0, .56]], f = (p, y) => [...p.map(([u, h]) => [u, h + y]), ...p.slice(0, -1).reverse().map(([u, h]) => [-u, h + y])]; K.prism(f(o, .92), [f(i, .921)], -.15, .15, c, k, null, true); K.ball(0, 0, 1.84, .1, c, k, 1, 8);
  const el = (a, b) => Array.from({length: 14}, (_, i) => [Math.cos(i / 7 * Math.PI) * a, 1.6 + Math.sin(i / 7 * Math.PI) * b]); K.prism(el(.085, .06), [], .15, .16, hex(0x33343a)); K.prism(el(.075, .05), [], .16, .165, hex(0xc4c4c0)); K.lathe(0, .02, .85, [[.02, 0], [.02, .12], [0, .14]], 8, hex(0x9a9c9e), M.SHEET);
}
// socha krále (PO, king) se přidá, až yard.js na stejném místě přestane kreslit obecnou sochu
export default [[PO, king], [DE, deanery], [KA, canon], [PI, tap]];
export {PO, king};
