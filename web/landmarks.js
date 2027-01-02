// Známé domy mimo náměstí, vymodelované podle fotografií. Stejná stavebnice (Kit) a materiály jako square.js.
// Místo a půdorys jsou z mapy, výšky z ČÚZK a z fotografií, drobná výzdoba odhadem od oka.
import {pause} from './pace.js';
import {Kit, M, hex, mix, arch, rect, statue, text, face, trim, bands, slope, urn, obelisk, xy, site, balustrade, crest, finial, cols, along, frustum, hip} from './kit.js';
import {Lods} from './lod.js';
import jirsik from './lm/jirsik.js';
import lannova3 from './lm/lannova3.js';
import lannova45 from './lm/lannova45.js';
import lannova57 from './lm/lannova57.js';
import lannova55 from './lm/lannova55.js';
import prior from './lm/prior.js';
import solnice from './lm/solnice.js';
import masnekramy from './lm/masnekramy.js';
import klaster from './lm/klaster.js';
import divadlo from './lm/divadlo.js';
import slavie from './lm/slavie.js';
import justice from './lm/justice.js';
import kohinoor from './lm/kohinoor.js';
import arena from './lm/arena.js';
import stadion from './lm/stadion.js';
import mercury from './lm/mercury.js';
import zelena from './lm/zelena.js';
import husova from './lm/husova.js';
import resslova from './lm/resslova.js';
import lannuv from './lm/lannuv.js';
import skuherskeho from './lm/skuherskeho.js';
import rijna from './lm/rijna.js';
import matice from './lm/matice.js';
import fara from './lm/fara.js';
import vtp from './lm/vtp.js';
import campus from './lm/campus.js';
import zsf from './lm/zsf.js';
import sumava from './lm/sumava.js';
import vltava from './lm/vltava.js';
import prazske from './lm/prazske.js';
import elektrarna from './lm/elektrarna.js';
import cevak from './lm/cevak.js';
import senovazne from './lm/senovazne.js';
import teplarna from './lm/teplarna.js';
import poliklinika from './lm/poliklinika.js';
import sochy from './lm/sochy.js';
import lidicka from './lm/lidicka.js';
import q201 from './lm/q201.js';
import q202 from './lm/q202.js';
import q203 from './lm/q203.js';
import q204 from './lm/q204.js';
import q205 from './lm/q205.js';
import q206 from './lm/q206.js';
import q207 from './lm/q207.js';
import q208 from './lm/q208.js';
import q209 from './lm/q209.js';
import q210 from './lm/q210.js';
import q211 from './lm/q211.js';
import q212 from './lm/q212.js';
import q213 from './lm/q213.js';
import q214 from './lm/q214.js';
import q215 from './lm/q215.js';
import q216 from './lm/q216.js';
import q217 from './lm/q217.js';
import q219 from './lm/q219.js';
import q220 from './lm/q220.js';
import q221 from './lm/q221.js';
import q222 from './lm/q222.js';
import q223 from './lm/q223.js';
import q224 from './lm/q224.js';
import q225 from './lm/q225.js';
import q226 from './lm/q226.js';
import q227 from './lm/q227.js';
import q229 from './lm/q229.js';
import q230 from './lm/q230.js';
import t301 from './lm/t301.js';
import t302 from './lm/t302.js';
import t303 from './lm/t303.js';
import t304 from './lm/t304.js';
import t305 from './lm/t305.js';
import t306 from './lm/t306.js';
import t307 from './lm/t307.js';
import t308 from './lm/t308.js';
import t309 from './lm/t309.js';
import t310 from './lm/t310.js';
import t311 from './lm/t311.js';
import t312 from './lm/t312.js';
import t313 from './lm/t313.js';
import t314 from './lm/t314.js';
import t315 from './lm/t315.js';
import t316 from './lm/t316.js';
import t317 from './lm/t317.js';
import t318 from './lm/t318.js';
import t319 from './lm/t319.js';
import t320 from './lm/t320.js';
import u423 from './lm/u423.js';
import u433 from './lm/u433.js';
import u435, {streets} from './lm/u435.js';
import u436 from './lm/u436.js';
import u437 from './lm/u437.js';
import u438 from './lm/u438.js';
import u439 from './lm/u439.js';
import u440 from './lm/u440.js';
import u441 from './lm/u441.js';
import u442 from './lm/u442.js';
import u443 from './lm/u443.js';
import u444 from './lm/u444.js';
import u445 from './lm/u445.js';
import u446 from './lm/u446.js';
import u447 from './lm/u447.js';
import u448 from './lm/u448.js';
import u449, {voda} from './lm/u449.js';
import u450 from './lm/u450.js';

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

// ---------- kostel Panny Marie Růžencové, průčelí s mozaikou do Žižkovy třídy; loď za ním zůstává z mapy
const RU = {A: [442.8, -301.4], u: [-.7128, .7014], box: [15, 26, -10.5, -3], at: [3, 17, 32], solid: []};
function rosary(K, z) {
  const F0 = site(K, RU, z), u0 = 16.6, sx = 18.3 / 22.2, F = (a, b, c, d) => { K.su = b == d ? sx : 1; return F0(u0 + a * sx, b, u0 + c * sx, d); }; K.sv = .94;
  // vedlejší růžová část téhož domu
  { const D = 12.5, E = 12.9, L = 16.6, pk = hex(0xb79a96), tr = hex(0xc4aaa4), dk = hex(0x93757a), q = [1, 2, 3, 4, 5].flatMap(i => [{u: i * 3.2 - 1.3, y: 1.5, w: 1.15, h: 1.6}, {u: i * 3.2 - 1.3, y: 5.6, w: 1.15, h: 1.9}, {u: i * 3.2 - 1.3, y: 9.4, w: 1.15, h: 1.9}]); K.su = 1; F0(0, 0, L, 0); face(K, L, 5, q.filter(a => a.y < 5), {c: dk, rev: tr}); face(K, L, E, q.filter(a => a.y > 5), {c: pk, k: 0, rev: tr, h0: 5}); bands(K, 0, L, [[4.9, 5.15, .18], [8.8, 8.95, .1], [E - .35, E - .1, .3], [E - .1, E, .5]], tr); for (const a of q) trim(K, a, tr, {f: .14, ped: a.y > 5 && a.y < 6 ? 1 : 0});
    F0(L, -D, 0, -D); face(K, L, E, q.filter(a => a.y > 5), {c: pk, k: 0}); F0(0, -D, 0, 0); face(K, D, E, [], {c: pk, k: 0}); K.prism([[0, E], [D, E], [D / 2, 16.3]], [], -.3, 0, pk, 0); F0(0, 0, L, 0); for (const d of [.55, -D - .4]) slope(K, [[0, d, E - .05], [L, d, E - .05], [L, -D / 2, 16.3], [0, -D / 2, 16.3]], hex(0x7a4a38), M.TILE); }
  const w = 22.2, D = 12.5, E = 13, C = 11, c = hex(0xc3bf9f), t = hex(0xcecbb0), so = hex(0xb09a86), gr = hex(0x9a9080), ti = hex(0x92503a), bl = hex(0x1d4257), go = hex(0xc79a3e), gn = hex(0x1f5a43), dk = hex(0x33241c), O = {c, k: M.BOSS, rev: t};
  F(0, 0, w, 0); const us = [2.5, 5.7, 16.3, 19.5], a = 3.55, b = us.flatMap(u => [{u, y: 1.35, w: 1.2, h: 1.75}, {u, y: 5.75, w: 1.2, h: 1.9}, {u, y: 9.55, w: 1.2, h: 1.95}]);
  face(K, w, E, b, O); K.box(0, w, -.2, .08, -1.5, .75, so, M.STONE); bands(K, 0, w, [[5.15, 5.4, .2], [9.25, 9.4, .1], [E - .35, E - .1, .3], [E - .1, E, .5]], t);
  for (const q of b) { trim(K, q, t, {f: .1}); if (q.y > 5) K.prism(arch(q.u, q.y + q.h + .15, 1.75, .1, .7, 10), [arch(q.u, q.y + q.h + .1, 1.4, .1, .55, 10)], 0, .08, t); }
  for (const [x, y] of [[.2, C - a - .1], [C + a + .1, w - .2]]) { K.box(x, y, 0, .07, 11.95, 12.1, t); const n = Math.round((y - x) / .62); for (let i = 0; i < n; i++) K.prism(arch(x + (i + .5) * (y - x) / n, 11.95, .44, .1, .22, 6), [], 0, .05, mix(t, [0, 0, 0], .12)); for (const u of [x + .3, (x + y) / 2, y - .3]) K.box(u - .16, u + .16, 0, .09, 5.4, 11.95, t); }
  // střední rizalit: brána, sochy světic, mozaiky, nápis a trojúhelníkový štít
  F(C - a, .35, C + a, .35); const m = a, W = 2 * a, B = 1.85, rd = {c: t, k: 0};
  face(K, W, E + .3, [{u: m, y: 0, w: 3.7, h: 5, r: 1.6, t: 7}, {u: m - 1.55, y: 5.75, w: .8, h: 2, r: .4, m: 2}, {u: m + 1.55, y: 5.75, w: .8, h: 2, r: .4, m: 2}, {u: m - 2.65, y: 9.6, w: .55, h: 1.8, m: 1}, {u: m + 2.65, y: 9.6, w: .55, h: 1.8, m: 1}].filter(q => q.t != 7), rd);
  K.box(m - B, m + B, 0, .03, 0, 3.3, gn, M.WOOD); for (const e of [-1, 1]) for (const y of [.35, 1.75]) { K.box(m + e * .92 - .78, m + e * .92 + .78, .03, .07, y, y + 1.2, mix(gn, [0, 0, 0], .2), M.WOOD); K.prism([[-.35, .6], [0, .95], [.35, .6], [0, .25]].map(([x, h]) => [m + e * .92 + x, y + h]), [], .07, .1, gn, M.WOOD); }
  K.prism(arch(m, 3.45, 3.7, 0, 1.35, 16), [], 0, .04, go, M.GOLD); K.prism(arch(m, 3.45, 3.5, 0, 1.25, 16), [arch(m, 3.5, 3, 0, 1, 16)], .04, .06, bl); K.box(m - .33, m + .33, .05, .09, 3.48, 4.15, hex(0x9c3a2a)); K.ball(m, .08, 4.32, .17, hex(0xb98862), 0, 1.2); K.box(m - B, m + B, 0, .2, 3.3, 3.48, t); for (const [o, d] of [[0, .3], [.22, .2]]) K.prism(arch(m, 0, 3.8 + o * 2 + .4, 3.5, 1.45 + o + .15, 16), [arch(m, 0, 3.8 + o * 2, 3.5, 1.4 + o, 16)], 0, d, t);
  for (const e of [-1, 1]) { const u = m + e * 2.85; K.box(u - .62, u + .62, 0, .22, 0, 5.1, gr, M.STONE); K.box(u - .7, u + .7, 0, .34, -1, .35, gr, M.STONE); K.limb([u, .25, .9], [u, .3, 2.7], .3, .26, gr, M.STONE, 8); K.ball(u, .38, 3.15, .2, gr, M.STONE, 1.2); K.limb([u - .3, .3, 2.6], [u + .1, .5, 2.35], .1, .08, gr, M.STONE); K.limb([u + .3, .3, 2.6], [u - .1, .5, 2.35], .1, .08, gr, M.STONE); K.lathe(u, .2, 3.2, [[.42, -.01], [.42, .01]], 12, mix(gr, [1, 1, 1], .15), M.STONE); }
  bands(K, 0, W, [[5.1, 5.25, .3], [5.25, 5.42, .42], [8.05, 8.2, .08]], t);
  const pic = (u, y, w, h, col, k = 0, d = .05) => { K.box(u - w / 2 - .06, u + w / 2 + .06, 0, d * .7, y - .06, y + h + .06, dk); K.box(u - w / 2, u + w / 2, 0, d, y, y + h, col, k); };
  pic(m, 5.8, 1.6, 1.4, hex(0x5d7f3e)); for (let i = 0; i < 6; i++) K.box(m - .65, m + .65, .05, .06, 5.92 + i * .21, 6 + i * .21, go, M.GOLD); for (const e of [-1, 1]) { pic(m + e * 2.75, 5.8, .62, 1.4, go, M.GOLD); K.lathe(m + e * 2.75, .06, 5.85, [[.1, 0], [.16, .15], [.08, .35], [0, .36]], 8, hex(0x7a2f22), 0); K.box(m + e * 2.75 - .03, m + e * 2.75 + .03, .05, .07, 6.2, 7, hex(0x3f5a2c)); for (let i = 0; i < 6; i++) K.ball(m + e * 2.75 + (i % 2 ? .15 : -.15), .06, 6.35 + i * .13, .055, hex(0x9c3a2a), 0); pic(m + e * 2.65, 8.4, .6, .9, hex(0x4f7280)); K.lathe(m + e * 2.65, .06, 8.85, [[0, 0]], 3, go, 0); K.prism([[0, .33], [.25, 0], [0, -.33], [-.25, 0]].map(([x, h]) => [m + e * 2.65 + x, 8.85 + h]), [], .05, .07, go, M.GOLD); }
  // hlavní mozaika: Panna Marie s dítětem na trůnu ve zlatém kruhu
  { const y = 8.35, h = 3.75, w = 3.75, q = y + h * .52, ci = (R, x = m, v = q, n = 28) => Array.from({length: n}, (_, i) => [x + Math.cos(i / n * 6.2832) * R, v + Math.sin(i / n * 6.2832) * R]); K.box(m - w / 2, m + w / 2, 0, .06, y, y + h, hex(0x2c2420)); for (let i = 0; i < 9; i++) K.box(m - w / 2 + .18, m + w / 2 - .18, .06, .07, y + .22 + i * .38, y + .4 + i * .38, hex(0x7a4a2c)); K.prism(ci(1.62), [], .06, .09, gn); K.prism(ci(1.5), [], .09, .11, go, M.GOLD); for (let i = 0; i < 16; i++) { const g = i / 16 * 6.2832; K.prism([[m + Math.cos(g - .02) * .6, q + Math.sin(g - .02) * .6], [m + Math.cos(g - .05) * 1.45, q + Math.sin(g - .05) * 1.45], [m + Math.cos(g + .05) * 1.45, q + Math.sin(g + .05) * 1.45]], [], .11, .115, hex(0xe0c98a)); }
    K.box(m - .72, m + .72, .11, .13, q - 1.25, q + .55, hex(0x6b3d24)); K.prism([[-.62, -1.25], [.62, -1.25], [.5, -.35], [.42, .3], [.18, .6], [-.18, .6], [-.42, .3], [-.5, -.35]].map(([a, b]) => [m + a, q + b]), [], .13, .17, hex(0x2c4f86)); K.prism([[-.3, -1.25], [.3, -1.25], [.24, -.3], [-.24, -.3]].map(([a, b]) => [m + a, q + b]), [], .17, .19, hex(0x5b3a63)); K.prism(ci(.34, m, q + .88, 18), [], .13, .15, hex(0x8fb3a6)); K.ball(m, .17, q + .84, .17, hex(0xc99f7c), 0, 1.2); K.prism([[m - .2, q + 1], [m + .2, q + 1], [m + .22, q + 1.22], [m, q + 1.12], [m - .22, q + 1.22]], [], .16, .2, go, M.GOLD); K.prism([[.18, -.4], [.6, -.4], [.55, .3], [.3, .42]].map(([a, b]) => [m + a, q + b]), [], .17, .2, hex(0x8e2d27)); K.ball(m + .42, .2, q + .52, .12, hex(0xc99f7c), 0); for (const e of [-1, 1]) { K.prism([[-.28, 0], [.3, 0], [.12, .75], [-.12, .75]].map(([a, b]) => [m + e * 1.05 + a, y + .28 + b]), [], .11, .15, e < 0 ? hex(0x26262b) : hex(0x3f7a4a)); K.ball(m + e * 1, .15, y + 1.12, .1, hex(0xc99f7c), 0); K.box(m + e * 1.05 - .03, m + e * 1.05 + .03, .11, .13, y + 1.5, y + 2.5, hex(0x5a3a24)); K.prism(ci(.2, m + e * 1.6, y + h - .3, 12), [], .06, .09, hex(0xa8433a)); } }
  K.box(m - 2.95, m + 2.95, 0, .05, 12.25, 12.6, bl); text(K, m, 12.33, .178, 'HIC EST DOMVS DOMINI ET PORTA COELI', .05, hex(0xd8c890), 0); for (let i = 0; i < 8; i++) { const u = m - 2.6 + i * 5.2 / 7; K.prism(arch(u, 12.8, .42, .12, .2, 8), [], 0, .03, hex(0x8a4a30)); K.prism(arch(u, 12.83, .28, .1, .14, 8), [], .03, .05, bl); }
  K.box(-.12, W + .12, -.4, .25, E + .3, E + .5, t); K.prism([[-.15, E + .5], [W + .15, E + .5], [m, E + 2]], [], -1.5, .1, t); K.prism([[.8, E + .62], [W - .8, E + .62], [m, E + 1.75]], [], .1, .12, go, M.GOLD); K.prism(Array.from({length: 14}, (_, i) => [m + Math.cos(i / 7 * Math.PI) * .32, E + 1.1 + Math.sin(i / 7 * Math.PI) * .32]), [], .12, .15, gn); for (const e of [-1, 1]) { K.box(m - .03, m + .03, .15, .17, E + .88, E + 1.34, t); for (const x of [.65, 1.25]) K.ball(m + e * x, .12, E + .85, .14, hex(0x3f6a52), 0); const q = [[m, E + 2.12], [m + e * (a + .4), E + .52], [m + e * (a + .4), E + .32], [m, E + 1.88]]; K.prism(q, [], -1.6, .4, t); }
  // boky, zadní strana a střecha
  F(w, 0, w, -D); face(K, D, E, [], O); F(0, -D, 0, 0); face(K, D, E, [], O); F(w, -D, 0, -D); face(K, w, E, [], O); for (const s of [0, 1]) { F(s ? w : 0, s ? 0 : -D, s ? w : 0, s ? -D : 0); K.prism([[0, E], [D, E], [D / 2, 16.2]], [], -.3, 0, c, 0); }
  F(0, 0, w, 0); slope(K, [[0, .55, E - .05], [w, .55, E - .05], [w, -D / 2, 16.3], [0, -D / 2, 16.3]], ti, M.TILE); slope(K, [[0, -D - .4, E - .05], [w, -D - .4, E - .05], [w, -D / 2, 16.3], [0, -D / 2, 16.3]], ti, M.TILE); K.box(0, w, -D / 2 - .13, -D / 2 + .13, 16.22, 16.4, ti, M.TILE);
  // štíhlá věžička nad lodí
  const sp = hex(0x4d5c54), d = -17, u = C + .3; K.su = sx; K.box(u - .85, u + .85, d - .85, d + .85, 12, 17.3, t); for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) slope(K, x ? [[u + x * 1.1, d - 1.1, 17.2], [u + x * 1.1, d + 1.1, 17.2], [u + x * .55, d, 18.8]] : [[u - 1.1, d + y * 1.1, 17.2], [u + 1.1, d + y * 1.1, 17.2], [u, d + y * .55, 18.8]], sp, M.SHEET); K.lathe(u, d, 17.4, [[1, 0], [.62, 1.2], [.1, 7], [.22, 7.25], [.22, 7.4], [.05, 7.6], [.04, 9.4], [0, 9.42]], 8, sp, M.COPPER, Math.PI / 8, true); K.box(u - .4, u + .4, d - .03, d + .03, 26.05, 26.12, dk, 8); K.box(u - .25, u + .25, d - .03, d + .03, 26.4, 26.46, dk, 8);
}

// ---------- vodárenská věž, čelo se sgrafitem na východ do Mánesovy ulice; výšky dílů jsou z mapy
const VT = {A: [-371.8, -763.6], u: [-.1571, .9876], box: [2, 7, -7, -2], at: [0, 4, 8], solid: [], flat: [[-384, -759, 8.4], [-380.5, -746, 8.4]]};
function waterTower(K, z) {
  const S = 8.8, F = site(K, VT, z), c = hex(0xc9b27c), t = hex(0xc4c0b4), st = hex(0xa99d7e), tb = hex(0x2b211b), sl = hex(0x2f3336), wh = hex(0xc9c6bd), i0 = .3, i1 = .65;
  const sides = i => [[S - i, -i, S - i, -S + i], [S - i, -S + i, i, -S + i], [i, -S + i, i, -i]], all = i => [[i, -i, S - i, -i], ...sides(i)];
  all(i0).forEach((f, n) => { const l = F(...f), m = l / 2, q = n % 2 ? [] : [{u: m, y: 1.6, w: .9, h: 2.6, m: 1}]; face(K, l, 6.2, q, {c: st, k: M.STONE, rev: t}); for (let y = .2; y < 6; y += .72) for (let i = 0; i < 6; i++) { const w = l / 5, a = Math.max(.04, (i - (Math.round(y / .72) % 2) / 2) * w + .05), b = Math.min(l - .04, a + w - .08); if (b - a > .3 && !(q.length && b > m - .6 && a < m + .6 && y < 4.3 && y > .9)) K.box(a, b, 0, .1, y, y + .62, st, M.STONE, false); } bands(K, 0, l, [[6.05, 6.3, .2], [6.3, 6.75, .3]], t); });
  all(i1).forEach((f, n) => {
    const l = F(...f), m = l / 2, blind = n == 1 || n == 2, q = [{u: m, y: 12.8, w: 1.35, h: 2.5, r: .22, m: 2}, {u: m, y: 19.6, w: 1.2, h: 2.2, r: .2, m: 2}]; face(K, l, 28, blind ? [] : q, {c, k: 0, rev: t, h0: 6.5, dp: -.5}); if (blind) for (const a of q) K.box(m - a.w / 2, m + a.w / 2, 0, .02, a.y, a.y + a.h, wh);
    for (const a of q) { K.box(m - a.w / 2 - .3, m + a.w / 2 + .3, 0, .25, a.y - .18, a.y, t); for (let i = -2; i <= 2; i++) { const g = i * .3, R = 1.75, r0 = a.w * .62 + .1; const p = (x, r) => [m + Math.sin(x) * r * 1.05, a.y + a.h - .65 + Math.cos(x) * r]; K.prism([p(g - .14, r0), p(g + .14, r0), p(g + .15, r0 + (i ? .5 : .65)), p(g - .15, r0 + (i ? .5 : .65))], [], 0, .1, wh, M.STONE); } }
    for (const e of [0, 1]) K.box(e ? l - 1 : -.12, e ? l + .12 : 1, -.2, .12, 6.5, 27, t); for (const [a, b, d] of [[6.7, 7.1, .16], [11.1, 11.35, .16], [18, 18.25, .16], [24.4, 24.55, .1], [26.3, 27, .13]]) K.box(-d, l + d, -.2, d + .02, a, b, t); for (let u = .1; u < l; u += .3) K.box(u, u + .15, .13, .2, 26.6, 26.8, t, 0, false);
    if (n == 2 || n == 1) for (const e of [-1, 1]) K.box(m + e * 1.15 - .25, m + e * 1.15 + .25, 0, .03, 24.7, 25.9, tb, M.WOOD);
  });
  // sgrafito: dva rytíři drží městský znak
  F(i1, -i1, S - i1, -i1); { const m = (S - 2 * i1) / 2, dk = hex(0x3b3234), w = 2.72, y = 7.1; K.box(m - w, m + w, 0, .05, y, 11, dk); K.box(m - w - .2, m + w + .2, 0, .5, 11.05, 11.17, tb, M.WOOD); const P = (q, d = .08) => K.prism(q.map(([a, b]) => [m + a, y + b]), [], .05, d, wh); P([[-.8, 2.7], [.8, 2.7], [.72, .55], [.3, .3], [0, .12], [-.3, .3], [-.72, .55]]);
    for (const x of [-.42, 0, .42]) { K.box(m + x - .12, m + x + .12, .08, .1, y + 1.7, y + 2.3, dk); K.prism([[m + x - .17, y + 2.3], [m + x + .17, y + 2.3], [m + x, y + 2.52]], [], .08, .1, dk); } for (let i = 0; i < 3; i++) K.box(m - .6, m + .6, .08, .09, y + .75 + i * .3, y + .79 + i * .3, dk); P([[-.18, 2.85], [.18, 2.85], [.2, 3.15], [0, 3.35], [-.2, 3.15]]); P([[.02, 3.35], [.25, 3.4], [.2, 3.75], [-.05, 3.7]]);
    for (const e of [-1, 1]) { const X = q => q.map(([a, b]) => [e * a, b]); P(X([[1.18, 1.5], [1.72, 1.5], [1.78, 2.55], [1.5, 2.72], [1.16, 2.55]])); P(X([[1.2, 1.5], [1.42, 1.5], [1.34, .15], [1.05, .15]])); P(X([[1.5, 1.5], [1.72, 1.5], [1.85, .15], [1.58, .15]])); P(Array.from({length: 10}, (_, i) => [e * 1.46 + Math.cos(i / 5 * Math.PI) * .15, 2.95 + Math.sin(i / 5 * Math.PI) * .18])); P(X([[1.3, 3.1], [1.62, 3.1], [1.66, 3.32], [1.46, 3.22], [1.26, 3.32]])); P(X([[1.2, 2.5], [1.2, 2.3], [.75, 2.6], [.8, 2.75]])); P(X([[1.75, 2.5], [2.05, 2], [1.95, 1.85], [1.68, 2.2]])); P(X([[2.05, .3], [2.55, 1.05], [2.4, 1.2], [1.9, .45]])); P(X([[2, 1.1], [2.45, 1.75], [2.35, 1.85], [1.9, 1.2]])); for (let i = 0; i < 9; i++) K.ball(m + e * (.3 + i * .27), .06, y + 3.62 - Math.sin(i / 3 * Math.PI) ** 2 * .16, .07, wh, 0, 1, 5); for (let i = 0; i < 5; i++) K.ball(m + e * (2.42 - (i % 2) * .2), .06, y + 2 + i * .3, .075, wh, 0, 1, 5); } }
  // hrázděné patro na krakorcích
  all(-.05).forEach((f, n) => { const l = F(...f), k = 7; face(K, l, 32, [], {c, k: 0, h0: 27.7}); for (let i = 0; i <= k; i++) { const u = .1 + (l - .2) * i / k; K.box(u - .1, u + .1, 0, .08, 27.6, 32, tb, M.WOOD); K.prism([[u - .1, 27.6], [u + .1, 27.6], [u + .1, 27.3], [u - .1, 27.3]], [], -.7, .2, tb, M.WOOD); K.box(u - .09, u + .09, -.72, -.3, 26.7, 27.3, tb, M.WOOD); } for (const [y, h] of [[27.6, .24], [28.5, .16], [30.6, .16], [31.8, .2]]) K.box(-.08, l + .08, -.1, .1, y, y + h, tb, M.WOOD); if (n != 2) { K.box(l / 2 - .5, l / 2 + .5, .08, .12, 28.7, 30.5, tb, M.WOOD); K.glass(l / 2, 28.8, .8, 1.5, .14, 5, .4, 2); } });
  // strmá břidlicová střecha s plošinou a špičatými vikýři
  F(0, 0, S, 0); { const m = S / 2, q = [[S / 2 + 1.25, 31.7], [S / 2 - .1, 33.5], [1.75, 43.4]]; for (let i = 0; i < 2; i++) { const [a, y] = q[i], [b, x] = q[i + 1], bx = i ? b + .5 : b; for (const e of [-1, 1]) { slope(K, [[m - a, -m + e * a, y], [m + a, -m + e * a, y], [m + bx, -m + e * b, x], [m - bx, -m + e * b, x]], sl, M.SLATE); slope(K, [[m + e * a, -m - a, y], [m + e * a, -m + a, y], [m + e * bx, -m + b, x], [m + e * bx, -m - b, x]], sl, M.SLATE); } } const o = S / 2 + 1.25; K.box(m - o, m + o, -m - o, -m + o, 31.55, 31.7, tb, M.WOOD); K.box(m - 2.4, m + 2.4, -m - 1.9, -m + 1.9, 43.3, 43.5, sl, M.SHEET);
    for (const h of [.5, .95]) { for (const e of [-1, 1]) { K.box(m - 2.3, m + 2.3, -m + e * 1.8 - .02, -m + e * 1.8 + .02, 43.5 + h, 43.54 + h, tb, 8); K.box(m + e * 2.3 - .02, m + e * 2.3 + .02, -m - 1.8, -m + 1.8, 43.5 + h, 43.54 + h, tb, 8); } } for (let i = 0; i <= 8; i++) for (const e of [-1, 1]) K.box(m - 2.3 + i * .575 - .02, m - 2.28 + i * .575, -m + e * 1.8 - .02, -m + e * 1.8 + .02, 43.5, 44.45, tb, 8); K.lathe(m, -m, 43.4, [[.05, 0], [.04, 3.4], [0, 3.42]], 5, tb, 8); }
  for (const f of all(0)) { const l = F(...f), m = l / 2; K.box(m - .55, m + .55, -3, -.75, 34.6, 36.3, tb, M.WOOD); K.glass(m, 35, .7, 1, -.73, 5, .4, 2); steep(K, m - .55, m + .55, -2.6, -.7, 36.3, 39.3, .02, sl, {o: .35, kick: .5}); K.lathe(m, -1.65, 39.2, [[.05, 0], [.03, 1], [0, 1.02]], 5, tb, 8); }
}

const SITES = [[ST, station], [MU, museum], [RA, rabenstein], [ZP, maiden], [RU, rosary], [VT, waterTower], ...[jirsik, lannova3, lannova45, lannova57, lannova55, prior, solnice, masnekramy, klaster, divadlo, slavie, justice, kohinoor, arena, stadion, mercury, zelena, husova, resslova, lannuv, skuherskeho, rijna, matice, fara, vtp, campus, zsf, sumava, vltava, prazske, elektrarna, cevak, senovazne, teplarna, poliklinika, sochy, lidicka, q201, q202, q203, q204, q205, q206, q207, q208, q209, q210, q211, q212, q213, q214, q215, q216, q217, q219, q220, q221, q222, q223, q224, q225, q226, q227, q229, q230, t301, t302, t303, t304, t305, t306, t307, t308, t309, t310, t311, t312, t313, t314, t315, t316, t317, t318, t319, t320, u423, u433, u435, u436, u437, u438, u439, u440, u441, u442, u443, u444, u445, u446, u447, u448, u449, u450].flat()];
export class Landmarks {
  constructor(o) {
    Object.assign(this, o); this.solids = [];
  }
  async find() {
    const b = this.bld.b, G = new Map(), N = b.st.length; for (let i = 0; i < N; i++) { const k = Math.floor(b.c[i * 2] / 5e3) * 4096 + Math.floor(b.c[i * 2 + 1] / 5e3); (G.get(k) || G.set(k, []).get(k)).push(i); }
    const inb = (x0, x1, y0, y1) => { const o = []; for (let i = Math.floor(x0 / 50); i <= Math.floor(x1 / 50); i++) for (let j = Math.floor(y0 / 50); j <= Math.floor(y1 / 50); j++) o.push(...G.get(i * 4096 + j) || []); return o.sort((a, b) => a - b); };   // domy poblíž, v pořadí jako v datech

    for (const [{A, u: [ux, uy], box: [u0, u1, d0, d1], solid, flat = [], gone = [], tone = [], podl = [], zved = []}] of SITES) {
      await pause(); const X = [u0, u1].flatMap(u => [d0, d1].map(d => A[0] + u * ux + d * uy)), Y = [u0, u1].flatMap(u => [d0, d1].map(d => A[1] + u * uy - d * ux));
      for (const i of inb(Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y))) { const x = b.c[i * 2] / 100 - A[0], y = b.c[i * 2 + 1] / 100 - A[1], u = x * ux + y * uy, d = x * uy - y * ux; if (u > u0 && u < u1 && d > d0 && d < d1) { this.bld.own.add(i); (this.bld.lm ??= new Set()).add(i); } }
      // přístavek, kterému výškopis přičetl výšku věže: nejbližší dům k [x, y] dostane výšku h a rovnou střechu; deck = nic na střeše, t druh, fl podlaží (dlouhá zeď zakrytá špatně vysokým sousedem se odkryje)
      for (const [x, y, h, deck, t = 0, fl = 0] of flat) { let m = 9, k = -1; for (const i of inb(x - 9, x + 9, y - 9, y + 9)) { const d = Math.hypot(b.c[i * 2] / 100 - x, b.c[i * 2 + 1] / 100 - y); if (d < m && !this.bld.own.has(i)) { m = d; k = i; } } if (k >= 0) { if (deck) (this.bld.deck ??= new Set()).add(k); b.eave[k] = b.base[k] + h * 100; b.st[k] = 16 | t; if (fl) { b.fl[k] = fl; for (let n = b.rl[this.bld.RI[k]], o = this.bld.RP[k], e = 0; e < n; e++) { const p = (o + e) * 2, q = (o + (e + 1) % n) * 2; if (Math.hypot(b.rp[q] - b.rp[p], b.rp[q + 1] - b.rp[p + 1]) > 2500) b.we[o + e] &= 254; } } for (let v = this.bld.VI[k]; v < this.bld.VI[k] + b.nv[k]; v++) b.rv[v * 3 + 2] = 0; } }
      // dům na svahu: pata na výšku z u chodníku (ne na nejnižší roh), zeď h, střecha krát k
      for (const [x, y, z, h, k, fl, t] of zved) for (const i of inb(x - 1, x + 1, y - 1, y + 1)) if (Math.hypot(b.c[i * 2] / 100 - x, b.c[i * 2 + 1] / 100 - y) < .3) { b.z[i] = z * 100; b.eave[i] = b.base[i] + h * 100; b.fl[i] = fl; if (t != null) b.st[i] = t; for (let v = this.bld.VI[i]; v < this.bld.VI[i] + b.nv[i]; v++) b.rv[v * 3 + 2] *= k; }
      // dům z mapy, který ve skutečnosti nestojí nebo se pod ním chodí: chodci nepřekáží
      for (const [x, y] of gone) for (const i of this.bld.lm || []) if (Math.hypot(b.c[i * 2] / 100 - x, b.c[i * 2 + 1] / 100 - y) < 6) b.eave[i] = b.base[i] + 50;

      // barva zdi souseda podle fotografie: [x, y středu, barva]
      for (const [x, y, c] of tone) for (const i of inb(x - 6, x + 6, y - 6, y + 6)) if (Math.hypot(b.c[i * 2] / 100 - x, b.c[i * 2 + 1] / 100 - y) < 4) b.fc[i] = 1 << 24 | c;

      // dům zapadlý pod ulici: podlaha výš o d cm, okap zůstane [x, y, d, podlaží]
      for (const [x, y, d, fl] of podl) for (const i of inb(x - 1, x + 1, y - 1, y + 1)) if (!this.bld.own.has(i) && Math.hypot(b.c[i * 2] / 100 - x, b.c[i * 2 + 1] / 100 - y) < .2) { b.z[i] += d; b.eave[i] -= d; b.fl[i] = fl; }

      // překážky pro chodce tam, kde stavba přečnívá půdorys z mapy
      for (const [u0, u1, d0, d1] of solid) this.solids.push([...xy({A, u: [ux, uy]}, (u0 + u1) / 2, (d0 + d1) / 2), Math.atan2(uy, ux), (u1 - u0) / 2, (d1 - d0) / 2]);
    }
    this.more = streets(this.bld, this.sqr);   // podloubí ulic kolem náměstí
  }
  *near(x, y) { for (const q of this.solids) if (Math.abs(q[0] - x) + Math.abs(q[1] - y) < 30) yield q; }
  // z dálky stojí jen hmota domů, celý dům se postaví, až je kamera na dohled (lod.js)
  // see(x, y, r): je kruh v prvním záběru? zbytek domů postaví rest() hned po prvním obraze, nejdřív ty blízko středu záběru
  async build(see) { voda(this.sqr.water, this.zat); this.lod = new Lods(this.world, this.sqr.mats, 280); this.wait = []; await this.lod.old(); for (const q of [...SITES, ...this.more]) { const S = q[0], [u0, u1, d0, d1] = S.box, c = xy(S, (u0 + u1) / 2, (d0 + d1) / 2); if (see && !see(...c, Math.hypot(u1 - u0, d1 - d0) / 2 + 90)) this.wait.push([...c, q]); else await pause(), this.one(q); } }
  one(q) { const [S, make] = q; this.lod.add(make, Math.min(...S.at.map(u => this.zat(...xy(S, u, 5)))) + .12, JSON.stringify([S.A, S.u, S.box, make.name])); }
  async rest(x, y) { const d = q => Math.hypot(q[0] - x, q[1] - y); for (const q of this.wait.sort((a, b) => d(a) - d(b))) { this.one(q[2]); this.fresh = true; await pause(); } this.wait = []; this.lod.mem = this.lod.mb = this.lod.B2 = null; }

  update(cam, reach, force, ms) { const f = this.fresh; this.fresh = false; return this.lod.update(cam, reach, force, ms) || f;
 }
}
