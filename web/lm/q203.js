// Mariánské náměstí a sady: pomníček se dvěma putti, sloup tramvajového vedení a hmyzí hotel v parku.
// Místo je z mapy, výška pomníčku z výškopisu; tvar všech tří je odhad bez fotografie.
import {M, hex, arch} from '../kit.js';

const ST = hex(0xa49b8a), S2 = hex(0x8c8475), DK = hex(0x5d574d);
// ---------- kamenná stéla v ohrádce, čelem k východu
const PU = {A: [54.0, 409.1], u: [.13, .9915], box: [0, .01, 0, .01], at: [0, 2, 4], solid: [[.6, 3.2, -.95, .1]]};
// dítě stojící na podstavci, volná ruka míří ke stéle; s = strana
function putto(K, u, d, h, s) {
  const L = (a, b, r0, r1) => K.limb([u + a[0] * s, d + a[1], h + a[2]], [u + b[0] * s, d + b[1], h + b[2]], r0, r1, ST, M.STONE, 6);
  K.lathe(u, d, h, [[.2, 0], [.2, .07], [.15, .1], [0, .1]], 8, S2, M.STONE);
  L([-.07, 0, .14], [-.08, .02, .34], .055, .07); L([-.08, .02, .34], [-.05, 0, .52], .075, .1); L([.09, .06, .14], [.08, .09, .33], .055, .07); L([.08, .09, .33], [.05, .02, .52], .075, .1);
  L([0, 0, .55], [.01, .01, .8], .14, .13); L([.01, .03, .62], [.01, .03, .68], .13, .13); L([.01, 0, .92], [.02, .01, .98], .06, .06);
  K.ball(u + .03 * s, d + .02, h + 1.09, .115, ST, M.STONE, 1.08, 8); for (const [a, b, c] of [[-.07, -.05, 1.13], [.1, -.05, 1.13], [.03, -.06, 1.18]]) K.ball(u + a * s, d + b, h + c, .06, ST, M.STONE, 1, 6);
  L([-.13, 0, .84], [-.25, .05, .68], .05, .045); L([-.25, .05, .68], [-.12, .14, .6], .045, .035); L([.14, 0, .85], [.29, 0, .95], .05, .045); L([.29, 0, .95], [.4, -.05, 1.12], .045, .035);
}
function stela(K, z) {
  const [x, y] = PU.A, [a, b] = PU.u; K.frame(x, y, x + a, y + b, z - .1); const m = 1.9;
  K.box(m - 1.35, m + 1.35, -1, .15, -.4, .2, S2, M.STONE); K.box(m - 1.2, m + 1.2, -.9, .05, .2, .85, ST, M.STONE); K.box(m - 1.26, m + 1.26, -.94, .11, .85, .96, S2, M.STONE);
  K.box(m - .52, m + .52, -.72, -.12, .96, 1.2, S2, M.STONE); K.box(m - .42, m + .42, -.65, -.2, 1.2, 2.75, ST, M.STONE); K.prism(arch(m, 1.4, .56, .85, .28, 8), [arch(m, 1.45, .46, .8, .23, 8)], -.2, -.14, S2, M.STONE); K.prism(arch(m, 1.45, .46, .8, .23, 8), [], -.2, -.185, DK, M.STONE);
  K.box(m - .47, m + .47, -.7, -.15, 2.75, 2.83, S2, M.STONE); K.box(m - .55, m + .55, -.78, -.07, 2.83, 2.95, ST, M.STONE);
  K.lathe(m, -.42, 2.95, [[.24, 0], [.24, .07], [.1, .15], [.12, .2], [.27, .4], [.29, .5], [.2, .56], [.22, .6], [.08, .68], [0, .7]], 10, ST, M.STONE);
  putto(K, m - .86, -.42, .96, 1); putto(K, m + .86, -.42, .96, -1);
}

// ---------- sloup tramvajového vedení: ocelová trubka ve třech stupních s litinovou patkou
const TR = {A: [-56, 403], u: [1, 0], box: [0, .01, 0, .01], at: [0], solid: [[-.2, .2, -.2, .2]]}, IR = hex(0x3f4a44), I2 = hex(0x35403b);
function pole(K, z) {
  const [x, y] = TR.A; K.frame(x, y, x + 1, y, z - .1);
  K.lathe(0, 0, -.3, [[.25, 0], [.25, .5], [.21, .56], [.19, 1.45], [.23, 1.5], [.23, 1.58], [.15, 1.68]], 12, I2, M.SHEET);
  K.lathe(0, 0, 1.38, [[.105, 0], [.1, 2.7], [.125, 2.72], [.125, 2.82], [.085, 2.86], [.078, 4.9], [.1, 4.92], [.1, 5], [.062, 5.04], [.055, 6.6], [.1, 6.63], [.1, 6.7], [.045, 6.76], [.08, 6.88], [.045, 7], [0, 7.16]], 10, IR, M.SHEET);
}

// ---------- hmyzí hotel: dřevěná polička se stříškou, výplň z polínek a rákosu
const HM = {A: [151, 296], u: [-.86, .5], box: [0, .01, 0, .01], at: [0], solid: [[-.6, .6, -.2, .2]]}, WO = hex(0x6d523a), W2 = hex(0x8c6d4b), HO = hex(0x3a2c20), RE = hex(0xa58d5e);
function hotel(K, z) {
  const [x, y] = HM.A, [a, b] = HM.u; K.frame(x, y, x + a, y + b, z - .1);
  for (const e of [-.55, .55]) K.box(e - .04, e + .04, -.16, .16, -.3, 1.55, WO, M.WOOD); for (const h of [.4, .78, 1.16, 1.5]) K.box(-.51, .51, -.15, .15, h, h + .035, WO, M.WOOD); K.box(-.51, .51, -.02, .02, .43, 1.5, HO, M.WOOD); K.box(-.02, .02, -.14, .14, .43, 1.5, WO, M.WOOD);
  for (const e of [-1, 1]) K.prism([[0, 1.86], [e * .74, 1.52], [e * .74, 1.57], [0, 1.92]], [], -.24, .24, WO, M.WOOD, null, true); K.prism([[-.52, 1.53], [.52, 1.53], [0, 1.83]], [], -.1, .1, W2, M.WOOD, null, true);
  for (let r = 0; r < 3; r++) for (const s of [-1, 1]) { const n = (r + (s > 0)) % 2 ? 5 : 3, w = .46 / n, h = .435 + r * .38; for (let i = 0; i < n; i++) for (let j = 0; j * w + w / 2 < .33; j++) { const u = s * .27 - .23 + (i + .5) * w, q = h + (j + .5) * w, k = w * .47, p = Array.from({length: 6}, (_, t) => [u + Math.cos(t * 1.0472) * k, q + Math.sin(t * 1.0472) * k]); K.prism(p, [], -.12, .12, n > 3 ? RE : W2, M.WOOD, null, true); if (n < 5) K.prism([[u - .015, q - .015], [u + .015, q - .015], [u, q + .02]], [], .12, .123, HO, M.WOOD); } }
}
export default [[PU, stela], [TR, pole], [HM, hotel]];
