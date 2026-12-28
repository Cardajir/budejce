// Známé domy mimo náměstí, vymodelované podle fotografií. Stejná stavebnice (Kit) a materiály jako square.js.
// Místo a půdorys jsou z mapy, výšky z ČÚZK a z fotografií, drobná výzdoba odhadem od oka.
import {Kit, M, hex, mix, arch, rect, statue, text} from './square.js';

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

// ---------- vlakové nádraží (1908, architekt Gustav Kulhavý), podoba po opravě z roku 2024
// osa u běží od severu k jihu podél Nádražní, d ven do ulice; dům je souměrný kolem u = 58,4
const ST = {A: [998.2, 4.1], u: [.2836, -.9589], L: 116.8, D: 20.4};
function station(K, z) {
  const {A, u: [ux, uy], L, D} = ST, W = (u, d) => [A[0] + ux * u + uy * d, A[1] + uy * u - ux * d], F = (u0, d0, u1, d1) => K.frame(...W(u0, d0), ...W(u1, d1), z), C = 58.4;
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

export class Landmarks {
  constructor(o) {
    Object.assign(this, o); const b = this.bld.b, {A, u: [ux, uy], L, D} = ST; this.solids = [];
    for (let i = 0; i < b.st.length; i++) { const x = b.c[i * 2] / 100 - A[0], y = b.c[i * 2 + 1] / 100 - A[1], u = x * ux + y * uy, d = x * uy - y * ux; if (u > -2 && u < L + 2 && d > -D - .3 && d < 7) this.bld.own.add(i); }
    this.block(48.9, 67.8, -2, 3.8);
  }
  // překážka pro chodce v souřadnicích nádraží
  block(u0, u1, d0, d1) { const {A, u: [ux, uy]} = ST, u = (u0 + u1) / 2, d = (d0 + d1) / 2; this.solids.push([A[0] + ux * u + uy * d, A[1] + uy * u - ux * d, Math.atan2(uy, ux), (u1 - u0) / 2, (d1 - d0) / 2]); }
  *near(x, y) { for (const q of this.solids) if (Math.abs(q[0] - x) + Math.abs(q[1] - y) < 30) yield q; }
  build() {
    const {A, u: [ux, uy]} = ST, at = (u, d) => this.zat(A[0] + ux * u + uy * d, A[1] + uy * u - ux * d), z = Math.min(...[5, 30, 58, 85, 112].map(u => at(u, 5))) + .12, K = new Kit(); station(K, z); this.tris = K.P.length / 9;
    for (const m of K.meshes(this.sqr.mats.wall, this.sqr.mats.glass)) this.world.add(m);
  }
}
