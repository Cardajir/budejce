// Krajinská ulice podle fotografií: Haišmanův dům č. 11 (funkcionalistický), dům č. 12 s podloubím a vikýři, zelený dům č. 37 s obloučkovou atikou
import {M, hex, mix, arch, rect, face, trim, slope, site, text} from '../kit.js';

const K0 = [0, 0, 0], dark = (c, t) => mix(c, K0, t);
// podloubí za průčelím: zadní stěna s výklady, boky, strop a dlažba
function arcade(K, F, L, D, H, ws, c, ends = [1, 1]) {
  F(0, -D, L, -D); face(K, L, H, ws, {c, k: M.IN, dp: -.22}); if (ends[0]) { F(.12, 0, .12, -D); face(K, D, H, [], {c, k: M.IN}); } if (ends[1]) { F(L - .12, -D, L - .12, 0); face(K, D, H, [], {c, k: M.IN}); }
  F(0, 0, L, 0); K.box(0, L, -D, -.3, H - .02, H + .1, c, M.IN); K.box(.02, L - .02, -D, -.05, -.6, .05, hex(0x8b8881), M.STONE);
}
// lomená lišta [[u, h], …] na zdi: líc, horní a spodní hrana
const strip = (K, p, t, d0, d1, c, k = 0) => { for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [e, f] = p[i], l = Math.hypot(e - a, f - b), x = Math.abs(e - a) / l > .3 ? 0 : t, y = x ? 0 : t, s = e < a ? -1 : 1, n = K.n(-(f - b) / l * s, 0, (e - a) / l * s), m = n.map(v => -v), w = (u, h, d) => K.w(u, d, h); K.quad(w(a, b, d1), w(e, f, d1), w(e + x, f + y, d1), w(a + x, b + y, d1), K.n(0, 1, 0), c, k); if (!x) { K.quad(w(a, b + y, d0), w(e, f + y, d0), w(e, f + y, d1), w(a, b + y, d1), n, c, k); K.quad(w(a, b, d0), w(e, f, d0), w(e, f, d1), w(a, b, d1), m, dark(c, .25), k); } } };
// ozdoba na zdi jen s viditelnými stranami: s boky, b spodek, t vršek
function bar(K, u0, u1, d0, d1, h0, h1, c, k = 0, f = 's') {
  const w = (u, d, h) => K.w(u, d, h); K.quad(w(u0, d1, h0), w(u1, d1, h0), w(u1, d1, h1), w(u0, d1, h1), K.n(0, 1, 0), c, k);
  if (f.includes('s')) { K.quad(w(u0, d0, h0), w(u0, d1, h0), w(u0, d1, h1), w(u0, d0, h1), K.n(-1, 0, 0), c, k); K.quad(w(u1, d0, h0), w(u1, d1, h0), w(u1, d1, h1), w(u1, d0, h1), K.n(1, 0, 0), c, k); }
  if (f.includes('b')) K.quad(w(u0, d0, h0), w(u1, d0, h0), w(u1, d1, h0), w(u0, d1, h0), K.n(0, 0, -1), dark(c, .25), k); if (f.includes('t')) K.quad(w(u0, d0, h1), w(u1, d0, h1), w(u1, d1, h1), w(u0, d1, h1), K.n(0, 0, 1), c, k);
}

// ---------- č. 11 Haišmanův dům: hladká šedá zeď, pásová okna s lodžiemi, hnědý portál obchodu
const HA = {A: [-37.3, 116], u: [.109, .994], box: [.5, 10.5, -30, 0], at: [1, 5.5, 10], solid: []};
function haisman(K, z) {
  const F = site(K, HA, z), L = 10.97, c = hex(0x98948c), cs = hex(0x8e8a83), bl = hex(0x25262a), br = hex(0x3a221b), tl = hex(0x5b3226), cap = hex(0x3f4245), al = hex(0x9a9a98), gold = hex(0xb59a4c), wh = hex(0xc4c4be), rf = hex(0x55565a), Y = [[4.86, 6.22], [8.1, 9.48], [11.35, 12.66]], a = 3.95, b = 6.9;
  F(0, 0, L, 0);
  // hlavní kvádr vystupuje před úzké boční pruhy
  K.prism([[.4, 3.85], [10.55, 3.85], [10.55, 13.8], [.4, 13.8]], Y.map(([y, t]) => [[1, y], [a, y], [a, y - .25], [b, y - .25], [b, y], [9.85, y], [9.85, t], [1, t]]), -.36, 0, c, 0, c, true);
  K.box(.32, 10.63, -.5, .06, 13.8, 13.86, cap, M.SHEET); K.quad(K.w(.4, -.5, 13.2), K.w(10.55, -.5, 13.2), K.w(10.55, -.5, 13.8), K.w(.4, -.5, 13.8), K.n(0, -1, 0), c);
  for (const [u0, u1] of [[0, .4], [10.55, L]]) { K.quad(K.w(u0, -.35, 3.6), K.w(u1, -.35, 3.6), K.w(u1, -.35, 13.2), K.w(u0, -.35, 13.2), K.n(0, 1, 0), cs); K.box(u0 ? u0 : -.04, u0 ? L + .04 : u1, -.5, -.28, 13.2, 13.26, cap, M.SHEET); K.box(u0, u1, -.4, .06, 3.8, 3.98, cap, M.SHEET); }
  Y.forEach(([y, t], r) => {
    const h = t - y, m = (a + b) / 2;
    for (const [s, w] of [[1, [.75, 1.45, .75]], [b, [.75, 1.45, .75]]]) {   // trojdílná okna, střední díl dělený napříč
      let u = s; w.forEach((q, i) => { if (i == 1) { K.glass(u + q / 2, y, q, h * .47, -.2, 5, .13 + r * .21, 0); K.glass(u + q / 2, y + h * .47, q, h * .53, -.2, 5, .33 + r * .17, 0); bar(K, u, u + q, -.2, -.12, y + h * .44, y + h * .52, bl, 0, 'b'); } else K.glass(u + q / 2, y, q, h, -.2, 5, (s * .31 + i * .23 + r * .19) % 1, 0); u += q; if (i < 2) bar(K, u - .06, u + .06, -.2, -.1, y, t, bl, 0); });
      K.box(s, s + 2.95, -.2, -.1, t - .09, t, bl, 0); bar(K, s, s + 2.95, -.2, -.1, y, y + .07, bl, 0, 'b'); bar(K, s == 1 ? .95 : b, s == 1 ? a : 9.9, -.1, .07, y - .05, y + .01, bl, M.SHEET, 'b');
    }
    K.box(a - .06, b + .06, -.3, .06, y - .31, y - .24, bl, M.SHEET);
    K.box(a - .05, b + .05, -1.3, -.3, y - .4, y - .26, cs, M.STONE); K.box(a - .05, b + .05, -1.3, -.3, t, t + .1, c);
    K.quad(K.w(a, -1.25, y - .3), K.w(b, -1.25, y - .3), K.w(b, -1.25, t), K.w(a, -1.25, t), K.n(0, 1, 0), c);
    for (const u of [m - .72, m + .72]) K.glass(u, y - .26, .98, h + .2, -1.2, 5, (u * .37 + r * .3) % 1, 1);
    K.lathe(m, -.85, y - .28, [[.21, 0], [.21, h + .3]], 10, c, 0);
    bar(K, a, b, -.12, -.08, y - .1, y - .06, bl, M.SHEET, 'b'); bar(K, a, b, -.12, -.08, y - .22, y - .19, bl, M.SHEET, 'b');
    F(a, -.12, a + .25, -1.25); K.glass(.58, y - .02, 1.15, h, 0, 5, .4 + r * .1, 0); bar(K, 0, 1.15, -.05, 0, y - .28, y, bl, 0, 'b'); bar(K, -.04, .08, -.05, .05, y, t, bl, 0, 's'); F(b - .25, -1.25, b, -.12); K.glass(.58, y - .02, 1.15, h, 0, 5, .7 + r * .1, 0); bar(K, 0, 1.15, -.05, 0, y - .28, y, bl, 0, 'b'); bar(K, 1.07, 1.19, -.05, .05, y, t, bl, 0, 's'); F(0, 0, L, 0);
    if (r) bar(K, m - .03, m + .03, 0, .1, y - 1.02, y - .94, bl, M.SHEET, 'sb');
  });
  // portál: hnědá deska s písmem, stříška, výlohy na cihelném soklu a zapuštěný vchod s vitrínou
  K.box(0, L, -.35, .04, 2.72, 3.8, tl, 0); bar(K, .12, L - .12, .04, .07, 2.86, 3.72, br, 0, 'b'); for (const h of [2.84, 3.72]) K.box(.1, L - .1, .04, .085, h, h + .025, al, M.SHEET);
  K.box(2.95, 7.9, -.3, .5, 2.6, 2.74, bl, M.SHEET);
  const Z = {prism: (p, _, d0, d, q, k) => K.quad(...p.map(e => K.w(e[0], d, e[1])), K.n(0, 1, 0), q, k)};   // písmo je jen líc tahů
  text(Z, 5.82, 3.06, .36, 'HAISMAN', .075, wh); text(Z, 3, 3.1, .22, 'SICÍ CENTRUM', .075, gold); text(Z, 8, 3.12, .25, 'ESO', .075, gold);
  for (const [u, h, s, q] of [[5.82, 3.47, .36, wh], [3 - 5.5 * .2024, 3.35, .22, gold]]) strip(K, [[u - s * .2, h + s * .16], [u, h], [u + s * .2, h + s * .16]], s * .14, .075, .12, q);
  for (const u of [4.42, 7.32]) bar(K, u - .04, u + .04, .07, .1, 3.2, 3.28, gold, 0, 'sb'); strip(K, [[1.45, 3.02], [1.68, 3.5], [4.25, 3.5]], .02, .07, .09, gold); strip(K, [[7.2, 2.96], [9.5, 2.96], [9.66, 3.45]], .02, .07, .09, gold);
  for (const [u0, u1, s] of [[0, 2.95, .3], [7.9, L, .7]]) {
    const m = (u0 + u1) / 2, w = u1 - u0; K.box(u0, u1, -.35, .02, -1, .5, tl, 0); for (const u of [u0, u1 - .14]) K.box(u, u + .14, -.35, .02, .5, 2.72, tl, 0); K.glass(m, .5, w - .28, 2.1, -.06, 1, s, 0); bar(K, u0 + .14, u1 - .14, -.08, 0, .5, .56, al, M.SHEET, 't'); bar(K, u0 + .14, u1 - .14, -.08, 0, 2.56, 2.72, al, M.SHEET, 'b'); for (const u of [u0 + .14, u1 - .19]) bar(K, u, u + .05, -.08, 0, .56, 2.56, al, M.SHEET, 't');
  }
  F(2.95, -.05, 2.95, -2.6); K.glass(1.27, .5, 2.4, 2.1, .02, 1, .45, 0); bar(K, 0, 2.55, -.1, .01, -.6, .5, tl, 0, 't'); F(7.9, -2.6, 7.9, -.05); K.glass(1.27, .5, 2.4, 2.1, .02, 1, .8, 0); bar(K, 0, 2.55, -.1, .01, -.6, .5, tl, 0, 't'); F(2.95, -2.6, 7.9, -2.6); face(K, 4.95, 2.72, [{u: .85, y: .05, w: 1.1, h: 2.25, t: 5, m: 1}, {u: 4.1, y: .05, w: 1.1, h: 2.25, t: 5, m: 1}], {c: bl, k: M.IN, dp: -.1}); F(0, 0, L, 0);
  K.box(2.95, 7.9, -2.6, -.3, 2.62, 2.7, cs, M.IN); K.box(2.95, 7.9, -2.6, .02, -.6, .05, hex(0x77736c), M.STONE);
  { const p = [4.5, 6.35, -1.15, -.12], x = [[p[0], p[3], p[1], p[3]], [p[1], p[3], p[1], p[2]], [p[1], p[2], p[0], p[2]], [p[0], p[2], p[0], p[3]]]; K.box(p[0], p[1], p[2], p[3], .05, .4, tl, 0); K.box(p[0], p[1], p[2], p[3], 2.15, 2.25, bl, M.SHEET); x.forEach((q, i) => { const l = F(...q) || Math.hypot(q[2] - q[0], q[3] - q[1]); K.glass(l / 2, .4, l, 1.75, 0, 1, .2 + i * .2, 0); bar(K, -.03, .03, -.03, .03, .4, 2.15, al, M.SHEET); }); F(0, 0, L, 0); bar(K, 5.15, 5.7, -.12, -.1, 2.3, 2.5, gold, 0, 'b'); bar(K, 5.72, 5.94, -.12, -.1, 2.3, 2.5, hex(0x8f1d22), 0, 'b'); bar(K, 5.96, 6.18, -.12, -.1, 2.3, 2.5, wh, 0, 'b'); }
  // mříže vedle vitríny
  for (const [u0, u1] of [[3, 4.42], [6.43, 7.85]]) { for (const h of [.14, 1.5]) K.box(u0, u1, -.2, -.17, h, h + .04, bl, M.SHEET); for (let i = 0; i <= 9; i++) { const u = u0 + (u1 - u0) * i / 9; bar(K, u - .01, u + .01, -.2, -.18, .1, 1.62, bl, M.SHEET, ''); } }
  // pruhovaná markýza nad pravou výlohou
  for (let i = 0; i < 18; i++) { const u = 7.95 + i * .162, q = i % 2 ? hex(0xb59a80) : hex(0x7c4030); slope(K, [[u, .05, 2.72], [u + .162, .05, 2.72], [u + .162, .5, 2.55], [u, .5, 2.55]], q, 0); K.quad(K.w(u, .5, 2.34), K.w(u + .162, .5, 2.34), K.w(u + .162, .5, 2.55), K.w(u, .5, 2.55), K.n(0, 1, 0), q); }
  // boky, zadní stěna, střecha a nízké dvorní křídlo
  const P = [[0, -.35], [L, -.35], [11.7, -18], [1.1, -18]], H = 13.2, O = {c: cs, k: 0};
  F(...P[1], ...P[2]); face(K, 17.67, H, [], O); F(...P[2], ...P[3]); face(K, 10.6, H, [5.2, 8.4, 11.5].flatMap(y => [1.5, 3.9].map(u => ({u, y, w: 1.3, h: 1.4, t: 5, m: 1}))), O); F(...P[3], ...P[0]); face(K, 17.67, H, [], O); F(0, 0, L, 0);
  { const T = [[1.6, -7], [8.2, -7], [8.4, -14.5], [2.1, -14.5]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; slope(K, [[...P[i], H], [...P[j], H], [...T[j], 17.1], [...T[i], 17.1]], rf, M.SHEET); } slope(K, T.map(q => [...q, 17.1]), rf, M.SHEET); }
  { const W = [[7.4, -18], [6.7, -33.1], [2.1, -33.4], [1.1, -18]]; for (let i = 0; i < 3; i++) { F(...W[i], ...W[i + 1]); face(K, Math.hypot(W[i][0] - W[i + 1][0], W[i][1] - W[i + 1][1]), 8.4, i ? [] : [3, 7, 11].flatMap(u => [1.2, 4.8].map(y => ({u, y, w: 1.2, h: 1.5, m: 1}))), O); } F(0, 0, L, 0); slope(K, W.map((q, i) => [...q, i < 2 ? 8.4 : 9]), rf, M.SHEET); }
}

// ---------- č. 12: lososové průčelí s pěti osami, tři oblouky na pískovcových pilířích, konzolová římsa a tři vikýře
const DV = {A: [-24.9, 126.5], u: [-.139, -.9903], box: [1, 11.5, -20, -.5], at: [1, 6, 11], solid: []};
function dvanact(K, z) {
  const F = site(K, DV, z), L = 12.22, c = hex(0xb98a6c), t = hex(0xc0aaa0), g = dark(c, .3), st = hex(0xa89c86), ld = hex(0x5a544f), wh = hex(0xb4b4b0), bl = hex(0x2a2826), rf = hex(0x8d5a47), AX = [0, 1, 2, 3, 4].map(i => 1.21 + i * 2.45), AR = [2.05, 6.11, 10.17], W = 3.4, Y0 = 2.9, R = 1.25;
  F(0, 0, L, 0);
  K.prism([[0, -1.5], [L, -1.5], [L, 4.7], [0, 4.7]], AR.map(u => arch(u, -1.2, W, Y0 + 1.2, R, 14)), -.6, 0, c, 0, wh, true);
  // klínové spáry kolem oblouků a pískovcové pilíře se širší patou
  for (const u of AR) for (let i = 1; i < 10; i++) { const a = i / 10 * Math.PI, x = Math.cos(a), y = Math.sin(a), p = [u + x * (W / 2 + .02), Y0 + y * (R + .02)], e = Math.min(.62, (4.62 - p[1]) / Math.max(y, .15)), q = [p[0] + x * e * .72, p[1] + y * e]; if (q[0] < .03 || q[0] > L - .03) continue; const n = [-y * .013, x * .013]; K.quad(K.w(p[0] + n[0], .006, p[1] + n[1]), K.w(q[0] + n[0], .006, q[1] + n[1]), K.w(q[0] - n[0], .006, q[1] - n[1]), K.w(p[0] - n[0], .006, p[1] - n[1]), K.n(0, 1, 0), g); }
  for (const [u0, u1, k] of [[0, .35, 0], [3.75, 4.41, 1], [7.81, 8.47, 1], [11.87, L, 0]]) { K.box(u0 - .01, u1 + .01, -.62, .03, -1, Y0, k ? st : wh, k ? M.STONE : 0); K.box(u0 - .05, u1 + .05, -.66, .09, -1, .95, k ? dark(st, .12) : hex(0x70747a), M.STONE); if (k) for (const h of [1.42, 1.9, 2.4]) bar(K, u0 - .012, u1 + .012, 0, .034, h, h + .015, dark(st, .4), M.STONE); }
  arcade(K, F, L, 3.3, 4.2, [{u: 2.65, y: .7, w: 2.3, h: 2.35, r: .5, t: 1, m: 1}, {u: 5.35, y: .06, w: .85, h: 2.55, r: .3, t: 2, m: 0}, {u: 7.75, y: .7, w: 2.3, h: 2.35, r: .5, t: 1, m: 1}, {u: 10.5, y: .06, w: 1.7, h: 2.6, r: .4, t: 3, m: 3}], wh, [0, 0]);
  F(0, -3.3, L, -3.3); for (const u of [.42, 1.12]) bar(K, u - .3, u + .3, 0, .08, 1.05, 2.2, hex(0x35261d), M.WOOD, 't'); F(0, 0, L, 0);
  // patra
  const q1 = AX.map(u => ({u, y: 5.5, w: 1.08, h: 2.05, t: 0, m: 2})), q2 = AX.map(u => ({u, y: 9, w: 1.02, h: 1.52, t: 0, m: 2}));
  K.prism([[0, 4.7], [L, 4.7], [L, 12.1], [0, 12.1]], [...q1, ...q2].map(q => rect(q.u, q.y, q.w, q.h)), -.2, 0, c, M.BOSS, t); [8, 47, 121, 25, 189, 71, 210, 18, 151, 97].forEach((e, i) => { const q = [...q1, ...q2][i]; K.glass(q.u, q.y - .02, q.w + .04, q.h + .04, -.12, 0, (e + .5) / 255, 2); });   // semínka s bílým rámem
  bar(K, 0, L, -.1, .16, 4.62, 4.72, t, 0, 'sb'); bar(K, 0, L, -.1, .22, 4.72, 4.79, ld, M.SHEET, 'sb');
  for (const {u, y, h} of q1) {
    for (const e of [-1, 1]) { const x = u + e * .66; bar(K, x - .12, x + .12, 0, .07, 4.95, y + h, t, 0); bar(K, x - .14, x + .14, 0, .1, 5.32, 5.42, t, 0, 'sb'); bar(K, x - .1, x + .1, 0, .16, y + h, y + h + .36, t, 0, 'sb'); bar(K, x - .12, x + .12, 0, .12, y + h - .08, y + h, t, 0, 'sb'); }
    bar(K, u - .54, u + .54, 0, .05, y + h, y + h + .36, t, 0, 'b'); bar(K, u - .98, u + .98, 0, .24, y + h + .36, y + h + .44, t, 0, 'sb'); bar(K, u - 1.02, u + 1.02, 0, .29, y + h + .44, y + h + .48, ld, M.SHEET, 'sb'); bar(K, u - .56, u + .56, 0, .13, y - .07, y, ld, M.SHEET, 'sb'); bar(K, u - .54, u + .54, 0, .03, 4.95, 5.02, t, 0, 'b'); bar(K, u - .54, u + .54, 0, .03, 5.3, 5.36, t, 0, 'b');
  }
  for (const {u, y, h} of q2) { for (const e of [-1, 1]) bar(K, u + e * .65 - .14, u + e * .65 + .14, 0, .06, y, y + h, t, 0); bar(K, u - .79, u + .79, 0, .07, y + h, y + h + .25, t, 0, 'b'); bar(K, u - .84, u + .84, 0, .11, y + h + .19, y + h + .25, t, 0, 'sb'); bar(K, u - .95, u + .95, 0, .17, y - .1, y, dark(t, .25), 0, 'sb'); bar(K, u - .97, u + .97, 0, .2, y, y + .025, ld, M.SHEET, 'sb'); }
  // hlavní římsa na konzolách
  bar(K, 0, L, -.2, .04, 10.84, 11.55, t, 0, 'b'); for (let i = 0; i < 17; i++) { const u = .3 + i * (L - .6) / 16; K.box(u - .11, u + .11, .04, .42, 11.38, 11.55, t); bar(K, u - .09, u + .09, .04, .24, 11.02, 11.38, t, 0, 'sb'); }
  K.box(0, L, -.2, .55, 11.55, 11.7, t); K.box(0, L, -.2, .66, 11.7, 11.92, t); K.box(0, L, -.2, .78, 11.92, 12.06, hex(0x34413c), M.SHEET);
  for (const [u, h] of [[2.43, 5.05], [2.43, 10.05], [9.78, 5.05], [9.78, 10.05]]) { K.box(u - .17, u + .17, 0, .03, h - .1, h + .1, hex(0x7a6f4c), M.SHEET); K.limb([u, .03, h], [u, .75, h + .6], .025, .02, hex(0x7a6f4c), M.SHEET, 3); }
  for (const u of [1.9, 10.7]) { K.box(u - .03, u + .03, 0, .4, 4.88, 4.94, bl, M.SHEET); K.box(u - .16, u + .16, .3, .52, 4.45, 4.72, bl, M.SHEET); }
  K.lathe(.06, .1, .3, [[.055, 0], [.055, 11.5]], 6, bl, M.SHEET);
  // střecha s hřebenem podél ulice, vikýře
  const D = -16.5, RD = -7.6, RH = 16.8, BH = 12.3; slope(K, [[0, .72, 12.02], [L, .72, 12.02], [L, RD, RH], [.4, RD, RH]], rf, M.TILE); slope(K, [[.4, RD, RH], [L, RD, RH], [12.1, D - .3, BH - .15], [.9, D - .3, BH - .15]], rf, M.TILE);
  for (const u of [2.75, 6.11, 9.47]) {
    const h0 = 12.4, y = 13.95, a = .95, dn = d => 12.02 + (.72 - d) * (RH - 12.02) / (.72 - RD), d0 = -.55, sh = hex(0x2c2926); K.box(u - a, u + a, -3.2, d0, h0, y, sh, M.SHEET); K.glass(u, 12.83, 1.32, .98, d0 + .02, 0, u * .13, 1); K.box(u - .7, u + .7, d0, d0 + .06, 12.76, 12.83, wh);
    const E = a + .22, f = d0 + .3, bk = -4.3, tp = 14.75; K.box(u - E, u + E, bk, f, y, y + .1, sh, M.SHEET); slope(K, [[u - E, f, y + .1], [u + E, f, y + .1], [u, f - 1.1, tp]], sh, M.SHEET); slope(K, [[u - E, f, y + .1], [u, f - 1.1, tp], [u, bk, tp], [u - E, bk, y + .1]], sh, M.SHEET); slope(K, [[u + E, f, y + .1], [u, f - 1.1, tp], [u, bk, tp], [u + E, bk, y + .1]], sh, M.SHEET);
  }
  for (const [u, d] of [[1.6, -8.6], [11.2, -9.5]]) { K.box(u - .4, u + .4, d - .3, d + .3, 15, 18, hex(0x8a5646), M.BRICK); K.box(u - .46, u + .46, d - .36, d + .36, 18, 18.12, wh, M.STONE); }
  // štíty, dvorní stěna a křídlo
  const O = {c: wh, k: 0}, gab = (p, q, s) => { F(...p, ...q); const l = Math.hypot(q[0] - p[0], q[1] - p[1]), r = Math.abs(p[1] - RD) / 16.5 * l; K.prism([[0, -1.5], [l, -1.5], [l, s ? BH : 12], [r, RH - .06], [0, s ? 12 : BH]], [], -.3, 0, wh); };
  gab([L, 0], [12.1, D], 1); gab([.9, D], [0, 0], 0); F(12.1, D, .9, D); face(K, 11.2, BH, [8, 10].flatMap(u => [1.3, 5.5, 9].map(y => ({u, y, w: 1.05, h: 1.7}))), O);
  { const w = [[12.08, D], [12, -24.6], [5.43, -24.6], [5.67, D]]; for (let i = 0; i < 3; i++) { F(...w[i], ...w[i + 1]); const l = Math.hypot(w[i][0] - w[i + 1][0], w[i][1] - w[i + 1][1]); face(K, l, i > 1 ? 11 : 11.4, i ? [1.7, l - 1.7].flatMap(u => [1.3, 5.2, 8.5].map(y => ({u, y, w: 1.05, h: 1.6}))) : [], O); } F(0, 0, L, 0); slope(K, [[w[0][0], D, 12.2], [w[1][0], -24.8, 11.35], [w[2][0], -24.8, 11], [w[3][0], D, 11.2]], rf, M.TILE); }
}

// ---------- č. 37: zelený dům s bílým podloubím, štukovými vějíři nad okny a obloučkovou atikou
const ZL = {A: [-16.9, 292.2], u: [.036, .9993], box: [1, 7.5, -20, -4], at: [1, 4, 7], solid: []};
function zeleny(K, z) {
  const F = site(K, ZL, z), L = 8.3, D = 23.5, c = hex(0x949b7a), l = hex(0x9ca383), g = hex(0x858b6b), cp = hex(0x4a4a42), wh = hex(0xbfc0bd), wd = hex(0x43201c), bl = hex(0x2a2a2c), AX = [1.9, 4.15, 6.4];
  F(0, 0, L, 0);
  K.prism([[0, -1.5], [L, -1.5], [L, 3.9], [0, 3.9]], [arch(2.3, -1.2, 3.4, 3.15, 1.5, 14), arch(6.05, -1.2, 2.7, 3.2, 1.35, 14)], -.7, 0, wh, 0, wh, true);
  // rozšířené paty nárožních pilířů, prostřední pilíř s hlavicí
  for (const [u0, u1, e, h] of [[0, .6, .5, 2.9], [7.4, L, .3, 2.6]]) { const n = K.n(0, .97, .2); K.quad(K.w(u0, e, -.6), K.w(u1, e, -.6), K.w(u1, 0, h), K.w(u0, 0, h), n, wh); K.tri(K.w(u0, 0, -.6), K.w(u0, e, -.6), K.w(u0, 0, h), K.n(-1, 0, 0), wh, 0); K.tri(K.w(u1, 0, -.6), K.w(u1, e, -.6), K.w(u1, 0, h), K.n(1, 0, 0), wh, 0); }
  K.box(3.97, 4.73, -.73, .04, 1.68, 1.76, wh); K.box(3.96, 4.74, -.74, .05, -.6, .4, hex(0xa39f96), M.STONE);
  arcade(K, F, L, 3, 3.72, [{u: 1, y: .06, w: 1.1, h: 2.3, r: .5, t: 3, m: 0}, {u: 3.05, y: .5, w: 1.9, h: 1.9, t: 1, m: 0}, {u: 4.95, y: .5, w: .9, h: 2, t: 1, m: 0}, {u: 6.85, y: .06, w: 1.35, h: 2.55, t: 2, m: 1}], wh, [1, 0]);
  F(0, -3, L, -3); for (const u of [6.55, 7.15]) K.lathe(u, -.09, 2.02, [[.17, 0], [.17, .02], [0, .02]], 4, hex(0x8a6f35), 0); bar(K, 1.75, 6.05, 0, .05, -.4, .45, hex(0x8d8a83), M.STONE, 't'); F(0, 0, L, 0);
  // patra: okna v plochých rámech, nad okny prvního patra vějíř
  const q1 = AX.map(u => ({u, y: 4.32, w: 1.05, h: 1.68, t: 5, m: 2})), q2 = AX.map(u => ({u, y: 6.98, w: 1, h: 1.2, t: 5, m: 1}));
  face(K, L, 8.85, [...q1, ...q2], {c, k: 0, h0: 3.9, dp: -.28});
  for (const e of [0, L - .72]) { bar(K, e, e + .72, 0, .06, 4.3, 8.85, l, 0); bar(K, e, e + .72, 0, .1, 3.9, 4.18, l, 0); K.prism([[e, 3.9], [e + .72, 3.9], [e + .36, 3.6]], [], 0, .1, g); }
  bar(K, 0, L, 0, .06, 3.86, 4.18, c, 0, 'b'); bar(K, 0, L, 0, .13, 4.18, 4.26, c, 0, 'sb'); bar(K, -.02, L, 0, .18, 4.26, 4.3, cp, M.SHEET, 'sb');
  for (const q of [...q1, ...q2]) {
    const a = q.w / 2, y = q.y + q.h; for (const e of [-1, 1]) { bar(K, q.u + e * (a + .1) - .1, q.u + e * (a + .1) + .1, 0, .045, q.y - (q.y > 6 ? .16 : 0), y + .16, l, 0); bar(K, q.u + e * (a / 2) - a / 2, q.u + e * (a / 2) + a / 2, -.2, -.15, q.y, q.y + .06, wd, M.WOOD); }
    bar(K, q.u - a, q.u + a, 0, .045, y, y + .16, l, 0, 'b'); if (q.y > 6) bar(K, q.u - a, q.u + a, 0, .045, q.y - .16, q.y, l, 0, 'b'); else bar(K, q.u - a, q.u + a, -.18, -.13, y - .45, y, dark(wd, .3), M.WOOD, 'b'); bar(K, q.u - a, q.u + a, -.18, -.12, q.y + q.h * (q.y > 6 ? .48 : .5), q.y + q.h * .5 + .04, wd, M.WOOD, 'b');
    for (const e of [-1, 1]) bar(K, q.u + e * a - .035, q.u + e * a + .035, -.2, -.12, q.y, y, wd, M.WOOD); bar(K, q.u - .035, q.u + .035, -.2, -.12, q.y, y, wd, M.WOOD);
  }
  for (const u of AX) {
    const h = 6.17, f = [[-.8, .5], [-.62, .43], [-.42, .4], [-.27, .52], [-.12, .59], [0, .61], [.12, .59], [.27, .52], [.42, .4], [.62, .43], [.8, .5]], A = (r, y, n = 6) => Array.from({length: n + 1}, (_, i) => [u - Math.cos(i / n * Math.PI) * r, h + y + Math.sin(i / n * Math.PI) * r * .75]);
    K.prism([[u - .5, h], [u + .5, h], ...f.slice().reverse().map(([x, y]) => [u + x, h + y])], [], 0, .06, l); strip(K, f.map(([x, y]) => [u + x, h + y]), .045, 0, .13, cp, M.SHEET);
    strip(K, A(.27, .18), .035, .06, .1, g); for (const e of [-1, 1]) strip(K, [[u, h + .03], [u + e * .2, h + .16], [u + e * .42, h + .22], [u + e * .62, h + .4]], .035, .06, .1, g); K.prism([...A(.14, .22)], [], .06, .09, g);
  }
  for (const u of [.62, 3.02, 5.28, 7.68]) { bar(K, u - .03, u + .03, .06, .22, 4.44, 4.5, bl, M.SHEET, 'sb'); K.lathe(u, .24, 4.42, [[.05, 0], [.07, .16], [.13, .34], [0, .34]], 5, bl, M.SHEET); }
  bar(K, 7.62, 7.92, 0, .02, 3.14, 3.32, hex(0x8f1d22), 0, 'b'); bar(K, 7.62, 7.92, 0, .02, 2.92, 3.12, hex(0xc4c4c0), 0, 'b');
  // atika: půloblouk, dva oblouky, půloblouk, za úžlabími hranolové nástavce
  const hv = x => { const R = 1.12; if (x < .72 || x > L - .72) return 10.95; const n = Math.round((x - 4.15 - R) / (2 * R)) * 2 * R + 4.15 + R, m = Math.min(1, Math.abs(x - n) / R); return 10.38 + .57 * Math.sqrt(1 - m * m * .97) - .57 * Math.sqrt(.03) * 1; }, top = [[0, 10.95], [.72, 10.95]]; for (let i = 0; i <= 24; i++) { const u = .79 + (L - 1.58) * i / 24; top.push([u, hv(u)]); } top.push([L - .72, 10.95], [L, 10.95]);
  K.prism([[0, 8.85], [L, 8.85], ...top.slice().reverse()], [], -.3, 0, c, 0, null, true); strip(K, top, .055, -.34, .09, cp, M.SHEET);
  for (const e of [0, L - .72]) bar(K, e, e + .72, 0, .05, 9.02, 10.94, l, 0); bar(K, 0, L, 0, .07, 8.72, 8.86, l, 0, 'b'); bar(K, 0, L, 0, .14, 8.86, 8.96, l, 0, 'sb'); bar(K, -.02, L, 0, .19, 8.96, 9.01, cp, M.SHEET, 'sb');
  for (const u of [4.15 - 2.24, 4.15, 4.15 + 2.24]) { const p = (a, b, o) => [[u - a, 10.3], [u + a, 10.3], [u + b, 11.28 - o], [u, 11.42 - o], [u - b, 11.28 - o]]; K.prism(p(.72, .3, 0), [], -.75, -.31, c, 0, null, true); strip(K, p(.72, .3, 0).slice(1), .05, -.8, -.25, cp, M.SHEET); K.prism(p(.45, .18, .16), [], -.31, -.28, g); }
  const fan = (u, a, b) => K.prism([[u - a, 9.4], [u + a, 9.4], [u + b, 9.98], [u + b * .5, 10.08], [u - b * .5, 10.08], [u - b, 9.98]], [], 0, .025, g, M.STONE);
  fan(3.03, .42, .62); fan(5.27, .42, .62); for (const e of [-1, 1]) { const m = 4.15; K.prism([[m + e * 2.62, 9.4], [m + e * 3.28, 9.4], [m + e * 3.28, 10.1], [m + e * 2.88, 10.02]], [], 0, .025, g, M.STONE); K.prism([[m + e * 2.24 - .24, 9.4], [m + e * 2.24 + .24, 9.4], [m + e * 2.24, 9.9]], [], 0, .025, g, M.STONE); }
  K.prism([[3.93, 9.12], [4.37, 9.12], [4.15, 9.78]], [], .02, .3, bl, M.SHEET); K.box(3.88, 4.42, 0, .32, 9.05, 9.12, bl, M.SHEET);
  // severní bok vystupuje před sousední dům: stejné římsy a atika, dole oblouk z podloubí
  F(L, 0, L, -D); K.prism([[0, -1.5], [D, -1.5], [D, 3.9], [0, 3.9]], [arch(1.75, -1.2, 1.5, 3, .7, 10)], -.4, 0, wh, 0, wh, true); K.prism([[0, 3.9], [D, 3.9], [D, 10], [3.4, 10], [3.4, 10.95], [0, 10.95]], [], -.3, 0, c, 0, null, true);
  bar(K, 0, 3, 0, .06, 3.86, 4.18, c, 0, 'b'); bar(K, -.18, 3, 0, .18, 4.18, 4.3, cp, M.SHEET, 'sb'); bar(K, -.14, 3, 0, .14, 8.86, 8.96, l, 0, 'sb'); bar(K, -.19, 3, 0, .19, 8.96, 9.01, cp, M.SHEET, 'sb'); K.box(-.09, 3.4, -.34, .09, 10.95, 11, cp, M.SHEET); bar(K, 0, .6, 0, .05, 4.3, 8.86, l, 0); bar(K, 0, .6, 0, .05, 9.01, 10.94, l, 0); K.prism([[0, 3.9], [.6, 3.9], [.3, 3.6]], [], 0, .1, g); bar(K, .9, 2.5, 0, .025, 9.4, 10.3, g, M.STONE, 'b');
  // jižní bok, dvorní stěna a nízká sedlová střecha
  F(0, -D, 0, 0); K.prism([[0, -1.5], [D, -1.5], [D, 10.95], [D - .8, 10.95], [D - .8, 10], [0, 10]], [], -.3, 0, c, 0, null, true); F(L, -D, 0, -D); face(K, L, 10, [2, 6.2].flatMap(u => [1.2, 4.4, 7.1].map(y => ({u, y, w: 1.05, h: 1.5}))), {c: wh, k: 0}); K.prism([[0, 10], [L, 10], [L / 2, 10.85]], [], -.3, 0, wh);
  F(0, 0, L, 0); const rf = hex(0x8a4f40); slope(K, [[0, -.3, 10], [0, -D - .2, 10], [L / 2, -D - .2, 10.88], [L / 2, -.3, 10.88]], rf, M.TILE); slope(K, [[L, -.3, 10], [L, -D - .2, 10], [L / 2, -D - .2, 10.88], [L / 2, -.3, 10.88]], rf, M.TILE); K.box(2.2, 2.9, -9.4, -8.8, 10, 11.7, hex(0x8a5646), M.BRICK);
}
export default [[HA, haisman], [DV, dvanact], [ZL, zeleny]];
