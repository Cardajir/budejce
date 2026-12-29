// Nádraží: konce potrubního mostu vedle lávky přes kolejiště (lavka.js). Že trubky na koncích klesají do země, je odhad.
// box: domek z mapy je ve skutečnosti kus příhrady lávky změřený z letadla
import {M, hex, site} from '../kit.js';
const S = {A: [1285.7, -344.9], u: [-.9548, -.2972], box: [19, 30, -1, 7], at: [3, 98], solid: []};
function trubky(K, z) {
  const F = site(K, S, z), c = hex(0xa8aeae), s = hex(0x6a7670), H = 6.95; F(0, 0, 1, 0);
  for (const [u, e] of [[0, -1], [101.5, 1]]) {
    for (const d of [4.73, 5.77]) { const v = u + e * 1.1; K.limb([u - e * .3, d, H], [u + e * .75, d, H], .44, .44, c, M.SHEET, 8); K.limb([u + e * .75, d, H], [v, d, H - .35], .44, .44, c, M.SHEET, 8); K.limb([v, d, H - .35], [v, d, -1.5], .44, .44, c, M.SHEET, 8); K.lathe(v, d, .1, [[.62, 0], [.62, .1], [.44, .1]], 8, s, M.SHEET); }
    K.box(u + e * 1.1 - .9, u + e * 1.1 + .9, 3.9, 6.6, -1.5, .12, hex(0x8c8b85));
  }
}
export default [[S, trubky]];
