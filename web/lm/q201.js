// Zátiší: vrata a branka ve zdi před domy, bez nich by se do nich nedalo vejít; místo, druh i barva jsou odhad.
// U ulice Hroznové se vynechává přízemní část domu, kterou mapa vede podruhé uvnitř většího domu (prkna prorážela omítku).
import {M, hex, mix, site} from '../kit.js';

const S = {A: [-193.3, 249.2], u: [.0419, -.9991], box: [68.7, 70.7, -33.5, -31.5], at: [5, 8], solid: [], gone: [[-157.95, 180.96]]};
function gates(K, z) {
  const F = site(K, S, z), pl = hex(0xb8b09f), cap = hex(0x8f8a80), wd = hex(0x5a4030), dk = mix(wd, [0, 0, 0], .35), ir = hex(0x232426);
  for (const [m, w, H] of [[8.3, 2.7, 2.05], [4.5, 1.05, 2]]) {
    const a = w / 2;
    for (const side of [0, 1]) {   // z ulice i ze dvora
      side ? F(m + a + .5, 0, m - a - .5, 0) : F(m - a - .5, 0, m + a + .5, 0); const o = a + .5, n = Math.round(w / .16);
      for (const e of [-1, 1]) { const u = o + e * (a + .2); K.box(u - .2, u + .2, 0, .21, -.5, H + .12, pl); K.box(u - .26, u + .26, 0, .27, H + .12, H + .2, cap, M.STONE); }
      K.box(o - a, o + a, 0, .15, -.5, H - .08, dk, M.WOOD); for (let i = 0; i < n; i++) K.box(o - a + (i + .06) * w / n, o - a + (i + .94) * w / n, .15, .17, .06, H - .04, wd, M.WOOD);
      if (w > 2) K.box(o - .012, o + .012, .165, .175, .06, H - .04, ir, M.SHEET);
      for (const h of [.35, H - .4]) for (const e of w > 2 ? [-1, 1] : [-1]) K.box(e < 0 ? o - a : o + a - Math.min(.75, a), e < 0 ? o - a + Math.min(.75, a) : o + a, .17, .182, h, h + .05, ir, M.SHEET);
      K.box(o + .1, o + .14, .17, .21, .98, 1.14, ir, M.SHEET);
    }
  }
}
export default [[S, gates]];
