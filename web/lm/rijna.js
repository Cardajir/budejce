// Třída 28. října, západní strana: světle zelený dům č. 1 se dvěma věžemi a lososový nárožní dvojdům č. 3 a 5
// průčelí na východ, u běží od jihu k severu
import {Kit, M, hex, mix, arch, rect, face, trim, bands, slope, site, along, balustrade} from '../kit.js';

const gr = hex(0x77767a), br = hex(0x87584a), ir = hex(0x2e2b2c), slate = hex(0x48464a), dark = hex(0x3b3230), gold = hex(0xb08040);
const chim = (K, u, d, h0, h1) => { K.box(u - .5, u + .5, d - .35, d + .35, h0, h1, br, M.BRICK); K.box(u - .6, u + .6, d - .45, d + .45, h1, h1 + .14, gr, M.STONE); };
// plášť mezi dvěma stejně dlouhými obrysy [u, d] ve výškách h0 a h1, m = střed, od kterého míří normály
const skin = (K, a, h0, b, h1, m, c, k) => { for (let i = 0; i < a.length; i++) { const j = (i + 1) % a.length, p = K.w(a[i][0], a[i][1], h0), q = K.w(a[j][0], a[j][1], h0), r = K.w(b[j][0], b[j][1], h1), s = K.w(b[i][0], b[i][1], h1), x = q.map((v, t) => v - p[t]), y = r.map((v, t) => v - q[t]);
  let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = Math.hypot(...n); if (l < 1e-5) continue; const o = K.n((a[i][0] + a[j][0]) / 2 - m[0], (a[i][1] + a[j][1]) / 2 - m[1], 0), e = n[0] * o[0] + n[2] * o[2], g = (Math.abs(e) < l * 1e-3 ? n[1] : e) < 0 ? -l : l; n = n.map(v => v / g); K.quad(p, q, r, s, n, c, k); } };
// čtverec se zkosenými rohy o polovině strany r
const octa = (u, d, r, c = r * .42) => [[r, c - r], [r, r - c], [r - c, r], [c - r, r], [-r, r - c], [-r, c - r], [c - r, -r], [r - c, -r]].map(q => [u + q[0], d + q[1]]);
const stack = (K, u, d, l, c, k) => { for (let i = 1; i < l.length; i++) skin(K, octa(u, d, l[i - 1][0]), l[i - 1][1], octa(u, d, l[i][0]), l[i][1], [u, d], c, k); };
// drobná kulička ozdob, úspornější než ball
const knob = (K, u, d, h, r, c, s = 1) => K.lathe(u, d, h, [[0, -r * s], [r * .85, -r * .5 * s], [r * .85, r * .5 * s], [0, r * s]], 6, c, 0);
const roset = (K, u, h, r, t, d = .1) => { knob(K, u, d, h, r * .5, t, 1.1); for (const e of [-1, 1]) { K.limb([u + e * r * .6, d, h - r * .2], [u + e * r * 1.5, d - .03, h + r * .25], r * .3, r * .1, t, 0, 3); } };

// obloukový pás: vnější poloosy a, b, tloušťka t, svislé patky délky s pod úrovní h
const bow = (u, h, a, b, t, s = 0, n = 12) => { const o = [], i = []; for (let k = 0; k <= n; k++) { const f = k / n * Math.PI; o.push([u + Math.cos(f) * a, h + Math.sin(f) * b]); i.unshift([u + Math.cos(f) * (a - t), h + Math.sin(f) * (b - t)]); } return s ? [[u + a, h - s], ...o, [u - a, h - s], [u - a + t, h - s], ...i, [u + a - t, h - s]] : [...o, ...i]; };

// ---------- dům č. 1
const S1 = {A: [2.8, 534], u: [.12, .9928], box: [12, 20, -14, -7], at: [2, 8, 16, 24, 31], solid: []};
const G = hex(0xabb5a9), W = hex(0xbfc3bf), W2 = hex(0xb1b6b1);
// lastura v obloukové nadokenní římse
const shell = (K, u, y, w) => { const a = w / 2 + .3; K.prism(arch(u, y, a * 2, .02, a * .85, 10), [], 0, .06, W); for (let i = 0; i < 5; i++) { const f = (.12 + i / 4 * .76) * Math.PI, r = a * .72; K.limb([u, .1, y + .1], [u + Math.cos(f) * r, .12, y + .08 + Math.sin(f) * r * .82], .04, .1, W, 0, 3); }
  K.prism(bow(u, y + .16, a + .1, a * .85 + .1, .16), [], 0, .34, W2); K.prism(bow(u, y + .16, a + .14, a * .85 + .14, .04), [], 0, .38, slate, M.SHEET); for (const e of [-1, 1]) { K.box(u + e * (a + .2) - .28, u + e * (a + .2) + .28, 0, .38, y, y + .17, W2); K.box(u + e * (a + .04) - .13, u + e * (a + .04) + .13, 0, .24, y - .42, y, W); K.limb([u + e * (a + .1), .09, y - .5], [u + e * (a + .38), .06, y - .95], .1, .05, W, 0, 3); } };
// dekorovaná stěna: osy us, délka L, dveře ve středu na ose door
function deco(K, L, us, H, door = -1) {
  const lv = [[2.05, 2.5], [6.7, 2.55], [11.15, 2.15]], q = us.flatMap(u => lv.map(([y, h], i) => i == 0 && u == door ? {u, y: .15, w: 1.9, h: 4, r: .5, t: 2, m: 2} : {u, y, w: 1.15, h, t: 0, m: 2}));
  face(K, L, H, [...q, ...us.filter(u => u != door).map(u => ({u, y: .3, w: 1.0, h: .75, t: 3, m: 0}))], {c: G, k: 0, rev: W2, dp: -.28});
  // bosovaný sokl: světlé pásy přerušené u oken
  for (let i = 0; i < 7; i++) { const y = .95 + i * .62; let a = 0; for (const u of [...us, null]) { const r = u == null ? 0 : u == door ? 1.75 : .92, e = u == null ? L : u - r; if (e - a > .15) K.box(a, e, 0, .09, y, y + .4, W, 0, false); a = u + r; } }
  bands(K, 0, L, [[5.25, 5.45, .12], [5.45, 5.72, .26], [5.72, 5.84, .36]], W); K.box(0, L, 0, .38, 5.84, 5.88, slate, M.SHEET); bands(K, 0, L, [[6.38, 6.54, .1]], W);
  for (const u of us) {
    const [a, b, c] = lv.map(([y, h]) => ({u, y, w: 1.15, h}));
    if (u != door) { trim(K, a, W, {f: .22}); K.box(u - .2, u + .2, 0, .26, 4.62, 5.15, W); roset(K, u, 4.98, .28, W, .22); for (let i = -2; i <= 2; i++) K.box(u + i * .2 - .014, u + i * .2 + .014, .04, .07, 2.08, 4.5, W, M.SHEET, false); for (const h of [2.35, 3.3, 4.2]) K.box(u - .56, u + .56, .03, .06, h, h + .035, W, M.SHEET, false); for (const e of [-1, 0, 1]) K.prism([[u + e * .33 - .14, 1.12], [u + e * .33 + .14, 1.12], [u + e * .46 + .16, 1.66], [u + e * .46 - .16, 1.66]], [], 0, .18, W); }
    trim(K, b, W, {f: .24}); K.box(u - .9, u + .9, 0, .16, 6.02, 6.4, W2); roset(K, u, 6.2, .2, W, .18); if (u == door) { K.prism([[u - 1.05, 9.75], [u + 1.05, 9.75], [u, 10.75]], [[[u - .7, 9.87], [u + .7, 9.87], [u, 10.5]]], 0, .34, W2); K.box(u - 1.1, u + 1.1, 0, .36, 9.6, 9.75, W2); roset(K, u, 10.1, .34, W, .16); } else shell(K, u, 9.62, 1.15);
    trim(K, c, W, {f: .22, sill: 0}); for (const e of [-1, 1]) K.box(u + e * .86 - .1, u + e * .86 + .1, 0, .08, 12.7, 13.4, W); K.box(u - .95, u + .95, 0, .26, 10.93, 11.1, W2); K.box(u - .96, u + .96, 0, .28, 11.1, 11.13, slate, M.SHEET); roset(K, u, 13.75, .3, W, .14); K.box(u - .14, u + .14, 0, .2, 13.15, 13.6, W);
  }
}
// ženská herma na pilastru
const herm = (K, u, s) => { const d = .42, L = (a, b, r0, r1) => K.limb(a, b, r0, r1, W, 0, 5);
  K.box(u - .42, u + .42, 0, .5, 10.72, 10.95, W); K.prism([[u - .16, 10.1], [u + .16, 10.1], [u + .3, 10.72], [u - .3, 10.72]], [], 0, .36, W2); roset(K, u, 10.3, .2, W, .34); K.prism([[u - .17, 10.95], [u + .17, 10.95], [u + .27, 12.3], [u - .27, 12.3]], [], 0, .42, W);
  for (const [e, f] of [[-.2, .16], [0, .2], [.2, .1]]) L([u + e, d + .02, 12.55], [u + e * .5 + .04, d - .02, 11.9 - f], .15, .07); L([u, d, 12.45], [u, d + .02, 12.85], .27, .19); L([u, d, 12.85], [u, d + .02, 13.32], .19, .25); for (const e of [-1, 1]) knob(K, u + e * .12, d + .22, 13.22, .11, W); L([u, d, 13.4], [u, d + .03, 13.65], .09, .09); K.ball(u + s * .03, d + .06, 13.82, .17, W, 0, 1.2, 8); knob(K, u, d - .03, 13.92, .2, W);
  L([u + s * .27, d, 13.38], [u + s * .55, d + .1, 13.75], .09, .07); L([u + s * .55, d + .1, 13.75], [u + s * .16, d + .06, 14.05], .07, .05); L([u - s * .27, d, 13.38], [u - s * .34, d + .08, 12.95], .09, .06); L([u - s * .34, d + .08, 12.95], [u - s * .05, d + .28, 12.7], .06, .05);
  K.box(u - .3, u + .3, 0, .4, 14.05, 14.2, W); K.box(u - .4, u + .4, 0, .5, 14.2, 14.36, W); };
const corn = (K, a, b, H, e0 = 0, e1 = 0) => { K.box(a, b, 0, .14, H - 1.05, H - .92, W); K.box(a - e0 * .3, b + e1 * .3, -.1, .3, H - .62, H - .42, W); K.box(a - e0 * .55, b + e1 * .55, -.1, .55, H - .42, H - .12, W); K.box(a - e0 * .65, b + e1 * .65, -.1, .65, H - .12, H, slate, M.SHEET); };
const rust = (K, a, b, h0, h1) => { for (let h = h0; h < h1 - .2; h += .46) K.box(a, b, 0, .13, h, Math.min(h + .42, h1), W, 0, false); };
function tower(K, u, d, H) {
  const T = H + 3.3; stack(K, u, d, [[2.2, H - .3], [2.2, T - .7]], W, M.BOSS); stack(K, u, d, [[2.3, T - 1], [2.34, T - .86], [2.2, T - .84]], W2, 0); stack(K, u, d, [[2.2, T - .7], [2.4, T - .6], [2.45, T - .42], [2.75, T - .36], [2.78, T - .12]], W, 0); stack(K, u, d, [[2.86, T - .12], [2.86, T], [1.9, T + .14]], dark, M.SHEET);
  const N = (f, g) => { for (const [x, y] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) f(x, y, y || 1, x); };
  // girlandy a konzolky ze všech čtyř stran
  N((x, y) => { const p = (a, r) => [u + x * r + y * a, d + y * r + x * a]; for (const e of [-1, 1]) { K.limb([...p(e * .15, 2.24), T - 1.65], [...p(e * .75, 2.24), T - 1.35], .12, .09, W, 0, 5); K.limb([...p(e * .75, 2.24), T - 1.35], [...p(e * 1.15, 2.24), T - 1.1], .09, .04, W, 0, 5); } K.ball(...p(0, 2.24), T - 1.68, .17, W, 0, 1, 6); for (const a of [-1, 0, 1]) { const q = p(a, 2.4); K.box(q[0] - .13, q[0] + .13, q[1] - .13, q[1] + .13, T - .66, T - .38, W); } });
  // zvonová báň: tambur, šupiny, žebra, lucerna a zlacená makovice
  const b = [[1.9, T + .05], [1.8, T + .5], [2.08, T + .62], [2.08, T + .78], [1.86, T + .84], [1.98, T + 1.3], [1.86, T + 1.85], [1.55, T + 2.4], [1.05, T + 2.85], [.55, T + 3.1]];
  stack(K, u, d, b.slice(0, 5), dark, M.SHEET); stack(K, u, d, b.slice(4), slate, M.SLATE);
  for (let i = 5; i < b.length; i++) { const p = octa(u, d, b[i - 1][0]), q = octa(u, d, b[i][0]); for (let j = 0; j < 8; j++) K.limb([...p[j], b[i - 1][1]], [...q[j], b[i][1]], .09, .08, dark, M.SHEET, 3); }
  N((x, y) => { const cu = u + x * 1.95, cd = d + y * 1.95; K.ball(cu, cd, T + 1.45, .34, dark, M.SHEET, 1.15, 8); K.lathe(u + x * 2.14, d + y * 2.14, T + 1.45, [[0, -.22], [.18, -.12], [.18, .12], [0, .22]], 6, ir, M.SHEET); });
  for (const [x, y] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) K.lathe(u + x * 1.55, d + y * 1.55, T + .8, [[.2, 0], [.1, .2], [.2, .5], [.16, .75], [.05, .9], [.08, 1], [0, 1.1]], 6, dark, M.SHEET);
  K.lathe(u, d, T + 3, [[.62, 0], [.6, .15], [.34, .28], [.3, .45], [.52, .62], [.55, .85], [.4, 1.02], [.2, 1.1], [.17, 1.3]], 10, dark, M.SHEET); K.lathe(u, d, T + 4.25, [[.17, 0], [.36, .12], [.15, .3], [.18, .42], [.27, .62], [.24, .88], [.06, 1.02], [.02, 1.4], [0, 1.41]], 10, gold, M.GOLD);
}
function police(K, z) {
  const F = site(K, S1, z), H = 16.6, L = 32.55, a = 5.45, b = 27.05, m = -4.07, top = 17.5;
  // křídla s hermami, obloukovou římsou a věží
  for (const u0 of [0, b]) {
    const w = a, c = w / 2; F(u0, 0, u0 + w, 0); deco(K, w, [c], H - .2);
    rust(K, 0, .95, 6.6, 10); rust(K, w - .95, w, 6.6, 10); K.box(0, w, 0, .16, 10.62, 10.76, W2); for (const e of [.5, w - .5]) K.box(e - .48, e + .48, 0, .14, 10.76, 15.6, W, 0, true); herm(K, .5, -1); herm(K, w - .5, 1);
    K.prism(arch(c, 14.5, 1.6, .9, .8, 14), [arch(c, 14.62, .84, .56, .42, 12)], 0, .16, W); K.prism(Array.from({length: 14}, (_, i) => [c + Math.cos(i / 7 * Math.PI) * .46, 15.12 + Math.sin(i / 7 * Math.PI) * .52]), [], 0, .03, ir, M.SHEET); K.box(c - .17, c + .17, 0, .36, 15.68, 16.35, W);
    for (const e of [.5, w - .5]) for (let i = -1; i <= 1; i++) K.box(e + i * .22 - .07, e + i * .22 + .07, .14, .22, 14.45, 15.5, W, 0, false);
    corn(K, -.02, 1.3, H, u0 ? 1 : 0, 0); corn(K, w - 1.3, w, H, 0, u0 ? 0 : 1);
    K.prism(bow(c, 15.98, 1.56, 1.45, .42, 0, 16), [], -.3, .55, W); K.prism(bow(c, 15.98, 1.66, 1.52, .08, 0, 16), [], -.9, .66, slate, M.SHEET); K.prism(arch(c, 15.9, 2.6, .05, 1.2, 14), [], -.3, .02, G);
    tower(K, c, -2.75, H);
  }
  // vnitřní boky křídel
  F(a, 0, a, m); deco(K, -m, [2.15], H - .2); rust(K, 0, .8, 6.6, 15.4); corn(K, 0, -m, H, 1, 0); F(b, m, b, 0); deco(K, -m, [1.92], H - .2); rust(K, -m - .8, -m, 6.6, 15.4); corn(K, 0, -m, H, 0, 1);
  // střední část: sedm os, vchod uprostřed
  F(a, m, b, m); const l = b - a, us = Array.from({length: 7}, (_, i) => (i + .5) * l / 7), D = us[3]; deco(K, l, us, H - .2, D); corn(K, 0, l, H);
  for (let i = 0; i <= 7; i++) { const u = Math.max(.25, Math.min(l - .25, i * l / 7)); K.box(u - .2, u + .2, 0, .48, 15.45, 16, W); K.box(u - .15, u + .15, 0, .3, 14.95, 15.45, W); K.prism([[u - .06, 13.1], [u + .06, 13.1], [u + .13, 14.95], [u - .13, 14.95]], [], 0, .12, W); knob(K, u, .1, 13.1, .12, W, 1); knob(K, u, .14, 14.2, .15, W, 1); }
  for (const u of us) { K.box(u - .75, u + .75, 0, .1, 14.7, 15.35, W2, 0, true); roset(K, u, 15.02, .36, W, .15); }
  // portál se sloupy a balkónem mezi závity
  for (const e of [-1, 1]) { K.box(D + e * 1.4 - .3, D + e * 1.4 + .3, 0, .62, -.6, .9, W2); K.lathe(D + e * 1.4, .32, .9, [[.27, 0], [.22, .12], [.2, 3], [.3, 3.15], [.3, 3.35], [0, 3.36]], 8, W, 0); K.box(D + e * 1.4 - .34, D + e * 1.4 + .34, 0, .66, 4.25, 5.2, W); K.limb([D + e * 1.75, .6, 5.95], [D + e * 1.15, .6, 6.5], .2, .24, W, 0, 7); K.limb([D + e * 1.15, .1, 6.5], [D + e * 1.15, .75, 6.5], .26, .26, W, 0, 8); }
  roset(K, D, 4.75, .42, W, .2); K.box(D - 2, D + 2, 0, .85, 5.45, 5.86, W); K.box(D - .85, D + .85, .5, .75, 6.6, 6.72, W); for (let u = D - .7; u <= D + .71; u += .28) K.lathe(u, .62, 5.86, [[.05, 0], [.1, .22], [.04, .5], [.07, .74]], 5, W, 0);
  K.box(D - 1, D + 1, 0, .6, -.6, .14, gr, M.STONE);
  // vývěsní štít na jižním křídle
  F(0, 0, a, 0); K.box(1.3, 1.36, 0, .75, 3.45, 4.1, hex(0xbdb9a4)); K.box(1.29, 1.37, .1, .7, 3.7, 3.9, hex(0x1d3a7a));
  // plné štíty a zadní strana
  F(0, -14, 0, 0); K.prism([[0, -1.5], [14, -1.5], [14, H - .1], [8.9, top], [0, top]], [], -.3, 0, W2); F(L, 0, L, -14); K.prism([[0, -1.5], [14, -1.5], [14, top], [5.1, top], [0, H - .1]], [], -.3, 0, W2);
  const back = (n, len, h, f = 0) => face(K, len, h, Array.from({length: n}, (_, i) => (i + .5) * len / n).flatMap(u => [2, 6.7, 11.1].map(y => ({u, y, w: 1.15, h: 2, t: 0}))), {c: W2, k: 0, dp: -.2});
  F(25.7, -20.5, 4.36, -20.5); back(7, 21.34, 15.05); bands(K, 0, 21.34, [[14.8, 15.05, .2]], W2); F(L, -14, 25.7, -14); back(2, L - 25.7, top); F(4.36, -14, 0, -14); back(1, 4.36, top);
  for (const [u, s] of [[4.36, 1], [25.7, -1]]) { s > 0 ? F(u, -20.5, u, -14) : F(u, -14, u, -20.5); const p = s > 0 ? [[0, -1.5], [6.5, -1.5], [6.5, 18.85], [0, 15.05]] : [[0, -1.5], [6.5, -1.5], [6.5, 15.05], [0, 18.85]]; K.prism(p, [], -.3, 0, W2); }
  // břidlicová mansarda s pásovými vikýři, ploché střechy křídel
  F(0, 0, L, 0); const r0 = 5, r1 = 27.5, x0 = 7.6, x1 = 24.9, f = -8.3, g = -10.9, R = 20.7; slope(K, [[r0, m + .5, H], [r1, m + .5, H], [x1, f, R], [x0, f, R]], slate, M.SLATE); slope(K, [[x0, f, R], [x1, f, R], [x1, g, R], [x0, g, R]], gr, M.SHEET);
  slope(K, [[4.2, -20.8, 14.95], [25.9, -20.8, 14.95], [x1, g, R], [x0, g, R]], slate, M.SLATE); slope(K, [[r0, m + .5, H], [x0, f, R], [x0, g, R], [4.2, -20.8, 14.95]], slate, M.SLATE); slope(K, [[r1, m + .5, H], [x1, f, R], [x1, g, R], [25.9, -20.8, 14.95]], slate, M.SLATE);
  for (const [p, q] of [[0, 6.4], [26.1, L]]) K.box(p, q, -14, -.35, H - .15, H + .02, gr, M.SHEET); for (const [p, q] of [[0, 6.4], [26.1, L]]) { K.box(p, q, -14, -5.1, H, top, W2); K.box(p, q, -14.1, -5, top, top + .08, gr, M.SHEET); }
  for (const e of [x0, x1]) for (const d of [f, g]) K.lathe(e, d, R, [[.14, 0], [.05, .3], [.12, .5], [.03, .7], [0, 1.5]], 6, ir, M.SHEET);
  for (const u of [us[1], us[3], us[5]].map(v => v + a)) { K.box(u - 1.75, u + 1.75, -8, -5.15, H + .55, H + 1.75, dark, M.SHEET); for (const e of [-1.1, 0, 1.1]) { K.prism(rect(u + e, H + .7, .95, .95), [rect(u + e, H + .78, .79, .79)], -5.15, -5.08, br, M.WOOD); K.glass(u + e, H + .76, .83, .83, -5.12, 5, .3 + e * .1, 2); } K.box(u - 2, u + 2, -8.2, -4.75, H + 1.75, H + 1.88, dark, M.SHEET); }
  chim(K, 11.5, -11.8, 19.5, 22); chim(K, 21, -11.8, 19.5, 22);
}

// ---------- nárožní dvojdům č. 3 a 5
const S2 = {A: [6.3, 566.3], u: [.125, .9922], box: [3, 25, -12, -4], at: [2, 10, 18, 26], solid: []};
const P = hex(0xbd9684), P2 = hex(0xb39a8b), C = hex(0xb4aa9b), C2 = hex(0xa49a8c);
const spike = (K, u, d, h) => { K.box(u - .2, u + .2, d - .2, d + .2, h, h + .12, gr, M.STONE); K.lathe(u, d, h + .12, [[.2, 0], [.22, .1], [.12, .2], [.07, .75], [0, .85]], 6, ir, M.STONE); };
// okna osy: přízemí, 1. patro s vlnitou římsou, 2. patro s trojúhelníkem
const axis = u => [{u, y: 2.85, w: 1.1, h: 2.05}, {u, y: 7.3, w: 1.1, h: 2.1}, {u, y: 11.45, w: 1.1, h: 2.0}].map(q => ({...q, t: 5, m: 2}));
const cella = u => ({u, y: .35, w: .85, h: .9, r: .3, t: 3, m: 0}), oval = u => ({u, y: 14.72, w: .8, h: .44, r: .2, t: 3, m: 1});
function dress(K, u, lo = true, bal = false) {
  const [a, b, c] = axis(u); if (lo) { trim(K, a, C, {f: .17}); roset(K, u, 5.1, .15, C, .12); K.box(u - .5, u + .5, 0, .08, 2.42, 2.66, C, 0, true); }
  trim(K, b, C, {f: .2, sill: !bal}); for (const e of [-1, 1]) { K.box(u + e * .9 - .1, u + e * .9 + .1, 0, .1, 7.6, 9.6, C); K.box(u + e * .84 - .16, u + e * .84 + .16, 0, .24, 9.6, 9.95, C); } K.box(u - .8, u + .8, 0, .07, 9.62, 9.95, C);
  // vlnitá římsa s kartuší
  const h = 9.98; K.prism([[-1.12, 0], [1.12, 0], [1.12, .14], [.62, .2], [.42, .62], [.2, .74], [-.2, .74], [-.42, .62], [-.62, .2], [-1.12, .14]].map(q => [u + q[0], h + q[1]]), [[[u - .4, h + .12], [u + .4, h + .12], [u + .26, h + .56], [u - .26, h + .56]]], 0, .32, C2); K.ball(u, .1, h + .32, .24, C, 0, 1, 7);
  if (!bal) K.box(u - .75, u + .75, 0, .1, 6.72, 7.1, P2, 0, true);
  trim(K, c, C, {f: .19}); K.box(u - .75, u + .75, 0, .08, 10.98, 11.24, C, 0, true); for (const e of [-1, 1]) K.box(u + e * .86 - .08, u + e * .86 + .08, 0, .1, 12.2, 13.7, C); K.box(u - .85, u + .85, 0, .06, 13.65, 14, C); roset(K, u, 13.95, .26, C, .13);
  K.prism([[u - 1.05, 14.08], [u - 1.05, 13.98], [u - .5, 13.98], [u - .5, 14.12], [u, 14.36], [u + .5, 14.12], [u + .5, 13.98], [u + 1.05, 13.98], [u + 1.05, 14.08], [u, 14.58]], [], 0, .3, C2);
}
const oculus = (K, u) => { K.prism(arch(u, 14.66, 1, .28, .28, 10), [arch(u, 14.72, .8, .24, .2, 10)], 0, .07, C); };
// pilastr s bosáží nebo ornamentem
const pil = (K, u, w) => { K.box(u - w / 2, u + w / 2, 0, .12, 6.5, 14.65, C, 0, true); K.box(u - w * .36, u + w * .36, .12, .17, 12.4, 14.3, C2, 0, true); for (const h of [9.2, 13.8, 12.7]) knob(K, u, .17, h, w * .22, C, 1.6); K.box(u - w / 2 - .06, u + w / 2 + .06, 0, .22, 14.4, 14.65, C); K.box(u - w / 2, u + w / 2, 0, .16, 0, 5.55, C2, M.BOSS); };
const top2 = (K, a, b, H, e0 = 0, e1 = 0) => { K.box(a, b, -.1, .1, 14.62, 14.7, C); K.box(a - e0 * .3, b + e1 * .3, -.1, .3, H - .68, H - .5, C); K.box(a - e0 * .55, b + e1 * .55, -.1, .55, H - .5, H - .12, C); K.box(a - e0 * .62, b + e1 * .62, -.1, .62, H - .12, H, C2); const n = Math.max(1, Math.round((b - a) / 1.0)); for (let i = 0; i <= n; i++) { const u = a + .12 + (b - a - .24) * i / n; K.box(u - .1, u + .1, 0, .44, H - 1.2, H - .68, C); } };
const mid2 = (K, a, b, e0 = 0, e1 = 0) => { K.box(a - e0 * .1, b + e1 * .1, -.1, .12, 5.5, 5.72, C); K.box(a - e0 * .28, b + e1 * .28, -.1, .28, 5.72, 5.98, C); K.box(a - e0 * .3, b + e1 * .3, 0, .3, 5.98, 6.02, gr, M.SHEET); K.box(a, b, 0, .1, 6.35, 6.5, C); K.box(a, b, -.1, .1, 2.12, 2.28, C2); K.box(a, b, 0, .1, -1, .3, gr, M.STONE); };
function wall(K, L, us, H, bal = -1) { face(K, L, H - .1, us.flatMap(u => [...axis(u), cella(u), oval(u)]), {c: P, k: 0, rev: C2, dp: -.25}); mid2(K, 0, L); top2(K, 0, L, H); us.forEach(u => { dress(K, u, true, u == bal); oculus(K, u); });
  // spárovaná omítka přízemí
  for (let i = 0; i < 6; i++) { const y = 2.35 + i * .53; let a = 0; for (const u of [...us, L + 1]) { const e = Math.min(L, u - .76); if (e - a > .1) K.box(a, e, 0, .05, y, y + .47, P, 0, true); a = u + .76; } } }
const balcony = (K, u) => { const w = 1.45, d = 1.1; K.box(u - w, u + w, 0, d, 6.3, 6.5, C2, M.STONE); for (const e of [-1, 1]) { K.limb([u + e * 1, .1, 5.5], [u + e * 1, d - .25, 6.2], .16, .15, C, 0, 6); K.ball(u + e * 1, d - .2, 6.12, .2, C, 0, 1, 6); }
  for (const h of [6.6, 7.42]) { K.box(u - w, u + w, d - .07, d - .03, h, h + .05, ir, M.SHEET); for (const e of [-1, 1]) K.box(u + e * (w - .05) - .02, u + e * (w - .05) + .02, 0, d - .04, h, h + .05, ir, M.SHEET); } for (let i = 0; i <= 20; i++) { const x = u - w + .05 + i * (2 * w - .1) / 20; K.box(x - .012, x + .012, d - .06, d - .035, 6.5, 7.44, ir, M.SHEET, false); } for (let i = 0; i < 5; i++) for (const e of [-1, 1]) K.box(u + e * (w - .05) - .012, u + e * (w - .05) + .012, .12 + i * .2, .145 + i * .2, 6.5, 7.44, ir, M.SHEET, false); };
function corner(K, z) {
  const F = site(K, S2, z), H = 16.1, r = .28;
  const lace = (a, b, d = 0) => { balustrade(K, a, b, d, H, C, 1.05, .3, 1.7); };
  // východ: krajní rizalit, tři osy, vchody, tři osy, nárožní rizalit
  F(0, r, 3.8, r); wall(K, 3.8, [1.9], H); pil(K, .45, .6); pil(K, 3.35, .6); lace(.1, 3.7, .1); spike(K, .3, .1, H + 1.09); spike(K, 3.5, .1, H + 1.09);
  for (const [a, b] of [[3.8, 10.4], [16.3, 23.1]]) { F(a, 0, b, 0); const l = b - a, us = [.17, .5, .83].map(t => t * l); wall(K, l, us, H, us[1]); balcony(K, us[1]); }
  F(23.1, r, 26.5, r); wall(K, 3.4, [1.7], H); pil(K, .35, .55); pil(K, 3.05, .55); lace(.1, 3.3, .1); spike(K, .3, .1, H + 1.09); spike(K, 3.1, .1, H + 1.09);
  // střední rizalit se dvěma vchody pod společným portálem
  F(10.4, r, 16.3, r); { const l = 5.9, us = [1.75, 4.15], ds = us.map(u => ({u: u + (u < 3 ? .3 : -.3), y: 0, w: 1.4, h: 4.3, r: .7, t: 2, m: 2})); face(K, l, H - .1, [...ds.map(q => ({...q, m: 2})), ...us.flatMap(u => [...axis(u).slice(1), oval(u)])], {c: P, k: 0, rev: C2, dp: -.35}); top2(K, 0, l, H, 1, 1); us.forEach(u => { dress(K, u, false); oculus(K, u); });
    K.prism([[.75, 0], ...ds.flatMap(q => [[q.u - .71, 0], ...Array.from({length: 13}, (_, i) => [q.u - Math.cos(i / 12 * Math.PI) * .71, 3.61 + Math.sin(i / 12 * Math.PI) * .72]), [q.u + .71, 0]]), [5.15, 0], [5.15, 5.5], [.75, 5.5]], [], 0, .16, C2, M.BOSS); for (const q of ds) { K.prism(bow(q.u, 3.61, .87, .88, .15, 3.6), [], .16, .26, C); K.box(q.u - .16, q.u + .16, .16, .4, 4.15, 4.6, C); K.box(q.u - .68, q.u + .68, -.3, -.24, 3.3, 3.42, dark, M.WOOD); roset(K, q.u, 4.95, .3, C, .22); } roset(K, 2.95, 4.75, .36, C, .24);
    K.box(.5, 5.4, 0, .42, 5.5, 5.75, C); K.prism(arch(2.95, 5.75, 3, .02, .55, 10), [], 0, .3, C); K.box(0, l, 0, .28, 5.75, 6, C); K.box(0, l, 0, .1, 6.35, 6.5, C); K.box(0, .75, 0, .16, 0, 5.5, C2, M.BOSS); K.box(5.15, l, 0, .16, 0, 5.5, C2, M.BOSS); for (const u of [.32, 5.58]) { K.box(u - .28, u + .28, 0, .12, 6.5, 14.65, C, 0, true); knob(K, u, .14, 13.8, .14, C, 1.6); knob(K, u, .14, 9.2, .14, C, 1.6); } K.box(.3, 5.6, 0, .35, -.6, .02, gr, M.STONE); lace(.1, 5.8, .1); spike(K, .3, .1, H + 1.09); spike(K, 5.6, .1, H + 1.09); }
  // boky rizalitů
  for (const [u, s] of [[3.8, 1], [10.4, -1], [16.3, 1], [23.1, -1], [26.5, 1]]) { s > 0 ? F(u, r, u, 0) : F(u, 0, u, r); face(K, r, H - .1, [], {c: C2, k: 0}); }
  // nároží: ustoupený kout, zkosené přízemí a zaoblený arkýř
  F(26.5, 0, 27.4, 0); face(K, .9, H - .1, [], {c: P, k: 0}); mid2(K, 0, .9); top2(K, 0, .9, H); K.limb([.35, .1, 0], [.35, .1, 15.2], .06, .06, ir, M.SHEET, 6);
  const N0 = [29.85, -2.6], N1 = [29.55, -6.7], N2 = [29.2, -6.7], N3 = [27.5, -21], w = F(27.4, 0, ...N0), c = w / 2, [ga, gb, gc] = axis(c);
  face(K, w, 6, [ga, cella(c)], {c: P, k: 0, rev: C2, dp: -.25}); trim(K, ga, C, {f: .17}); roset(K, c, 5.1, .15, C, .12); mid2(K, 0, w); K.box(.02, .5, 0, .1, .3, 5.5, C2, M.BOSS); K.box(w - .5, w - .02, 0, .1, .3, 5.5, C2, M.BOSS);
  const bay = e => [[-.35 - e * .3, -.6], [-.2 - e * .8, .1 + e * .3], [.0 - e * .5, .4 + e * .8], [.3, .55 + e], [w - .3, .55 + e], [w + e * .5, .4 + e * .8], [w + .2 + e * .8, .1 + e * .3], [w + .35 + e * .3, -.6]], base = [[.1, -.6], [.1, 0], [.15, .02], [.4, .04], [w - .4, .04], [w - .15, .02], [w - .1, 0], [w - .1, -.6]], me = [c, -.6], ring = (l, col, k = 0) => { for (let i = 1; i < l.length; i++) skin(K, bay(l[i - 1][0]), l[i - 1][1], bay(l[i][0]), l[i][1], me, col, k); };
  skin(K, base, 5.6, bay(-.12), 6.2, me, C, 0); ring([[-.12, 6.2], [.08, 6.3], [.1, 6.5], [0, 6.55]], C); for (const u of [.6, w - .6]) K.limb([u, .1, 5.45], [u, .42, 6.1], .14, .18, C, 0, 6); roset(K, c, 5.98, .34, C, .4);
  const O = [27.4, 0], dv = [(N0[0] - O[0]) / w, (N0[1] - O[1]) / w], at = (u, d) => [O[0] + dv[0] * u - dv[1] * d, O[1] + dv[1] * u + dv[0] * d];
  { const p = bay(0); for (const i of [0, 1, 2, 4, 5, 6]) { const l = F(...at(...p[i]), ...at(...p[i + 1])); K.quad(K.w(0, 0, 6.5), K.w(l, 0, 6.5), K.w(l, 0, H - .6), K.w(0, 0, H - .6), K.n(0, 1, 0), P, M.BOSS); } }
  F(...at(.3, .55), ...at(w - .3, .55)); { const l = w - .6, u = l / 2; face(K, l, H - .6, [gb, gc].map(q => ({...q, u})), {c: P, k: 0, rev: C2, h0: 6.5, dp: -.25}); dress(K, u, false); for (const e of [.28, l - .28]) { K.box(e - .2, e + .2, 0, .1, 6.55, 14.6, C, 0, true); for (const h of [7.2, 10.6, 13.6]) knob(K, e, .12, h, .11, C, 2); } for (let i = 0; i < 4; i++) K.box(.3 + i * (l - .6) / 3 - .1, .3 + i * (l - .6) / 3 + .1, 0, .42, H - 1.2, H - .68, C); }
  F(27.4, 0, ...N0); ring([[0, 14.6], [.09, 14.62], [.09, 14.75], [0, 14.78]], C); ring([[0, H - .72], [.28, H - .66], [.3, H - .5], [.52, H - .45], [.55, H - .12], [.6, H - .1], [.6, H], [-.4, H + .02]], C); K.box(.2, w - .2, -2.6, .3, H - .1, H, gr, M.SHEET);
  { const p = bay(-.05); for (let i = 1; i < 6; i++) { const L = F(...at(...p[i]), ...at(...p[i + 1])); if (i == 3) balustrade(K, 0, L, 0, H, C, 1.05, .3, 3); else K.box(0, L, -.14, .14, H, H + 1.05, C); } F(27.4, 0, ...N0); for (const i of [3, 4]) spike(K, p[i][0], p[i][1], H + 1.09); }
  // sever: rizalit s jednou osou a pět os
  let l = F(...N0, ...N1); wall(K, l, [l / 2], H); pil(K, .6, .5); pil(K, l - .35, .55); lace(.5, l - .1, .1); spike(K, l - .3, .1, H + 1.09); F(...N1, ...N2); face(K, .35, H - .1, [], {c: C2, k: 0});
  l = F(...N2, ...N3); wall(K, l, Array.from({length: 5}, (_, i) => (i + .5) * l / 5), H);
  // dvorní strana
  const yard = (a, b, n, h0, h1) => { const l = F(...a, ...b), h = Math.min(h0, h1), us = Array.from({length: n}, (_, i) => (i + .5) * l / n); K.prism([[0, -1.5], [l, -1.5], [l, h1], [0, h0]], us.flatMap(u => [2.85, 7.3, 11.4].map(y => rect(u, y, 1.05, 1.8))), -.2, 0, P2, 0, C2); us.forEach((u, i) => [2.85, 7.3, 11.4].forEach((y, j) => K.glass(u, y - .03, 1.11, 1.86, -.12, 5, (i * .37 + j * .21) % 1, 2))); };
  { const l = F(...N3, 17.1, -19.6); K.prism([[0, -1.5], [l, -1.5], [l, 15.6], [4.6, 18.8], [0, H - .1]], [], -.3, 0, P2); for (const y of [2.85, 7.3, 11.4]) for (const u of [3, 7.5]) { K.box(u - .62, u + .62, 0, .04, y - .1, y + 1.9, C2, 0, true); K.glass(u, y, 1.05, 1.8, .06, 5, (u * .3 + y * .1) % 1, 2); } }
  yard([17.1, -19.6], [17.1, -16.9], 0, 15.6, 15.6); yard([17.1, -16.9], [14, -17], 1, 16, 16); yard([14, -17], [14, -19.2], 0, 16, 14.75); yard([14, -19.2], [9.9, -19.2], 2, 14.75, 14.75); yard([9.9, -19.2], [9.9, -15.3], 0, 14.75, 17); yard([9.9, -15.3], [0, -15.3], 4, 17, 17);
  F(0, -15.3, 0, r); K.prism([[0, -1.5], [15.3 + r, -1.5], [15.3 + r, H - .1], [7.3, 21.35], [0, 16.95]], [], -.3, 0, P2);
  // střechy: hlavní hřeben podél ulice s valbou, nižší křídlo k západu
  F(0, 0, 1, 0); const q = [22.4, -8, 21.4], rf = hex(0x504b46), rb = hex(0x6b4e44); slope(K, [[0, .15, H], [27.5, .15, H], q, [0, -8, 21.4]], rf, M.TILE); slope(K, [[27.5, .15, H], [29.7, -2.6, H], q], rf, M.TILE); slope(K, [[29.7, -2.6, H], [28.2, -16.5, H], q], rf, M.TILE);
  slope(K, [[0, -8, 21.4], q, [27.2, -15.5, 16.9], [0, -15.5, 16.9]], rb, M.TILE); slope(K, [[9.7, -15.5, 16.9], [17.3, -15.5, 16.9], [17.3, -17.2, 15.9], [9.7, -17.2, 15.9]], rb, M.TILE); slope(K, [[9.7, -17.2, 15.9], [14.2, -17.2, 15.9], [14.2, -19.4, 14.62], [9.7, -19.4, 14.62]], rb, M.TILE);
  slope(K, [[29.75, -5.5, H], [27.55, -21.1, H], [23, -20.5, 18.9], [24.8, -5.5, 18.9]], rf, M.TILE); slope(K, [[23, -20.5, 18.9], [24.8, -8, 18.9], [17, -8, 15.55], [17, -19.7, 15.55]], rb, M.TILE);
  chim(K, 5, -8.6, 20.2, 22.4); chim(K, 13.4, -9, 20.2, 22.3); chim(K, 20.5, -10.5, 19, 21.8); chim(K, 24, -14, 18, 20.4);
}
export default [[S1, police], [S2, corner]];
