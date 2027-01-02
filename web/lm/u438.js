// Pražská třída od Mariánského náměstí na sever: nárožní domy, dva domy se špatným okapem v datech, plot skladu, přístřešek s panely a velké reklamní stojany.
// Půdorysy jsou z mapy, tvar hmoty, střech a výšky z výškopisu (DMP), zdi a plot z leteckého snímku. Členění průčelí, barvy a materiály jsou odhad.
import {M, hex, face, slope, site} from '../kit.js';

const H = M.SHEET, WHITE = hex(0xbfc0bc), DARK = hex(0x34383b), GREY = hex(0x8a8e90), CONC = hex(0x8f8d86), ROOF = hex(0x8d8b85), SO = hex(0x77746c);
// plocha zadaná body mapy [x, y, výška]
const top = (K, z, P, c, k = 0) => { K.frame(0, 0, 1, 0, z); slope(K, P.map(([x, y, h]) => [x, -y, h]), c, k); };
// obvod proti směru hodin, f dostane délku strany a její číslo
const round = (K, z, P, f) => P.forEach((a, i) => { const b = P[(i + 1) % P.length]; f(K.frame(...a, ...b, z), i); });
const row = (l, n, y, h, o = {}, e = .6, g = .5) => Array.from({length: n}, (_, i) => ({u: e + (i + .5) * (l - 2 * e) / n, y, w: (l - 2 * e) / n - g, h, ...o}));

// ---------- nároží s ulicí B. Smetany: plochá střecha, oblé nároží a kruhová nástavba
const NC = [-123, 620], NR = 9.6, ARC = Array.from({length: 7}, (_, i) => { const a = (197 + i * 73 / 6) * Math.PI / 180; return [NC[0] + Math.cos(a) * NR, NC[1] + Math.sin(a) * NR]; });
const NP = [[-118.8, 625.2], [-123.5, 639.1], [-138.9, 639.4], ...ARC, [-106.6, 610.6], [-106.6, 625.5]];
const NA = {A: [-138.9, 639.4], u: [1, 0], box: [10, 22, 9, 21], at: [-4, 3], solid: []};
function corner(K, z) {
  const T = 18.9, c = hex(0xb9b3a4), fl = i => 4.25 + i * 3.55;
  round(K, z, NP, (l, i) => {
    if (i > 2 && i < 9) {   // oblé nároží: skleněné pásy mezi světlými parapety
      K.prism([[0, -1.5], [l, -1.5], [l, T], [0, T]], [], -.2, 0, WHITE, H); K.box(0, l, 0, .03, .1, 3.7, DARK, H, false); K.glass(l / 2, .15, l - .12, 3.4, .06, 6, (i * .31) % 1, 1);
      for (let f = 0; f < 4; f++) { K.glass(l / 2, fl(f) + .85, l - .1, 2.2, .04, 5, (i * .17 + f * .29) % 1, 0); K.box(0, l, 0, .09, fl(f) + .72, fl(f) + .85, DARK, H, false); }
      K.box(-.14, l + .14, 0, 1.1, 3.85, 4.08, DARK, H); if (i == 6) K.box(.1, l - .1, 0, 1.3, -.6, .1, CONC, M.STONE);
    } else {
      const st = i == 2 || i == 9, n = Math.max(1, Math.round(l / (st ? 3.3 : 3.8))), ws = l < 3 || i == 1 || i == 10 ? [] : [...row(l, n, st ? .55 : 1, st ? 2.95 : 1.5, {t: st ? 6 : 5, m: 2}), ...[0, 1, 2, 3].flatMap(f => row(l, n, fl(f) + .95, 1.85, {t: 5, m: 2}, .6, st ? .8 : 2))];
      face(K, l, T, ws, {c, k: 0, rev: WHITE, dp: -.22}); if (st) { K.box(0, l, 0, .07, -1.5, .5, SO, M.STONE, false); K.box(0, l, 0, .5, 3.85, 4.08, DARK, H); }
      for (const q of ws) if (q.y > 4) K.box(q.u - q.w / 2, q.u + q.w / 2, 0, .1, q.y - .08, q.y, GREY, H);
    }
    K.box(0, l, -.3, .1, T, T + .5, WHITE, H);
  });
  top(K, z, NP.map(p => [...p, T + .02]), ROOF, M.ASH);
  K.lathe(-121.5, -620, T, [[3.5, 0], [3.5, 2.4], [3.9, 2.4], [3.9, 2.65], [0, 2.8]], 20, GREY, H); K.box(-131, -128.6, -634, -632, T, T + 1.1, GREY, H);
}

// ---------- nároží naproti pivovaru: střecha jedním šikmým plátem stoupá ke křižovatce
const PP = [[188.5, 2023.8], [184.2, 2015.6], [191.9, 2011.8], [198.6, 2027.2], [186.7, 2034.5], [182.8, 2026.9]];
const PL = {A: [186.7, 2034.5], u: [1, 0], box: [0, 8, 8, 15], at: [-5, 14], solid: []};
function wedge(K, z) {
  const c = hex(0xbab7ae), h = ([x, y]) => 7.5 + .46 * (x - 186.7) + .1 * (y - 2034.5);
  round(K, z, PP, (l, i) => {
    const a = h(PP[i]), b = h(PP[(i + 1) % 6]), at = u => a + (b - a) * u / l, st = i == 2 || i == 3, n = Math.max(1, Math.round(l / 3.3)), D = i == 2 ? 2 : -1, fit = q => q.y + q.h < Math.min(at(q.u - q.w / 2), at(q.u + q.w / 2)) - .45;
    const ws = (st ? [...row(l, n, .35, 2.95, {t: 6, m: 1}, .5, .4), ...row(l, n, 4.35, 1.75, {m: 2}), ...row(l, n, 7.7, 1.6, {m: 2})] : [...row(l, n, 1, 1.5, {m: 2}, .6, 1.8), ...row(l, n, 4.2, 1.5, {m: 2}, .6, 1.8)]).filter(q => i != 1 && fit(q)); if (D >= 0) Object.assign(ws[D], {y: .05, h: 3.25, t: 2, m: 1});
    K.prism([[0, -1.5], [l, -1.5], [l, b], [0, a]], ws.map(q => [[q.u - q.w / 2, q.y], [q.u + q.w / 2, q.y], [q.u + q.w / 2, q.y + q.h], [q.u - q.w / 2, q.y + q.h]]), -.22, 0, c, 0, GREY); ws.forEach((q, k) => K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, -.12, q.t ?? 5, (k * .377 + i * .21) % 1, q.m));
    if (st) { K.box(0, l, 0, .8, 3.5, 3.75, DARK, H); let u = 0; for (const e of [...ws.filter(q => q.y < .2), {u: l, w: 0}]) { if (e.u - e.w / 2 - u > .1) K.box(u, e.u - e.w / 2, 0, .06, -1.5, .3, SO, M.STONE, false); u = e.u + e.w / 2; } }
    K.prism([[0, a - .4], [l, b - .4], [l, b + .12], [0, a + .12]], [], -.1, .22, DARK, H, null, true);
  });
  top(K, z, PP.map(p => [...p, h(p) + .1]), ROOF, M.SEAM);
}

// ---------- dům se sedlovou střechou: L délka do ulice, D hloubka, r odstup hřebene, E a B okap vpředu a vzadu, R hřeben
function gable(K, S, z, {L, D, r, E, B, R, ys, c, pl, tl, n, door = -1}) {
  const F = site(K, S, z), O = {c, k: 0, rev: WHITE, dp: -.18}, side = (ws, l, dr) => { for (const q of ws) if (q.y > .3) K.box(q.u - q.w / 2 - .08, q.u + q.w / 2 + .08, 0, .1, q.y - .07, q.y, WHITE, H); for (const [a, b] of dr ? [[0, dr.u - .65], [dr.u + .65, l]] : [[0, l]]) K.box(a, b, 0, .05, -1.5, .5, pl, M.STONE, false); };
  let l = F(0, 0, L, 0), ws = ys.flatMap(([y, h], f) => row(l, n, y, h, {t: 0, w: 1.25, m: 2}).filter((_, i) => f || i != door)), dr = null; if (door >= 0) { dr = {u: .6 + (door + .5) * (l - 1.2) / n, y: .05, w: 1.15, h: 2.35, t: 2, m: 0}; ws.push(dr); }
  face(K, l, E, ws, O); side(ws, l, dr); K.box(0, l, 0, .07, E - .25, E, WHITE); if (dr) { K.box(dr.u - .95, dr.u + .95, 0, .9, 2.6, 2.72, DARK, H); K.box(dr.u - .8, dr.u + .8, 0, .7, -.6, .05, CONC, M.STONE); }
  l = F(L, -D, 0, -D); ws = ys.filter(q => q[0] + q[1] < B - .2).flatMap(([y, h]) => row(l, n, y, h, {t: 0, w: 1.25, m: 2})); face(K, l, B, ws, O); side(ws, l);
  for (const s of [0, 1]) { l = s ? F(L, 0, L, -D) : F(0, -D, 0, 0); const m = s ? r : D - r, a = s ? E : B, b = s ? B : E, q = [D * .3, D * .7].flatMap(u => ys.filter(y => y[0] + y[1] < Math.min(a, b)).map(([y, h]) => ({u, y, w: 1.15, h, t: 0, m: 2}))); q.push({u: m, y: Math.max(E, B) + .5, w: .95, h: 1.15, t: 0, m: 1});
    K.prism([[0, -1.5], [l, -1.5], [l, b], [m, R], [0, a]], q.map(e => [[e.u - e.w / 2, e.y], [e.u + e.w / 2, e.y], [e.u + e.w / 2, e.y + e.h], [e.u - e.w / 2, e.y + e.h]]), -.18, 0, c, 0, WHITE); q.forEach((e, i) => K.glass(e.u, e.y - .04, e.w + .08, e.h + .08, -.1, 0, (i * .377 + s * .4) % 1, e.m)); side(q, l); }
  F(0, 0, L, 0); const o = .45, k1 = (R - E) / r, k2 = (R - B) / (D - r), f = E - k1 * o, g = B - k2 * o, t = .14;
  slope(K, [[-.3, o, f + t], [L + .3, o, f + t], [L + .3, -r, R + t], [-.3, -r, R + t]], tl, M.TILE); slope(K, [[L + .3, -D - o, g + t], [-.3, -D - o, g + t], [-.3, -r, R + t], [L + .3, -r, R + t]], tl, M.TILE);
  for (const [d, h, e] of [[o, f, .12], [-D - o, g, -.12]]) K.box(-.3, L + .3, Math.min(d, d + e), Math.max(d, d + e), h - .06, h + .12, hex(0x5b4a40), H); K.box(-.25, L + .25, 0, o, f - .02, f + .03, WHITE); K.box(-.25, L + .25, -D - o, -D, g - .02, g + .03, WHITE);
  for (const s of [0, 1]) { s ? F(L + .3, 0, L + .3, -D) : F(-.3, -D, -.3, 0); const m = s ? r : D - r, a = s ? f : g, b = s ? g : f; K.prism([[-o, a - .08], [m, R - .08], [D + o, b - .08], [D + o, b + t], [m, R + t], [-o, a + t]], [], -.03, .03, WHITE, 0, null, true); }
  F(0, 0, L, 0); K.box(L * .6, L * .6 + .8, -r - 1.3, -r - .7, R - 1, R + .9, hex(0x87594a), M.BRICK); K.box(L * .6 - .08, L * .6 + .88, -r - 1.38, -r - .62, R + .9, R + 1.02, CONC);
}
// dům u zastávky za křižovatkou: výškopis má okap 9 m, data 3,7 m
const ZA = {A: [254.4, 2075.9], u: [-.465, -.885], box: [3, 12, -14, -4], at: [2, 11], solid: []};
function stop(K, z) {
  const pl = hex(0x77716a); gable(K, ZA, z, {L: 13.3, D: 13.4, r: 5.6, E: 9.2, B: 6.7, R: 12.9, ys: [[1.05, 1.5], [3.95, 1.5], [6.85, 1.5]], c: hex(0xbfb291), pl, tl: hex(0x6b4438), n: 4});
  const F = site(K, ZA, z), w = F(5.2, -25.7, 0, -25.7); K.box(0, w, -12.3, 0, -1.5, 2.9, hex(0xaaa18a), 0); K.box(-.1, w + .1, -12.3, .1, 2.9, 3.05, ROOF, M.ASH);
}
// nárožní dům v Nemanicích: dvě podlaží, za ním nízké křídlo do dvora
const NE = {A: [1102.4, 3735.7], u: [-.45, -.893], box: [2, 15, -14, 0], at: [2, 11], solid: []};
function village(K, z) {
  const c = hex(0xc0b08c), pl = hex(0x7b736a), tl = hex(0x8d4f38); gable(K, NE, z, {L: 13.5, D: 7.6, r: 3.8, E: 6.7, B: 6.7, R: 9.6, ys: [[1, 1.45], [4.1, 1.45]], c, pl, tl, n: 4, door: 2});
  const F = site(K, NE, z), e = 23.4, v = 13.5, q = 9.2, m = (v + q) / 2; let l = F(v, -7.6, v, -e); const ws = row(l, 4, 1, 1.25, {w: 1.1, t: 0, m: 2}); face(K, l, 3.1, ws, {c, k: 0, rev: WHITE, dp: -.18}); for (const a of ws) K.box(a.u - .63, a.u + .63, 0, .1, .93, 1, WHITE, H);
  l = F(q, -e, q, -7.6); face(K, l, 3.1, [{u: 4, y: .05, w: 1, h: 2.1, t: 2, m: 0}, {u: 9, y: 1, w: 1.1, h: 1.25, t: 0, m: 2}], {c, k: 0, dp: -.18}); l = F(v, -e, q, -e); K.prism([[0, -1.5], [l, -1.5], [l, 3.1], [l / 2, 5.5], [0, 3.1]], [], -.1, 0, c);
  F(0, 0, 1, 0); for (const [a, s] of [[v + .35, 1], [q - .35, -1]]) { slope(K, [[a, -7.6, 2.85], [a, -e - .25, 2.85], [m, -e - .25, 5.65], [m, -7.6, 5.65]], tl, M.TILE); K.box(Math.min(a, a - s * .35), Math.max(a, a - s * .35), -e - .2, -7.6, 2.76, 2.84, WHITE); }
}

// ---------- sklad za křižovatkou se Strakonickou: plný plot z betonových desek v délce celého dvora; box ruší stánek, který podle výškopisu nestojí
const span = (L, n = 10) => Array.from({length: n}, (_, i) => [i * L / n, (i + 1) * L / n, -.1, .1]);
function slabs(K, L, h, c, step = 2.5) { const n = Math.round(L / step); K.box(0, L, -.05, .05, -.8, h, c, M.STONE, false); K.quad(K.w(0, -.05, -.8), K.w(L, -.05, -.8), K.w(L, -.05, h), K.w(0, -.05, h), K.n(0, -1, 0), c, M.STONE); for (let y = .5; y < h - .2; y += .5) K.box(0, L, -.056, .056, y, y + .025, SO, M.STONE, false); for (let i = 0; i <= n; i++) K.box(i * L / n - .08, i * L / n + .08, -.1, .1, -.8, h + .08, CONC, M.STONE); }
const YF = {A: [86.35, 1752.9], u: [-.4557, -.8901], box: [0, 0, 0, 0], at: [3, 45, 88], solid: span(91.4), gone: [[-168, 625]]};
{ const x = -168 - YF.A[0], y = 625 - YF.A[1], u = x * YF.u[0] + y * YF.u[1], d = x * YF.u[1] - y * YF.u[0]; YF.box = [u - 3, u + 3, d - 3, d + 3]; }
const yard = (K, z) => { K.frame(...YF.A, YF.A[0] + YF.u[0], YF.A[1] + YF.u[1], z); slabs(K, 91.4, 2.1, hex(0x9a978e)); };

// ---------- plocha s přístřeškem: dvě hladké zdi a stříška se slunečními panely na čtyřech sloupech; box ruší dům, který podle výškopisu nestojí
const EV = {A: [156.9, 1828.4], u: [.874, -.486], box: [0, 0, 0, 0], at: [-9, 0, 9], solid: [[-6.3, -5.9, -.2, .2], [5.9, 6.3, -.2, .2]], gone: [[873, 3248]]};
{ const x = 873 - EV.A[0], y = 3248 - EV.A[1], u = x * EV.u[0] + y * EV.u[1], d = x * EV.u[1] - y * EV.u[0]; EV.box = [u - 4, u + 4, d - 4, d + 4]; }
const WA = [[140.2, 1854.8, 184.8, 1830.4], [172.3, 1807.5, 128.6, 1830.4]].map(([a, b, c, d]) => { const L = Math.hypot(c - a, d - b); return [{A: [a, b], u: [(c - a) / L, (d - b) / L], box: [0, .01, 0, .01], at: [2, L / 2, L - 2], solid: span(L, 6)}, (K, z) => { const w = hex(0xa9a096); K.frame(a, b, c, d, z); K.box(0, L, -.5, -.3, -.8, 2, w, 0); K.box(-.05, L + .05, -.56, -.24, 2, 2.08, CONC, M.STONE); }]; });
function canopy(K, z) {
  const F = site(K, EV, z), a = 9, b = 3.1, pv = hex(0x1b2230); F(0, 0, 1, 0);
  K.box(-7.5, 7.5, -.7, .7, -.3, .16, CONC, M.STONE); for (const u of [-6.1, 6.1]) K.box(u - .14, u + .14, -.14, .14, 0, 3.6, GREY, H, false);
  K.box(-a, a, -b, b, 3.55, 4, WHITE, H); K.box(-a + .5, a - .5, -b + .35, b - .35, 4, 4.03, DARK, H, false); for (let i = 0; i < 15; i++) for (const d of [-b + .45, -.9, .95]) K.box(-a + .7 + i * 1.11, -a + 1.72 + i * 1.11, d, d + 1.7, 4.03, 4.12, pv, H, false);
  for (const u of [-5, 0, 5]) K.box(u - .6, u + .6, -.15, .15, 3.52, 3.56, WHITE, M.LAMP);
}

// ---------- stavba v mapě, po které zbyla proluka: laťkový plot s brankou v čáře domů
const GA = {A: [910.9, 3404.8], u: [.447, .894], box: [0, 5, -14, 0], at: [1, 4], solid: [[0, 4.5, -.1, .1]], gone: [[905.4, 3409.9]]};
function gate(K, z) {
  const w = hex(0x5c4634), L = site(K, GA, z)(0, 0, 4.47, 0); for (let u = .12; u < L - .1; u += .15) K.box(u, u + .11, -.015, .015, .08, 1.65, w, M.WOOD); for (const h of [.4, 1.3]) for (const [a, b] of [[.05, 3.2], [3.3, L - .05]]) K.box(a, b, -.06, -.015, h, h + .09, w, M.WOOD);
  K.box(3.19, 3.31, -.12, 0, -.5, 1.8, GREY, H); for (const u of [-.21, L + .21]) { K.box(u - .21, u + .21, -.42, 0, -.5, 1.85, CONC, 0); K.box(u - .25, u + .25, -.46, .04, 1.85, 1.93, SO, M.STONE); } K.box(3.36, 3.48, .015, .06, .95, 1, DARK, H);
}

// ---------- velké reklamní stojany: místo, výška a rozevření podle výškopisu, plochy prázdné
const board = (x, y, a, hi, w, h) => { const u = [Math.cos(a), Math.sin(a)]; return [{A: [x, y], u, box: [0, .01, 0, .01], at: [-1, 1], solid: [[-.4, .4, -.4, .4]]}, (K, z) => {
  const F = site(K, {A: [x, y], u}, z), st = hex(0x5d6265), tall = hi > 10; F(0, 0, 1, 0); if (tall) K.lathe(0, 0, -.5, [[.5, 0], [.42, hi - h + .5], [.36, hi - .3], [0, hi - .3]], 12, st, H); else for (const e of [-w / 3, w / 3]) K.box(e - .1, e + .1, -.1, .1, -.5, hi - .2, st, H);
  for (const s of [1, -1]) { s > 0 ? F(-w / 2, .45, w / 2, 1) : F(w / 2, -.45, -w / 2, -1); K.box(0, w, -.12, 0, hi - h, hi, st, H); K.box(.12, w - .12, 0, .02, hi - h + .12, hi - .12, WHITE, H, false); K.box(0, w, 0, .7, hi - h - .2, hi - h - .12, st, H); for (let i = 0; i <= 4; i++) K.quad(K.w(i * w / 4 - .05, -.14, hi - h), K.w(i * w / 4 + .05, -.14, hi - h), K.w(i * w / 4 + .05, -.14, hi), K.w(i * w / 4 - .05, -.14, hi), K.n(0, -1, 0), st, H); }
}]; };
export default [[NA, corner], [PL, wedge], [ZA, stop], [NE, village], [YF, yard], [EV, canopy], ...WA, [GA, gate], board(224.5, 2013, .02, 6.3, 5.4, 2.7), board(459, 2532, -.3, 7.3, 6, 3), board(503, 2624.6, -.35, 15.3, 8.5, 4)];
