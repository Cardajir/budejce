// Senovážné náměstí: záhony pod parkovištěm, zastávkový přístřešek u pošty a dvě dřevěné sochy. Místo a velikost podle mapy, snímku a výškopisu, podoba je odhad
import {M, hex, arch, site} from '../kit.js';

const U = [.907, .421], st = hex(0xa39d92), so = hex(0x4a3b2c), gr = hex(0x55605a), dk = hex(0x33373a), wd = hex(0x7d7060), out = [];
// záhony s obrubníkem: střed, délka a šířka
for (const [x, y, l, w] of [[255.4, -271, 11, 3], [264, -266.9, 7, 2.8], [270.2, -264.4, 6.6, 2.8], [277.1, -261.2, 6.4, 2.8], [285, -257.2, 5.2, 2.7]]) {
  const S = {A: [x - U[0] * l / 2, y - U[1] * l / 2], u: U, box: [0, 0, 0, 0], at: [.5, l / 2, l - .5], solid: [[0, l, -w / 2, w / 2]]};
  out.push([S, (K, z) => {
    site(K, S, z)(0, 0, l, 0); const h = w / 2, k = .14;
    K.box(0, l, h - k, h, -.5, .34, st, M.STONE, false); K.box(0, l, -h, k - h, -.5, .34, st, M.STONE, false); for (const u of [0, l - k]) K.box(u, u + k, k - h, h - k, -.5, .34, st, M.STONE, false);
    K.quad(K.w(k, k - h, .26), K.w(l - k, k - h, .26), K.w(l - k, h - k, .26), K.w(k, h - k, .26), K.n(0, 0, 1), so, M.STONE);
  }]);
}
// přístřešek 8,3 × 1,9 m, otevřený k ulici
const P = {A: [255.5, -277], u: [.906, .423], box: [-1, 9.3, -1, 3], at: [1, 4, 7.5], solid: [[.1, 8.2, -.05, .1]]};
out.push([P, (K, z) => {
  const F = site(K, P, z), L = 8.28; F(0, 0, L, 0);
  for (let i = 0; i < 5; i++) { const u = .15 + i * (L - .3) / 4; K.box(u - .04, u + .04, .02, .1, -.4, 2.35, gr, M.SHEET); K.box(u - .03, u + .03, .1, 1.75, 2.27, 2.35, gr, M.SHEET); if (i % 2 == 0) K.box(u - .04, u + .04, 1.6, 1.68, -.4, 2.35, gr, M.SHEET); }
  K.box(-.1, L + .1, -.15, 1.95, 2.35, 2.47, dk, M.SHEET);
  for (let i = 0; i < 4; i++) { const u = .15 + i * (L - .3) / 4; for (const h of [.25, 2.12]) K.box(u + .04, u + (L - .3) / 4 - .04, .04, .08, h, h + .05, gr, M.SHEET); if (i < 3) { K.box(u + .2, u + 1.8, .3, .7, .43, .48, wd, M.WOOD); for (const e of [.4, 1.55]) K.box(u + e, u + e + .05, .32, .68, -.3, .43, gr, M.SHEET); } }
  // tabule s řádem na zadní stěně
  K.box(6.7, 7.5, .1, .14, 1, 1.9, hex(0xb9bab6), 0);
}]);
// sochy ze dřeva: na mapě je jen materiál, tvar je naznačený
for (const [x, y, a, t] of [[279.4, -220.1, -.19, 0], [280.3, -187.3, .86, 1]]) {
  const S = {A: [x, y], u: [Math.cos(a), Math.sin(a)], box: [0, 0, 0, 0], at: [0], solid: []};
  out.push([S, (K, z) => {
    site(K, S, z)(0, 0, 1, 0); K.lathe(0, 0, -.3, [[.55, 0], [.55, .36], [0, .37]], 10, st, M.STONE);
    K.lathe(0, 0, .06, [[.3, 0], [.27, .5], [.33, .95], [.24, 1.35], [.28, 1.6], [.13, 1.78], [.2, 2], [.16, 2.2], [0, 2.3]], 9, wd, M.WOOD, t * .4);
    for (const e of [-1, 1]) K.limb([e * .26, 0, 1.55], [e * (t ? .1 : .3), .26, t ? 1.95 : 1.05], .09, .06, wd, M.WOOD, 6);
  }]);
}
// kostel Svaté rodiny: mezi opěráky z mapy vysoká okna s půlkruhovým obloukem (odhad, zeď by jinak byla slepá)
const C = {A: [242.2, -155.9], u: [.171, .985], box: [0, 0, 0, 0], at: [1, 6, 11], solid: []}, tr = hex(0xc2bba8);
out.push([C, (K, z) => {
  site(K, C, z)(0, 0, 1, 0);
  for (const [i, u] of [1.07, 4.46, 7.85, 11.24].entries()) { K.prism(arch(u, 5.2, 1.3, 3.9, .65, 10), [arch(u, 5.35, 1, 3.75, .5, 10)], -.1, .14, tr); K.box(u - .8, u + .8, -.1, .2, 5.05, 5.2, tr); K.prism(arch(u, 5.35, 1, 3.75, .5, 10), [], 0, .05, hex(0x262c31)); K.box(u - .025, u + .025, .05, .08, 5.35, 9.55, dk, 0, false); for (let j = 1; j < 6; j++) K.box(u - .5, u + .5, .05, .08, 5.33 + j * .66, 5.37 + j * .66, dk, 0, false); }
}]);
export default out;
