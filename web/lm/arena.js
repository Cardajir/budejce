// Budvar aréna (zimní stadion) a tréninková hala, podle fotografií od parkoviště; u běží od jihu k severu, d k východu
import {Kit, M, hex, face, slope, xy, site} from '../kit.js';

const AR = {A: [-222, -503], u: [.1703, .9854], box: [-42, 126, -44, 46], at: [8, 30, 60, 100], solid: [[18, 27, -17, 14], [27, 44, -34, 29], [44, 122, -37, 20], [44, 96, 20, 32], [-39, -1, -30, 42], [-35, 1, -39, -30],
  [.6, 7, 16, 26], [2.6, 3.6, 34, 35], [20.5, 21.5, 34, 35], [16.6, 20, 71, 74]]};
// vlastní písmena z rovných tahů (šířka a výška 0 až 1)
const O = [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0, 1, 0], [0, 1, 1, 1]], E = [[0, 0, 0, 1], [0, 1, 1, 1], [0, .5, .8, .5], [0, 0, 1, 0]], C = [[0, 0, 0, 1], [0, 0, 1, 0], [0, 1, 1, 1]], car = [[.25, 1.32, .5, 1.12], [.5, 1.12, .75, 1.32]], acc = [[.45, 1.12, .75, 1.35]];
const A = [[0, 0, .5, 1], [.5, 1, 1, 0], [.22, .4, .78, .4]], R = [[0, 0, 0, 1], [0, 1, 1, 1], [1, .5, 1, 1], [0, .5, 1, .5], [.45, .5, 1, 0]];
const FONT = {A, R, E, O, C, B: [[0, 0, 0, 1], [0, 1, .85, 1], [.85, .55, .85, 1], [0, .55, 1, .55], [1, 0, 1, .55], [0, 0, 1, 0]], D: [[0, 0, 0, 1], [0, 1, .7, 1], [.7, 1, 1, .7], [1, .3, 1, .7], [1, .3, .7, 0], [0, 0, .7, 0]], U: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0, 1, 0]], V: [[0, 1, .5, 0], [.5, 0, 1, 1]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], É: [...E, ...acc], Ě: [...E, ...car], Č: [...C, ...car],
  Ř: [...R, ...car], Í: [[.5, 0, .5, 1], ...acc], J: [[1, .25, 1, 1], [0, 0, .8, 0], [.8, 0, 1, .25], [0, 0, 0, .25]], I: [[.5, 0, .5, 1]], S: [[0, 0, 1, 0], [1, 0, 1, .5], [0, .5, 1, .5], [0, .5, 0, 1], [0, 1, 1, 1]], K: [[0, 0, 0, 1], [0, .4, 1, 1], [.3, .55, 1, 0]], M: [[0, 0, 0, 1], [0, 1, .5, .45], [.5, .45, 1, 1], [1, 1, 1, 0]], T: [[.5, 0, .5, 1], [0, 1, 1, 1]], P: [[0, 0, 0, 1], [0, 1, 1, 1], [1, .5, 1, 1], [0, .5, 1, .5]], Z: [[0, 1, 1, 1], [1, 1, 0, 0], [0, 0, 1, 0]], L: [[0, 0, 0, 1], [0, 0, 1, 0]], Ů: [[0, .1, 0, 1], [1, .1, 1, 1], [0, .05, 1, .05], [.35, 1.2, .65, 1.2], [.35, 1.4, .65, 1.4], [.35, 1.2, .35, 1.4], [.65, 1.2, .65, 1.4]]};
function letter(K, ch, u, h, s, d, col, e = .09) {
  for (const [a, b, c, f] of FONT[ch] ?? []) { const p = [u + a * s * .62, h + b * s], q = [u + c * s * .62, h + f * s], l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[0] - p[0]) / l * s * e, y = (q[1] - p[1]) / l * s * e, v = (P, i, j) => K.w(P[0] + i, d, P[1] + j); K.quad(v(p, -x + y, -y - x), v(q, x + y, y - x), v(q, x - y, y + x), v(p, -x - y, -y + x), K.n(0, 1, 0), col, 0); }
}
const word = (K, str, u, h, s, d, col, e) => [...str].forEach((c, i) => letter(K, c, u + i * s * .84, h, s, d, col, e));

function arena(K, z) {
  const F = site(K, AR, z), G = () => F(0, 0, 1, 0);
  const gr = hex(0x969a9e), lg = hex(0xc6c5be), fa = hex(0x6f747a), rib = hex(0x80868c), so = hex(0x3c3f42), rf = hex(0xbfc1c1), dk = hex(0x2b3034), rd = hex(0xb32630), wt = hex(0xcfcfcc), al = hex(0x8d9296);
  // ---- oblouková plechová střecha se zaoblenými okraji
  const top = d => 18.9 - 2.4 * ((d + 1) / 36) ** 2;
  G();
  const sheet = (u0, u1, d0, d1, n) => { for (let i = 0; i < n; i++) { const a = d0 + (d1 - d0) * i / n, b = d0 + (d1 - d0) * (i + 1) / n; slope(K, [[u0, a, top(a)], [u1, a, top(a)], [u1, b, top(b)], [u0, b, top(b)]], rf, M.SHEET); } };
  sheet(0, 104, -37, 35, 18); sheet(104, 123, -37, 22, 15);
  // profil okraje: [vyložení ven od hrany, výška pod hranou]
  const NOSE = [[0, 0], [1.3, -.35], [2.2, -1.2], [2.5, -2.3], [2.1, -3.4], [1, -4.1], [-.4, -4.3]];
  const nose = (u0, u1, d, s) => { const h = top(d), p = NOSE.map(([a, b]) => [d + s * a, h + b]);
    for (let i = 0; i + 1 < p.length; i++) { const [a, b] = p[i], [c, e] = p[i + 1], l = Math.hypot(c - a, e - b), n = K.n(0, -s * (e - b) / l, s * (c - a) / l); K.quad(K.w(u0, a, b), K.w(u1, a, b), K.w(u1, c, e), K.w(u0, c, e), n, fa, M.SEAM);
      if (i < 5) for (let u = u0 + .6; u < u1 - .3; u += 1.25) K.quad(K.w(u, a + s * .05, b), K.w(u + .16, a + s * .05, b), K.w(u + .16, c + s * .05, e), K.w(u, c + s * .05, e), n, rib, M.SHEET); }
    for (const [u, k] of [[u0, -1], [u1, 1]]) for (let i = 1; i + 1 < p.length; i++) K.tri(K.w(u, ...p[0]), K.w(u, ...p[i]), K.w(u, ...p[i + 1]), K.n(k, 0, 0), fa, M.SHEET); };
  nose(0, 104, 35, 1); nose(104, 123, 22, 1); nose(0, 123, -37, -1);
  // podhled a štíty střechy na koncích
  for (const [u0, u1, d0, d1] of [[0, 104, -37, 34.6], [104, 123, -37, 21.6]]) K.quad(K.w(u0, d0, 12.3), K.w(u1, d0, 12.3), K.w(u1, d1, 12.3), K.w(u0, d1, 12.3), K.n(0, 0, -1), so, M.SHEET);
  for (const [u, k, d0, d1] of [[0, -1, -37, 35], [123, 1, -37, 22], [104, 1, 22, 35]]) for (let i = 0; i < 16; i++) { const a = d0 + (d1 - d0) * i / 16, b = d0 + (d1 - d0) * (i + 1) / 16; K.quad(K.w(u, a, 12.3), K.w(u, b, 12.3), K.w(u, b, top(b)), K.w(u, a, top(a)), K.n(k, 0, 0), fa, M.SEAM); }
  for (const [u, d] of [[14, -8], [22, 9], [70, -2]]) K.box(u - 1.3, u + 1.3, d - 1.1, d + 1.1, top(d) - .2, top(d) + .7, al, M.SHEET);
  // ---- stěny haly pod střechou
  const curtain = (L, h0, h1, w = 1.5, hh = 1.7) => { K.prism([[0, h0], [L, h0], [L, h1], [0, h1]], [], -.3, 0, dk, M.SHEET); const n = Math.max(1, Math.round(L / w)), m = Math.max(1, Math.round((h1 - h0) / hh)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) K.glass((i + .5) * L / n, h0 + j * (h1 - h0) / m + .06, L / n - .1, (h1 - h0) / m - .12, .03, 5, ((i * 7 + j * 3) % 11) / 11, 1); };
  const clad = (u0, d0, u1, d1, win = true) => { const L = F(u0, d0, u1, d1), n = Math.floor((L - 1) / 3); K.prism([[0, -3], [L, -3], [L, 12.35], [0, 12.35]], [], -.3, 0, gr, M.SEAM); if (win && n > 0) for (let i = 0; i < n; i++) for (const y of [1.2, 8.6]) K.glass((i + .5) * L / n, y, L / n - .5, 1.8, .03, 5, (i * .37 + y) % 1, 2); };
  // jižní prosklená stěna do průchodu
  F(18, -17, 18, 14); curtain(31, -3, 12.35); for (const u of [8, 11, 20, 23]) K.glass(u, 0, 1.9, 2.7, .08, 2, .4, 2);
  clad(27, -17, 18, -17, false); clad(18, 14, 27, 14, false);
  // zaoblené jihozápadní nároží, západ, sever a zadní kouty
  const arc = (cu, cd, r, a0, a1, n) => Array.from({length: n + 1}, (_, i) => { const t = a0 + (a1 - a0) * i / n; return [cu - r * Math.cos(t), cd + r * Math.sin(t)]; });
  { const p = arc(44, -19.5, 17.5, 0, -Math.PI / 2, 8).reverse(); for (let i = 0; i < 8; i++) clad(...p[i], ...p[i + 1], i % 2 == 0); }
  clad(104, -37, 44, -37); clad(122, -16, 104, -34); clad(104, -34, 104, -37, false); clad(122, 14, 122, -16); clad(119, 20, 122, 14, false); clad(96, 20, 119, 20, false); clad(96, 31.8, 96, 20, false);
  // východní bok: světlý přízemní blok, nad ním tmavé sklo a venkovní schodiště
  { const L = F(44, 31.8, 96, 31.8); curtain(L, 7.6, 12.35, 2, 1.6); const q = []; for (let u = 2.5; u < L - 2; u += 4) q.push({u, y: .9, w: 2.4, h: 2}, {u, y: 4.6, w: 2.4, h: 1.7});
    face(K, L, 7.6, q, {c: lg, k: 0, h0: -3}); K.box(0, L, 0, .12, 7.35, 7.7, wt);
    for (const [y, u0, u1] of [[3.6, 3, 11], [7.2, 11, 19]]) { K.box(u0 - 1.5, u1 + 1.5, 0, 2.4, y - .25, y, wt); for (let u = u0 - 1.5; u <= u1 + 1.5; u += .7) K.box(u - .03, u + .03, 2.32, 2.38, y, y + 1, al, M.SHEET, false); K.box(u0 - 1.5, u1 + 1.5, 2.3, 2.4, y + 1, y + 1.08, al, M.SHEET); }
    for (let i = 0; i < 20; i++) K.box(3 + i * .4, 3.45 + i * .4, 2.4, 3.8, i * .18, i * .18 + .2, al, M.SHEET); for (let i = 0; i < 20; i++) K.box(11 + i * .4, 11.45 + i * .4, 2.4, 3.8, 3.6 + i * .18, 3.8 + i * .18, al, M.SHEET); }
  // ---- oblý vstup na jihovýchodním nároží: sloupy, sklo, bílý balkon s nápisem
  { const N = 12, H = Math.PI / 2, ring = r => arc(44, 14, r, 0, H, N), walls = (r, f) => { const p = ring(r); for (let i = 0; i < N; i++) f(F(...p[i], ...p[i + 1]), i); };
    walls(14.6, L => { curtain(L + .02, -3, 4.8, 1.1, 2.4); K.box(0, L, 0, .2, 3, 3.3, rd); });
    walls(16.6, L => curtain(L + .02, 8, 12.35, 1.2, 1.45));
    walls(18.4, L => { K.prism([[0, 4.8], [L + .02, 4.8], [L + .02, 8], [0, 8]], [], -.35, 0, wt, 0, null, true); K.box(0, L, -.35, .12, 7.92, 8.08, al, M.SHEET); K.box(L - .03, L + .03, 0, .05, 5, 7.9, al); });
    const p = ring(18.4);
    for (const y of [4.82, 7.98]) { const a = ring(14.5), b = ring(18.4); G(); for (let i = 0; i < N; i++) K.quad(K.w(...a[i], y), K.w(...b[i], y), K.w(...b[i + 1], y), K.w(...a[i + 1], y), K.n(0, 0, y > 6 ? 1 : -1), y > 6 ? al : wt, 0); }
    G(); for (const [u, d] of arc(44, 14, 17.3, .12, H - .12, 4)) K.lathe(u, d, -2, [[.36, 0], [.36, 6.85]], 8, wt, 0);
    const l = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), str = 'ČESKÉ BUDĚJOVICE MĚSTO SPORTU', s = .92, st = s * .8; let x = (N * l - str.length * st) / 2;
    for (const c of str) { const i = Math.floor((x + st / 2) / l); F(...p[i], ...p[i + 1]); letter(K, c, x - i * l, 5.9, s, .04, rd, .085); x += st; } }
  // ---- sloupy pod přesahem, dlažba průchodu a schody k lávce
  G(); for (const [u, d] of [[3.1, 34.5], [21, 34.5], [3, -35.5], [21, -35.5]]) K.lathe(u, d, -2, [[.48, 0], [.48, 14.4]], 10, wt, 0);
  for (let i = 0; i < 12; i++) K.box(.6, 7, 25.4 - i * .42, 26 - i * .42, -1, i * .2, al, 1, false); K.box(.6, 7, 15.5, 20.6, -1, 2.4, al, 1, false);
  for (const u of [.65, 3.8, 6.95]) { K.limb([u, 26, 1], [u, 20.6, 3.4], .05, .05, al, M.SHEET, 5); K.limb([u, 20.6, 3.4], [u, 15.6, 3.4], .05, .05, al, M.SHEET, 5); for (const [d, y] of [[26, 0], [23.3, 1.2], [20.6, 2.4], [15.6, 2.4]]) K.box(u - .03, u + .03, d - .03, d + .03, y, y + 1, al, M.SHEET, false); }
  // ---- tréninková hala: šedý plechový kvádr s mírně oblou střechou
  const th = u => 12.5 - 1.4 * ((u + 20) / 19) ** 2;
  G(); for (let i = 0; i < 12; i++) { const a = -39 + i * 38 / 12, b = a + 38 / 12; slope(K, [[a, -30, th(a)], [a, 42, th(a)], [b, 42, th(b)], [b, -30, th(b)]], rf, M.SHEET); for (const [d, k] of [[42, 1], [-30, -1]]) K.quad(K.w(a, d, -3), K.w(b, d, -3), K.w(b, d, th(b)), K.w(a, d, th(a)), K.n(0, k, 0), gr, M.SEAM); }
  for (const [u, k] of [[-39, -1], [-1, 1]]) K.quad(K.w(u, -30, -3), K.w(u, 42, -3), K.w(u, 42, th(u)), K.w(u, -30, th(u)), K.n(k, 0, 0), gr, M.SEAM);
  { F(-39, 42, -1, 42); for (let u = 16; u < 37; u += 1.35) K.glass(u, 3.1, 1.27, 2.5, .05, 5, (u * .31) % 1, 2); for (const u of [5, 10]) K.glass(u, 0, 1.6, 2.5, .05, 2, .2, 2);
    // reklamní plachta
    K.box(9, 27, 0, .12, 6, 10.4, wt); word(K, 'PODPOŘTE', 10, 8.9, .85, .13, dk); word(K, 'SVŮJ KLUB', 10, 7.6, .85, .13, dk); word(K, 'VÍTĚZSTVÍ', 10, 6.4, .7, .13, dk);
    const o = hex(0xe0601f); K.box(21.5, 26, .12, .15, 7.6, 9.6, o); word(K, 'ČEZ', 22, 8, 1.6, .17, wt, .1); }
  // předsazený šedý blok se znakem u průchodu
  F(-5, 44, 1.5, 44); K.box(0, 6.5, -2.2, 0, -3, 11.6, gr, M.SEAM); K.box(-.1, 6.6, -2.3, .1, 11.6, 11.85, al, M.SHEET); K.prism([[2.3, 8.2], [2.7, 7.6], [3.3, 7.3], [3.9, 7.6], [4.3, 8.2], [4.3, 9.6], [2.3, 9.6]], [], 0, .08, rd); K.box(2.7, 3.9, .08, .1, 8.2, 9, wt); K.box(2.2, 4.4, 0, .05, 6.7, 6.95, wt);
  // nízký bílý přístavek na západě
  G(); K.box(-35, 1, -39, -30.05, -3, 6.4, lg); K.box(-35.2, 1.2, -39.2, -30.05, 6.4, 6.6, al, M.SHEET); F(1, -39, -35, -39); for (let u = 3; u < 34; u += 3.4) K.glass(u, 2.6, 2.2, 1.6, .04, 5, (u * .29) % 1, 2);
  // ---- poutač u vjezdu: stožár, deska s nápisem, červené oblouky, vrátnice a závora
  const su = 18.3, sd = 73;
  G(); K.lathe(su, sd, -1, [[.42, 0], [.42, 4.4], [.24, 4.5], [.22, 9.5]], 10, al, M.SHEET); K.box(su - 4.5, su + 4.5, sd - .3, sd + .3, 8.5, 9.9, wt, M.SHEET);
  for (const [a, b] of [[.05, .72], [1.05, 1.72]]) { const p = t => [su + 4.1 * Math.cos(t * Math.PI), sd + .9 * Math.sin(t * Math.PI), 9.2 + 1.7 * Math.sin(t * Math.PI) + .35 * Math.cos(t * Math.PI)]; for (let i = 0; i < 12; i++) { const t = a + (b - a) * i / 12, v = a + (b - a) * (i + 1) / 12; K.limb(p(t), p(v), .17, .17, rd, 0, 5); } }
  K.prism([[su - .5, 11.3], [su, 10.8], [su + .5, 11.3], [su + .5, 12], [su - .5, 12]], [], sd - .1, sd + .1, rd, 0, null, true);
  for (const s of [1, -1]) { F(su - 4.5 * s, sd, su + 4.5 * s, sd); word(K, 'BUDVAR ARÉNA', .55, 8.75, .8, .32, rd, .095); }
  G(); for (let i = 0; i < 3; i++) K.lathe(su - 1 - i * .9, sd + 1.6, -.5, [[.07, 0], [.05, 8 - i * .6]], 5, al, M.SHEET);
  K.box(su - 1.6, su + 1.4, sd - 1.2, sd + 1.2, -.5, 2.6, al, M.SEAM); K.box(su - .9, su + .6, sd + 1.2, sd + 1.23, 1, 2.1, dk);
  K.box(su - 2.3, su - 1.9, sd + 1.2, sd + 1.6, -.5, 1.1, rd); for (let i = 0; i < 10; i++) K.box(su - 2.9 - i * .6, su - 2.3 - i * .6, sd + 1.35, sd + 1.45, .9, 1.02, i % 2 ? rd : wt, 0);
}

export default [[AR, arena]];
