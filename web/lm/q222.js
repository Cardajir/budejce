// Pětidomí: vedení 110 kV nad zahradami a garážemi, osvětlovací věž kolejiště a nízký pavilon u Zanádražní komunikace.
// Místa jsou z mapy a leteckého snímku, výšky a tvar příhrad odhad.
import {M, hex, face, bands, site, along} from '../kit.js';

const ZINC = hex(0x80868a), DARK = hex(0x4a4d50), WIRE = hex(0x54575a), GLASS = hex(0x5d4a3a), FOOT = hex(0x9b9890), WHITE = hex(0xc9cac7), GREY = hex(0x8f9292), CELL = hex(0x1b2230), FRAME = hex(0xa5a9ab);
// tenký prut ze tří plošek mezi body [východ, sever, výška]; zdálky zůstane, dokud je delší než pár metrů
const bar = (K, a, b, r, c, k = M.SHEET) => {
  const t = b.map((v, i) => v - a[i]), l = Math.hypot(...t) || 1, [x, y, z] = t.map(v => v / l), e = Math.abs(z) > .9 ? [1, 0, 0] : [0, 0, 1], X = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], N = p => { const m = Math.hypot(...p); return p.map(v => v / m); }, i = N(X([x, y, z], e)), j = X([x, y, z], i);
  const R = [0, 1, 2].map(n => { const s = n * 2.0944; return i.map((v, m) => v * Math.cos(s) + j[m] * Math.sin(s)); }), P = (p, q) => [p[0] + q[0] * r, p[2] + q[2] * r, -(p[1] + q[1] * r)], n = R.map(q => [q[0], q[2], -q[1]]);
  for (let m = 0; m < 3; m++) { const o = (m + 1) % 3; K.quad(P(a, R[m]), P(a, R[o]), P(b, R[o]), P(b, R[m]), [n[m], n[o], n[o], n[m]], c, k); }
};
// čtyřboký příhradový dřík: řezy [výška, půlka šířky], osy natočené směrem h
const mast = (K, x, y, z, h, cut, r, c) => {
  const s = Math.sin(h), o = Math.cos(h), p = (i, e) => { const [q, w] = cut[i], a = (e == 0 || e == 3 ? -1 : 1) * w, b = (e < 2 ? -1 : 1) * w; return [x + a * o - b * s, y + a * s + b * o, z + q]; };
  // nárožníky vcelku, příčky po polích
  for (let i = 1; i < cut.length; i++) for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; bar(K, p(i - 1, e), p(i, e), r, c); bar(K, p(i - 1, e), p(i, f), r * .55, c); bar(K, p(i - 1, f), p(i, e), r * .55, c); if (i % 2 == 0) bar(K, p(i, e), p(i, f), r * .55, c); }
};

// ---------- vedení: patky stožárů z mapy [východ, sever, výška země, kotevní]
const TW = [[1768, -138, 6.4], [1706.3, -367.5, 6.8], [1656.5, -553.2, 7.7], [1588, -800.7, 10, 1], [1642, -1077, 10.4]];
const ARMS = [[16.4, 3], [20, 4.1], [23.6, 3]], TOP = 27.4;
const dir = i => { const a = TW[Math.max(0, i - 1)], b = TW[Math.min(TW.length - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
const tower = i => (K, z) => {
  const [x, y, , w] = TW[i], h = dir(i), b = w ? 2.1 : 1.35, s = Math.sin(h), o = Math.cos(h), at = (q, v, f = 0) => [x + s * q + o * f, y - o * q + s * f, z + v]; K.frame(x, y, x + o, y + s, z);
  mast(K, x, y, z, h, [[0, b], [3.4, b * .87], [6.6, b * .74], [9.4, b * .63], [11.9, b * .53], [14.2, .62], [16.4, .55], [18.2, .52], [20, .5], [21.8, .48], [23.6, .45], [25.4, .28], [TOP, .06]], .075, ZINC);
  for (const e of [-1, 1]) for (const f of [-1, 1]) K.box(e * b - .3, e * b + .3, f * b - .3, f * b + .3, -.8, .22, FOOT, M.STONE);
  for (const [v, l] of ARMS) for (const e of [-1, 1]) {
    for (const f of [-.5, .5]) { bar(K, at(e * .5, v, f), at(e * l, v, 0), .055, ZINC); bar(K, at(e * .46, v + 1.5, f), at(e * l, v, 0), .045, ZINC); } bar(K, at(e * l * .55, v, -.23), at(e * l * .55, v + .7, 0), .03, ZINC);
    // závěs izolátorů, na kotevním stožáru napnutý do obou stran a pod ním smyčka
    if (w) for (const f of [-1, 1]) { bar(K, at(e * l, v, 0), at(e * l, v - .25, f * 1.5), .075, GLASS); bar(K, at(e * l, v - .25, f * 1.5), at(e * l, v - 1.3, 0), .02, WIRE); } else bar(K, at(e * l, v, 0), at(e * l, v - 1.35, 0), .075, GLASS);
  }
};
// šest vodičů a zemnicí lano mezi dvěma stožáry, prověšené
const span = i => K => {
  const A = TW[i], B = TW[i + 1], ha = dir(i), hb = dir(i + 1), l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = 10, sag = l * l / 11000;
  for (const [v, q, r] of [...ARMS.flatMap(([v, q]) => [[v, q, .02], [v, -q, .02]]), [TOP, 0, .014]]) {
    const end = (T, h, f) => { const e = q && T[3] ? 1.5 * f : 0; return [T[0] + Math.sin(h) * q + Math.cos(h) * e, T[1] - Math.cos(h) * q + Math.sin(h) * e, T[2] + v - (q ? T[3] ? .25 : 1.35 : 0)]; }, a = end(A, ha, 1), b = end(B, hb, -1); let u = a;
    for (let j = 1; j <= n; j++) { const t = j / n, p = a.map((c, k) => c + (b[k] - c) * t); p[2] -= 4 * t * (1 - t) * sag * (q ? 1 : .8); bar(K, u, p, r, WIRE); u = p; }
  }
};
// kotevní stožár stojí v mapě jako přístřešek 5,5 × 5,5 m
const line = TW.flatMap(([x, y, , w], i) => { const S = {A: [x, y], u: [1, 0], box: w ? [-2, 2, -2, 2] : [0, .01, 0, .01], at: [0], solid: [-1, 1].flatMap(e => [-1, 1].map(f => { const b = w ? 2.1 : 1.35; return [e * b - .3, e * b + .3, f * b - .3, f * b + .3]; })), gone: w ? [[x, y]] : []}; return [[S, tower(i)], ...(i < TW.length - 1 ? [[{A: [x, y], u: [1, 0], box: [0, .01, 0, .01], at: [0], solid: []}, span(i)]] : [])]; });

// ---------- osvětlovací věž u seřaďovacího nádraží
const FL = {A: [1461, -757], u: [1, 0], box: [0, .01, 0, .01], at: [0], solid: [[-1, 1, -1, 1]]};
function flood(K, z) {
  const [x, y] = FL.A, H = 30, C = []; for (let i = 0; i <= 14; i++) C.push([i * H / 14, 1 - .55 * i / 14]); mast(K, x, y, z, .35, C, .07, ZINC); K.frame(x, y, x + 1, y, z);
  K.box(-1.4, 1.4, -1.4, 1.4, -1, .25, FOOT, M.STONE); K.box(-1.7, 1.7, -1.2, 1.2, H, H + .1, DARK, M.SHEET);
  for (const h of [.6, 1.15]) for (const [a, b] of [[[-1.7, -1.2], [1.7, -1.2]], [[1.7, -1.2], [1.7, 1.2]], [[1.7, 1.2], [-1.7, 1.2]], [[-1.7, 1.2], [-1.7, -1.2]]]) bar(K, [x + a[0], y + a[1], z + H + h], [x + b[0], y + b[1], z + H + h], .03, ZINC);
  for (const [a, b] of [[-1.7, -1.2], [1.7, -1.2], [1.7, 1.2], [-1.7, 1.2]]) bar(K, [x + a, y + b, z + H], [x + a, y + b, z + H + 1.9], .04, ZINC);
  // světlomety míří na koleje: západ, sever a jih
  for (const h of [1.35, 1.85]) { for (const d of [-.9, -.3, .3, .9]) { K.box(-1.98, -1.72, d - .22, d + .22, h - .2, h + .2, DARK, M.SHEET); K.box(-2, -1.98, d - .18, d + .18, h - .16, h + .16, WHITE, M.LAMP); } for (const u of [-1, -.3]) for (const e of [-1, 1]) K.box(u - .2, u + .2, e * 1.34 - .12, e * 1.34 + .12, h - .2, h + .2, DARK, M.SHEET); }
}

// ---------- druhý přízemní pavilon s panely na střeše, v mapě chybí
const PV = {A: [1499.7, -650.2], u: [1, 0], box: [0, .01, 0, .01], at: [4, 15, 26], solid: [[0, 30.1, 0, 10.3], [4.2, 6.4, -5.4, 0]]};
function pavilion(K, z) {
  const F = site(K, PV, z), L = 30.1, W = 10.3, H = 3.4, O = {c: WHITE, k: M.PLA};
  along(F, [[0, 0], [0, W], [L, W], [L, 0], [0, 0]], (l, i) => { const n = l > 20 ? 9 : 2, us = Array.from({length: n}, (_, j) => (j + .5) * l / n).filter(u => i != 3 || Math.abs(L - u - 5.3) > 2);
    face(K, l, H, us.map((u, j) => i == 1 && j == 1 ? {u, y: .05, w: 1.1, h: 2.3, t: 3, m: 1} : {u, y: .95, w: 1.7, h: 1.45, t: 0, m: 2}), O); for (const u of us) if (i != 1 || Math.abs(u - us[1]) > .1) K.box(u - .95, u + .95, 0, .08, .88, .95, GREY, M.SHEET);
    K.box(0, l, 0, .03, -1.2, .3, GREY, M.STONE); bands(K, 0, l, [[H - .12, H + .22, .1]], GREY, M.SHEET); });
  F(0, 0, L, 0); K.quad(K.w(0, 0, H + .08), K.w(L, 0, H + .08), K.w(L, -W, H + .08), K.w(0, -W, H + .08), K.n(0, 0, 1), FRAME, M.SHEET);
  // pět řad panelů, uprostřed ulička
  for (let r = 0; r < 5; r++) for (const [a, b] of [[4.8, 16.6], [17.1, 29.4]]) { const d = -.9 - r * 1.86, p = [K.w(a, d - 1.55, H + .28), K.w(b, d - 1.55, H + .28), K.w(b, d, H + .52), K.w(a, d, H + .52)]; K.quad(...p, K.n(0, -.15, .99), CELL, M.SHEET); K.quad(K.w(a, d, H + .1), K.w(b, d, H + .1), K.w(b, d, H + .52), K.w(a, d, H + .52), K.n(0, 1, 0), FRAME, M.SHEET);
    for (let u = a + 1; u < b - .3; u += 1.03) K.quad(K.w(u - .02, d - 1.55, H + .29), K.w(u + .02, d - 1.55, H + .29), K.w(u + .02, d, H + .53), K.w(u - .02, d, H + .53), K.n(0, -.15, .99), FRAME, M.SHEET); }
  // spojovací krček k severnímu pavilonu
  F(4.2, 0, 4.2, -5.4); for (const [a, b] of [[[4.2, -5.4], [4.2, 0]], [[6.4, 0], [6.4, -5.4]]]) { const l = F(...a, ...b); face(K, l, 2.8, [{u: l / 2, y: .3, w: l - .9, h: 2.1, t: 0, m: 3}], O); K.box(0, l, -1.1, .12, 2.8, 2.95, GREY, M.SHEET); }
}
export default [...line, [FL, flood], [PV, pavilion]];
