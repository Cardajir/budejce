// Sokolský ostrov: Zátkova vila s přístřeškem a tabulí, sokolovna a krytá tribuna atletického stadionu, podle fotografií
import {M, hex, mix, rect, slope, xy, site, along, text} from '../kit.js';

const white = hex(0xc6c3b8), frame = hex(0xc9c8c4), dark = hex(0x2e3033), ledge = hex(0x4a4a4a), tar = hex(0x8b8984), brown = hex(0x6d4a41), rose = hex(0xb3a096), blue = hex(0x2a4a94), steel = hex(0x74797e), conc = hex(0x96938b), door = hex(0x3b2c22);

// tenké díly: jen čelní plocha, nebo čelo a vršek
const flat = (K, u0, u1, d, h0, h1, c, k = 0) => K.quad(K.w(u0, d, h0), K.w(u1, d, h0), K.w(u1, d, h1), K.w(u0, d, h1), K.n(0, 1, 0), c, k);
const lip = (K, u0, u1, d0, d1, h0, h1, c, k = 0) => { flat(K, u0, u1, d1, h0, h1, c, k); K.quad(K.w(u0, d0, h1), K.w(u1, d0, h1), K.w(u1, d1, h1), K.w(u0, d1, h1), K.n(0, 0, 1), c, k); };
// šikmý prut jako oboustranný pásek; o = osa, ve které má šířku (0 podél, 2 svisle), n = kam je lícem
const bar = (K, a, b, r, o, n, c) => { const p = (q, e) => K.w(...q.map((v, i) => i == o ? v + e * r : v)); for (const e of [-1, 1]) K.quad(p(a, -1), p(b, -1), p(b, 1), p(a, 1), K.n(...n.map(v => v * e)), c, M.SHEET); };
// zeď s okny dělenými na nx × ny tabulek; t druh skla, f barva příček
function wall(K, L, H, ws, c, {h0 = -1.5, k = 0, dp = -.22, f = frame} = {}) {
  if (dp && ws.length) K.prism([[0, h0], [L, h0], [L, H], [0, H]], ws.map(q => rect(q.u, q.y, q.w, q.h)), dp, 0, c, k); else flat(K, 0, L, 0, h0, H, c, k);
  ws.forEach((q, i) => panes(K, q, dp + .06, f, i));
}
function panes(K, {u, y, w, h, nx = 1, ny = 1, t = 0, m = 0, sill = 1}, d, f, s = 0) {
  K.glass(u, y - .03, w + .06, h + .06, d, t, (s * .377 + w * .13) % 1, m); const a = u - w / 2, b = .055;
  for (let i = 1; i < nx; i++) flat(K, a + w * i / nx - b, a + w * i / nx + b, d + .07, y, y + h, f);
  for (let i = 1; i < ny; i++) flat(K, a, a + w, d + .06, y + h * i / ny - b, y + h * i / ny + b, f);
  if (sill) lip(K, a - .08, a + w + .08, 0, .1, y - .09, y - .01, ledge, M.SHEET);
}
// kvádr budovy (okna mimo průčelí bez ostění): ws = okna pro čtyři strany (vpředu, strana většího u, vzadu, strana menšího u), nahoře plochá střecha s atikou
function block(K, F, [a, b, c, d], H, ws, col, o = {}) {
  along(F, [[a, d], [b, d], [b, c], [a, c], [a, d]], (l, i) => { if (!o.skip?.includes(i)) wall(K, l, H, ws[i] || [], col, i && !o.f ? {...o, dp: 0} : o); });
  F(0, 0, 1, 0); const w = .3, g = .02; if (o.eave == null) { K.box(a + .02, b - .02, c + .02, d - .02, H - .5, H - .3, tar, M.SHEET); for (const e of [[a - g, b + g, d - w, d + g], [a - g, b + g, c - g, c + w], [a - g, a + w, c + w, d - w], [b - w, b + g, c + w, d - w]]) K.box(...e, H - .5, H + .06, mix(col, ledge, .25), 0, false); }
}
const row = (us, y, w, h, nx, ny, t = 0) => us.map(u => ({u, y, w, h, nx, ny, t}));

// ---------- Zátkova vila: kvádry s přesahujícími deskami střech, schodišťový rizalit se sklobetonem, kruhová stříška nad schody
const V = {A: [-433, 313], u: [-.994, -.105], box: [1, 26, -25, 20], at: [6, 12, 25], solid: []};
const plaster = hex(0xc9bfac), plinth = hex(0x75716b), fascia = hex(0xcfc5b0), canopy = hex(0x716d68), stone = hex(0x9d9a92), wood = hex(0x6a4c33);
// hmota vily: zdi od h0, deska střechy s přesahem e
function mass(K, F, r, H, ws, {h0 = -1.5, e = .6, skip = []} = {}) {
  block(K, F, r, H, ws, plaster, {h0, eave: 1, skip, f: dark, dp: -.18}); const [a, b, c, d] = r;
  K.box(a - e, b + e, c - e, d + e, H, H + .32, fascia); K.box(a - e + .1, b + e - .1, c - e + .1, d + e - .1, H + .32, H + .37, tar, M.SHEET, false); K.box(a - e - .03, b + e + .03, d + e, d + e + .04, H + .26, H + .36, ledge, M.SHEET, false);
}
function villa(K, z) {
  const F = site(K, V, z), D = (u, y, w, h, nx = 1, ny = 1) => ({u, y, w, h, nx, ny, t: 5});
  // východní dvoupodlažní křídlo a za ním jižní část
  mass(K, F, [8.3, 18, -4, .9], 8.95, [[D(7.8, 5.6, 3.6, 1.55, 5), D(8.2, 1.7, 1.2, 1.1)], , , [D(2.5, 5.6, 1.6, 1.5, 2)]], {skip: [1, 2]});
  mass(K, F, [6.2, 13.2, -11.6, -4], 9.1, [[], , , [D(1.6, 5.6, 1.6, 1.5, 2), D(5.4, 5.6, 1.6, 1.5, 2), D(1.6, 1.9, 1.6, 1.6, 2), D(5.4, 1.9, 1.6, 1.6, 2)]], {skip: [1, 2]});
  mass(K, F, [8.8, 24.4, -16.1, -11.5], 9, [[], [], [D(3, 5.6, 2.2, 1.6, 3), D(8, 5.6, 2.2, 1.6, 3), D(13, 5.6, 2.2, 1.6, 3), D(4, 1.7, 3, 2.2, 3), D(11, 1.7, 3, 2.2, 3)], [D(2.3, 5.6, 1.6, 1.5, 2)]]);
  // třetí podlaží s pásem oken a rizalit schodiště ve stejné výšce
  mass(K, F, [12.9, 20.4, -3.4, .5], 11.65, [[D(2.9, 9.55, 3.9, 1.45, 4)], [], , []], {h0: 8.6, skip: [2]});
  const T = 2.05; K.box(18, 21, .2, T - .2, 11.2, 11.64, plaster); K.box(17.6, 21.6, .9, T + .55, 11.65, 11.97, fascia); K.box(17.7, 21.5, 1, T + .45, 11.97, 12.02, tar, M.SHEET, false); K.box(17.57, 21.63, T + .55, T + .59, 11.91, 12.01, ledge, M.SHEET, false);
  F(18, T, 21, T); wall(K, 3, 11.65, [{u: 1.5, y: 4.1, w: 1.35, h: 6.2, t: 3, sill: 0}, {u: 1.35, y: 1.75, w: 1.35, h: .85, nx: 2, t: 5}], plaster, {f: dark}); for (let i = 1; i < 5; i++) flat(K, .82 + i * .27, .85 + i * .27, -.1, 4.1, 10.3, steel); for (let i = 1; i < 23; i++) flat(K, .82, 2.18, -.1, 4.1 + i * .27, 4.13 + i * .27, steel); K.box(.82, 2.18, -.2, -.05, 7.1, 7.28, stone);
  F(21, T, 21, .3); wall(K, T - .3, 11.65, [], plaster); F(18, .9, 18, T); wall(K, T - .9, 11.65, [], plaster);
  // západní kvádr nad vchodem
  mass(K, F, [21, 23.6, -4.2, .3], 8.9, [[{u: .95, y: 1.2, w: 1.15, h: 2.25, t: 2, m: 1, sill: 0}, D(2.1, 2.5, .3, .5)], [D(1.9, 5.5, 1.25, 1.6, 2, 2), D(3, 2.8, .7, .75, 2), D(2.4, .15, .7, .6, 2)], , []], {skip: [2, 3]});
  // hlavní hmota se třemi podlažími a vysokým schodišťovým oknem k západu
  mass(K, F, [13.7, 23.6, -11.5, -4], 13.15, [[], [{u: 1.9, y: 2.2, w: 1.55, h: 4.85, nx: 2, ny: 6, t: 5}, D(2, .1, 1.7, .9, 3)], [D(3, 10, 2.2, 1.6, 3), D(7, 10, 2.2, 1.6, 3)], [D(2.2, 10.2, 1.6, 1.4, 2), D(5.4, 10.2, 1.6, 1.4, 2)]]);
  F(23.6, -4, 23.6, -11.5); for (const y of [3.8, 5.42]) K.box(1.1, 2.7, -.1, .05, y - .09, y + .09, wood, M.WOOD);
  // šedý sokl
  F(0, 0, 1, 0); K.box(8.3, 18, .7, .95, -1.5, 1.15, plinth, 0, false); K.box(17.95, 21, 1.5, T + .05, -1.5, 1.15, plinth, 0, false); K.box(8.25, 8.4, -4, .95, -1.5, 1.15, plinth, 0, false); K.box(24.3, 24.45, -16.15, -11.45, -1.5, 1.15, plinth, 0, false);
  // komínky a anténa
  for (const [u, d, h] of [[15.2, -2, 12], [21.8, -5.4, 13.5], [16, -9, 13.5]]) { K.box(u - .3, u + .3, d - .3, d + .3, h, h + .85, white); K.box(u - .37, u + .37, d - .37, d + .37, h + .85, h + .93, ledge); } K.lathe(16.2, -1.6, 12, [[.03, 0], [.02, 2.2], [0, 2.21]], 4, steel, M.SHEET); K.box(15.7, 16.7, -1.62, -1.58, 13.8, 13.84, steel, M.SHEET);
  // terasa s pergolou na jihu
  K.box(3.6, 9, -23, -16.8, -1.5, 1, plinth); K.box(9, 14, -22.3, -16.75, -1.5, .9, stone); for (const u of [4, 8.6]) for (const d of [-22.6, -17.4]) K.box(u - .18, u + .18, d - .18, d + .18, 1, 3.95, plaster); for (const d of [-22.6, -17.4]) K.box(3.4, 9.2, d - .12, d + .12, 3.95, 4.2, fascia); for (let u = 3.6; u < 9.2; u += .75) K.box(u - .06, u + .06, -23.6, -16.8, 4.2, 4.38, fascia);
  // kruhová stříška: půdorys podle mapy, vysoká tmavá obruba
  const q = [[17.3, 1], [17.35, 2.5], [17.6, 3.6], [18.2, 4.5], [19.2, 5.2], [20.5, 5.5], [21.8, 5.15], [22.8, 4.4], [23.45, 3.4], [23.62, 2.2], [23.62, .32]];
  for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], l = F(...a, ...b); K.quad(K.w(0, 0, 3.35), K.w(l, 0, 3.35), K.w(l, 0, 4.02), K.w(0, 0, 4.02), K.n(0, 1, 0), canopy, 0); K.box(-.03, l + .03, -.05, .06, 4.02, 4.1, dark, M.SHEET); }
  F(0, 0, 1, 0); for (let i = 2; i < q.length; i++) { slope(K, [[20.5, 1.5, 4.08], [...q[i - 1], 4.08], [...q[i], 4.08]], tar, M.SHEET); K.tri(K.w(20.5, 1.5, 3.36), K.w(...q[i - 1], 3.36), K.w(...q[i], 3.36), K.n(0, 0, -1), plaster, 0); }
  K.box(23.3, 23.62, .3, 1.7, -1.5, 3.36, canopy); K.box(23.3, 23.6, 1.7, 3.3, -1.5, 2.1, canopy); K.box(22.5, 23.3, 3, 3.3, -1.5, 2.1, canopy); K.box(22.2, 22.5, 3, 4.6, -1.5, 2.1, canopy);
  // sedm kruhových stupňů
  for (let i = 0; i < 7; i++) { const r = 4.1 - i * .32; const y = .35 + (i + 1) * .165; K.lathe(20.1, 2.4, -.35, [[r, y - .4], [r, y], [i < 6 ? r - .4 : 0, y]], 16, stone, 0); }
  // stožár s vlajkou před západním kvádrem
  K.lathe(22.4, .75, 5.3, [[.045, 0], [.03, 6.6], [.06, 6.62], [0, 6.72]], 6, hex(0x5d6d92), M.SHEET); for (const h of [5.6, 6.5, 7.4]) K.box(22.38, 22.42, .3, .75, h - .03, h + .03, steel, M.SHEET);
  { const f = (a, b, c) => { K.quad(K.w(22.45, .75, a), K.w(23.3, 1.05, a - .5), K.w(23.3, 1.05, b - .5), K.w(22.45, .75, b), K.n(0, 1, 0), c, 0); K.quad(K.w(22.45, .74, a), K.w(23.3, 1.04, a - .5), K.w(23.3, 1.04, b - .5), K.w(22.45, .74, b), K.n(0, -1, 0), c, 0); }; f(11, 11.8, frame); f(10.2, 11, hex(0xa32430)); for (const [d, e] of [[.77, 1], [.73, -1]]) K.tri(K.w(22.45, d, 10.2), K.w(22.45, d, 11.8), K.w(22.88, d + .152, 10.75), K.n(0, e, 0), hex(0x27406f), 0); }
  // přístřešek u vjezdu: zeď, pilíře se soklem, deska a prosklený oblouk
  const c0 = 18.4, c1 = 23.4, e0 = 13.6, e1 = 22.2, ye = hex(0xc8bd92), gl = hex(0x7e8c90);
  K.box(c0, c0 + .3, e0 + .8, e1, -1.5, 2.55, ye); for (const d of [e0 + .9, e0 + 2.6, e1 - .4]) { K.box(c1 - .85, c1 - .35, d - .25, d + .25, .75, 2.55, ye, 0, false); K.box(c1 - .92, c1 - .28, d - .32, d + .32, -1.5, .75, plinth, 0, false); } K.box(c0 + .4, c0 + .9, e0 + .5, e0 + 1, -1.5, 2.55, ye, 0, false);
  K.box(c0 - .4, c1 + .2, e0, e1 + .2, 2.55, 2.82, ye); K.box(c0 - .44, c1 + .24, e0 - .04, e1 + .24, 2.82, 2.88, ledge, M.SHEET, false);
  { const m = (c0 + c1) / 2 - .2, R = 1.5, p = i => [m + Math.cos(i / 8 * Math.PI) * R, 2.88 + Math.sin(i / 8 * Math.PI) * .85]; for (let i = 0; i < 8; i++) { const a = p(i), b = p(i + 1); slope(K, [[a[0], e0 + .5, a[1]], [b[0], e0 + .5, b[1]], [b[0], e1 - .3, b[1]], [a[0], e1 - .3, a[1]]], gl, M.SHEET); } K.prism(Array.from({length: 9}, (_, i) => p(i)), [], e0 + .4, e1 - .2, gl, M.SHEET, null, true);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) { const a = p(i), b = p(i + 1), d = e0 + 1.3 + j * 2.9; slope(K, [[a[0], d, a[1] + .03], [b[0], d, b[1] + .03], [b[0], d + .09, b[1] + .03], [a[0], d + .09, a[1] + .03]], hex(0x7d9a63), M.SHEET); } }
}
// tabule na zahradě u nároží: modrý rám, tmavá pole s kresbou oblouků, světlý střed s nápisem
const N = {A: [-472.4, 323.2], u: [-.93, -.37], box: [0, 0, 0, 0], at: [0], solid: [[-.9, .9, -.4, .4]]};
function sign(K, z) {
  K.frame(...N.A, ...xy(N, 1, 0), z); const rb = hex(0x2f6c94), nv = hex(0x1b2136), cr = hex(0xc6bd9c), ln = hex(0xa9a48f); K.box(-.95, .95, -.42, .42, -1, .45, stone, M.STONE);
  for (const e of [-1, 1]) K.box(e * .6 - .05, e * .6 + .05, -.09, .09, .45, 3.35, rb, M.SHEET); for (const h of [.6, 3.25]) K.box(-.55, .55, -.08, .08, h, h + .1, rb, M.SHEET); K.box(-.55, .55, -.05, .05, .7, 3.25, nv, 0, false); K.quad(K.w(-.55, -.05, .7), K.w(.55, -.05, .7), K.w(.55, -.05, 3.25), K.w(-.55, -.05, 3.25), K.n(0, -1, 0), nv, 0); K.box(-.5, .5, .05, .07, 1.35, 2.55, cr, 0, false);
  const l = (a, b, c, d) => { const x = c - a, y = d - b, m = Math.hypot(x, y) / .012, p = -y / m, q = x / m; K.quad(K.w(a + p, .065, b + q), K.w(c + p, .065, d + q), K.w(c - p, .065, d - q), K.w(a - p, .065, b - q), K.n(0, 1, 0), ln, 0); };
  for (const [a, c] of [[-.45, -.2], [-.15, -.45], [-.1, .2], [.1, .45], [.45, .3]]) l(a, .75, c, 1.28); for (const r of [.35, .6, .85]) for (let i = 0; i < 5; i++) { const g = j => [-.5 + Math.sin(j / 5 * 1.4) * r * 1.1, 3.2 - (1 - Math.cos(j / 5 * 1.4)) * .6 - (r - .35) * .5]; l(...g(i), ...g(i + 1)); }
  text(K, 0, 2.05, .2, 'VILA', .07, dark, 0); text(K, 0, 1.62, .2, 'ZÁTKA', .07, dark, 0);
}

// ---------- sokolovna: průčelí ke stadionu
const S = {A: [-295, 81.2], u: [-.924, -.383], box: [5, 60, -45, 6], at: [10, 33, 55], solid: []};
// písmeno S z pásku kolem střednice
const ess = (u, h, s, w) => { const c = []; for (let i = 0; i <= 6; i++) { const a = .35 + i / 6 * 4.1; c.push([Math.cos(a) * .5, .5 + Math.sin(a) * .47]); } for (let i = 0; i <= 6; i++) { const a = 1.7 - i / 6 * 4.1; c.push([Math.cos(a) * .55, -.5 + Math.sin(a) * .5]); } const L = [], R = []; c.forEach((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); L.push([u + (p[0] - y / l * w) * s, h + (p[1] + x / l * w) * s]); R.push([u + (p[0] + y / l * w) * s, h + (p[1] - x / l * w) * s]); }); return [...L, ...R.reverse()]; };
function mast(K, u, d, h, H) { for (let i = 0; i < 3; i++) { const a = i * 2.1 + .5; bar(K, [u + Math.cos(a) * 1.6, d + Math.sin(a) * 1.6, h], [u, d, h + H * .45], .045, 0, [0, 1, 0], steel); } K.lathe(u, d, h, [[.09, 0], [.06, H], [0, H + .02]], 5, steel, M.SHEET); for (const e of [-.22, .22]) K.box(u + e - .08, u + e + .08, d - .08, d + .08, h + H - 1.9, h + H - .2, frame); }
function sokol(K, z) {
  const F = site(K, S, z), hall = 14.5, lw = 8.5, W = (us, a) => us.map(u => u - a);
  // hlavní sál a jeho nižší předstupující část s oplechovanou římsou
  const side = [4, 9, 14, 19].map(u => ({u, y: 10.9, w: 3.3, h: 2, m: 2}));
  block(K, F, [8.5, 59, -35.6, -10.7], hall, [row(W([11.2, 15.6, 20, 24.4, 43.4, 47.7, 52.1, 56.4], 8.5), 10.9, 3.3, 2, 3, 2), side, [], side], white); K.box(12, 55, -33, -13.5, hall - .3, hall + .4, tar, M.SHEET);
  block(K, F, [4.2, 62.4, -19.4, -9.7], lw, [row(W([6.5, 11, 15.4, 19.8, 24, 43.6, 47.8, 52, 56.2, 60.3], 4.2), 6.1, 3.3, 1.35, 3, 1), row([4.8], 6.1, 3.3, 1.35, 3, 1), , row([4.8], 6.1, 3.3, 1.35, 3, 1)], white);
  for (const [a, b] of [[8.4, 28.6], [37.7, 59.1]]) { K.box(a, b, -10.7, -9.35, lw + .07, lw + .32, ledge, M.SHEET); } K.box(4.2, 62.4, -9.8, -9.64, -1.5, 3.6, brown, 0, false);
  for (const u of [13.4, 28.2, 38.2, 54.4]) { K.box(u - .07, u + .07, -10.7, -10.55, lw + .3, hall - .8, dark, M.SHEET, false); K.box(u - .16, u + .16, -10.7, -10.45, hall - .8, hall - .4, dark, M.SHEET, false); } for (const u of [8.8, 58.6]) K.box(u - .07, u + .07, -9.64, -9.52, 0, lw, dark, M.SHEET, false);
  for (const [a, b] of [[16.8, 24.75], [41.35, 49.5]]) { K.box(a, b, -9.6, -6.2, -1.5, 3.9, brown, 0, false); K.box(a - .1, b, -9.6, -6.1, 3.9, 4, ledge, M.SHEET, false); }
  // střední rizalit se znakem Sokola
  block(K, F, [28.5, 37.7, -10.8, -5.4], 12.4, [row([2.9, 4.05, 5.2, 6.35], 7.45, .8, .75, 1, 1, 3)], white, {skip: [2]});
  F(28.5, -5.4, 37.7, -5.4); { const red = hex(0x7e1f2b), u = 4.6, h = 10.4; K.prism(Array.from({length: 36}, (_, i) => { const a = -(i / 36) * Math.PI * 2 - (i % 2 ? .1 : 0), r = i % 2 ? 1.12 : 1.38; return [u + Math.cos(a) * r, h + Math.sin(a) * r]; }), [], 0, .06, red); K.prism(ess(u - .16, h - .08, .72, .13), [], .05, .1, frame); K.prism(ess(u + .16, h + .08, .72, .13), [], .05, .12, mix(frame, red, .12)); }
  // přístavek s dvojími modrými vraty
  const [a, b, d] = [24.8, 41.3, 7]; block(K, F, [a, b, -6.2, d], 7.2, [row([8.35], 4.7, 5.7, 1.75, 5, 2, 5), row([2, 4], 5, 1.1, 1.1, 1, 1), , row([9.2, 11.2], 5, 1.1, 1.1, 1, 1)], rose, {skip: [2]});
  for (const [p, q, r, s] of [[a - .05, b + .05, d, d + .05], [a - .05, a, 7, d], [a - .05, a, -6, d], [b, b + .05, -6, d]]) if (s - r > .01) K.box(p, q, r, s, -1.5, 3.55, brown, 0, false); K.box(a - .1, b + .1, d, d + .1, 7.18, 7.28, ledge, M.SHEET, false);
  F(a, d + .05, b, d + .05); K.box(6.2, 10.6, 0, .06, 1.4, 2.85, frame, 0, false); for (let i = 0; i < 4; i++) for (const y of [1.5, 2.16]) K.glass(6.82 + i * 1.05, y, .9, .6, .07, 5, i * .31 % 1, 0);
  for (const [u, o] of [[2.55, 0], [14.2, 1]]) { K.box(u - 1.35, u + 1.35, 0, .04, -.1, 3.05, dark, 0, false); for (const e of [-1, 1]) if (!(o && e < 0)) { K.box(u + e * .64 - .6, u + e * .64 + .6, .04, .1, 0, 2.35, blue, M.SHEET, false); K.box(u + e * .64 - .02, u + e * .64 + .02, .1, .12, .1, 2.3, mix(blue, dark, .5), 0, false); } }
  // sedačky pod oknem
  for (let i = 0; i < 9; i++) lip(K, 7.4 + i * .52, 7.82 + i * .52, .35, .75, .42, .5, i % 2 ? frame : blue); K.box(7.3, 12, .5, .56, .3, .42, steel, M.SHEET);
  // nízké šatny po stranách: dveře s oknem vedle, malá okénka
  const DR = [[.8, 1], [3.7, 1], [6.4, 0], [9.4, 0], [12.5, 2], [14.9, 1], [17.6, 2], [20.5, 1], [23.2, 1]], DL = [[43, 0], [45.6, 0], [48.4, 2], [50.8, 1], [53.3, 1], [55.8, 2], [58.4, 2], [61.1, 1], [63.4, 1]];
  for (const [u0, u1, D] of [[0, 24.75, DR], [41.35, 66, DL]]) {
    block(K, F, [u0, u1, 0, 6.9], 2.95, [[]], white); K.box(u0 - .04, u1, 6.8, 6.94, -1.5, .5, mix(brown, white, .25), 0, false);
    F(u0, 6.9, u1, 6.9); for (const [x, t] of D) { const u = x - u0; if (!t) { K.box(u - .5, u + .5, 0, .05, 1.45, 2.15, frame, 0, false); K.glass(u, 1.5, .9, .6, .06, 3, .3, 0); continue; } const v = t == 1 ? u + .38 : u; K.box(v - .46, v + .46, 0, .07, 0, 2.15, door, M.WOOD, false); flat(K, v - .3, v + .3, .08, 1.35, 1.95, dark); if (t == 1) { K.box(v - 1.22, v - .46, 0, .07, .95, 2.15, door, M.WOOD, false); K.glass(v - .84, 1.02, .66, 1.05, .08, 5, u * .17 % 1, 0); } }
    F(0, 0, 1, 0); K.box(u0 + 11.2, u0 + 11.7, 2, 2.5, 2.6, 4.1, conc); K.box(u0 + 11.1, u0 + 11.8, 1.9, 2.6, 4.1, 4.2, ledge); K.lathe(u0 + 12.4, 2.2, 2.6, [[.09, 0], [.09, 1.3], [.16, 1.32], [0, 1.45]], 6, steel, M.SHEET);
  }
  // zadní část k ulici: střední trakt a nižší křídla
  const rw = (n, l, y) => Array.from({length: n}, (_, i) => ({u: (i + .5) * l / n, y, w: 2.4, h: 1.7, m: 2}));
  block(K, F, [21.5, 48, -46.5, -35.6], 12.6, [, rw(2, 10.9, 8.6), rw(6, 26.5, 8.6), rw(2, 10.9, 8.6)], white, {skip: [0]}); block(K, F, [30, 38, -56.9, -46.5], 12.6, [, rw(2, 10.4, 8.6), [{u: 4, y: .2, w: 3.6, h: 2.5, nx: 4, t: 2, sill: 0}, {u: 4, y: 4, w: 4, h: 6.5, nx: 4, ny: 5}], rw(2, 10.4, 8.6)], white, {skip: [0]});
  block(K, F, [48, 59, -46.9, -35.6], 7.1, [, [...rw(3, 11.3, 4.4), ...rw(3, 11.3, 1)], rw(2, 11, 4.4)], white, {skip: [0, 3]}); block(K, F, [38, 52.4, -55.2, -46.5], 7.1, [, rw(2, 8.7, 4.4), [...rw(4, 14.4, 4.4), ...rw(4, 14.4, 1)]], white, {skip: [0, 3]}); block(K, F, [14.7, 30, -55.2, -46.5], 7.1, [, , [...rw(4, 15.3, 4.4), ...rw(4, 15.3, 1)], rw(2, 8.7, 4.4)], white, {skip: [1]}); block(K, F, [14.7, 21.5, -46.5, -35.6], 7.1, [, , , [...rw(3, 10.9, 4.4), ...rw(3, 10.9, 1)]], white, {skip: [0, 1, 2]});
  // hromosvody, větráky a stožáry antén na střeše
  F(0, 0, 1, 0); for (let u = 11; u < 58; u += 4.6) { K.lathe(u, -11, hall, [[.025, 0], [0, 1.1]], 3, steel, M.SHEET); K.lathe(u + 2.1, -11.6, hall - .3, [[.1, 0], [.15, .72], [0, .85]], 5, ledge, M.SHEET); } mast(K, 14.6, -14.2, hall, 7.6); mast(K, 48.6, -14.6, hall, 6); mast(K, 51.8, -14.2, hall, 7.4); K.limb([33.6, -13, hall], [33.6, -13, hall + 2.6], .04, .03, steel, M.SHEET, 3); K.box(32.4, 34.8, -13.02, -12.98, hall + 2, hall + 2.05, steel, M.SHEET);
}

// ---------- krytá tribuna atletického stadionu
const TR = {A: [-381.5, 105.3], u: [-.377, .926], box: [-5, 56, -12, 0], at: [4, 25, 46], solid: [[51, 58, -6, 0], [-7.5, 0, -6, 0]]};
const old = hex(0x8c8782), shade = hex(0x55524f), roofc = hex(0xaeaca6), under = hex(0x3b3835), rail = hex(0x8d9196), bench = hex(0x4d443c);
function tribune(K, z) {
  const F = site(K, TR, z), L = 50.8, zt = 7.45, zf = 8.4, df = -2.9, db = -16.4, top = d => zt + (zf - zt) * (d - db) / (df - db); F(0, 0, 1, 0);
  const bn = (d, h, n) => { const w = L / n; for (let i = 0; i < n; i++) { const a = i * w + .75, b = (i + 1) * w - .75; lip(K, a, b, d - .17, d + .17, h + .36, h + .44, bench, M.WOOD); for (let u = a + .4; u < b; u += 2.8) flat(K, u - .05, u + .05, d + .1, h, h + .38, dark); } };
  // spodní stání se zábradlím a lavicemi
  K.box(0, L, -.35, -.1, -1.5, .75, conc, M.STONE, false); for (let i = 0; i < 4; i++) K.box(0, L, -1.55 - i * 1.15, i ? -.4 - i * 1.15 : -.35, -1.5, .5 + i * .32, conc, M.STONE, false); bn(-3.1, 1.14, 5); bn(-4.3, 1.46, 5);
  for (let u = .4; u < L; u += 2.5) lip(K, u - .04, u + .04, -.27, -.19, .75, 1.75, rail, M.SHEET); for (const h of [1.25, 1.7]) K.box(.4, L - .4, -.25, -.21, h, h + .05, rail, M.SHEET);
  // bílá zídka s betonovými sloupky
  for (const [a, b] of [[.3, 16.4], [17.6, 33.2], [34.4, L - .3]]) { K.box(a, b, -5.2, -5, 1.4, 2.85, white, M.PLA, false); const n = Math.round((b - a) / 2.2); for (let i = 0; i <= n; i++) { const u = a + .1 + (b - a - .2) * i / n; K.lathe(u, -5.1, 2.85, [[.12, 0], [.12, 1.1]], 4, white, 0, Math.PI / 4, true); } for (const h of [3.3, 3.75]) K.box(a, b, -5.12, -5.08, h, h + .05, rail, M.SHEET); }
  // stupně hlediště s lavicemi
  for (let i = 0; i < 10; i++) { const d = -5.2 - i * .86; K.box(0, L, d - .86, d, -1.5 + (i > 0) * 3, 2.15 + i * .32, conc, M.STONE, false); if (i) bn(d - .45, 2.15 + i * .32, 4); }
  K.box(0, L, -14.7, -13.8, 3, 5.1, conc, M.STONE, false);
  // sloupy, vazníky a střecha skloněná dozadu
  for (let i = 0; i <= 10; i++) { const u = .25 + (L - .5) * i / 10; if (i % 10) K.box(u - .09, u + .09, -5.75, -5.57, 2.1, top(-5.6) - .3, steel, M.SHEET, false); bar(K, [u, df - .15, top(df) - .32], [u, -14.7, top(-14.7) - .32], .11, 2, [1, 0, 0], steel); }
  { const a = -.35, b = L + .35; slope(K, [[a, df, zf], [b, df, zf], [b, db, zt], [a, db, zt]], roofc, M.SHEET); K.quad(K.w(a, df, zf - .22), K.w(b, df, zf - .22), K.w(b, db, zt - .22), K.w(a, db, zt - .22), K.n(0, 0, -1), under, M.WOOD); K.quad(K.w(a, df, zf - .22), K.w(b, df, zf - .22), K.w(b, df, zf), K.w(a, df, zf), K.n(0, 1, 0), ledge, M.SHEET); K.quad(K.w(a, db, zt - .22), K.w(b, db, zt - .22), K.w(b, db, zt), K.w(a, db, zt), K.n(0, -1, 0), ledge, M.SHEET); for (const [u, e] of [[a, -1], [b, 1]]) K.quad(K.w(u, df, zf - .22), K.w(u, db, zt - .22), K.w(u, db, zt), K.w(u, df, zf), K.n(e, 0, 0), ledge, M.SHEET); }
  // boční zdi pod střechu
  for (const e of [0, 1]) { const g = e ? [L, -5.4, L, -15] : [0, -15, 0, -5.4], l = F(...g), hh = [top(-5.4) - .2, top(-15) - .2]; K.prism([[0, -1.5], [l, -1.5], [l, e ? hh[1] : hh[0]], [0, e ? hh[0] : hh[1]]], [], -.3, 0, old, M.PLA, null, true); }
  // zadní stěna: uvnitř parapet a pás oken, venku vrata a okna do přízemí
  const n = 9, ws = Array.from({length: n}, (_, i) => ({u: (i + .5) * L / n, y: 5.85, w: 4.5, h: 1.15, nx: 5, t: 0, sill: 0}));
  F(L, -15, 0, -15); K.prism([[0, -2], [L, -2], [L, 7.35], [0, 7.35]], ws.map(q => rect(q.u, q.y, q.w, q.h)), -.3, 0, old, M.PLA, null, true); for (const q of ws) panes(K, q, -.2, dark, q.u); for (let i = 0; i < n; i++) { const u = (i + .5) * L / n; if (i % 3 == 1) K.box(u - 1.1, u + 1.1, 0, .06, -.6, 1.7, blue, M.SHEET, false); else { K.box(u - .75, u + .75, 0, .05, .6, 1.6, frame, 0, false); K.glass(u, .66, 1.38, .88, .06, 5, i * .37 % 1, 1); } }
  F(0, -14.7, L, -14.7); for (const q of ws) K.glass(q.u, q.y, q.w, q.h, -.02, 0, q.u * .13 % 1, 0); for (const q of ws) for (let i = 1; i < 5; i++) flat(K, q.u - 2.25 + i * .9 - .04, q.u - 2.21 + i * .9, .04, 5.85, 7, dark);
  // krajní domky s atikou, šikmé parapety schodů, průchod a modrá vrátka pod nimi
  for (const s of [0, 1]) {
    const X = u => s ? L + u : -u, B = (a, b, ...r) => K.box(Math.min(X(a), X(b)), Math.max(X(a), X(b)), ...r), r = s ? [L, L + 6.7, -14.3, -6.1] : [-6.7, 0, -14.3, -6.1], fr = [{u: s ? 2 : 4.7, y: 3.3, w: .8, h: 1.25, nx: 3, ny: 2}, {u: s ? 4.1 : 2.6, y: 2.2, w: 1, h: 2.1, t: 2, sill: 0}], sd = [{u: s ? 2.4 : 5.8, y: 3.6, w: 1.1, h: 1.1, nx: 2, ny: 1}, {u: s ? 6 : 2.2, y: 3.4, w: .9, h: 1.4, nx: 2, ny: 2}];
    block(K, F, r, 5.95, [fr, s ? sd : [], [], s ? [] : sd], old, {skip: s ? [3] : [1]}); K.box(r[0] - .12, r[1] + .12, -6.1, -5.95, 4.85, 4.95, ledge, M.SHEET); B(6.7, 6.85, -14.3, -6.1, 4.85, 4.95, ledge, M.SHEET);
    B(.05, 6.7, -6.1, -4.9, -1.5, 2.15, conc, M.STONE, false); B(-2.6, .05, -4.95, -1.6, 1.5, 2.15, conc, M.STONE, false); B(.05, 2.4, -4.9, -1.6, 1.98, 2.15, conc, M.STONE); B(.05, .35, -4.9, -1.6, -1.5, 1.98, old, 0, false); B(2.1, 2.4, -4.9, -1.6, -1.5, 1.98, old, 0, false); B(.35, 2.1, -4.9, -4.8, -1.5, 1.98, under, 0, false); B(-2.6, 0, -1.6, -1.35, -1.5, 2.15, old, 0, false);
    const P = q => K.prism(q.map(([u, h]) => [X(u), h]), [], -1.6, -1.38, old, M.PLA, null, true); P([[-6.2, 1], [-2.6, 2.1], [0, 2.1], [2.4, 1.99], [2.4, 2.95], [-1, 2.95], [-6.2, 1.6]]); B(2.4, 4.1, -1.62, -1.5, 0, 1.85, blue, M.SHEET); 
    for (let i = 0; i < 7; i++) B(2.4 + i * .48, 6.4, -4.88, -3.4, i ? i * .305 - .05 : -1, (i + 1) * .305, conc, M.STONE, false); for (const h of [.5, 1]) bar(K, [X(2.4), -3.35, h + .1], [X(5.9), -3.35, h + 2.15], .03, 2, [0, 1, 0], blue); for (let i = 0; i < 5; i++) { const u = 2.4 + i * .87; B(u - .025, u + .025, -3.38, -3.33, i * .53, i * .53 + 1.1, blue, M.SHEET, false); }
  }
}

export default [[V, villa], [N, sign], [S, sokol], [TR, tribune]];
