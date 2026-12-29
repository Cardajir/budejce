// Gymnázium J. V. Jirsíka: nárožní škola s bosáží, trojbokým nárožím a kamenným portálem. Obě průčelí jsou podle fotografií, výšky podle výškopisu, dvorní strana je odhad.
import {M, hex, mix, arch, face, slope} from '../kit.js';

const S = {A: [182.2, 818.6], u: [.98039, -.19706], box: [28, 33, -31, -27], at: [5, 25, 45], solid: []};
const or = hex(0xc0866b), cr = hex(0xcdc4a6), so = hex(0xc07349), gr = hex(0x85868a), rf = hex(0x46433f), mt = hex(0x393c3c), wd = hex(0x3a2826), nk = hex(0xc49a83), gw = hex(0xc3c2bc), dv = hex(0xb9ab90);
const H = 17.3, RH = 21.4, SK = [234.34, 808.13], EK = [238.3, 812.09];
// profil tažený podél zdi: body [vysazení, výška], konce s přesahem e0, e1 násobku vysazení; cap uzavře konec 1 vlevo, 2 vpravo
function run(K, u0, u1, p, c, e0 = 0, e1 = 0, k = 0, cap = 0) {
  for (let i = 1; i < p.length; i++) { const [a, g] = p[i - 1], [b, h] = p[i], l = Math.hypot(b - a, h - g); K.quad(K.w(u0 - e0 * a, a, g), K.w(u1 + e1 * a, a, g), K.w(u1 + e1 * b, b, h), K.w(u0 - e0 * b, b, h), K.n(0, (h - g) / l, (a - b) / l), c, k); }
  for (const [b, u, s] of [[1, u0, -1], [2, u1, 1]]) if (cap & b) for (let i = 2; i < p.length; i++) K.tri(K.w(u, ...p[0]), K.w(u, ...p[i - 1]), K.w(u, ...p[i]), K.n(s, 0, 0), c, k);
}
const cush = (K, a, b, y, h, c = cr, e0 = 0, e1 = 0, d = .11) => run(K, a, b, [[0, y], [d, y + .1], [d, y + h - .02], ...(y > 2.5 ? [] : [[0, y + h]])], c, e0, e1); // horní plochu nad hlavou zdola nikdo nevidí
const lid = (K, a, b, y, h, d, c) => K.quad(K.w(a, d, y), K.w(b, d, y), K.w(b, d, y + h), K.w(a, d, y + h), K.n(0, 1, 0), c);
// svislá lišta: líc a boky
const bar = (K, a, b, y, h, d, c) => { lid(K, a, b, y, h - y, d, c); for (const [u, s] of [[a, -1], [b, 1]]) K.quad(K.w(u, 0, y), K.w(u, d, y), K.w(u, d, h), K.w(u, 0, h), K.n(s, 0, 0), c); };
const CORN = [[0, 16], [.12, 16.05], [.14, 16.38], [.34, 16.5], [.36, 16.82], [.62, 17], [.72, 17.28], [0, 17.34]];

// kamenný portál se sloupy, koulemi, klenáky a festonem
function portal(K, m) {
  for (const e of [-1, 1]) {
    const u = m + e * 1.86; K.box(u - .4, u + .4, 0, .62, -1, 1.55, gr, M.STONE, false); K.box(u - .31, u + .31, 0, .5, 1.55, 6.15, gr, M.STONE, false); for (const q of [-.16, 0, .16]) lid(K, u + q - .045, u + q + .045, 4.1, 1.7, .51, mix(gr, [0, 0, 0], .35));
    run(K, u - .33, u + .33, [[.5, 6.05], [.56, 6.2], [.74, 6.36], [.76, 6.5], [0, 6.51]], gr, .25, .25, M.STONE, 3); K.box(u - .19, u + .19, .06, .44, 6.5, 6.72, gr, M.STONE, false); K.ball(u, .25, 6.93, .24, gr, M.STONE, 1, 6);
    K.box(m + e * 1.36 - .19, m + e * 1.36 + .19, 0, .2, .4, 3.55, gr, M.STONE, false);
    for (const [a, b] of [[.02, .24], [.46, .68], [.9, 1.14]]) { const P = (t, r) => [m + e * Math.cos(t) * r, 3.56 + Math.sin(t) * r]; K.prism([P(a, 1.2), P(a, 1.92 - a * .12), P(b, 1.92 - b * .12), P(b, 1.2)], [], 0, .12, cr); }
    const f = [[.42, .3, 5.95], [.6, .34, 5.36], [.94, .32, 5.12], [1.36, .24, 5.34]].map(([a, b, h]) => [m + e * a, b, h]); for (let i = 0; i < 3; i++) K.limb(f[i], f[i + 1], .08, .08, cr, 0, 4);
  }
  // kazetová dřevěná vrata pod půlkruhovým světlíkem
  K.box(m - 1.17, m + 1.17, -.3, -.12, .4, 3.62, wd, M.WOOD, false); for (const e of [-1, 1]) { for (const a of [.34, .82]) for (const y of [1.75, 2.35, 2.95]) lid(K, m + e * a - .17, m + e * a + .17, y, .4, -.1, mix(wd, gr, .12)); lid(K, m + e * .58 - .4, m + e * .58 + .4, .7, .85, -.1, mix(wd, gr, .12)); } lid(K, m - .025, m + .025, .45, 3.1, -.095, mt);
  // oblouková římsa nad portálem, štítek a mušle
  { const A = (r, h, n = 10) => Array.from({length: n + 1}, (_, i) => { const x = -1.56 + 3.12 * i / n; return [m + x, h - r * x * x]; }), a = A(.2, 6.6), b = A(.2, 6.84); K.prism([...a, ...b.reverse()], [], 0, .34, cr); }
  K.prism([[m - .42, 5.1], [m, 4.85], [m + .42, 5.1], [m + .42, 6.35], [m - .42, 6.35]], [], 0, .2, or); K.box(m - .34, m + .34, .2, .27, 5.35, 6.1, gr, M.STONE); K.prism(arch(m, 6.35, .9, .12, .4, 6), [], 0, .42, cr);
  for (let i = 0; i < 3; i++) K.box(m - 2.3 + i * .3, m + 2.3 - i * .3, 0, 1.5 - i * .38, -1, .15 + i * .155, gr, M.STONE, false);
}
// zděná mansardová lucerna s plechovou kupolí; stojí na střeše s lícem v hloubce d
function dormer(K, u, d, h) {
  K.box(u - .72, u + .72, d - 2.6, d, h, h + 1.75, mt, M.SHEET, false); for (const e of [-1, 1]) K.glass(u + e * .32, h + .42, .52, 1.12, d + .02, 5, .3, 1);
  K.lathe(u, d - .75, h + 1.75, [[1.12, 0], [1.12, .1], [.96, .5], [.62, .78], [0, .9]], 4, mt, M.SHEET, Math.PI / 4, true); K.box(u - .04, u + .04, d - 1, d - .92, h + 2.5, h + 3.4, mt, M.SHEET, false);
}
// průčelí: W osy oken, ped osy s trojúhelníkovou římsou, niche osa slepého výklenku, door osa portálu, e0 a e1 přesah na nároží, q0 a q1 nárožní bosáž
function front(K, a, b, z, {W, ped = [], niche = 0, door = 0, w = 1.12, e0 = 0, e1 = 0, q0 = 1, q1 = 1, cap = 0}) {
  const L = K.frame(...a, ...b, z), g = u => !door || Math.abs(u - door) > 2.3, G = W.filter(g), ws = G.map(u => ({u, y: 2.5, w, h: 2.5}));
  for (const u of W) ws.push({u, y: 7.42, w, h: 2.58}, {u, y: 12.36, w, h: 2.52}); if (door) ws.push({u: door, y: .46, w: 2.34, h: 4.27, r: 1.17, t: 3}); face(K, L, H, ws, {c: or, k: 0, rev: wd, dp: -.26});
  // sokl, průběžné pásy a římsy; portál je přeruší
  const sp = door ? [[0, door - 2.24, e0, 0], [door + 2.24, L, 0, e1]] : [[0, L, e0, e1]];
  for (const [x, y, p, q] of sp) if (y - x > .5) { run(K, x, y, [[.09, -1.4], [.09, 1.48], [0, 1.56]], so, p, q); cush(K, x, y, 1.96, .46, cr, p, q); cush(K, x, y, 5.03, .4, cr, p, q); run(K, x, y, [[0, 5.76], [.2, 5.84], [.22, 6], [0, 6.12]], cr, p, q, 0, cap); }
  run(K, 0, L, [[0, 7.14], [.1, 7.16], [.17, 7.34], [0, 7.38]], cr, e0, e1, 0, cap); run(K, 0, L, [[0, 12.06], [.1, 12.08], [.17, 12.28], [0, 12.32]], cr, e0, e1, 0, cap); run(K, 0, L, [[0, 15.02], [.07, 15.03], [.07, 15.24], [0, 15.26]], cr, e0, e1); run(K, 0, L, CORN, cr, e0, e1, 0, cap);
  // bosáž nároží
  for (const [on, x, y, p, q] of [[q0, 0, .82, e0, 0], [q1, L - .82, L, 0, e1]]) if (on) for (let i = 0; i < 17; i++) { const h = 2.7 + i * .755 + (i > 3 ? .52 : 0); if (h > 15.6 || i == 3 || Math.abs(h - 7) < .2 || Math.abs(h - 12) < .3) continue; cush(K, x, y, h, i < 3 ? .5 : .47, cr, p, q, .12); }
  // meziokenní pilíře: dole polštáře, ve druhém patře světlé rámy s barevnou výplní
  const ed = [q0 ? .82 : 0, ...W.flatMap(u => [u - w / 2, u + w / 2]), L - (q1 ? .82 : 0)];
  for (let i = 0; i < ed.length; i += 2) { const x = ed[i], y = ed[i + 1], m = (x + y) / 2, l = y - x; if (l < .15) continue; lid(K, x + .02, y - .02, 12.32, 2.7, .06, cr); if (l > .95) lid(K, x + .34, y - .34, 13.02, 1.86, .08, or);
    for (let j = 0; j < 3; j++) { const h = 2.72 + j * .755; if (door && y > door - 2.24 && x < door + 2.24) { if (x < door - 2.6) cush(K, x, door - 2.24, h, .5); if (y > door + 2.6) cush(K, door + 2.24, y, h, .5); } else cush(K, x, y, h, .5); } }
  for (const u of G) { bar(K, u - .2, u + .2, 5, 5.76, .19, cr); K.glass(u, .35, .7, .75, .1, 5, .2, 1); }
  // první patro: šambrány, nadokenní římsy a trojúhelníky, pod okny štukové vložky
  const T = (u, p) => {
    const x = w / 2 + .3; for (const e of [-1, 1]) { const v = u + e * (w / 2 + .13); bar(K, v - .14, v + .14, 7.38, 10.02, .1, cr); lid(K, u + e * .42 - .07, u + e * .42 + .07, 10.24, .58, .04, cr); } K.box(u - w / 2 - .27, u + w / 2 + .27, 0, .1, 10, 10.24, cr, 0, false);
    if (p) { const y = 10.8, s = x + .12, t = .66; for (const e of [-1, 1]) { const q = (a, d, h) => K.w(u + e * a, d, h), n = K.n(0, 1, 0); K.quad(q(s, .3, y), q(s, .3, y + .2), q(0, .3, y + t + .22), q(0, .3, y + t - .16), n, cr); K.tri(q(s, .3, y), q(s - .42, .3, y), q(0, .3, y + t - .16), n, cr); K.quad(q(s, .3, y + .2), q(s, 0, y + .2), q(0, 0, y + t + .22), q(0, .3, y + t + .22), K.n(e * .53, 0, .85), mix(cr, or, .5)); K.quad(q(s - .42, 0, y), q(s - .42, .3, y), q(0, .3, y + t - .16), q(0, 0, y + t - .16), K.n(-e * .5, 0, -.86), cr); K.quad(q(s, 0, y), q(s, .3, y), q(s, .3, y + .2), q(s, 0, y + .2), K.n(e, 0, 0), cr); } } else run(K, u - x - .1, u + x + .1, [[0, 10.8], [.2, 10.88], [.3, 11.02], [0, 11.08]], cr, 0, 0, 0, 3);
    if (!door || Math.abs(u - door) > 2) if (p) { lid(K, u - .75, u + .75, 6.2, .36, .03, cr); lid(K, u - .85, u + .85, 6.9, .24, .03, cr); } else { const n = K.n(0, 1, 0), v = (a, h) => K.w(u + a, .03, h); K.quad(v(-.5, 6.36), v(.5, 6.36), v(.62, 6.74), v(-.62, 6.74), n, cr); K.quad(v(-.62, 6.74), v(.62, 6.74), v(.9, 6.86), v(-.9, 6.86), n, cr); K.quad(v(-.9, 6.86), v(.9, 6.86), v(.9, 7.14), v(-.9, 7.14), n, cr); }
  };
  if (L > 7 || !door) W.forEach((u, i) => T(u, ped.includes(i))); else T(W[0], 1);
  if (niche) { T(niche, 1); lid(K, niche - w / 2, niche + w / 2, 7.4, 2.6, .03, cr); lid(K, niche - .38, niche + .38, 7.85, 1.75, .05, nk); }
  return L;
}
// svislá stěna bez ozdob s okny do dvora
const back = (K, a, b, z, h, ys, st = 3.2, c = dv) => { const L = K.frame(...a, ...b, z), n = ys.length && L > 3 ? Math.round(L / st) : 0; K.prism([[0, -1.5], [L, -1.5], [L, h], [0, h]], [], -.2, 0, c); for (const y of ys) for (let i = 0; i < n; i++) K.glass((i + .5) * L / n, y, 1.35, 2.25, .02, 5, (i * .377 + y * .13) % 1, 2); return L; };

function school(K, z) {
  const ax = (n, L) => Array.from({length: n}, (_, i) => (i + .5) * L / n), C = .4142, f = K;
  const s0 = [182.2, 818.6], s1 = [192.1, 816.6], s2 = [192.15, 816.9], s3 = [225.06, 810.3], s4 = [225, 810], e1 = [238.4, 821.1], e2 = [238.1, 821.1], e3 = [238.3, 861.5], e4 = [238.6, 861.5], e5 = [238.7, 871.7], n5 = [226.3, 871.9], r0 = [184.4, 830], r1 = [212.3, 824.4];
  // jižní průčelí, nároží a východní průčelí
  front(K, s0, s1, z, {W: [2, 5.05, 8.1], ped: [1], e0: 1, cap: 2}); { const L = Math.hypot(s3[0] - s2[0], s3[1] - s2[1]); front(K, s2, s3, z, {W: ax(12, L), ped: [0, 2, 4, 7, 9, 11], door: L / 2, q0: 0, q1: 0}); portal(K, L / 2); }
  front(K, s4, SK, z, {W: [1.95, 7.55], niche: 4.75, e1: C, cap: 1}); front(K, SK, EK, z, {W: [2.8], ped: [0], door: 2.8, w: 1.45, e0: C, e1: C}); portal(K, 2.8);
  // vlajky u okna nad vchodem
  for (const [u, t, q] of [[1.25, 9.6, [hex(0xcfcfcf), hex(0xa82a2c)]], [4.5, 10.3, [hex(0x1f5f9f)]]]) { K.limb([u, .25, 7.5], [u, .75, t], .025, .02, gr, M.SHEET, 4); q.forEach((c, i) => K.box(u - .03 + i * .1, u + .05 + i * .1, .5, .62 + i * .1, t - 2, t - .1, c)); }
  front(K, EK, e1, z, {W: [1.9, 7.1], niche: 4.5, e0: C, cap: 2}); front(K, e2, e3, z, {W: ax(15, 40.4), ped: [0, 2, 4, 6, 8, 10, 12, 14], q0: 0, q1: 0}); front(K, e4, e5, z, {W: [2.1, 5.1, 8.1], ped: [1], cap: 3});
  // štíty na koncích křídel a strany do dvora
  { const L = f.frame(...r0, ...s0, z); K.prism([[0, -1.5], [L, -1.5], [L, H], [L - 4.4, RH - .06], [0, 17.3]], [], -.2, 0, dv); } { const L = f.frame(...e5, ...n5, z); K.prism([[0, -1.5], [L, -1.5], [L, 17.3], [4.4, RH - .06], [0, H]], [], -.2, 0, dv); }
  back(K, r1, r0, z, 17.3, [2.5, 7.4, 12.3], 4); back(K, n5, [226.3, 850.9], z, 17.3, [8.9, 12.6], 4.2);
  back(K, [221.6, 835], [221.6, 829], z, 17.9, []); back(K, [221.6, 829], [213.4, 830.3], z, 17.9, [7.4, 12.3]); back(K, [213.4, 830.3], [212.3, 824.4], z, 17.9, []); f.frame(0, 0, 1, 0, z);
  const flat = (p, h, c, k = 0) => { f.frame(0, 0, 1, 0, z); slope(K, p.map(([x, y]) => [x, -y, h]), c, k); };
  flat([[212.3, 823], [228, 820], [228, 836], [221.6, 836], [221.6, 829], [213.4, 830.3]], 17.9, rf, M.SHEET);
  { const q = [[226.6, 850.9], [211.8, 850.9], [211.8, 834.9], [226.6, 834.9]]; for (let i = 0; i < 3; i++) back(K, q[i], q[i + 1], z, 18.4, i < 2 ? [2.5, 7.4, 12.3] : [], 4); f.frame(0, 0, 1, 0, z); const [a, b, c, d] = [211.4, 228.6, 834.5, 851.3]; slope(K, [[a, -d, 18.4], [a, -c, 18.4], [218, -842.9, 19.6]], rf, M.SHEET); slope(K, [[a, -c, 18.4], [b, -c, 18.4], [b, -842.9, 19.6], [218, -842.9, 19.6]], rf, M.SHEET); slope(K, [[b, -d, 18.4], [a, -d, 18.4], [218, -842.9, 19.6], [b, -842.9, 19.6]], rf, M.SHEET); }
  // nízká tělocvična ve dvoře
  { const q = [n5, [193.1, 873.3], [190.1, 858.2], [211.5, 857.1], [211.6, 861], [226.3, 860.8]]; for (let i = 0; i < 5; i++) back(K, q[i], q[i + 1], z, 8, i == 2 || i == 4 ? [4.6] : [], 3.6, gw); flat([q[0], q[1], [193, 861.2], q[4], q[5]], 8, gw); flat([q[1], q[2], q[3], q[4], [193, 861.2]], 8.01, gw); }
  // střecha: křídla sedlová, nároží komolý jehlan s plošinou
  f.frame(0, 0, 1, 0, z); const X = .98039, Y = -.19706, sp = (u, i) => [182.2 + X * u + .19706 * i, 818.6 + Y * u + .98039 * i], P = (p, h) => [p[0], -p[1], h], roof = (...p) => slope(K, p, rf, M.SHEET), LS = 45.4, E = .74;
  const c0 = [SK[0] + .19, SK[1] - .74], c1 = [EK[0] + .74, EK[1] - .3], T1 = [230, 812.6], T2 = [234.2, 816.8], V = [229, 818.7], RS = sp(LS, 4.4), RE = [233.95, 819.6];
  for (const [a, b, i] of [[-.1, 10.1, 0], [10.1, 43.7, .3], [43.7, LS, 0]]) roof(P(sp(a, i - E), H), P(sp(b, i - E), H), P(sp(b, 4.4), RH), P(sp(a, 4.4), RH));
  for (const [a, b, x] of [[819.6, 821.1, 238.35], [821.1, 861.5, 238.2], [861.5, 871.9, 238.65]]) roof(P([x + E, a], H), P([x + E, b], H), P([233.95, b], RH), P([233.95, a], RH));
  roof(P(sp(-.1, 4.4), RH), P(RS, RH), P([231, 816.9], 19.6), P([231, 820.4], 17.8), P(sp(-.1, 12), 17.3)); roof(P(RE, RH), P([233.95, 871.9], RH), P([226, 871.9], 17.3), P([226, 819.6], 17.3));
  roof(P(sp(LS, -E), H), P(c0, H), P(T1, 22.5), P(RS, RH)); roof(P(c0, H), P(c1, H), P(T2, 22.5), P(T1, 22.5)); roof(P(c1, H), P([238.35 + E, 819.6], H), P(RE, RH), P(T2, 22.5)); roof(P(T1, 22.5), P(T2, 22.5), P(V, 20.6)); roof(P(T1, 22.5), P(V, 20.6), P(RS, RH)); roof(P(T2, 22.5), P(RE, RH), P(V, 20.6));
  // vikýře nad nárožím a na koncích křídel
  f.frame(...SK, ...EK, z); dormer(K, 2.8, -1, 18.4); f.frame(...s4, ...SK, z); dormer(K, 5, -.7, 18.2); f.frame(...EK, ...e1, z); dormer(K, 4.3, -.7, 18.2); f.frame(...s0, ...s1, z); dormer(K, 7.4, -.7, 18.2); f.frame(...e4, ...e5, z); dormer(K, 2, -.7, 18.2);
  // korouhev a dva anténní stožáry na plošině
  f.frame(...SK, ...EK, z); K.lathe(2.8, -6.3, 22.3, [[.2, 0], [.08, .5], [.18, .8], [.03, 1], [.03, 2.6], [0, 2.62]], 5, mt, M.SHEET); K.box(2.5, 3.2, -6.32, -6.28, 24.3, 24.55, mt, M.SHEET);
  for (const u of [.4, 5.2]) { K.box(u - .07, u + .07, -6.2, -6.06, 21.6, 26.6, gr, M.SHEET, false); for (const [a, b] of [[-.5, 0], [.5, 0], [0, .4]]) K.box(u + a - .1, u + a + .1, -6.2 + b, -6.02 + b, 24.3, 26.7, gw, 0); K.box(u - .5, u + .5, -6.16, -6.1, 25.3, 25.4, gr, M.SHEET, false); }
  // svody v koutech rizalitů
  for (const [a, b, u] of [[s2, s3, .14], [s2, s3, 33.4], [e2, e3, .14], [e2, e3, 40.26]]) { f.frame(...a, ...b, z); K.box(u - .06, u + .06, .24, .36, 0, 16, mt, M.SHEET, false); K.limb([u, .3, 16], [u, .72, 17.1], .06, .06, mt, M.SHEET, 4); }
  // sloupky na dlážděném nároží
  f.frame(0, 0, 1, 0, z); for (const [x, y] of [[232.9, 800.3], [236, 799.5], [237.7, 799.4], [239.7, 799.7], [241.3, 800.4], [242.5, 801.9]]) K.lathe(x, -y, -.15, [[.13, 0], [.08, .85], [.12, .97], [0, 1.12]], 6, mt, M.SHEET);
}

export default [[S, school]];
