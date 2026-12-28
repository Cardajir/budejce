// Kulturní dům Slavie (dřív Německý dům), Jírovcova, u Malše; u od západu k východu po jižním průčelí
import {Kit, M, hex, mix, arch, rect, face, trim, bands, slope, site, along} from '../kit.js';

const S = {A: [121.2, -331.4], u: [.896, .444], box: [0, 45, -32, 8], at: [4, 22, 41], solid: []};
const E = 14.4, H = 18.7, HW = 17.9;
function slavie(K, z) {
  const F = site(K, S, z), c = hex(0xc9bf94), t = hex(0xcfc8ad), so = hex(0x8d877a), ro = hex(0x5c5b5a), dk = hex(0x35373a), O = {c, rev: t};
  const axes = (l, n, p) => Array.from({length: n}, (_, i) => l / 2 + (i - (n - 1) / 2) * p);
  // přízemí s bosáží a půlkruhovými otvory, klenáky kolem
  const ground = (l, us, w = 1.6, h = 3.7, door = []) => { const q = us.map((u, i) => door.includes(i) ? {u, y: 0, w, h: h + .7, r: w / 2, t: 2, m: 2} : {u, y: .9, w, h, r: w / 2, t: 0, m: w > 2.5 ? 4 : 2}); face(K, l, 5.2, q, {...O, k: M.BOSS});
    for (const a of q) { const s = a.y + a.h - a.r; K.prism(arch(a.u, s - .03, a.w + .8, .03, a.r + .4, 12), [arch(a.u, s - .01, a.w, .01, a.r, 12)], 0, .06, t); for (let i = 1; i < 8; i++) { const g = i / 8 * Math.PI, x = Math.cos(g), y = Math.sin(g), p = r => [a.u + x * (a.r + r), s + y * (a.r + r)], [m, n] = [p(.03), p(.38)], e = [-y * .02, x * .02]; K.prism([[m[0] - e[0], m[1] - e[1]], [n[0] - e[0], n[1] - e[1]], [n[0] + e[0], n[1] + e[1]], [m[0] + e[0], m[1] + e[1]]], [], .05, .075, so); } K.box(a.u - .13, a.u + .13, 0, .14, s + a.r - .05, s + a.r + .5, t, 0, false); if (a.t != 2) K.box(a.u - a.w / 2 - .15, a.u + a.w / 2 + .15, 0, .16, a.y - .16, a.y, t); }
    K.box(0, l, 0, .12, -1.5, .5, so, M.STONE); };
  // pilastr s hlavicí v obou patrech
  const pil = (u, top) => { for (const [a, b] of top > 11 ? [[5.7, 10.1], [10.7, 13.7]] : [[5.7, 9.95]]) { K.box(u - .2, u + .2, 0, .1, a, b - .45, t, 0, false); K.box(u - .27, u + .27, 0, .16, a, a + .3, t); K.box(u - .26, u + .26, 0, .15, b - .45, b - .2, t); K.box(u - .33, u + .33, 0, .2, b - .2, b - .04, t); } };
  const pils = (l, us, top = E) => { const m = us.slice(1).map((u, i) => (u + us[i]) / 2); for (const u of [.3, .85, ...m, l - .85, l - .3]) pil(u, top); };
  // průčelí na plnou výšku
  const tall = (l, us, {gw = 1.6, gh = 3.7, door = [], sq = false} = {}) => {
    ground(l, us, gw, gh, door);
    const a = us.map(u => sq ? {u, y: 6.3, w: 1.35, h: 2.7, t: 0, m: 2} : {u, y: 6.25, w: 1.4, h: 3.1, r: .7, t: 0, m: 2}), b = us.map(u => ({u, y: 11.5, w: 1.1, h: 1.55, t: 0, m: 2}));
    face(K, l, E, [...a, ...b], {...O, k: M.PLA, h0: 5.2});
    for (const q of a) { trim(K, q, t, {ped: sq ? 1 : 0}); K.box(q.u - .8, q.u + .8, 0, .05, 5.6, q.y - .16, t, 0, false); }
    for (const q of b) trim(K, q, t, {f: .12});
    pils(l, us);
    bands(K, 0, l, [[5.2, 5.4, .14], [5.4, 5.6, .24], [10.1, 10.35, .1], [10.35, 10.7, .26], [13.7, 14, .12], [14, 14.2, .26], [14.2, E, .45]], t);
  };
  // nízké dvoupodlažní přístavky
  const low = (l, us, door) => { ground(l, us, 1.6, 3.6, door); const a = us.map(u => ({u, y: 6.3, w: 1.35, h: 2.7, t: 0, m: 2})); face(K, l, 11.3, a, {...O, k: M.PLA, h0: 5.2}); for (const q of a) trim(K, q, t, {ped: 1}); pils(l, us, 10); bands(K, 0, l, [[5.2, 5.4, .14], [5.4, 5.6, .24], [9.95, 10.2, .12], [10.2, 10.5, .36], [11.2, 11.4, .12]], t); };
  // trojúhelníkový štít s kulatým oknem
  const gable = (l, top) => { const m = l / 2, r = top - E - .35, y = E + r * .42, ring = a => Array.from({length: 16}, (_, i) => [m + Math.cos(i / 8 * Math.PI) * a, y + Math.sin(i / 8 * Math.PI) * a]);
    K.prism([[0, E], [l, E], [m, E + r]], [], -.3, 0, c); K.prism([[-.45, E], [l + .45, E], [m, E + r + .28]], [[[.9, E + .14], [l - .9, E + .14], [m, E + r - .28]]], 0, .42, t);
    K.prism([[2.6, E + .45], [l - 2.6, E + .45], [m, E + r - .8]], [[[3.5, E + .55], [l - 3.5, E + .55], [m, E + r - .95]]], 0, .07, t);
    K.prism(ring(.75), [ring(.48)], 0, .18, t); K.prism(ring(.48), [], 0, .03, hex(0x2b3138)); K.box(m - .03, m + .03, .03, .05, y - .46, y + .46, t, 0, false); K.box(m - .46, m + .46, .03, .05, y - .03, y + .03, t, 0, false); };

  // jižní strana: nárožní osa, přístavek, štítové křídlo, krajní osa
  F(0, 0, 6.5, 0); tall(6.5, [3.25], {gw: 3.2, gh: 4});
  F(6.5, 0, 6.5, 7.2); low(7.2, [3.6], []);
  F(6.5, 7.2, 23, 7.2); low(16.5, axes(16.5, 4, 3.7), [1, 2]);
  F(6.5, 0, 23, 0); { const q = axes(16.5, 4, 3.7).map(u => ({u, y: 11.5, w: 1.1, h: 1.55, t: 0, m: 2})); face(K, 16.5, E, q, {...O, k: M.PLA, h0: 10}); for (const a of q) trim(K, a, t, {f: .12}); bands(K, 0, 16.5, [[13.7, 14, .12], [14, 14.2, .26], [14.2, E, .45]], t); }
  F(23, 0, 23, 7.2); tall(7.2, [3.6]);
  F(23, 7.2, 39, 7.2); tall(16, axes(16, 5, 2.85), {door: [2], sq: true}); gable(16, HW);
  F(39, 7.2, 39, 0); tall(7.2, [3.6]);
  F(39, 0, 45, 0); tall(6, [3], {gw: 3, gh: 4});
  // východní a západní štít (západní k řece)
  F(45, 0, 45, -23.8); tall(23.8, axes(23.8, 7, 3.1)); gable(23.8, H);
  F(0, -23.8, 0, 0); tall(23.8, axes(23.8, 7, 3.1), {door: [3]}); gable(23.8, H);
  // severní strana
  F(45, -23.8, 39, -23.8); tall(6, [3]);
  F(39, -23.8, 39, -31.1); tall(7.3, [3.65]);
  F(39, -31.1, 23, -31.1); tall(16, axes(16, 5, 2.85), {sq: true}); gable(16, HW);
  F(23, -31.1, 23, -23.8); tall(7.3, [3.65]);
  F(23, -23.8, 6.5, -23.8); face(K, 16.5, E, axes(16.5, 4, 3.7).map(u => ({u, y: 11.5, w: 1.1, h: 1.55, t: 0})), {...O, k: M.PLA, h0: 10}); bands(K, 0, 16.5, [[14, 14.2, .26], [14.2, E, .45]], t);
  F(23, -31.1, 6.5, -31.1); low(16.5, axes(16.5, 4, 3.7), [1]);
  F(6.5, -31.1, 6.5, -23.8); low(7.3, [3.65], []);
  F(6.5, -23.8, 0, -23.8); tall(6.5, [3.25]);

  // střechy
  F(0, 0, 45, 0);
  for (const d of [.5, -24.3]) slope(K, [[-.5, d, E + .05], [45.5, d, E + .05], [45.5, -11.9, H], [-.5, -11.9, H]], ro, M.SLATE);
  for (const u of [22.6, 39.4]) slope(K, [[u, 7.7, E + .06], [u, -31.6, E + .06], [31, -31.6, HW], [31, 7.7, HW]], ro, M.SLATE);
  K.box(-.5, 45.5, -12.02, -11.78, H - .08, H + .1, dk, M.SHEET); K.box(30.9, 31.1, -31.6, 7.7, HW - .08, HW + .08, dk, M.SHEET);
  for (const [a, b] of [[7.2, -.25], [-31.1, -23.8]].map(q => [Math.min(...q), Math.max(...q)])) { K.box(6.6, 22.9, a + .25, b - .02, 10.5, 10.75, ro, M.SHEET); }
  for (const [u, d, h] of [[9, -8, 20.4], [20.5, -14, 21], [41, -9, 20], [17, -5, 18.6]]) { K.box(u - .5, u + .5, d - .4, d + .4, 15.5, h, dk, M.PLA); K.box(u - .58, u + .58, d - .48, d + .48, h, h + .15, so); }
  // svody
  for (const [u, d] of [[6.35, .3], [22.85, .3], [39.15, .3]]) K.box(u - .07, u + .07, d - .07, d + .07, 0, 14, dk, M.SHEET);
}

export default [[S, slavie]];
