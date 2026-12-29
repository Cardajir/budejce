// Vodní elektrárna na Vltavě s vystavenou turbínou a hotel Budweis (bývalý mlýn), průčelí podle fotografií
import {M, hex, mix, arch, rect, face, bands, slope, site, along} from '../kit.js';

// ---------- elektrárna: průčelí k východu, u běží od jihu k severu
const EL = {A: [-460.8, 167.3], u: [-.2927, .9562], box: [2, 13, -20, -4], at: [3, 8, 13], solid: [[-.5, 12.7, 0, 2.3]]};
const gy = hex(0x9d9c97), lt = hex(0xc4c3bd), sl = hex(0x474d55), zn = hex(0x7f8588), dk = hex(0x33373d), co = hex(0x8f8d87);
function plant(K, z) {
  const F = site(K, EL, z), W = 9.5, L = 15.4, D = 23.4, E = 10, R = 12.85, m = W / 2, B = -8.3, O = {c: gy, k: 0, rev: lt};
  // světlý rám kolem skupiny oken
  const frame = (u0, u1, y0, y1, ws) => K.prism([[u0, y0], [u1, y0], [u1, y1], [u0, y1]], ws.map(q => rect(q.u, q.y, q.w, q.h)), 0, .06, lt);
  const hall = [1.62, 3.27, 6.17, 7.83].flatMap(u => [{u, y: 5.05, w: 1.15, h: 1.9, m: 3}, {u, y: 7.32, w: 1.15, h: 1.07, m: 3}]);
  const gable = () => {
    K.prism([[0, E], [W, E], [W, E + .4], [m, R - .1], [0, E + .4]], [arch(m, 10.85, 1, .12, .5, 10)], -.35, 0, gy); K.glass(m, 10.8, 1.06, .72, -.2, 5, .3, 3); K.prism(arch(m, 10.7, 1.45, .27, .72, 10), [arch(m, 10.85, 1, .12, .5, 10)], 0, .08, lt);
    // hlavní římsa a šikmé římsy štítu
    K.box(-.5, W + .5, -.2, .5, E, E + .28, lt); K.box(-.58, W + .58, -.2, .58, E + .28, E + .44, lt);
    for (const e of [-1, 1]) K.prism([[m, R - .05], [m, R - .42], [m + e * 4.55, E + .55], [m + e * 5.35, E + .55]], [], -.1, .34, lt);
  };
  F(0, 0, L, 0);
  const low = [{u: 2.38, y: .85, w: 2.45, h: 3.05, t: 3, m: 1}, {u: 5.35, y: 1.95, w: 1.15, h: 1.95, m: 3}, {u: 7.45, y: 1.95, w: 1.15, h: 1.95, m: 3}, {u: 10.15, y: .85, w: 1.35, h: 3.1, t: 3, m: 2}, {u: 13.05, y: 1.8, w: 2.25, h: 2.05, m: 3}];
  // hlavní štít a stupňovitá zeď nižšího křídla tvoří jednu plochu
  K.prism([[0, -3], [L, -3], [L, 6.3], [13.55, 6.3], [13.55, 6.8], [11.6, 6.8], [11.6, 7.35], [W, 7.35], [W, E], [0, E]], [...low, ...hall].map(q => rect(q.u, q.y, q.w, q.h)), -.32, 0, gy, 0, lt);
  [...low, ...hall].forEach((q, i) => K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, -.22, q.t ?? 5, i * .377 % 1, q.m));
  gable(); for (const [a, b, h] of [[W, 11.7, 7.35], [11.42, 13.65, 6.8], [13.37, L + .15, 6.3]]) K.box(a, b, -.5, .16, h, h + .28, lt);
  frame(.8, 4.05, 4.95, 8.6, hall.slice(0, 4)); frame(5.4, 8.65, 4.95, 8.6, hall.slice(4));
  // vrata s výplněmi, dveře, mříž
  K.box(1.2, 3.56, -.2, -.14, .85, 3.86, dk, M.SHEET); for (let i = 0; i < 4; i++) for (const y of [1, 2.45]) K.box(1.3 + i * .57, 1.75 + i * .57, -.14, -.1, y, y + 1.25, mix(dk, [1, 1, 1], .08), M.SHEET, false); K.box(9.5, 10.8, -.2, -.13, .85, 2.75, dk, M.WOOD);
  for (let i = 0; i < 8; i++) K.box(12.05 + i * .28, 12.08 + i * .28, .02, .05, 1.85, 3.8, dk, M.SHEET, false); for (const y of [2.05, 3.55]) K.box(11.9, 14.2, .02, .06, y, y + .04, dk, M.SHEET, false);
  for (const [a, b, y] of [[.85, 3.9, .85], [9.2, 11.1, .85], [11.75, 14.35, 1.8]]) { const h = y == 1.8 ? 4.05 : 4.1; K.box(a, a + .28, 0, .06, y, h, lt); K.box(b - .28, b, 0, .06, y, h, lt); K.box(a + .28, b - .28, 0, .06, h - .2, h, lt); }
  for (const [a, b] of [[0, .85], [3.9, 9.2], [11.1, 11.75], [14.35, L]]) K.box(a, b, 0, .05, 2, 2.22, b == 9.2 ? gy : lt);
  // kruhový znak s písmeny
  { const ring = r => Array.from({length: 24}, (_, i) => [4.72 + Math.cos(i * Math.PI / 12) * r, 7.95 + Math.sin(i * Math.PI / 12) * r]); K.prism(ring(.55), [ring(.47)], 0, .07, zn); const b = (x0, x1, y0, y1) => K.box(4.72 + x0, 4.72 + x1, 0, .08, 7.95 + y0, 7.95 + y1, zn, 0, false); b(-.2, -.13, -.1, .38); b(.0, .07, -.38, .38); b(-.13, 0, -.1, -.03); b(-.14, .24, .31, .38); b(-.2, 0, -.38, -.31); b(-.42, -.35, -.2, .2); b(-.35, -.24, .16, .23); b(-.35, -.24, -.23, -.16); b(.2, .27, -.24, .24); b(.27, .42, .17, .24); b(.27, .4, -.03, .04); b(.27, .42, -.24, -.17); }
  // krytý vchod: podlaha, schody, sloupy a plechová stříška se zaoblením k severu
  const P = 2.2; K.box(-.4, 9.1, 0, P, -1.5, .85, co, M.STONE); K.box(9.1, 11.1, 0, P - .25, -1.5, .85, co, M.STONE); for (let i = 0; i < 5; i++) K.box(.35, 3.75, P, P + .32 * (5 - i), -1.5 + i * .001, .17 * i + .02, co, M.STONE);
  for (const [a, b] of [[-.4, .3], [3.8, 4.4]]) { F(b, 0, b, -L); K.prism([[-P - 1.9, -1.5], [-P, -1.5], [-P, 1.6], [-P - 1.5, .55], [-P - 1.9, .55]], [], a - b, 0, gy, 0, null, true); F(0, 0, L, 0); }
  for (const [a, b] of [[-.4, .25], [3.85, 4.4], [8.55, 9.1]]) K.box(a, b, P - .5, P, .85, 4.45, gy, 0, false);
  K.box(4.4, 8.55, P - .22, P, .85, 1.85, gy); K.box(9.1, 10.9, P - .25, P, -1.5, 1.85, gy); K.prism([[10.9, -1.5], [12.1, -1.5], [12.1, .85], [10.9, 1.85]], [], P - .25, P, gy, 0, null, true); K.box(12.1, 12.7, P - .4, P + .05, -1.5, .9, gy); for (let i = 0; i < 4; i++) K.box(11.1 + i * .28, 11.38 + i * .28, 0, P - .25, -1.5, .66 - i * .2, co, M.STONE, false);
  { const q = [[-.4, P + .02], [8.9, P + .02]], n = 8, r = 2.15; for (let i = 1; i <= n; i++) { const a = i / n * Math.PI / 2; q.push([8.9 + Math.sin(a) * r, .02 + Math.cos(a) * P]); } along(F, q, l => { K.box(0, l, -.25, .02, 4.3, 4.62, gy); }); const o = q.map(([u, d], i) => i ? [8.9 + (u - 8.9) * 1.16, d < .1 ? 0 : d + .35] : [-.85, P + .37]); o[1] = [8.9, P + .37];
    along(F, o, l => K.box(0, l, -.12, 0, 4.6, 4.72, zn, M.SHEET)); along(F, [[-.85, 0], o[0]], l => K.box(0, l, -.12, 0, 4.6, 4.72, zn, M.SHEET)); F(0, 0, L, 0); slope(K, [[-.85, 0, 5], [-.85, P + .37, 4.72], [8.9, P + .37, 4.72], [8.9, 0, 5]], zn, M.SEAM); for (let i = 1; i < o.length - 1; i++) slope(K, [[8.9, 0, 5], [...o[i], 4.72], [...o[i + 1], 4.72]], zn, M.SEAM);
    K.box(-.4, 8.9, 0, P, 4.36, 4.44, lt); K.box(9.02, 9.12, P, P + .1, 0, 4.6, zn, M.SHEET, false); }
  K.limb([W + .35, .3, E], [W + .15, .12, E - .9], .05, .05, zn, M.SHEET, 6); K.box(W + .1, W + .2, .05, .15, 7.6, E - .85, zn, M.SHEET, false);
  // zadní štít nad řekou, jižní stěna s vysokými okny nad náhonem, severní nízké křídlo
  F(L, -D, 0, -D); K.prism([[0, B], [L, B], [L, 6.1], [0, 6.1]], [], -.3, 0, gy);
  F(W, -D, 0, -D); face(K, W, E, hall.filter(q => q.y > 7), {...O, h0: 6.1}); gable();
  F(0, -D, 0, 0); const sw = Array.from({length: 6}, (_, i) => 2 + i * 3.88).flatMap(u => [{u, y: 4, w: 1.9, h: 2.95, m: 3}, {u, y: 7.32, w: 1.9, h: 1.07, m: 3}]); face(K, D, E, sw, {...O, h0: B}); for (let i = 0; i < 6; i++) frame(2 + i * 3.88 - 1.2, 2 + i * 3.88 + 1.2, 3.85, 8.6, sw.slice(i * 2, i * 2 + 2)); bands(K, 0, D, [[E, E + .28, .4], [E + .28, E + .45, .5]], lt); K.box(0, D, 0, .25, B, 1.2, co, M.STONE);
  F(W, 0, W, -D); face(K, D, E, Array.from({length: 6}, (_, i) => ({u: 2 + i * 3.88, y: 7.7, w: 1.9, h: 1.1, m: 3})), {...O, h0: 6}); bands(K, 0, D, [[E, E + .28, .4], [E + .28, E + .45, .5]], lt);
  F(L, 0, L, -D); face(K, D, 5.9, Array.from({length: 6}, (_, i) => ({u: 2 + i * 3.88, y: 2.2, w: 1.7, h: 2, m: 3})), {...O, h0: B}); bands(K, 0, D, [[5.75, 5.95, .3], [5.95, 6.1, .42]], lt); K.box(0, D, 0, .25, B, .6, co, M.STONE);
  F(0, 0, L, 0); const o = .62, y = E + .5, T = R + .12; slope(K, [[-o, .6, y], [-o, -D - .6, y], [m, -D - .6, T], [m, .6, T]], sl, M.SEAM); slope(K, [[W + o, .6, y], [W + o, -D - .6, y], [m, -D - .6, T], [m, .6, T]], sl, M.SEAM);
  // spodní líc přesahu, aby okraj střechy nebyl průhledný
  for (const d of [.6, -D - .6]) for (const e of [-1, 1]) { const a = m + e * (m + o); K.quad(K.w(a, d, y), K.w(m, d, T), K.w(m, d, T - .16), K.w(a, d, y - .16), K.n(0, d > 0 ? 1 : -1, 0), sl, M.SHEET); }
  slope(K, [[W, -.5, 6.75], [L + .45, -.5, 6.1], [L + .45, -D, 6.1], [W, -D, 6.75]], zn, M.SEAM); K.prism([[W, 6.1], [L, 6.1], [W, 6.74]], [], -D, -D + .3, gy, 0, null, true);
}
// ---------- oběžné kolo turbíny na podstavci v trávníku
const TU = {A: [-444.7, 185.3], u: [-.2927, .9562], box: [0, 0, 0, 0], at: [0], solid: [[-1.75, 1.75, -1.2, 1.2]]};
function turbine(K, z) {
  const ru = hex(0x5a4a46), st = hex(0x7d7a7c), cn = hex(0x9a938c); K.frame(...TU.A, TU.A[0] + TU.u[0], TU.A[1] + TU.u[1], z);
  for (let i = 0; i < 4; i++) K.box(-1.5 + i * .752, -1.5 + i * .752 + .744, -1, 1, -.6, .4, cn, M.STONE); K.box(-1.62, 1.62, -1.12, 1.12, .4, .58, cn, M.STONE); K.lathe(.1, 0, .6, [[.5, 0], [.5, .05], [0, .05]], 20, st, M.SHEET);
  // osa klesá k severu o 20°; bod p = [posun po ose, poloměr], a = úhel
  const c = Math.cos(.35), s = Math.sin(.35), at = (t, r, a) => { const x = Math.cos(a) * r; return [-.85 + t * c + x * s, Math.sin(a) * r, 2.12 - t * s + x * c]; }, nn = (t, r, a) => { const x = Math.cos(a) * r; return K.n(t * c + x * s, Math.sin(a) * r, -t * s + x * c); };
  const spin = (p, n, col, k) => { for (let j = 1; j < p.length; j++) { const [t0, r0] = p[j - 1], [t1, r1] = p[j], l = Math.hypot(t1 - t0, r1 - r0), nt = -(r1 - r0) / l, nr = (t1 - t0) / l; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, A = nn(nt, nr, a), B = nn(nt, nr, b); K.quad(K.w(...at(t0, r0, a)), K.w(...at(t0, r0, b)), K.w(...at(t1, r1, b)), K.w(...at(t1, r1, a)), [A, B, B, A], col, k); } } };
  spin([[-.2, 1.15], [-.2, 1.33], [-.05, 1.36], [.02, 1.32], [.2, 1.32], [.2, 1.18], [-.2, 1.15]], 32, ru, M.SHEET);
  spin([[-.5, 0], [-.5, .16], [-.15, .18], [.1, .3], [.55, .62], [.72, .66], [.86, .6], [.9, .16], [.9, 0]], 20, ru, M.SHEET);
  for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2, p = [at(-.12, .2, a), at(-.12, 1.17, a + .3), at(.14, 1.19, a + .62), at(.62, .6, a + .42)].map(q => K.w(...q)), n = nn(-.6, .1, a + 1.8); K.quad(...p, n, ru, M.SHEET); K.quad(...p, n.map(v => -v), ru, M.SHEET); }
  K.limb(at(.85, 0, 0), at(1.45, 0, 0), .2, .2, st, M.SHEET, 12); K.limb(at(1.45, 0, 0), at(4.6, 0, 0), .16, .13, ru, M.STONE, 12);
  for (const [t, u] of [[.95, -.25], [1.4, .45]]) for (const e of [-1, 1]) K.limb(at(t, .15, Math.PI + e * .8), [u, e * .3, .64], .055, .055, st, M.SHEET, 5);
  K.box(3.2, 3.65, -.25, .25, -.6, .36, cn, M.STONE);
}

// ---------- hotel Budweis: jižní průčelí k slepému rameni, u běží od západu k východu
const HB = {A: [-221.4, 201.2], u: [.9834, .1814], box: [4, 24, -26, -8], at: [2, 14, 26], solid: [[-1.9, 0, -21.6, -12.1]]};
const cr = hex(0xc1b4a0), br = hex(0x9c7662), tr = hex(0xcdc3ae), ti = hex(0x8a5844), wd = hex(0x5f4436), rd = hex(0x96604e);
// věžička s cimbuřím a praporkem
const turret = (K, u, d, r, y0, y1, flag = true) => {
  K.box(u - r, u + r, d - r, d + r, y0, y1 - .75, tr); K.box(u - r - .1, u + r + .1, d - r - .1, d + r + .1, y1 - .75, y1 - .5, tr); K.box(u - r - .04, u + r + .04, d - r - .04, d + r + .04, y1 - .5, y1 - .32, rd, M.BRICK);
  for (const e of [-1, 0, 1]) for (const f of [-1, 0, 1]) if (e || f) K.box(u + e * r * .85 - r * .22, u + e * r * .85 + r * .22, d + f * r * .85 - r * .22, d + f * r * .85 + r * .22, y1 - .32, y1, e && f ? tr : rd, M.BRICK, false);
  if (flag) { K.limb([u, d, y1 - .3], [u, d, y1 + 1.5], .025, .02, wd, M.SHEET, 5); K.box(u, u + .75, d - .01, d + .01, y1 + 1.05, y1 + 1.4, wd, M.SHEET); }
};
// oblouk zprava doleva od výšky y, se svislými konci délky v
const bow = (u, y, r, v = 0, n = 10) => [[u + r, y], ...Array.from({length: n + 1}, (_, i) => [u + Math.cos(i / n * Math.PI) * r, y + v + Math.sin(i / n * Math.PI) * r]), [u - r, y]];
// půlkruhová šambrána kolem horní části okna s parapetem
const hood = (K, q) => { const y = q.y + q.h - q.r, a = q.w / 2; K.prism([...bow(q.u, y - .15, a + .28, .15), ...bow(q.u, y - .15, a + .03, .15).reverse()], [], 0, .14, tr); K.box(q.u - a - .2, q.u + a + .2, 0, .18, q.y - .16, q.y, tr); };
const win = (u, y, w, h) => ({u, y, w, h, r: w / 2, m: 3});
function hotel(K, z) {
  const F = site(K, HB, z), X = 6.7, Y = 27.55, L = Y - X, D = 34.3, E = 14.6, R = 21.1, m = L / 2, a = 3.3, lv = [[3.4, 2.05], [7.1, 2.1], [11.3, 2.25]], sl = (R - E) / m, top = u => E + sl * (m - Math.abs(u - m));
  // štítové průčelí: krajní pole s dvojicemi oken, střední pole s věžičkami
  const gable = full => {
    const S = [m - 6.75, m + 6.75], pr = S.flatMap(u => [-1.22, 1.22].flatMap(e => [...(full ? [win(u + e, .35, 1.3, 2.1)] : []), ...lv.slice(full ? 0 : 2).map(([y, h]) => win(u + e, y, 1.35, h))]));
    const mid = [...(full ? [win(m, 0, 1.7, 2.7), ...lv.slice(0, 2).map(([y, h]) => win(m, y, 1.4, h))] : []), win(m, 11.3, 1.4, 2.2), win(m, 15.2, 1.4, 2.2)], cap = 22.1;
    const oc = Array.from({length: 14}, (_, i) => [m + Math.cos(i / 7 * Math.PI) * .5, 19 + Math.sin(i / 7 * Math.PI) * .5]), all = [...pr, ...mid];
    // celá zeď i se středním nástavcem v jedné ploše
    K.prism([[0, -1.6], [L, -1.6], [L, E + .1], [m + a, top(m + a) + .1], [m + a, cap], [m - a, cap], [m - a, top(m - a) + .1], [0, E + .1]], [...all.map(q => arch(q.u, q.y, q.w, q.h - q.r, q.r, 10)), oc], -.45, 0, cr, M.BOSS, tr, true);
    all.forEach((q, i) => { K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, -.3, q.w == 1.7 ? 2 : 5, i * .377 % 1, 3); if (q.y > 1) hood(K, q); }); K.glass(m, 18.45, 1.1, 1.1, -.3, 3, .2, 2);
    // tmavší pole s obloukem za okny
    for (const u of S) for (const [y] of lv.slice(full ? 0 : 2)) { const h = y > 11 ? 3.1 : y > 7 ? 2.75 : 2.5, v = lv.find(v => v[0] == y)[1] - .675, w = [-1.22, 1.22].flatMap(e => bow(u + e, y, .7, v).reverse()); K.prism([[u - 2.25, y], ...w, [u + 2.25, y], ...Array.from({length: 13}, (_, i) => [u + Math.cos(i / 12 * Math.PI) * 2.25, y + h - .85 + Math.sin(i / 12 * Math.PI) * .85])], [], 0, .05, br); }
    { const h = mid.filter(q => q.y > 11), b = 10.75; K.prism([[m - a + .75, b], [m + a - .75, b], [m + a - .75, 20], [m - a + .75, 20]], [...h.map(q => arch(q.u, q.y - .17, q.w + .06, q.h - q.r + .17, q.r + .03, 10)), oc], 0, .05, br); K.box(m - a + .1, m + a - .1, 0, .3, 10.4, 10.7, tr); }
    if (full) { K.box(m - 1.25, m + 1.25, 0, .05, 6.05, 6.7, br); K.box(m - 1.25, m + 1.25, 0, .05, 9.75, 10.4, br); for (const e of [-1, 1]) { K.box(m + e * 2.85 - .3, m + e * 2.85 + .3, 0, .2, -.6, 10.4, tr); K.box(m + e * 1.72 - .42, m + e * 1.72 + .42, .1, .14, 3.2, 10.1, hex(0x7c6b62)); } K.box(0, L, 0, .1, 2.85, 3.05, tr); }
    // nárožní pilíře, střední věžičky a cimbuří
    for (const e of [0, 1]) { const u = e ? L - .55 : .55; K.box(u - .6, u + .6, -.1, .22, -1.6, E - .6, tr, M.BOSS); turret(K, u, -.35, .58, E - .6, 16.7); } for (const e of [-1, 1]) { const u = m + e * (a - .1); K.box(u - .55, u + .55, -.1, .2, 14.4, 17.5, tr); K.box(u - .66, u + .66, -.1, .3, 14.1, 14.4, tr); K.box(u - .66, u + .66, -.1, .34, 18, 18.25, tr); turret(K, u, -.35, .62, 17.5, 23.6); }
    K.box(m - a + .5, m + a - .5, -.45, .3, 21.2, 21.5, tr); for (let i = 0; i < 7; i++) { const u = m - 2.35 + i * .78; K.prism(arch(u, 20.45, .5, .5, .25, 6), [], 0, .22, tr); if (i < 6) K.box(u + .16, u + .62, -.45, .02, cap, cap + .4, rd, M.BRICK); }
    // šikmá římsa se zoubky
    for (const e of [-1, 1]) { const p = m + e * (L / 2 - 1.05), q = m + e * (a + .45); K.prism([[p, top(p) - .2], [q, top(q) - .2], [q, top(q) + .28], [p, top(p) + .28]], [], -.5, .32, tr, 0, null, true); for (let i = 0; i < 10; i++) { const u = p + (q - p) * (i + .5) / 10; K.prism([[u - .17, top(u) - .85], [u + .17, top(u) - .85], [u + .17, top(u) - .1], [u - .17, top(u) - .1]], [], 0, .22, tr); } }
  };
  F(X, 0, Y, 0); gable(true); F(Y, -D, X, -D); gable(false);
  // boční stěny: osy dvojic oken mezi lizénami, od okapu dolů
  for (const e of [0, 1]) {
    e ? F(Y, 0, Y, -D) : F(X, -D, X, 0); const n = 8, p = D / n, ws = []; for (let i = 0; i < n; i++) { const c = (i + .5) * p; for (const s of [-.95, .95]) for (const [y, h] of lv) if (e || y > 11 || (i > 6 || i < 1) && y > 7) ws.push(win(c + s, y, 1.2, h)); if (e || i > 6) ws.push(win(c, .5, 1.5, 2.1)); }
    face(K, D, E, ws, {c: cr, k: M.BOSS, rev: tr}); ws.forEach(q => q.y > 1 && hood(K, q)); for (let i = 1; i < n; i++) K.box(i * p - .28, i * p + .28, 0, .14, e ? -1.5 : 10.5, E - .5, tr); if (e) K.box(0, D, 0, .1, 2.85, 3.05, tr); bands(K, .3, D - .3, [[E - .5, E - .2, .2], [E - .2, E + .02, .4]], tr);
    for (let i = 0; i < n * 5; i++) { const u = (i + .5) * p / 5; K.box(u - .14, u + .14, 0, .2, E - .85, E - .5, tr, 0, false); } for (const u of [1.6, D - 1.6]) K.box(u - .06, u + .06, .06, .18, e ? 0 : 4, E - .1, hex(0x6b5a4c), M.SHEET, false);
  }
  // sedlová střecha, na východní straně řada pultových vikýřů
  F(X, 0, Y, 0); for (const e of [-1, 1]) slope(K, [[m + e * (m + .5), -.45, E - .5 * sl + .12], [m + e * (m + .5), .45 - D, E - .5 * sl + .12], [m, .45 - D, R + .12], [m, -.45, R + .12]], ti, M.TILE);
  K.limb([m, -.5, R + .14], [m, .5 - D, R + .14], .12, .12, ti, M.TILE, 6);
  for (let i = 0; i < 8; i++) { const u0 = m + (i % 2 ? 2.6 : 3.6), u1 = u0 + 3.6, d = -2.9 - i * 3.98, y = u => top(u) + .1, t = y(u0) + .06, b = y(u1), v = t - .45; K.quad(K.w(u1, d - 1.3, b), K.w(u1, d + 1.3, b), K.w(u1, d + 1.3, v), K.w(u1, d - 1.3, v), K.n(1, 0, 0), cr); for (const e of [-1, 1]) K.tri(K.w(u0, d + e * 1.3, t), K.w(u1, d + e * 1.3, b), K.w(u1, d + e * 1.3, v), K.n(0, e, 0), ti, M.TILE); slope(K, [[u0, d + 1.45, t + .03], [u1 + .25, d + 1.45, v], [u1 + .25, d - 1.45, v], [u0, d - 1.45, t + .03]], ti, M.TILE); F(X + u1, d, X + u1, d - 9); K.glass(0, b + .35, 1.9, v - b - .55, .03, 5, i * .3 % 1, 2); F(X, 0, Y, 0); }
  // západní přízemní přístavby s plochou střechou a příčný dům se štítem k řece
  const fl = (d0, d1) => { F(0, d1, 0, d0); const l = d0 - d1, k = Math.max(1, Math.round(l / 3)); face(K, l, 3.8, Array.from({length: k}, (_, i) => ({u: (i + .5) * l / k, y: .5, w: 1.7, h: 2.4, t: 1, m: 2})), {c: cr, k: 0, rev: tr}); F(0, 0, Y, 0); K.box(-.15, X, d1, d0 + .15, 3.8, 4.05, tr); }; fl(-5.8, -12.2); fl(-21.4, -27.8);
  F(0, -5.8, X, -5.8); face(K, X, 3.8, [win(1.8, .4, 1.6, 2.6), win(4.8, .4, 1.6, 2.6)], {c: cr, k: 0, rev: tr}); F(X, -27.8, 0, -27.8); face(K, X, 3.8, [], {c: cr, k: 0});
  const G = 9.2, x0 = -1.8, e0 = 8.3, r0 = 11.2; F(x0, -12.2 - G, x0, -12.2);
  { const c = G / 2, ws = [-1.75, 0, 1.75].map(e => win(c + e, 3.7, 1.2, 2.2)), oc = Array.from({length: 12}, (_, i) => [c + Math.cos(i / 6 * Math.PI) * .36, 8.6 + Math.sin(i / 6 * Math.PI) * .5]), g = [1.6, 4.6, 7.6].map(u => ({u, y: .3, w: 1.6, h: 2.5, t: 1, m: 2}));
    K.prism([[0, -1.6], [G, -1.6], [G, e0], [c, r0 + .1], [0, e0]], [...ws.map(q => arch(q.u, q.y, q.w, q.h - q.r, q.r, 10)), ...g.map(q => rect(q.u, q.y, q.w, q.h)), oc], -.4, 0, cr, M.BOSS, tr); [...ws, ...g].forEach((q, i) => K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, -.28, q.t ?? 5, i * .29 % 1, q.m)); K.glass(c, 8.05, .8, 1.1, -.28, 3, .1, 1); ws.forEach(q => hood(K, q)); K.box(0, G, 0, .1, 3.1, 3.3, tr); K.prism(arch(c, 5.95, 5.6, .55, .8, 14), [], 0, .04, br);
    for (const e of [-1, 1]) { const p = c + e * 3.7, y = u => e0 + (r0 - e0) * (1 - Math.abs(u - c) / c); K.prism([[p, y(p) - .1], [c, r0 - .1], [c, r0 + .3], [p, y(p) + .3]], [], -.45, .28, tr, 0, null, true); K.box(c + e * (c - .5) - .5, c + e * (c - .5) + .5, -.1, .16, -1.6, e0 - .6, tr, M.BOSS); turret(K, c + e * (c - .5), -.3, .5, e0 - .6, 9.9, false); } }
  // boky příčného domu
  F(x0, -12.2, X, -12.2); face(K, X - x0, e0, [win(2.6, 4.2, 1.4, 1.9)], {c: cr, k: M.BOSS, rev: tr}); K.box(1.8, 3.4, 0, .4, 4, 4.12, tr); for (let i = 0; i <= 8; i++) K.box(1.85 + i * .185, 1.88 + i * .185, .36, .39, 4.12, 4.85, wd, M.SHEET, false); K.box(1.8, 3.4, .34, .41, 4.85, 4.9, wd, M.SHEET); bands(K, 0, X - x0, [[e0 - .3, e0, .2]], tr);
  F(X, -12.2 - G, x0, -12.2 - G); face(K, X - x0, e0, [win(4, 4.2, 1.4, 1.9)], {c: cr, k: M.BOSS, rev: tr}); bands(K, 0, X - x0, [[e0 - .3, e0, .2]], tr);
  F(0, 0, Y, 0); const c = -12.2 - G / 2; for (const e of [-1, 1]) slope(K, [[x0 + .4, c + e * (G / 2 + .35), e0], [X, c + e * (G / 2 + .35), e0], [X, c, r0 + .1], [x0 + .4, c, r0 + .1]], ti, M.TILE);
}
export default [[EL, plant], [TU, turbine], [HB, hotel]];
