// Kampus Jihočeské univerzity a Akademie věd: aula, rektorát s Filozofickou fakultou a Ústav molekulární biologie rostlin, podle fotografií
import {M, hex, mix, rect, face, slope, frustum, xy, text} from '../kit.js';

// místní osy: u podél jižní zdi na východ, v na sever; F(u0, v0, u1, v1) nastaví rám zdi (ven je vpravo od směru), F() celý půdorys, kde d = -v
const at = (K, S, z) => (u0 = 0, v0 = 0, u1 = 1, v1 = 0) => K.frame(...xy(S, u0, -v0), ...xy(S, u1, -v1), z);
const wt = hex(0xc4c6c7), dk = hex(0x2b2e32), jn = hex(0x6f7274), gy = hex(0x66686b), ro = hex(0x8f9290), bl = hex(0x2f4a72), sh = hex(0x9ea1a2);
// semínka oken, kterým shader dá světlý rám
const SD = [0, 1, 4, 6, 8, 9, 11, 16, 18, 21, 24, 27, 31, 33, 35, 37, 39, 42, 47, 50, 56, 58, 64, 68, 71, 74, 77, 82, 84, 87, 89, 94, 99, 102, 106, 111], sd = i => (SD[(i * 7 + 3) % SD.length] + .5) / 255;
const flat = (K, u0, u1, v0, v1, h, c, k = 0) => K.quad(K.w(u0, -v0, h), K.w(u1, -v0, h), K.w(u1, -v1, h), K.w(u0, -v1, h), K.n(0, 0, 1), c, k);
// prosklená stěna: lišty zakrývají rámy skel, v noci svítí několik polí
const curtain = (K, us, hs, d = 0, c = dk, w = .06) => {
  const a = us[0], b = us[us.length - 1], l = hs[0], h = hs[hs.length - 1];
  for (let i = 0; i + 1 < us.length; i++) for (let j = 0; j + 1 < hs.length; j++) K.glass((us[i] + us[i + 1]) / 2, hs[j] - .06, us[i + 1] - us[i] + .12, hs[j + 1] - hs[j] + .12, d, (i * 5 + j * 3 + (i * j >> 1)) % 13 == 4 ? 6 : 3, sd(i * 5 + j * 3), 0);
  for (const u of us) K.box(u - w, u + w, d, d + .07, l, h, c, M.SHEET, false); for (const y of hs) K.box(a, b, d, d + .06, y - w, y + w, c, M.SHEET, false);
};
// obklad z velkých desek se spárami
const clad = (K, l, h0, h1, us, hs, c, d = 0, j = jn) => { const q = (a, b, e, f, g, k) => K.quad(K.w(a, g, e), K.w(b, g, e), K.w(b, g, f), K.w(a, g, f), K.n(0, 1, 0), k, 0); q(0, l, h0, h1, d, c); for (const u of us) q(u - .02, u + .02, h0, h1, d + .02, j); for (const h of hs) q(0, l, h - .02, h + .02, d + .02, j); };
const step = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n), inner = (a, b, n) => step(a, b, n).slice(1, -1);
const disc = (u, h, r, n = 12) => step(0, Math.PI * 2, n).slice(1).map(a => [u + Math.cos(a) * r, h + Math.sin(a) * r]);

// ---------- aula: bílé desky, tmavý vyšší blok, prosklený předěl se šikmým světlíkem
const AU = {A: [-1827.7, 324.1], u: [.9715, .237], box: [-2, 45, -21, 0], at: [2, 20, 40], solid: [[42.9, 44.9, -7, 0]]};
function aula(K, z) {
  const F = at(K, AU, z), g = 3.4, W = 12, E = 12.4, T = 16.9;
  // jižní strana: bílé pásy a pásová okna
  F(-1.9, 0, 17.6, 0); clad(K, 19.5, -1, W, inner(0, 19.5, 8), [g, 7.6], wt); for (const y of [4.6, 8.8]) curtain(K, step(6, 19.4, 7), [y, y + 1.5], .03);
  F(17.6, -.3, 44.9, -.3); clad(K, 27.3, -1, T, inner(0, 27.3, 11), [g, 7.6, 12.2], wt); for (const y of [4.6, 8.8]) curtain(K, step(.2, 25.6, 13), [y, y + 1.5], .03); K.box(0, 27.3, 0, .5, 10.5, 10.62, sh, M.SHEET); K.box(0, 27.3, 0, .5, 6.3, 6.42, sh, M.SHEET);
  // západ a severozápad: nahoře bílý pás, pod ním sklo
  F(-1.9, 18.9, -1.9, 0); clad(K, 18.9, -1, W, inner(0, 18.9, 8), [g, 7.6], wt); curtain(K, step(.6, 7.8, 4), [.1, 3.2], .03);
  F(18.5, 18.9, -1.9, 18.9); clad(K, 20.4, 7.5, W, inner(0, 20.4, 13), [9.8], wt); curtain(K, step(0, 20.4, 13), [0, 3.3, 7.5]); K.box(0, 20.4, -.3, .05, -1, .05, dk); for (const u of [5, 13]) K.box(u - .22, u + .22, 0, .22, 9.05, 9.25, dk, M.SHEET);
  // prosklený předěl předstupuje před obě křídla
  F(25, 20.1, 18.5, 20.1); curtain(K, [.2, 1.72, 3.25, 4.78, 6.3], [0, 3.3, 5.2, 6.2, 10.6, 13.2]); K.box(-.1, 6.6, -.4, .55, 13.2, 13.42, dk, M.SHEET); for (const e of [0, 6.3]) K.box(e, e + .2, -.4, .08, -1, 13.2, wt);
  F(18.5, 20.1, 18.5, 7); clad(K, 13.1, 0, 13.2, [2.4], [10.6], wt); F(25, 7, 25, 20.1); clad(K, 13.1, 0, 13.2, [10.7], [10.6], wt);
  F(); slope(K, [[18.4, -20.6, 13.42], [25.1, -20.6, 13.42], [25.1, -7, 14.6], [18.4, -7, 14.6]], hex(0x3d4c5a), M.SHEET); for (let i = 0; i <= 8; i++) { const v = 20 - i * 1.6, h = 13.44 + i * 1.6 * .087; K.box(18.4, 25.1, -v - .05, -v + .05, h, h + .1, sh, M.SHEET, false); }
  for (const [a, b] of [[18.4, 1], [25.1, 0]]) { b ? F(a, 20.6, a, 7) : F(a, 7, a, 20.6); K.prism(b ? [[0, 13.1], [13.6, 13.1], [13.6, 14.6], [0, 13.42]] : [[0, 13.1], [13.6, 13.1], [13.6, 13.42], [0, 14.6]], [], -.1, 0, wt); }
  // severovýchod: bílá deska u předělu a velké sklo do rohu, přízemí zasunuté
  F(42.9, 19.3, 25, 19.3); clad(K, 1, g, E, [], [10.4], wt); { F(26 + 16.9, 19.3, 25, 19.3); clad(K, 17.9, g, E, [12.6, 14.4, 16.2], [10.4], wt); curtain(K, step(.9, 11.6, 10), [4.2, 7.2, 10.4, 12.1], .05); K.box(14.9, 15.3, .02, .3, 11.2, 11.4, dk, M.SHEET); }
  F(40.9, 18.6, 25, 18.6); curtain(K, step(0, 15.9, 10), [0, 3.4]); F(40.9, 7, 40.9, 18.6); curtain(K, step(2.4, 11.6, 6), [0, 2.5, 3.4]); K.glass(1.2, 0, 2.2, 2.6, .02, 2, .2, 1); K.box(0, 2.4, -.2, .06, 2.6, 3.4, dk, M.SHEET);
  F(); flat(K, 25, 42.9, 7, 19.3, 3.4, dk); K.box(25, 42.9, -19.3, -7, 3.36, 3.42, gy);
  // východní průčelí: tmavý blok, úzké sklo, bílá stěna s květem, stříška s nápisem
  F(42.9, 7, 42.9, 19.3); clad(K, 12.3, g, E, [2.6, 4.4, 6, 7.6, 9.2, 10.8], [5.3, 6.6, 10.2], wt); curtain(K, [.05, 1.75, 2.5], [4, 6.1, 7.6, 8.7, 10.9, 12.3], .06);
  { const c = hex(0xb23a30); for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * Math.PI * .4; K.prism(disc(10.2 + Math.cos(a) * .5, 10.6 + Math.sin(a) * .5, .29), [], .04, .1, c); } }
  for (const v of [5.4, 11.95]) K.box(v - .3, v + .3, -.7, -.1, -1, g, gy); K.box(-.05, 7.6, -.5, 3.6, 3.35, 3.5, wt); K.box(-.05, 7.6, -.5, 3.7, 3.5, 4.08, wt); K.box(0, 7.55, -.4, 3.6, 4.08, 4.12, sh, M.SHEET);
  { const s = .3, p = s * .92, w = s * .62, d = 3.7, y = 3.63, m = 4, x = i => m - (25 * p - (p - w)) / 2 + i * p, c = dk; text(K, m, y, s, 'AULA JIHOCESKE UNIVERZIT ', d, c, 0);   // Y a háčky, které písmo nemá
    const ln = (a, b, e, f) => { const l = Math.hypot(e - a, f - b), q = -(f - b) / l * .022, r = (e - a) / l * .022; K.prism([[a + q, b + r], [e + q, f + r], [e - q, f - r], [a - q, b - r]], [], d, d + .05, c); };
    const Y = x(24), C = x(9) + w / 2, e = x(13); ln(Y, y + s, Y + w / 2, y + s * .5); ln(Y + w, y + s, Y + w / 2, y + s * .5); ln(Y + w / 2, y, Y + w / 2, y + s * .5); ln(C - .05, y + s * 1.33, C, y + s * 1.14); ln(C, y + s * 1.14, C + .05, y + s * 1.33); ln(e + w * .45, y + s * 1.12, e + w * .75, y + s * 1.33); }
  F(44.9, -.3, 44.9, 7); clad(K, 7.3, -1, T, [1.9, 3.7, 5.5], [3.9, 5.2, 9.4, 13.6], gy, 0, dk); F(44.9, 7, 17.6, 7); clad(K, 27.3, 3.4, T, inner(0, 27.3, 11), [13.6], gy, 0, dk); clad(K, 4, -1, 3.4, [], [], gy); F(17.6, 7, 17.6, -.3); clad(K, 7.3, 9, T, [1.9, 3.7, 5.5], [13.6], gy, 0, dk);
  // střechy a atiky
  F(); flat(K, -1.9, 18.5, 0, 18.9, W - .35, ro); flat(K, 25, 42.9, 7, 19.3, E - .3, ro); flat(K, 17.6, 44.9, -.3, 7, T - .4, ro);
  for (const [a, b, c, d, h] of [[-1.95, 18.45, -.05, .25, W], [-1.95, 18.45, 18.65, 18.95, W], [-1.95, -1.6, .25, 18.65, W], [25, 42.95, 19.05, 19.35, E], [42.65, 42.95, 7, 19.05, E], [17.55, 44.95, -.35, 0, T], [17.55, 44.95, 6.7, 7.05, T], [17.55, 17.9, 0, 6.7, T], [44.6, 44.95, 0, 6.7, T]]) K.box(a, b, -d, -c, h - .45, h + .06, sh, M.SHEET, false);
  for (const [u, v, a, h] of [[5, 13.5, 1.2, 1], [9.5, 4, 1.1, .9], [2.5, 12, .5, .6], [2.8, 4, .5, .6], [32, 14, .5, .8], [30, 16, .5, .5], [38.5, 3.4, 1.6, 1.2]]) { const y = u > 25 ? v < 7 ? T - .4 : E - .3 : W - .35; K.box(u - a / 2, u + a / 2, -v - a, -v + a, y, y + h, sh, M.SHEET, false); }
  for (const [u, v, h] of [[44, 6.4, T], [18.4, 6.4, T], [42.3, 18.6, E], [30, 18.6, E]]) K.lathe(u, -v, h, [[.03, 0], [.015, 2.6], [0, 2.6]], 4, dk, M.SHEET);
}

// ---------- rektorát: skleněné čelo do náměstíčka, nad ním rám střechy, boky z červených desek a ustoupené patro
const RE = {A: [-1898.9, 411.9], u: [.9697, .2443], box: [-14, 65, -27, 3], at: [5, 25, 45, 60], solid: []};
function rektorat(K, z) {
  const F = at(K, RE, z), D = 26.2, G = 16, R = 15.1, X = 62.1, X0 = 55.6, H = 18.7, rd = hex(0x7d4a3c), gl = hex(0xa9aca9), hs = [.05, 3.55, 7.05, 10.45, 13.85, G];
  const us = [0, 1, ...step(3, 25.2, 11).map(u => u), D];
  // čelo: patnáct svislých lišt, dvě výklopná okna, vchod
  F(X, 0, X, D); K.box(0, D, -.4, .02, -1, .05, dk); curtain(K, us, hs); for (const i of [4, 9]) { const a = us[i], b = us[i + 1]; for (const [p, q, r, s] of [[a, b, 13.7, 13.85], [a, b, 12.75, 12.9], [a, a + .14, 12.9, 13.7], [b - .14, b, 12.9, 13.7]]) K.box(p, q, 0, .1, r, s, dk, M.SHEET); }
  K.box(11.6, 14.6, 0, 1.5, 2.75, 2.95, dk, M.SHEET); for (const u of [11.65, 14.55]) K.box(u - .05, u + .05, 0, 1.5, 0, 2.75, dk, M.SHEET); K.glass(13.1, 0, 2.8, 2.75, 1.46, 6, .4, 1);
  F(X, D, X0, D); curtain(K, step(0, X - X0, 5), hs); F(X0, 0, X, 0); curtain(K, step(0, X - X0, 5), hs);
  // červené boky: široká okna, ve třetím patře úzká; severní strana odhadem stejná
  for (const n of [0, 1]) {
    n ? F(54.2, D, 0, D) : F(0, 0, 54.2, 0); const q = []; for (let i = 0; i < 10; i++) { const u = 3 + i * 5.36; for (const y of [.75, 4.5, 8.2]) q.push({u: u - .3 + (y > 5 ? .5 : 0), y, w: 3, h: 2.15, m: 1}); for (const e of [-1.7, .15, 1.9]) q.push({u: u + e, y: 11.75, w: .95, h: 2.35, m: 0}); }
    face(K, 54.2, R, q.map((w, i) => ({...w, t: 5})), {c: rd, k: 0, rev: dk, h0: -1}); K.box(0, 54.2, -.5, .1, R, R + .14, dk, M.SHEET); for (const y of [3.75, 7.45, 11.15]) K.box(0, 54.2, 0, .015, y - .02, y + .02, dk, 0, false);
    n ? F(X0, D - .9, 54.2, D - .9) : F(54.2, .9, X0, .9); K.box(0, 1.4, -.4, 0, -1, R + .2, dk, M.SHEET);
  }
  F(0, D, 0, 0); clad(K, D, 9, R, inner(0, D, 7), [], rd, 0, dk); F(X0, 0, X0, D); K.box(.9, D - .9, -.3, -.02, R, 18.2, gl); curtain(K, step(2, D - 2, 11), [G - .1, 18], 0);
  // ustoupené patro: světlé a břidlicové desky mezi okny
  for (const n of [0, 1]) { n ? F(54, D - 1.7, 1.5, D - 1.7) : F(1.5, 1.7, 54, 1.7); const w = 52.5 / 28; for (let i = 0; i < 28; i++) if (i % 2) K.glass((i + .5) * w, R + .1, w, 3, 0, 5, sd(i), 1); else K.box(i * w, (i + 1) * w, -.3, .03, R, 18.2, i % 6 == 4 ? hex(0x4b525c) : wt, 0, false); }
  F(1.5, D - 1.7, 1.5, 1.7); K.box(0, D - 3.4, -.3, 0, R, 18.2, gl); F(); flat(K, 0, X0, 0, D, R, ro); flat(K, X0, X, 0, D, G - .15, ro);
  // střešní deska a rám se třemi otvory nad terasou
  const c = hex(0x7d8083); K.box(-.3, X0, -D + .2, -.2, 18.15, H, c, M.SHEET); for (const [a, b, p, q] of [[X0, X - 1, .6, 1.9], [X0, X - 1, D - 1.9, D - .6], [X0, X - 1, 8.7, 9.8], [X0, X - 1, 16.4, 17.5], [X - 1, X, .6, D - .6]]) K.box(a, b, -q, -p, 18.05, H, c, M.SHEET);
  for (const v of [1.3, 9.25, 16.95, D - 1.3]) K.box(X - .75, X - .6, -v - .08, -v + .08, G, 18.05, dk, M.SHEET);
  // panely a vzduchotechnika na střeše
  for (let r = 0; r < 14; r++) { if (r == 6 || r == 7) continue; const v = 2.6 + r * 1.55, o = r > 7; for (const [a, b] of o ? [[2, 15.5], [18, 48]] : [[3, 14.5], [17.5, 29], [31, 45]]) slope(K, [[a, -v, H + .12], [b, -v, H + .12], [b, -v - 1, H + .38], [a, -v - 1, H + .38]], hex(0x1c2430), M.SHEET); }
  for (const [u, v, a, b, h] of [[20, 13.4, 2, 1.4, 1.2], [5.5, 13, 1, 1, .9], [32, 13.4, 1.2, 1.3, 1], [27.5, 13, .4, 2, .8], [42, 13.6, 3.4, .5, .9]]) K.box(u - a, u + a, -v - b, -v + b, H, H + h, sh, M.SHEET, false);
  // nižší západní křídlo za spárou (odhad podle výškopisu a leteckého snímku)
  { const a = -12.3, b = -1.5, p = -1.75, q = 26.1, h = 11.6; for (const f of [[a, p, b, p], [b, p, b, q], [b, q, a, q], [a, q, a, p]]) { const l = F(...f), w = []; if (f[0] != b || f[2] != b) for (const y of [.9, 4.6, 8.3]) for (let i = 0, n = Math.round(l / 2.7); i < n; i++) w.push({u: (i + .5) * l / n, y, w: 2.2, h: 1.9, t: 5, m: 1}); face(K, l, h, w, {c: gl, k: 0, rev: dk, h0: -1}); K.box(-.05, l + .05, -.45, .08, h, h + .18, dk, M.SHEET); } F(); flat(K, a, b, p, q, h, ro); K.box(b, 0, -D + 1, -1, -1, 11.4, dk, M.SHEET); }
  // vlajky před vchodem
  for (const [u, v, w] of [[74, 31.6, 0], [78, 32.8, 1]]) { F(); K.lathe(u, -v, -.3, [[.075, 0], [.04, 11.6], [0, 11.65]], 7, wt, M.SHEET); F(u, v, u, v + 1); K.box(-1.35, 0, -.02, .02, 11.3, 11.34, wt, M.SHEET); const n = w ? hex(0xc9c4c4) : hex(0xb0343c); K.box(-1.3, -.1, -.41, -.395, 6.2, 11.3, n, 0, false); K.box(-1.3, -.1, -.4, -.38, 6.2, 11.3, n, 0, false); for (let i = 0; i < 5; i++) { const t = Math.PI / 2 + i * Math.PI * .4; K.prism(disc(-.7 + Math.cos(t) * .27, 9.6 + Math.sin(t) * .27, .15, 8), [], -.38, -.36, w ? hex(0xb0343c) : wt); } }
}

// ---------- Ústav molekulární biologie rostlin: režné cihly, bílé pásy, tři stupně skleníků a loubí u silnice
const BI = {A: [-2009.4, 261.1], u: [.9723, .2336], box: [-1, 51, -40, -2], at: [5, 20, 38], solid: [59, 53.4, 47.8, 42.2, 36.6, 31, 25.4, 20].map(u => [u - .4, u + .4, -40, -39.2])};
function biolog(K, z) {
  const F = at(K, BI, z), br = hex(0x8a5b48), ye = hex(0xb7ac93), wb = hex(0xc6c7c6), po = hex(0xa3adb2), D = 25.5, g = 4.15, B = M.BRICK, U = [36.6, 40.4, 44.2], U0 = 33.4, w = U0 / 6;
  const roof = [16.9, 12.2, 8.2];
  // tři stupně hmoty: nejvyšší patro nejkratší
  F(); K.box(0, U[0], -D, 0, -1, 16.9, br, B); K.box(U[0], U[1], -D, 0, g, 12.2, br, B); K.box(U[1], U[2], -D, 0, g, 8.2, br, B); for (const [a, b, h] of [[U[0], U[1], 12.2], [U[1], U[2], 8.2]]) for (const v of [.15, D - .15]) K.box(a, b + .1, -v - .25, -v + .25, h, h + .14, bl, M.SHEET);
  // pásy oken a parapetů; m převádí u na stranu, ze které se kreslí
  const win = (u, y, a, i) => K.glass(u, y, a, 2, .02, 0, sd(i), 2);
  for (const n of [1, 0]) {
    n ? F(U0, D, 0, D) : F(0, 0, U0, 0); for (let f = 0; f < 3; f++) { const y = 5 + f * 4; for (let i = 0; i < 6; i++) for (const e of [.27, .73]) win((i + e) * w, y, w * .455, i * 3 + f + (e > .5 ? 9 : 0)); K.box(0, U0, 0, .4, y + 2, y + 3.95, wb); K.box(-.02, U0 + .02, 0, .46, y + 3.95, y + 4.05, bl, M.SHEET); for (let i = 0; i <= 6; i++) K.box(Math.max(0, i * w - .25), Math.min(U0, i * w + .25), 0, .14, y, y + 2, br, B, false); }
    // okna u schodů přibývají směrem dolů
    n ? F(U[2], D, U0, D) : F(U0, 0, U[2], 0); const m = u => n ? U[2] - u : u - U0; for (const [u, y] of [[35.6, 5], [35.6, 9], [39.4, 5]]) win(m(u), y, 3.1, u * 3 | 0); { const a = m(U0), b = m(38), s = Math.min(a, b), t = Math.max(a, b); K.box(s, t, 0, .4, 7, 8.95, wb); K.box(s, t, 0, .46, 8.95, 9.05, bl, M.SHEET); }
  }
  { F(0, D, 0, 0); const v = D / 5; for (let f = 0; f < 3; f++) { const y = 5 + f * 4; for (let i = 0; i < 5; i++) if (i != 2) win((i + .5) * v, y, 3.2, i * 4 + f); K.box(0, D, 0, .3, y + 2, y + 3.95, wb); } for (let i = 0; i < 5; i++) win((i + .5) * v, 1, 2.4, i + 30); }
  F(27.2, D, 0, D); for (let i = 0; i < 6; i++) win(2.3 + i * 4.5, 1, 2.4, i + 40);
  // zaoblená atika s modrým lemem
  { F(); const c = [], r = 3; for (const [u, v, a] of [[31.4 - r, 25.1 - r, 0], [.3 + r, 25.1 - r, 1], [.3 + r, 2 + r, 2], [31.4 - r, 2 + r, 3]]) for (let i = 0; i <= 5; i++) { const t = (a + i / 5) * Math.PI / 2; c.push([Math.cos(t), Math.sin(t), u, v]); }
    const P = (q, e, h) => K.w(q[2] + q[0] * (r + e), -(q[3] + q[1] * (r + e)), h), N = c.length; for (let i = 0; i < N; i++) { const a = c[i], b = c[(i + 1) % N], n = q => K.n(q[0], -q[1], 0); for (const [e0, h0, e1, h1, k, m] of [[0, 16.8, 0, 19.35, br, B], [.12, 19.35, .1, 19.5, bl, M.SHEET], [.1, 19.5, -.45, 19.95, bl, M.SHEET]]) K.quad(P(a, e0, h0), P(b, e0, h0), P(b, e1, h1), P(a, e1, h1), [n(a), n(b), n(b), n(a)], k, m); }
    slope(K, c.map(q => [q[2] + q[0] * (r - .45), -(q[3] + q[1] * (r - .45)), 19.95]), hex(0xb9bab8), 0);
    F(31, 25.12, 0, 25.12); for (const u of [8, 12.6, 16.6]) K.glass(u, 17.5, .75, 1.35, .03, 3, .5, 0); F();
    for (const [u, v, a] of [[3.2, 9.3, 1.2], [9, 9.2, 1.2], [15.4, 9.4, 1.2], [21.7, 9.5, 1.2], [27, 9.5, 1.2], [21.7, 19.5, 1.2], [27, 19.6, 1.2], [9.1, 15, 2.2], [34.1, 18.6, 1.2], [34.3, 8.7, 1.2]]) { const h = u > 32 ? 16.9 : 19.95; K.box(u - a, u + a, -v - a, -v + a, h, h + .3, dk, M.SHEET, false); frustum(K, [u - a, u + a, -v - a, -v + a], h + .3, a * .97, h + .3 + a * .8, hex(0x38414a), M.SHEET); } }
  // skleníky na terasách: šikmá střecha, modré rámy, lávka se zábradlím
  U.forEach((a, i) => { const h = [12.2, 8.2, g][i], b = a + 3.1, f = h + 1.7, t = h + 3.3; for (const [p, q] of [[1.4, 12.6], [13.6, 24.6]]) {
    const n = 5, s = step(p, q, n); F(b, p, b, q); for (let j = 0; j < n; j++) K.glass((j + .5) * (q - p) / n, h, (q - p) / n, 1.7, 0, 5, sd(j + i * 6), 1); for (const v of s) K.box(v - p - .06, v - p + .06, 0, .1, h, f, bl, M.SHEET, false); K.box(0, q - p, 0, .12, f - .1, f + .06, bl, M.SHEET);
    for (const y of [.55, 1]) K.box(0, q - p, .5, .54, h + y, h + y + .05, bl, M.SHEET); for (const v of s) K.box(v - p - .025, v - p + .025, .5, .55, h, h + 1, bl, M.SHEET, false);
    F(b, q, a, q); K.prism([[0, h], [3.1, h], [3.1, t], [0, f]], [], -.1, 0, po, M.SHEET); F(a, p, b, p); K.prism([[0, h], [3.1, h], [3.1, f], [0, t]], [], -.1, 0, po, M.SHEET);
    F(); slope(K, [[a, -p, t], [b, -p, f], [b, -q, f], [a, -q, t]], hex(0x8d9ca4), M.SHEET); for (const v of s) slope(K, [[a, -v - .06, t + .05], [b + .1, -v - .06, f + .03], [b + .1, -v + .06, f + .03], [a, -v + .06, t + .05]], bl, M.SHEET); } });
  // přízemí do L
  F(); K.box(U[0], 54.2, -37.5, -3.2, -1, g, br, B); K.box(27.4, U[0], -37.5, -30.7, -1, g, br, B); K.box(33, U[0], -30.7, -D, -1, g, br, B); K.box(33.05, 54.25, -37.4, -25.6, g, g + .05, ro); K.box(48, 54.25, -25.6, -3.2, g, g + .05, ro); K.box(27.4, 33.05, -37.4, -30.7, g, g + .05, ro);
  F(54.2, 3.2, 54.2, 37.5); for (let i = 0; i < 7; i++) win(3 + i * 4.7, .95, 2.4, i + 50); K.box(0, 34.3, 0, .1, g - .25, g + .15, bl, M.SHEET);
  F(54.2, 37.5, 27.4, 37.5); for (const [u, y, a, h] of [[1.6, .6, 2.2, 2.5], [13.4, 1.2, .6, 1.1], [16, .6, 1.2, 2.4], [18.8, .6, 2.2, 2.4], [21.4, .6, 1.1, 2.4], [24, .6, 1.7, 2.4]]) { K.glass(u, y, a, h, .02, 0, sd(u * 2 | 0), a > 1 ? 2 : 0); K.box(u - a / 2 - .06, u + a / 2 + .06, 0, .12, y - .08, y, wb, 0, false); } K.box(0, 26.8, 0, .06, -1, .35, ye, B);
  for (const [u, v, a] of [[51.6, 31.2, .9], [45.5, 30, .9], [39.9, 30.1, 1.1], [51.7, 27.5, .7], [51.5, 24.3, .8]]) { F(); K.box(u - a, u + a, -v - .7, -v + .7, g, g + .75, ye, B, false); K.box(u - a - .15, u + a + .15, -v - .85, -v + .85, g + .75, g + .9, bl, M.SHEET); }
  // loubí
  F(60, 37.5, 19.3, 37.5); K.box(0, 40.7, .02, 2.85, 3.4, 4.02, hex(0xb9b7ae)); K.box(-.1, 40.8, 0, 2.95, 4.02, 4.18, bl, M.SHEET); K.quad(K.w(-.02, 0, 3.7), K.w(-.02, 2.86, 3.7), K.w(-.02, 2.86, 4.02), K.w(-.02, 0, 4.02), K.n(-1, 0, 0), bl, M.SHEET);
  for (const [u] of BI.solid) { const x = 60 - u - .4; K.box(x - .4, x + .4, 1.75, 2.5, -1, 3.4, wb, B, false); } for (let u = 4; u < 40; u += 5.6) K.box(u - .9, u + .9, 1.2, 1.35, 3.3, 3.4, [1, .95, .85], M.LAMP);
}

export default [[AU, aula], [RE, rektorat], [BI, biolog]];
