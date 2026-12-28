// Známé domy mimo náměstí, vymodelované podle fotografií. Stejná stavebnice (Kit) a materiály jako square.js.
// Místo a půdorys jsou z mapy, výšky z ČÚZK a z fotografií, drobná výzdoba odhadem od oka.
import {Kit as Base, M, hex, mix, arch, rect, statue, text} from './square.js';

// volně stojící kvádry (komíny, atiky) jsou vidět i zezadu, ozdoby na zdi zadní stranu nepotřebují
class Kit extends Base {
  box(u0, u1, d0, d1, h0, h1, col, k = 0, bot = true) { super.box(u0, u1, d0, d1, h0, h1, col, k, bot); if (d0 <= -.4) this.quad(this.w(u0, d0, h0), this.w(u1, d0, h0), this.w(u1, d0, h1), this.w(u0, d0, h1), this.n(0, -1, 0), col, k); }
}
// ---------- společné díly
// svislá stěna délky L a výšky H s okny; okno = {u, y, w, h, r vzepětí oblouku, t druh skla, m členění}
function face(K, L, H, ws, {c, k = M.BOSS, rev = c, h0 = -1.5, dp = -.32}) {
  K.prism([[0, h0], [L, h0], [L, H], [0, H]], ws.map(q => q.r ? arch(q.u, q.y, q.w, q.h - q.r, q.r, 10) : rect(q.u, q.y, q.w, q.h)), dp, 0, c, k, rev);
  ws.forEach((q, i) => K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, dp + .1, q.t ?? 5, (i * .377 + L * .13) % 1, q.m ?? 2));
}
// šambrána, parapet a nadokenní římsa nebo trojúhelník
function trim(K, q, t, {ped = 0, sill = 1, f = .16} = {}) {
  const a = q.w / 2, y = q.y + q.h; if (q.r) K.prism(arch(q.u, q.y, q.w + f * 2, q.h - q.r, q.r + f, 10), [arch(q.u, q.y, q.w, q.h - q.r, q.r, 10)], 0, .09, t); else { for (const e of [-1, 1]) K.box(q.u + e * (a + f / 2) - f / 2, q.u + e * (a + f / 2) + f / 2, 0, .08, q.y, y + f, t, 0, false); K.box(q.u - a, q.u + a, 0, .08, y, y + f, t); }
  if (sill) K.box(q.u - a - .22, q.u + a + .22, 0, .2, q.y - .16, q.y, t);
  if (ped) { const h = y + f + .18, b = a + .42; K.box(q.u - b, q.u + b, 0, .28, h, h + .13, t); if (ped == 2) K.prism([[q.u - b, h + .13], [q.u + b, h + .13], [q.u, h + .13 + b * .42]], [[[q.u - b * .6, h + .2], [q.u + b * .6, h + .2], [q.u, h + .13 + b * .28]]], 0, .26, t); }
}
// průběžná římsa: pásy [spodek, vršek, vysazení] od u0 do u1
const bands = (K, u0, u1, l, t, k = 0) => { for (const [a, b, d] of l) K.box(u0 - d, u1 + d, -.2, d, a, b, t, k); };
// šikmá plocha střechy z bodů [u, d, h], normála míří vzhůru
function slope(K, p, c, k) {
  const q = p.map(a => K.w(...a)), a = q[1].map((v, i) => v - q[0][i]), b = q[q.length - 1].map((v, i) => v - q[0][i]); let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const l = Math.hypot(...n) * (n[1] < 0 ? -1 : 1); n = n.map(v => v / l);
  for (let i = 2; i < q.length; i++) K.tri(q[0], q[i - 1], q[i], n, c, k);
}
const urn = (K, u, d, h, s, c) => K.lathe(u, d, h, [[.42, 0], [.42, .18], [.2, .3], [.24, .42], [.5, .85], [.56, 1.15], [.44, 1.25], [.5, 1.38], [.25, 1.5], [0, 1.52]].map(q => [q[0] * s, q[1] * s]), 10, c, M.STONE);
const obelisk = (K, u, d, h, s, c) => { K.box(u - .42 * s, u + .42 * s, d - .42 * s, d + .42 * s, h, h + .3 * s, c); K.lathe(u, d, h + .3 * s, [[.5, 0], [.5, .12], [.36, .2], [.17, 1.75], [.24, 1.8], [.24, 1.9], [0, 1.92]].map(q => [q[0] * s, q[1] * s]), 4, c, 0, Math.PI / 4, true); K.ball(u, d, h + 2.34 * s, .2 * s, c, 0); };

// místní souřadnice domu: F(u0, d0, u1, d1) nastaví rám zdi mezi dvěma body půdorysu (ven je vpravo od směru)
const xy = ({A, u: [ux, uy]}, u, d) => [A[0] + ux * u + uy * d, A[1] + uy * u - ux * d];
const site = (K, S, z) => (u0, d0, u1, d1) => K.frame(...xy(S, u0, d0), ...xy(S, u1, d1), z);
// zábradlí s kuželkami mezi u0 a u1
function balustrade(K, u0, u1, d, h, t, H = .95, step = .32, post = 3.2) {
  K.box(u0, u1, d - .16, d + .16, h, h + .14, t); K.box(u0, u1, d - .18, d + .18, h + H - .14, h + H, t); const n = Math.max(1, Math.round((u1 - u0) / post)), w = (u1 - u0) / n; for (let i = 0; i <= n; i++) { const u = Math.max(u0 + .2, Math.min(u1 - .2, u0 + i * w)); K.box(u - .22, u + .22, d - .2, d + .2, h, h + H + .04, t); }
  for (let i = 0; i < n; i++) for (let u = u0 + i * w + .42; u < u0 + (i + 1) * w - .35; u += step) K.lathe(u, d, h + .14, [[.05, 0], [.1, .22], [.04, .5], [.07, H - .28]], 5, t, 0);
}
// kovaná mříž na hřebeni střechy
const crest = (K, u0, u1, d, h, c, H = .9) => { for (const e of [.12, H * .7]) K.box(u0, u1, d - .02, d + .02, h + e, h + e + .05, c, M.SHEET); const n = Math.round((u1 - u0) / .42); for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n; K.box(u - .02, u + .02, d - .02, d + .02, h, h + H * (i % 2 ? .75 : 1), c, M.SHEET); if (i % 2 == 0) K.box(u - .09, u + .09, d - .02, d + .02, h + H * .84, h + H * .9, c, M.SHEET); } for (const u of [u0, u1]) { K.lathe(u, d, h, [[.1, 0], [.05, .3], [.04, H * 2], [.13, H * 2.1], [.03, H * 2.25], [0, H * 2.7]], 6, c, M.SHEET); K.box(u - .28, u + .28, d - .02, d + .02, h + H * 2.32, h + H * 2.4, c, M.SHEET); } };
const finial = (K, u, d, h, s, c) => K.lathe(u, d, h, [[.3, 0], [.3, .15], [.12, .3], [.34, .6], [.36, .8], [.12, 1.05], [.2, 1.2], [.05, 1.4], [.04, 2.1], [0, 2.15]].map(q => [q[0] * s, q[1] * s]), 8, c, M.SHEET);
const cols = (K, us, d, h, H, r, t) => { for (const u of us) { K.box(u - r * 1.45, u + r * 1.45, d - r * 1.45, d + r * 1.45, h, h + .22, t); K.lathe(u, d, h + .22, [[r * 1.3, 0], [r * 1.25, .12], [r, .2], [r * .84, H - .62], [r * 1.05, H - .56], [r * .9, H - .5], [r * 1.35, H - .34], [0, H - .34]], 12, t, 0); K.box(u - r * 1.45, u + r * 1.45, d - r * 1.45, d + r * 1.45, h + H - .16, h + H, t); } };

// ---------- vlakové nádraží (1908, architekt Gustav Kulhavý), podoba po opravě z roku 2024
// osa u běží od severu k jihu podél Nádražní, d ven do ulice; dům je souměrný kolem u = 58,4
const ST = {A: [998.2, 4.1], u: [.2836, -.9589], L: 116.8, D: 20.4, box: [-2, 118.8, -20.7, 7], at: [5, 30, 58, 85, 112], solid: [[48.9, 67.8, -2, 3.8]]};
function station(K, z) {
  const {L, D} = ST, F = site(K, ST, z), C = 58.4;
  const c = hex(0xddc38f), t = hex(0xe5cfa2), sl = hex(0x3d434c), br = hex(0x5a4034), dk = hex(0x23262a), so = hex(0xb5aa95), wd = hex(0x4a2c1c), O = {c}, cap = hex(0x5b6166);
  const base = () => F(0, 0, L, 0);
  const plinth = (a, b, d = .1) => K.box(a, b, -.2, d, -1.5, .55, so, M.STONE);
  // --- krajní pavilony: tři podlaží, valbová střecha s komínem, štítek do ulice
  for (const s of [0, 1]) {
    const u0 = s ? 101.4 : 0, u1 = s ? L : 15.3, w = u1 - u0, H = 12, P = 13.35, m = w / 2;
    F(u0, 0, u1, 0); { const g = [{u: 2.6, y: .95, w: 1.25, h: 2.35}, {u: w - 2.6, y: .95, w: 1.25, h: 2.35}, {u: m, y: .7, w: 2.9, h: 3.1, r: 1.05, m: 3}], a = [{u: 2.6, y: 5.3, w: 1.2, h: 2.4}, {u: w - 2.6, y: 5.3, w: 1.2, h: 2.4}, {u: m, y: 5.2, w: 2.2, h: 2.55}], b = [{u: 2.6, y: 9.1, w: 1.15, h: 1.95}, {u: w - 2.6, y: 9.1, w: 1.15, h: 1.95}, ...[-.85, 0, .85].map(e => ({u: m + e, y: 9.1, w: .68, h: 1.95, m: 1}))];
      face(K, w, H, [...g, ...a, ...b], O); plinth(0, w); g.forEach(q => trim(K, q, t, {sill: !q.r, f: q.r ? .3 : .16})); trim(K, a[0], t, {ped: 2}); trim(K, a[1], t, {ped: 2}); trim(K, a[2], t, {ped: 1}); trim(K, b[0], t); trim(K, b[1], t); K.box(m - 1.35, m + 1.35, 0, .1, 11.05, 11.25, t); K.box(m - 1.45, m + 1.45, 0, .2, 8.9, 9.08, t); K.box(m - 1.35, m + 1.35, 0, .08, 8.1, 8.75, t);
      for (const e of [-1, 1]) { K.box(m + e * 2.15 - .42, m + e * 2.15 + .42, 0, .14, 4.75, H, t); K.box(m + e * 2.15 - .5, m + e * 2.15 + .5, 0, .24, 11, 11.7, t); K.ball(m + e * 2.15, .22, 11.35, .2, t, 0); }
      // štítek s nástavci, vázy na nárožích
      K.box(m - 2.7, m + 2.7, -.5, .12, H, P, t); K.prism([...[[m - 1.9, P], [m + 1.9, P], [m + 1.6, P + .25], [m + 1.15, P + .5], [m + 1.05, P + 1]], ...arch(m, P + 1, 2.1, 0, .85, 10).slice(2), [m - 1.15, P + .5], [m - 1.6, P + .25]], [], -.45, .1, t, 0, null, true); K.prism(arch(m, P + .95, 2.35, 0, 1.05, 10), [arch(m, P + .94, 1.85, 0, .72, 10)], -.5, .3, t); K.prism(arch(m, P + .1, .9, .5, .4, 8), [], .1, .22, t);
      for (const e of [-1, 1]) obelisk(K, m + e * 2.35, -.2, P + .1, .62, t); for (const u of [.45, w - .45]) urn(K, u, -.45, P + .1, .85, t); }
    // boční průčelí: jižní s portálem a sloupy, severní s velkými obloukovými okny
    if (s) { F(L, 0, L, -D); const n = [2.5, 6.1, 14.3, 17.9], e = D / 2, g = n.map(u => ({u, y: .95, w: 1.25, h: 2.3})), a = n.map(u => ({u, y: 5.2, w: 1.15, h: 2.4})), b = n.map(u => ({u, y: 9.1, w: 1.1, h: 1.95})), x = [{u: e, y: .1, w: 1.5, h: 3.1, t: 2, m: 2}, {u: e, y: 5.7, w: 1.35, h: 3.3, r: .67}, {u: e, y: 10, w: 1.1, h: 1.3}]; face(K, D, H, [...g, ...a, ...b, ...x], O); plinth(0, e - 1.6); plinth(e + 1.6, D); g.forEach(q => trim(K, q, t)); a.forEach(q => trim(K, q, t, {ped: 2})); b.forEach(q => trim(K, q, t)); trim(K, x[1], t, {f: .24}); trim(K, x[2], t);
      for (const i of [-1, 1]) { K.box(e + i * 1.55 - .3, e + i * 1.55 + .3, 0, .75, -.5, .6, so, M.STONE); K.lathe(e + i * 1.55, .45, .6, [[.27, 0], [.24, .2], [.21, 2.5], [.3, 2.65], [.3, 2.8], [0, 2.8]], 10, t, 0); K.prism([[e + i * 2.1, 4], [e + i * 1.1, 4.55], [e + i * .75, 4.45], [e + i * .9, 4]], [], 0, .75, t); } K.box(e - 2.1, e + 2.1, 0, .85, 3.4, 4, t); K.prism([[-.45, 4], [.45, 4], [.55, 4.8], [0, 5.2], [-.55, 4.8]].map(q => [e + q[0], q[1]]), [], 0, .35, t); K.box(e - 1.5, e + 1.5, -.5, .1, H, P, t); K.prism(arch(e, P, 2.6, 0, .85, 10), [], -.45, .15, t, 0, null, true); }
    else { F(0, -D, 0, 0); const n = [3.4, 8, 12.2, 16.9], a = n.map(u => ({u, y: 5.2, w: 1.7, h: 2.75, r: .55})), b = [2.8, 4, 8, 12.2, 16.3, 17.5].map((u, i) => ({u, y: 9.1, w: i % 5 < 2 || i > 3 ? .85 : 1.15, h: 1.95, m: 1})), g = [{u: 3.4, y: .1, w: 1.8, h: 2.9, t: 2}, {u: 8, y: .95, w: 1.5, h: 2.2}, {u: 12.2, y: .1, w: 1.1, h: 2.6, t: 2}, {u: 16.9, y: .95, w: 1.25, h: 2.3}]; face(K, D, H, [...g, ...a, ...b], O); plinth(4.6, 11.3); plinth(13, D); g.forEach(q => trim(K, q, t, {sill: q.t != 2})); a.forEach(q => { trim(K, q, t, {f: .22}); K.box(q.u - .2, q.u + .2, 0, .24, q.y + q.h - .1, q.y + q.h + .5, t); }); b.forEach(q => trim(K, q, t)); K.box(1.9, 4.9, 0, 2.2, 3.35, 3.5, dk, M.SHEET); }
    // zadní strana a krátké boky nad nižšími křídly
    F(u1, -D, u0, -D); { const n = [2.6, w / 2, w - 2.6]; face(K, w, H, n.flatMap(u => [{u, y: 5.2, w: 1.2, h: 2.4}, {u, y: 9.1, w: 1.1, h: 1.95}]), O); } if (s) F(u0, -D, u0, 0); else F(u1, 0, u1, -D); face(K, D, H, [], O);
    // římsy dokola a atika
    for (const f of [[u0, 0, u1, 0], [u1, 0, u1, -D], [u1, -D, u0, -D], [u0, -D, u0, 0]]) { const l = F(...f); bands(K, 0, l, [[4.35, 4.5, .1], [4.5, 4.7, .24], [H - .5, H - .3, .16], [H - .3, H - .08, .42], [H - .08, H + .08, .66]], t); K.box(-.66, l + .66, -.2, .68, H + .08, H + .12, cap, M.SHEET); K.box(-.05, l + .05, -.45, .05, H, P, t); K.box(-.14, l + .14, -.55, .14, P, P + .12, t); if (f[1] != f[3] || f[1] == 0) for (const u of [.5, l - .5]) K.box(u - .42, u + .42, 0, .09, 4.7, H - .5, t, M.BOSS); }
    base(); { const e = .45, h = P - .5, r = 16.7, a = u0 + e, b = u1 - e, q = u0 + m, d0 = -m * .95, d1 = -D + m * .95; slope(K, [[a, -e, h], [b, -e, h], [q, d0, r]], sl, M.SLATE); slope(K, [[b, -D + e, h], [a, -D + e, h], [q, d1, r]], sl, M.SLATE); slope(K, [[b, -e, h], [b, -D + e, h], [q, d1, r], [q, d0, r]], sl, M.SLATE); slope(K, [[a, -D + e, h], [a, -e, h], [q, d0, r], [q, d1, r]], sl, M.SLATE);
      const g = -D * .42; K.box(q + .2, q + 1.7, g - .55, g + .55, 14.6, 18.1, hex(0x8a4a38), M.BRICK); K.box(q + .05, q + 1.85, g - .7, g + .7, 18.1, 18.3, hex(0x7a4334), M.BRICK); }
  }
  // zděné spojky k nástupištím se zasklenou chodbou v patře
  for (const s of [0, 1]) { s ? F(L, -16.4, L + 8, -16.4) : F(-8, -16.4, 0, -16.4); const x = s ? 8 : 0; face(K, 8, 4.5, s ? [{u: 2.4, y: .05, w: 1.9, h: 2.9, t: 2}, {u: 5.6, y: .05, w: 1.9, h: 2.9, t: 2}] : [{u: 1.8, y: .05, w: 1.5, h: 2.8, r: .4}, {u: 4, y: .05, w: 1.3, h: 3, t: 2}, {u: 6.2, y: .05, w: 1.5, h: 2.8, r: .4}], O); K.box(0, 8, -4, .2, 4.5, 4.72, t); K.box(x ? 7.4 : -.1, x ? 8.1 : .6, -.5, .12, 4.7, 8.3, t); K.box(0, 8, -.25, .08, 4.72, 5.3, t);
    for (let i = 0; i < 6; i++) K.glass(1.1 + i * 1.12, 5.3, 1.12, 2.4, -.05, 6, .2 + i * .1, 3); K.box(0, 8, -4, .35, 7.7, 7.95, dk, M.SHEET); F(s ? L + 8 : -8, s ? -16.4 : -20.4, s ? L + 8 : -8, s ? -20.4 : -16.4); K.box(0, 4, -.3, 0, -1.5, 5.3, c, M.BOSS); }
  // --- nižší křídla: šest obloukových oken pod vlnovkou římsy
  for (const s of [0, 1]) {
    const u0 = s ? 72.6 : 15.3, w = s ? 28.8 : 28.8, n = 6, b = w / n, H = 9.7, hump = u => { const q = Math.abs(((u / b) % 1 + 1) % 1 - .5) * b; return q < 1.55 ? .62 * Math.cos(q / 1.55 * Math.PI / 2) ** .8 : 0; };
    for (const back of [0, 1]) {
      back ? F(u0 + w, -D, u0, -D) : F(u0, -2.2, u0 + w, -2.2); const up = Array.from({length: n}, (_, i) => ({u: (i + .5) * b, y: 4.95, w: 2, h: 2.9, r: .8, m: 3})), dn = up.map(({u}, i) => { const door = !back && (s ? i == 3 || i == 4 : i == 1 || i == 5); return {u, y: door ? .05 : .55, w: 2.05, h: door ? 3.35 : 2.85, t: door ? 2 : 5, m: 3}; });
      face(K, w, H, [...dn, ...up], O); if (!back) plinth(0, w, .06); dn.forEach(q => trim(K, q, t, {sill: 0, f: .12})); up.forEach(q => { trim(K, q, t, {f: .2}); K.box(q.u - .17, q.u + .17, 0, .2, q.y + q.h - .12, q.y + q.h + .42, t); });
      bands(K, 0, w, [[4.2, 4.35, .08], [4.35, 4.52, .2]], t); for (let i = 0; i <= n; i++) { const a = Math.max(.35, Math.min(w - .35, i * b)); K.box(a - .35, a + .35, 0, .1, 4.52, 8.55, t, M.BOSS); K.box(a - .42, a + .42, 0, .18, 8.2, 8.4, t); }
      const N = n * 14, top = [], bot = []; for (let i = 0; i <= N; i++) { const u = i / N * w; top.push([u, 8.95 + hump(u)]); bot.unshift([u, 8.6 + hump(u)]); } K.prism([...top, ...bot], [], 0, .34, t); K.prism([...top.map(q => [q[0], q[1] + .07]), ...[...top].reverse()], [], 0, .42, cap, M.SHEET); K.box(0, w, -.4, .12, H, H + .14, cap, M.SHEET);
    }
    base(); const e = -2.4, r = 12.7, m = (e - D) / 2; slope(K, [[u0, e, H], [u0 + w, e, H], [u0 + w, m, r], [u0, m, r]], sl, M.SLATE); slope(K, [[u0, -D, H], [u0 + w, -D, H], [u0 + w, m, r], [u0, m, r]], sl, M.SLATE); K.box(u0, u0 + w, m - .15, m + .15, r - .08, r + .07, cap, M.SHEET);
    for (let i = 0; i < n; i++) { const u = u0 + (i + .5) * b, d = e + (m - e) * .3, h = H + (r - H) * .3; K.prism(arch(u, h - .1, .7, .35, .3, 6), [], d - 1.6, d, sl, M.SHEET); }
  }
  // markýza nad vchody jižního křídla
  F(72.6, -2.2, 101.4, -2.2); K.box(13.2, 24, 0, 2.6, 3.95, 4.12, dk, M.SHEET); K.box(13.2, 24, 2.5, 2.62, 3.85, 4.25, dk, M.SHEET); for (const u of [14.5, 18.6, 22.7]) K.limb([u, 0, 6.3], [u, 2.4, 4.2], .03, .03, dk, M.SHEET, 5); for (const u of [15.5, 18.6, 21.7]) K.box(u - .25, u + .25, 1.1, 1.3, 3.92, 3.95, [1, .9, .7], M.LAMP);
  // --- boky střední části s orly na nárožích
  for (const s of [0, 1]) {
    const u0 = s ? 67.8 : 44.1, w = 4.9, H = 12.1, P = 13.2, o = s ? w - .35 : .35; F(u0, .7, u0 + w, .7); const x = s ? 2.7 : 2.2;
    const g = {u: x, y: .55, w: 2, h: 2.7, r: .75, m: 3}, a = [-.62, .62].map(e => ({u: x + e, y: 4.95, w: .85, h: 2.3, m: 1})), b = [-.62, .62].map(e => ({u: x + e, y: 8.9, w: .85, h: 1.8, m: 1})); face(K, w, H, [g, ...a, ...b], O); plinth(0, w); trim(K, g, t, {f: .24, sill: 0}); for (const q of [...a, ...b]) trim(K, q, t, {f: .1}); K.box(x - 1.5, x + 1.5, 0, .28, 7.5, 7.63, t); K.prism([[x - 1.5, 7.63], [x + 1.5, 7.63], [x, 8.25]], [], 0, .24, t); K.box(o - .4, o + .4, 0, .14, 4.7, H - .4, t, M.BOSS); K.box(o - .48, o + .48, 0, .25, 10.7, 11.5, t); K.ball(o, .24, 11.1, .22, t, 0);
    if (s) F(u0 + w, .7, u0 + w, -D); else F(u0, -D, u0, .7); const l = D + .7; face(K, l, H, [1, 2, 3, 4].map(i => ({u: s ? 3 + i * 3.6 : l - 3 - i * 3.6, y: 10.9, w: .9, h: .7, m: 0})), O); bands(K, 0, l, [[H - .35, H - .15, .2], [H - .15, H + .08, .5]], t); K.box(0, l, -.4, .02, H, P, t); K.box(-.06, l + .06, -.45, .08, P, P + .12, t);
    F(u0, .7, u0 + w, .7); bands(K, 0, w, [[4.35, 4.5, .1], [4.5, 4.7, .22], [H - .5, H - .3, .14], [H - .3, H - .08, .35], [H - .08, H + .08, .55]], t); K.box(0, w, -.4, .02, H, P, t); K.box(-.06, w + .06, -.45, .08, P, P + .12, t); F(u0 + w, -D, u0, -D); face(K, w, H, [], O);
    // orel se složenými křídly
    F(u0, .7, u0 + w, .7); K.box(o - .5, o + .5, -1, .1, P, P + .35, t); { const d = -.45, h = P + .35, q = t; K.limb([o, d, h + .35], [o, d + .1, h + 1.05], .24, .3, q, M.STONE, 9); K.ball(o, d + .18, h + 1.5, .17, q, M.STONE, 1.1); K.limb([o, d + .3, h + 1.5], [o, d + .42, h + 1.42], .07, .02, q, M.STONE, 5); for (const e of [-1, 1]) K.limb([o + e * .3, d + .02, h + 1.15], [o + e * .24, d - .2, h + .2], .16, .07, q, M.STONE, 7); K.limb([o, d - .1, h + .4], [o, d - .35, h - .02], .16, .1, q, M.STONE, 6); }
    base(); const a0 = s ? u0 : u0 + .3, a1 = s ? u0 + w - .3 : u0 + w, hi = 15.1, lo = P - .5; slope(K, s ? [[a0, .2, hi], [a1, .2, lo], [a1, -D, lo], [a0, -D, hi]] : [[a1, .2, hi], [a0, .2, lo], [a0, -D, lo], [a1, -D, hi]], sl, M.SLATE); F(s ? u0 : u0 + w, .2, s ? u0 + w : u0, .2); K.prism([[0, P - .6], [w, P - .6], [0, hi]], [], -.2, .02, c, 0, null, true);
  }
  // --- věže po stranách vchodu
  for (const s of [0, 1]) {
    const u0 = s ? 62.5 : 48.9, w = 5.3, d = 3.8, H = 13.3, P = 15.75, m = w / 2, dp = 5.7;
    F(u0, d, u0 + w, d); { const q = [{u: m, y: 1.2, w: 1.2, h: 2}, {u: m, y: 5, w: 1.25, h: 2.55}, {u: m, y: 9, w: 1.15, h: 1.65}]; face(K, w, H, q, O); plinth(0, w, .16); trim(K, q[0], t); trim(K, q[1], t); trim(K, q[2], t, {f: .22}); K.box(m - 1, m + 1, 0, .3, 7.95, 8.12, cap, M.SHEET); K.box(m - .5, m + .5, 0, .1, 8.15, 8.6, t); K.ball(m, .12, 11.05, .2, t, 0); for (const e of [-1, 1]) K.limb([m + e * .15, .1, 11.1], [m + e * .55, .1, 10.95], .12, .06, t, 0); K.prism([[m - .7, 4.75], [m + .7, 4.75], [m + .5, 4.55], [m - .5, 4.55]], [], 0, .2, t); }
    const q = [{u: dp / 2, y: 5, w: 1, h: 2.55}, {u: dp / 2, y: 9, w: 1, h: 1.65}]; F(u0 + w, d, u0 + w, d - dp); face(K, dp, H, s ? q : [], O); if (s) q.forEach(a => trim(K, a, t)); F(u0, d - dp, u0, d); face(K, dp, H, s ? [] : q, O); if (!s) q.forEach(a => trim(K, a, t));
    for (const f of [[u0, d, u0 + w, d], [u0 + w, d, u0 + w, d - dp], [u0, d - dp, u0, d]]) { const l = F(...f); bands(K, 0, l, [[4.3, 4.5, .12], [4.5, 4.75, .28], [H - .75, H - .55, .16], [H - .55, H - .3, .3], [H - .3, H - .02, .62], [H - .02, H + .14, .8]], t); K.box(-.8, l + .8, -.2, .82, H + .14, H + .19, cap, M.SHEET); for (const u of [.62, l - .62]) { K.box(u - .5, u + .5, 0, .14, 4.75, 10.7, t, M.BOSS); K.box(u - .58, u + .58, 0, .22, 10.7, 10.85, t); K.box(u - .46, u + .46, 0, .2, 10.85, 11.6, t); for (const e of [-1, 1]) K.ball(u + e * .38, .24, 11.45, .17, t, 0); K.box(u - .6, u + .6, 0, .28, 11.6, 11.75, t); } for (let u = .3; u < l - .2; u += .5) K.box(u, u + .24, .3, .5, H - .52, H - .3, t, 0, false); }
    // atika věže se čtyřbokými jehlanci
    base(); K.box(u0 + .1, u0 + w - .1, d - dp, d - .1, H, P, t); K.box(u0 + .7, u0 + w - .7, d - 1, d - .02, H + .75, P - .65, c); for (const e of [.62, w - .62]) K.box(u0 + e - .55, u0 + e + .55, d - 1.2, d + .02, H, P, t, M.BOSS); K.box(u0 - .1, u0 + w + .1, d - dp - .1, d + .1, P, P + .22, t); for (const e of [.65, w - .65]) obelisk(K, u0 + e, d - .7, P + .22, .95, t);
  }
  // --- vchod: prosklená stěna haly, terasa, dveře pod markýzou
  F(54.2, -1.9, 62.5, -1.9); { const w = 8.3, m = w / 2, H = 15.6, x = [[1.13, 1.95], [m, 3.65], [w - 1.13, 1.95]], q = x.flatMap(([u, a]) => [{u, y: 5.5, w: a, h: 3.1, t: 4, m: 0}, {u, y: 9, w: a, h: 2.75, t: 4, m: 0}]); face(K, w, H, q, {c: t, k: 0, dp: -.5}); for (const u of [m - 2.05, m + 2.05]) K.box(u - .22, u + .22, 0, .18, 4.6, 12, t); bands(K, 0, w, [[12, 12.2, .1], [12.9, 13.1, .3], [13.1, 13.35, .55]], t); K.box(0, w, 0, .6, 13.35, 13.4, cap, M.SHEET);
    // nápis a znak města se dvěma postavami
    K.box(m - 2, m + 2, 0, .14, 13.9, 14.75, t); text(K, m, 14.05, .55, 'MCMVIII', .14, hex(0xb0935a), 0); K.box(0, w, -.3, .16, 15.4, 15.6, t); K.prism([[-2.5, 15.6], [2.5, 15.6], [2.2, 16], [1.6, 16.2], [1.3, 17.4], [.7, 18], [-.7, 18], [-1.3, 17.4], [-1.6, 16.2], [-2.2, 16]].map(p => [m + p[0], p[1]]), [], -.4, .05, t, 0, null, true); K.prism([[-.75, 17.7], [.75, 17.7], [.85, 16.6], [.5, 15.9], [0, 15.6], [-.5, 15.9], [-.85, 16.6]].map(p => [m + p[0], p[1]]), [], .05, .28, t); K.prism([[-.5, 17.4], [.5, 17.4], [.55, 16.7], [0, 16], [-.55, 16.7]].map(p => [m + p[0], p[1]]), [], .28, .34, c); K.lathe(m, 0, 17.9, [[.5, 0], [.6, .2], [.45, .3], [.55, .5], [.2, .75], [0, .9]], 8, t, 0);
    for (const e of [-1, 1]) { const u = m + e * 1.35; K.limb([u, .15, 16.1], [u - e * .15, .2, 17], .3, .24, t, 0, 8); K.ball(u - e * .12, .25, 17.4, .18, t, 0, 1.15); K.limb([u - e * .2, .25, 17], [m + e * .75, .25, 17.35], .1, .08, t, 0); K.limb([u, .25, 16.15], [u + e * .75, .3, 15.95], .2, .13, t, 0); K.limb([u + e * .1, .2, 16.9], [u + e * .4, .25, 16.3], .1, .08, t, 0); } }
  F(54.2, 2.9, 62.5, 2.9); { const w = 8.3, m = w / 2, x = [1.45, m, w - 1.45], q = x.map(u => ({u, y: .05, w: 2.3, h: 2.75, t: 6, m: 2})), v = x.map(u => ({u, y: 3, w: 2.3, h: .75, t: 6, m: 3})); face(K, w, 4.45, [...q, ...v], {c: wd, k: M.WOOD}); for (const u of [.12, m - 1.36, m + 1.36, w - .12]) K.box(u - .12, u + .12, 0, .12, 0, 4, wd, M.WOOD); K.box(0, w, -4.8, .1, 4.3, 4.6, t); }
  F(53.4, 2.9, 63.4, 2.9); { const w = 10; K.box(0, w, .9, 3.4, 4.12, 4.28, dk, M.SHEET); K.box(.9, w - .9, 0, .9, 4.12, 4.28, dk, M.SHEET); K.prism([[0, 4], [w, 4], [w + .15, 4.7], [-.15, 4.7]], [], 3.3, 3.45, dk, M.SHEET, null, true); for (const e of [0, 1]) K.box(e ? w - .1 : 0, e ? w : .1, .95, 3.4, 4, 4.65, dk, M.SHEET); for (let i = 0; i < 5; i++) K.box(1.1 + i * 1.95 - .14, 1.1 + i * 1.95 + .14, 1.9, 2.18, 4.08, 4.12, [1, .9, .7], M.LAMP); for (const u of [3.1, 6.9]) K.limb([u, 1, 3.95], [u, 1.02, 3.95], .22, .22, dk, M.SHEET, 10); }
  // --- hala: zdi nad boky, měděná kupole, koruna s plošinou a vázou
  const h0 = 15.6, a0 = 49, a1 = 67.8, d0 = -1.9, d1 = -D; for (const f of [[a1, d0, a1, d1], [a1, d1, a0, d1], [a0, d1, a0, d0]]) { const l = F(...f), back = f[1] == f[3]; face(K, l, h0, back ? [{u: l / 2, y: 6, w: 8, h: 6, r: 3, t: 4, m: 0}] : [], {c: t, k: 0}); bands(K, 0, l, [[h0 - .5, h0 - .25, .2], [h0 - .25, h0, .45]], t); }
  base(); for (const u of [a0 + .6, a1 - .6]) obelisk(K, u, d1 + .6, h0, .95, t); K.quad(K.w(a0, d0, h0), K.w(a1, d0, h0), K.w(a1, d1, h0), K.w(a0, d1, h0), K.n(0, 0, 1), cap, M.SHEET);
  { const N = 7, cd = -10.6, U0 = (a1 - a0) / 2 - .2, V0 = (d0 - d1) / 2 - .2, V1 = (d0 + d1) / 2, r = 4.7, hh = 5.1, P = i => { const a = i / N * 1.36, q = (1 - Math.cos(a)) / (1 - Math.cos(1.36)), s = Math.sin(a) / Math.sin(1.36); return {u: U0 + (r - U0) * q, v: V0 + (r - V0) * q, m: V1 + (cd - V1) * q, h: h0 + .1 + s * hh, nr: Math.cos(a), nh: Math.sin(a) + .12}; }, sd = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let i = 0; i < N; i++) { const A = P(i), B = P(i + 1); for (const [x, y] of sd) { const pt = (Q, e) => K.w(C + (x ? x : e * -y) * Q.u, Q.m + (y ? y : e * x) * Q.v, Q.h), n = Q => { const l = Math.hypot(Q.nr, Q.nh); return K.n(x * Q.nr / l, y * Q.nr / l, Q.nh / l); }; K.quad(pt(A, -1), pt(A, 1), pt(B, 1), pt(B, -1), [n(A), n(A), n(B), n(B)], br, M.SEAM); } for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) K.limb([C + x * A.u, A.m + y * A.v, A.h], [C + x * B.u, B.m + y * B.v, B.h], .1, .1, br, M.SHEET, 5); }
    const q = h0 + hh + .1, b2 = mix(br, [0, 0, 0], .3), bx = (e, a, b, k = br) => K.box(C - r - e, C + r + e, cd - r - e, cd + r + e, a, b, k, M.SHEET); bx(.35, q - .1, q + .15); bx(-.15, q + .15, q + 1.9, b2); bx(.2, q + 1.9, q + 2.05); bx(.55, q + 2.05, q + 2.3); bx(.75, q + 2.3, q + 2.4);
    for (const [x, y] of sd) { F(C, cd, C + 1, cd); const e = r - .15; for (let i = 0; i < 6; i++) { const s = (i - 2.5) * 1.5, o = (a, b, h, g) => { const U = x ? [x * e, x * (e + .1)] : [s - a, s + a], V = x ? [s - a, s + a] : [y * e, y * (e + .1)]; K.box(Math.min(...U), Math.max(...U), Math.min(...V), Math.max(...V), h, g, br, M.SHEET); }; o(.52, 0, q + .5, q + 1.5); } } base();
    for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { K.limb([C + x * (r + .15), cd + y * (r + .15), q + .2], [C + x * (r + .35), cd + y * (r + .35), q + 1.95], .22, .34, br, M.SHEET, 6); K.lathe(C + x * (r + .55), cd + y * (r + .55), q + 2.4, [[.2, 0], [.26, .2], [.1, .5], [0, .55]], 6, br, M.SHEET); }
    const T = q + 2.4, R = r + .6; for (const [x, y] of sd) slope(K, x ? [[C + x * r, cd - r, T], [C + x * r, cd + r, T], [C + x * .6, cd + .6, T + 1.7], [C + x * .6, cd - .6, T + 1.7]] : [[C - r, cd + y * r, T], [C + r, cd + y * r, T], [C + .6, cd + y * .6, T + 1.7], [C - .6, cd + y * .6, T + 1.7]], br, M.SEAM); K.lathe(C, cd, T + 1.6, [[.75, 0], [.75, .2], [.35, .4], [.3, .6], [.75, 1.05], [.8, 1.3], [.5, 1.6], [.2, 1.75], [.22, 2], [.05, 2.3], [.03, 3], [0, 3.02]], 10, br, M.SHEET);
    for (const [x, y] of sd) for (const h of [.65, 1.25]) K.box(x ? C + x * R - .02 : C - R, x ? C + x * R + .02 : C + R, y ? cd + y * R - .02 : cd - R, y ? cd + y * R + .02 : cd + R, T + h, T + h + .035, dk, M.SHEET); for (let i = 0; i < 5; i++) for (const [x, y] of sd) { const e = (i - 2) * R / 2, u = x ? C + x * R : C + e, v = y ? cd + y * R : cd + e; K.box(u - .02, u + .02, v - .02, v + .02, T, T + 1.27, dk, M.SHEET); }
  }
}

// ---------- Jihočeské muzeum (1903), průčelí do parku u Mlýnské stoky a zadní strana do Dukelské
// osa u běží od jihu k severu podél průčelí do parku, d ven do parku
const MU = {A: [208, -274.1], u: [-.4507, .8927], L: 67.9, D: 20.2, box: [-1, 69, -23, 7], at: [5, 34, 63], solid: [[28.6, 39.3, 4, 7.4]]};
function museum(K, z) {
  const F = site(K, MU, z), {L} = MU, C = 33.95, c = hex(0xc4a56c), t = hex(0xd0b480), so = hex(0xa49c8e), sl = hex(0x343a42), fe = hex(0x1c2023), O = {c}, W = {c, k: 0}, cap = hex(0x4a5056);
  // společné římsy podlaží: sokl, nad přízemím, nad prvním patrem
  const lines = (l, H) => { K.box(0, l, -.2, .14, -1.5, .7, so, M.STONE); bands(K, 0, l, [[1.75, 1.95, .16], [7.1, 7.3, .12], [7.3, 7.65, .34], [7.95, 8.1, .1], [13.7, 13.9, .14], [13.9, 14.2, .4], [H - 1.05, H - .8, .14], [H - .3, H - .05, .62], [H - .05, H + .08, .8]], t); for (let u = .25; u < l - .2; u += .62) K.box(u, u + .26, .1, .55, H - .72, H - .3, t, 0, false); K.box(-.75, l + .75, -.3, .78, H + .08, H + .12, cap, M.SHEET); };
  const cell = u => ({u, y: .75, w: 1.1, h: .7, m: 2}), ga = (u, w = 1.6) => ({u, y: 3.15, w, h: 2.9, r: w / 2, m: 3}), pair = (u, y = 15, h = 1.95) => [-.5, .5].map(e => ({u: u + e, y, w: .72, h, r: .36, m: 1}));
  // hladké patro nad bosovaným přízemím: dvě zdi nad sebou
  const wall = (l, H, g, up, o = {}) => { face(K, l, 7.6, g, O); face(K, l, H, up, {...W, h0: 7.6}); lines(l, o.H ?? H); g.forEach(q => q.r && (trim(K, q, t, {f: .3}), K.box(q.u - .2, q.u + .2, 0, .2, q.y + q.h - .15, q.y + q.h + .55, t))); };
  const pil = (us, y0, y1, w = .34) => { for (const u of us) { K.box(u - w, u + w, 0, .11, y0, y1, t); K.box(u - w - .08, u + w + .08, 0, .2, y0, y0 + .28, t); K.box(u - w - .06, u + w + .06, 0, .2, y1 - .55, y1, t); K.ball(u, .2, y1 - .3, .16, t, 0); } };
  const pairTrim = (u, y, h) => { for (const e of [-1, 0, 1]) K.box(u + e * .98 - .1, u + e * .98 + .1, 0, .13, y, y + h, t); K.box(u - 1.25, u + 1.25, 0, .2, y - .2, y, t); K.box(u - 1.25, u + 1.25, 0, .22, y + h + .22, y + h + .38, t); };
  // --- čtyři nárožní průčelí se štítem
  const GH = [[4.6, 0], [4.55, .5], [4.1, .75], [3.5, 1.1], [3.2, 1.7], [2.7, 1.75], [2.7, 1.2], [2.2, 1.35], [2.2, 3.1], [1.9, 3.25], [1.35, 3.3]];
  const gabled = (l, H) => { const m = l / 2, q = [...GH.map(([a, b]) => [m + a * l / 9.5, H + .1 + b]), ...GH.map(([a, b]) => [m - a * l / 9.5, H + .1 + b]).reverse()]; K.prism(q, [arch(m, H + 1.65, 1, .5, .5, 10)], -.5, .05, t, 0, null, true); K.glass(m, H + 1.6, 1.05, 1.1, -.2, 5, .4, 2); K.prism(arch(m, H + 1.4, 1.5, .75, .75, 12), [arch(m, H + 1.65, 1, .5, .5, 10)], .05, .16, t); K.prism(arch(m, H + 3.35, 2.6, .1, 1.15, 12), [], -.5, .12, t, 0, null, true); K.prism(arch(m, H + 3.3, 2.2, 0, .95, 10), [], .12, .2, c); K.box(m - 2.4, m + 2.4, -.55, .3, H + 3.05, H + 3.3, t); K.box(m - 2.75, m + 2.75, 0, .2, H + 1.05, H + 1.2, t); finial(K, m, -.2, H + 4.55, .85, fe); for (const e of [-1, 1]) { finial(K, m + e * 3.1 * l / 9.5, -.2, H + 1.85, .8, fe); K.lathe(m + e * 3.75 * l / 9.5, .02, H + .95, [[0, -.1], [.42, 0], [.3, .12], [0, .14]], 8, t, 0); } };
  const corner = (l, H) => { const m = l / 2, g = ga(m, 2.5), f = {u: m, y: 8.75, w: 2.1, h: 4.1, r: 1.05, m: 3}, p = pair(m); g.h = 3.5; g.y = 2.75; wall(l, H, [g, {...cell(m), w: 1.7}], [f, ...p]); trim(K, f, t, {f: .26}); K.box(m - .25, m + .25, 0, .24, 12.75, 13.4, t); pairTrim(m, 15, 1.95); K.prism([[m - 1.4, 17.35], [m + 1.4, 17.35], [m, 18]], [], 0, .26, t); for (const e of [-1, 1]) { K.prism(arch(m + e * 2.55, 8.75, 1.15, 2.3, .55, 8), [arch(m + e * 2.55, 8.95, .8, 2.1, .4, 8)], 0, .08, t); K.prism(rect(m + e * 2.55, 12.2, 1.1, 1), [], 0, .06, t); K.ball(m + e * 2.55, .08, 12.7, .3, t, 0, .9); } pil([.6, 1.5, l - 1.5, l - .6], 8.1, 13.7, .3); pil([.6, m - 1.75, m + 1.75, l - .6], 14.2, H - 1.05, .3); gabled(l, H); };
  const HP = 18.9;
  for (const s of [0, 1]) {
    const u0 = s ? 58.4 : 0, l = 9.5; F(u0, 0, u0 + l, 0); corner(l, HP); F(u0 + l, -20.2, u0, -20.2); corner(l, HP);
    // boční průčelí: šest os
    s ? F(L, 0, L, -20.2) : F(0, -20.2, 0, 0); { const n = Array.from({length: 6}, (_, i) => 2.1 + i * 3.2), a = n.map(u => ({u, y: 8.9, w: 1.15, h: 2.5})); wall(20.2, HP, [...n.map(u => ga(u, 1.35)), ...n.map(cell)], [...a, ...n.flatMap(u => pair(u))]); a.forEach(q => trim(K, q, t, {ped: 2})); n.forEach(u => pairTrim(u, 15, 1.95)); pil([.45, 19.75], 8.1, 13.7, .3); pil([.45, 19.75], 14.2, HP - 1.05, .3); }
    s ? F(u0, -20.2, u0, 0) : F(l, 0, l, -20.2); face(K, 20.2, HP, [], W); bands(K, 0, 20.2, [[HP - .3, HP + .08, .6]], t);
    F(0, 0, L, 0); const r = HP + 3.9, m = u0 + l / 2; for (const e of [u0 - .6, u0 + l + .6]) slope(K, [[e, -.4, HP + .1], [e, -19.8, HP + .1], [m, -19.8, r], [m, -.4, r]], sl, M.SLATE); for (const d of [-1, -19.2]) finial(K, m, d, r - .2, .5, fe);
    for (const d of [-7, -13]) { K.box(m - 2.6, m - 1.7, d - .5, d + .5, HP + 1, r + 1.1, t); K.box(m - 2.75, m - 1.55, d - .65, d + .65, r + 1.1, r + 1.3, t); }
  }
  // --- křídla mezi nárožím a středem, vzadu přízemní přístavek s terasou
  const HW = 18.4; for (const s of [0, 1]) {
    const u0 = s ? 43.5 : 9.5, l = 14.9, n = [0, 1, 2, 3].map(i => 1.9 + i * 3.7), a = n.map(u => ({u, y: 8.9, w: 1.3, h: 2.5})); F(u0, -1.3, u0 + l, -1.3); wall(l, HW, [...n.map(u => ga(u)), ...n.map(cell)], [...a, ...n.flatMap(u => pair(u, 14.9, 1.8))]); a.forEach(q => trim(K, q, t, {ped: 2})); n.forEach(u => pairTrim(u, 14.9, 1.8));
    F(u0 + l, -15.5, u0, -15.5); face(K, l, HW, [...a, ...n.flatMap(u => pair(u, 14.9, 1.8))], {...W, h0: 7}); bands(K, 0, l, [[13.7, 13.9, .14], [13.9, 14.2, .4], [HW - 1.05, HW - .8, .14], [HW - .3, HW + .08, .7]], t); a.forEach((q, i) => trim(K, q, t, {ped: i % 2 ? 1 : 2})); n.forEach(u => pairTrim(u, 14.9, 1.8));
    F(u0 + l, -19.3, u0, -19.3); face(K, l, 7.6, [...n.map(u => ga(u)), ...n.map(cell)], O); K.box(0, l, -.2, .14, -1.5, .7, so, M.STONE); bands(K, 0, l, [[1.75, 1.95, .16], [7.1, 7.3, .12], [7.3, 7.65, .34]], t); n.forEach(u => trim(K, ga(u), t, {f: .3})); K.box(0, l, -4, .3, 7.62, 7.75, so, M.STONE); balustrade(K, 0, l, -.05, 7.75, t);
    F(0, 0, L, 0); const m = -8.4, r = HW + 2.6; slope(K, [[u0, -.8, HW], [u0 + l, -.8, HW], [u0 + l, m, r], [u0, m, r]], sl, M.SLATE); slope(K, [[u0, -16, HW], [u0 + l, -16, HW], [u0 + l, m, r], [u0, m, r]], sl, M.SLATE);
  }
  // --- střední blok s portikem do parku
  const u0 = 24.4, l = 19.1, m = l / 2, B = 3.37, n = [-2, -1, 0, 1, 2].map(i => m + i * B), H = 19.7;
  F(u0, 4.8, u0 + l, 4.8); { const g = n.filter((_, i) => i != 2).map(u => ga(u, 1.75)), a = n.map(u => ({u, y: 8.7, w: 1.7, h: 3.3, r: .85, m: 3})), b = n.map(u => ({u, y: 14.75, w: 1.5, h: 2.45, m: 3})); wall(l, H, [...g, {u: m, y: 1, w: 1.8, h: 3.2, t: 2}, {u: m, y: 5.05, w: 1.6, h: .85, r: .8, m: 2}], [...a, ...b]); a.forEach(q => { trim(K, q, t, {f: .22}); for (const e of [-1, 1]) for (const [x, y] of [[1.15, 12.35], [.8, 12.75]]) K.ball(q.u + e * x, .05, y, .2, t, 0, .8, 6); }); b.forEach(q => trim(K, q, t, {ped: 1})); const p = [0, 1, 2, 3, 4, 5].map(i => m + (i - 2.5) * B); pil(p, 8.1, 13.7, .32); pil(p, 14.2, H - 1.05, .3); for (const e of [.5, l - .5]) { pil([e], 8.1, 13.7, .3); pil([e], 14.2, H - 1.05, .3); }
    balustrade(K, .2, l - .2, .1, H + .12, t, .85); K.box(m - 1.9, m + 1.9, -.6, .25, H + .12, H + 1, t); const q = arch(m, H + 1.15, 1, 1.05, .5, 10); K.prism([[m - 1.3, H + 1], [m + 1.3, H + 1], [m + 1.2, H + 3], [m - 1.2, H + 3]], [q], -1.6, .1, t, 0); K.glass(m, H + 1.1, 1.05, 1.6, -.15, 5, .3, 2); K.box(m - 1.4, m + 1.4, -1.7, .28, H + 3, H + 3.22, t); K.prism(arch(m, H + 3.22, 2, .05, .9, 12), [], -1.7, .15, t); K.ball(m, .1, H + 4.35, .2, t, 0); for (const e of [-1, 1]) { K.prism([[m + e * 1.3, H + 1], [m + e * 1.95, H + 1], [m + e * 1.75, H + 1.5], [m + e * 1.45, H + 1.8], [m + e * 1.3, H + 2.3]], [], -.4, .05, t); finial(K, m + e * (m - .4), .1, H + 1, .9, fe); } }
  for (const s of [0, 1]) { s ? F(u0 + l, 4.8, u0 + l, -7.6) : F(u0, -7.6, u0, 4.8); const w = 12.4, e = s ? 3.1 : w - 3.1; const f = {u: e, y: 8.9, w: 1.3, h: 2.5}; wall(w, H, [ga(e)], [f]); trim(K, f, t, {ped: 2}); balustrade(K, .2, w, .1, H + .12, t, .85); }
  F(0, 0, L, 0); { const N = 7, h0 = H + .15, hh = 4.3, U1 = l / 2 - .7, V1 = 5.6, cd = -1.4, P = i => { const a = i / N * 1.45, q = 1 - Math.cos(a), s = Math.sin(a) / Math.sin(1.45), k = q / (1 - Math.cos(1.45)); return {u: U1 + (4.7 - U1) * k, v: V1 + (1 - V1) * k, h: h0 + s * hh, nr: Math.cos(a), nh: Math.sin(a) + .1}; };
    for (let i = 0; i < N; i++) { const A = P(i), E = P(i + 1); for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const pt = (Q, e) => K.w(C + (x ? x : -y * e) * Q.u, cd + (y ? y : x * e) * Q.v, Q.h), nn = Q => { const q = Math.hypot(Q.nr, Q.nh); return K.n(x * Q.nr / q, y * Q.nr / q, Q.nh / q); }; K.quad(pt(A, -1), pt(A, 1), pt(E, 1), pt(E, -1), [nn(A), nn(A), nn(E), nn(E)], sl, M.SLATE); } }
    const T = h0 + hh; K.box(C - 4.9, C + 4.9, cd - 1.2, cd + 1.2, T - .1, T + .22, fe, M.SHEET); crest(K, C - 4.6, C + 4.6, cd + 1, T + .22, fe, 1.1); crest(K, C - 4.6, C + 4.6, cd - 1, T + .22, fe, 1.1); for (const e of [-1, 1]) { const u = C + e * 5.4, d = cd + 4.4; K.limb([u, d - .8, h0 + 2.5], [u, d + .3, h0 + 2.5], .55, .55, sl, M.SHEET, 12); K.limb([u, d + .3, h0 + 2.5], [u, d + .5, h0 + 2.5], .62, .3, cap, M.SHEET, 12); } }
  // portikus: čtyři sloupy, balkon, schodiště
  F(C - 5.75, 7.3, C + 5.75, 7.3); { const w = 11.5, x = [.55, 4, 7.5, 10.95]; for (const u of x) K.box(u - .55, u + .55, -1.05, .02, -1, 1.95, c, 0); cols(K, x, -.5, 1.95, 4.55, .3, t); K.box(-.05, w + .05, -2.4, 0, 6.5, 7.1, t); K.box(-.3, w + .3, -2.4, .3, 7.1, 7.3, t); K.box(-.5, w + .5, -2.4, .5, 7.3, 7.55, t); balustrade(K, .1, w - .1, -.35, 7.55, t, .95); K.box(1, w - 1, -2.4, -.5, 1, 1.02, so, M.STONE); K.box(0, w, -2.4, -.9, -1, 1, so, M.STONE); for (const [a, b] of [[1.1, 3.45], [8.05, 10.4]]) balustrade(K, a, b, -.5, 1, t, .9); for (let i = 0; i < 6; i++) K.box(3.5 - i * .02, 8 + i * .02, -1, .05 + i * .33, -1, 1 - (i + 1) * .165, so, M.STONE); text(K, w / 2, 4.65, .32, 'MUZEUM', -2.36, hex(0x6a5636), 0); }
  // --- zadní strana do ulice: střed se štítem a kulatým portálem
  F(43.5, -21.6, 24.4, -21.6); { const e = [2.2, l - 2.2], a = e.map(u => ({u, y: 8.9, w: 1.2, h: 2.6})); wall(l, 19, e.map(u => ga(u, 1.4)), [...a, ...e.flatMap(u => pair(u))]); a.forEach(q => trim(K, q, t, {ped: 2})); e.forEach(u => { pairTrim(u, 15, 1.95); K.prism([[u - 1.4, 17.35], [u + 1.4, 17.35], [u, 17.95]], [], 0, .26, t); }); }
  F(38.95, -22.7, 28.85, -22.7); { const w = 10.1, m = w / 2, f = {u: m, y: 8.75, w: 1.9, h: 4.1, r: .95, m: 3}, x = [m - 2.3, m + 2.3].flatMap(u => [{u, y: 8.8, w: .85, h: 1.9, m: 1}, {u, y: 11.6, w: .85, h: 1.1, m: 1}, {u, y: 15, w: .72, h: 1.95, r: .36, m: 1}]); wall(w, 19, [{u: m, y: .4, w: 1.5, h: 3, t: 2}, ...[m - 2.9, m + 2.9].map(u => ({u, y: 2.4, w: .8, h: 2, m: 1}))], [f, ...x, ...pair(m)]); trim(K, f, t, {f: .24}); x.forEach(q => trim(K, q, t, {f: .12})); pairTrim(m, 15, 1.95); K.prism([[m - 1.4, 17.35], [m + 1.4, 17.35], [m, 18]], [], 0, .26, t); pil([.55, w - .55], 8.1, 13.7, .3); pil([.55, m - 1.6, m + 1.6, w - .55], 14.2, 17.95, .26); gabled(w, 19); cols(K, [m - 1.35, m + 1.35], .75, .3, 3.6, .22, t); K.box(m - 1.75, m + 1.75, 0, 1.15, 3.9, 4.35, t); K.prism(arch(m, 4.35, 3.5, 0, 1.2, 12), [arch(m, 4.35, 2.6, 0, .85, 12)], 0, 1.15, t); K.prism(arch(m, 4.35, 3.7, .06, 1.32, 12), [arch(m, 4.34, 3.5, .06, 1.2, 12)], 0, 1.3, cap, M.SHEET); }
  for (const [d, a, b] of [[-22.7, 28.85, 38.95]]) { F(a, d, a, d + 1.2); face(K, 1.2, 19, [], W); F(b, d + 1.2, b, d); face(K, 1.2, 19, [], W); }
  for (const s of [0, 1]) { s ? F(43.5, -7.6, 43.5, -21.6) : F(24.4, -21.6, 24.4, -7.6); face(K, 14, 19, [], W); bands(K, 0, 14, [[13.7, 14.2, .3], [18.7, 19.08, .7]], t); }
  F(0, 0, L, 0); { const h = 19.1, r = 23, a = 23.8, b = 44.1, d0 = -7, d1 = -22.2, m = (d0 + d1) / 2, e = 6; slope(K, [[a, d1, h], [b, d1, h], [b - e, m, r], [a + e, m, r]], sl, M.SLATE); slope(K, [[a, d0, h], [b, d0, h], [b - e, m, r], [a + e, m, r]], sl, M.SLATE); slope(K, [[a, d0, h], [a, d1, h], [a + e, m, r]], sl, M.SLATE); slope(K, [[b, d0, h], [b, d1, h], [b - e, m, r]], sl, M.SLATE); crest(K, a + e, b - e, m, r, fe, .9); slope(K, [[29, -22.2, 19.1], [C, -22.2, 22], [C, m, 22]], sl, M.SLATE); slope(K, [[39, -22.2, 19.1], [C, -22.2, 22], [C, m, 22]], sl, M.SLATE); for (const u of [26.5, 41.4]) { K.box(u - .5, u + .5, m - .7, m + .7, 19.5, 24, t); K.box(u - .65, u + .65, m - .85, m + .85, 24, 24.2, t); } }
}

// ---------- Rabenštejnská věž z opevnění města s přilehlým domem, průčelí na jihozápad do Panské
const RA = {A: [-163.7, 319.1], u: [.6457, -.7636], box: [-11.6, 7, -8.6, 1], at: [-8, 0, 5], solid: [[6.8, 8.3, -5, 0]]};
// strmá valbová střecha nad obdélníkem: přesah o, zlom u okapu, hřeben délky rl ve směru d
function steep(K, u0, u1, d0, d1, h, top, rl, c, {o = .35, kick = .9} = {}) {
  const m = (u0 + u1) / 2, n = (d0 + d1) / 2, w = (u1 - u0) / 2, v = (d1 - d0) / 2, q = kick / (top - h), P = [[w + o, v + o, h - .15], [w * (1 - q * .7), v + (rl / 2 - v) * q * .7, h + kick], [.02, rl / 2, top]];
  for (let i = 0; i < 2; i++) { const [a, b, y] = P[i], [e, f, z] = P[i + 1]; for (const s of [-1, 1]) { slope(K, [[m + s * a, n - b, y], [m + s * a, n + b, y], [m + s * e, n + f, z], [m + s * e, n - f, z]], c, M.TILE); slope(K, [[m - a, n + s * b, y], [m + a, n + s * b, y], [m + e, n + s * f, z], [m - e, n + s * f, z]], c, M.TILE); for (const g of [-1, 1]) K.limb([m + s * a, n + g * b, y + .04], [m + s * e, n + g * f, z + .04], .1, .1, mix(c, [0, 0, 0], .12), M.TILE, 5); } }
  K.box(u0 - o, u1 + o, d0 - o, d1 + o, h - .22, h - .12, hex(0x4a3626), M.WOOD);
}
// okénko ve zdi s kamenným ostěním
const slit = (K, q, st) => { const f = .16; for (const e of [-1, 1]) K.box(q.u + e * (q.w / 2 + f / 2) - f / 2, q.u + e * (q.w / 2 + f / 2) + f / 2, -.3, .035, q.y - f, q.y + q.h + f, st, M.STONE); for (const y of [q.y - f, q.y + q.h]) K.box(q.u - q.w / 2, q.u + q.w / 2, -.3, .035, y, y + f, st, M.STONE); };
function rabenstein(K, z) {
  const F = site(K, RA, z), wh = hex(0xcbc7bd), st = hex(0x8f7f63), gr = hex(0x8d877c), ti = hex(0x8c5640), wd = hex(0x3d2a1e), W = {c: wh, k: 0, dp: -.45}, E = 16.4, w = 6.8, D = 8;
  const sides = [[[0, 0, w, 0], w, [{u: 2.75, y: 0, w: 1.15, h: 2.75, r: .55, t: 2}, {u: 3.7, y: 6.2, w: .6, h: 1}, {u: 3.4, y: 9.6, w: .75, h: 1}, {u: 3.2, y: 13.2, w: .85, h: 1.05}]], [[w, 0, w, -D], D, [{u: 4, y: 9.5, w: .7, h: 1}, {u: 3, y: 13, w: .8, h: 1}]], [[w, -D, 0, -D], w, [{u: 3.4, y: 6, w: .7, h: 1}, {u: 3.4, y: 13, w: .8, h: 1}]], [[0, -D, 0, 0], D, [{u: 2.7, y: 13.3, w: .75, h: 1}, {u: 5.4, y: 13.6, w: .75, h: 1.05}, {u: 2.7, y: 9.2, w: .6, h: .95}, {u: 6.2, y: 9.4, w: .85, h: 1.05}]]];
  for (const [f, l, q] of sides) {
    F(...f); face(K, l, E, q, W); for (const a of q) a.t || slit(K, a, st);
    // arkýř na krakorcích uprostřed každé strany
    const m = l / 2 + .1, b = 1, p = .85, y = 16.2, t = 19.1; K.box(m - b, m + b, -2.6, p, y + .55, t, wh); for (const e of [-1, 1]) K.prism([[m + e * b, y + .55], [m + e * (b - .28), y + .55], [m + e * (b - .28), y + .1], [m + e * b, y - .1]], [], -.3, p, wh); K.prism([[m - b, y + .55], [m + b, y + .55], [m + b, y + .1], ...arch(m, y + .02, 1.44, 0, .5, 8).slice(2), [m - b, y + .1]], [], p - .3, p, wh);
    for (const e of [-1, 1]) { const u = m + e * (b - .16); K.box(u - .17, u + .17, 0, p + .02, y - .3, y + .12, gr, M.STONE); K.box(u - .17, u + .17, 0, p * .62, y - .7, y - .3, gr, M.STONE); K.box(u - .17, u + .17, 0, p * .3, y - 1.1, y - .7, gr, M.STONE); }
    K.box(m - .3, m + .3, p, p + .03, 17.9, 18.65, wd, M.WOOD); const g = K.f; for (const e of [-1, 1]) K.box(e < 0 ? m - b - .03 : m + b, e < 0 ? m - b : m + b + .03, .1, .6, 17.9, 18.65, wd, M.WOOD); steep(K, m - b, m + b, -1.3, p, t, t + 2.7, .02, ti, {o: .2, kick: .4}); K.lathe(m, (p - 1.3) / 2, t + 2.65, [[.08, 0], [.12, .15], [.03, .3], [0, .7]], 6, gr, M.SHEET); K.f = g;
  }
  F(0, 0, w, 0); steep(K, 0, w, -D, 0, E, 24.4, 3.6, ti); for (const e of [-1, 1]) K.lathe(w / 2, -D / 2 + e * 1.8, 24.35, [[.1, 0], [.18, .25], [.04, .45], [0, 1]], 6, gr, M.SHEET);
  // nárožní kvádry a opěrák se stříškou
  for (let i = 0; i < 16; i++) { const a = .45 + (i * 7 % 5) * .09, y = 7.6 + i * .53; K.box(w - a, w + .03, -.02, .03, y, y + .34, st, M.STONE); }
  K.box(w, w + 1.55, -4, -.02, -1.5, 6.3, wh); slope(K, [[w, .15, 7], [w, -4.1, 7], [w + 1.8, -4.1, 6.3], [w + 1.8, .15, 6.3]], ti, M.TILE); K.prism([[w, 6.3], [w + 1.55, 6.3], [w, 6.95]], [], -.2, -.02, wh); K.box(4.7, 5.5, 0, .05, 2.5, 3.05, hex(0x25262a), 8); K.box(1.1, 1.95, 0, .05, 1, 2.6, hex(0xcfc3a8), 0);
  // --- dům u věže: vrata, oblouková okna a slepé oválné rámy
  const L = 11.2, V = 8.6, H = 5; F(-L, .1, 0, .1); { const q = [{u: 2.8, y: 1, w: 1.15, h: 1.75, r: .55, m: 3}, {u: 6.2, y: 1, w: 1.15, h: 1.75, r: .55, m: 3}, {u: 9.4, y: 0, w: 2.3, h: 2.75, r: .7, t: 2, m: 2}, {u: 9.4, y: 3.45, w: 1, h: 1.1}]; face(K, L, H, q, {...W, dp: -.35}); for (const a of q.slice(0, 3)) K.prism(arch(a.u, a.y, a.w + .5, a.h - a.r, a.r + .25, 10), [arch(a.u, a.y, a.w, a.h - a.r, a.r, 10)], 0, .05, gr, M.STONE); slit(K, q[3], gr); K.box(8.95, 9.85, -.2, -.1, 3.45, 4.55, wd, M.WOOD); for (const u of [2.8, 6.2]) { const o = (a, b) => Array.from({length: 16}, (_, i) => [u + Math.cos(i / 8 * Math.PI) * a, 3.9 + Math.sin(i / 8 * Math.PI) * b]); K.prism(o(.5, .6), [o(.32, .42)], 0, .05, gr, M.STONE); } K.box(0, .5, 0, .04, -1, H, gr, M.STONE); }
  F(-L, -V, -L, .1); { const q = [{u: 4.4, y: 1, w: 1.15, h: 1.75, r: .55, m: 3}]; face(K, V + .1, H, q, {...W, dp: -.35}); for (const u of [1.8, 4.4, 7]) { K.prism(arch(u, u == 4.4 ? 1 : 0, 1.65, u == 4.4 ? 1.2 : 1.9, .8, 10), [arch(u, u == 4.4 ? 1 : 0, 1.15, u == 4.4 ? 1.2 : 1.9, .55, 10)], 0, .05, gr, M.STONE); const o = (a, b) => Array.from({length: 16}, (_, i) => [u + Math.cos(i / 8 * Math.PI) * a, 3.9 + Math.sin(i / 8 * Math.PI) * b]); K.prism(o(.45, .55), [o(.28, .38)], 0, .05, gr, M.STONE); } }
  F(0, -V, -L, -V); face(K, L, H, [2.5, 5.6, 8.7].map(u => ({u, y: 1.2, w: 1, h: 1.4})), {...W, dp: -.35});
  F(0, 0, w, 0); { const t2 = mix(ti, hex(0x5d4636), .5), r = 8.7, m = -V / 2, a = -L - .5, e = .5; slope(K, [[a, .1 + e, H - .1], [0, .1 + e, H - .1], [0, m, r], [a + 4.6, m, r]], t2, M.TILE); slope(K, [[a, -V - e, H - .1], [0, -V - e, H - .1], [0, m, r], [a + 4.6, m, r]], t2, M.TILE); slope(K, [[a, .1 + e, H - .1], [a, -V - e, H - .1], [a + 4.6, m, r]], t2, M.TILE); K.box(a, 0, -V - e, .1 + e, H - .2, H - .1, wd, M.WOOD);
    for (const u of [-6.6, -3.4]) { K.box(u - .75, u + .75, -2.4, -1.35, H + .9, H + 1.75, wd, M.WOOD); K.glass(u, H + 1.05, .8, .6, -1.33, 5, .3, 2); slope(K, [[u - 1, -1, H + 1.7], [u + 1, -1, H + 1.7], [u + 1, -3.6, H + 3.1], [u - 1, -3.6, H + 3.1]], t2, M.TILE); } }
}

// ---------- Železná panna, hranolová věž z lomového kamene nad slepým ramenem Malše, čelo na jihozápad
const ZP = {A: [-122.9, -205.1], u: [.8069, -.5907], box: [-.3, 8.7, -6.6, .4], at: [0, 4, 8], solid: []};
function maiden(K, z) {
  const F = site(K, ZP, z), w = 8.3, D = 6.2, E = 14.4, ro = hex(0x8d7d62), dk = hex(0x7c6b4e), pl = hex(0xb09a6c), st = hex(0xa39577), ti = hex(0xa55c3e), W = {c: ro, k: M.STONE, rev: st, dp: -.6};
  const q = (u, y, a = .75, h = 1.05) => ({u, y, w: a, h});
  for (const [f, l, o] of [[[0, 0, w, 0], w, [q(2.6, 11.9, .6, .9), q(5.7, 11.9, .6, .9), q(4.2, 8.6), q(4.2, 3.9, .7, 1.2)]], [[w, 0, w, -D], D, [q(3.1, 12, .55, .8), q(2.4, 8.4, .8, 1.1), q(3.4, 4.2, .6, .9)]], [[w, -D, 0, -D], w, [q(3, 12, .6, .9), q(4.2, 8.5)]], [[0, -D, 0, 0], D, [q(3.1, 12, .6, .9), q(3.1, 8.5)]]]) {
    F(...f); face(K, l, E, o, W); for (const a of o) slit(K, a, st); K.box(-.06, l + .06, -.2, .1, 7.45, 7.62, st, M.STONE); K.box(-.05, l + .05, -.2, .08, -1.5, .7, dk, M.STONE);
    for (let i = 0; i < 17; i++) for (const e of [0, 1]) { const a = .42 + ((i + e) % 2) * .3, y = .8 + i * .8; K.box(e ? l - a : -.03, e ? l + .03 : a, -.02, .035, y, y + .55, st, M.STONE); }
    // nízká nástavba s řadou okének nad prvním okapem
    const n = 1.05, k = l - 2 * n; F(f[0], f[1], f[2], f[3]); const g = K.f; K.f = {...g, ax: g.ax + g.ux * n - g.nx * n, ay: g.ay + g.uy * n - g.ny * n}; face(K, k, 17, [.22, .5, .78].map(t => ({u: k * t, y: 16.2, w: .5, h: .42, m: 0})), {c: pl, k: 0, h0: 15, dp: -.3}); K.box(-.1, k + .1, -.2, .14, 16.85, 17, st); K.f = g;
  }
  F(0, 0, w, 0); const o = .5, n = 1.05; for (const [a, b, c, d] of [[[-o, o], [w + o, o], [w - n, -n], [n, -n]], [[w + o, -D - o], [-o, -D - o], [n, -D + n], [w - n, -D + n]], [[w + o, o], [w + o, -D - o], [w - n, -D + n], [w - n, -n]], [[-o, -D - o], [-o, o], [n, -n], [n, -D + n]]]) slope(K, [[...a, E - .1], [...b, E - .1], [...c, 15.7], [...d, 15.7]], ti, M.TILE);
  K.box(-o, w + o, -D - o, o, E - .2, E - .1, hex(0x4a3626), M.WOOD); { const F0 = K.f; K.f = {...F0, ax: F0.ax, ay: F0.ay}; const u0 = n, u1 = w - n, d0 = -D + n, d1 = -n, rl = u1 - u0 - (d1 - d0) + .6, m = -D / 2, c = w / 2, T = 21.6, P = [[(u1 - u0) / 2 + .4, (d1 - d0) / 2 + .4, 16.95], [(u1 - u0) / 2 - .45, (d1 - d0) / 2 - .45, 18], [rl / 2, .02, T]]; for (let i = 0; i < 2; i++) { const [a, b, y] = P[i], [e, f, x] = P[i + 1]; for (const s of [-1, 1]) { slope(K, [[c - a, m + s * b, y], [c + a, m + s * b, y], [c + e, m + s * f, x], [c - e, m + s * f, x]], ti, M.TILE); slope(K, [[c + s * a, m - b, y], [c + s * a, m + b, y], [c + s * e, m + f, x], [c + s * e, m - f, x]], ti, M.TILE); for (const g of [-1, 1]) K.limb([c + s * a, m + g * b, y + .03], [c + s * e, m + g * f, x + .03], .1, .1, ti, M.TILE, 5); } } K.box(u0 - .4, u1 + .4, d0 - .4, d1 + .4, 16.86, 16.95, hex(0x4a3626), M.WOOD); }
}

const SITES = [[ST, station], [MU, museum], [RA, rabenstein], [ZP, maiden]];
export class Landmarks {
  constructor(o) {
    Object.assign(this, o); const b = this.bld.b; this.solids = [];
    for (const [{A, u: [ux, uy], box: [u0, u1, d0, d1], solid}] of SITES) {
      for (let i = 0; i < b.st.length; i++) { const x = b.c[i * 2] / 100 - A[0], y = b.c[i * 2 + 1] / 100 - A[1], u = x * ux + y * uy, d = x * uy - y * ux; if (u > u0 && u < u1 && d > d0 && d < d1) this.bld.own.add(i); }
      // překážky pro chodce tam, kde stavba přečnívá půdorys z mapy
      for (const [u0, u1, d0, d1] of solid) this.solids.push([...xy({A, u: [ux, uy]}, (u0 + u1) / 2, (d0 + d1) / 2), Math.atan2(uy, ux), (u1 - u0) / 2, (d1 - d0) / 2]);
    }
  }
  *near(x, y) { for (const q of this.solids) if (Math.abs(q[0] - x) + Math.abs(q[1] - y) < 30) yield q; }
  // každý dům je vlastní síť, aby se mimo záběr nekreslil
  build() {
    this.tris = []; for (const [S, make] of SITES) { const z = Math.min(...S.at.map(u => this.zat(...xy(S, u, 5)))) + .12, K = new Kit(); make(K, z); this.tris.push(K.P.length / 9); for (const m of K.meshes(this.sqr.mats.wall, this.sqr.mats.glass)) this.world.add(m); }
  }
}
