// Areál vodárny pod vodárenskou věží: armaturní domek vodojemu z roku 1938, před ním plastika z ohýbaných plechů a jezírko, v zahradě hydrant naučné stezky.
import {M, hex, face, site} from '../kit.js';

const WH = hex(0xc8c7c2), CAP = hex(0x9b978d), DK = hex(0x23262a), WOOD = hex(0x2c201a), RUST = hex(0x4a3227), EDGE = hex(0x6e5140), STEEL = hex(0x85888a), BLUE = hex(0x1549a8), RED = hex(0xb8261c);
const disc = (u, h, r, n = 20) => Array.from({length: n}, (_, i) => [u + Math.cos(i / n * Math.PI * 2) * r, h + Math.sin(i / n * Math.PI * 2) * r]);

// ---------- armaturní domek; valový násep za ním je v terénu
const D = {A: [-351.3, -760.2], u: [-.9939, -.1104], box: [0, 4, -8.5, 0], at: [0, 1.8, 3.6], solid: []};
function house(K, z) {
  const F = site(K, D, z), W = 3.6, B = 4.3, H = 5.72, cor = (l, n) => { for (let i = 0; i < n; i++) { const u = .22 + (l - .44) * i / (n - 1); K.box(u - .1, u + .1, 0, .3, H - .46, H, WH); } };
  F(0, 0, W, 0); { const m = W / 2; face(K, W, H, [{u: m, y: .6, w: 1, h: 1.95, t: 3}, {u: m, y: 2.95, w: .95, h: 1.12, t: 3}], {c: WH, k: 0, dp: -.4}); cor(W, 6);
    // kazetové dveře a luxfery
    K.box(m - .5, m + .5, -.36, -.27, .6, 2.55, WOOD, M.WOOD); for (const [a, b] of [[.7, 1.22], [1.32, 1.84], [1.94, 2.46]]) { K.box(m - .4, m + .4, -.27, -.25, a, b, WOOD, M.WOOD); K.box(m - .33, m + .33, -.25, -.235, a + .07, b - .07, hex(0x1f1612), M.WOOD); } K.box(m + .38, m + .42, -.25, -.19, 1.5, 1.64, STEEL, M.SHEET);
    K.box(m - .475, m + .475, -.36, -.28, 2.95, 4.07, hex(0x8c9c9f), M.SHEET); for (let i = 0; i <= 5; i++) K.box(m - .475 + i * .19 - .01, m - .475 + i * .19 + .01, -.28, -.25, 2.95, 4.07, CAP, 0, false); for (let i = 0; i <= 8; i++) K.box(m - .475, m + .475, -.28, -.252, 2.95 + i * .1375, 2.965 + i * .1375, CAP, 0, false); K.box(m - .52, m + .52, -.3, .04, 2.9, 2.95, CAP);
    // kulatý znak
    K.prism(disc(m, 4.72, .23), [disc(m, 4.72, .165)], 0, .05, DK, M.SHEET); K.prism(disc(m, 4.72, .165), [], 0, .02, CAP, 0); K.prism(disc(m, 4.72, .07, 8), [], .02, .035, STEEL, 0);
    for (const [i, a, d] of [[0, .3, 1.5], [1, .5, 1.15], [2, .7, .8]]) K.box(a, W - a, 0, d, i ? .22 + i * .12 : -.4, .34 + i * .12, CAP, M.STONE); }
  // boky: západní s velkým vodoměrem mezi žaluziemi
  for (const e of [0, 1]) { if (e) F(W, 0, W, -B); else F(0, -B, 0, 0); face(K, B, H, [], {c: WH, k: 0}); cor(B, 7); if (e) { const a = 1.1, y = 4.3, h = .64; K.box(a, a + 2.1, 0, .03, y, y + h, DK, M.SHEET); for (const x of [a + .04, a + 1.4]) for (let i = 0; i < 8; i++) K.box(x, x + .66, .03, .055, y + .05 + i * .072, y + .085 + i * .072, hex(0x3b3f44), M.SHEET, false);
    const m = a + 1.05, c = y + .3; K.box(m - .31, m + .31, .03, .06, y + .01, y + h - .01, hex(0xd0d0cc)); for (let i = 0; i <= 12; i++) { const g = -2.3 + i * 4.6 / 12, s = Math.sin(g), k = Math.cos(g), r = i % 3 ? .235 : .2; K.prism([[m + s * r - k * .008, c + k * r + s * .008], [m + s * r + k * .008, c + k * r - s * .008], [m + s * .265 + k * .008, c + k * .265 - s * .008], [m + s * .265 - k * .008, c + k * .265 + s * .008]], [], .06, .064, DK); } K.prism([[m - .08, c - .11], [m - .055, c - .125], [m + .15, c + .2]], [], .06, .068, DK); } }
  F(W, -B, 0, -B); face(K, W, H, [], {c: WH, k: 0}); cor(W, 6); K.box(.5, W - .5, -.1, 1.3, 0, 4.85, WH); K.box(.4, W - .4, -.1, 1.42, 4.85, 5, DK, M.SHEET);
  // plochá střecha s velkým přesahem
  F(0, 0, W, 0); K.box(-.72, W + .72, -B - .72, .72, H, H + .22, WH); K.box(-.77, W + .77, -B - .77, .77, H + .22, H + .33, DK, M.SHEET);
  // opěrné zídky náspu
  for (const [a, b] of [[-2.1, 0], [W, W + 3.3]]) { K.box(a, b, -1.45, -1.15, -.6, 1.28, WH); K.box(a - .05, b + .05, -1.52, -1.02, 1.28, 1.42, CAP, M.STONE); for (let u = a + .25; u < b - .1; u += .5) K.box(u - .06, u + .06, -1.15, -1.05, 1.02, 1.28, WH, 0, false); }
}

// ---------- plastika: ohýbané čtvercové prstence naskládané na sobě, u běží vpravo od pohledu ze dvora
const P = {A: [-363.6, -752.6], u: [-.17, -.985], box: [0, 0, 0, 0], at: [-1, 0, 1], solid: [[-.85, .85, -.65, .65], [-2.1, 2.7, -7.4, -1.7]]};
// prstenec se stranou s a hloubkou t: stočení r v rovině prstence, w kolem svislé osy
function ring(K, u, d, h, s, t, r, w, gap = 0) {
  const R = s * .14, a = s / 2, o = [], cr = Math.cos(r), sr = Math.sin(r), cw = Math.cos(w), sw = Math.sin(w), th = .022;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const g = (i + j / 3) * Math.PI / 2, c = i * Math.PI / 2 + Math.PI / 4, x = Math.sign(Math.cos(c)) * (a - R), y = Math.sign(Math.sin(c)) * (a - R); o.push([x, y, Math.cos(g), Math.sin(g)]); }
  const T = (x, y, c) => { const p = x * cr - y * sr, q = x * sr + y * cr; return [p * cw + c * sw, -p * sw + c * cw, q]; }, V = (x, y, c) => { const q = T(x, y, c); return K.w(u + q[0], d + q[1], h + q[2]); }, N = (x, y, c) => K.n(...T(x, y, c));
  for (let i = 0; i < 16 - gap; i++) { const A = o[i], B = o[(i + 1) % 16], pt = (q, k, c) => V(q[0] + q[2] * k, q[1] + q[3] * k, c);
    for (const e of [1, -1]) { const k = e > 0 ? R : R - th; K.quad(pt(A, k, -t / 2), pt(B, k, -t / 2), pt(B, k, t / 2), pt(A, k, t / 2), [A, B, B, A].map(q => N(q[2] * e, q[3] * e, 0)), RUST, M.SHEET); K.quad(pt(A, R - th, e * t / 2), pt(B, R - th, e * t / 2), pt(B, R, e * t / 2), pt(A, R, e * t / 2), N(0, 0, e), EDGE, M.SHEET); } }
}
function sculpture(K, z) {
  const F = site(K, P, z - .14); F(0, 0, 1, 0);
  K.box(-.8, .8, -.6, .6, -.4, .28, RUST, M.SHEET); K.lathe(0, 0, .28, [[.06, 0], [.06, .5]], 10, RUST, M.SHEET); K.prism([[-.3, .56], [.3, .56], [.06, .32], [-.06, .32]], [], -.02, .02, RUST, M.SHEET, null, true);
  for (const q of [[0, 0, .89, .66, .5, 0, .85], [.05, -.1, 1.36, .62, .3, -.5, .35, 4], [-.18, .15, 1.62, .5, .48, -.08, 1.45], [.36, .05, 1.96, .66, .56, -.6, 1.4], [0, -.25, 2.12, .56, .4, -.06, 1.5], [.28, 0, 2.62, .7, .42, .3, .5], [-.12, -.05, 3.24, .72, .28, -.2, .4], [-.46, 0, 3.12, .36, .3, .15, .9], [-.45, .05, 3.8, .74, .62, .28, 1]]) ring(K, ...q);
  // jezírko s kamenným lemem a rákosem, hladina nad trávou, kterou si kreslí zem
  site(K, P, z)(0, 0, 1, 0);  const a = -1.9, b = 2.5, c = -7.2, d = -1.9; K.box(a, b, c, d, -.4, .1, hex(0x1d2a2c), M.SHEET); for (const q of [[a - .12, b + .12, c - .12, c], [a - .12, b + .12, d, d + .12], [a - .12, a, c, d], [b, b + .12, c, d]]) K.box(...q, -.42, .14, CAP, M.STONE);
  for (let i = 0; i < 260; i++) { const f = k => { const v = Math.sin(i * k + k) * 4375.85; return v - Math.floor(v); }, s = i % 4, w = f(1.7) * .45 + .04, u = s < 2 ? (s ? a + w : b - w) : a + f(2.3) * (b - a), v = s < 2 ? c + f(3.1) * (d - c) : s == 2 ? c + w : d - w * .6, H = .28 + f(4.9) * .4, l = (f(5.3) - .5) * .25, g = f(6.1) * 3, x = Math.cos(g) * .025, y = Math.sin(g) * .025, col = [hex(0x5d7a2c), hex(0x72883a), hex(0x4c6a2a)][i % 3]; for (const e of [1, -1]) K.tri(K.w(u - x, v - y, .08), K.w(u + x, v + y, .08), K.w(u + l, v + l * .6, H + .1), K.n(-Math.sin(g) * e, Math.cos(g) * e, .3), col, 0); }
  // drátěné lavičky u cesty
  for (const m of [-2.9, .1]) { const D = -8.4; for (const e of [-.8, .8]) { K.box(m + e - .025, m + e + .025, D - .42, D - .37, -.2, .82, STEEL, M.SHEET); K.box(m + e - .025, m + e + .025, D, D + .05, -.2, .44, STEEL, M.SHEET); K.box(m + e - .025, m + e + .025, D - .4, D + .05, .4, .44, STEEL, M.SHEET); } for (let i = 0; i < 7; i++) K.box(m - .9, m + .9, D - .36 + i * .062, D - .335 + i * .062, .44, .455, STEEL, M.SHEET); for (let i = 0; i < 6; i++) K.box(m - .9, m + .9, D - .4, D - .385, .5 + i * .06, .52 + i * .06, STEEL, M.SHEET); }
}

// ---------- zastavení naučné stezky: nadzemní hydrant a šikmá tabule
const Y = {A: [-438.5, -789.5], u: [0, 1], box: [0, 0, 0, 0], at: [-3, 0], solid: [[-.4, 1.4, -.6, .25]]};
function hydrant(K, z) {
  site(K, Y, z)(0, 0, 1, 0); const u = 1.1, d = -.4, h = -.12;
  K.lathe(u, d, h, [[.17, 0], [.17, .1], [.135, .14], [.11, .34], [.12, .36], [.12, .39], [.1, .41], [.085, .62], [.115, .63], [.115, .66], [.1, .67], [.1, .84], [.13, .88], [.165, .93], [.16, .97], [.1, 1]], 14, BLUE, M.SHEET); K.lathe(u, d, h + .99, [[.1, 0], [.1, .025], [.06, .05], [.055, .09], [.03, .11], [.035, .15], [0, .18]], 12, RED, M.SHEET);
  for (const e of [-1, 1]) { K.limb([u + e * .07, d, h + .75], [u + e * .14, d, h + .75], .05, .05, BLUE, M.SHEET); K.limb([u + e * .15, d, h + .75], [u + e * .19, d, h + .75], .062, .055, RED, M.SHEET); }
  for (const e of [-.24, .24]) K.limb([e, -.02, h], [e, -.02, .72], .022, .022, DK, M.SHEET); K.box(-.24, .24, -.035, -.005, .06, .1, DK, M.SHEET);
  // deska skloněná ke čtenáři
  const q = (x, t, o = 0) => K.w(x, .2 - t * .36 + o * .5, .7 + t * .3 + o * .85), n = K.n(0, .64, .77), pl = (x0, x1, a, b, o, c) => K.quad(q(x0, a, o), q(x1, a, o), q(x1, b, o), q(x0, b, o), n, c, 0); K.quad(q(-.38, 0), q(.38, 0), q(.38, 1), q(-.38, 1), K.n(0, -.64, -.77), DK, M.SHEET); pl(-.38, .38, 0, 1, .02, DK); pl(-.365, .365, .02, .98, .024, hex(0xbdb59f));
  pl(-.33, -.23, .82, .93, .028, hex(0x6a201c)); pl(-.21, .02, .85, .91, .028, hex(0x6a201c)); for (let i = 0; i < 7; i++) pl(-.33, .02 - (i == 6 ? .2 : 0), .74 - i * .04, .755 - i * .04, .028, hex(0x6d665a)); for (const [x, a, b, c] of [[-.27, .1, .4, STEEL], [-.13, .1, .42, DK], [.13, .15, .65, BLUE], [.27, .2, .7, BLUE], [.18, .75, .92, DK]]) pl(x - .025, x + .025, a, b, .028, c);
}

export default [[D, house], [P, sculpture], [Y, hydrant]];
