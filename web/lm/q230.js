// Soutok: plavecký stadion, hvězdárna, plovoucí domky na Malši, střecha gymnázia a hradební zeď u nábřeží.
// Půdorysy jsou z mapy, tvar střech a výšky z výškopisu ČÚZK; okna, obklady, barvy a dveře jsou odhad.
import {M, hex, rect, face, slope} from '../kit.js';

const lt = hex(0xb4b3ad), con = hex(0x96948e), pl = hex(0x6f6e6a), rf = hex(0x4b4e51), wh = hex(0xc3c2bc), dk = hex(0x35383b), SD = .2;
// všechny výšky jsou přímo v souřadnicích modelu, body v metrech od náměstí
const roof = (K, p, c, k = 0) => { K.frame(0, 0, 1, 0, 0); slope(K, p.map(([x, y, h]) => [x, -y, h]), c, k); };
const flat = (K, p, h, c, k = 0) => roof(K, p.map(([x, y]) => [x, y, h]), c, k);
// blok nad obrysem proti směru hodin: fl řady oken [spodek, výška], w rozteč, skip strany bez oken
function block(K, p, g, H, fl, {c = lt, w = 3, gap = .35, skip = [], cap = wh, t = 6, m = 1, sd = 0, base = pl} = {}) {
  p.forEach((a, i) => {
    const L = K.frame(...a, ...p[(i + 1) % p.length], 0), n = skip.includes(i) || L < 2.5 ? 0 : Math.max(1, Math.round((L - .8) / w)), s = (L - .8) / (n || 1), q = [];
    for (const [y, h] of fl) for (let j = 0; j < n; j++) q.push(rect(.4 + (j + .5) * s, y, s - gap, h)), K.glass(.4 + (j + .5) * s, y - .04, s - gap + .08, h + .08, -.12, t, sd || (j * .377 + y * .13) % 1, m);
    K.prism([[0, g - 1], [L, g - 1], [L, H - .3], [0, H - .3]], q, -.22, 0, c, 0, c); K.box(-.08, L + .08, -.35, .1, H - .3, H + .15, cap); if (base) K.box(0, L, 0, .06, g - 1, g + .45, base, 0, false);
  });
}

// ---------- plavecký stadion: vejčitá hala se zavěšenou sedlovou střechou
const PS = {A: [-345, -30], u: [.38, -.925], box: [-18, 14, -8, 18], at: [40], solid: []}, C = [-358, -43];
const R = a => 29.76 - 1.09 * Math.cos(a) - .77 * Math.sin(a) - 2.04 * Math.cos(2 * a) - 1.66 * Math.sin(2 * a) + .1 * Math.cos(3 * a) + .05 * Math.cos(4 * a) + .98 * Math.sin(4 * a);
const Z = (a, r) => { const x = r * Math.cos(a) / 30, y = r * Math.sin(a) / 30; return 9.652 + .807 * x + .196 * y + 5.157 * x * x + 5.929 * x * y - .913 * y * y + .142 * x * x * x - .123 * x * x * y + .119 * x * y * y + .103 * y * y * y; };
function pool(K) {
  const g = -1.8, N = 64, P = (a, r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)], A = i => i / N * Math.PI * 2;
  for (let i = 0; i < N; i++) {
    const a = A(i), b = A(i + 1), ra = R(a), rb = R(b), pt = (t, f, r, o) => [...P(t, r * f), Z(t, r * f) + (o || 0)];
    for (const [f, e] of [[1, .7], [.7, .38], [.38, 0]]) roof(K, f && e ? [pt(a, f, ra), pt(b, f, rb), pt(b, e, rb), pt(a, e, ra)] : [pt(a, f, ra), pt(b, f, rb), pt(a, 0, ra)], rf);
    // železobetonový věnec, podhled a prosklená stěna pod ním
    let L = K.frame(...P(a, ra), ...P(b, rb), 0); const ha = Z(a, ra), hb = Z(b, rb), T = .95; K.quad(K.w(0, 0, ha - T), K.w(L, 0, hb - T), K.w(L, 0, hb + .12), K.w(0, 0, ha + .12), K.n(0, 1, 0), wh);
    const o = 2.1, p = P(a, ra - o), q = P(b, rb - o), s = [K.w(0, 0, ha - T), K.w(L, 0, hb - T)]; L = K.frame(...p, ...q, 0); K.quad(s[0], s[1], K.w(L, 0, hb - T), K.w(0, 0, ha - T), K.n(0, 0, -1), con);
    const top = Math.min(ha, hb) - T - .1, y0 = .4, h = 2.7, n = Math.ceil((top - y0) / h - .15);
    face(K, L, y0, [], {c: con, k: 0, h0: g - 1.4}); K.box(-.03, L + .03, 0, .16, y0 - .14, y0, wh); K.quad(K.w(0, 0, top - .05), K.w(L, 0, top - .05), K.w(L, 0, hb - T), K.w(0, 0, ha - T), K.n(0, 1, 0), con);
    for (let j = 0; j < n; j++) K.glass(L / 2, y0 + j * h, L - .04, (j == n - 1 ? top - y0 - j * h : h) - .02, -.02, 6, (i * .37 + j * .21) % 1, 1);
    if (i % 2 == 0) K.box(-.17, .17, -.1, .5, g - 1, ha - T, lt);
    if (i % 3 == 0 && Z(a, ra) > 7.6) { K.frame(...P(a, ra - 2.6), ...P(b, rb - 2.6), 0); K.box(-.4, .4, -.4, .4, Z(a, ra - 2.6) - .1, Z(a, ra - 2.6) + .45, wh); }
  }
  // severní křídlo, nízký spojovací trakt a jižní hlava se šatnami
  const n = [[-347.3, -9.4], [-337.3, -5.2], [-349.5, 28.6], [-360.9, 24.1]]; block(K, n, g, 7.6, [[-1, 1.9], [2.2, 1.7], [5.1, 1.6]], {}); flat(K, n, 7.55, rf);
  const l = [[-332.2, -5], [-347.3, -9.4], [-353, -15.5], [-340, -40], [-333, -62], [-336.5, -66], [-330.4, -68.7], [-306.8, -66.8]]; block(K, l, g, 4.7, [[-1, 2.1], [2.1, 1.7]], {skip: [0, 1, 2, 3]});
  flat(K, [l[0], l[1], l[2], l[3]], 4.65, rf); flat(K, [l[0], l[3], l[4], l[7]], 4.65, rf); flat(K, [l[4], l[5], l[6], l[7]], 4.65, rf);
  const s = [[-330.4, -68.7], [-321.8, -90], [-303, -82.3], [-309, -67]]; block(K, s, g, 5.45, [[-1, 2.1], [2.1, 1.9]], {skip: [3]}); flat(K, s, 5.4, rf);
  // předsazená deska nad jižním a východním průčelím na sloupcích
  let L = K.frame(-320.8, -92.5, -296.6, -82.8, 0); K.box(0, L, -2.8, 0, 4.2, 4.7, wh); K.box(0, L, -2.8, 0, 1.25, 1.5, wh); for (let i = 0; i <= 6; i++) K.box(.1 + i * (L - .5) / 6, .4 + i * (L - .5) / 6, -.35, -.05, g - 1, 4.2, lt); for (const h of [2, 2.45]) K.box(0, L, -.18, -.12, h, h + .05, dk, M.SHEET, false);
  L = K.frame(-296.6, -82.8, -303.7, -65.5, 0); K.box(0, L, -.5, 0, 4.2, 4.7, wh); for (let i = 0; i <= 4; i++) K.box(.05 + i * (L - .4) / 4, .35 + i * (L - .4) / 4, -.35, -.05, g - 1, 4.2, lt);
  L = K.frame(-332.2, -5, -341.9, 18.8, 0); K.box(0, L, -.4, 0, .9, 1.35, wh); for (let i = 0; i <= 7; i++) K.box(i * (L - .3) / 7, .3 + i * (L - .3) / 7, -.35, -.05, g - 1, .9, lt);
  // vchod: bílá markýza a prosklené dveře na východní straně
  L = K.frame(-328.2, -14.7, -333.2, -2.6, 0); K.box(.6, L - .4, 0, 4.4, 1.35, 1.75, wh); for (const u of [1.2, L - 1.2]) K.box(u - .1, u + .1, 3.9, 4.1, g - .6, 1.35, dk, M.SHEET); for (let i = 0; i < 4; i++) K.glass(3 + i * 2, g + .05, 1.9, 2.5, .09, 6, .3 + i * .1, 1);
  // terasa na západě
  L = K.frame(-365.4, 21.5, -352.8, -9.5, 0); K.box(0, L, -4.6, 0, g - 1, 1.35, con); for (const h of [.5, 1]) K.box(0, L, -.12, -.07, 1.35 + h, 1.4 + h, dk, M.SHEET, false); for (let i = 0; i <= 14; i++) K.box(i * L / 14 - .03, i * L / 14 + .03, -.13, -.06, 1.35, 2.4, dk, M.SHEET, false);
  // točitý tobogan
  K.frame(0, 0, 1, 0, 0); const Y = hex(0xc9a238), E = hex(0xb5523c), t = [[-335.6, 66.2, 3.2], [-336.6, 69.5, 2.9]]; for (let i = 0; i <= 14; i++) { const a = -.1 - i / 14 * Math.PI * 2.1; t.push([-337.3 + 2.9 * Math.cos(a), 75 + 2.9 * Math.sin(a), 2.6 - i * .2]); } t.push([-333.5, 78.6, -.9]);
  for (let i = 0; i + 1 < t.length; i++) K.limb(t[i], t[i + 1], .5, .5, i % 4 < 2 ? Y : E, 0, 8); K.lathe(-337.3, 75, g - .5, [[.14, 0], [.14, 5], [0, 5]], 8, wh, 0); for (let i = 2; i < 16; i += 4) K.limb([-337.3, 75, t[i][2] - .4], [t[i][0], t[i][1], t[i][2] - .45], .06, .06, wh, 0, 4);
}

// ---------- hvězdárna a planetárium na Háječku
const HV = {A: [-271, -246], u: [.59, .81], box: [-19, 17, -16, 8], at: [30], solid: []};
function stars(K) {
  const g = -1.45, c = hex(0xbfbdb4), sv = hex(0xa9adb0), a = [[-288, -241], [-278.6, -247.9], [-272, -238.3], [-281.1, -231.7]], l = [[-274.5, -242.1], [-271.6, -244.2], [-267.9, -239.3], [-271.1, -237]], w = [[-270.8, -256.1], [-255.3, -234.8], [-261.2, -230.4], [-276.9, -251.6]];
  block(K, a, g, 7.4, [[-.4, 1.6], [2.9, 1.7], [5.2, 1.1]], {c, w: 3.2, gap: 1.5, t: 3, m: 2, sd: SD}); flat(K, a, 7.35, rf); block(K, l, g, 6.4, [[2.9, 1.7]], {c, skip: [1, 3], t: 3, sd: SD}); flat(K, l, 6.35, rf);
  block(K, w, g, 6.7, [[-.4, 1.7], [3.1, 1.9]], {c, w: 2.6, gap: .5, t: 3, sd: SD}); flat(K, w, 6.65, rf);
  // otočná kopule se štěrbinou
  K.frame(0, 0, 1, 0, 0); const x = -278.6, y = 237.5; K.lathe(x, y, 7.3, [[3.15, 0], [3.15, 1.9], [3.35, 1.95], [3.35, 2.15], [0, 2.15]], 28, c, 0); K.lathe(x, y, 9.4, Array.from({length: 9}, (_, i) => [3.2 * Math.cos(i / 8 * Math.PI / 2), 3.2 * Math.sin(i / 8 * Math.PI / 2)]), 28, sv, M.SHEET);
  for (let i = 0; i < 7; i++) { const p = i / 7 * 1.5, q = (i + 1) / 7 * 1.5; K.limb([x + 3.22 * Math.cos(p), y, 9.4 + 3.22 * Math.sin(p)], [x + 3.22 * Math.cos(q), y, 9.4 + 3.22 * Math.sin(q)], .16, .16, dk, M.SHEET, 5); }
  // válec planetária
  const u = -277.3, v = 260.3; K.lathe(u, v, g - 1, [[4.6, 0], [4.6, 1.4]], 32, pl, 0); K.lathe(u, v, g + .4, [[4.55, 0], [4.55, 6.9], [4.75, 6.95], [4.75, 7.4], [4.45, 7.4], [4.45, 7.25], [0, 7.45]], 32, c, 0); K.box(-280, -274.6, 251.6, 256.6, g - 1, 2.9, c);
}

// ---------- plovoucí domky u břehu Malše
const PD = {A: [-223.9, 36], u: [.425, -.905], box: [-4, 43, -4, 4], at: [0, 10, 20, 30], solid: []};
function floats(K) {
  const W = -2.68, ux = .425, uy = -.905; [[-223.95, 36], [-218.95, 25.25], [-213.75, 14.3], [-208.6, 3.05]].forEach(([x, y], i) => {
    // rám běží k severu, venku je vpravo (řeka), břeh je na záporné straně
    K.frame(x + ux * 4, y + uy * 4, x - ux * 4, y - uy * 4, 0); const c = [0x7b6248, 0x6d6f6c, 0x82684a, 0x5f5144].map(v => hex(v))[i], wd = hex(0x77705f), z = W + .56;
    for (const d of [-1.7, 1.7]) K.box(.1, 7.9, d - .45, d + .45, W - .3, z - .12, dk, M.SHEET); K.box(0, 8, -2.5, 2.5, z - .14, z, wd, M.WOOD);
    // stěny z prken, dveře a okno k břehu, okna k vodě
    const p = [[1.1, -1.6], [6.9, -1.6], [6.9, 1.6], [1.1, 1.6]], f = {...K.f}, at = ([u, d]) => [f.ax + f.ux * u + f.nx * d, f.ay + f.uy * u + f.ny * d], H = z + 2.35 + (i % 2) * .15;
    [[1, 0], [0, 3], [3, 2], [2, 1]].forEach(([a, b], s) => { const A = at(p[a]), B = at(p[b]), L = Math.hypot(A[0] - B[0], A[1] - B[1]), q = s == 0 || s == 2 ? [{u: 1.2, y: z + .95, w: 1.1, h: .9, t: 0, m: 1}, ...(s ? [{u: 3.9, y: z + .95, w: 1.5, h: .9, t: 0, m: 1}] : [])] : []; K.frame(...A, ...B, 0); face(K, L, H, q, {c, k: M.WOOD, h0: z - .1, dp: -.08}); if (!s) { K.box(3.5, 4.45, 0, .05, z, z + 2, hex(0x4a4f4c), M.WOOD); K.box(4.27, 4.33, .05, .12, z + .95, z + 1.05, lt, M.SHEET); } for (const e of [0, L]) K.box(e - .07, e + .07, -.05, .05, z, H, wd, M.WOOD); });
    Object.assign(K.f, f); K.box(.75, 7.25, -2, 2, H, H + .14, rf, M.SHEET); K.box(.7, 7.3, -2.05, 2.05, H - .06, H + .04, wd, M.WOOD);
    // zábradlí k vodě, kůly a lávka na břeh
    for (const u of [.1, 2.7, 5.3, 7.9]) K.box(u - .04, u + .04, 2.36, 2.44, z, z + 1, wd, M.WOOD, false); for (const h of [.5, .95]) K.box(.1, 7.9, 2.37, 2.43, z + h, z + h + .06, wd, M.WOOD, false);
    for (const u of [-.1, 8.1]) K.lathe(u, -2.3, W - 1.5, [[.11, 0], [.11, 3.4], [0, 3.45]], 7, wd, M.WOOD); slope(K, [[3, -2.4, z + .03], [4.1, -2.4, z + .03], [4.1, -7, -1.6], [3, -7, -1.6]], wd, M.WOOD);
  });
}

// ---------- Gymnázium Česká: nízká plechová střecha, střední nástavba nad nábřežím a vikýře do dvora
const GY = {A: [-170, 8], u: [1, 0], box: [1, 0, 1, 0], at: [0], solid: []};
function gym(K) {
  const h = 18.72, t = 20.5, e = p => [...p, h], r = p => [...p, t], R0 = r([-187, 37.8]), R1 = r([-168.7, -6]), R2 = r([-145.1, -9.8]), R3 = r([-143, .5]), R4 = r([-146.8, -18]), c = hex(0x5d6265);
  const a = e([-194.6, 39.6]), b = e([-174, -11.8]), d = e([-182.6, 44.5]), f = e([-164.3, -.2]), i = e([-152.4, -16.2]), j = e([-149.8, -3.9]), k = e([-148.2, 6.5]), l = e([-136.4, 3.4]), m = e([-141.5, -22.9]), n = e([-153.7, -22.2]);
  for (const q of [[a, b, R1, R0], [d, a, R0], [f, d, R0, R1], [b, i, R2, R1], [j, f, R1, R2], [k, j, R2, R3], [l, k, R3], [m, l, R3, R4], [n, m, R4], [i, n, R4, R2]]) roof(K, q, c, M.SEAM);
  // nástavba
  const w = hex(0xa9b096), p = [[-188.3, 22.6], [-181.6, 6.2], [-173.3, 9.6], [-180, 26]]; block(K, p, 19, 21.6, [[19.6, 1.3]], {c: w, w: 2.4, gap: 1.2, t: 3, m: 2, sd: SD, base: null, cap: lt});
  const L = K.frame(...p[0], ...p[1], 0); for (const q of [[[-.4, .4, 21.7], [L + .4, .4, 21.7], [L - 2.6, -2.8, 23.9], [2.6, -2.8, 23.9]], [[-.4, -9.4, 21.7], [L + .4, -9.4, 21.7], [L - 2.6, -6.2, 23.9], [2.6, -6.2, 23.9]], [[-.4, .4, 21.7], [2.6, -2.8, 23.9], [2.6, -6.2, 23.9], [-.4, -9.4, 21.7]], [[L + .4, .4, 21.7], [L - 2.6, -2.8, 23.9], [L - 2.6, -6.2, 23.9], [L + .4, -9.4, 21.7]], [[2.6, -2.8, 23.9], [L - 2.6, -2.8, 23.9], [L - 2.6, -6.2, 23.9], [2.6, -6.2, 23.9]]]) slope(K, q, c, M.SEAM);
  for (const [x, y, X, Y, n] of [[-164.3, -.2, -182.6, 44.5, 14], [-141.5, -22.9, -136.4, 3.4, 9]]) { const L = K.frame(x, y, X, Y, 0); for (let i = 0; i < n; i++) { const u = (i + .8) * L / (n + .6); K.box(u - .65, u + .65, -3.2, -.7, h, h + 1.65, c, M.SHEET); K.box(u - .75, u + .75, -3.3, -.55, h + 1.65, h + 1.75, c, M.SHEET); K.glass(u, h + .4, 1, 1.1, -.68, 0, i * .37 % 1, 1); } }
}

// ---------- hradební zeď mezi nábřežím Malše a zahradami: průběh podle snímku, výška z výškopisu, omítka odhad
const HZ = [[[-159.2, -76.3], [-168.7, -80], [-167.9, -84.6], [-164.2, -104.2], [-163, -121.8]], [[-159.2, -128.4], [-156.2, -144.2], [-152.5, -165], [-150, -172.9], [-143.3, -189.6], [-135.8, -201.7], [-127.5, -207.5]]];
const zed = HZ.flatMap(p => p.slice(1).map((b, i) => {
  const a = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 18), S = {A: a, u: [(b[0] - a[0]) / L, (b[1] - a[1]) / L], box: [1, 0, 1, 0], at: [L / 2], solid: Array.from({length: n}, (_, j) => [L * j / n, L * (j + 1) / n, -.35, .35])};
  return [S, K => {
    K.frame(...a, ...b, 0); const H = 1.55, c = hex(0xa39a89), t = hex(0x93543d); K.box(-.25, L + .25, -.3, .3, -3, H, c); K.box(-.28, L + .28, -.34, .34, -3, -.95, hex(0x7d776b), M.STONE);
    for (const e of [-1, 1]) slope(K, [[-.3, e * .62, H - .06], [L + .3, e * .62, H - .06], [L + .3, 0, H + .42], [-.3, 0, H + .42]], t, M.TILE); for (const e of [-1, 1]) K.box(-.28, L + .28, e * .5 - .1, e * .5 + .1, H - .12, H - .03, t); K.box(-.3, L + .3, -.1, .1, H + .36, H + .47, t);
    for (const u of [-.3, L + .3]) K.tri(K.w(u, -.6, H - .06), K.w(u, .6, H - .06), K.w(u, 0, H + .42), K.n(u < 0 ? -1 : 1, 0, 0), t);
  }];
}));

export default [[PS, pool], [HV, stars], [PD, floats], [GY, gym], ...zed];
