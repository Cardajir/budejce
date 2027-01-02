// Rožnov: zahradní zeď v ulici J. Hůlky a zdi s branami selských dvorů na náměstí Bratří Čapků.
// Poloha a výška zdí je z výškopisu a leteckého snímku ČÚZK; omítka, krytina, tvar bran a vrat jsou odhad.
import {M, hex, mix, arch, slope, site} from '../kit.js';

const PL = hex(0xb3aa97), PL2 = hex(0xbdb8ab), BR = hex(0x84706a), TI = hex(0x93513b), SO = hex(0x77726a), WO = hex(0x5b4433), IR = hex(0x2f3133);
const rnd = i => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
// sedlová krytina koruny zdi
function cope(K, a, b, d0, d1, h, H = .2) {
  const m = (d0 + d1) / 2, o = .09; slope(K, [[a, d1 + o, h - .03], [b, d1 + o, h - .03], [b, m, h + H], [a, m, h + H]], TI, M.TILE); slope(K, [[a, d0 - o, h - .03], [b, d0 - o, h - .03], [b, m, h + H], [a, m, h + H]], TI, M.TILE);
  for (const [u, n] of [[a, -1], [b, 1]]) K.tri(K.w(u, d0 - o, h - .03), K.w(u, d1 + o, h - .03), K.w(u, m, h + H), K.n(n, 0, 0), TI, M.TILE); for (const [d, n] of [[d1 + o, 1], [d0 - o, -1]]) K.quad(K.w(a, d, h - .09), K.w(b, d, h - .09), K.w(b, d, h - .03), K.w(a, d, h - .03), K.n(0, n, 0), mix(TI, [0, 0, 0], .25), M.TILE);
}
// dvoukřídlá prkenná vrata v otvoru s obloukem nebo rovným vrškem
function leaves(K, m, w, h, r, d) {
  K.prism(arch(m, 0, w, h - r, r, 12), [], d - .07, d, WO, M.WOOD, null, true); const n = Math.round(w / .17), top = u => h - r + Math.sqrt(Math.max(0, 1 - ((u - m) / (w / 2)) ** 2)) * r; for (let i = 1; i < n; i++) { const u = m - w / 2 + w * i / n; K.box(u - .01, u + .01, d, d + .008, .05, top(u) - .03, mix(WO, [0, 0, 0], .5), M.WOOD, false); }
  for (const y of [.35, h - r - .25]) K.box(m - w / 2 + .04, m + w / 2 - .04, d, d + .04, y, y + .13, mix(WO, [0, 0, 0], .2), M.WOOD); if (w > 2) { K.box(m - .05, m + .05, d, d + .05, .03, h - .05, mix(WO, [0, 0, 0], .25), M.WOOD); } K.box(m + w * .03 + .06, m + w * .03 + .11, d, d + .1, 1, 1.16, IR, M.SHEET);
}
const mk = (ax, ay, bx, by, solid = 1) => { const L = Math.hypot(bx - ax, by - ay); return {L, A: [ax, ay], u: [(bx - ax) / L, (by - ay) / L], box: [0, L, -.35, .35], at: [0, L], solid: solid ? [[0, L, -.3, .3]] : []}; };

// ---------- zahradní zeď: úseky od jihu k severu, ulice je vpravo
const ZP = [[-570.9, -3039], [-573.2, -3031], [-576.2, -3020], [-577.8, -3011], [-580.5, -2997], [-583.3, -2988.5], [-586, -2980], [-587.9, -2972.6]];
const wall = (S, s, last) => (K, z) => {
  const {L} = S, H = 2.02, n = Math.max(1, Math.round(L / 3.4)); site(K, S, z)(0, 0, L, 0); K.box(0, L, -.42, 0, -1, H, PL, 0, false); K.box(0, L, -.45, .035, -1, .38, SO, M.STONE); cope(K, -.03, L + .03, -.42, 0, H);
  for (let i = 0; i < n + (last ? 1 : 0); i++) { const u = i * L / n; K.box(u - .24, u + .24, -.48, .07, -1, H + .12, PL2); cope(K, u - .32, u + .32, -.5, .09, H + .15, .22); }
  // opadaná omítka a cihly pod ní
  for (let i = 0; i < n; i++) { const r = rnd(s * 17 + i), c = (i + .3 + r * .4) * L / n, w = .35 + r * .6, y = .42 + rnd(s + i * 5) * .15, h = .35 + rnd(s * 3 + i) * .75; if (r < .55) continue; K.prism(Array.from({length: 11}, (_, j) => { const a = j / 11 * Math.PI * 2, v = .55 + .45 * rnd(s * 31 + i * 7 + j); return [c + Math.cos(a) * w * v, y + h * (.5 + Math.sin(a) * v * .5)]; }), [], -.01, .008, BR, M.BRICK); }
};
const Z = ZP.slice(1).map((b, i) => { const S = mk(...ZP[i], ...b); return [S, wall(S, i + 1, i == ZP.length - 2)]; });

// ---------- brána dvora mezi štíty na severní straně náměstí: zeď přes tři metry s klenutým vjezdem
const G1 = mk(-622.55, -2853.35, -617, -2854.95);
function gate(K, z) {
  const {L} = G1, m = L - 2.15, H = 3.2; site(K, G1, z)(0, 0, L, 0); const top = [[L, H], [m + 1.95, H], [m + 1.45, H + .42], [m, H + .62], [m - 1.45, H + .42], [m - 1.95, H], [0, H - .55]];
  K.prism([[0, -1], [L, -1], ...top], [arch(m, 0, 3, 2, .75, 14)], -.5, 0, PL2, 0, PL, true); K.prism(arch(m, 0, 3.32, 2, .91, 14), [arch(m, 0, 3, 2, .75, 14)], 0, .05, PL); leaves(K, m, 3, 2.75, .75, -.24);
  for (const u of [m - 1.95, L - .22]) K.box(u - .18, u + .18, 0, .07, -1, H - .2, PL); K.box(0, m - 1.68, 0, .035, -1, .4, SO, M.STONE);
  for (let i = 1; i < top.length; i++) { const [b, y1] = top[i - 1], [a, y0] = top[i], q = (u, d, h) => [u, d, h]; slope(K, [q(a, .1, y0 - .01), q(b, .1, y1 - .01), q(b, -.25, y1 + .2), q(a, -.25, y0 + .2)], TI, M.TILE); slope(K, [q(a, -.6, y0 - .01), q(b, -.6, y1 - .01), q(b, -.25, y1 + .2), q(a, -.25, y0 + .2)], TI, M.TILE); K.quad(K.w(a, .1, y0 - .09), K.w(b, .1, y1 - .09), K.w(b, .1, y1 - .01), K.w(a, .1, y0 - .01), K.n(0, 1, 0), mix(TI, [0, 0, 0], .25), M.TILE); }
}
// ---------- zeď s vraty dvora v ústí ulice J. Hůlky
const G2 = mk(-592.5, -2921.1, -590.3, -2934.5);
function yard(K, z) {
  const {L} = G2, H = 2.5, a = 2.1, b = 5.5; site(K, G2, z)(0, 0, L, 0); for (const [p, q] of [[0, a], [b, L]]) { K.box(p, q, -.4, 0, -1, H, PL2, 0, false); K.box(p, q, -.43, .035, -1, .4, SO, M.STONE); cope(K, p, q, -.4, 0, H); }
  for (const u of [a, b]) { K.box(u - .28, u + .28, -.5, .1, -1, H + .3, PL); K.box(u - .36, u + .36, -.58, .18, H + .3, H + .4, SO, M.STONE); K.prism([[u - .3, H + .4], [u + .3, H + .4], [u, H + .68]], [], -.48, .08, TI, M.TILE, null, true); }
  leaves(K, (a + b) / 2, b - a - .56, 2.25, .01, -.18);
}
export default [...Z, [G1, gate], [G2, yard]];
