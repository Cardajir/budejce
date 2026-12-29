// čerpací stanice OMV v Litvínovické: obchod s prosklenou stěnou ke stojanům a mycí linkou na severozápadním konci
import {M, hex, face, site, text} from '../kit.js';

// u běží po průčelí od jihovýchodu k severozápadu, d > 0 je ke stojanům; vzhled průčelí je odhad
const OM = {A: [-1184, -1232.4], u: [-.769, .639], box: [3, 16, -14, -3], at: [1, 9, 18], solid: []};
function omv(K, z) {
  const F = site(K, OM, z), W = 13.5, E = 19.1, S = -3, B = -15.5, G = 2.9, H = 3.95, wt = hex(0xb9bbbb), gr = hex(0x8d9092), bl = hex(0x14275c), gn = hex(0x5f9a34), dk = hex(0x33373b), rf = hex(0x86888a), O = {c: wt, k: 0, rev: gr, dp: -.14};
  // pás atiky v barvách sítě
  const band = L => { K.box(-.06, L + .06, -.3, .1, G, H + .15, bl, M.SHEET); K.box(-.07, L + .07, 0, .12, G - .1, G, gn, M.SHEET); };
  // průčelí: výlohy na soklu, posuvné dveře uprostřed
  F(0, 0, W, 0); K.box(0, W, -.3, 0, -1, .35, gr); K.box(0, W, -.4, -.12, .35, G, dk); { const n = 7, w = (W - .8) / n; for (let i = 0; i < n; i++) { const u = .4 + (i + .5) * w, door = i == 3; K.glass(u, door ? .03 : .35, w - .08, G - (door ? .13 : .45), -.05, door ? 2 : 1, i * .31 % 1, 1); K.box(u - w / 2 - .06, u - w / 2 + .06, -.1, .06, 0, G, gr, M.SHEET, false); } K.box(W - .46, W, -.3, .06, 0, G, wt); K.box(0, .4, -.3, .06, 0, G, wt); } band(W); text(K, W / 2, 3.18, .62, 'OMV', .11, wt, 0);
  band(F(W, 0, W, S)); K.box(0, 3, -.3, 0, -1, G, wt);
  // mycí linka: průjezd vraty z obou stran
  for (const [a, b, d] of [[W, E, S], [E, W, B]]) { const L = F(a, d, b, d); K.box(0, .55, -.35, 0, -1, G, wt); K.box(L - .55, L, -.35, 0, -1, G, wt); band(L); K.quad(K.w(.55, -.5, -.05), K.w(L - .55, -.5, -.05), K.w(L - .55, -.5, G), K.w(.55, -.5, G), K.n(0, 1, 0), dk, M.IN); for (const u of [.75, L - .75]) K.box(u - .2, u + .2, -.42, -.1, 0, 2.5, bl, 0); }
  { const L = F(E, S, E, B); K.box(0, L, -.3, 0, -1, G, wt); band(L); }
  // zadní a jihovýchodní strana: malá okna zázemí a dveře
  { const L = F(W, B, 0, B); face(K, L, G, [{u: 2, y: 1.2, w: 1.1, h: .8, m: 1}, {u: 5.2, y: 0, w: 1, h: 2.1, t: 2}, {u: 9, y: 1.2, w: 1.1, h: .8, m: 1}], O); band(L); }
  { const L = F(0, B, 0, 0); face(K, L, G, [{u: 3, y: 1.2, w: 1.1, h: .8, m: 1}, {u: L - 2.6, y: .4, w: 3, h: 2.2, t: 1}], O); band(L); }
  // střecha s vzduchotechnikou podle leteckého snímku
  F(0, 0, W, 0); const deck = (a, b, c, d) => K.quad(K.w(a, c, H), K.w(a, d, H), K.w(b, d, H), K.w(b, c, H), K.n(0, 0, 1), rf, 0); deck(0, W, B, 0); deck(W, E, B, S); for (const [u, d] of [[4, -5], [6.5, -9], [8.5, -5.5], [3.2, -8.5], [10.5, -10]]) { K.box(u - .5, u + .5, d - .45, d + .45, H, H + .75, gr, M.SHEET); }
}
export default [[OM, omv]];
