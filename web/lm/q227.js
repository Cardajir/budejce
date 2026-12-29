// České Vrbné: provozní budova přístavu, hala loděnice s loděmi na břehu a branky slalomového kanálu. Místa a půdorysy podle leteckého snímku, vzhled odhad.
import {M, hex, face, slope} from '../kit.js';

const CON = hex(0x9c9a94), WHITE = hex(0xc6c8c5), GREY = hex(0x74787a), DARK = hex(0x34383b), WOOD = hex(0x86766a), PANEL = hex(0x1b2230), RUST = hex(0x6d3a2c), POLE = hex(0x9ea1a2);
const dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
const wall = (K, S, u0, d0, u1, d1, z) => { const {A, u: [a, b]} = S; return K.frame(A[0] + a * u0 + b * d0, A[1] + b * u0 - a * d0, A[0] + a * u1 + b * d1, A[1] + b * u1 - a * d1, z); };
const whole = (K, S, z) => K.frame(...S.A, S.A[0] + S.u[0], S.A[1] + S.u[1], z);

// ---------- budova přístavu: plochá střecha se slunečními panely přesahuje dům, u vody krytá terasa
const HO = {A: [-1459.9, 4241.8], u: dir([-1459.9, 4241.8], [-1449, 4228.2]), box: [0, 17, -12, 0], at: [2], solid: [[1.8, 15.6, -10.6, -3]]};
function harbour(K) {
  const Z = -7.05, H = 5.2; whole(K, HO, Z); K.box(.2, 17.2, -11.4, -.1, -2.6, .06, CON, M.STONE);
  K.box(0, 17.4, -11.6, 0, H, H + .42, GREY, M.SHEET); 
  for (const u of [.6, 5.9, 11.3, 16.7]) K.box(u - .12, u + .12, -.7, -.46, .06, H, DARK, M.SHEET);
  // ochoz s lávkou a zábradlím v patře
  K.box(1.8, 15.6, -3, -.9, 2.62, 2.8, CON); for (const h of [3.2, 3.55, 3.88]) K.box(1.8, 15.6, -.96, -.92, h, h + .04, DARK, M.SHEET, false); for (let u = 1.8; u < 15.7; u += 1.725) K.box(u - .025, u + .025, -.97, -.91, 2.8, 3.92, DARK, M.SHEET, false);
  // tři řady panelů šikmo k jihu
  for (let i = 0; i < 3; i++) { const u = 6.2 + i * 2.6; slope(K, [[u, -8.6, H + .5], [u, -3.2, H + .5], [u - 1.35, -3.2, H + 1.15], [u - 1.35, -8.6, H + 1.15]], PANEL, M.SHEET); K.box(u - 1.36, u - 1.3, -8.6, -3.2, H + .4, H + 1.13, DARK, M.SHEET, false); }
  const S = [[1.8, -3, 15.6, -3, 13.8, 5], [15.6, -10.6, 1.8, -10.6, 13.8, 5], [15.6, -3, 15.6, -10.6, 7.6, 2], [1.8, -10.6, 1.8, -3, 7.6, 2]];
  S.forEach(([a, b, c, d, L, n], j) => { wall(K, HO, a, b, c, d, Z); const s = L / n, q = Array.from({length: n}, (_, i) => (i + .5) * s); face(K, L, H, [...q.map((u, i) => i == 1 && j < 2 ? {u, y: .08, w: 1.3, h: 2.3, t: 2, m: 1} : {u, y: j ? 1 : .5, w: j ? 1.4 : 2.1, h: j ? 1.2 : 1.85, m: 1}), ...q.map(u => ({u, y: j ? 3.7 : 2.95, w: j ? 1.4 : 2.1, h: j ? 1.1 : 1.95, m: 1}))], {c: WOOD, k: M.WOOD, rev: DARK, h0: 0, dp: -.2}); });
}

// ---------- plechová hala loděnice, vrata a koleje na severní straně
const HA = {A: [-1532.7, 4317.6], u: dir([-1532.7, 4317.6], [-1529.3, 4290.8]), box: [0, 27, -11, 0], at: [2], solid: [[0, 27, -10.6, 0]]};
function hall(K) {
  const Z = -7.7, L = 27, D = 10.6, H = 4.7, T = 6.6, us = [3.4, 8.45, 13.5, 18.55, 23.6].map(u => ({u, y: 2.9, w: 3.2, h: 1, t: 4, m: 3})), W = {c: WHITE, k: M.SHEET, rev: DARK, dp: -.12};
  wall(K, HA, 0, 0, L, 0, Z); face(K, L, H, us, W); wall(K, HA, L, -D, 0, -D, Z); face(K, L, H, us, W);
  for (const [a, b, c, d, gate] of [[L, 0, L, -D, 0], [0, -D, 0, 0, 1]]) {
    wall(K, HA, a, b, c, d, Z); K.prism([[0, -1.5], [D, -1.5], [D, H], [D / 2, T], [0, H]], [], -.1, 0, WHITE, M.SHEET);
    if (gate) { K.box(1.7, 8.9, 0, .1, 0, 4.4, GREY, M.SHEET); for (const u of [1.7, 3.5, 5.3, 7.1, 8.86]) K.box(u - .04, u + .04, .1, .14, 0, 4.4, DARK, M.SHEET, false); for (const u of [3.6, 7]) for (const e of [-.72, .72]) K.box(u + e - .04, u + e + .04, 0, 26, -.3, -.02, DARK, M.SHEET, false); }
    else { K.box(4.4, 5.4, 0, .06, 0, 2.1, DARK, M.SHEET); K.glass(7.6, 1.1, 1.4, 1, .03, 0, .3, 2); }
  }
  whole(K, HA, Z); for (const s of [0, 1]) { const e = s ? .3 : -D - .3, x = s ? -D / 2 - .02 : -D / 2 + .02; slope(K, [[-.3, e, H - .08], [L + .3, e, H - .08], [L + .3, x, T + .1], [-.3, x, T + .1]], WHITE, M.SEAM); K.box(-.3, L + .3, e - .06, e + .06, H - .22, H - .04, GREY, M.SHEET); }
}

// ---------- lodě na břehu, podložené trámy
const BA = {A: [-1513.4, 4336], u: dir([-1513.4, 4336], [-1505, 4292]), box: [30, 48, -4, 4], at: [5], solid: [[1, 20, -2.4, 2.4], [25.5, 43, -2.2, 2.2]]};
function barges(K) {
  whole(K, BA, -7.7);
  for (const [u0, L, B, up, dn, cab] of [[1, 19, 2.3, hex(0x2f4a5e), RUST, 13.5], [25.5, 17.5, 2.1, hex(0x4c5452), hex(0x2e2f30), 3]]) {
    // průřezy trupu: dno, bok, paluba; příď se zužuje a zvedá
    const n = 12, sec = i => { const t = i / n, w = B * (t < .7 ? 1 : Math.sqrt(1 - ((t - .7) / .31) ** 2)) * (t < .05 ? .9 : 1), r = t > .7 ? ((t - .7) / .3) ** 2 : 0, u = u0 + t * L; return [[u, w * .82, .75 + r * .9], [u, w, 1.5 + r * .5], [u, w, 2.35 + r * .45]]; };
    for (let i = 0; i < n; i++) { const a = sec(i), b = sec(i + 1); for (const s of [1, -1]) { const P = q => K.w(q[0], q[1] * s, q[2]); for (const [j, c] of [[0, dn], [1, up]]) K.quad(P(a[j]), P(b[j]), P(b[j + 1]), P(a[j + 1]), K.n(0, s, j ? 0 : -.3), c, M.SHEET); }
      for (const [j, c, h] of [[0, dn, -1], [2, GREY, 1]]) K.quad(K.w(a[j][0], -a[j][1], a[j][2]), K.w(b[j][0], -b[j][1], b[j][2]), K.w(b[j][0], b[j][1], b[j][2]), K.w(a[j][0], a[j][1], a[j][2]), K.n(0, 0, h), c, M.SHEET); }
    { const a = sec(0); for (let j = 0; j < 2; j++) K.quad(K.w(a[j][0], -a[j][1], a[j][2]), K.w(a[j][0], a[j][1], a[j][2]), K.w(a[j + 1][0], a[j + 1][1], a[j + 1][2]), K.w(a[j + 1][0], -a[j + 1][1], a[j + 1][2]), K.n(-1, 0, 0), j ? up : dn, M.SHEET); }
    for (let u = u0 + 1.6; u < u0 + L * .72; u += 3.4) for (const d of [-1.2, 1.2]) K.box(u - .3, u + .3, d - .35, d + .35, -.3, .76, WOOD, M.WOOD);
    const c = u0 + cab; K.box(c - 1.4, c + 1.4, -1.3, 1.3, 2.35, 4.1, WHITE, M.SHEET); K.box(c - 1.6, c + 1.6, -1.5, 1.5, 4.1, 4.2, GREY, M.SHEET); K.box(c - 1.43, c + 1.43, -1.05, 1.05, 3.15, 3.8, PANEL, M.SHEET); K.box(c - 1.1, c + 1.1, -1.33, 1.33, 3.15, 3.8, PANEL, M.SHEET);
  }
}

// ---------- slalomové branky: dvojice tyčí na laně přes kanál, zelené po proudu, červené proti proudu
const SL = {A: [-1690, 4330], u: [0, 1], box: [0, .01, 0, .01], at: [0], solid: []}, RED = hex(0xb4231f), GREEN = hex(0x1f7a43), WP = hex(0xd6d6d0);
// střed kanálu a hladina
const RUN = [[-1693, 4395, -14.1], [-1697, 4376, -13.9], [-1699.5, 4357, -13.65], [-1696.5, 4341, -13.15], [-1692.5, 4326, -12.85], [-1684.5, 4311, -12.55], [-1669, 4300.5, -12.3], [-1652, 4291.5, -11.75], [-1636.5, 4270, -11.6], [-1635.5, 4252, -11.55]];
function gates(K) {
  RUN.forEach(([x, y, z], i) => {
    if (i > 8) return; const a = RUN[i ? i - 1 : 0], b = RUN[i + 1], [p, q] = dir(a, b); K.frame(x, y, x - q, y + p, z); const T = 5.4, W = 8.6, c = [-1.6, 1.5, -.4, 2, -2.1, .8, -1.2, 1.8, 0][i], col = i % 4 == 2 ? RED : GREEN;
    for (const e of [-W, W]) K.lathe(e, 0, -.5, [[.07, 0], [.05, T + .7], [0, T + .72]], 6, POLE, M.SHEET); K.box(-W, W, -.012, .012, T, T + .024, DARK, M.SHEET); K.box(c - .75, c + .75, -.02, .02, 2.42, 2.46, DARK, M.SHEET);
    for (const e of [-.62, .62]) { K.box(c + e - .008, c + e + .008, -.008, .008, 2.4, T, DARK, M.SHEET, false); for (let k = 0; k < 10; k++) K.lathe(c + e, 0, .3 + k * .2, [[.03, 0], [.03, .2]], 5, k % 2 ? WP : col, M.SHEET); }
    K.box(c - .17, c + .17, -.02, .02, 2.5, 2.84, WP, M.SHEET);
  });
  // okraj modelu, kde kanál opouští mapu: zemní svah místo průhledu pod obzor
K.frame(-1730, 4399.8, -1660, 4399.8, 0); [-9, -9.5, -10.8, -12, -14.6, -14.6, -12.1, -11.7, -11.1, -10.4].forEach((h, i, q) => { if (i) slope(K, [[i * 7.78 - 7.78, 0, q[i - 1]], [i * 7.78, 0, h], [i * 7.78, -14, -8.8], [i * 7.78 - 7.78, -14, -8.8]], hex(0x575a3c), 0); });
}
export default [[HO, harbour], [HA, hall], [BA, barges], [SL, gates]];
