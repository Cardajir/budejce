// Bývalá smaltovna v ulici U Smaltovny: dlouhá správní budova s plochou střechou, za ní jen nízké spojky k halám.
// Místo, půdorys, plochá střecha se světlou atikou a nástavby jsou z leteckého snímku a výškopisu, rozdělení oken a barvy odhad.
import {M, hex, face, site} from '../kit.js';

const S = {A: [947.1, 559], u: [.2843, -.9587], box: [0, 82.3, -19.8, 0], at: [2, 40, 80], solid: []};
const WA = hex(0xcfccc2), SP = hex(0xaeb0aa), SO = hex(0x77756f), CAP = hex(0xdedcd5), RO = hex(0x4c4d4d), ZN = hex(0x7d8285), DK = hex(0x33373a);
function office(K, z) {
  const F = site(K, S, z), W = 82.3, D = 12, E = 16.4, G = .9, n = 14, a0 = 8.2, a1 = 74.6, fh = 3.1, cw = (a1 - a0) / n;
  // podélné stěny: mezi krajními schodišti pásy oken po patrech a svislé pilíře
  for (const back of [0, 1]) {
    if (back) F(W, -D, 0, -D); else F(0, 0, W, 0); K.box(a0, a1, -.4, 0, -1.5, G, SO, M.STONE);
    for (let r = 0; r < 5; r++) { const y = G + r * fh; K.box(a0, a1, -.4, -.06, y + 1.75, y + fh + (r > 3 ? .02 : 0), r < 4 ? SP : WA); if (r) K.box(a0, a1, -.06, .04, y - .1, y, ZN, M.SHEET); for (let i = 0; i < n; i++) { const door = !back && !r && i == 6; for (const e of [-1, 1]) K.glass(a0 + (i + .5) * cw + e * (cw - .5) / 4, door ? .05 : y, (cw - .5) / 2, door ? 2.6 : 1.8, -.3, 3, (i * .37 + r * .23 + back * .5) % 1, 2); } }
    for (let i = 0; i <= n; i++) K.box(a0 + i * cw - .25, a0 + i * cw + .25, -.4, .08, G, E, WA);
    // krajní schodiště vystupují z průčelí a mají okna o půl patra výš
    for (const [u0, u1] of [[0, a0], [a1, W]]) { const d = back ? 0 : .9, q = [.3, .7].flatMap(t => [1.6, 4.7, 7.8, 10.9, 13.3].map(y => ({u: (u1 - u0) * t, y, w: 1.5, h: 1.5, t: 3}))); if (back) F(W - u0, -D, W - u1, -D); else F(u0, d, u1, d); face(K, u1 - u0, E, q, {c: WA, k: 0}); K.box(0, u1 - u0, 0, .05, -1.5, G, SO, M.STONE); if (!back) for (const e of [0, 1]) { F(...(e ? [u1, d, u1, -.4] : [u0, -.4, u0, d])); face(K, d + .4, E, [], {c: WA, k: 0}); } if (back) F(W, -D, 0, -D); else F(0, 0, W, 0); }
  }
  // štíty
  for (const e of [0, 1]) { if (e) F(W, 0, W, -D); else F(0, -D, 0, 0); face(K, D, E, [1.6, 4.7, 7.8, 10.9, 13.3].map(y => ({u: D / 2, y, w: 1.3, h: 1.5, t: 3})), {c: WA, k: 0}); K.box(0, D, 0, .05, -1.5, G, SO, M.STONE); }
  // vchod se stříškou
  F(0, 0, W, 0); { const m = a0 + 6.5 * cw; K.box(m - 3, m + 3, 0, 2.1, 2.95, 3.15, CAP); K.box(m - 2.6, m + 2.6, 0, 1.6, -1, .04, SO, M.STONE); for (const e of [-1, 1]) K.box(m + e * 2.75 - .06, m + e * 2.75 + .06, 1.8, 1.92, -1, 2.95, ZN, M.SHEET); }
  // plochá střecha s atikou, strojovny nad schodišti a odvětrání
  K.box(0, W, -D + .1, -.1, E - .02, E + .02, RO, M.SHEET); for (const [u0, u1, d0, d1] of [[-.1, W + .1, -.35, .12], [-.1, W + .1, -D - .12, -D + .35], [-.1, .35, -D, 0], [W - .35, W + .1, -D, 0], [-.1, a0, .1, 1], [a1, W + .1, .1, 1]]) K.box(u0, u1, d0, d1, E - .15, E + .55, CAP);
  for (const [u0, u1] of [[3.2, 7.6], [70.2, 74.4]]) { K.box(u0, u1, -7.2, -2.6, E, E + 2.6, WA); K.box(u0 - .15, u1 + .15, -7.35, -2.45, E + 2.6, E + 2.8, CAP); }
  for (const u of [16, 25, 34, 43, 52, 61]) { K.box(u - .35, u + .35, -7, -6.3, E, E + .9, DK, M.SHEET); K.box(u + 2, u + 2.25, -4.2, -3.95, E, E + 1.3, ZN, M.SHEET); }
  // nízké spojky k halám přes úzký dvůr
  for (const [u0, u1, h] of [[36, 43, 7.2], [73, W, 4]]) { K.box(u0, u1, -19.7, -D, -1.5, h, WA); K.box(u0 - .1, u1 + .1, -19.7, -D, h, h + .3, RO, M.SHEET); }
}

export default [[S, office]];
