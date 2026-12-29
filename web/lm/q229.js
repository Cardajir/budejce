// Retail park Okružní a okolí Generála Píky. Místo, půdorys a výšky jsou z mapy, z leteckého snímku a podle délky stínů;
// podoba průčelí, vrata, vybavení dvora a předzahrádky jsou odhad.
import {M, hex, slope, text, face, xy} from '../kit.js';

const AN = hex(0x34383c), LG = hex(0xc6c9ca), GR = hex(0x8a8f92), ZN = hex(0xa2a7a9), DK = hex(0x1f2224), CO = hex(0x9c9a94), WD = hex(0x857257), RD = hex(0x9c2b25), YE = hex(0xb8962a), WH = hex(0xcfd0cd), BL = hex(0x1d4f8c);
// písmena, která sada v square.js nemá
const MORE = {B: [[0, 0, 0, 1], [0, 0, .8, 0], [.8, 0, 1, .25], [1, .25, .8, .5], [0, .5, .8, .5], [.8, .5, .95, .75], [.95, .75, .8, 1], [0, 1, .8, 1]], 'Ž': [[0, 1, 1, 1], [1, 1, 0, 0], [0, 0, 1, 0], [.25, 1.42, .5, 1.16], [.75, 1.42, .5, 1.16]]};
function txt(K, u, h, s, str, d, col) {   // jen líc písmen, bez bočních stěn
  const w = s * .62, p = s * .92, e = s * .08, put = c => K.quad(...c.map(q => K.w(q[0], d + .04, q[1])), K.n(0, 1, 0), col); let x = u - (str.length * p - (p - w)) / 2;
  for (const ch of str) { if (MORE[ch]) for (const [a, b, c, f] of MORE[ch]) { const A = [x + a * w, h + b * s], B = [x + c * w, h + f * s], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / l * e, (B[0] - A[0]) / l * e]; put([[A[0] + n[0], A[1] + n[1]], [B[0] + n[0], B[1] + n[1]], [B[0] - n[0], B[1] - n[1]], [A[0] - n[0], A[1] - n[1]]]); } else text({prism: put}, x + w / 2, h, s, ch, d, col); x += p; }
}
const rails = (K, a, b, d, H, c) => { const n = Math.max(1, Math.round((b - a) / 2.5)); for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; K.box(u - .03, u + .03, d - .03, d + .03, -.2, H, c, M.SHEET); } for (let h = .12; h < H; h += .3) K.box(a, b, d - .012, d + .012, h, h + .03, c, M.SHEET); };
const pallet = (K, u, d, n, g) => { for (let i = 0; i < n; i++) { const y = i * .145; K.box(u - .6, u + .6, d - .4, d + .4, y + .1, y + .135, WD, M.WOOD); if (n > 2) K.box(u - .52, u + .52, d - .32, d + .32, y, y + .1, DK); else for (const e of [-.34, 0, .34]) K.box(u - .58, u + .58, d + e - .05, d + e + .05, y, y + .1, WD, M.WOOD); } if (g) K.box(u - .56, u + .56, d - .37, d + .37, n * .145, n * .145 + g, wrap(u)); };
const wrap = u => Math.abs(Math.round(u)) % 3 ? hex(0xb4b3ab) : hex(0x6f7f8a);
// klec na kolečkách ze zásobování
const cage = (K, u, d) => { K.box(u - .4, u + .4, d - .35, d + .35, .14, .19, GR, M.SHEET); for (const a of [-.4, .4]) { for (const b of [-.35, .35]) K.box(u + a - .015, u + a + .015, d + b - .015, d + b + .015, 0, 1.75, ZN, M.SHEET); for (let h = .35; h < 1.8; h += .28) K.box(u + a - .008, u + a + .008, d - .35, d + .35, h, h + .02, ZN, M.SHEET); } K.box(u - .36, u + .36, d - .32, d + .32, .19, .7 + (Math.abs(u) * 7 % 1) * .7, hex(0x8c7452)); };

// ---------- průčelí k parkovišti: orámované jednotky za nápisy obchodů, u sebe podle jejich polohy v mapě
const PA = {A: [1092.1, 2292.4], u: [.1024, .9947], box: [0, .01, 0, .01], at: [10, 60, 115], solid: []};
const PB = {A: [1105, 2417.7], u: [.9947, -.1026], box: [0, .01, 0, .01], at: [8, 20, 34], solid: []};
const unit = (K, a, b, top, c) => { K.box(a, a + .5, 0, .34, -.1, top, c, M.SHEET); K.box(b - .5, b, 0, .34, -.1, top, c, M.SHEET); K.box(a, b, -.4, .34, top - .42, top, c, M.SHEET); K.box(a, b, -.4, -.02, 6.5, top - .42, GR, M.SHEET, false); K.box(a + .5, b - .5, 0, .1, 3.25, top - .42, c === LG ? AN : LG, M.SHEET); K.box(a + .5, b - .5, 0, 1.35, 3.02, 3.2, AN, M.SHEET); };
function front(K, z) {
  K.frame(...PA.A, ...xy(PA, 1, 0), z); [[1.5, 33.5, 8.2, AN], [43.6, 52.6, 7.4, LG], [52.9, 57.7, 7.4, AN], [77, 98.5, 8.2, AN], [99.3, 116, 7.6, LG]].forEach(q => unit(K, ...q));
}
function wing(K, z) { K.frame(...PB.A, ...xy(PB, 1, 0), z); unit(K, 4.2, 14.4, 7.6, AN); unit(K, 14.9, 22.4, 7.3, LG); unit(K, 22.9, 31, 7.6, AN); unit(K, 31.3, 39.6, 7.3, LG); }

// ---------- zadní strana: vrata zásobování, únikové dveře, klece, palety a lis na papír; domky a bouda přes cestu (gone) na leteckém snímku nestojí
const RE = {A: [1066.8, 2453.2], u: [-.1061, -.9944], box: [-16, 3, 12, 30], gone: [[1041.7, 2468.5], [1050.6, 2468], [1051.7, 2454.6]], at: [12, 78, 140], solid: [[20.2, 26.4, .2, 2.5], [60, 63, .1, 1], [96, 99.6, .1, 1.3], [131, 134.6, .1, 1]]};
function rear(K, z) {
  K.frame(...RE.A, ...xy(RE, 1, 0), z);
  for (const [i, u] of [11, 47, 53, 88, 122, 142].entries()) {
    K.box(u - 2.1, u + 2.1, 0, .16, -.1, 4.3, LG, M.SHEET); K.box(u - 1.6, u + 1.6, .16, .2, 0, 3.4, i % 2 ? GR : ZN, M.SHEET); for (let h = .55; h < 3.3; h += .56) K.box(u - 1.6, u + 1.6, .2, .215, h, h + .03, AN); K.box(u - .5, u + .5, .2, .22, 1.75, 2.05, DK);
    K.box(u - 1.8, u - 1.6, .16, .34, 0, 3.6, DK); K.box(u + 1.6, u + 1.8, .16, .34, 0, 3.6, DK); K.box(u - 1.8, u + 1.8, .16, .34, 3.4, 3.62, DK); K.box(u - 2.5, u + 2.5, 0, 2.2, 4.1, 4.28, GR, M.SHEET); K.box(u - .5, u + .5, 1.3, 1.45, 4.02, 4.1, WH, M.LAMP);
    for (const e of [-2.2, 2.2]) { K.lathe(u + e, .9, -.1, [[.08, 0], [.08, 1.05], [0, 1.08]], 8, YE, 0); K.lathe(u + e, .9, .45, [[.084, 0], [.084, .2]], 8, DK, 0); }
    const v = u + 4.1; K.box(v - .62, v + .62, 0, .08, -.1, 2.3, LG, M.SHEET); K.box(v - .5, v + .5, .08, .12, .02, 2.15, AN, M.SHEET); K.box(v + .28, v + .4, .12, .17, 1.02, 1.07, ZN, M.SHEET); K.box(v - .7, v + .7, 0, .9, -.1, .02, CO, M.STONE); K.box(v - .13, v + .13, 0, .18, 2.45, 2.6, WH, M.LAMP);
  }
  // lis na papír s kontejnerem
  K.box(20.3, 26.3, .3, 2.4, .2, 2.35, hex(0x3d5a4a), M.SHEET); for (let u = 20.6; u < 26; u += .75) K.box(u, u + .1, 2.4, 2.48, .25, 2.3, hex(0x34503f), M.SHEET); for (const u of [20.7, 25.7]) K.box(u - .12, u + .12, .4, 2.3, 0, .2, DK); K.box(26.3, 27.6, .6, 2.1, .1, 1.45, YE, M.SHEET);
  for (const u of [60.4, 61.4, 62.4]) cage(K, u, .55); for (const [u, n, g] of [[96.7, 9, 0], [98.2, 1, .9], [131.7, 1, 1], [133.2, 12, 0]]) pallet(K, u, .6, n, g);
}

// ---------- venkovní sklad za jižním štítem: oplocená plocha s paletami (podle snímku je tam vyskládané zboží)
const YD = {A: [1079.5, 2280.5], u: [.78, .626], box: [0, .01, 0, .01], at: [1, 5, 9], solid: [[0, 11, -.08, .08], [-.08, .08, -5.5, 0], [1, 10.2, -4.2, -1]]};
function yard(K, z) {
  K.frame(...YD.A, ...xy(YD, 1, 0), z); rails(K, 0, 11, 0, 2, ZN); K.frame(...YD.A, ...xy(YD, 0, -1), z); rails(K, 0, 5.5, 0, 2, ZN); K.frame(...YD.A, ...xy(YD, 1, 0), z);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) if ((i * 7 + r * 5) % 6) pallet(K, 1.8 + i * 1.5, -1.6 - r * 2.3, (i + r) % 4 ? 1 : 8, (i + r) % 4 ? .5 + (i * 3 + r) % 4 * .22 : 0);
}

// ---------- pylon retail parku: trojboký, poloha, šířka a výška podle stínu na snímku; bouda u silnice (gone) tam není
const TO = {A: [1112.4, 2326.7], u: [.832, .555], box: [17, 20, 17, 21], gone: [[1138.4, 2321.3]], at: [1, 3], solid: [[.2, 4.8, -4, 0]]};
function pylon(K, z) {
  const S = 5, H = 20, P = [[0, 0], [S, 0], [S / 2, -S * .866]];
  for (let i = 0; i < 3; i++) {
    const L = K.frame(...xy(TO, ...P[i]), ...xy(TO, ...P[(i + 1) % 3]), z); K.box(0, L, -.1, 0, 4.2, H, LG, M.SHEET); for (const a of [0, L - .34]) K.box(a, a + .34, -.34, .06, -.4, H + .15, AN, M.SHEET); K.box(0, L, -.1, .06, H - .1, H + .15, AN, M.SHEET); K.box(-.2, L + .2, -.4, .2, -.4, .3, CO, M.STONE);
    K.box(.34, L - .34, 0, .08, 16.1, 19.6, hex(0x2c4a60), M.SHEET); txt(K, L / 2, 18.3, .42, 'RETAIL PARK', .08, WH); txt(K, L / 2, 16.75, .62, 'OKRUŽNÍ', .08, WH);
    [[BL, 'LIDL', YE, .95], [RD, 'NKD', WH, .95], [WH, 'DM', BL, .95], [hex(0x3f5b45), 'SUPER ZOO', WH, .43]].forEach(([c, s, t, h], j) => { const y = 13.4 - j * 2.6; K.box(.5, L - .5, 0, .08, y, y + 2.3, c, M.SHEET); txt(K, L / 2, y + 1.15 - h / 2, h, s, .08, t); });
  }
}

// ---------- Burger King: červený lem střechy je ze snímku, okna, obklad a předzahrádka odhad
const BK = {A: [1209.4, 2389.2], u: [.8266, .5627], box: [2, 18, -11, -2], at: [0, 10, 20], solid: [[-5.2, -1, -8.6, -1], [8.4, 14.8, 7.3, 7.7]]};
function burger(K, z) {
  K.glass = (...a) => Object.getPrototypeOf(K).glass.call(K, ...a.slice(0, 8), 2);   // za sklem je restaurace
  const E = 4.7, br = hex(0x4c3a2e), wl = hex(0xb9b2a4), F = (a, b, c, d) => K.frame(...xy(BK, a, b), ...xy(BK, c, d), z), P = [[0, 0], [20.1, 0], [20.1, -10.3], [12.7, -10.3], [12.7, -12.3], [0, -12.3], [0, 0]];
  const W = [[1.7, 4.1, 6.5, 8.9, 11.3], [], [], [3.2], [], [2, 4.6, 7.2, 10]].map((l, i) => l.map(u => ({u, y: i == 3 ? 1 : .55, w: i == 3 ? 1.5 : 2, h: i == 3 ? 1.3 : 2.35, t: 1, m: 1})));
  for (let i = 0; i < 6; i++) {
    const L = F(...P[i], ...P[i + 1]), q = W[i]; face(K, L, E, q, {c: i == 0 || i == 5 ? wl : hex(0xa9a397), k: 0, rev: AN, h0: -.8, dp: -.2}); K.box(-.05, L + .05, -.35, .05, -.8, .3, DK, M.STONE); K.box(-.12, L + .12, -.45, .14, E - .35, E + .55, RD, M.SHEET); K.box(-.12, L + .12, .14, .17, E - .43, E - .35, YE, M.LAMP);
    if (i == 0) { for (let u = 13.1; u < 19.9; u += .24) K.box(u, u + .15, 0, .06, .3, E - .45, br, M.WOOD); txt(K, 6.4, 3.45, .62, 'BURGER KING', .02, RD); for (const u of [15, 18]) { K.box(u - .5, u + .5, .06, .1, .05, 2.2, GR, M.SHEET); } }
    if (i == 5) { txt(K, 6.15, 3.45, .62, 'BURGER KING', .02, RD); K.box(8.7, 11.3, 0, 1.4, 3, 3.18, RD, M.SHEET); for (const a of [9.45, 10.55]) K.glass(a, .05, 1, 2.35, .03, 1, .4, 1), K.box(a - .54, a - .46, .03, .1, .05, 2.4, AN, M.SHEET), K.box(a - .5, a + .54, .03, .1, 2.34, 2.42, AN, M.SHEET), K.box(a + .3, a + .34, .1, .14, .9, 1.5, ZN, M.SHEET); }
    if (i == 1) txt(K, L / 2, 3.2, .66, 'BURGER KING', .02, RD);
    if (i == 4) { K.box(7.9, 10.3, .02, .6, .6, 2.9, AN, M.SHEET); K.glass(9.1, 1.05, 1.7, 1.4, .62, 1, .3, 1); K.box(7.7, 10.5, 0, 1.3, 2.95, 3.12, RD, M.SHEET); }
  }
  F(0, 0, 1, 0); const rf = hex(0x8f918e); for (const [a, b, c, d] of [[0, 20.1, -10.3, 0], [0, 12.7, -12.3, -10.3]]) K.quad(K.w(a, c, E), K.w(b, c, E), K.w(b, d, E), K.w(a, d, E), K.n(0, 0, 1), rf);
  for (const [u, d, w, l, h] of [[7, -5, 1.1, 1.6, 1.1], [10.2, -6.4, .8, .8, .9], [12.4, -4.2, 1.2, .9, 1.3], [15.4, -6, 1, 1.4, 1], [9.4, -3, .5, .5, .8]]) { K.box(u - w, u + w, d - l / 2, d + l / 2, E + .1, E + h, ZN, M.SHEET); K.lathe(u, d, E + h, [[l * .32, 0], [l * .32, .1], [0, .1]], 10, AN, 0); }
  // předzahrádka u vchodu a objednávkové tabule u výdeje do auta
  for (const [u, d] of [[-2.2, -2.2], [-4.3, -3.6], [-2.2, -5], [-4.3, -6.6]]) { K.box(u - .4, u + .4, d - .75, d + .75, .72, .77, WD, M.WOOD); for (const e of [-.62, .62]) K.box(u + e - .14, u + e + .14, d - .75, d + .75, .42, .46, WD, M.WOOD); for (const g of [-.5, .5]) K.box(u - .65, u + .65, d + g - .03, d + g + .03, 0, .42, AN, M.SHEET), K.box(u - .04, u + .04, d + g - .03, d + g + .03, .42, .72, AN, M.SHEET); }
  rails(K, -5.4, -.9, -.6, .95, AN);
  F(16, 7.5, 0, 7.5); for (const u of [2.2, 5.8]) { K.box(u - 1.2, u + 1.2, -.12, .1, .75, 2.35, AN, M.SHEET); for (let i = 0; i < 3; i++) K.box(u - 1.1 + i * .75, u - .42 + i * .75, .1, .12, .85, 2.25, hex([0xa89a80, 0x9c6a48, 0xb0a894][i]), M.LAMP); for (const e of [-.8, .8]) K.box(u + e - .06, u + e + .06, -.06, .06, -.3, .75, AN, M.SHEET); } K.box(10.2, 10.35, -.08, .08, -.3, 3, AN, M.SHEET); K.box(10.2, 10.35, .08, 4.6, 2.75, 2.95, YE, M.SHEET); delete K.glass;
}

// ---------- dvoupodlažní kanceláře v oblouku ulice: podle snímku plochá střecha a vyšší východní část
const OF = {A: [1019, 2488.1], u: [1, 0], box: [4, 34, -20, -2], at: [2, 20, 36], solid: []};
function office(K, z) {
  const w = hex(0xb4b5b0), c2 = hex(0x7f878b), F = (a, b, c, d) => K.frame(...xy(OF, a, b), ...xy(OF, c, d), z), blk = (a, b, c, d, H, col, f) => [[a, d, b, d], [b, d, b, c], [b, c, a, c], [a, c, a, d]].forEach((p, i) => { const L = F(...p), n = Math.max(1, Math.floor(L / 3)), q = []; for (let r = 0; r < f; r++) for (let k = 0; k < n; k++) if (!(r == 0 && f == 2 && i == 3)) q.push({u: (k + .5) * L / n, y: .95 + r * 3.4, w: 1.9, h: 1.55, m: 2}); face(K, L, H, q, {c: col, k: 0, rev: AN, h0: -.8, dp: -.18}); K.box(-.06, L + .06, -.3, .07, H - .02, H + .4, c2, M.SHEET); K.box(-.03, L + .03, -.2, .04, -.8, .35, GR, M.STONE); });
  const top = (a, b, c, d, H) => { F(0, 0, 1, 0); K.quad(K.w(a, c, H), K.w(b, c, H), K.w(b, d, H), K.w(a, d, H), K.n(0, 0, 1), hex(0x9a9b97)); };
  blk(0, 22, -21.5, 0, 3.7, w, 1); top(0, 22, -21.5, 0, 3.75); blk(16, 37.8, -16.5, -3.4, 7.1, w, 2); top(16, 37.8, -16.5, -3.4, 7.1); K.box(10, 11.8, -16, -5, 3.75, 4.35, hex(0xb9c2c4), M.SHEET); F(16, -3.4, 37.8, -3.4); K.box(8.3, 11.3, 0, 1.6, 2.85, 3.05, AN, M.SHEET);
}

// ---------- fotovoltaika na střeše velké haly (podle snímku), panely po řadách
const PV = {A: [1230.5, 2532.4], u: [-.4965, -.868], box: [0, .01, 0, .01], at: [0], solid: []};
function solar(K) { const c = hex(0x141a2a), h = 18.55; K.frame(...PV.A, ...xy(PV, 1, 0), h); for (const o of [0, 21.9]) for (const s of [0, 10.8]) for (let r = 0; r < 6; r++) { const u = s + r * 1.65, a = o + .2, b = o + 18; slope(K, [[u, a, .12], [u, b, .12], [u + 1.45, b, .4], [u + 1.45, a, .4]], c, M.SHEET); K.quad(K.w(u + 1.46, a, 0), K.w(u + 1.46, b, 0), K.w(u + 1.46, b, .4), K.w(u + 1.46, a, .4), K.n(1, 0, 0), GR, M.SHEET); } }

export default [[PA, front], [PB, wing], [RE, rear], [YD, yard], [TO, pylon], [BK, burger], [OF, office], [PV, solar]];
