// Lannova třída a okolí: kašna a sloupové hodiny v pěší zóně, osmipatrový dům ve dvoře za Lannovou a střechy Pedagogické fakulty.
// Místa a výšky jsou z mapy a výškopisu, tvar kašny a fasáda domu ve dvoře jsou odhad.
import {M, hex, face, slope, site, text} from '../kit.js';

const box = [0, .01, 0, .01];

// ---------- kašna v dlažbě: kruh z hrubých kostek a šikmo položená deska, podle leteckého snímku
const FO = {A: [381.3, -31.5], u: [.69, -.72], box, at: [0], solid: [[-1.9, 1.9, -.8, .8]]};
function fountain(K, z) {
  site(K, FO, z)(0, 0, 1, 0); const st = hex(0x8f8b84), rim = hex(0xa9a59c), dk = hex(0x5b5853), nz = hex(0x7d8286);
  K.lathe(0, 0, -.3, [[3.75, 0], [3.75, .34], [3.4, .34], [3.4, .28]], 40, rim, M.STONE); K.lathe(0, 0, -.02, [[3.4, 0], [2, .05], [0, .07]], 24, dk, M.ASH);
  // kameny v dlažbě mezi krajem a deskou
  for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 1.1 + 2.05 * ((i * .618) % 1), u = Math.cos(a) * r, d = Math.sin(a) * r; if (Math.abs(u) > 2 || Math.abs(d) > 1) K.ball(u, d, .02, .1 + .09 * ((i * .37) % 1), st, M.STONE, .7, 6); }
  K.box(-1.85, 1.85, -.75, .75, 0, .5, st, M.STONE); K.box(-1.92, 1.92, -.82, .82, .5, .6, rim, M.STONE); for (let i = 0; i < 5; i++) K.lathe(-1.4 + i * .7, 0, .6, [[.05, 0], [.05, .05], [0, .05]], 6, nz, M.SHEET);
}

// ---------- sloupové hodiny se třemi ciferníky; ciferníky se skutečným časem kreslí landmarks() v main.js
export const CLOCKS = [[360, -30], [784.5, -23]];
const clock = ([x, y]) => [{A: [x, y], u: [1, 0], box, at: [0], solid: [[-.16, .16, -.16, .16]]}, (K, z) => {
  const c = hex(0x2c3033), e = hex(0x8b8f92); K.frame(x, y, x + 1, y, z); K.lathe(0, 0, -.3, [[.24, 0], [.24, .42], [.11, .5], [.085, .62], [.07, 2.75], [0, 2.75]], 10, c, M.SHEET);
  K.lathe(0, 0, 2.62, [[.09, 0], [.54, .09], [.54, .93], [.09, 1.03], [0, 1.03]], 3, c, M.SHEET, 0, true); K.lathe(0, 0, 3.64, [[.04, 0], [.04, .22], [0, .26]], 5, e, M.SHEET);
}];

// ---------- dům ve dvoře: přízemní podnož se zelenou střechou, osm pater a na ploché střeše solární panely
const TW = {A: [505.9, -138.3], u: [.9813, .1925], box: [12, 34, -16, -3], at: [2, 22, 42], solid: []};
function tower(K, z) {
  const F = site(K, TW, z), c = hex(0xb3b2ac), g = hex(0x7d8286), t = hex(0x5c6165), sill = hex(0x9da1a3), dk = hex(0x33383d), gr = hex(0x4d5236), a = 6, b = 44.3, d = -12.6, H = 28.4;
  const flat = (u0, u1, d0, d1, h, col, k = 0) => K.quad(K.w(u0, d0, h), K.w(u1, d0, h), K.w(u1, d1, h), K.w(u0, d1, h), K.n(0, 0, 1), col, k);
  // podnož
  for (const [p, q, r, s] of [[0, 0, 44.3, 0], [44.3, 0, 44.3, -17.5], [44.3, -17.5, 0, -17.5], [0, -17.5, 0, 0]]) { const l = F(p, q, r, s), n = Math.max(2, Math.round(l / 5)); face(K, l, 4.6, Array.from({length: n}, (_, i) => ({u: (i + .5) * l / n, y: .5, w: 3.4, h: 2.9, t: 5, m: 2})), {c: g, k: M.STONE, rev: dk, dp: -.2}); K.box(-.05, l + .05, -.3, .06, 4.6, 4.75, dk, M.SHEET); }
  F(0, 0, 1, 0); flat(.2, 44.2, -17.3, -.2, 4.62, gr, M.STONE);
  // věž: pásy oken mezi světlými parapety
  for (const [p, q, r, s, n] of [[a, -.05, b, -.05, 9], [b, -.05, b, d, 3], [b, d, a, d, 9], [a, d, a, -.05, 3]]) {
    const l = F(p, q, r, s), w = l / n - .7, ws = []; for (let f = 0; f < 7; f++) for (let i = 0; i < n; i++) ws.push({u: (i + .5) * l / n, y: 5.75 + f * 3.25, w, h: 1.75, t: 5, m: 3}); face(K, l, H, ws, {c, h0: 4.5, k: 0, rev: t, dp: -.22});
    for (let f = 0; f < 7; f++) { K.box(0, l, 0, .05, 5.6 + f * 3.25, 5.73 + f * 3.25, sill, M.SHEET); for (let i = 1; i < n; i++) K.box(i * l / n - .33, i * l / n + .33, 0, .03, 5.75 + f * 3.25, 7.5 + f * 3.25, t, M.SHEET); }
    K.box(-.08, l + .08, -.4, .08, H, H + .45, c); K.box(-.1, l + .1, -.42, .1, H + .45, H + .5, dk, M.SHEET);
  }
  F(0, 0, 1, 0); flat(a, b, d, 0, H + .1, dk, M.SHEET);
  const pv = hex(0x1b2230); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const u = a + 1.2 + i * 2.35, e = d + 1.3 + j * 2.75; slope(K, [[u, e + 2.1, H + .25], [u + 2.05, e + 2.1, H + .25], [u + 2.05, e, H + .6], [u, e, H + .6]], pv, M.SHEET); }
  K.box(33, 40.5, -9.4, -4.2, H, H + 2.5, g, M.SHEET); for (const u of [29.5, 31.3]) K.box(u, u + 1.1, -6, -4.6, H, H + 1.3, sill, M.SHEET);
}

// ---------- Pedagogická fakulta: nízké sedlové střechy podle výškopisu; body [x, y], výška nad nulou modelu
const PF = {A: [600, -110], u: [1, 0], box, at: [0], solid: []};
function faculty(K, z) {
  K.frame(0, 0, 1, 0, z); const P = (q, h) => [q[0], -q[1], h - z];
  // a, b okapní hrany od severu k jihu, H hřeben v půli, konce jsou valbové o délce e (0 = štít)
  const wing = (a, b, h, H, col, k, e0, e1) => {
    const m = i => [(a[i][0] + b[i][0]) / 2, (a[i][1] + b[i][1]) / 2], s = m(0), n = m(1), L = Math.hypot(n[0] - s[0], n[1] - s[1]), D = [(n[0] - s[0]) / L, (n[1] - s[1]) / L], p = [s[0] + D[0] * e0, s[1] + D[1] * e0], q = [n[0] - D[0] * e1, n[1] - D[1] * e1];
    slope(K, [P(a[0], h), P(a[1], h), P(q, H), P(p, H)], col, k); slope(K, [P(b[1], h), P(b[0], h), P(p, H), P(q, H)], col, k); slope(K, [P(b[0], h), P(a[0], h), P(p, H)], col, k); slope(K, [P(a[1], h), P(b[1], h), P(q, H)], col, k);
    // okap: svislý pás pod hranou, aby pod střechou nebyla škvíra
    const N = (u, v) => { const l = Math.hypot(u[0] - v[0], u[1] - v[1]); return [(v[1] - u[1]) / l, (u[0] - v[0]) / l]; }; for (const [u, v, w] of [[a[1], a[0], b[0]], [b[0], b[1], a[1]], [a[0], b[0], b[1]], [b[1], a[1], a[0]]]) { let [x, y] = N(u, v); if (x * (w[0] - u[0]) + y * (w[1] - u[1]) > 0) { x = -x; y = -y; } K.quad(K.w(...P(u, h - .55)), K.w(...P(v, h - .55)), K.w(...P(v, h)), K.w(...P(u, h)), K.n(x, -y, 0), hex(0x6b6e70), M.SHEET); }
  };
  const gr = hex(0x6a6d70), br = hex(0x5f4a42);
  wing([[588.7, -86.1], [598.8, -131.5]], [[601.2, -86], [611, -128.7]], 22.85, 25, gr, M.SEAM, 0, .1);
  wing([[599.8, -134.6], [608.4, -170]], [[611.6, -132.2], [620, -166.4]], 20.2, 22.4, br, M.TILE, 5, 0);
  wing([[628.4, -149], [635, -159.8]], [[643.4, -146.6], [646.3, -156.3]], 20.2, 22.2, br, M.TILE, 0, 3);
}

// ---------- tři stánky s jídlem u Dvořákovy (jména z mapy, vzhled odhad); výškopis jim přičetl korunu stromu nad nimi
const KI = {A: [821.2, -20.5], u: [.9748, .2236], box: [-.5, 15.5, -7.5, .5], at: [1, 7, 13], gone: [[822.3, -16.8], [827.7, -15.6], [833.1, -14.4]], solid: [0, 1, 2].map(i => [i * 5.59, i * 5.59 + 3.65, -6.75, 0])};
// písmena, která společné písmo nemá
const MORE = {B: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 0, 1, 1], [0, .5, 1, .5], [0, 0, 1, 0]], Y: [[0, 1, .5, .5], [1, 1, .5, .5], [.5, 0, .5, .5]], Ř: [[0, 0, 0, 1], [0, 1, 1, 1], [1, .5, 1, 1], [0, .5, 1, .5], [.4, .5, 1, 0], [.5, 1.12, .25, 1.35], [.5, 1.12, .75, 1.35]]};
function sign(K, u, h, s, str, d, col) {
  text(K, u, h, s, str, d, col, 0); const w = s * .62, p = s * .92, e = s * .08, x0 = u - (str.length * p - (p - w)) / 2;
  [...str].forEach((ch, i) => { for (const [a, b, c, f] of MORE[ch] || []) { const A = [x0 + i * p + a * w, h + b * s], B = [x0 + i * p + c * w, h + f * s], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / l * e, (B[0] - A[0]) / l * e]; K.prism([[A[0] + n[0], A[1] + n[1]], [B[0] + n[0], B[1] + n[1]], [B[0] - n[0], B[1] - n[1]], [A[0] - n[0], A[1] - n[1]]], [], d, d + .05, col, 0); } });
}
function kiosks(K, z) {
  const F = site(K, KI, z), dk = hex(0x2b2e30), al = hex(0x9da1a3), li = hex(0xcfc9b8);
  [['CURRY', 0x76603f, 0x3f6a4c], ['ŘÍZKÁRNA', 0x5b4433, 0x7c2f27], ['BURGERS', 0x3a3d40, 0x3a3d40]].forEach(([n, w, s], i) => {
    const o = i * 5.59, c = hex(w), t = hex(s); for (const [a, b, e, g, q] of [[o, 0, o + 3.65, 0, 1], [o + 3.65, 0, o + 3.65, -6.75, 0], [o + 3.65, -6.75, o, -6.75, 2], [o, -6.75, o, 0, 0]]) {
      const l = F(a, b, e, g); face(K, l, 2.65, q == 1 ? [{u: l / 2, y: 1, w: 2.5, h: 1.15, t: 1, m: 2}] : q ? [{u: 1, y: .05, w: .85, h: 2, t: 2, m: 1}] : [{u: l - 1.4, y: 1.1, w: 1.3, h: .9, t: 0, m: 2}], {c, k: M.WOOD, rev: dk, h0: -.4, dp: -.14});
      K.box(-.12, l + .12, -.3, .14, 2.65, 2.86, dk, M.SHEET); K.box(0, l, 0, .03, -.4, .16, dk, M.SHEET); for (const u of [.05, l - .05]) K.box(u - .06, u + .06, 0, .04, .16, 2.65, al, M.SHEET);
      if (q == 1) { K.box(.45, l - .45, 0, .38, .92, .98, al, M.SHEET); K.box(.2, l - .2, .05, .1, 2.24, 2.62, t); sign(K, l / 2, 2.32, .24, n, .1, li); slope(K, [[.4, .95, 2.05], [l - .4, .95, 2.05], [l - .4, .1, 2.24], [.4, .1, 2.24]], t, 0); slope(K, [[.4, .95, 2.03], [.4, .1, 2.22], [l - .4, .1, 2.22], [l - .4, .95, 2.03]], t, 0); }
    }
    F(0, 0, 1, 0); K.quad(K.w(o, -6.75, 2.7), K.w(o + 3.65, -6.75, 2.7), K.w(o + 3.65, 0, 2.7), K.w(o, 0, 2.7), K.n(0, 0, 1), dk, M.SHEET); K.box(o + 1.2, o + 1.9, -4.4, -3.7, 2.7, 3.15, al, M.SHEET);
  });
}

export default [[FO, fountain], [KI, kiosks], ...CLOCKS.map(clock), [TW, tower], [PF, faculty]];
