// Lannova třída, severní strana: krémový dům č. 55 s lodžiemi a růžový č. 53 s arkýři; průčelí na jih, u běží od západu k východu
import {Kit, M, hex, mix, arch, rect, face, trim, bands, slope, site, along} from '../kit.js';

const dk = hex(0x2b2a2c), ir = hex(0x3a3536), wh = hex(0xc6c3bb), gr = hex(0x77767a), br = hex(0x87584a);
// komín s hlavou a anténa
const chim = (K, u, d, h0, h1) => { K.box(u - .5, u + .5, d - .4, d + .4, h0, h1, br, M.BRICK); K.box(u - .6, u + .6, d - .5, d + .5, h1, h1 + .14, gr, M.STONE); };
const aerial = (K, u, d, h, H) => { K.box(u - .025, u + .025, d - .025, d + .025, h, h + H, gr, M.SHEET, false); for (const [e, w] of [[.1, .5], [.45, .38], [.8, .26]]) K.box(u - w, u + w, d - .02, d + .02, h + H - e, h + H - e + .03, gr, M.SHEET, false); };
const dish = (K, u, d, h) => { K.box(u - .03, u + .03, 0, d, h - .03, h + .03, ir, M.SHEET); K.prism(Array.from({length: 14}, (_, i) => [u + Math.cos(i / 7 * Math.PI) * .4, h + Math.sin(i / 7 * Math.PI) * .45]), [], d, d + .07, wh, 0, null, true); K.box(u - .02, u + .02, d + .07, d + .45, h - .02, h + .02, ir, M.SHEET); };
// oválný vikýř ve střeše: čelo v hloubce d, spodek h
const eye = (K, u, d, h, roof, rim) => { K.prism(arch(u, h, 1.25, .35, .6, 10), [arch(u, h + .14, .85, .25, .4, 10)], d - .25, d, rim, M.SHEET); K.glass(u, h + .1, .9, .72, d - .14, 0, (u * .31) % 1, 2); K.prism(arch(u, h, 1.25, .35, .6, 10), [], d - 1.5, d - .26, roof, M.SHEET); K.prism(arch(u, h + .02, 1.5, .4, .7, 10), [arch(u, h + .02, 1.25, .34, .6, 10)], d - 1.4, d + .1, roof, M.SHEET); };
// nápis jako řádka drobných světlých znaků
const letters = (K, u0, u1, d, h, s, c) => { for (let u = u0, i = 0; u < u1; i++) { const w = s * (.35 + (i * 37 % 7) * .05); if (i % 8 != 7) K.box(u, u + w, d - .01, d, h, h + s * (i % 5 ? .75 : 1.1), c, 0, false); u += w + s * .17; } };

// ---------- krémový dům č. 55
const C = {A: [872.7, 14.2], u: [.9664, .2569], box: [6, 13, -8, -3], at: [3, 10, 17], solid: []};
function cream(K, z) {
  const F = site(K, C, z), L = 19.87, H = 16, c = hex(0xc4b49c), c2 = hex(0xb5a28c), fr = hex(0x9d8272), st = hex(0xb3a795), red = hex(0x8d3f2c), navy = hex(0x1d2440), a = 3.55, b = 15.6, sills = [6.35, 9.55, 12.75], O = {c, k: 0, rev: c2, h0: 4.6};
  F(0, 0, L, 0);
  // střed se třemi dvojokny, nepatrně předsazený
  const q = [5.55, 9.5, 13.55].flatMap(u => sills.map(y => ({u, y, w: 1.75, h: 1.75, t: 0, m: 2})));
  K.prism([[a, 4.6], [b, 4.6], [b, H], [a, H]], q.map(w => rect(w.u, w.y, w.w, w.h)), -.22, .08, c, 0, c2);
  q.forEach((w, i) => { K.glass(w.u, w.y - .04, w.w + .08, w.h + .08, -.12, 0, (i * .377) % 1, 2); K.box(w.u - .04, w.u + .04, -.12, -.08, w.y, w.y + w.h, wh, 0, false); for (const e of [-1, 1]) K.box(w.u + e * .94 - .06, w.u + e * .94 + .06, .08, .13, w.y, w.y + w.h + .12, fr, 0, false); K.box(w.u - .88, w.u + .88, .08, .13, w.y + w.h, w.y + w.h + .12, fr); K.box(w.u - 1.08, w.u + 1.08, .08, .25, w.y - .14, w.y, fr); });
  // krajní osy se zapuštěnými lodžiemi a plnými poprsnicemi
  for (const [u0, u1, m, w] of [[0, a, 1.85, 2.35], [b, L, 17.72, 2.85]]) {
    K.prism([[u0, 4.6], [u1, 4.6], [u1, H], [u0, H]], sills.map(y => rect(m, y - .45, w, 2.3)), -1.3, 0, c, 0, c2);
    sills.forEach((y, i) => { const h = y - .45; K.box(m - w / 2, m + w / 2, -1.45, -1.3, h, h + 2.3, c2); K.glass(m + .28, h + .06, 1.5, 2.05, -1.28, 0, (i * .29 + u0) % 1, 2); K.box(m - w / 2 - .02, m + w / 2 + .02, -.1, .08, h - .08, h, st);
      for (const e of [.42, .78]) K.box(m - w / 2, m + w / 2, -.06, -.02, h + e, h + e + .04, hex(0x6c3b36), M.SHEET); for (let u = m - w / 2 + .12; u < m + w / 2; u += .16) K.box(u - .012, u + .012, -.05, -.03, h, h + .8, hex(0x6c3b36), M.SHEET, false);
      K.prism(rect(m, h - 1.0, w + .1, .8), [rect(m, h - .9, w - .1, .6)], 0, .06, fr); K.box(m - w / 2 + .05, m + w / 2 - .05, 0, .02, h - .9, h - .3, c2, 0, false); });
    K.box(m - .5, m + .5, -.25, -.02, sills[0] - .45, sills[0] - .2, hex(0x4a5a34)); }
  dish(K, 2.55, .25, 10.7); dish(K, 16.7, .3, 11.1);
  // přízemí: kamenné pilíře, výkladce, vchody
  const sh = [{u: 1.3, y: 0, w: 1.95, h: 3.05, t: 2, m: 3}, {u: 4.55, y: .85, w: 3.05, h: 2.2, t: 1}, {u: 8.45, y: .85, w: 3.3, h: 2.2, t: 1}, {u: 12.75, y: .85, w: 3.7, h: 2.2, t: 1}];
  K.prism([[0, -1.5], [L, -1.5], [L, 4.6], [0, 4.6]], [...sh, {u: 17.75, y: 0, w: 2.95, h: 2.95}].map(w => rect(w.u, w.y, w.w, w.h)), -.35, 0, st, M.STONE);
  sh.forEach((w, i) => K.glass(w.u, w.y, w.w + .06, w.h + .04, -.28, w.t, i * .23, w.m ?? 2));
  K.box(16.27, 19.23, -.4, -.3, 0, 2.95, hex(0x84705c), M.WOOD); K.glass(18.6, .1, 1.1, 2.7, -.28, 2, .6, 1); for (let i = 0; i < 4; i++) K.box(16.5, 17.8, -.3, -.27, 1.3 + i * .28, 1.46 + i * .28, wh, 0, false);
  for (const w of sh.slice(1)) for (let u = w.u - w.w / 2 + .5; u < w.u + w.w / 2 - .3; u += .75) K.box(u - .09, u + .09, 0, .02, .25, .5, wh, 0, false);
  // markýzní římsa, modré vývěsní štíty a nástěnný štít
  K.box(0, L - .02, 0, .42, 3.35, 3.48, hex(0x7c4a42), M.SHEET);
  K.box(2.75, 15.2, 0, .24, 3.62, 4.55, navy); K.box(.1, 2.55, 0, .2, 3.7, 4.55, navy); letters(K, 6.6, 11.4, .26, 3.88, .42, wh); letters(K, 3.1, 5.2, .26, 3.92, .26, wh); letters(K, 12.4, 14.9, .26, 3.92, .26, wh); letters(K, .4, 2.3, .22, 4.05, .26, wh);
  K.box(2.45, 2.53, 0, .25, 5.3, 6.35, ir, M.SHEET); K.box(1.6, 3.0, .25, .33, 5.2, 6.4, navy); K.prism(rect(2.3, 5.2, 1.44, 1.2), [rect(2.3, 5.27, 1.3, 1.06)], .33, .35, hex(0x8c7a4a)); letters(K, 1.8, 2.85, .35, 5.7, .22, wh);
  K.box(15.1, 15.45, 0, .03, 4.75, 5.05, hex(0x8f2a2a)); K.box(15.12, 15.42, 0, .03, 4.35, 4.65, wh);
  bands(K, .06, L - .06, [[H - .3, H - .1, .22], [H - .1, H + .08, .42]], c2);
  // ustoupené podkroví s terasou a zábradlím
  const t0 = 4.0, t1 = 16.1, ad = -1.5, A = H + 2.75;
  F(t0, ad, t1, ad); { const w = [2.9, 8.7].map(u => ({u, y: 16.55, w: 2.0, h: 1.35, t: 0, m: 3})); face(K, t1 - t0, A, w, {c, k: 0, rev: c2, h0: H, dp: -.18}); for (const v of w) trim(K, v, fr, {f: .1}); bands(K, 0, t1 - t0, [[A - .2, A + .05, .22]], c2); K.box(-.1, t1 - t0 + .1, .0, .08, H + 2.15, H + 2.27, c2); }
  F(t0, ad, t0, -6.2); face(K, 4.7, A, [], {c, k: 0, h0: H}); F(t1, -6.2, t1, ad); face(K, 4.7, A, [], {c, k: 0, h0: H}); F(t1, -6.2, t0, -6.2); face(K, t1 - t0, A, [], {c, k: 0, h0: H});
  F(0, 0, L, 0); K.box(t0 - .15, t1 + .15, -6.35, ad + .1, A + .05, A + .14, gr, M.SHEET);
  for (const h of [.55, .98]) K.box(t0 - .2, t1 + .2, -.05, .0, H + h, H + h + .06, hex(0x7a4038), M.SHEET); for (let u = t0 - .2; u <= t1 + .2; u += .2) K.box(u - .012, u + .012, -.035, -.015, H + .08, H + .98, ir, M.SHEET, false);
  // červená taška po stranách a vzadu, oválné vikýře
  const rd = -5.9, R = 19.3, E = H + .1, sl = (u0, u1, v0, v1) => slope(K, [[u0, .3, E], [u1, .3, E], [v1, rd, R], [v0, rd, R]], red, M.TILE);
  sl(0, t0, -.5, t0 - .5); sl(t1, L, t1 - .5, L - .5); slope(K, [[t0, -.05, E - .02], [t1, -.05, E - .02], [t1, ad, E], [t0, ad, E]], gr, M.SHEET);
  slope(K, [[-1.05, -11.6, 15.7], [L - .68, -11.6, 15.7], [L - .34, rd, R], [-.5, rd, R]], red, M.TILE);
  eye(K, 2.1, -1.1, 17.0, red, c2); eye(K, 18.0, -1.1, 17.0, red, c2);
  // štíty, zadní stěna s okny
  F(-1, -11.5, 0, 0); K.prism([[0, -1.5], [11.55, -1.5], [11.55, H + .05], [5.6, R], [0, 15.7]], [], -.3, 0, c);
  F(L, 0, L - .66, -11.5); K.prism([[0, -1.5], [11.52, -1.5], [11.52, 15.7], [5.95, R], [0, H + .05]], [], -.3, 0, c);
  F(L - .66, -11.5, -1, -11.5); face(K, L + .34, 15.75, [2.5, 6.4, 10.2, 14, 17.8].flatMap(u => [1.3, ...sills].map(y => ({u, y, w: 1.3, h: 1.6, t: 0}))), {c: c2, k: 0});
  F(0, 0, L, 0); chim(K, 4.6, -5.6, 18.6, 20.5); chim(K, 11.2, -5.4, 18.8, 20.6); chim(K, 17.9, -5.3, 18.6, 20.7); aerial(K, 9.6, -4, A, 3); dish(K, 15.8, ad + .25, H + 2.4);
  K.limb([.06, .12, .3], [.06, .12, H - .3], .06, .06, gr, M.SHEET, 6);
}

// ---------- růžový dům č. 53 a jeho dvorní křídla
const P = {A: [854.4, 9.3], u: [.966, .2586], box: [3, 11, -41, -30], at: [3, 9, 15], solid: []};
function pink(K, z) {
  const F = site(K, P, z), L = 18.94, D = 12.5, H = 15.45, R = 20.3, rd = -6.2, k = .085, sk = (u, d) => [u + k * d, d];
  const c = hex(0xbf939a), c2 = hex(0xb0838a), t = hex(0xc4a3a6), roof = hex(0x54403a), sills = [5.75, 9.1, 12.45], O = {c, k: 0, rev: c2};
  // okno s bílou mřížkou a římsičkou
  const grid = (q, d) => { const {u, y, w, h} = q; for (const e of w > 1.3 ? [-w / 6, w / 6] : [0]) K.box(u + e - .025, u + e + .025, d, d + .03, y, y + h, wh, 0, false); for (const f of [.34, .67]) K.box(u - w / 2, u + w / 2, d, d + .02, y + h * f, y + h * f + .04, wh, 0, false); };
  const win = (u, y, w) => ({u, y, w, h: 1.85, t: 0, m: 2});
  // plocha mezi arkýři a kraje
  F(0, 0, L, 0); const mid = [6.75, 9.45, 12.15].flatMap(u => sills.map(y => win(u, y, 1.15)));
  face(K, L, H, mid, {...O, h0: 4.4, dp: -.22}); for (const q of mid) { trim(K, q, t, {sill: 0, f: .1}); K.box(q.u - .72, q.u + .72, 0, .14, q.y - .12, q.y, c2); grid(q, -.11); }
  // přízemí s obchody a tmavými štíty
  const sh = [{u: 2.2, y: .5, w: 2.9, h: 2.6, t: 1}, {u: 5.35, y: 0, w: 1.3, h: 3.0, t: 2}, {u: 8.3, y: .5, w: 2.7, h: 2.6, t: 1}, {u: 11.3, y: 0, w: 1.5, h: 3.0, t: 3}, {u: 13.9, y: .5, w: 2.4, h: 2.6, t: 1}, {u: 17.05, y: .5, w: 2.7, h: 2.6, t: 1}];
  face(K, L, 4.4, sh, {c, k: 0, rev: c2, dp: -.3}); K.box(0, L, 0, .06, -1.2, .45, hex(0x8a6a55), M.STONE);
  for (const u of [8.3, 17.05]) K.prism(Array.from({length: 20}, (_, i) => [u + Math.cos(i / 10 * Math.PI) * 1.15, 1.85 + Math.sin(i / 10 * Math.PI) * 1.2]), [Array.from({length: 20}, (_, i) => [u + Math.cos(i / 10 * Math.PI) * .9, 1.85 + Math.sin(i / 10 * Math.PI) * .98])], -.27, -.22, hex(0x5a2a28));
  const br2 = hex(0x33241e), ye = hex(0xc9a43a); K.box(.2, 4.4, 0, .18, 3.2, 4.15, hex(0xc6a52c)); letters(K, .5, 4.1, .2, 3.5, .34, dk); K.box(4.7, L - .25, 0, .18, 3.2, 4.15, br2); for (const [a, b] of [[5.2, 9], [10, 13.2], [14.4, 18.2]]) { letters(K, a, b, .2, 3.73, .26, ye); letters(K, a + .2, b - .2, .2, 3.35, .2, ye); }
  K.box(8.05, 8.6, .02, .1, .4, 3.0, br2); letters(K, 8.12, 8.52, .12, 2.6, .2, wh);
  // mnohoboké arkýře na obou krajích
  for (const [a, b] of [[.3, 5.3], [13.65, 18.65]]) {
    const p = [[a, 0], [a + .85, .85], [b - .85, .85], [b, 0]], y0 = 4.95;
    along(F, p, (l, i) => { const q = (i == 1 ? [l / 2 - .8, l / 2 + .8] : [l / 2]).flatMap(u => sills.map(y => win(u, y, i == 1 ? 1.2 : .75))); face(K, l, H, q, {...O, h0: y0, dp: -.18}); for (const v of q) grid(v, -.07);
      bands(K, 0, l, [[y0, y0 + .2, .1], [7.95, 8.1, .2], [11.3, 11.45, .2], [14.6, 14.75, .14], [H - .25, H, .26], [H, H + .14, .4]], c2); for (const y of sills) K.box(.04, l - .04, 0, .1, y - .12, y, t); });
    F(0, 0, L, 0); for (let i = 1; i < 3; i++) K.tri(K.w(...p[0], y0), K.w(...p[i], y0), K.w(...p[i + 1], y0), K.n(0, 0, -1), c2, 0);
    // podnož arkýře a stříška
    const q = [[a + .4, 0], [a + 1.05, .35], [b - 1.05, .35], [b - .4, 0]]; for (let i = 0; i < 3; i++) slope(K, [[...q[i], 4.4], [...q[i + 1], 4.4], [...p[i + 1], y0], [...p[i], y0]], c2, 0);
    const e = [[a - .3, .3], [a + .7, 1.2], [b - .7, 1.2], [b + .3, .3]], r = [[a + .2, -1], [a + .9, -.6], [b - .9, -.6], [b - .2, -1]]; for (let i = 0; i < 3; i++) slope(K, [[...e[i], H + .14], [...e[i + 1], H + .14], [...r[i + 1], 16.9], [...r[i], 16.9]], roof, M.SLATE);
  }
  bands(K, 5.3, 13.65, [[H - .25, H, .2], [H, H + .14, .38]], c2); bands(K, 5.6, 13.35, [[4.3, 4.45, .1]], c2);
  // sedlová střecha, oválné vikýře, lávka s anténami na hřebeni
  slope(K, [[...sk(0, .36), H + .1], [...sk(L, .36), H + .1], [...sk(L, rd), R], [...sk(0, rd), R]], roof, M.SLATE);
  slope(K, [[...sk(0, -D - .3), H - .1], [...sk(L, -D - .3), H - .1], [...sk(L, rd), R], [...sk(0, rd), R]], roof, M.SLATE);
  for (const u of [3.0, 7.7, 11.2, 15.9]) eye(K, u, -1.3, 17.0, roof, hex(0x8b8580));
  const x = rd * k; for (const h of [.35, .8]) K.box(2 + x, 16 + x, rd - .03, rd + .03, R + h, R + h + .04, gr, M.SHEET); for (let u = 2; u <= 16; u += 1.4) K.box(u + x - .03, u + x + .03, rd - .03, rd + .03, R - .1, R + .8, gr, M.SHEET, false); for (const [u, h] of [[3, 2.2], [6.5, 3.1], [9, 1.8], [13.5, 2.6]]) aerial(K, u + x, rd, R, h);
  chim(K, 4, -8.4, 17.8, 20.9); chim(K, 14, -8.6, 17.8, 20.8);
  K.limb([L - .12, .1, .3], [L - .12, .1, H - .3], .06, .06, gr, M.SHEET, 6);
  // štíty a zadní stěna
  const gl = Math.hypot(k * D, D), gm = gl * -rd / D, gable = [[0, -1.5], [gl, -1.5], [gl, H], [gm, R], [0, H]];
  F(...sk(0, -D), 0, 0); K.prism([[0, -1.5], [gl, -1.5], [gl, H + .1], [gl - gm, R], [0, H - .1]], [], -.3, 0, c2);
  F(L, 0, ...sk(L, -D)); K.prism([[0, -1.5], [gl, -1.5], [gl, H - .1], [gm, R], [0, H + .1]], [], -.3, 0, c2);
  F(...sk(L, -D), ...sk(0, -D)); face(K, L, H, [2.2, 5.8, 9.4, 13, 16.6].flatMap(u => [5.5, 8.8, 12.1].map(y => win(u, y, 1.2))), {c: c2, k: 0});
  // nízký spojovací trakt, východní dvorní křídlo se sedlovou střechou a západní přístavky
  const block = (u0, u1, d0, d1, h, wu = []) => { const p = [sk(u0, d0), sk(u0, d1), sk(u1, d1), sk(u1, d0), sk(u0, d0)]; along(F, p, (l, i) => { const n = Math.floor(l / 3.6), q = wu.includes(i) ? Array.from({length: n}, (_, j) => (j + .5) * l / n).flatMap(u => (h > 5 ? [1.1, 4.3] : [1.1]).map(y => ({u, y, w: 1.3, h: 1.5, t: 0}))) : []; face(K, l, h, q, {c: hex(0xb5aca0), k: 0}); }); F(0, 0, L, 0); };
  F(0, 0, L, 0); block(4.6, L, -19, -D, 4.2, [1]); K.box(4.6 - 1.5, L - 1.4, -18.9, -D - .35, 4.15, 4.3, gr, M.SHEET);
  block(11.6, L, -70, -19, 7.0, [0, 3]);
  const m = (11.6 + L) / 2, red = hex(0x7e3a34), pale = hex(0xaeaca6);
  for (const [d0, d1, col, kk] of [[-30, -19, red, M.SEAM], [-58, -30, pale, M.SHEET], [-70, -58, red, M.SEAM]]) for (const u of [11.35, L + .02]) slope(K, [[...sk(u, d1), 7.0], [...sk(u, d0), 7.0], [...sk(m, d0), 8.3], [...sk(m, d1), 8.3]], col, kk);
  for (const [d, n] of [[-19, 1], [-70, -1]]) K.tri(K.w(...sk(11.6, d), 7), K.w(...sk(L, d), 7), K.w(...sk(m, d), 8.3), K.n(0, n, 0), hex(0xb5aca0), 0);
  block(0, 4.6, -70, -D - .02, 3.6, [2]); for (let d = -D - .4; d > -69; d -= 8) slope(K, [[...sk(-.05, d), 3.65], [...sk(4.65, d), 3.65], [...sk(4.65, Math.max(-70, d - 8)), 3.65], [...sk(-.05, Math.max(-70, d - 8)), 3.65]], d % 16 < -8 ? gr : hex(0x56565a), M.SHEET);
}

export default [[C, cream], [P, pink]];
