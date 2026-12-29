// Nemocnice České Budějovice: pavilony C a D, spojovací krčky, vstupní stříšky a stará budova s cihlovou střechou.
// Hmoty a výšky jsou podle DMP a leteckého snímku, členění průčelí, okna a sanitky jsou odhad
import {M, hex, text, face, bands, slope, hip} from '../kit.js';

const wh = hex(0xcfcfca), gy = hex(0xa9aba9), dk = hex(0x3a3e41), rf = hex(0x858682), st = hex(0x9b9fa1), bl = hex(0x2f5f93), rd = hex(0x8f6a62), cr = hex(0xe3dcc8), ti = hex(0x85503e), cu = hex(0x5d6a66);
// náhodné číslo skla vybrané tak, aby okna nemocnice měla většinou čiré sklo bez záclon (stejný výpočet jako ve shaderu skel)
const fr = x => x - Math.floor(x), h1 = (x, y) => { x = fr(x * 123.34); y = fr(y * 456.21); const q = x * (x + 45.32) + y * (y + 45.32); return fr((x + q) * (y + q)); };
const NC = Array.from({length: 254}, (_, i) => i + 1).filter(i => { const r = h1(i, 7.7); return r > .46 && r < .74 && h1(i, 3) < .4; }).map(i => (i + .5) / 255);
const clear = i => NC[Math.abs(i | 0) % NC.length];
const wall = (K, L, H, ws, o) => { let i = 0; face({prism: (...a) => K.prism(...a), glass: (u, y, w, h, d, t, s, m) => K.glass(u, y, w, h, d, t, ++i % 5 && t == 0 ? clear(i * 7 + L) : s, m)}, L, H, ws, o); };
// místo pro výšku země: rám začíná 5 m severně od bodu, ve kterém se měří
const spot = (x, y, o) => ({A: [x, y + 5], u: [1, 0], at: [0], solid: [], ...o});
// rám v souřadnicích města: u = x, d = -y
const map = (K, z) => K.frame(0, 0, 1, 0, z);

// hranoly [x0, x1, y0, y1, výška v DMP]; stěna se kreslí jen tam, kde nestojí stejně vysoký soused
function masses(K, z, g, L, {fh = 3.7, bay = 5.2, gap = 1, sp = rd} = {}) {
  L.forEach(([x0, x1, y0, y1, top, tech = 0], i) => {
    const H = top - g, S = [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]];
    map(K, z); K.quad(K.w(x0, -y1, H), K.w(x0, -y0, H), K.w(x1, -y0, H), K.w(x1, -y1, H), K.n(0, 0, 1), rf);
    for (const [ax, ay, bx, by] of S) {
      const l = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / l, uy = (by - ay) / l, on = u => { const x = ax + ux * u + uy * .4, y = ay + uy * u - ux * .4; let m = -9; L.forEach((q, j) => { if (j != i && x > q[0] && x < q[1] && y > q[2] && y < q[3]) m = Math.max(m, q[4] - g); }); return m; };
      const cut = [0, l]; for (const q of L) for (const c of ux ? [q[0], q[1]] : [q[2], q[3]]) { const u = (c - (ux ? ax : ay)) * (ux + uy); if (u > .3 && u < l - .3) cut.push(u); } cut.sort((a, b) => a - b);
      const part = []; for (let k = 1; k < cut.length; k++) { if (cut[k] - cut[k - 1] < .05) continue; const m = on((cut[k] + cut[k - 1]) / 2), p = part[part.length - 1]; if (p && p[2] == m) p[1] = cut[k]; else part.push([cut[k - 1], cut[k], m]); }
      for (const [a, b, m] of part) {
        if (m > H - .3) continue; const w = b - a, h0 = m < 0 ? -2.5 : m - .2, n = w < 4 ? 0 : Math.max(1, Math.round((w - 1) / bay)), p = (w - 1) / n, ws = [];
        K.frame(ax + ux * a, ay + uy * a, bx, by, z);
        for (let r = 0; r * fh + 2.9 < H; r++) if (r * fh + .7 > h0) for (let k = 0; k < n; k++) ws.push({u: .5 + (k + .5) * p, y: r * fh + .95, w: p - gap, h: H < 7 ? 3.4 : 1.75, t: 0, m: 1});
        // okna leží v líci zdi bez ostění, u stovek oken to šetří paměť
        const q4 = (u0, u1, y0, y1, d, c, k) => K.quad(K.w(u0, d, y0), K.w(u1, d, y0), K.w(u1, d, y1), K.w(u0, d, y1), K.n(0, 1, 0), c, k); q4(0, w, h0, H, 0, wh, M.PLA);
        ws.forEach((q, i) => K.glass(q.u, q.y, q.w, q.h, .03, 0, i % 6 ? clear(i * 7 + w + H) : (i * .377 + w * .13) % 1, 1));
        // barevné meziokenní pilíře v pásu oken
        if (n > 1) for (let r = 0; r * fh + 2.9 < H; r++) if (r * fh + .7 > h0) K.box(.5 + gap / 2, w - .5 - gap / 2, 0, .06, r * fh + .82, r * fh + .92, st, M.SHEET, false);
        for (const q of ws) if (q.u + p / 2 < w - .6) q4(q.u + p / 2 - gap / 2, q.u + p / 2 + gap / 2, q.y, q.y + q.h, .025, sp, M.SHEET);
        K.box(0, w, -.4, .08, H, H + .5, st, M.SHEET);
      }
    }
    map(K, z); for (let k = 0; k < tech; k++) { const x = x0 + (x1 - x0) * (.25 + .5 * k / Math.max(1, tech - 1)), y = (y0 + y1) / 2 + (k % 2 ? 2 : -1); K.box(x - 1.3, x + 1.3, -y - 1, -y + 1, H + .3, H + 1.9, gy, M.SHEET); K.lathe(x, -y, H + 1.9, [[.6, 0], [.6, .2], [0, .2]], 10, dk, M.SHEET); }
  });
}
// spojovací krček mezi dvěma body: podlaha b, střecha t, šířka w
function link(K, z, g, ax, ay, bx, by, w, b, t, legs = []) {
  const l = Math.hypot(bx - ax, by - ay), nx = (by - ay) / l * w / 2, ny = -(bx - ax) / l * w / 2; b -= g; t -= g;
  K.frame(ax + nx, ay + ny, bx + nx, by + ny, z); K.box(0, l, -w, 0, b, t, wh, M.PLA); K.box(-.05, l + .05, -w - .1, .1, t, t + .18, st, M.SHEET); for (const u of legs) K.box(u - .3, u + .3, -w / 2 - .5, -w / 2 + .5, -2, b, gy);
  for (const s of [0, 1]) { if (s) K.frame(bx - nx, by - ny, ax - nx, ay - ny, z); const n = Math.max(1, Math.round(l / 3.2)), p = l / n; for (let i = 0; i < n; i++) K.glass((i + .5) * p, b + 1, p - .25, Math.min(1.7, t - b - 1.4), .03, 0, clear(i * 3 + l), 1); }
}
const pole = (K, x, y, r, h) => K.lathe(x, -y, -1, [[r, 0], [r, h + 1]], 12, st, M.SHEET);
const G = 3.31, R = [-520, -1592];

// ---------- pavilon C: severní část s operačními sály a jižní devítipodlažní blok
const NORTH = [[-509.5, -451, -1538, -1513, 25.8, 4], [-439, -432.5, -1520, -1504.5, 25.4], [-503.5, -480, -1549.5, -1538, 15.5], [-480, -451, -1549.5, -1538, 21.8], [-451, -437.5, -1549.5, -1513, 29, 1], [-453, -400, -1562, -1549.5, 29.1, 3], [-409.5, -398, -1549.5, -1534.3, 28],
  [-516, -464, -1586.5, -1562, 33.5, 5], [-509, -464, -1562, -1549.5, 33.3, 1], [-464, -453, -1576, -1549.5, 33.2], [-453, -443.5, -1578, -1562, 29.9], [-464, -453, -1586, -1576, 18.5], [-522, -509, -1556, -1550.5, 24.6]];
const north = (K, z) => { masses(K, z, G, NORTH); map(K, z); K.box(-536, -523, 1520, 1536, 20 - G, 25 - G, wh, M.PLA); K.box(-536.1, -522.9, 1519.9, 1536.1, 25 - G, 25.2 - G, st, M.SHEET); link(K, z, G, -401, -1550.6, -386.5, -1550.6, 3, 17.4, 20.7); };

// ---------- pavilony u hlavního vjezdu a krčky mezi domy
const WEST = [[-622, -590, -1637, -1604, 19.2, 3], [-589, -567, -1632, -1604, 25.3, 2], [-567, -554.5, -1624, -1602, 25.3], [-598, -566, -1642, -1632, 30, 3], [-616.5, -566, -1677, -1642, 34.3, 2], [-566, -523.5, -1658, -1640, 34.2, 1], [-539, -523.5, -1640, -1624, 34.2], [-566, -523.5, -1675.5, -1658, 9.2, 3], [-554.5, -513, -1624, -1602, 15.6, 3], [-523.5, -515, -1632, -1624, 15.6], [-523.5, -515.5, -1650, -1632, 9]];
function west(K, z) {
  masses(K, z, G, WEST, {sp: gy}); map(K, z); K.box(-586, -566.3, 1642.3, 1666, 34.3 - G, 38.5 - G, gy, M.PLA); K.box(-565.7, -548, 1641, 1653, 34.2 - G, 37.3 - G, gy, M.PLA); K.box(-614, -603, 1650, 1660, 34.3 - G, 38 - G, gy, M.PLA);
  link(K, z, G, -530, -1586.5, -530, -1602.2, 3.2, 12.4, 16.2); link(K, z, G, -530, -1561, -530, -1586.5, 3.2, 13, 16.9); link(K, z, G, -514, -1612, -492.5, -1598.5, 3.2, 12.3, 15.8, [12]); link(K, z, G, -515.2, -1629.4, -494.5, -1629.4, 6, 12.2, 16.2); link(K, z, G, -556, -1556.5, -556, -1567.5, 2.6, 10.4, 14);
  // velká stříška před hlavním vchodem, sloupy stojí mimo obě jízdní dráhy
  map(K, z); K.box(-583.5, -560.5, 1678, 1695.2, 5.2, 6.4, wh, M.PLA); K.box(-583.6, -560.4, 1677.9, 1695.3, 6.4, 6.55, st, M.SHEET); for (const x of [-580.5, -572, -563.5]) for (const y of [-1679.6, -1687.6]) pole(K, x, y, .3, 5.2);
  for (const x of [-577, -567]) for (const y of [-1681.5, -1690]) K.box(x - 1.2, x + 1.2, -y - .15, -y + .15, 5.13, 5.2, [1, .97, .9], M.LAMP);
  K.frame(-583.5, -1695.2, -560.5, -1695.2, z); text(K, 11.5, 5.36, .85, 'NEMOCNICE', .02, bl, M.SHEET);
}

// ---------- jižní pavilony: zasklený krček mezi třemi domy
const SG = 2.96, south = (K, z) => { const p = [[-635.5, -1782.5], [-652.6, -1796.5], [-652, -1809], [-648.6, -1824.5]]; for (let i = 0; i < 3; i++) link(K, z, SG, ...p[i], ...p[i + 1], 3, 6.3, 9.5, [i == 1 ? 3 : i ? 12 : 6]); link(K, z, SG, -609.3, -1812, -609.3, -1825, 3.4, 8.6, 12); };

// ---------- trojúhelníková stříška hlavního vstupu od parkoviště a prosklená dvorana pod ní
function gate(K, z) {
  const T = [[-411.6, -1619.6], [-404.3, -1656.8], [-377.6, -1629.8]], h0 = 7.4, h1 = 8.6; map(K, z); for (const [h, n, c] of [[h1, 1, rf], [h0, -1, wh]]) K.tri(...T.map(([x, y]) => K.w(x, -y, h)), K.n(0, 0, n), c, 0);
  for (const [x, y] of [[-408.6, -1624], [-403.6, -1651], [-384.6, -1630.6], [-396, -1625.6]]) pole(K, x, y, .28, h0);
  T.forEach((a, i) => { const b = T[(i + 1) % 3], l = K.frame(...a, ...b, z); K.box(0, l, -.2, .05, h0, h1, wh, M.PLA); K.box(0, l, -.25, .1, h1, h1 + .1, st, M.SHEET); if (i == 1) text(K, l / 2, h0 + .2, .8, 'NEMOCNICE', .06, bl, M.SHEET); });
  // dvorana s průchodem od parkoviště k pavilonům
  map(K, z); K.box(-402.6, -391.4, 1627.6, 1647, 3.7, 4.1, st, M.SHEET);
  for (const [ax, ay, bx, by] of [[-402, -1628, -402, -1636.6], [-402, -1640.4, -402, -1647], [-392, -1647, -392, -1640.4], [-392, -1636.6, -392, -1628]]) { const l = K.frame(ax, ay, bx, by, z), n = Math.round(l / 2.2), p = l / n; for (const s of [0, 1]) { if (s) K.frame(bx, by, ax, ay, z); for (let i = 0; i < n; i++) K.glass((i + .5) * p, .05, p, 3.65, .02, 0, .3 + i * .1, 0); } for (let i = 0; i <= n; i++) K.box(i * p - .06, i * p + .06, -.06, .08, -.5, 3.7, dk, M.SHEET); }
}

// ---------- krytý příjezd sanitek
function amb(K, z, x, y) {
  const ye = hex(0xe0b21c), gn = hex(0x2c7a4a); K.frame(x - 3.05, y - 1.02, x + 3.05, y - 1.02, z);
  const W = 2.04, c = (u, r) => Array.from({length: 14}, (_, i) => [u + Math.cos(i / 7 * Math.PI) * r, .36 + Math.sin(i / 7 * Math.PI) * r]);
  K.prism([[0, .32], [6.1, .32], [6.1, 1.0], [5.95, 1.22], [5.1, 1.38], [4.45, 2.3], [4.2, 2.6], [.08, 2.6], [0, 2.45]], [], -W, 0, ye, M.SHEET, null, true);
  K.quad(K.w(5.12, -.14, 1.4), K.w(5.12, -W + .14, 1.4), K.w(4.5, -W + .2, 2.26), K.w(4.5, -.2, 2.26), K.n(.8, 0, .55), dk, M.SHEET);
  for (const [a, b] of [[0, .015], [-W - .015, -W]]) { K.box(.02, 6.05, a, b, .78, 1.05, gn, M.SHEET); for (let i = 0; i < 9; i++) K.box(.1 + i * .62, .41 + i * .62, a, b, 1.05, 1.24, i % 2 ? gn : wh, M.SHEET); K.prism([[4.0, 1.42], [4.95, 1.42], [4.4, 2.2], [4.0, 2.2]], [], a, b, dk, M.SHEET, null, true); K.box(1.9, 3.1, a, b, 1.55, 2.2, dk, M.SHEET); }
  for (const u of [1.15, 4.95]) for (const [a, b] of [[-W - .02, -W + .24], [-.24, .02]]) { K.prism(c(u, .36), [], a, b, hex(0x17181a), 0, null, true); K.prism(c(u, .2), [], a - .01, b + .01, gy, M.SHEET, null, true); }
  K.box(3.5, 4.1, -W + .25, -.25, 2.6, 2.76, hex(0x2b57b0), M.SHEET); K.box(.2, .5, -W + .35, -.35, 2.6, 2.74, hex(0x2b57b0), M.SHEET); K.box(6.08, 6.13, -W + .1, -W + .45, .85, 1.05, wh, M.SHEET); K.box(6.08, 6.13, -.45, -.1, .85, 1.05, wh, M.SHEET); K.box(-.02, .02, -W + .06, -W + .2, .9, 1.5, rd, M.SHEET); K.box(-.02, .02, -.2, -.06, .9, 1.5, rd, M.SHEET);
}
function bay(K, z) {
  map(K, z); K.box(-482, -461, 1499.6, 1513.2, 5, 9, wh, M.PLA); K.box(-482.1, -460.9, 1499.5, 1513.2, 9, 9.3, st, M.SHEET); K.box(-482.05, -460.95, 1499.52, 1500, 5, 5.35, bl, M.SHEET); for (const x of [-481, -471.5, -462]) pole(K, x, -1504.6, .28, 5);
  for (const x of [-477, -466]) K.box(x - 1.5, x + 1.5, 1506, 1506.3, 4.93, 5, [1, .97, .9], M.LAMP); amb(K, z, -447, -1504.5); amb(K, z, -455, -1504.5);
}

// ---------- stará budova nemocnice: omítané průčelí do parku, valbové střechy z pálených tašek, střední rizalit s lucernou
const OG = 5.94;
function old(K, z) {
  const E = 17, q = (l, n, a = 1.15) => { const o = [], p = l / n; for (let i = 0; i < n; i++) for (const [y, h, r] of [[1.2, 1.9, .3], [5.3, 2.1, 0], [9.4, 2.1, 0], [13.4, 1.7, 0]]) o.push({u: (i + .5) * p, y, w: a, h, r, t: 0, m: 2}); return o; };
  const side = (ax, ay, bx, by, n, H = E, ws) => { const l = K.frame(ax, ay, bx, by, z); wall(K, l, H, ws ?? q(l, n), {c: cr, k: M.PLA, rev: wh, h0: -2, dp: -.24}); bands(K, 0, l, [[4.35, 4.6, .12], [H - .55, H - .25, .22], [H - .25, H, .4]], wh); K.box(0, l, -.1, .1, -2, .75, gy, M.STONE); if (ay == by && ax < bx && ay < -1555) for (const w of ws ?? q(l, n)) { K.box(w.u - w.w / 2 - .14, w.u + w.w / 2 + .14, 0, .14, w.y - .14, w.y, wh); if (!w.r) K.box(w.u - w.w / 2 - .14, w.u + w.w / 2 + .14, 0, .1, w.y + w.h + .04, w.y + w.h + .3, wh); } return l; };
  const x0 = -387, x1 = -299.2, c0 = -354, c1 = -333.5;
  side(x0, -1560, c0, -1560, 10); side(c1, -1560, x1, -1560, 10); side(x1, -1560, x1, -1525, 9); side(x1, -1525, -309.4, -1525, 3); side(x0, -1524, x0, -1560, 9); side(-377.5, -1524, x0, -1524, 3); side(-377.5, -1539.5, -377.5, -1524, 4);
  // dvorní přístavba s rovnou střechou
  side(-309.4, -1539.5, -377.5, -1539.5, 20, 15.2); map(K, z); K.quad(K.w(-377.5, 1539.5, 15.1), K.w(-309.4, 1539.5, 15.1), K.w(-309.4, 1549, 15.1), K.w(-377.5, 1549, 15.1), K.n(0, 0, 1), rf);
  hip(K, [x0 - .5, x1 + .5, 1547.4, 1560.45], E, 21.6, ti, M.TILE); hip(K, [x0 - .5, -377, 1523.5, 1558], E + .02, 20.6, ti, M.TILE); hip(K, [-309.9, x1 + .5, 1524.5, 1558], E + .02, 20.6, ti, M.TILE);
  // střední rizalit
  const C = 18.6; side(c0, -1561.2, c1, -1561.2, 7, C); side(c1, -1561.2, c1, -1541, 5, C); side(c1, -1541, c0, -1541, 6, C); side(c0, -1541, c0, -1561.2, 5, C);
  map(K, z); const f = (a, h, b, H) => { const r = o => [c0 - o, c1 + o, 1541 - o, 1561.2 + o], [p, s, t, v] = r(a), [i, j, k, m] = r(b), Q = (...e) => slope(K, e, ti, M.TILE); Q([p, v, h], [s, v, h], [j, m, H], [i, m, H]); Q([s, t, h], [p, t, h], [i, k, H], [j, k, H]); Q([s, v, h], [s, t, h], [j, k, H], [j, m, H]); Q([p, t, h], [p, v, h], [i, m, H], [i, k, H]); }; f(.45, C, -2.2, 22.8); f(-2.2, 22.8, -9, 26);
  { const x = (c0 + c1) / 2, d = 1551.1; K.lathe(x, d, 25, [[1.6, 0], [1.6, 3], [1.95, 3.1], [1.95, 3.3], [1.5, 4], [.7, 4.9], [.15, 5.4], [.08, 7], [0, 7]], 8, cu, M.COPPER, Math.PI / 8, true); }
  // vstupní předsíň s terasou a schody
  side(-348, -1564.5, -337.5, -1564.5, 3, 6.8, [1.9, 5.25, 8.6].map((u, i) => ({u, y: i == 1 ? .75 : 1.3, w: 1.7, h: i == 1 ? 3.6 : 3, r: .5, t: i == 1 ? 2 : 0, m: 2}))); side(-337.5, -1564.5, -337.5, -1561, 1, 6.8, []); side(-348, -1561, -348, -1564.5, 1, 6.8, []); map(K, z); K.box(-348.2, -337.3, 1561, 1564.7, 6.7, 6.95, st, M.SHEET); K.box(-348.1, -337.4, 1564.45, 1564.65, 6.95, 7.85, wh); for (let i = 0; i < 4; i++) K.box(-345.6 - i * .15, -339.9 + i * .15, 1564.4, 1565.2 + i * .35, -.8, .6 - i * .16, gy, M.STONE);
}

export default [
  [spot(...R, {box: [50, 62, -58, -45], solid: [[4, 56, -25, -.5]]}), north],
  [spot(...R, {box: [-76, -16, 42, 62], solid: [[-6, 7, 15, 45], [-3.5, 4.5, 45, 63], [-102, -70, 17, 50]], flat: [[-528, -1525, 20.2, 1], [-744, -1603, 11.6, 1], [-450.5, -1586.3, 4, 1]]}), west],
  [spot(-650, -1800, {box: [0, 0, 0, 0]}), south],
  [spot(-406, -1640, {box: [0, 24, -4, 8], gone: [[-403, -1634], [-385, -1638]]}), gate],
  [spot(-451, -1504.5, {box: [-62, -55, 51, 58], solid: [[-7.2, 7.2, 3.9, 6.1]]}), bay],
  [spot(-345, -1572, {box: [-3, 5, -21, -13]}), old]];
