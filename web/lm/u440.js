// Máj, ulice Antonína Barcala: vybavení jižní zdi a střechy přízemního pavilonu (klimatizace, mřížky, skříně, ochoz soklu, střešní jednotky). Dům je z mapy, vybavení je odhad.
import {M, hex, site} from '../kit.js';
const S = {A: [-2906.2, 939.8], u: [.9806, .1961], box: [0, 31.6, -.4, .5], at: [2, 16, 30], solid: []};
function pavilon(K, z) {
  site(K, S, z)(0, 0, 31.6, 0); const w = 31.6 / 9, g = hex(0x9da1a1), k = hex(0x2a2c2d), s = hex(0x6f6b64), b = hex(0xa39d8c), p = hex(0x74787a);
  K.box(.02, 31.58, 0, .035, -.9, .42, s, M.STONE); K.box(.02, 31.58, 0, .05, .42, .46, p, M.SHEET); K.box(0, 31.6, .01, .1, 3.98, 4.16, p, M.SHEET);
  for (const q of [2, 3, 7]) { const u = q * w; K.box(u - .42, u + .42, .1, .44, 2.95, 3.55, g, M.SHEET); K.box(u - .34, u + .14, .44, .45, 3, 3.5, k); for (let i = 0; i < 5; i++) K.box(u - .34, u + .14, .45, .458, 3.05 + i * .1, 3.065 + i * .1, g); for (const x of [-.34, .3]) K.box(u + x, u + x + .04, 0, .42, 2.9, 2.95, p, M.SHEET); K.box(u + .46, u + .52, 0, .06, .46, 3.3, g, M.SHEET); }
  for (const q of [1, 4, 6, 8]) { const u = q * w; K.box(u - .15, u + .15, 0, .03, 3.25, 3.5, p, M.SHEET); for (let i = 0; i < 4; i++) K.box(u - .12, u + .12, .03, .04, 3.28 + i * .055, 3.3 + i * .055, k); }
  for (const q of [5, 8]) { const u = q * w; K.box(u - .3, u + .3, 0, .22, .5, 1.45, b, M.SHEET); K.box(u - .006, u + .006, .22, .225, .53, 1.42, k); K.box(u + .05, u + .09, .22, .235, .95, 1.08, k); }
  // střecha: jednotky vzduchotechniky a odvětrání, vidět jsou jen vršky
  for (const [u, d, a, h] of [[5, -6, 1.1, 1.3], [12.5, -8, .8, 1], [21, -6.5, 1.5, 1.5]]) { K.box(u - a, u + a, d - .8, d + .8, 4.3, 4.45 + h, g, M.SHEET); K.box(u - a + .15, u + a - .15, d + .8, d + .815, 4.75, 4.3 + h, k); }
  for (const u of [8.5, 16, 17.2, 27]) K.lathe(u, -5, 4.2, [[.11, 0], [.11, .7], [.2, .72], [.2, .86], [0, .95]], 8, p, M.SHEET);
}
export default [[S, pavilon]];
