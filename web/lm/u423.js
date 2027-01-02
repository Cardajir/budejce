// Drobnosti, o kterých mluví Objevy: bludný kámen u kašny, vídeňský loket v podloubí radnice a kamenná žába na klášterním kostele.
// Místo míry na zdi, místo a tvar žáby i obrys kamene jsou odhad; tři hlavy jsou v solnice.js.
import {M, hex, rect} from '../kit.js';

// trojúhelník pod zemí: z drobností by z dálky nezbylo nic a stavba po částech potřebuje aspoň jednu plochu
const seat = (K, u, d) => K.tri(K.w(u - .5, d, -2), K.w(u + .5, d, -2), K.w(u, d + .6, -2), K.n(0, 0, 1), [.1, .1, .1], 0);

// ---------- bludný kámen: 4 m od okraje nádrže na spojnici s hotelem Zvon; bod S leží v d = 5
const BK = {A: [30.03, -21.8], u: [.9245, -.3812], box: [0, .01, 0, .01], at: [0], solid: []};
function wander(K, z) {
  const [x, y] = BK.A, [a, b] = BK.u; K.frame(x, y, x + a, y + b, z); seat(K, 0, 5);
  const c = hex(0x8a8071), dk = hex(0x4a443c), cr = hex(0x3d372f), N = 24, R = a => .235 + .022 * Math.cos(a * 2 + .5) + .011 * Math.cos(a * 3 + 1.9) + .006 * Math.cos(a * 5), H = t => .064 + .052 * (1 - t ** 2.6), T = [0, .35, .6, .8, .93, 1];
  const at = (t, i) => { const q = i / N * 6.28319, r = R(q) * t; return K.w(Math.cos(q) * r, 5 + Math.sin(q) * r, H(t)); }, nn = (t, i) => { const q = i / N * 6.28319, s = .052 * 2.6 * t ** 1.6 / .235, l = Math.hypot(s, 1); return K.n(Math.cos(q) * s / l, Math.sin(q) * s / l, 1 / l); };
  // spára kolem kamene a jeho oblý hřbet
  for (let i = 0; i < N; i++) { const g = (i, e) => { const q = i / N * 6.28319, r = R(q) + e; return K.w(Math.cos(q) * r, 5 + Math.sin(q) * r, .068); }; K.quad(g(i, -.01), g(i + 1, -.01), g(i + 1, .009), g(i, .009), K.n(0, 0, 1), dk, M.STONE);
    for (let j = 1; j < T.length; j++) { const p = T[j - 1], t = T[j]; if (!p) K.tri(at(0, i), at(t, i), at(t, i + 1), [nn(0, i), nn(t, i), nn(t, i + 1)], c, M.STONE); else K.quad(at(p, i), at(t, i), at(t, i + 1), at(p, i + 1), [nn(p, i), nn(t, i), nn(t, i + 1), nn(p, i + 1)], c, M.STONE); } }
  // vyrytý křížek: dvě tmavé rýhy po hřbetu
  const hh = (u, d) => H(Math.min(1, Math.hypot(u, d) / .235)) + .004, groove = (l, w, k) => { for (let i = 0; i < 6; i++) { const p = -l + i * l / 3, q = p + l / 3, W = (s, e) => { const [u, d] = k ? [s, e] : [e, s]; return K.w(u, 5 + d, hh(u, d)); }, e = i ? w : w * .5, f = i < 5 ? w : w * .5; K.quad(W(p, -e), W(q, -f), W(q, f), W(p, e), K.n(0, 0, 1), cr, M.STONE); } };
  groove(.14, .009, 1); groove(.13, .009, 0);
}

// ---------- vídeňský loket: kovová míra 77,8 cm mezi dvěma zarážkami, zapuštěná do kamene v zadní stěně podloubí u severního oblouku
const VL = {A: [-59.6, -70.2], u: [.1682, .9858], box: [0, .01, 0, .01], at: [26], solid: []};
function ell(K, z) {
  const [x, y] = VL.A, [a, b] = VL.u; K.frame(x, y, x + a, y + b, z); const m = 26.9, d = -3.9, h = 1.28, L = .778 / 2, st = hex(0xa99a82), ir = hex(0x34322f), ru = hex(0x918d84); seat(K, m, d);
  K.prism(rect(m, h - .1, 1.02, .2), [rect(m, h - .032, .86, .064)], d, d + .035, st, M.STONE); K.prism(rect(m, h - .032, .86, .064), [], d, d + .008, hex(0x4b453d), M.STONE);
  K.box(m - L, m + L, d + .008, d + .026, h - .015, h + .015, ru, M.SHEET); for (const e of [-1, 1]) K.box(m + e * (L + .011) - .011, m + e * (L + .011) + .011, d + .008, d + .05, h - .032, h + .032, ir, M.SHEET);
}

// ---------- žába: kamenný chrlič na severním rameni klášterního kostela, leze po zdi vzhůru
const ZA = {A: [-199.1, 113], u: [.9795, -.2015], box: [0, .01, 0, .01], at: [10, 35, 56], solid: []};
function frog(K, z) {
  const [x, y] = ZA.A, [a, b] = ZA.u, W = (u, d) => [x + a * u + b * d, y + b * u - a * d]; K.frame(...W(40, -17.4), ...W(30, -17.4), z);
  const c = hex(0x8b8272), dk = hex(0x3a352d), s = 1.15, U = 8.1, h = 6.6, L = (p, q, r0, r1 = r0) => { const f = ([u, d, v]) => [U + u * s, d * s, h + v * s]; K.limb(f(p), f(q), r0 * s, r1 * s, c, M.WET, 8); }, B = (u, d, v, r, k = c) => K.ball(U + u * s, d * s, h + v * s, r * s, k, M.WET, 1, 8); seat(K, U, 1);
  L([0, .1, 0], [0, .15, .2], .16, .175); L([0, .15, .2], [0, .24, .4], .165, .13); L([-.05, .3, .46], [.05, .3, .46], .115);
  for (const e of [-1, 1]) {
    B(e * .105, .33, .575, .05); B(e * .125, .362, .583, .02, dk);
    L([e * .11, .1, -.03], [e * .31, .13, .09], .085, .065); L([e * .31, .13, .09], [e * .2, .06, -.15], .055, .035); L([e * .13, .15, .28], [e * .27, .12, .2], .055, .045); L([e * .27, .12, .2], [e * .26, .04, .38], .042, .03);
    for (const t of [-1, 0, 1]) { L([e * .2, .04, -.15], [e * (.25 + t * .05), .025, -.27 + Math.abs(t) * .02], .022, .016); L([e * .26, .035, .38], [e * (.27 + t * .06), .025, .48 - Math.abs(t) * .02], .02, .014); }
  }
  // široká tlama
  K.limb([U - .1 * s, .407 * s, h + .45 * s], [U + .1 * s, .407 * s, h + .45 * s], .013 * s, .013 * s, dk, M.STONE, 5);
}
export default [[BK, wander], [VL, ell], [ZA, frog]];
