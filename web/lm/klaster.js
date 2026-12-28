// Kostel Obětování Panny Marie s Bílou věží u dominikánského kláštera; u běží od západního štítu k presbytáři, d>0 je na jih ke klášteru
import {Kit, M, hex, mix, arch, rect, statue, text, face, trim, bands, slope, xy, site, frustum} from '../kit.js';

// lomený oblouk: šířka w, svislá část hs, dva oblouky o poloměru r*w
const lancet = (u, h0, w, hs, r = .85, n = 7) => { const R = w * r, c = R - w / 2, a1 = Math.acos(c / R), q = [[u - w / 2, h0], [u + w / 2, h0]]; for (let i = 0; i <= n; i++) { const a = a1 * i / n; q.push([u - c + Math.cos(a) * R, h0 + hs + Math.sin(a) * R]); } for (let i = n - 1; i >= 0; i--) { const a = a1 * i / n; q.push([u + c - Math.cos(a) * R, h0 + hs + Math.sin(a) * R]); } return q; };
const rise = (w, r = .85) => w * Math.sqrt(r * r - (r - .5) ** 2);

const ZD = hex(0xb9b5a9), KM = hex(0x948670), TAS = hex(0xa35239), TM = hex(0x2c2e30), PL = hex(0x67695f);
// zeď s gotickými okny s kamenným ostěním a kružbou; okno = [u, parapet, šířka, výška svislé části]
function gothic(K, L, H, ws, c = ZD) {
  K.prism([[0, -1.5], [L, -1.5], [L, H], [0, H]], ws.map(([u, y, w, hs]) => lancet(u, y, w, hs)), -.55, 0, c, M.PLA, KM);
  for (const [u, y, w, hs] of ws) { const h = hs + rise(w);
    K.glass(u, y - .03, w + .06, h + .06, -.4, 3, (u * .37) % 1, 3);
    K.prism(lancet(u, y - .12, w + .46, hs + .12), [lancet(u, y, w, hs)], 0, .07, KM, M.STONE);
    for (const e of w > 1.5 ? [-1, 1] : [0]) K.box(u + e * w / 6 - .06, u + e * w / 6 + .06, -.36, -.25, y, y + hs + rise(w) * .45, KM, M.STONE, false);
    K.box(u - w / 2, u + w / 2, -.36, -.26, y + hs - .06, y + hs + .06, KM, M.STONE, false);
    K.prism(Array.from({length: 10}, (_, i) => [u + Math.cos(i / 5 * Math.PI) * w * .22, y + hs + rise(w) * .5 + Math.sin(i / 5 * Math.PI) * w * .22]), [Array.from({length: 10}, (_, i) => [u + Math.cos(i / 5 * Math.PI) * w * .14, y + hs + rise(w) * .5 + Math.sin(i / 5 * Math.PI) * w * .14])], -.36, -.27, KM, M.STONE);
    K.box(u - w / 2 - .25, u + w / 2 + .25, 0, .16, y - .26, y - .1, KM, M.STONE);
  }
}

const KO = {A: [-199.1, 113], u: [.9795, -.2015], box: [-1, 65, -24, 2.5], at: [10, 35, 56], solid: []};
function church(K, z) {
  const F = site(K, KO, z), E = 17, R = 27.6, m = -5.75, N = -12.5, C = -11.2;
  const eaves = (l, h = E) => { K.box(-.05, l + .05, -.2, .22, h - .35, h - .12, ZD); K.box(-.08, l + .08, -.2, .36, h - .12, h + .05, KM, M.STONE); };
  // opěrák v bodě p, ven směrem b
  const buttress = (p, b, H, deep = 1.3, w = .9) => { const l = Math.hypot(...b), [x, y] = b.map(v => v / l), t = [y * w / 2, -x * w / 2]; F(p[0] - t[0], p[1] - t[1], p[0] + t[0], p[1] + t[1]);
    K.box(-.07, w + .07, -.3, deep + .1, -1.5, 1.1, KM, M.STONE); K.box(0, w, -.3, deep, 1.1, H * .55, ZD); slope(K, [[0, deep, H * .55], [w, deep, H * .55], [w, deep * .7, H * .55 + .5], [0, deep * .7, H * .55 + .5]], KM, M.STONE); K.box(0, w, -.3, deep * .7, H * .55, H - .7, ZD);
    slope(K, [[-.06, deep * .78, H - .75], [w + .06, deep * .78, H - .75], [w + .06, 0, H + .25], [-.06, 0, H + .25]], KM, M.STONE); for (const u of [0, w]) K.tri(K.w(u, 0, H - .7), K.w(u, deep * .7, H - .7), K.w(u, 0, H + .2), K.n(u ? 1 : -1, 0, 0), ZD, 0); };
  // závěr presbytáře
  const P = [[56, 0], [60.1, -.1], [63, -3.4], [63, -7.9], [60.1, -11.1], [56, C]];
  for (let i = 0; i + 1 < P.length; i++) { const l = F(...P[i], ...P[i + 1]); gothic(K, l, E, i == 0 || i == 4 ? [[l / 2, 5.6, 1.5, 7]] : [[l / 2, 4.6, 1.8, 8]]); K.box(-.05, l + .05, 0, .14, -1.5, 1, KM, M.STONE); K.box(-.03, l + .03, 0, .12, 4.1, 4.35, KM, M.STONE); eaves(l); }
  for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1]; buttress(P[i], i == 0 ? [0, 1] : i == 5 ? [0, -1] : [-dy, dx], 14.6); }
  // jižní zeď presbytáře a lodi
  F(40, 0, 56, 0); gothic(K, 16, E, [[4, 5.6, 1.7, 7], [11.7, 5.6, 1.7, 7]]); eaves(16); K.box(7.7, 7.9, .1, .28, 0, E - .4, TM, M.SHEET);
  buttress([47.8, 0], [0, 1], 14.6);
  F(0, 0, 30, 0); gothic(K, 30, E, [5, 11.5, 18, 24.5].map(u => [u, 12.6, 1.2, 2]).map(q => [q[0], 13.2, 1.1, 1.6])); eaves(30);
  // severní zeď presbytáře nad sakristií a lodi nad boční lodí
  F(56, C, 40, C); gothic(K, 16, E, [[4, 6.4, 1.6, 6.4], [11, 6.4, 1.6, 6.4]]); eaves(16); buttress([48.5, C], [0, -1], 14.6);
  F(30, N, 0, N); gothic(K, 30, E, []); eaves(30);
  // západní štít
  F(0, N, 0, 0); { const l = -N, c = m - N; gothic(K, l, E, [[c, 5.5, 2.2, 7]]); K.prism([[0, E], [l, E], [c, R]], [[[c - .5, E + 3], [c + .5, E + 3], [c + .5, E + 4.4], [c - .5, E + 4.4]]], -.5, .02, ZD, 0, KM); K.glass(c, E + 2.95, 1.1, 1.5, -.3, 3, .4, 2); for (const [a, b] of [[[0, E], [c, R]], [[c, R], [l, E]]]) K.prism([a, b, [b[0], b[1] + .4], [a[0], a[1] + .4]], [], -.5, .18, KM, M.STONE, null, true); }
  buttress([0, 0], [-1, 0], 13); buttress([0, N], [-1, 0], 13);
  // boční loď s opěráky a pultovou střechou
  F(31, -17.4, 2, -17.4); gothic(K, 29, 11.4, [3.5, 9.2, 21, 26].map(u => [u, 3.2, 1.5, 4.8])); K.box(-.03, 29.03, 0, .14, -1.5, .9, KM, M.STONE); eaves(29, 11.4);
  for (const u of [28, 21.8, 9.8, 2.2]) buttress([u, -17.4], [0, -1], 9.8, .9, .7);
  F(2, -17.4, 2, N); K.prism([[0, -1.5], [4.9, -1.5], [4.9, 14.6], [0, 11.4]], [], -.3, 0, ZD);
  F(31, N, 31, -17.4); K.prism([[0, -1.5], [4.9, -1.5], [4.9, 11.4], [0, 14.6]], [], -.3, 0, ZD);
  F(0, 0, 56, 0); slope(K, [[1.85, -17.85, 11.3], [31.1, -17.85, 11.3], [31.1, N, 14.75], [1.85, N, 14.75]], TAS, M.TILE);
  // severní kaple se sedlovou stříškou
  { const q = [14, 21, -22.8, -17.4]; for (const [a, b, c, d] of [[q[1], q[3], q[1], q[2]], [q[1], q[2], q[0], q[2]], [q[0], q[2], q[0], q[3]]]) { const l = F(a, b, c, d); gothic(K, l, 7, l > 6 ? [[l / 2, 2.2, 1.2, 2.6]] : []); eaves(l, 7); }
    F(q[1], q[2], q[0], q[2]); K.prism([[0, 7], [7, 7], [3.5, 10.4]], [], -.3, 0, ZD); F(0, 0, 56, 0); for (const [a, b] of [[13.7, 17.5], [21.3, 17.5]]) slope(K, [[a, -23, 6.9], [a, -17.4, 6.9], [b, -17.4, 10.5], [b, -23, 10.5]], TAS, M.TILE); }
  // příčné rameno se štíty na sever a jih
  { const a = 30, b = 40, c = (a + b) / 2, n = -17.4, s = .6, e = 18, r = 26.9;
    F(b, n, a, n); gothic(K, b - a, e, [[5, 5, 2.4, 8]]); eaves(b - a, e); K.prism([[0, e], [10, e], [5, r]], [], -.4, 0, ZD); K.glass(5, e + 2, .7, 1.2, .02, 3, .2, 1);
    F(a, s, b, s); K.prism([[0, 12], [10, 12], [10, e], [5, r], [0, e]], [], -.4, 0, ZD); K.glass(5, e + 1.5, .9, 1.6, .02, 3, .2, 1);
    F(a, n, a, N); gothic(K, N - n, e, []); eaves(N - n, e); F(b, C, b, n); gothic(K, C - n, e, [[(C - n) / 2, 8, 1.2, 5]]); eaves(C - n, e);
    buttress([a, n], [-.7, -.7], 14, 1.2); buttress([b, n], [.7, -.7], 14, 1.2);
    F(0, 0, 56, 0); for (const [x, o] of [[a, -.45], [b, .45]]) slope(K, [[x + o, n - .15, e - .4], [c, n - .15, r + .1], [c, s + .15, r + .1], [x + o, s + .15, e - .4]], TAS, M.TILE); K.box(c - .14, c + .14, n - .15, s + .15, r, r + .25, mix(TAS, [0, 0, 0], .25), M.TILE); }
  // sakristie
  for (const [a, b, c, d] of [[50, C, 50, -16], [50, -16, 40, -16]]) { const l = F(a, b, c, d); face(K, l, 4.8, l > 6 ? [2.5, 7].map(u => ({u, y: 1.4, w: .9, h: 1.4, t: 5})) : [], {c: ZD, k: 0}); }
  F(0, 0, 56, 0); K.box(39.8, 50.25, -16.25, C - .02, 4.75, 5.05, PL, M.SHEET);
  // hlavní střecha a valby závěru
  const O = .5, lo = E - .35;
  slope(K, [[-.15, O, lo], [56, O, lo], [56, m, R], [-.15, m, R]], TAS, M.TILE);
  slope(K, [[-.15, N - O, lo], [40, N - O, lo], [40, m, R], [-.15, m, R]], TAS, M.TILE); slope(K, [[40, C - O, lo], [56, C - O, lo], [56, m, R], [40, m, R]], TAS, M.TILE);
  const Q = [[56, O], [60.35, .35], [63.45, -3.2], [63.45, -8.1], [60.35, C - .35], [56, C - O]]; for (let i = 0; i + 1 < Q.length; i++) slope(K, [[...Q[i], lo], [...Q[i + 1], lo], [56, m, R]], TAS, M.TILE);
  K.box(-.15, 56, m - .14, m + .14, R - .08, R + .14, mix(TAS, [0, 0, 0], .25), M.TILE);
  for (const [u, o] of [[8, 0], [20, 0], [46, 0], [52, 0]]) for (const e of [1, -1]) K.box(u - .3, u + .3, m + e * 3.3 - .3, m + e * 3.3 + .3, 22.6, 23.1, TM, M.SHEET);
  // sanktusník na hřebeni
  { const u = 51.5, c = hex(0x3b4140); K.lathe(u, m, R - .6, [[1.05, 0], [1.05, 1.5], [1.25, 1.65], [.9, 2]], 8, c, M.SHEET, Math.PI / 8, true); for (let i = 0; i < 8; i++) { const a = (i + .5) / 4 * Math.PI, x = u + Math.cos(a) * .72, y = m + Math.sin(a) * .72; K.box(x - .1, x + .1, y - .1, y + .1, R + 1.4, R + 3.2, c, M.SHEET, false); }
    K.lathe(u, m, R + 1.4, [[.4, 0], [.4, 1.8]], 8, hex(0x17181a), M.SHEET); K.lathe(u, m, R + 3.15, [[1.1, 0], [1.15, .2], [.7, .7], [.45, 1.6], [.07, 5.4], [0, 5.5]], 8, c, M.SHEET, Math.PI / 8, true); K.ball(u, m, R + 8.7, .24, hex(0xc9a13c), M.GOLD); K.box(u - .035, u + .035, m - .035, m + .035, R + 8.8, R + 10.1, TM, M.SHEET); K.box(u - .35, u + .35, m - .035, m + .035, R + 9.55, R + 9.65, TM, M.SHEET); }
}

// Bílá věž: hranol se dvěma patry zvukových oken, hodinami pod vzdutou římsou a měděnou bání s lucernou
const BV = {A: xy(KO, 51.2, 35.4), u: KO.u, box: [-1, 9, -10, 1], at: [2, 6], solid: []};
function tower(K, z) {
  const F = site(K, BV, z), W = 7.9, D = 8.7, H = 36.4, c = hex(0xcbc8bd), t = hex(0xd0ccc0), wd = hex(0x342a24), gd = hex(0xc9a13c), cu = hex(0x639282);
  const sides = [[0, 0, W, 0], [W, 0, W, -D], [W, -D, 0, -D], [0, -D, 0, 0]];
  sides.forEach((s, i) => { const l = F(...s), m = l / 2;
    const win = [24.2, 29.6].map(y => arch(m, y, 1.7, 2.6, .85, 10)), sq = rect(m, 13.6, 1.45, 2.5), door = i == 1 ? [lancet(m, -.2, 2.1, 3.1)] : [];
    K.prism([[0, -1.5], [l, -1.5], [l, H], [0, H]], [...win, sq, ...door], -.5, 0, c, M.PLA, t);
    // žaluzie
    for (const y of [24.2, 29.6]) { K.box(m - .9, m + .9, -.5, -.42, y, y + 3.45, hex(0x191613), M.WOOD); for (let h = y + .15; h < y + 3.2; h += .26) K.box(m - .84, m + .84, -.42, -.24, h, h + .1, wd, M.WOOD);
      K.prism(arch(m, y, 2.3, 2.6, 1.1, 10), [arch(m, y, 1.7, 2.6, .85, 10)], 0, .09, t); K.box(m - 1.35, m + 1.35, 0, .22, y - .2, y, t); }
    K.glass(m, 13.57, 1.5, 2.56, -.35, 5, .6, 3); trim(K, {u: m, y: 13.6, w: 1.45, h: 2.5}, t, {f: .3}); K.box(m - .72, m + .72, -.32, -.24, 14.35, 14.5, t);
    if (i == 1) { K.glass(m, -.2, 2.14, 5, -.4, 3, .1, 1); K.prism(lancet(m, -.2, 2.6, 3.1), [lancet(m, -.2, 2.1, 3.1)], 0, .06, KM, M.STONE); }
    if (i == 0) K.box(m - .2, m + .2, 0, .03, 19.9, 21.1, wd);
    // nárožní lizény, patrové římsy a vpadlá pole
    for (const [a, b] of [[0, .55], [l - .55, l]]) K.box(a, b, 0, .07, .9, H - .6, t);
    K.box(-.05, l + .05, 0, .12, -1.5, .9, hex(0xa5a39b), M.STONE);
    for (const y of [9, 19, 28.2]) { K.box(-.14, l + .14, 0, .18, y, y + .16, t); K.box(-.22, l + .22, 0, .26, y + .16, y + .3, t); }
    for (const [a, b] of [[10, 18.2], [20, 27.4]]) for (const [u0, u1] of [[1, 1.12], [l - 1.12, l - 1]]) K.box(u0, u1, 0, .05, a, b, t);
    // vzdutá korunní římsa nad hodinami
    const h = 34.9, r = 1.85, G = [[-.45, H - .5], [m - r - .5, H - .5], ...Array.from({length: 11}, (_, j) => { const a = Math.PI * (1 - j / 10); return [m + Math.cos(a) * r, H - .4 + Math.max(0, Math.sin(a)) * 1.25]; }), [m + r + .5, H - .5], [l + .45, H - .5]];
    for (let j = 0; j + 1 < G.length; j++) { const [p, q] = [G[j], G[j + 1]]; K.prism([p, q, [q[0], q[1] + .5], [p[0], p[1] + .5]], [], -.2, .5, t, 0, null, true); K.prism([[p[0], p[1] - .3], [q[0], q[1] - .3], q, p], [], -.2, .22, t, 0, null, true); }
    K.prism([[m - r, H], [m + r, H], ...Array.from({length: 9}, (_, j) => { const a = Math.PI * (j + .5) / 10; return [m + Math.cos(a) * r, H + Math.sin(a) * .8]; })], [], -.3, 0, c);
    const circ = (R, n = 20) => Array.from({length: n}, (_, j) => [m + Math.cos(j / n * Math.PI * 2) * R, h + Math.sin(j / n * Math.PI * 2) * R]);
    K.prism(circ(1.3), [], 0, .12, gd, M.GOLD); K.prism(circ(1.17), [], .12, .15, hex(0x1b1d22));
    for (let j = 0; j < 12; j++) { const a = j / 6 * Math.PI, u = m + Math.sin(a) * .94, y = h + Math.cos(a) * .94; K.box(u - .06, u + .06, .15, .17, y - .09, y + .09, gd, M.GOLD, false); }
    K.box(m - .045, m + .045, .17, .19, h - .15, h + .9, gd, M.GOLD); K.box(m - .1, m + .6, .19, .21, h - .05, h + .05, gd, M.GOLD);
  });
  F(0, 0, W, 0); const u = W / 2, d = -D / 2, h = H + .1, q = Math.PI / 4;
  K.box(-.3, W + .3, -D - .3, .3, h - .2, h + .1, mix(cu, [0, 0, 0], .3), M.SHEET);
  // zvonovitá střecha nad čtvercem, cibule, lucerna, cibulka a kříž
  K.lathe(u, d, h, [[6.15, 0], [6.1, .4], [5.3, .9], [4.55, 1.8], [4.1, 2.8], [2.9, 3.5], [2.2, 3.7]], 4, cu, M.COPPER, q, true);
  K.lathe(u, d, h + 3.5, [[2.5, 0], [2.2, .4], [2.45, .7], [3.35, 1.5], [3.65, 2.4], [3.4, 3.3], [2.6, 4.1], [1.6, 4.7], [1.45, 5]], 16, cu, M.COPPER);
  K.lathe(u, d, h + 8.4, [[1.75, 0], [1.75, .3], [1.4, .35]], 8, cu, M.COPPER, q / 2, true); K.lathe(u, d, h + 8.7, [[1, 0], [1, 2.3]], 8, hex(0x1d2624), M.SHEET, q / 2, true);
  for (let i = 0; i < 8; i++) { const a = i * q, x = u + Math.cos(a) * 1.25, y = d + Math.sin(a) * 1.25; K.lathe(x, y, h + 8.7, [[.22, 0], [.22, 2.3]], 4, cu, M.COPPER, a + q, true); }
  K.lathe(u, d, h + 11, [[1.4, 0], [1.75, .25], [1.45, .45], [1.95, 1.2], [1.75, 2], [1, 2.6], [.5, 2.9], [.62, 3.3], [.5, 3.8], [.18, 4.3], [.12, 5], [0, 5.05]], 12, cu, M.COPPER);
  K.ball(u, d, h + 16.3, .38, gd, M.GOLD); K.box(u - .05, u + .05, d - .05, d + .05, h + 16.5, h + 18.6, TM, M.SHEET); K.box(u - .55, u + .55, d - .04, d + .04, h + 17.7, h + 17.82, TM, M.SHEET);
}

export default [[KO, church], [BV, tower]];
