// Štítného 8, 10 a 12: modrý dům se štukem, žlutobílý funkcionalistický dům s arkýřem a zelený činžák. Průčelí podle fotografií, dvory, střechy a pravá část čísla 12 odhad.
// Vchod státního archivu, Rudolfovská 40: podoba podle fotografie, místo na průčelí je odhad.
import {M, hex, mix, rect, slope, site, text} from '../kit.js';

const dk = hex(0x2f3133), wh = hex(0xcfcdc6), tile = hex(0x9c5a42), sheet = hex(0x44484b), zinc = hex(0x868b8e), pla = hex(0xb9b2a2), pipe = hex(0x3b302c);
// semínka skel: světlý rám, v noci každé jiné okno
const SEED = [7, 124, 60, 203, 84, 167, 28, 228, 106, 45, 188, 146, 72].map(v => (v + .5) / 255), sd = n => SEED[(Math.round(n) % 13 + 13) % 13];
// plocha rovnoběžná se zdí
const plate = (K, a, b, d, h0, h1, c, k = 0) => K.quad(K.w(a, d, h0), K.w(b, d, h0), K.w(b, d, h1), K.w(a, d, h1), K.n(0, 1, 0), c, k);
const P = (K, p, c, k = 0) => K.prism(p, [], 0, 0, c, k);
// zeď s otvory {u, y, w, h, t, m, dp}; g = barva rámu, x = [svislé, vodorovné příčky v poměru]
function wall(K, a, b, h0, h1, ws, c, {d = 0, dp = -.26, k = 0, g, rev = c} = {}) {
  K.prism([[a, h0], [b, h0], [b, h1], [a, h1]], ws.map(q => rect(q.u, q.y, q.w, q.h)), dp, d, c, k, rev);
  ws.forEach((q, i) => {
    const e = dp + .05, l = q.u - q.w / 2, r = q.u + q.w / 2, t = q.y + q.h; K.glass(q.u, q.y - .02, q.w + .04, q.h + .04, e, q.t ?? 0, sd(i * 5 + h0 * 3 + a * 7), q.m ?? 0); if (!q.x) return;
    const f = .075, z = e + .03, s = g ?? wh; plate(K, l, l + f, z, q.y, t, s); plate(K, r - f, r, z, q.y, t, s); plate(K, l + f, r - f, z, q.y, q.y + f, s); plate(K, l + f, r - f, z, t - f, t, s);
    for (const v of q.x[0]) plate(K, l + v * q.w - .05, l + v * q.w + .05, z + .01, q.y + f, t - f, s); for (const v of q.x[1]) plate(K, l + f, r - f, z + .005, q.y + v * q.h - .028, q.y + v * q.h + .028, s);
  });
}
const sill = (K, q, c, d = 0) => K.box(q.u - q.w / 2 - .06, q.u + q.w / 2 + .06, d - .2, d + .07, q.y - .05, q.y, c, 0, false);
// šambrána: boky a nadpraží
const ring = (K, q, c, f = .15, d = .06) => { const l = q.u - q.w / 2, r = q.u + q.w / 2, t = q.y + q.h; K.box(l - f, l, 0, d, q.y, t, c, 0, false); K.box(r, r + f, 0, d, q.y, t, c, 0, false); K.box(l - f, r + f, 0, d, t, t + f, c, 0, false); };
// štukový list: čtyřboký jehlan
const leaf = (K, u, h, a, b, d, c) => { const p = [[-a, 0], [0, -b], [a, 0], [0, b]], o = K.w(u, d + .07, h); for (let i = 0; i < 4; i++) { const [x, y] = p[i], [v, w] = p[(i + 1) % 4]; K.tri(K.w(u + x, d, h + y), K.w(u + v, d, h + w), o, K.n(Math.sign(x + v) * .5, .7, Math.sign(y + w) * .5), c); } };
// boky domu podle řezu p = [[d, výška], …] od ulice dozadu, zadní zeď s okny a střecha
function shell(K, F, L, p, c, rc, rk, ys, n) {
  const D = -p[p.length - 1][0], H = p[p.length - 1][1], r = p.slice().reverse();
  F(L, 0, L, -D); P(K, [[0, -1.5], [D, -1.5], ...r.map(([d, h]) => [-d, h])], c); F(0, -D, 0, 0); P(K, [[0, -1.5], [D, -1.5], ...p.map(([d, h]) => [D + d, h])], c);
  F(L, -D, 0, -D); wall(K, 0, L, -1.5, H, ys.flatMap(y => Array.from({length: n}, (_, i) => ({u: (i + .5) * L / n, y, w: 1.1, h: 1.6, m: 2}))), c);
  F(0, 0, L, 0); for (let i = 0; i + 1 < p.length; i++) { const [a, x] = p[i], [b, y] = p[i + 1]; slope(K, [[0, a, x], [L, a, x], [L, b, y], [0, b, y]], rc[i] ?? rc[0], rk[i] ?? rk[0]); }
}
const gutter = (K, L, d, h, c) => K.box(0, L, d - .07, d + .09, h - .07, h + .08, c, M.SHEET);
const chimney = (K, u, d, h, H, c = hex(0x9a5a45)) => { K.box(u - .4, u + .4, d - .3, d + .3, h, H, c, M.BRICK, false); K.box(u - .48, u + .48, d - .38, d + .38, H, H + .12, zinc); };

// ---------- Štítného 10
const A10 = {A: [746.7, 79.6], u: [.3437, -.9391], box: [3, 11, -14, -6], at: [1, 7, 13], solid: []};
function stit10(K, z) {
  const F = site(K, A10, z), L = 13.95, y = hex(0xc9b380), g = hex(0xc6bfae), T = 12.72;
  F(0, 0, L, 0);
  const v3 = [[.5], [1 / 3, 2 / 3]], lo = [[], [.5]], hi = (u, w) => ({u, y: 6.3, w, h: 2.1, x: v3}), gr = (u, w) => ({u, y: 2.1, w, h: 2.1, x: lo});
  // žlutá křídla vystupují o kousek před bílý střed
  const door = {u: 1.66, y: .22, w: 1.24, h: 2.38, t: 3}, l = [{u: 1.66, y: 3.15, w: 1.25, h: 1.1, x: [[.5], []]}, hi(1.66, 1.25)], r = [gr(12.25, 1.3), hi(12.25, 1.3)], mid = [gr(4.38, 1.3), gr(9.5, 1.32), hi(4.38, 1.3), hi(9.5, 1.3)], top = [4.42, 6.95, 9.5].map(u => ({u, y: 10.3, w: 1.38, h: 1.42, x: v3})), low = [4.35, 6.9, 9.5].map(u => ({u, y: .2, w: .82, h: .56, t: 3})), lr = {u: 12.25, y: .2, w: .82, h: .56, t: 3};
  wall(K, .28, 3.1, -1.5, 9.38, [door, ...l], y, {d: .1}); wall(K, 10.75, L - .28, -1.5, 9.38, [lr, ...r], y, {d: .1}); wall(K, 3.1, 10.75, -1.5, 1.92, low, y, {d: .1}); P(K, [[0, -1.5], [.28, -1.5], [.28, 9.38], [0, 9.38]], y); P(K, [[L - .28, -1.5], [L, -1.5], [L, 9.38], [L - .28, 9.38]], y);
  // střed s kulatým oknem
  const R = Array.from({length: 20}, (_, i) => [6.97 + Math.cos(i * Math.PI / 10) * .51, 3.74 + Math.sin(i * Math.PI / 10) * .51]);
  K.prism([[3.1, 1.92], [10.75, 1.92], [10.75, 9.38], [3.1, 9.38]], [...mid.map(q => rect(q.u, q.y, q.w, q.h)), R], -.26, 0, g); K.glass(6.97, 3.2, 1.08, 1.08, -.2, 3, .2, 0);
  for (const i of [-1, 0, 1]) { K.box(6.97 + i * .24 - .018, 6.97 + i * .24 + .018, .05, .085, 3.02, 4.46, wh, 0, false); K.box(6.27, 7.67, .085, .12, 3.72 + i * .25, 3.756 + i * .25, wh, 0, false); }
  mid.forEach((q, i) => { const e = -.21, a = q.u - q.w / 2, b = q.u + q.w / 2, t = q.y + q.h; K.glass(q.u, q.y - .02, q.w + .04, q.h + .04, e, 0, sd(i * 4 + 1), 0); for (const [m, n, o, p] of [[a, a + .075, q.y, t], [b - .075, b, q.y, t], [a, b, q.y, q.y + .075], [a, b, t - .075, t]]) plate(K, m, n, e + .03, o, p, wh); for (const v of q.x[0]) plate(K, q.u - .05, q.u + .05, e + .045, q.y, t, wh); for (const v of q.x[1]) plate(K, a, b, e + .04, q.y + v * q.h - .03, q.y + v * q.h + .03, wh); });
  for (const q of mid) sill(K, q, dk); for (const q of [...l, ...r]) sill(K, q, dk, .1); for (const q of top) sill(K, q, dk);
  K.box(3.02, 11.15, 0, .2, 1.92, 2.02, y); K.box(3.0, 11.17, 0, .23, 2.02, 2.05, dk, M.SHEET);
  // mřížky sklepních oken s kolečkem
  for (const q of [...low, lr]) { const a = q.u - q.w / 2, d = -.1; for (let i = 0; i < 8; i++) plate(K, a + i * q.w / 7 - .012, a + i * q.w / 7 + .012, d, q.y, q.y + q.h, wh); for (let i = 0; i < 6; i++) plate(K, a, a + q.w, d + .004, q.y + i * q.h / 5 - .012, q.y + i * q.h / 5 + .012, wh); K.lathe(q.u, d, q.y + q.h / 2 - .1, [[0, 0], [.1, .1], [0, .2]], 4, wh, 0); }
  // dveře s okénkem, schod, čísla
  plate(K, door.u - .62, door.u + .62, -.16, .22, 2.6, wh); for (const e of [-1, 1]) plate(K, door.u + e * .5 - .012, door.u + e * .5 + .012, -.155, .25, 2.6, hex(0x8c8b86)); plate(K, 1.5, 1.8, -.15, 1.66, 2.04, dk); for (const h of [1.72, 1.8, 1.88, 1.96]) plate(K, 1.46, 1.84, -.145, h, h + .018, wh); plate(K, 1.5, 1.82, -.15, 1.48, 1.55, dk); plate(K, 1.1, 1.58, -.149, .27, .37, zinc); plate(K, 1.14, 1.19, -.14, 1.1, 1.36, dk);
  K.box(.85, 2.75, 0, .62, -.6, .1, hex(0xa39a86), M.STONE); K.box(.95, 2.5, 0, .4, .1, .21, hex(0xa39a86), M.STONE); K.box(1.55, 1.85, .1, .2, 2.84, 3.06, dk, 0, false); K.box(2.66, 2.92, .1, .125, 2.58, 2.78, hex(0xa02a26), 0, false); K.box(2.66, 2.92, .1, .125, 2.37, 2.56, wh, 0, false); K.box(.42, .8, .1, .125, 1.5, 1.82, wh, 0, false);
  // římsa pod lodžiemi
  K.box(-.02, L + .02, -.1, .3, 9.38, 9.5, y); K.box(-.04, L + .04, -.1, .36, 9.5, 9.56, dk, M.SHEET);
  // patro s lodžiemi v obou rozích
  const a = 3.02, b = 10.9, D = 1.9; wall(K, a, b, 9.5, 12.5, top, g); P(K, [[0, 12.5], [L, 12.5], [L, T], [0, T]], y); for (const [p, q] of [[0, .2], [L - .2, L]]) K.box(p, q, -D, 0, 9.5, 12.5, y);
  for (const [p, q, m] of [[.2, a, 1.15], [b, L - .2, 12.55]]) {
    F(0, -D, L, -D); wall(K, p, q, 9.5, 12.5, [{u: m, y: 9.6, w: 1.45, h: 1.25 + .85, x: [[.5], [.3]]}], g); F(0, 0, L, 0);
    K.quad(K.w(p, -D, 9.56), K.w(q, -D, 9.56), K.w(q, 0, 9.56), K.w(p, 0, 9.56), K.n(0, 0, 1), pla); K.quad(K.w(p, -D, 12.5), K.w(q, -D, 12.5), K.w(q, 0, 12.5), K.w(p, 0, 12.5), K.n(0, 0, -1), g);
    for (const h of [9.8, 10.05, 10.3]) K.box(p, q, .12, .155, h, h + .035, wh, M.SHEET); for (const u of [p + .25, (p + q) / 2, q - .25]) K.box(u - .018, u + .018, .09, .12, 9.56, 10.33, wh, M.SHEET);
  }
  F(a, -D, a, 0); P(K, [[0, 9.5], [D, 9.5], [D, 12.5], [0, 12.5]], g); F(b, 0, b, -D); P(K, [[0, 9.5], [D, 9.5], [D, 12.5], [0, 12.5]], g);
  // arkýř
  F(0, 0, L, 0); const u0 = 5.7, u1 = 8.25, d = 1.05, face = [[u0, 0, u0, d, d], [u0, d, u1, d, u1 - u0], [u1, d, u1, 0, d]];
  K.box(u0, u1, -.05, d, 5.2, 6.62, g); K.box(u0 - .12, u1 + .12, -.05, d + .12, 6.62, 6.74, y); K.box(u0 - .15, u1 + .15, -.05, d + .15, 6.74, 6.79, dk, M.SHEET);
  K.box(u0, u1, -.05, d, 8.97, 9.5, g); K.box(u0 - .12, u1 + .12, -.05, d + .12, 9.5, 9.64, y); K.box(u0 - .18, u1 + .18, -.05, d + .18, 9.64, 9.72, dk, M.SHEET);
  for (const [p, q, r, s, l] of face) { F(p, q, r, s); const n = l > 2 ? 3 : 1, w = (l - .3) / n; K.glass(l / 2, 6.79, l - .1, 2.18, -.06, 0, .11 + l * .1, 0); for (const e of [0, l - .17]) K.box(e, e + .17, -.1, 0, 6.79, 8.97, wh, 0, false); plate(K, .17, l - .17, -.02, 6.79, 6.9, wh); plate(K, .17, l - .17, -.02, 8.85, 8.97, wh); for (let i = 1; i < n; i++) plate(K, .15 + i * w - .07, .15 + i * w + .07, -.02, 6.9, 8.85, wh); for (const h of [7.53, 8.2]) plate(K, .17, l - .17, -.03, h, h + .05, wh); }
  // tmavá, téměř plochá střecha, dvorní strana a nízký přístavek
  shell(K, F, L, [[0, T], [-15.2, 13.2]], pla, [sheet], [M.SEAM], [1.2, 4.3, 7.4, 10.4], 5); K.box(-.02, L + .02, -.05, .34, T, T + .1, dk, M.SHEET); gutter(K, L, .4, T + .06, dk); slope(K, [[0, .34, T + .1], [L, .34, T + .1], [L, -2, T + .13], [0, -2, T + .13]], sheet, M.SEAM);
  chimney(K, 7.4, -8.6, 12.9, 14.3, pla); chimney(K, 4.1, -11, 13, 14.1, pla); K.box(.1, 6.1, -20, -15.2, -1.5, 5.5, pla); K.box(L - .2, L - .08, .1, .22, 0, T, pipe, M.SHEET);
}

// ---------- Štítného 8
const A8 = {A: [741.8, 93.1], u: [.3434, -.9392], box: [3, 11, -12, -4], at: [1, 7, 13], solid: []};
function stit8(K, z) {
  const F = site(K, A8, z), L = 14.27, c = hex(0x9aa2bb), c2 = hex(0x93a3bb), t = hex(0xc9c7c2), t2 = mix(t, c, .25), oc = hex(0xa98436), G = [[1.4, 2.9], [5], [7.25], [9.45], [11.4, 12.88]], us = G.flat(), w = 1.02, x = [[.5], [.66]];
  F(0, 0, L, 0); const o = {g: oc, rev: t}, r3 = us.map(u => ({u, y: 10, w, h: 1.95, x})), r2 = us.map(u => ({u, y: 6.3, w, h: 1.85, x})), r1 = us.slice(2).filter(u => u != 7.25).map(u => ({u, y: 2.25, w, h: 1.95, x})), low = [5, 9.45, 11.4, 12.88].map(u => ({u, y: .4, w: .72, h: .68, t: 3})), gate = {u: 2.15, y: .05, w: 2.5, h: 4.2, t: 3}, dr = {u: 7.25, y: .15, w: 1.1, h: 4.05, t: 3};
  wall(K, 0, L, 5.1, 13.7, [...r2, ...r3], c, o);
  // přízemí: sokl, bosáž po pásech, vjezd a vchod v hlubokém výklenku
  K.prism([[0, -1.5], [L, -1.5], [L, 1.55], [0, 1.55]], [...low.map(q => rect(q.u, q.y, q.w, q.h)), ...[gate, dr].map(q => [[q.u - q.w / 2, q.y], [q.u + q.w / 2, q.y], [q.u + q.w / 2, 1.549], [q.u - q.w / 2, 1.549]])], -.3, .05, c2, 0, t);
  K.prism([[0, 1.55], [L, 1.55], [L, 5.1], [0, 5.1]], [...r1.map(q => rect(q.u, q.y, q.w, q.h)), ...[gate, dr].map(q => [[q.u - q.w / 2, 1.551], [q.u + q.w / 2, 1.551], [q.u + q.w / 2, q.y + q.h], [q.u - q.w / 2, q.y + q.h]])], -.26, 0, c, 0, t);
  r1.forEach((q, i) => { const e = -.21, a = q.u - w / 2, b = q.u + w / 2, T = q.y + q.h; K.glass(q.u, q.y - .02, w + .04, q.h + .04, e, 0, sd(i * 3 + 2), 0); for (const [m, n, h, p] of [[a, a + .08, q.y, T], [b - .08, b, q.y, T], [a, b, q.y, q.y + .08], [a, b, T - .08, T], [q.u - .05, q.u + .05, q.y, T], [a, b, q.y + q.h * .64, q.y + q.h * .7]]) plate(K, m, n, e + .03, h, p, oc); ring(K, q, t); K.box(a - .28, b + .28, 0, .2, 2.11, 2.25, t); });
  for (const q of low) { K.glass(q.u, q.y, q.w, q.h, -.2, 3, .2, 0); ring(K, q, t, .12, .1); K.box(q.u - .12, q.u + .12, .05, .16, q.y + q.h, q.y + q.h + .28, t, 0, false); for (let i = 0; i < 6; i++) plate(K, q.u - .34 + i * .13, q.u - .32 + i * .13, -.05, q.y, q.y + q.h, dk); }
  const bt = [...r1, gate, dr]; for (let h = 1.95; h < 4.7; h += .43) { const e = bt.filter(q => q.y < h + .1 && q.y + q.h + .2 > h).map(q => [q.u - q.w / 2 - .17, q.u + q.w / 2 + .17]).sort((a, b) => a[0] - b[0]); let u = .02; for (const [a, b] of [...e, [L - .02, L]]) { if (a - u > .12) plate(K, u, a, .004, h, h + .045, mix(c, [0, 0, 0], .5)); u = b; } }
  for (const [q, n] of [[gate, 1], [dr, .8]]) { const a = q.u - q.w / 2, b = q.u + q.w / 2, T = q.y + q.h, e = -n; for (const s of [a, b]) { F(...(s == a ? [a, 0, a, -n] : [b, -n, b, 0])); P(K, [[0, -.5], [n, -.5], [n, T], [0, T]], t); } F(0, 0, L, 0); K.quad(K.w(a, e, T), K.w(b, e, T), K.w(b, 0, T), K.w(a, 0, T), K.n(0, 0, -1), t); K.box(a, b, e, 0, -.5, .06, hex(0x8d8a84), M.STONE); plate(K, a, b, e, 2.55, T, t); const u = q == gate ? q.u + .45 : q.u, d = e + .02, W = q == gate ? .68 : .5; K.glass(u, 3, W * 2 - .2, 1.15, d, 0, sd(3), 1); for (const s of [-1, 1]) plate(K, u + s * (W - .06) - .05, u + s * (W - .06) + .05, d + .02, 2.95, 4.15, oc); for (const h of [2.95, 4.08]) plate(K, u - W, u + W, d + .025, h, h + .08, oc); plate(K, u - W, u + W, d + .03, .06, 2.56, hex(0x5f7a86), M.SHEET); for (let i = 1; i < 10; i++) plate(K, u - W + i * W / 5 - .008, u - W + i * W / 5 + .008, d + .04, .15, 2.4, hex(0x3d525c)); plate(K, a, u - W, e + .01, .06, 2.55, t); if (u + W < b - .01) plate(K, u + W, b, e + .01, .06, 2.55, t); ring(K, q, t, .17, .08); }
  for (const [a, b] of [[0, .72], [3.58, 6.52], [7.98, L]]) K.box(a, b, 0, .12, 1.52, 1.62, t, 0, false);
  // hlavní římsa nad přízemím, parapetní pole
  K.box(-.02, L, 0, .1, 4.78, 5.12, t2); K.box(-.02, L, 0, .22, 5.12, 5.25, t); K.box(-.02, L, 0, .32, 5.25, 5.36, t); K.box(-.02, L, 0, .16, 6.1, 6.3, t); K.box(-.02, L, 0, .13, 9.72, 9.84, t); K.box(-.02, L, 0, .2, 9.84, 9.98, t);
  for (const g of G) {
    const a = g[0] - .85, b = g[g.length - 1] + .85; for (const [p, q, r, s] of [[a, b, 5.42, 5.5], [a, b, 5.96, 6.04], [a, a + .08, 5.5, 5.96], [b - .08, b, 5.5, 5.96]]) K.box(p, q, 0, .05, r, s, t, 0, false);
    // první patro: pilastry s hlavicemi, vlys s úponky a římsa
    for (const u of [g[0] - .7, ...g.slice(1).map((v, i) => (v + g[i]) / 2), g[g.length - 1] + .7]) { K.box(u - .11, u + .11, 0, .09, 6.3, 7.9, t, 0, false); K.box(u - .15, u + .15, 0, .13, 6.3, 6.45, t, 0, false); K.box(u - .17, u + .17, 0, .17, 7.98, 8.26, t, 0, false); K.box(u - .13, u + .13, 0, .13, 7.86, 7.98, t2, 0, false); }
    K.box(a, b, 0, .1, 8.26, 9, t); for (const u of g) for (const [x, h, p, q] of [[0, 8.64, .1, .2], [-.28, 8.7, .2, .09], [.28, 8.7, .2, .09], [-.5, 8.55, .12, .09], [.5, 8.55, .12, .09]]) leaf(K, u + x, h, p, q, .1, t2); K.box(a - .1, b + .1, 0, .24, 9, 9.1, t); K.box(a - .15, b + .15, 0, .32, 9.1, 9.18, t);
    for (const u of g) for (const x of [-.55, -.3, 0, .3, .55]) leaf(K, u + x, 9.62 - .16 * (1 - Math.abs(x) * 1.6), .17, .09, 0, t);
    // druhé patro: šambrány, girlandy a římsa na krakorcích
    for (const u of g) { ring(K, {u, y: 10, w, h: 1.95}, t, .13, .08); for (const x of [-.45, -.24, 0, .24, .45]) leaf(K, u + x, 12.42 - .13 * (1 - Math.abs(x) * 2), .14, .09, .05, t); } K.box(a, b, 0, .05, 12.08, 12.62, t, 0, false); for (const u of [a + .12, ...(g[1] ? [(g[0] + g[1]) / 2] : []), b - .12]) { K.box(u - .09, u + .09, 0, .22, 12.4, 12.62, t, 0, false); K.box(u - .07, u + .07, 0, .13, 12.1, 12.4, t, 0, false); } K.box(a - .06, b + .06, 0, .28, 12.62, 12.74, t);
    for (const u of g) { ring(K, {u, y: 13.02, w: .62, h: .26}, t, .07, .05); plate(K, u - .31, u + .31, .01, 13.02, 13.28, dk); }
    for (const u of [a + .1, ...(g[1] ? [(g[0] + g[1]) / 2] : []), b - .1]) { K.box(u - .11, u + .11, 0, .42, 13.28, 13.5, t, 0); K.box(u - .1, u + .1, 0, .26, 13.02, 13.28, t); K.box(u - .08, u + .08, 0, .14, 12.78, 13.02, t, 0, false); }
  }
  K.box(-.02, L, -.05, .5, 13.5, 13.62, t); K.box(-.02, L, -.05, .62, 13.62, 13.76, t); gutter(K, L, .7, 13.76, zinc);
  shell(K, F, L, [[.62, 13.8], [-9.6, 17.6], [-11, 15.9], [-14.5, 15.7]], pla, [sheet, zinc, zinc], [M.SEAM], [1.5, 4.9, 8.4, 11.9], 5); chimney(K, 1.2, -8.2, 16.6, 18.7); chimney(K, 11.6, -7.4, 16.3, 18.5);
  for (const u of [2.1, 5.1, 8.9, 12]) { const q = [[u - .4, -4.2], [u + .4, -4.2], [u + .4, -5.3], [u - .4, -5.3]], h = d => 13.8 + (.62 - d) * .3718 + .07; slope(K, q.map(([a, d]) => [a, d, h(d)]), hex(0xb9c0c4), M.SHEET); }
}

// ---------- Štítného 12
const A12 = {A: [751.5, 66.5], u: [.3428, -.9394], box: [3, 11, -11, -3], at: [1, 7, 13], solid: []};
function stit12(K, z) {
  const F = site(K, A12, z), L = 14.58, c = hex(0xa2bab0), c2 = hex(0x7ba89d), so = hex(0x9c918b), t = hex(0xbdb5a9), us = Array.from({length: 6}, (_, i) => 1.55 + i * 2.3), x = [[.5], []], door = {u: us[3], y: .1, w: 1.3, h: 2.9, t: 3};
  F(0, 0, L, 0); const q = (y, w, h, l = us) => l.map(u => ({u, y, w, h, x})), a = q(2.05, 1.25, 2, us.filter(u => u != door.u)), up = [5.95, 9.1, 12.25].flatMap(y => q(y, 1.25, 1.75)), low = us.filter(u => u != door.u).map(u => ({u, y: .2, w: .75, h: .55, t: 3}));
  K.prism([[0, -1.5], [L, -1.5], [L, 1.25], [0, 1.25]], [...low.map(q => rect(q.u, q.y, q.w, q.h)), [[door.u - .65, .1], [door.u + .65, .1], [door.u + .65, 1.249], [door.u - .65, 1.249]]], -.25, .04, so); for (const q of low) K.glass(q.u, q.y, q.w, q.h, -.2, 3, .3, 0);
  wall(K, 0, L, 1.25, 4.75, [...a, {...door, y: 1.251, h: 1.75}], c2); wall(K, 0, L, 4.75, 16.3, up, c); K.glass(door.u, .1, 1.3, 2.9, -.19, 2, .4, 1);
  for (const q of [...a, ...up]) { ring(K, q, t, .18, .07); K.box(q.u - .9, q.u + .9, 0, .1, q.y - .22, q.y - .12, t, 0, false); K.box(q.u - .96, q.u + .96, 0, .19, q.y - .12, q.y, t); } ring(K, door, t, .2, .08);
  for (const q of a) { for (const h of [.1, .32]) plate(K, q.u - .62, q.u + .62, -.04, q.y + h, q.y + h + .02, wh); for (let i = 0; i < 9; i++) plate(K, q.u - .6 + i * .15, q.u - .585 + i * .15, -.04, q.y, q.y + .34, wh); }
  K.box(-.01, L, 0, .1, 4.68, 4.82, t); K.box(-.01, L, 0, .18, 4.82, 4.98, t);
  K.box(-.02, L, -.05, .18, 15.85, 16.05, t); K.box(-.02, L, -.05, .36, 16.05, 16.3, t); gutter(K, L, .46, 16.38, zinc);
  shell(K, F, L, [[.4, 16.4], [-7.2, 19.6], [-12.8, 17]], pla, [tile, tile], [M.TILE], [1.5, 4.6, 7.8, 11, 14], 5); chimney(K, 7.2, -8.6, 18.6, 20.6); K.box(.25, .37, .04, .16, 0, 16.1, pipe, M.SHEET);
  for (const u of [3.9, 10.8]) { K.box(u - 1.35, u + 1.35, -4.6, -1.5, 16.9, 18.55, wh); K.box(u - 1.5, u + 1.5, -5, -1.3, 18.55, 18.68, zinc, M.SHEET); for (const e of [-.62, .62]) K.glass(u + e, 17.35, 1.05, 1.05, -1.48, 0, sd(u + e), 1); }
}

// ---------- vchod archivu: cihlové pilíře, vypouklý žulový překlad s nápisem, hnědé prosklené dveře
const AR = {A: [778.5, 195.8], u: [-.9499, -.3127], box: [10.8, 17.4, 0, 2.1], at: [11, 14.1, 17], solid: [[10.9, 17.3, -.2, 1.95]]};
function archiv(K, z) {
  const F = site(K, AR, z), L = 25.6, c = 14.1, br = hex(0xb0623f), gr = hex(0x8f8f8d), wd = hex(0x45241c), ch = hex(0xb9bcc0), T = 3.6;
  F(0, 0, L, 0);
  for (const e of [-1, 1]) { K.box(c + e * 1.4 - .3, c + e * 1.4 + .3, 0, 1.98, -.6, T, br, M.BRICK); K.box(c + e * 1.9 - .2, c + e * 1.9 + .2, 0, 1.78, -.6, T, br, M.BRICK); }
  K.box(c + 2.1, c + 3.2, 0, 1.64, -.6, T, br, M.BRICK); K.box(c - 3.2, c - 2.8, 0, 1.64, -.6, T, br, M.BRICK); K.box(c - 2.8, c - 2.1, 0, 1.7, -.6, .62, gr, M.STONE); K.glass(c - 2.45, .62, 0.7, T - .62, 1.56, 3, .4, 0); for (const u of [c - 2.77, c - 2.13]) plate(K, u - .04, u + .04, 1.6, .62, T, wd); for (const h of [.64, 1.7, 2.75]) plate(K, c - 2.8, c - 2.1, 1.605, h, h + .07, wd);
  K.box(c - 3.3, c + 3.3, 0, 2.08, T, T + .14, gr, M.STONE); K.box(c - 1.1, c + 1.1, 0, 1.6, -.5, .05, hex(0x80625a), M.STONE);
  // dveře a světlík
  K.glass(c, .05, 2.2, 2.5, 1, 3, .7, 0); for (const u of [-1.05, 0, 1.05]) plate(K, c + u - .07, c + u + .07, 1.05, .05, 2.55, wd); for (const [h, H] of [[.05, .17], [1.98, 2.1], [2.47, 2.55]]) plate(K, c - 1.1, c + 1.1, 1.055, h, H, wd); plate(K, c - .008, c + .008, 1.06, .05, 2, hex(0x17100e));
  for (const e of [-1, 1]) { for (let i = 0; i < 5; i++) K.box(Math.min(c + e * .05, c + e * .98), Math.max(c + e * .05, c + e * .98), 1.1, 1.135, .22 + i * .15, .25 + i * .15, ch, M.SHEET); const q = [[.98, 1.34], [.6, 1.3], [.3, 1.14], [.14, 1]]; for (let i = 0; i < 3; i++) K.limb([c + e * q[i][0], 1.13, q[i][1]], [c + e * q[i + 1][0], 1.13, q[i + 1][1]], .018, .018, ch, M.SHEET, 5); K.ball(c + e * .07, 1.12, 1.34, .035, ch, M.SHEET, 1, 6); }
  // překlad ve třech plochách, na každé jedno slovo
  const q = [[c - 1.1, 1.62], [c - .38, 1.84], [c + .38, 1.84], [c + 1.1, 1.62]]; ['LITTERA', 'SCRIPTA', 'MANET'].forEach((s, i) => { const [a, b] = [q[i], q[i + 1]], l = F(a[0], a[1], b[0], b[1]); plate(K, 0, l, 0, 2.55, 3, gr, M.STONE); text(K, l / 2, 2.71, .108, s, 0, hex(0xd0d0cc), 0); K.glass(l / 2, 3, l, T - 3, -.03, 3, .5, 0); for (const u of [.03, l - .03]) plate(K, u - .03, u + .03, 0, 3, T, wd); plate(K, 0, l, .005, 3, 3.06, wd); F(0, 0, L, 0); K.quad(K.w(a[0], .9, 2.55), K.w(b[0], .9, 2.55), K.w(b[0], b[1], 2.55), K.w(a[0], a[1], 2.55), K.n(0, 0, -1), hex(0x4c4c4c)); K.lathe((a[0] + b[0]) / 2, 1.4, 2.47, [[0, 0], [.1, .02], [.13, .08]], 10, hex(0xc9bd9c), 0); });
  K.box(c + 1.48, c + 1.68, 1.98, 1.995, 2.42, 2.6, hex(0xa02a26), 0, false); K.box(c + 1.48, c + 1.68, 1.98, 1.995, 2.22, 2.4, wh, 0, false); plate(K, c - 1.58, c - 1.22, 1.985, 1.5, 1.86, hex(0x3c3026));
}

export default [[AR, archiv], [A10, stit10], [A8, stit8], [A12, stit12]];
