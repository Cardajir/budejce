// Park Háječek a okolí podle fotografií: letní kino (promítací stěna a vchod), altán s kavárnou, fontána se sochami,
// bývalá valcha u Malše, stěna se znakem Koh-i-noor u zahrady Lamezanovy vily a sousoší Soutok na nábřeží.
// Půdorysy a výšky jsou z mapy a výškopisu; strany, které na fotografiích nejsou, jsou odhad.
import {M, hex, mix, face, slope, site, along, text} from '../kit.js';

const fl = (K, u0, u1, h0, h1, d, c, k = 0) => K.quad(K.w(u0, d, h0), K.w(u1, d, h0), K.w(u1, d, h1), K.w(u0, d, h1), K.n(0, 1, 0), c, k);
// volně stojící předmět: střed je v místních souřadnicích na d = 5, kde se měří výška země
const spot = (x, y, ux, uy, solid = []) => ({A: [x - 5 * uy, y + 5 * ux], u: [ux, uy], box: [0, .01, 5, 5.01], at: [0], solid: solid.map(([a, b, c, d]) => [a, b, c + 5, d + 5])});
const mid = (K, {A: [x, y], u: [a, b]}, z, r = 0) => { const c = Math.cos(r), s = Math.sin(r); x += 5 * b; y -= 5 * a; K.frame(x, y, x + a * c - b * s, y + b * c + a * s, z); };
const poly = (K, p, h, c, k = 0) => { K.frame(0, 0, 1, 0, 0); slope(K, p.map(([x, y]) => [x, -y, h]), c, k); };
const ST = hex(0xa39b89), SD = mix(ST, [0, 0, 0], .2), DK = hex(0x2a2b2d), WH = hex(0xc8c7c2), GR = hex(0x8b8c8c);

// ---------- letní kino: prohnutá stěna s vyloženou stříškou a růžový přístavek za ní (výšky přímo v souřadnicích modelu)
const KI = {A: [-195.9, -322.8], u: [-.83, .56], box: [2, 22, -16, 14], at: [0, 10, 25], solid: []};
const PINK = hex(0xb39a90), RED = hex(0x50282a), SCR = hex(0x6f7274), HOOD = hex(0x634440);
function screen(K) {
  const g = -2.75, T = 11.1, f = [[-223.4, -313.1], [-217.7, -313.9], [-212, -315.2], [-208.4, -316.6], [-202.1, -319.5], [-195.9, -322.8]], n = f.length - 1, lo = 3.4;
  // směr ven v bodech stěny, aby díly na sebe navazovaly
  const nv = f.map((p, i) => { const a = f[Math.max(0, i - 1)], b = f[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }), at = (i, d) => [f[i][0] + nv[i][0] * d, f[i][1] + nv[i][1] * d];
  const strip = (d0, h0, d1, h1, m, c, k = 0) => { for (let i = 0; i < n; i++) { const [a, b, e, q] = [at(i, d0), at(i + 1, d0), at(i + 1, d1), at(i, d1)]; K.frame(0, 0, 1, 0, 0); const w = (p, h) => K.w(p[0], -p[1], h), v = j => K.n(nv[j][0] * m[0], -nv[j][1] * m[0], m[1]); K.quad(w(a, h0), w(b, h0), w(e, h1), w(q, h1), [v(i), v(i + 1), v(i + 1), v(i)], c, k); } };
  strip(-.9, g, -.9, T - 1.5, [1, 0], SCR, M.SHEET); strip(-.9, T - 1.5, 1.3, T - .35, [.45, -.9], HOOD, M.WOOD); strip(1.3, T - .35, 1.3, T + .05, [1, 0], RED, M.SHEET); strip(1.3, T + .05, -3.3, T - .1, [0, 1], hex(0x4a4240), M.SHEET); strip(-3.3, g, -3.3, T - .1, [-1, 0], hex(0x6a5c58), 0);
  // spáry obkladu stěny
  for (let i = 0; i < n; i++) { const a = at(i, -.9), b = at(i + 1, -.9), L = K.frame(...a, ...b, 0); for (let h = g + 1.2; h < T - 1.6; h += 1.2) fl(K, 0, L, h, h + .035, .015, DK); for (let u = .6; u < L; u += 1.2) fl(K, u, u + .03, g, T - 1.5, .015, DK); }
  // čela: vlevo černý pilíř, vpravo temně červená stěna se světlou hranou
  for (const [i, e] of [[0, -1], [n, 1]]) { const p = at(i, 1.1), q = at(i, -3.4), L = e > 0 ? K.frame(...p, ...q, 0) : K.frame(...q, ...p, 0), c = e > 0 ? RED : DK; K.prism([[0, g], [L, g], [L, T], [0, T]], [], -.45, .25, c, 0, null, true); if (e > 0) { const t = K.frame(...at(i, 1.12), p[0] + (q[1] - p[1]) / L, p[1] - (q[0] - p[0]) / L, 0); K.box(-.5 - .02 * t, .28, -.02, .03, g, T, WH); } }
  // přístavek
  const b = [[-194.9, -320.4], [-191.9, -312.6], [-199.1, -309.3], [-197.8, -306.6], [-210.4, -301.8], [-211.6, -304.8], [-217.4, -303.7], [-218.7, -308.6], [-221.7, -307.7], [-222.7, -311]], by = -1.9;
  b.forEach((p, i) => { if (i == b.length - 1) return; const L = K.frame(...p, ...b[i + 1], 0), q = i == 0 ? [1.5, 3.3, 5].map(u => ({u, y: by + 3.45, w: .85, h: 1.15})) : i == 3 ? [2, 4.6, 7.2, 9.8].map(u => ({u, y: by + 2.6, w: 1.2, h: 1.1})) : []; face(K, L, lo - .2, q, {c: PINK, k: 0, rev: WH, h0: g - .6, dp: -.15}); K.box(-.06, L + .06, -.3, .1, lo - .2, lo, GR, M.SHEET); fl(K, 0, L, g - .6, by + .3, .03, mix(PINK, [0, 0, 0], .25));
    if (!i) { K.box(.1, 1.9, 0, .9, by - .8, by + 1.9, WH); K.glass(3.9, by, 1, 2.05, .03, 2, .4, 1); K.box(2.2, 3.1, 0, .06, by + .7, by + 1.75, WH); K.glass(5.2, by + 1.3, .6, .5, .03, 5, .7, 1); K.box(1.05, 1.13, 0, .09, by, lo - .2, WH, M.SHEET); K.box(6.2, 8.1, 0, .12, by + 2.9, lo - .2, mix(PINK, WH, .3)); K.box(1.6, 5.4, .04, .1, by + 4.75, by + 4.83, GR, M.SHEET); } });
  for (const q of [[0, 1, 2, 9], [2, 3, 4, 5], [2, 5, 7, 9], [5, 6, 7], [7, 8, 9]]) poly(K, q.map(i => b[i]), lo - .03, GR, M.SEAM);
  // reflektor na stožáru u kraje hlediště
  K.frame(-200.5, -327, -199.5, -327, 0); K.lathe(0, 0, g, [[.07, 0], [.05, 6.2], [0, 6.2]], 6, GR, M.SHEET); K.box(-.5, .5, -.06, .06, g + 5.9, g + 6, GR, M.SHEET); for (const e of [-.5, .5]) K.box(e - .22, e + .22, -.1, .3, g + 6, g + 6.25, GR, M.SHEET);
}

// ---------- vchod do letního kina: pokladny mezi klínovými pilíři a brána pod překladem, průčelí na východ
const VK = {A: [-187.8, -365.3], u: [.0357, .9994], box: [1, 10, -3, 0], at: [-3, 0, 4, 8, 11], solid: [[-.2, 6.3, -3.1, .2], [10, 11.2, -.8, .2], [-4.6, -2.2, -.3, .2]]};
function entrance(K, z) {
  const F = site(K, VK, z), Y = hex(0xc9bd8c), O = hex(0xb0925c), B = hex(0x4c2b25), g = hex(0xb9b8b0), H = 2.75; F(0, 0, 1, 0);
  K.box(.1, 6.2, -3.1, 0, -.8, H, Y); K.box(0, 6.3, -3.2, .1, H, H + .16, B, M.SHEET);
  for (const u of [0, 1.95, 3.9, 5.75]) { const p = [[.3, -.8], [.3, 4.15], [-.12, 4.15], [-.3, 3.5], [-.62, H + .1], [-.62, -.8]], e = [u, u + .42]; for (const [x, s] of [[e[0], -1], [e[1], 1]]) for (let i = 2; i < p.length; i++) K.tri(K.w(x, ...p[0]), K.w(x, ...p[i - 1]), K.w(x, ...p[i]), K.n(s, 0, 0), O); for (let i = 0; i < 5; i++) { const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); K.quad(K.w(e[0], ...a), K.w(e[1], ...a), K.w(e[1], ...b), K.w(e[0], ...b), K.n(0, (b[1] - a[1]) / l, -(b[0] - a[0]) / l), O); } K.box(u - .05, u + .47, -.2, .36, 4.15, 4.22, B, M.SHEET); }
  // okénka pokladen: vývěska a dvoje zavřené okenice, lampička, čísla domu
  [1.19, 3.14, 5.04].forEach((u, i) => { K.box(u - .5, u + .5, 0, .07, 1.05, 2, B, M.WOOD); if (i) for (const e of [-.24, .24]) K.box(u + e - .2, u + e + .2, .07, .1, 1.12, 1.93, mix(B, [.4, .1, .06], .35), M.WOOD); else { fl(K, u - .36, u + .36, 1.17, 1.88, .08, g); fl(K, u - .26, u + .2, 1.25, 1.8, .09, WH); } if (i) K.ball(u, .1, 2.45, .07, WH, 0, 1.2, 6); });
  K.box(1, 1.3, 0, .03, 2.58 - .2, 2.58, WH); K.box(1, 1.3, 0, .03, 2.14, 2.34, hex(0x9c2226)); fl(K, .08, .34, 1.5, 1.95, .31, WH); fl(K, .08, .34, 1, 1.4, .31, g);
  // překlad s nápisem a pilíř s plakáty
  K.box(6.17, 11.2, -.7, 0, 2.35, 3.02, Y); K.box(6.17, 11.3, -.8, .1, 3.02, 3.14, B, M.SHEET); K.box(10.05, 11.2, -.7, 0, -.8, 2.35, O); K.box(7.35, 9.95, 0, .05, 2.42, 2.98, WH); text(K, 8.65, 2.56, .26, 'LETNÍ KINO', .05, hex(0x2b6f9e)); K.box(10.15, 10.85, 0, .04, 2.6, 2.86, WH);
  F(10.05, 0, 10.05, -.7); fl(K, .05, .65, .2, 2.2, .02, WH); F(0, 0, 1, 0);
  for (const [a, b, c, d, q] of [[10.1, 10.55, 1.7, 2.3, 0x8a3b32], [10.6, 11.12, 1.75, 2.3, 0x40403c], [10.1, 10.6, .95, 1.65, 0x9a2a30], [10.65, 11.12, 1, 1.68, 0x7c7f88], [10.1, 10.6, .25, .9, 0x5b8796], [10.65, 11.12, .25, .92, 0xb5b3aa]]) fl(K, a, b, c, d, .02, hex(q));
  // mříž: užší křídlo a širší vrata
  for (const [a, b] of [[6.25, 7.45], [7.55, 10]]) { for (const h of [.08, 2.2]) K.box(a, b, -.42, -.37, h, h + .05, g, M.SHEET); for (let u = a + .02; u < b; u += .125) K.box(u, u + .03, -.41, -.38, .1, 2.22, g, M.SHEET, false); } for (const u of [7.5, 9.97]) K.box(u - .04, u + .04, -.46, -.34, -.4, 2.3, B, M.SHEET); K.box(7.65, 8.05, -.37, -.35, 1.55, 1.9, hex(0xb0a13c));
  // plechová vrátka a plakátovací plocha vlevo
  K.box(-1.9, 0, -.35, -.25, -.1, 2.35, hex(0x3a302b), M.SHEET); for (let u = -1.75; u < 0; u += .24) fl(K, u, u + .03, 0, 2.3, -.24, hex(0x1f1a18)); K.box(-2.1, .1, -.5, -.1, 2.7, 2.8, DK, M.SHEET);
  K.box(-4.6, -2.15, -.2, .05, -.7, 2.75, hex(0x3d3a37), M.SHEET); K.box(-4.7, -2.05, -.3, .18, 2.75, 2.85, GR, M.SHEET); for (const [a, b, c, d, q] of [[-4.5, -2.25, 1.75, 2.65, 0x71808c], [-4.5, -3.4, 1.15, 1.7, 0x25262b], [-3.35, -2.25, 1.15, 1.7, 0x2c2d33], [-4.5, -2.25, .3, 1.1, 0xa2abae]]) fl(K, a, b, c, d, .07, hex(q));
}

// ---------- altán s kavárnou: desetiboký, bílá podezdívka, prosklení mezi sloupky, šablonová střecha (výšky modelu)
const AL = {A: [-203, -260.5], u: [1, 0], box: [-2, 2, -2, 2], at: [0], solid: [[-3.7, 3.7, -3.7, 3.7]]};
const ringP = (n, r, o = 0) => Array.from({length: n + 1}, (_, i) => [Math.cos(o + i / n * 2 * Math.PI) * r, -Math.sin(o + i / n * 2 * Math.PI) * r]);
function altan(K) {
  const F = site(K, AL, 0), N = 10, o = Math.PI / 2 + .24 - Math.PI / N, w = hex(0xcfcfcb), R = 3.75, b = .85, t = 4, sl = hex(0x3c4047), ir = hex(0x232527), P = ringP(N, R, o), E = ringP(N, 4.55, o), fr = [hex(0x7b454b), hex(0x94706f)];
  along(F, P, (l, i) => {
    const m = l / 2, door = i == 0; fl(K, 0, l, -3.2, b, 0, w); K.box(-.04, l + .04, -.3, .1, b - .12, b, w);
    K.glass(m, door ? b : b + .05, l - .36, t - b - .1, -.2, 6, .1 + i * .07, 1); for (const h of [b + .03, t - .5]) K.box(.1, l - .1, -.22, -.14, h, h + .07, ir, M.SHEET, false);
    K.lathe(0, -.02, b, [[.17, 0], [.17, .14], [.115, .2], [.11, t - b - .45], [.16, t - b - .36], [.16, t - b]], 8, w, 0);
    for (const e of [0, l]) K.limb([e ? l - .14 : .14, .05, t - .95], [e ? l - .3 : .3, .62, t - .05], .025, .025, w, 0, 4);
    if (!door) { for (const h of [b + .12, b + .52, b + .8]) K.box(.16, l - .16, .03, .07, h, h + .035, ir, M.SHEET, false); for (let u = .22; u < l - .15; u += .13) K.box(u, u + .02, .04, .06, b + .05, b + .82, ir, M.SHEET, false); K.box(.2, l - .2, .07, .24, b + .72, b + .88, hex(0x6a6661)); for (let u = .3, j = 0; u < l - .25; u += .19, j++) K.ball(u, .15, b + .95, .1 + .03 * (j * 7 % 3), fr[(j + i) % 3 ? 0 : 1], 0, .8, 5); }
    else { K.box(m - .6, m + .6, -.16, -.1, b, b + 2.3, ir, M.SHEET); K.glass(m, b + .05, 1.05, 2.2, -.08, 6, .5, 1); K.box(m - 1.05, m + 1.05, .02, 1.1, -2, b, GR); for (let j = 1; j < 5; j++) K.box(m - .75, m + .75, .6, 1.1 + j * .32, -2, b - j * .18, GR, M.STONE); for (const e of [-1, 1]) { K.box(m + e * 1.05 - .22, m + e * 1.05 + .22, .1, 2, -2, b - .3, GR); K.lathe(m + e * 1.05, 1.5, b - .3, [[.08, 0], [.12, .08], [.3, .22], [0, .2]], 8, hex(0x8f6a3c), M.GOLD); } }
    // okénka sklepa na svahu
    if (i > 2 && i < 8) { K.box(m - .5, m + .5, 0, .04, -.45, .12, GR); fl(K, m - .42, m + .42, -.38, .05, .05, ir); }
  });
  // markýza, římsa a střecha s nárožními lištami
  along(F, P, (l, i) => { if (i == 6 || i == 7) { const q = [[.1, .75, t - .15], [l - .1, .75, t - .15], [l - .1, 2, t - 1], [.1, 2, t - 1]]; slope(K, q, hex(0x9b9a96)); K.quad(...q.map(a => K.w(a[0], a[1], a[2] - .03)), K.n(0, -.5, -.86), hex(0x858480)); } });
  along(F, E, l => { K.quad(K.w(0, -.8, t - .02), K.w(l, -.8, t - .02), K.w(l, 0, t - .02), K.w(0, 0, t - .02), K.n(0, 0, -1), w); fl(K, 0, l, t - .04, t + .24, 0, w); K.box(-.03, l + .03, -.2, .07, t + .18, t + .32, w); });
  F(-1, 0, 1, 0); K.lathe(1, 0, t + .3, [[4.62, 0], [4.45, .12], [4.3, .2], [0, 3.15]], N, sl, M.SLATE, -o, true); for (let i = 0; i < N; i++) { const [x, y] = ringP(N, 1, o)[i]; K.limb([1 + x * 4.45, y * 4.45, t + .46], [1 + x * .1, y * .1, t + 3.42], .055, .05, mix(sl, [1, 1, 1], .06), M.SHEET, 5); } K.lathe(1, 0, t + 3.35, [[.14, 0], [.16, .12], [.05, .25], [.1, .38], [.03, .5], [0, .95]], 6, sl, M.SHEET);
  for (const a of [.6, 2.6, 4.4]) K.ball(1 + Math.cos(a) * .9, Math.sin(a) * .9, t - .9, .16, hex(0xd8b070), M.LAMP, .7, 6);
  // vysoké stolky před vchodem
  for (const [x, y] of [[-206.6, -252.2], [-209, -253.6]]) { K.frame(x, y, x + 1, y, -.45); K.lathe(0, 0, 0, [[.28, .02], [.05, .1], [.03, 1.08], [.3, 1.1], [.3, 1.14], [0, 1.14]], 8, hex(0x6a1e28), M.SHEET); }
}

// ---------- sochy: postava z článků, místní osa x doprava, y dopředu
const figure = (K, cu, cd, h0, a, s, c, k) => { const C = Math.cos(a), S = Math.sin(a), P = ([x, y, h]) => [cu + (x * C + y * S) * s, cd + (-x * S + y * C) * s, h0 + h * s]; return {l: (p, q, r0, r1 = r0, n = 8) => K.limb(P(p), P(q), r0 * s, r1 * s, c, k, n), b: (p, r, e = 1, n = 8) => K.ball(...P(p), r * s, c, k, e, n)}; };
// dítě: kyčle, hrudník, hlava, kolena, chodidla, ruce
const child = (f, [hx, hy, hz], [cx, cy, cz], [qx, qy, qz], legs, arms) => { f.l([hx, hy, hz], [cx, cy, cz], .13, .125); qz -= .045; f.l([cx, cy, cz], [qx, qy, qz - .1], .075, .058, 6); f.b([qx, qy, qz], .115, 1.12); f.b([qx, qy - .03, qz + .045], .12, .9); for (const [e, n, t] of legs) { f.l(e, n, .085, .065); f.l(n, t, .065, .042); f.b(t, .055, .7, 6); } for (const [e, n, t] of arms) { f.l(e, n, .05, .042, 6); f.l(n, t, .042, .032, 6); } };

// ---------- fontána v Háječku: kruhová nádrž, na podstavci chlapec na beranovi, další dvě sousoší u okraje
const FO = spot(-185.6, -334.9, .954, .3, [[-3.4, 3.4, -3.4, 3.4], [1.1, 2.3, 3.6, 4.6], [-5.5, -4.5, -2.2, -1.2]]);
function fountain(K, z) {
  const R = 3.9, rim = hex(0xa9a59a), c = ST, k = M.STONE, sm = M.SHEET; mid(K, FO, z); K.lathe(0, 0, 0, [[R + .02, -.6], [R + .02, .34], [R - .02, .38], [R - .26, .38], [R - .3, .34], [R - .34, .02]], 30, rim, sm); K.lathe(0, 0, 0, [[R - .3, .1], [0, .1]], 30, hex(0x2c2c27), M.GOLD);
  for (const [u, d] of [[-1.9, 1.5], [1.1, 1.3]]) K.ball(u, d, .12, .17, GR, M.SHEET, .9, 7); K.box(-4.4, -3.3, 1.9, 2.5, -.3, .09, GR, k);
  // balvany s mechem na pravé straně
  for (let i = 0; i < 17; i++) { const a = -.95 + i * .125, r = R + .5 + (i * 37 % 10) * .07; if (a > .88 && a < 1.3) continue; K.ball(Math.cos(a) * r, Math.sin(a) * r, .05, .3 + (i * 23 % 7) * .035, mix(hex(0x827b6a), hex(0x5d6340), (i * 5 % 4) / 6), sm, .62, 7); }
  // střed: schod, podstavec, skupina
  mid(K, FO, z, -.5); K.box(-1.75, 1.75, -1.35, 1.35, .05, .2, rim, k); K.box(-1.12, 1.12, -.88, .88, .2, .36, c, k); K.box(-1, 1, -.76, .76, .36, 1.3, c, k); K.box(.28, .32, .76, .775, .4, 1.3, SD, k);
  { const f = figure(K, 0, 0, 1.3, 0, 1, c, sm), e = [.06, -.02, .03];
    K.box(-.92, .95, -.42, .42, 1.3, 1.44, c, k); f.l([-.42, 0, .42], [.35, 0, .5], .3, .27); f.l([.34, 0, .58], [.52, 0, .84], .22, .15); f.l([.5, .0, .9], [.74, .03, .76], .13, .075); for (let i = 0; i < 12; i++) f.b([-.55 + i % 6 * .18, (i < 6 ? .2 : -.2), .35 + e[i % 3] + (i % 2) * .14], .15, 1, 6);
    for (const g of [-1, 1]) { let p = [.5, g * .1, .98]; for (let i = 1; i <= 7; i++) { const a = 1.9 + i * .78, r = .2 - i * .012, q = [.47 + Math.cos(a) * -r, g * (.12 + i * .018), .88 + Math.sin(a) * r]; f.l(p, q, .055 - i * .004, .051 - i * .004, 6); p = q; } f.l([.3, g * .16, .35], [.58, g * .17, .12], .085, .06); f.l([.58, g * .17, .1], [.36, g * .18, .05], .055, .045); f.l([-.5, g * .18, .3], [-.3, g * .24, .08], .13, .06); }
    child(f, [.0, 0, .84], [.03, 0, 1.12], [.07, .03, 1.36], [[[.03, .1, .82], [.2, .31, .72], [.12, .34, .4]], [[.03, -.1, .82], [.2, -.31, .72], [.12, -.34, .4]]], [[[.04, .13, 1.16], [.2, .17, .98], [.36, .12, .92]], [[.04, -.13, 1.16], [.2, -.17, .98], [.36, -.12, .92]]]);
    child(f, [-.72, .22, .2], [-.78, .22, .48], [-.72, .24, .74], [[[-.7, .3, .18], [-.42, .44, .22], [-.2, .46, .1]], [[-.72, .2, .16], [-.46, .36, .1], [-.16, .38, .08]]], [[[-.68, .33, .52], [-.52, .4, .38], [-.4, .3, .5]], [[-.9, .14, .5], [-.96, .2, .28], [-.9, .3, .14]]]); }
  // pravá skupina: chlapec zády, sedí na rybě
  mid(K, FO, z); K.box(1.2, 2.2, 3.65, 4.5, -.6, .62, c, k); K.box(1.32, 1.72, 4.5, 4.53, .05, .5, hex(0x4a4640), M.SHEET); K.box(1.3, 2.1, 3.75, 4.4, .62, .74, c, k);
  { const f = figure(K, 1.7, 4.08, .74, 0, 1, c, sm); let p = [-.42, .05, .5]; for (const [q, r] of [[[-.36, .02, .22], .16], [[-.1, 0, .16], .21], [[.2, 0, .2], .2], [[.36, .05, .38], .17], [[.34, .12, .56], .13]]) { f.l(p, q, r * .9, r); p = q; } f.l([.34, .12, .56], [.3, .26, .48], .1, .06); f.l([-.42, .05, .5], [-.36, .16, .66], .1, .05); f.l([-.42, .05, .5], [-.46, -.1, .64], .08, .03); child(f, [.02, -.02, .42], [.05, -.02, .72], [-.04, -.06, .97], [[[-.06, -.06, .4], [-.26, -.2, .34], [-.3, -.18, .06]], [[.1, -.06, .4], [.16, -.3, .32], [.1, -.28, .05]]], [[[-.09, 0, .76], [-.14, .06, .56], [-.04, .12, .4]], [[.18, 0, .76], [.28, .08, .6], [.32, .14, .5]]]); }
  // levá skupina u plotu: ležící postava
  K.box(-5.45, -4.5, -2.05, -1.35, -.6, .5, c, k); { const f = figure(K, -4.98, -1.7, .5, 0, 1, c, sm); f.l([-.38, 0, .12], [.3, 0, .1], .15, .13); f.l([-.38, .05, .18], [-.5, .1, .4], .1, .04); child(f, [.02, .02, .26], [-.04, .02, .5], [-.03, .04, .74], [[[.05, .08, .24], [.26, .14, .36], [.42, .12, .12]], [[.05, .0, .22], [.3, .04, .2], [.46, .04, .08]]], [[[.08, .08, .54], [.2, .14, .4], [.28, .12, .34]], [[-.16, .04, .54], [-.28, .06, .36], [-.34, .06, .2]]]); }
}

// ---------- bývalá valcha: dva zelené domy štítem k cestě, mezi nimi zeď s vraty, vzadu příčné křídlo (výšky modelu)
const VA = {A: [-370.9, -316.1], u: [.9606, .278], box: [-.5, 35, -27, 6], at: [0, 12, 30], solid: [[0, 22.5, -9.2, 0], [22.5, 34.2, -14.8, 5.1], [0, 32.3, -26.1, -18.1], [-.1, .4, -18.1, -15.4], [-.1, .4, -11.8, -10.4]]};
const TEAL = hex(0x9ba9a4), GRN = hex(0x5f7b72), TIL = hex(0x775348), BRW = hex(0x40291f), G0 = -2;
// střecha s hřebenem podél u nad obdélníkem [0, L] x [-B, 0]: okap e, hřeben r, zkosení štítu od výšky c; konec x1 doběhne do sousední střechy
function pitched(K, L, B, e, r, c0, c1, x1 = 0) {
  const a = B / 2, s = (r - e) / a, o = .55, ve = e - o * s; for (const g of [-1, 1]) { const D = t => -a + g * t, p = [[-o, D(a + o), ve], [L + (x1 ? 0 : o), D(a + o), ve]], t = (r - (c1 || r)) / s, q = (r - (c0 || r)) / s; if (x1) p.push([L + x1, D(0), r]); else if (c1) p.push([L + o, D(t), c1], [L - t * .8, D(0), r]); else p.push([L + o, D(0), r]); if (c0) p.push([q * .8, D(0), r], [-o, D(q), c0]); else p.push([-o, D(0), r]);
    slope(K, g > 0 ? p : p.reverse(), TIL, M.TILE); const l = Math.hypot(s, 1); K.quad(K.w(-o, D(a + o), ve - .1), K.w(L + (x1 ? 0 : o), D(a + o), ve - .1), K.w(L + (x1 ? 0 : o), D(a - .1), e), K.w(-o, D(a - .1), e), K.n(0, -g * s / l, -1 / l), BRW, M.WOOD); K.box(-o, L + (x1 ? 0 : o), D(a + o) - .07, D(a + o) + .07, ve - .1, ve + .03, BRW, M.SHEET);
    // štítové prkno
    for (const [u, w, m] of [[-o, c0, -1], ...(x1 ? [] : [[L + o, c1, 1]])]) { const h = w || r, k = (r - h) / s, A = [D(a + o), ve], Z = [D(k), h]; K.quad(K.w(u, A[0], A[1] - .2), K.w(u, A[0], A[1] + .04), K.w(u, Z[0], Z[1] + .04), K.w(u, Z[0], Z[1] - .2), K.n(m, 0, 0), BRW, M.WOOD); const v = u - m * o; K.quad(K.w(u, A[0], A[1] - .1), K.w(u, Z[0], Z[1] - .1), K.w(v, Z[0], Z[1] - .1), K.w(v, A[0], A[1] - .1), K.n(0, 0, -1), BRW, M.WOOD); } }
  for (const [w, u, m, n] of [[c0, -o, 1, 1], [x1 ? 0 : c1, L + o, -1, -1]]) if (w) { const t = (r - w) / s, i = [n > 0 ? t * .8 : L - t * .8, -a, r]; slope(K, [[u, -a - t, w], [u, -a + t, w], i], TIL, M.TILE); K.box(Math.min(u, u + .1 * m), Math.max(u, u + .1 * m), -a - t, -a + t, w - .16, w + .03, BRW, M.WOOD); }
  K.box((c0 ? (r - c0) / s * .8 : -o), (x1 ? L + x1 : c1 ? L - (r - c1) / s * .8 : L + o), -a - .11, -a + .11, r - .03, r + .1, mix(TIL, [0, 0, 0], .15), M.TILE);
}
// štít: obrys se zkoseným vrškem, zelené lemy
const gab = (K, B, e, r, c, holes) => { const a = B / 2, s = (r - e) / a, t = (r - c) / s; K.prism([[0, -3.2], [B, -3.2], [B, e - .14], [a + t, c - .14], [a - t, c - .14], [0, e - .14]], holes.map(q => q.o), -.3, 0, TEAL, 0, TEAL); for (const q of holes) if (q.w) K.glass(q.u, q.y, q.w + .06, q.h + .06, -.18, 5, q.u * .31 % 1, 2); fl(K, 0, B, G0 - 1, G0 + .6, .03, GRN); for (const u of [0, B - .35]) fl(K, u, u + .35, G0 + .6, e - .1, .03, GRN); for (const g of [-1, 1]) K.quad(K.w(a + g * a, .03, e - .12), K.w(a + g * t, .03, c - .1), K.w(a + g * t, .03, c - .5), K.w(a + g * a, .03, e - .55), K.n(0, 1, 0), GRN); fl(K, a - t, a + t, c - .5, c - .1, .03, GRN); };
const hol = (u, y, w, h) => ({u, y: G0 + y, w, h, o: [[u - w / 2, G0 + y], [u + w / 2, G0 + y], [u + w / 2, G0 + y + h], [u - w / 2, G0 + y + h]]});
function valcha(K) {
  const F = site(K, VA, 0), e1 = 2.45, r1 = 6.25, e2 = .9, r2 = 4, side = (u0, d0, u1, d1, h, qs) => { const l = F(u0, d0, u1, d1); face(K, l, h, qs(l).map(q => ({...q, y: G0 + q.y})), {c: TEAL, k: 0, rev: WH, h0: -3.2, dp: -.2}); fl(K, 0, l, G0 - 1, G0 + .6, .03, GRN); return l; }, row = (n, y = 1.2, w = 1, h = 1.3) => l => Array.from({length: n}, (_, i) => ({u: (i + .5) * l / n, y, w, h}));
  // pravý dům
  F(0, -9.24, 0, 0); gab(K, 9.24, e1, r1, 4.9, [hol(2.8, 1.7, 1.05, 1.3), hol(6.8, 1.7, 1.05, 1.3), hol(4.9, 4.1, 1, 1.9)]); for (const u of [4.0, 5.55]) fl(K, u, u + .28, G0 + .6, 4.5, .03, GRN); for (const u of [2.8, 6.8]) K.box(u - .6, u + .6, 0, .1, G0 + 1.62, G0 + 1.7, GRN);
  side(0, 0, 22.5, 0, e1, row(6)); side(22.5, -9.24, 0, -9.24, e1, l => [2, 5, 7.6, 10.2, 13, 16, 19].map((u, i) => i % 3 == 1 ? {u, y: .05, w: 1, h: 2.1, t: 2, m: 1} : {u, y: 1.3, w: .9, h: 1.1})); F(0, 0, 22.5, 0); pitched(K, 22.5, 9.24, e1, r1, 4.9, 0, 4.7);
  // příčné křídlo a spojky
  F(22.5, 5.1, 34.2, 5.1); gab(K, 11.7, e1, 7.05, 5.6, [hol(3, 1.3, 1, 1.3), hol(8.7, 1.3, 1, 1.3), hol(5.85, 4.3, 1.1, 1.3)]); side(34.2, 5.1, 34.2, -11.75, e1, row(5)); F(34.2, -11.75, 22.5, -11.75); gab(K, 11.7, e1, 7.05, 5.6, []); side(22.5, 0, 22.5, 5.1, e1, () => []); F(34.2, 5.1, 34.2, -11.75); pitched(K, 16.85, 11.7, e1, 7.05, 5.6, 5.6);
  side(22.6, -18.1, 22.6, -9, e2, l => [{u: 2, y: .05, w: 1, h: 2, t: 2, m: 1}, {u: 5.5, y: 1.3, w: .9, h: 1.1}]); side(32, -11.7, 32, -18.1, e2, row(2)); F(32, -9, 32, -21.5); pitched(K, 12.5, 9.4, e2, r2, 0, 0);
  // levý dům s kulatým okénkem
  F(0, -26.1, 0, -18.1); gab(K, 8, e2, r2, 3.1, [hol(1.95, 1, 1.1, 1.35), hol(5.75, 1, 1.1, 1.35), {o: Array.from({length: 14}, (_, i) => [3.9 + Math.cos(i / 7 * Math.PI) * .42, G0 + 4.1 + Math.sin(i / 7 * Math.PI) * .42])}]); fl(K, 3.4, 4.4, G0 + 3.6, G0 + 4.6, -.2, BRW, M.WOOD); K.glass(3.9, G0 + 3.68, .84, .84, -.18, 5, .2, 1);
  side(0, -18.1, 32.3, -18.1, e2, l => [3, 6, 9, 12, 15, 18].map((u, i) => i % 3 == 2 ? {u, y: .05, w: 1, h: 2.05, t: 2, m: 1} : {u, y: 1, w: .9, h: 1.1})); side(32.3, -26.1, 0, -26.1, e2, row(8, 1, .9, 1)); F(0, -18.1, 32.3, -18.1); pitched(K, 32.3, 8, e2, r2, 3.1, 0);
  F(32.3, -18.1, 32.3, -26.1); K.prism([[0, -3.2], [8, -3.2], [8, e2 - .14], [4, r2 - .14], [0, e2 - .14]], [], -.3, 0, TEAL); F(34.2, 5.1, 34.2, -11.75);
  // vikýř, komíny a střešní okna
  F(0, -18.1, 32.3, -18.1); K.box(4.4, 6.9, -2.9, -.5, .8, 2.75, BRW, M.WOOD); K.glass(5.65, 1.55, 1.5, .9, -.48, 5, .4, 2); slope(K, [[4.1, -.1, 2.7], [7.2, -.1, 2.7], [7.2, -3.3, 3.75], [4.1, -3.3, 3.75]], TIL, M.TILE); K.box(12, 12.5, -5.2, -4.7, 3, 4.7, GR); K.box(20, 20.5, -4.6, -4.1, 3, 4.8, GR);
  F(0, 0, 22.5, 0); K.box(3.2, 3.75, -6.4, -5.85, 4, 7.9, GR); K.box(3.1, 3.85, -6.5, -5.75, 7.9, 8, DK, M.SHEET); for (const u of [3.25, 3.65]) K.box(u, u + .05, -6.15, -6.1, 8, 8.25, DK, M.SHEET); K.prism([[3.05, 8.25], [3.9, 8.25], [3.48, 8.5]], [], -6.55, -5.7, DK, M.SHEET, null, true);
  const sky = (u, t, g, e, r, B) => { const a = B / 2, y = x => [g > 0 ? -x : -B + x, e + (r - e) / a * x + .07], A = y(t), C = y(t + 1); slope(K, [[u - .42, ...A], [u + .42, ...A], [u + .42, ...C], [u - .42, ...C]], DK, M.GOLD); }; for (const u of [6, 7.3, 9.5, 10.8, 14, 15.3]) sky(u, 1.6, -1, e1, r1, 9.24); for (const u of [4, 6.5, 14, 17]) sky(u, 1.6, 1, e1, r1, 9.24);
  // zeď s prejzy, vrata a branka
  const L = F(.2, -18.1, .2, -9.24), cap = (a, b, h) => { K.box(a, b, -.15, .15, -3, h, TEAL); for (const g of [-1, 1]) slope(K, [[a - .05, g * .28, h], [b + .05, g * .28, h], [b + .05, 0, h + .2], [a - .05, 0, h + .2]], hex(0x9a5a44), M.TILE); }, slat = (a, b) => { for (let u = a + .06; u < b; u += .16) K.box(u, u + .09, -.02, .02, G0 + .1, G0 + 1.72 + .05 * Math.sin(u * 2), BRW, M.WOOD, false); for (const h of [.35, 1.35]) K.box(a, b, -.06, -.02, G0 + h, G0 + h + .1, BRW, M.WOOD); };
  cap(0, 2.75, G0 + 1.75); cap(6.3, 7.65, G0 + 1.65); cap(L - .35, L, G0 + 1.65); slat(2.75, 6.3); slat(7.65, L - .35); for (let i = 0; i < 7; i++) { fl(K, .3 + i * .32, .34 + i * .32, G0 + .5, G0 + 1.65, .17, WH); fl(K, .3, 2.26, G0 + .5 + i * .18, G0 + .53 + i * .18, .175, WH); } K.box(6, 6.25, .02, .05, G0 + 1.35, G0 + 1.65, hex(0xa8442e));
}

// ---------- severní stěna haly u zahrady Lamezanovy vily: znak Koh-i-noor a žebřík
const LG = {A: [-30.9, -592.3], u: [-.9886, -.1503], box: [6, 6.01, 3, 3.01], at: [1, 6, 11], solid: []};
const LT = {K: [[-.24, 0, -.24, 1], [-.2, .42, .26, 1], [-.08, .55, .28, 0]], H: [[-.27, 0, -.27, 1], [.27, 0, .27, 1], [-.27, .5, .27, .5]], I: [[0, 0, 0, 1]], N: [[-.3, 0, -.3, 1], [.3, 0, .3, 1], [-.3, 1, .3, 0]], R: [[-.22, 0, -.22, 1], [-.22, .92, .14, .92], [-.22, .48, .14, .48], [.2, .9, .2, .5], [0, .45, .26, 0]], O: [[-.28, .2, -.28, .8], [.28, .2, .28, .8], [-.28, .8, -.1, 1], [.28, .8, .1, 1], [-.1, 1, .1, 1], [-.28, .2, -.1, 0], [.28, .2, .1, 0], [-.1, 0, .1, 0]], '-': [[-.13, .45, .13, .45]]};
function logo(K, z) {
  const F = site(K, LG, z), L = 12.64, H = 8.55, c = hex(0x9d9b92), red = hex(0xa3263a), ink = hex(0x1d2433), w = hex(0xcfccc2), U = 7.2, h0 = 5.25, sh = (u, h) => h + (u - U) * .19; F(0, 0, 1, 0); K.box(-.05, L + .05, .02, .3, -1, H, c); K.box(-.1, L + .1, -.1, .36, H, H + .12, GR, M.SHEET);
  const q = (p, d, col) => { K.quad(...p.map(a => K.w(a[0], d, a[1])), K.n(0, 1, 0), col); };
  // štít: nahoře lev na bílém poli, dole hvězda; vlevo nahoře a vpravo dole pruhy stuhy
  for (let i = 0; i < 7; i++) { fl(K, U - 2.65, U - .9, h0 + 1.42 + i * .13, h0 + 1.49 + i * .13, .32, red); fl(K, U + .9, U + 2.65, h0 + .05 + i * .13, h0 + .12 + i * .13, .32, red); }
  fl(K, U - .95, U + .95, h0 - .05, h0 + 2.45, .33, w); fl(K, U - .88, U + .88, h0 + .02, h0 + 2.38, .34, ink); fl(K, U - .76, U + .76, h0 + 1.3, h0 + 2.27, .35, w); K.prism([[-.62, 1.4], [-.48, 1.38], [-.38, 1.62], [-.1, 1.66], [-.06, 1.4], [.08, 1.4], [.1, 1.62], [.26, 1.66], [.42, 1.42], [.54, 1.46], [.4, 1.76], [.62, 1.84], [.62, 1.98], [.5, 2.14], [.3, 2.16], [.18, 2.02], [-.3, 1.98], [-.46, 2.06], [-.62, 2.2], [-.7, 2.14], [-.56, 1.92], [-.54, 1.7]].map(([x, y]) => [U + x, h0 + y]), [], .355, .36, ink);
  for (const g of [0, Math.PI]) { const p = [0, 1, 2].map(i => [U + Math.sin(g + i * 2.094) * .24, h0 + .36 + Math.cos(g + i * 2.094) * .24]); K.tri(...p.map(a => K.w(a[0], .36, a[1])), K.n(0, 1, 0), w); }
  // šikmá stuha s nápisem, konce přehnuté
  const band = (a, b, lo, hi, d, col) => q([[U + a, sh(U + a, h0 + lo)], [U + b, sh(U + b, h0 + lo)], [U + b, sh(U + b, h0 + hi)], [U + a, sh(U + a, h0 + hi)]], d, col);
  band(-3, 3, .7, 1.72, .37, w); band(-3, 3, .76, 1.66, .38, red); for (const g of [-1, 1]) { const n = 8, p = Array.from({length: n + 1}, (_, i) => { const a = -Math.PI / 2 + i / n * Math.PI; return [U + g * (2.95 + Math.cos(a) * .32), sh(U + g * 3, h0 + 1.2 + g * -.0) + Math.sin(a) * .48 - g * .0]; }); for (let i = 1; i < n; i++) K.tri(K.w(p[0][0], .385, p[0][1]), K.w(p[i][0], .385, p[i][1]), K.w(p[i + 1][0], .385, p[i + 1][1]), K.n(0, 1, 0), red); fl(K, g < 0 ? U - 3.1 : U + 2.3, g < 0 ? U - 2.3 : U + 3.1, g < 0 ? h0 + 1.42 : h0 + .05, g < 0 ? h0 + 2.28 : h0 + .92, .322, red); }
  for (const [ch, x] of [['K', -2.5], ['O', -1.88], ['H', -1.22], ['-', -.76], ['I', -.45], ['-', -.14], ['N', .32], ['O', .98], ['O', 1.66], ['R', 2.34]]) for (const [a, b, e, f] of LT[ch]) { const s = .56, W = .8, X = [U + x + a * W, 0], Y = [U + x + e * W, 0]; X[1] = sh(X[0], h0 + .93 + b * s); Y[1] = sh(Y[0], h0 + .93 + f * s); const l = Math.hypot(Y[0] - X[0], Y[1] - X[1]) || 1, n = [-(Y[1] - X[1]) / l * .06, (Y[0] - X[0]) / l * .06]; q([[X[0] + n[0], X[1] + n[1]], [Y[0] + n[0], Y[1] + n[1]], [Y[0] - n[0], Y[1] - n[1]], [X[0] - n[0], X[1] - n[1]]], .395, w); }
  // žebřík na střechu
  for (const u of [11.2, 11.65]) K.box(u, u + .05, .42, .47, .6, H + 1.1, GR, M.SHEET, false); for (let h = .8; h < H + .9; h += .32) K.box(11.2, 11.7, .43, .46, h, h + .035, GR, M.SHEET, false);
}
// lavička, koš z rezavého plechu a nízká lampa v zahradě vily
const LV = spot(-29.3, -529.6, -.995, -.1, [[-1.2, 1.2, -.4, .4]]);
function bench(K, z) {
  mid(K, LV, z); const w = hex(0x6b2f22), m = GR; for (let i = 0; i < 6; i++) K.box(-1.15, 1.15, .24 + i * .035, .27 + i * .035, .46 + i * .085, .525 + i * .085, w, M.WOOD); for (let i = 0; i < 5; i++) K.box(-1.15, 1.15, -.28 + i * .1, -.2 + i * .1, .42, .455, w, M.WOOD); for (const u of [-.95, .95]) { K.limb([u, .22, -.1], [u, .46, 1], .03, .025, m, M.SHEET, 6); K.limb([u, -.28, -.1], [u, -.26, .42], .03, .025, m, M.SHEET, 6); K.box(u - .03, u + .03, -.28, .25, .38, .42, m, M.SHEET); }
  const r = hex(0x54331f); K.lathe(-1.9, .1, -.2, [[.28, 0], [.28, 1.05], [.3, 1.08], [.27, 1.1], [.25, 1.05], [.25, .7], [0, .7]], 14, r, M.SHEET); K.lathe(-.55, -1.3, -.2, [[.08, 0], [.08, .65], [0, .65]], 8, DK, M.SHEET); K.lathe(-.55, -1.3, .45, [[.05, 0], [.05, .25], [0, .25]], 6, hex(0xd8cfb4), M.LAMP); K.lathe(-.55, -1.3, .7, [[.11, 0], [.11, .04], [0, .06]], 8, DK, M.SHEET);
}

// ---------- sousoší Soutok Vltavy s Malší: dvě bronzové ženské postavy na dlážděném kruhu
const SO = spot(-507.5, 319.2, -1, 0, [[-.6, .6, -.5, .5]]);
function confluence(K, z) {
  mid(K, SO, z); const c = hex(0x5a564b), k = M.SHEET, H = 1.36; K.lathe(0, 0, 0, [[1.75, -.3], [1.75, .03], [1.5, .05], [1.48, .035], [0, .035]], 28, hex(0x77746e), M.STONE); K.box(-1.7, 1.7, 1.62, 1.86, -.3, .06, hex(0x8c8d8e), M.STONE);
  K.lathe(0, 0, .03, [[.56, 0], [.56, .14], [0, .14]], 8, c, k, .39, true);
  const body = (u, d, a, hip, legs, arms, head, hair) => { const f = figure(K, u, d, .17, a, H, c, k);
    for (const [x, y, kx, ky] of legs) { f.l([x, y, .03], [x * 1.15, y + .17, .025], .04, .026); const g = Math.sign(x), t = [hip + g * .078, 0, .83]; f.l([x, y, .07], [x + (kx - x) * .5, y + (ky - y) * .5 - .02, .29], .038, .06, 9); f.l([x + (kx - x) * .5, y + (ky - y) * .5 - .02, .29], [kx, ky, .48], .06, .055, 9); f.l([kx, ky, .48], [kx + (t[0] - kx) * .55, ky * .45 + .01, .68], .057, .083, 10); f.l([kx + (t[0] - kx) * .55, ky * .45 + .01, .68], t, .083, .104, 10); f.l([hip + g * .066, -.045, .86], [hip + g * .05, -.01, .96], .098, .085, 9); }
    f.l([hip, 0, .9], [hip * .5, .005, 1.06], .135, .1, 12); f.l([hip * .5, .005, 1.06], [0, .01, 1.2], .1, .118, 12); f.l([0, .01, 1.2], [0, 0, 1.31], .12, .105, 12); for (const e of [-1, 1]) { f.l([e * .05, 0, 1.28], [e * .13, 0, 1.33], .095, .066, 9); f.b([e * .062, .088, 1.235], .057); }
    for (const [e, n, h] of arms) { f.b(e, .054, 1.1, 9); f.l(e, n, .047, .038); f.l(n, h, .039, .025); f.l(h, [h[0] + (h[0] - n[0]) * .25, h[1] + (h[1] - n[1]) * .25, h[2] - .05], .026, .012, 6); }
    const [x, y] = head; f.l([0, -.005, 1.34], [x * .6, y * .6, 1.5], .062, .047); f.b([x, y, 1.59], .088, 1.3); f.b([x * .85, y - .025, 1.625], .102, 1.1); f.l([x * .8, y - .06, 1.6], hair, .095, .06); f.l([x * .9, y - .04, 1.62], [(hair[0] + x) / 2 + .03, hair[1] + .01, 1.46], .085, .06); };
  // levá stojí čelem a ohlíží se k druhé, pravá je zády s rukama za sebou
  body(-.3, .04, .35, .03, [[-.1, -.06, -.11, -.02], [.1, .1, .09, .13]], [[[-.158, 0, 1.325], [-.24, .02, 1.1], [-.02, .2, .98]], [[.158, 0, 1.325], [.26, .06, 1.12], [.4, .2, .93]]], [.06, .05], [-.13, -.08, 1.36]);
  body(.3, -.06, Math.PI + .25, -.03, [[-.09, .03, -.1, .06], [.1, -.06, .11, -.02]], [[[-.158, 0, 1.325], [-.25, -.06, 1.12], [-.08, -.14, .95]], [[.158, 0, 1.325], [.25, -.06, 1.12], [.08, -.15, .97]]], [.03, .05], [0, -.1, 1.27]);
}
export default [[KI, screen], [VK, entrance], [AL, altan], [FO, fountain], [VA, valcha], [LG, logo], [LV, bench], [SO, confluence]];
