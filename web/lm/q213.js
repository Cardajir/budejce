// Výstaviště: vstupní budovy, nízké prodejní pavilony, kulatý stánek na hlavní třídě a reklamní věž na louce.
// Půdorysy z mapy a letecké mapy, výšky z výškopisu, okna a barvy odhad
import {ShapeUtils, Vector2} from 'three';
import {M, hex, face, slope} from '../kit.js';

const wh = hex(0xb9b7af), gy = hex(0x8f918f), dk = hex(0x4a4d50), rf = hex(0x5d5f60), tin = hex(0xa9adae), so = hex(0x8b8780), bl = hex(0x66757f), rd = hex(0x8a6a5f);
// místo stavby: u na východ, d na jih od středu domu; box zachytí jen dům se středem v tomto bodě
const at = (x, y, o = {}) => ({A: [x, y], u: [1, 0], box: [-1, 1, -1, 1], at: [0], solid: [], ...o});
// strany půdorysu proti směru hodin: f(délka, i) v rámu zdi
const around = (K, p, z, f) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; f(K.frame(...a, ...b, z), i); });
// plochá střecha s atikou
const flat = (K, p, z, h, col, cap) => { K.frame(0, 0, 1, 0, z); for (const t of ShapeUtils.triangulateShape(p.map(q => new Vector2(...q)), [])) K.tri(...t.map(i => K.w(p[i][0], -p[i][1], h)), K.n(0, 0, 1), col, M.ASH); around(K, p, z, l => K.box(-.03, l + .03, -.4, .05, h - .06, h + .16, cap, M.SHEET)); };
// n stejných oken v délce l
const row = (l, p, y, w, h, m = 1, t = 0) => { const n = Math.max(1, Math.floor((l - .5) / p)); return Array.from({length: n}, (_, i) => ({u: l / 2 + (i - (n - 1) / 2) * p, y, w, h, t, m})); };

// ---------- vstup z Husovy třídy: přízemní křídlo, vyšší dům a zakřivený pavilon s pokladnami
const EN = {A: [-990, 500], u: [1, 0], box: [2, 84, 6, 60], at: [40], solid: [], gone: [[-919.7, 479.5]]};
const WI = [[-955.9, 473], [-969.5, 465], [-980.5, 454.9], [-974.6, 449.4], [-970.7, 453.3], [-963.5, 459.2], [-959.6, 461.8], [-952.3, 465.7]], HI = [[-980.5, 454.9], [-994.1, 440.1], [-985.9, 432.6], [-972.3, 447.4]];
const PA = [[-912.1, 496], [-921.9, 492.5], [-930.3, 488.3], [-930.8, 487], [-926.7, 480.3], [-921.5, 483], [-912.8, 486.6], [-903.6, 488.8], [-886.6, 490.8], [-887.9, 498.8], [-901.6, 497.3]], KA = [[-919, 474.4], [-907.7, 466.9], [-913.7, 477.4]];
function entry(K, z) {
  const low = (p, H, front, blind) => { const O = {c: wh, k: M.PLA, rev: gy};
    around(K, p, z, (l, i) => { const fr = front.includes(i), q = blind.includes(i) ? [] : fr ? row(l, 2.3, .55, 2.1, 2.1, 1, 3) : row(l, 3.1, 1.3, 1.4, 1, 1, 0); if (fr && q.length > 2) Object.assign(q[q.length >> 1], {y: .05, w: 1.7, h: 2.6, m: 2});
      face(K, l, H, q, O); if (fr) { K.box(-.05, l + .05, 0, .75, H - .62, H - .02, wh); K.box(-.05, l + .05, .75, .79, H - .62, H - .5, dk, M.SHEET); } K.box(0, l, 0, .04, -1.5, .3, so, M.STONE); });
    flat(K, p, z, H, rf, tin); };
  low(WI, 3.6, [3, 4, 5, 6], [2, 7]); low(PA, 4.1, [4, 5, 6, 7], [2, 9]);
  // vyšší dům: tři řady oken v pásech
  around(K, HI, z, (l, i) => { const side = i % 2, q = []; for (const [y, h] of [[.9, 1.9], [4.4, 1.7], [7.6, 1.7]]) q.push(...(side ? row(l, 5, y, 1.5, h) : row(l, 2.4, y, 2.05, h, 1, y < 1 ? 3 : 0))); if (!side) Object.assign(q[q.length / 3 - 1], {y: .05, h: 2.75, w: 1.5, t: 2, m: 2});
    face(K, l, 10.3, q, {c: wh, k: M.PLA, rev: gy}); if (!side) for (const [a, b] of [[3.75, 4.25], [6.95, 7.45]]) K.box(.3, l - .3, 0, .05, a, b, gy); K.box(0, l, 0, .05, -1.5, .5, so, M.STONE); K.box(0, l, 0, .06, 9.8, 10.3, gy); });
  flat(K, HI, z, 10.3, rf, tin); K.frame(...HI[2], ...HI[3], z); K.box(3, 5.6, -8.2, -5.4, 10.2, 12.1, gy); K.box(12, 12.9, -5, -4.1, 10.2, 11.2, gy);
  // stříška před pokladnami na sloupcích
  flat(K, KA, z, 3.35, rf, tin); K.frame(0, 0, 1, 0, z); K.tri(...KA.map(q => K.w(q[0], -q[1], 3.1)), K.n(0, 0, -1), wh, 0); for (const [x, y] of [[-918, 474.4], [-908.6, 468.3], [-913.7, 476.3], [-913.4, 471.4]]) K.lathe(x, -y, -.5, [[.08, 0], [.08, 3.7]], 8, tin, M.SHEET);
}

// ---------- nízké prodejní pavilony kolem haly B a u skladů: výškopis jim přičetl koruny stromů
const LOW = [
  [-976.04, 658.87, 3.1, wh, [[-969.7, 665.9], [-984.8, 655.2], [-982.3, 651.8], [-967.3, 662.6]]],
  [-969.58, 713.57, 2.9, hex(0xa39a86), [[-970.8, 706], [-962.2, 726.9], [-966.4, 728.8], [-975.4, 706], [-973.9, 698.3], [-969.6, 699.1]]],
  [-967.57, 746.46, 3.1, hex(0xa39a86), [[-973.8, 743.4], [-960.7, 744.2], [-961, 749.2], [-974.1, 748.4]]],
  [-981.49, 758.47, 2.9, hex(0xa39a86), [[-984.5, 770.5], [-983, 746.1], [-978.5, 746.4], [-980, 770.8]]],
  [-991.66, 692.89, 2.95, hex(0xa39a86), [[-1002.6, 690.1], [-980.5, 691.3], [-980.7, 695.7], [-1002.8, 694.4]]],
  [-1012.88, 710.77, 2.85, hex(0xa39a86), [[-1016.5, 727], [-1013.9, 694.4], [-1009.4, 694.8], [-1011.9, 727.4]]],
  [-1005.67, 758.92, 2.9, hex(0xa39a86), [[-991.5, 761.3], [-991.8, 765.7], [-1007.8, 763.9], [-1013.9, 754.6], [-1018.4, 754], [-1017.9, 749.7], [-1011.6, 750.3], [-1005.4, 759.9]]],
  [-956.1, 686.56, 5, wh, [[-951, 684.1], [-953.7, 691.7], [-961.2, 689], [-958.5, 681.4]]],
  [-927.92, 575.19, 5.4, wh, [[-916.5, 589.2], [-944.6, 572.8], [-938.2, 561.9], [-910.1, 578.3]]]];
const shed = (H, c, p) => (K, z) => { const big = H > 4;
  around(K, p, z, (l, i) => { const q = l < 6 ? [{u: l / 2, y: .05, w: 1, h: 2.05, t: 2, m: 0}] : big ? row(l, 3.6, 1.2, 2.4, 1.6, 1, 3) : []; face(K, l, H, q, {c, k: big ? M.PLA : M.WOOD, rev: gy});
    // zavřené prodejní okénko s roletou a pultem
    if (!big && l >= 6) for (const a of row(l, 3.4, .95, 2.3, 1.35)) { K.box(a.u - 1.15, a.u + 1.15, 0, .06, .95, 2.3, gy, M.SHEET); K.box(a.u - 1.25, a.u + 1.25, 0, .3, .85, .93, tin, M.SHEET); }
    K.box(0, l, 0, .04, -1.5, .15, so, M.STONE); }); flat(K, p, z, H, rf, tin); };

// ---------- kulatý stánek pod stromy uprostřed hlavní třídy
function kiosk(K, z) {
  const n = 12, R = 3.25; K.frame(-980.8, 546.6, -979.8, 546.6, z); K.lathe(0, 0, -1, [[R + .25, 0], [R + .25, 1.1], [0, 1.1]], 24, so, M.STONE); K.lathe(0, 0, 3.2, [[R + .75, 0], [R + .75, .32], [.5, .85], [0, 1]], 24, rf, M.SHEET); K.lathe(0, 0, 3.2, [[0, 0], [R + .75, 0]], 24, wh, 0);
  const p = Array.from({length: n}, (_, i) => { const a = i / n * Math.PI * 2; return [-980.8 + Math.cos(a) * R, 546.6 + Math.sin(a) * R]; });
  around(K, p, z, (l, i) => { face(K, l, 3.25, i % 4 ? [{u: l / 2, y: 1, w: l - .35, h: 1.6, t: 3, m: 0}] : [{u: l / 2, y: .12, w: 1, h: 2.1, t: 2, m: 0}], {c: wh, k: M.PLA, rev: gy, dp: -.15}); K.box(-.04, .04, 0, .04, 0, 3.2, dk, M.SHEET); });
}

// ---------- louka u křižovatky: trojboká příhradová věž s prázdnou plochou a tabule při cestě (bez nápisů)
function tower(K, z) {
  const P = [[-837.2, 409.7], [-832.9, 400.4], [-826.6, 408.6]], H = 7.6; let l = K.frame(...P[0], ...P[1], z);
  for (const [i, [x, y]] of P.entries()) { K.frame(x, y, x + 1, y, z); K.box(-.14, .14, -.14, .14, -1, H, tin, M.SHEET); K.box(-.5, .5, -.5, .5, -1, .12, so, M.STONE); }
  for (let i = 0; i < 3; i++) { const s = K.frame(...P[i], ...P[(i + 1) % 3], z), b = (a, c) => K.limb([a[0], 0, a[1]], [c[0], 0, c[1]], .055, .055, tin, M.SHEET, 5); for (const h of [.9, 3.2, 5.4, H - .1]) b([0, h], [s, h]); if (i) for (let j = 0; j < 3; j++) { const h = [.9, 3.2, 5.4, H - .1]; b(j % 2 ? [s, h[j]] : [0, h[j]], j % 2 ? [0, h[j + 1]] : [s, h[j + 1]]); } }
  l = K.frame(...P[0], ...P[1], z); K.box(-.2, l + .2, .16, .26, 3.1, H + .1, wh, M.SHEET); K.box(-.2, l + .2, .26, .29, 3.1, 3.5, rd); K.quad(K.w(-.2, .15, 3.1), K.w(l + .2, .15, 3.1), K.w(l + .2, .15, H + .1), K.w(-.2, .15, H + .1), K.n(0, -1, 0), tin, M.SHEET);
  for (const [x0, y0, x1, y1, c] of [[-851.6, 398.6, -845.8, 398.4, bl], [-840.6, 398.7, -834.8, 398.9, rd]]) { l = K.frame(x0, y0, x1, y1, z); for (const u of [.3, l / 2, l - .3]) K.box(u - .04, u + .04, -.06, .02, -.5, 1.35, tin, M.SHEET); K.box(0, l, .02, .06, .35, 1.35, c, M.SHEET); K.quad(K.w(0, .015, .35), K.w(l, .015, .35), K.w(l, .015, 1.35), K.w(0, .015, 1.35), K.n(0, -1, 0), tin, M.SHEET); }
}
// ---------- přístřešek podél příjezdu a budka na rohu louky
function shelter(K, z) {
  const l = K.frame(-952.3, 448.8, -949.4, 434.2, z); K.box(0, l, -.05, 0, .9, 2.1, gy, M.SHEET); K.quad(K.w(0, -.06, .9), K.w(l, -.06, .9), K.w(l, -.06, 2.1), K.w(0, -.06, 2.1), K.n(0, -1, 0), gy, M.SHEET); slope(K, [[-.3, -2.1, 2.75], [l + .3, -2.1, 2.75], [l + .3, .3, 2.35], [-.3, .3, 2.35]], tin, M.SHEET); K.box(-.3, l + .3, .24, .3, 2.2, 2.36, dk, M.SHEET); K.quad(K.w(-.3, -2.1, 2.72), K.w(l + .3, -2.1, 2.72), K.w(l + .3, .3, 2.32), K.w(-.3, .3, 2.32), K.n(0, 0, -1), tin, M.SHEET);
  for (let i = 0; i < 6; i++) { const u = .1 + i * (l - .2) / 5; K.box(u - .05, u + .05, -.1, 0, -.6, 2.35, dk, M.SHEET); K.box(u - .04, u + .04, -1.95, -1.87, -.6, 2.7, dk, M.SHEET); }
}
const HU = [[-877.9, 411.6], [-874.8, 409.8], [-873.1, 412.8], [-876.2, 414.6]];
function hut(K, z) { around(K, HU, z, (l, i) => face(K, l, 2.5, i ? [] : [{u: l / 2, y: .05, w: 1, h: 2, t: 2, m: 0}], {c: hex(0x7f8a92), k: M.SHEET, rev: gy})); flat(K, HU, z, 2.5, bl, dk); }
// zbourané stavby, které v mapě zůstaly: na snímku i ve výškopisu je tam tráva (kvádr je pod zemí)
const bury = (x, y) => (K, z) => { K.frame(x, y, x + 1, y, z); K.box(0, 1, -1, 0, -4, -3, so); };
const GONE = [[-1090.5, 543.2], [-1101, 557.7], [-955.2, 606.2], [-990.2, 814.9], [-984.1, 817]];

export default [[EN, entry], ...LOW.map(([x, y, h, c, p]) => [at(x, y), shed(h, c, p)]), [at(-980.8, 546.6), kiosk],
  [at(-833, 405, {solid: [[-4.5, -3.9, -5, -4.4], [-.2, .4, 4.3, 4.9], [6.1, 6.7, -3.9, -3.3], [-18.6, -12.8, 6.3, 6.7], [-7.6, -1.8, 6, 6.4]]}), tower], [at(-951, 441.5), shelter],
  [{...at(-885.9, 420.4, {gone: [[-885.9, 420.4]]}), solid: [[8.2, 12.6, 5.9, 10.6]]}, hut], ...GONE.map(([x, y]) => [at(x, y, {gone: [[x, y]]}), bury(x, y)])];
