// Vozidla: skutečné typy MHD Českých Budějovic a 30 nejprodávanějších osobních aut v Česku (2025).
// Osa z míří dopředu, pravý bok vozu je na straně -x. Rozměry jsou v metrech.
import {pause} from './pace.js';
import {freeTex, part} from './mem.js';
import {shrink} from './astc.js';
import * as T from 'three';
import {busTrim} from './bustrim.js';
import {mergeGeometries, mergeVertices, toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';

// ---------- MHD
// doors: středy dveří od předního čela, ax: nápravy od předního čela, joint: konec předního článku a začátek zadního
// body: tvar a kresba karoserie, led: barva displejů, no: evidenční číslo na čele, lean: sklon čela, bow: vyklenutí čela
// pods: nástavby na střeše [začátek, délka, výška, šířka, náběh vpředu, vzadu, druh: 0 kryt, 1 klimatizace s větráky]
// Rozměry a kresba podle fotografií a schémat dopravního podniku; dveře 33Tr a UW18, střechy U12, CLE a evidenční čísla mimo 27Tr, 25Tr a 29BB jsou odhad.
const YEL = [.95, .92, .16], LED = [.8, .92, 1.05], AMB = [1.15, .72, .2];
export const BUS = [
  {id: '33Tr', name: 'Škoda 33Tr', note: 'kloubový bateriový trolejbus, 18 m', L: 18, body: 'sor', trolley: true, led: LED, no: '412', lean: .1, bow: .2, doors: [1.05, 6.6, 12.8, 16.5], ax: [2.75, 8.6, 14.7], joint: [9.85, 11.25], pods: [[1.1, 8.5, .36, 2.1, .7, .1, 0], [11.9, 5.4, .32, 2.1, .1, .5, 0]]},
  {id: '27Tr', name: 'Škoda 27Tr Solaris', note: 'kloubový trolejbus, 18 m', L: 18, body: 'solaris', trolley: true, led: YEL, no: '90', lean: .05, bow: .15, doors: [1.02, 6.9, 13, 16.4], ax: [2.7, 8.6, 14.6], joint: [9.65, 11.2], pods: [[.45, 1.7, .2, 1.5, .25, .15, 1], [5.9, 3.5, .42, 1.95, .55, .1, 0], [11.9, 1.6, .26, 1.9, .1, .6, 0]]},
  {id: '25Tr', name: 'Škoda 25Tr Irisbus', note: 'kloubový trolejbus, 18 m', L: 17.8, body: 'citelis', white: true, trolley: true, led: YEL, no: '65', lean: .07, bow: .2, doors: [1.05, 6.3, 12.4, 16], ax: [2.7, 8.2, 14.6], joint: [9.1, 10.7], pods: [[.9, 1.3, .2, 1.5, .2, .1, 1], [2.7, 6.2, .32, 2, .4, .1, 0], [12.7, 3.7, .28, 2, .1, .1, 0]]},
  {id: 'U18', name: 'Solaris Urbino 18', note: 'kloubový autobus, 18 m', L: 18, body: 'solaris4', led: LED, no: '103', lean: .09, bow: .16, doors: [1.02, 6.9, 13, 16.4], ax: [2.7, 8.6, 14.6], joint: [9.65, 11.2], pods: [[3.6, 2.9, .3, 1.9, .7, .5, 1], [12.6, 2.4, .26, 1.8, .4, .4, 1]]},
  {id: 'UW18', name: 'Iveco Urbanway 18 hybrid', note: 'kloubový hybridní autobus, 18 m', L: 18, body: 'iveco', led: AMB, no: '188', lean: .08, bow: .2, doors: [1.05, 6.4, 12.5, 16.1], ax: [2.75, 8.5, 14.65], joint: [9.4, 11], pods: [[2.9, 5.6, .34, 2, .4, .3, 0], [12.2, 2, .24, 1.7, .2, .2, 1]]},
  {id: 'U12', name: 'Solaris Urbino 12 CNG', note: 'plynový autobus, 12 m', L: 12, body: 'solaris4', led: LED, no: '187', lean: .09, bow: .16, doors: [1.02, 5.9, 10.5], ax: [2.7, 8.6], pods: [[1.9, 6.4, .44, 2.05, 1.3, .9, 0]]},
  {id: 'C12', name: 'Irisbus Citelis 12', note: 'autobus, 12 m', L: 12, body: 'citelis', led: YEL, no: '96', lean: .07, bow: .2, doors: [1.05, 5.85, 10.4], ax: [2.75, 8.85], pods: [[2.1, 1.3, .13, 1.5, .1, .1, 1], [9.6, 1.4, .13, 1.5, .1, .1, 1]]},
  {id: 'CLE', name: 'Iveco Crossway LE', note: 'nízkovstupní autobus, 12 m', L: 12, body: 'crossway', led: AMB, no: '260', lean: .08, bow: .17, doors: [1.05, 6.1], ax: [2.75, 8.9], pods: [[3.6, 2.2, .2, 1.7, .3, .3, 1]]},
  {id: '29BB', name: 'Škoda 29BB Perun', note: 'elektrobus, 8,9 m', L: 8.95, body: 'solaris', led: LED, no: '310', lean: .05, bow: .15, doors: [1.02, 4.75], ax: [2.6, 6.35], pods: [[.35, 8.1, .16, 2.2, .3, .2, 0], [2.5, 3.6, .46, 1.9, .5, .4, 0]]}
];
// Obvyklé nasazení podle zpráv dopravního podniku a zastavka.net. Který vůz jede dnes, veřejná data neříkají.
const DEPLOY = {
  15: ['33Tr'], 2: ['33Tr', '27Tr', '33Tr', '25Tr'], 3: ['33Tr', '25Tr', '33Tr', '27Tr'], 5: ['33Tr', '27Tr', '33Tr'], 8: ['33Tr'], 9: ['33Tr', '27Tr', '25Tr', '33Tr'],
  1: ['U18'], 11: ['U18'], 7: ['UW18'], 21: ['29BB', '29BB', 'U18'], 22: ['29BB'], 23: ['29BB'], 12: ['CLE', 'U12'], 16: ['C12'], 19: ['C12', 'CLE'], 18: ['U12', 'C12'],
  6: ['U12', 'U18'], 10: ['U12', 'C12'], 13: ['U12', 'U18'], 14: ['U12']
};
const IX = Object.fromEntries(BUS.map((b, i) => [b.id, i]));
export function busType(line, kind, seed) {
  const o = DEPLOY[line] || (kind == 'T' ? ['33Tr', '27Tr'] : ['U12', 'C12']);
  return IX[o[Math.abs(seed) % o.length]];
}

export const POLE = 6.3;   // délka sběrače
const RED = '#bb1d27', DARK = '#15171a', WHITE = '#eceae4';
const W = 2.55, H = 3.05;
// písmeno Q se na českých značkách nepoužívá, číslo proto nepatří žádnému skutečnému vozu
const plate = b => '5CQ ' + (2100 + BUS.indexOf(b) * 137);

// znak dopravního podniku: Č a P ze dvou šipek proti sobě
function logo(g, x, y, s, c) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = c; g.lineWidth = .17; g.lineCap = 'butt'; g.beginPath();
  g.moveTo(-.3, -.5); g.lineTo(-.03, -.22); g.lineTo(-.3, -.22); g.arc(-.3, 0, .22, -Math.PI / 2, Math.PI / 2, true); g.lineTo(-.1, .22);
  g.moveTo(.06, -.22); g.lineTo(.3, -.22); g.arc(.3, 0, .22, -Math.PI / 2, Math.PI / 2); g.lineTo(0, .22); g.lineTo(.3, .5); g.stroke(); g.restore();
}
// Boky, čela a střechu kreslí plátno. Vedlejší plátno drží masku: 255 lak, 130 sklo, 0 světlo.
function busSkin(b, k) {
  const mk = () => { const c = document.createElement('canvas'); c.width = 2048 * k; c.height = 1024 * k; const g = c.getContext('2d', {willReadFrequently: true}); g.scale(k, k); return g; };
  const g = mk(), m = mk(), paint = b.white ? WHITE : RED, sor = b.body == 'sor', s3 = b.body == 'solaris', s4 = b.body == 'solaris4', cit = b.body == 'citelis', uw = b.body == 'iveco', cle = b.body == 'crossway';
  g.fillStyle = paint; g.fillRect(0, 0, 2048, 1024); m.fillStyle = '#fff'; m.fillRect(0, 0, 2048, 1024);
  const S = 2048 / b.L, V = 330 / H;
  for (const right of [true, false]) {
    const oy = right ? 0 : 330, X = f => 2048 - f * S, Y = y => oy + 330 - y * V;   // f = metry od předního čela
    const rect = (f0, f1, y0, y1, c, mask) => { g.fillStyle = c; g.fillRect(X(f1), Y(y1), (f1 - f0) * S, (y1 - y0) * V); if (mask != null) { m.fillStyle = `rgb(${mask},${mask},${mask})`; m.fillRect(X(f1), Y(y1), (f1 - f0) * S, (y1 - y0) * V); } };
    const area = (c, p) => { g.fillStyle = c; g.beginPath(); p.forEach(([f, y], i) => i ? g.lineTo(X(f), Y(y)) : g.moveTo(X(f), Y(y))); g.fill(); };
    const lo = cit ? 1.06 : 1.14, hi = cit ? 2.6 : s4 ? 2.5 : 2.58, tail = cit || uw ? b.L - 1.05 : b.L;
    const doors = right ? b.doors : [], isDoor = f => doors.some(d => Math.abs(d - f) < .78), joint = b.joint || [b.L + 9, b.L + 9];
    rect(0, tail, lo, hi, DARK);
    if (sor) { rect(0, 2, .5, hi, DARK); area(DARK, [[1.95, lo], [2.6, lo], [1.95, .75]]); area(DARK, [[0, H], [.7, H], [.35, hi], [0, hi]]); }
    if (s4) { area(DARK, [[0, 2.9], [1.9, 2.9], [3.9, hi], [0, hi]]); area(DARK, [[4.6, hi], [6.4, 2.86], [8.2, 2.86], [6.4, hi]]); if (b.joint) area(DARK, [[b.L, 2.88], [b.L - 1.7, 2.88], [b.L - 3.4, hi], [b.L, hi]]); if (!right) rect(0, .5, .9, hi, DARK); }
    if (s3) rect(0, .32, .98, 2.86, DARK);
    if (tail < b.L) {   // zaoblený zadní roh s větráním
      area(DARK, [[tail, hi], [tail + .16, hi - .12], [tail + .16, lo], [tail, lo]]); rect(tail + .2, tail + .21, .4, 2.7, 'rgba(0,0,0,.35)');
      if (!right || b.trolley) for (let y = 1.45; y < 2.35; y += .085) rect(tail + .34, b.L - .2, y, y + .035, b.white ? '#74777a' : '#4c0b10');
    }
    const pane = (f0, f1, y0, y1, r) => {   // sklo se zaoblenými rohy a těsněním kolem
      const p = c => { c.beginPath(); c.roundRect(X(f1), Y(y1), (f1 - f0) * S, (y1 - y0) * V, r * S); c.fill(); }, lg = g.createLinearGradient(0, Y(y1), 0, Y(y0)); lg.addColorStop(0, '#2c353b'); lg.addColorStop(1, '#12181d'); g.fillStyle = lg; p(g); m.fillStyle = 'rgb(130,130,130)'; p(m);
    };
    rect(0, b.L, lo - .05, lo, 'rgba(255,255,255,.14)'); rect(0, b.L, .3, .36, sor || cle ? DARK : 'rgba(0,0,0,.35)'); rect(0, b.L, .36, .46, 'rgba(0,0,0,.1)');
    // okna vyplní místo mezi dveřmi a kloubem stejně širokými tabulemi
    const wall = [[-1, right ? .1 : .38], ...doors.map(d => [d - .8, d + .8]), [joint[0] - .12, joint[1] + .12], [tail - (cit || uw ? .04 : s3 || sor ? .45 : .5), b.L + 9]].sort((p, q) => p[0] - q[0]);
    for (let w = 0, e = -1, n = 0; w < wall.length; w++) {
      const f0 = e, f1 = wall[w][0]; e = Math.max(e, wall[w][1]); if (f0 < 0 || f1 - f0 < .3) continue; const c = Math.max(1, Math.round((f1 - f0) / 1.42)), d = (f1 - f0) / c;
      for (let i = 0; i < c; i++, n++) {
        const a = f0 + i * d + .035, z = a + d - .07, drv = !right && !n; pane(a, z, drv ? lo - .1 : lo + .07, hi - .06, .05);
        if (drv) rect((a + z) / 2, (a + z) / 2 + .03, lo - .1, hi - .06, '#07090a', 255);
        else if (d > .9 && (n * 5 + (right ? 1 : 0)) % 3) { rect(a, z, hi - .52, hi - .49, '#07090a', 255); rect((a + z) / 2 - .012, (a + z) / 2 + .012, hi - .5, hi - .06, '#07090a', 255); rect((a + z) / 2 - .06, (a + z) / 2 + .06, hi - .56, hi - .51, '#050607', 255); }   // výklopná ventilačka
        else rect(a + .08, a + .22, lo + .1, lo + .2, '#2f8f4c', 200);   // nálepka nouzového východu
      }
    }
    for (const d of doors) {
      const D = doors.indexOf(d); rect(d - .76, d + .76, .33, 2.62, '#08090a', 255); rect(d - .1, d + .1, 2.6, 2.63, '#7d2b20', 255);
      for (const s of [-1, 1]) {
        const a = d + s * .345; rect(a - .325, a + .325, .38, 2.58, '#15181a', 255); pane(a - .265, a + .265, .5, 2.5, .04); rect(a - .325, a - .315, .38, 2.58, '#3a3f44', 255);
        g.strokeStyle = '#e0b81c'; g.lineWidth = .032 * S; g.beginPath(); g.moveTo(X(a - s * .24), Y(.95)); g.quadraticCurveTo(X(a - s * .22), Y(1.38), X(a + s * .22), Y(1.42)); g.stroke();   // madlo na křídle
        if (!D) { rect(a - .1, a + .1, 1.45, 1.62, s < 0 ? '#1c5fb0' : '#f0f0ee', 200); if (s > 0) rect(a - .08, a + .08, 1.5, 1.57, '#c8202a', 200); }   // nálepky u předního nástupu
      }
      rect(d - .012, d + .012, .4, 2.56, '#000', 255); rect(d - .72, d + .72, .34, .385, '#e0b81c', 255);
      for (const y of [.98, 1.2]) { g.fillStyle = y > 1 ? '#2f8f4c' : '#e3c22e'; g.beginPath(); g.arc(X(d + .87), Y(y), .045 * S, 0, 7); g.fill(); }   // tlačítka dveří
    }
    if (doors[1]) { const x = doors[1] - .95; rect(x - .1, x + .1, .84, 1.04, '#1c5fb0'); g.strokeStyle = '#fff'; g.lineWidth = .014 * S; g.beginPath(); g.arc(X(x + .01), Y(.905), .038 * S, -.4, 3.9); g.moveTo(X(x), Y(.98)); g.lineTo(X(x), Y(.92)); g.lineTo(X(x - .045), Y(.915)); g.lineTo(X(x - .06), Y(.87)); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X(x), Y(1.005), .014 * S, 0, 7); g.fill(); }   // plošina pro vozík
    // servisní dvířka: tmavá spára a světlá hrana vedle ní
    for (let f = 1.9; f < b.L; f += 1.42) { if (isDoor(f) || f > joint[0] - .1 && f < joint[1] + .1 || b.ax.some(a => Math.abs(a - f) < .7)) continue; rect(f, f + .012, .38, lo - .06, 'rgba(0,0,0,.42)'); rect(f + .012, f + .022, .38, lo - .06, 'rgba(255,255,255,.12)'); }
    rect(0, b.L, .56, .57, 'rgba(0,0,0,.24)');
    if (!right && !b.trolley) for (let y = .62; y < 1.02; y += .055) rect(b.L - 1.9, b.L - .6, y, y + .024, '#2a090b', 255);   // větrání motoru
    for (let f = 3.7; f < b.L; f += 2.9) if (!isDoor(f) && !(f > joint[0] - .2 && f < joint[1] + .2)) rect(f, f + .1, .62, .67, '#ff9a1f');
    { const f = right ? 2.05 : 2.2; rect(f, f + .62, lo + .01, lo + .11, '#e9e9e6', 200); g.fillStyle = '#222'; g.font = `600 ${.045 * V}px "Inter",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(X(f + .31), 0); if (!right) g.scale(-1, 1); g.fillText('Dopravní podnik města', 0, Y(lo + .085)); g.fillText('České Budějovice, a. s.', 0, Y(lo + .035)); g.restore(); }   // levý bok má obraz zrcadlově
    for (const a of b.ax) {
      // lem podběhu; samotný otvor vyřízne shader
      const r = s4 || sor ? .7 : .64; g.fillStyle = '#0a0b0c'; m.fillStyle = '#fff'; for (const c of [g, m]) { c.beginPath(); c.ellipse(X(a), Y(.48), r * S, r * V, 0, 0, 7); c.fill(); }
      if (r < .7) { g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(X(a), Y(.48), .74 * S, .74 * V, 0, Math.PI, 0); g.stroke(); }
    }
  }
  // čela: levý horní roh výřezu, šířka 380, výška 364
  const face = (ox, fn) => { g.save(); m.save(); for (const c of [g, m]) { c.beginPath(); c.rect(ox, 660, 380, 364); c.clip(); c.translate(ox, 1024); c.scale(380 / W, -364 / H); } fn(); g.restore(); m.restore(); };
  const both = (c, mask, fn) => { for (const [q, s] of [[g, c], [m, mask == null ? null : `rgb(${mask},${mask},${mask})`]]) { if (!s) continue; q.fillStyle = s; q.beginPath(); fn(q); q.fill(); } };
  const poly = (c, p, mask) => both(c, mask, q => p.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)));
  const rr = (c, x0, x1, y0, y1, r, mask) => both(c, mask, q => q.roundRect(x0, y0, x1 - x0, y1 - y0, r));
  const lamp = (x, y, r, c) => both(c, 0, q => q.arc(x, y, r, 0, 7));
  const pair = fn => { for (const s of [0, 1]) fn(x => s ? W - x : x, s); };
  const eye = (x, y, r) => { both('#5d646a', 200, q => q.arc(x, y, r, 0, 7)); lamp(x, y, r * .74, '#fffbe8'); };
  const badge = (px, y) => { g.save(); g.translate(px, y); g.scale(1, -1); g.fillStyle = '#f4f4f4'; g.fillRect(-.26, -.06, .52, .12); g.fillStyle = '#1c4fa0'; g.fillRect(-.26, -.06, .045, .12); g.fillStyle = '#111'; g.font = 'bold .1px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(plate(b), .02, .005); g.restore(); };
  const text = (t, x, y, h, c) => { g.save(); g.translate(x, y); g.scale(1, -1); g.fillStyle = c; g.font = `bold ${h}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0); g.restore(); };
  const access = (x, y, r) => { both('#1c62b8', 255, q => q.arc(x, y, r, 0, 7)); g.save(); g.translate(x, y); g.scale(1, -1); g.strokeStyle = '#fff'; g.lineWidth = r * .22; g.beginPath(); g.arc(0, r * .2, r * .34, -.4, 3.6); g.moveTo(0, -r * .5); g.lineTo(0, 0); g.lineTo(r * .4, 0); g.stroke(); g.restore(); };
  const pic = (x, y, s, c) => { g.save(); g.translate(x, y); g.scale(1, -1); logo(g, 0, 0, s, c); g.restore(); };
  // spodní hrana čelního skla jako oblouk: a u krajů, c uprostřed
  const mask = (c, a, mid, top, mk) => both(c, mk, q => { q.moveTo(.02, a); q.quadraticCurveTo(W / 2, mid * 2 - a, W - .02, a); q.lineTo(W - .02, top); q.lineTo(.02, top); });
  const GL = '#1d252b';
  face(0, () => {   // předek
    poly(paint, [[0, 0], [W, 0], [W, H], [0, H]], 255); let no = [W * .8, .98];
    if (sor) {
      poly(DARK, [[.07, .3], [W - .07, .3], [W - .07, H], [.07, H]]); poly(DARK, [[0, 0], [W, 0], [W, .36], [0, .36]]); poly('#26292c', [[0, 2.72], [W, 2.72], [W, H], [0, H]]);
      rr(GL, .15, W - .15, 1.2, 2.68, .2, 130);
      poly(paint, [[.36, .84], [W / 2, .53], [W - .36, .84], [W - .5, .36], [.5, .36]]); poly('#0d0f11', [[.52, .3], [.7, .46], [W - .7, .46], [W - .52, .3]]);
      poly('#c3c7cb', [[.03, 1.03], [.45, .84], [W / 2, .63], [W - .45, .84], [W - .03, 1.03], [W - .03, .96], [W - .45, .76], [W / 2, .53], [.45, .76], [.03, .96]]);
      pair(x => { poly('#0b0d0f', [[x(0), .3], [x(.4), .3], [x(.47), .52], [x(.36), .78], [x(0), .94]]); for (let i = 0; i < 8; i++) lamp(x(.07 + i * .045), .9 - i * .036, .021, '#fffdf2'); eye(x(.15), .66, .058); eye(x(.31), .57, .055); both('#6a7076', 200, q => q.arc(x(.24), .42, .05, 0, 7)); });
      for (let i = 0; i < 3; i++) access(.55 + i * .15, .96 - i * .03, .062); both('#b8bcc0', 255, q => q.arc(W / 2, .84, .05, 0, 7)); no = [W * .74, 1.09];
    } else if (s3) {
      mask(DARK, 1, 1.24, 2.97); rr(GL, .12, W - .12, 1.3, b.trolley ? 2.44 : 2.92, .1, 130); if (!b.trolley) poly('#4b5055', [[.05, 1.05], [.11, 1.1], [.11, 2.95], [.05, 2.95]]);
      poly('rgba(0,0,0,.5)', [[.5, .3], [.515, .3], [.6, 1.1], [.585, 1.1]]); poly('rgba(0,0,0,.5)', [[W - .5, .3], [W - .515, .3], [W - .6, 1.1], [W - .585, 1.1]]);
      if (b.trolley) { rr('#b9bdc0', .5, W - .5, .64, .75, .03, 220); text('SOLARIS', W / 2, .695, .075, '#4a4e52'); }
      pair(x => { if (b.trolley) poly('#aeb4b8', [[x(.05), .84], [x(.55), .76], [x(.55), .62], [x(.08), .62]], 200); for (const [u, y, r] of [[.17, .72, .07], [.33, .7, .066], [.47, .69, .055]]) eye(x(u), y, r); });
      poly('rgba(0,0,0,.4)', [[.04, .545], [W - .04, .545], [W - .04, .56], [.04, .56]]); both('#1d5c9c', 255, q => q.arc(W / 2, .98, .055, 0, 7)); if (b.trolley) text('ŠKODA', W / 2, .87, .075, '#1a1b1c');
      pic(.36, .92, .17, '#fff'); access(.56, .93, .075); poly('#7fc241', [[W - .28, .88], [W - .1, 1.03], [W - .12, 1.1], [W - .2, .98], [W - .36, .9]]);   // zelená ještěrka
    } else if (s4) {
      mask(DARK, 1.16, 1.04, 2.97); rr(GL, .12, W - .12, 1.26, 2.46, .08, 130);
      pair(x => { poly('#0c0e10', [[x(.02), .93], [x(.34), .82], [x(.66), .66], [x(.6), .5], [x(.02), .5]]); poly('#fffdf2', [[x(.05), .87], [x(.34), .775], [x(.57), .66], [x(.565), .635], [x(.33), .745], [x(.05), .84]], 0); eye(x(.16), .67, .062); eye(x(.32), .62, .055); poly(paint, [[x(.04), .5], [x(.6), .44], [x(.6), .5], [x(.04), .56]]); });
      poly('#101214', [[.7, .34], [W - .7, .34], [W - .78, .46], [.78, .46]]); text('SOLARIS', W / 2, .93, .08, '#d4d7da'); pic(.36, .99, .15, '#fff'); access(.55, .985, .062); no = [W * .8, .9];
    } else {
      mask(DARK, 1.04, cle ? 1.16 : 1.1, 2.97); rr(GL, .1, W - .1, 1.2, cit ? 2.5 : 2.46, .16, 130);
      if (cit) { pair(x => { poly(b.white ? '#8f979c' : '#7d8489', [[x(.03), 1.02], [x(.2), 1.02], [x(.36), .86], [x(.4), .6], [x(.2), .54], [x(.03), .62]], 200); eye(x(.17), .86, .075); eye(x(.26), .67, .075); lamp(x(.09), .69, .028, '#ff9a10'); }); poly('rgba(0,0,0,.35)', [[.42, .84], [W - .42, .84], [W - .42, .855], [.42, .855]]); poly('rgba(0,0,0,.35)', [[.05, .5], [W - .05, .5], [W - .05, .515], [.05, .515]]); both('#9aa0a4', 220, q => q.ellipse(W / 2, .96, .1, .05, 0, 0, 7)); }
      else {
        pair(x => { poly('#0f1214', cle ? [[x(.03), .95], [x(.34), .88], [x(.5), .68], [x(.42), .56], [x(.06), .6]] : [[x(.03), 1], [x(.3), .88], [x(.62), .74], [x(.56), .6], [x(.05), .62]]); eye(x(.16), .75, .078); eye(x(.34), .7, .068); poly('#fffdf2', [[x(.05), .92], [x(.33), .85], [x(.33), .83], [x(.05), .895]], 0); });
        poly('#14171a', [[.62, .74], [W - .62, .74], [W - .66, .62], [.66, .62]]); rr('#c4c8cb', .72, W - .72, cle ? .8 : .765, cle ? .83 : .785, .01, 220); text('IVECO', W / 2, .68, .1, '#d8dbdd'); poly('#101214', [[.6, .3], [W - .6, .3], [W - .7, .38], [.7, .38]]);
      }
      pic(.42, 1, .13, b.white ? '#d3202b' : '#fff'); access(.6, .985, .06); no = [W * .78, .97];
    }
    text(b.no, ...no, .14, b.white ? '#a8860a' : '#e3c22e'); badge(W / 2, sor ? .39 : .43);
  });
  face(384, () => {   // záď, světla podle typu: sloupce kulatých, svislé pásky, u Citelisu vodorovná řada
    poly(paint, [[0, 0], [W, 0], [W, H], [0, H]], 255); poly(DARK, [[0, 0], [W, 0], [W, .32], [0, .32]]); const seam = p => poly('rgba(0,0,0,.4)', p);
    const slats = (x0, x1, y0, y1, c) => { for (let y = y0; y < y1; y += .075) rr(c, x0, x1, y, y + .035, .01); };
    if (cit) {
      rr(GL, .24, W - .24, 2.3, 2.86, .06, 130); poly('rgba(0,0,0,.1)', [[.28, .8], [W - .28, .8], [W - .28, 2.25], [.28, 2.25]]); slats(1.45, 2.15, 1.5, 2.1, '#26292b'); slats(.4, 1.1, 1.72, 2.1, '#26292b'); rr('rgba(0,0,0,.28)', .95, 1.6, 1.0, 1.24, .1);
      pair(x => { for (const [u, c] of [[.16, '#ff8a10'], [.31, '#e80d0d'], [.46, '#e80d0d']]) { both('#2a0c0d', 0, q => q.arc(x(u), .64, .068, 0, 7)); lamp(x(u), .64, .054, c); } both('#d9dcde', 200, q => q.arc(x(.61), .64, .05, 0, 7)); });
      seam([[.05, .76], [W - .05, .76], [W - .05, .775], [.05, .775]]);
    } else {
      const top = sor || s4 || uw ? 1.5 : 1.62; poly(DARK, sor ? [[0, 1.5], [.3, 1.36], [W / 2, 1.22], [W - .3, 1.36], [W, 1.5], [W, 2.86], [0, 2.86]] : [[.04, top - .06], [W - .04, top - .06], [W - .04, s4 ? 2.86 : 2.66], [.04, s4 ? 2.86 : 2.66]]);
      if (uw) { rr(GL, .24, W - .24, 2.28, 2.82, .06, 130); slats(.35, W - .35, 1.6, 2.2, '#2a2d30'); } else rr(GL, .24, W - .24, top + .08, 2.58, .08, 130);
      if (s3 || cle) pair(x => { for (const [y, c] of [[.62, '#e80d0d'], [.79, '#ff8a10'], [.96, '#e80d0d'], [1.13, '#d9dcde']]) { both('#2a0c0d', 0, q => q.arc(x(.16), y, .078, 0, 7)); c[1] == 'd' ? both(c, 200, q => q.arc(x(.16), y, .06, 0, 7)) : lamp(x(.16), y, .062, c); } });
      else pair(x => { poly('#160a0b', [[x(.05), .7], [x(.21), .7], [x(.21), 1.42], [x(.05), 1.42]], 0); poly('#e80d0d', [[x(.07), .98], [x(.125), .98], [x(.125), 1.39], [x(.07), 1.39]], 0); poly('#e80d0d', [[x(.145), 1.16], [x(.19), 1.16], [x(.19), 1.39], [x(.145), 1.39]], 0); poly('#ff8a10', [[x(.08), .84], [x(.18), .84], [x(.18), .94], [x(.08), .94]], 0); poly('#d9dcde', [[x(.08), .74], [x(.18), .74], [x(.18), .8], [x(.08), .8]], 200); });
      if (!b.trolley && b.id != '29BB') slats(.6, W - .6, .72, 1.05, '#4a0b0f');
      seam([[.3, .56], [W - .3, .56], [W - .3, .57], [.3, .57]]); seam([[.3, .56], [.312, .56], [.312, 1.4], [.3, 1.4]]); seam([[W - .3, .56], [W - .312, .56], [W - .312, 1.4], [W - .3, 1.4]]);
    }
    pair(x => lamp(x(.24), 2.92, .035, '#e80d0d')); text(b.no, W * .72, cit ? .47 : 1.22, .13, b.white ? '#a8860a' : '#e3c22e'); pic(.62, cit ? 1.35 : 1.2, .16, b.white ? RED : '#fff'); badge(W / 2, cit ? .5 : .46);
  });
  g.fillStyle = b.white ? '#cfcdc6' : '#a81b24'; g.fillRect(768, 660, 200, 364);   // střecha
  g.fillStyle = b.white ? '#d2d0c9' : '#b41e28'; g.fillRect(968, 660, 120, 364);
  g.fillStyle = '#17191b'; g.fillRect(1088, 660, 120, 364); g.fillStyle = '#6f7377'; g.fillRect(1208, 660, 60, 364); g.fillStyle = '#b4b8bc'; g.fillRect(1268, 660, 60, 364);
  { const q = g.createLinearGradient(1360, 0, 1460, 0); q.addColorStop(0, '#9a9da0'); q.addColorStop(1, '#2b2e31'); g.fillStyle = q; g.fillRect(1328, 660, 160, 364); g.fillStyle = '#26292c'; g.fillRect(1488, 660, 120, 364); }   // měch, kapota nad čelním sklem
  const w = g.canvas.width, h = g.canvas.height, a = g.getImageData(0, 0, w, h), q = m.getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h * 4);
  { const A = new Uint32Array(a.data.buffer), Q = new Uint32Array(q.buffer), O = new Uint32Array(out.buffer); for (let y = 0; y < h; y++) for (let i = y * w, o = (h - 1 - y) * w, e = i + w; i < e; i++, o++) O[o] = A[i] & 0xffffff | Q[i] << 24; }
  const t = new T.DataTexture(out, w, h); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; if (k < 1) shrink(t);
  return freeTex(t);
}

const UVP = {roof: [868 / 2048, 1 - 842 / 1024], pod: [1028 / 2048, 1 - 842 / 1024], dark: [1148 / 2048, 1 - 842 / 1024], hub: [1238 / 2048, 1 - 842 / 1024], pole: [1298 / 2048, 1 - 842 / 1024], dome: [1548 / 2048, 1 - 842 / 1024], fold: k => [(1364 + 92 * k) / 2048, 1 - 842 / 1024]};
// em: 0 = plátno, 1 = displej s číslem linky (buv = 0..1), záporné = měch (-1 u předního článku, -2 u zadního)
function fin(g, buv, em = 0) {
  g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count;
  if (Array.isArray(buv)) { const a = new Float32Array(n * 2); for (let i = 0; i < n; i++) a.set(buv, i * 2); buv = a; }
  g.deleteAttribute('uv'); g.setAttribute('buv', new T.BufferAttribute(buv, 2)); g.setAttribute('em', new T.BufferAttribute(new Float32Array(n).fill(em), 1));
  return g;
}
function shell(b, f0, f1, front, rear) {   // plášť článku mezi vzdálenostmi f0 a f1 od předního čela
  const ring = [[-1.24, .3], [-1.275, .7], [-1.275, 1.6], [-1.25, 2.45], [-1.17, 2.8], [-.98, 2.97], [-.5, 3.04], [0, 3.05], [.5, 3.04], [.98, 2.97], [1.17, 2.8], [1.25, 2.45], [1.275, 1.6], [1.275, .7], [1.24, .3]];
  const st = []; const push = (f, k, drop = 0) => st.push([f, k, drop]);
  if (front) { push(f0 + .15, .885, .07); push(f0 + .17, .925, .045); push(f0 + .22, .962, .022); push(f0 + .31, .988, .007); push(f0 + .46, 1); if (b.body == 'sor') push(f0 + 1.1, 1); } else push(f0, 1);
  if (rear) { push(f1 - .3, 1); push(f1 - .16, .988, .008); push(f1 - .08, .96, .025); push(f1 - .05, .92, .05); } else push(f1, 1);
  const c = (f0 + f1) / 2, P = [], U = [];
  const vtx = ([x, y], [f, k, d]) => { const lean = front && y > 1.2 && f < f0 + .46 ? ((y - 1.2) * b.lean + (b.body == 'sor' ? Math.max(0, y - 2.55) * .55 : 0)) * (1 - Math.max(0, f - f0 - .15) / .31) : 0; return [x * k, y > .5 ? y - d * (y / 3) : y, c - f - lean]; };
  const dome = b.body == 'sor' && front, uvOf = (i, p, f) => { const roof = i >= 5 && i <= 9; if (roof) return UVP.roof; const right = p[0] < 0; return [1 - f / b.L, 1 - ((right ? 0 : 330) + 330 - Math.min(p[1], H - .02) / H * 330) / 1024]; };
  for (let s = 0; s + 1 < st.length; s++) for (let i = 0; i + 1 < ring.length; i++) {
    const q = [vtx(ring[i], st[s]), vtx(ring[i + 1], st[s]), vtx(ring[i + 1], st[s + 1]), vtx(ring[i], st[s + 1])];
    const roof = i >= 5 && i <= 8, u = [[i, 0, s], [i + 1, 1, s], [i + 1, 2, s + 1], [i, 3, s + 1]].map(([j, n, z]) => roof ? dome && s < 5 ? UVP.dome : UVP.roof : uvOf(j == 5 || j == 9 ? 4 : j, [ring[i][0] + ring[i + 1][0], q[n][1]], st[z][0]));
    for (const n of [0, 1, 2, 0, 2, 3]) { P.push(...q[n]); U.push(...u[n]); }
  }
  const cap = (S, ox, sgn) => {   // čelo jako vějíř přes obrys
    const r = ring.map(p => vtx(p, S)), y0 = .3;
    const tu = p => [(ox + 6 + (sgn > 0 ? .5 + p[0] / W : .5 - p[0] / W) * 368) / 2048, 1 - (1024 - Math.min(p[1], H - .03) / H * 364) / 1024];
    // vyklenuté čelo: uprostřed vystupuje dopředu
    const N = FAR ? 3 : 10, at = (p, q, t) => { const u = t * 2 - 1; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + sgn * (sgn > 0 ? b.bow : .05) * (1 - u * u) * (1 - .25 * u * u)]; };
    for (let i = 0; i < 7; i++) for (let k = 0; k < N; k++) {
      const a = at(r[i], r[14 - i], k / N), d = at(r[i], r[14 - i], (k + 1) / N), b = at(r[i + 1], r[13 - i], k / N), c = at(r[i + 1], r[13 - i], (k + 1) / N);
      for (const v of sgn > 0 ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) { P.push(...v); U.push(...tu(v)); }
    }
  };
  if (front) cap(st[0], 0, 1); if (rear) cap(st[st.length - 1], 384, -1);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('buv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('em', new T.BufferAttribute(new Float32Array(P.length / 3).fill(.25), 1));
  return toCreasedNormals(g, .75);
}
// kolo s osou v x: pneumatika, vypouklý disk s otvory, náboj a šrouby. em nese polohu osy, podle ní se kolo ve shaderu otáčí
function wheel(s, z) {
  if (FAR) return [fin(new T.CylinderGeometry(.48, .48, .28, 12, 1, true).rotateZ(Math.PI / 2).translate(s * 1.09, .48, z), UVP.dark), fin(new T.CircleGeometry(.48, 12).rotateY(s * Math.PI / 2).translate(s * 1.225, .48, z), UVP.dark), fin(new T.CircleGeometry(.29, 10).rotateY(s * Math.PI / 2).translate(s * 1.23, .48, z), UVP.hub)];
  const em = 14 + z, L = (p, uv, n = 26) => fin(new T.LatheGeometry(p.map(q => new T.Vector2(...q)).reverse(), n).rotateZ(-Math.PI / 2).scale(s, 1, 1).translate(0, .48, z), uv, em), G = [];
  G.push(L([[.29, 1.2], [.33, 1.235], [.43, 1.235], [.47, 1.2], [.48, 1.14], [.48, .95]], UVP.dark), L([[0, 1.225], [.09, 1.225], [.105, 1.2], [.12, 1.15], [.2, 1.12], [.25, 1.13], [.285, 1.2], [.3, 1.21]], UVP.hub));
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, h = a + Math.PI / 10; G.push(fin(new T.CylinderGeometry(.013, .013, .03, 6).rotateZ(Math.PI / 2).translate(s * 1.17, .48 + Math.cos(a) * .15, z + Math.sin(a) * .15), UVP.pole, em)); if (i % 2) G.push(fin(new T.CylinderGeometry(.026, .026, .012, 8).rotateZ(Math.PI / 2).translate(s * 1.132, .48 + Math.cos(h) * .215, z + Math.sin(h) * .215), UVP.dark, em)); }
  if (s < 0) for (const g of G) { const p = g.attributes; for (const k in p) { const a = p[k].array, n = p[k].itemSize; for (let i = 0; i < a.length / n; i += 3) for (let c = 0; c < n; c++) { const t = a[(i + 1) * n + c]; a[(i + 1) * n + c] = a[(i + 2) * n + c]; a[(i + 2) * n + c] = t; } } }
  return G;
}
const tube = (p, r, uv, n = 10) => fin(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))), n, r, 6), uv);
// kvádr se zkosenými hranami
let FAR = false;   // zjednodušený tvar pro vozy v dálce
const soft = (w, h, l, r) => { if (FAR) return new T.BoxGeometry(w, h, l); const q = new T.Shape(), x = w / 2 - r, y = h / 2 - r; q.absarc(x, y, r, 0, Math.PI / 2); q.absarc(-x, y, r, Math.PI / 2, Math.PI); q.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); q.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2); return new T.ExtrudeGeometry(q, {depth: l - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * .4, bevelOffset: -r * .4, bevelSegments: 2, curveSegments: 3}).translate(0, 0, -l / 2 + r); };
function busSection(b, f0, f1, front, rear, far = false) {
  FAR = far;
  const c = (f0 + f1) / 2, z = f => c - f, G = [shell(b, f0, f1, front, rear)], ax = b.ax.filter(a => a > f0 && a < f1).sort((p, q) => p - q);
  // podlaha mezi podběhy
  let a0 = f0 + .25; for (const a of [...ax, f1 + .6]) { const e = a - .66; if (e > a0) G.push(fin(new T.BoxGeometry(2.34, .3, e - a0).translate(0, .34, z((e + a0) / 2)), UVP.dark)); a0 = a + .66; }
  for (const [f, l, h, w, a, e, kind] of b.pods) if (f >= f0 - .01 && f + l <= f1 + .3) {
    // kryt na střeše: boční obrys s náběhy vytažený do šířky vozu
    const s = new T.Shape(), y = 2.9, t = 3.03 + h, r = FAR ? 0 : .07; s.moveTo(0, y); s.lineTo(l, y); s.lineTo(l, 3.04); s.lineTo(l - e, t); s.lineTo(a, t); s.lineTo(0, 3.04);
    G.push(fin(new T.ExtrudeGeometry(s, {depth: w - 2 * r, bevelEnabled: !FAR, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: 2}).translate(0, 0, r - w / 2).rotateY(Math.PI / 2).translate(0, 0, z(f)), UVP.pod));
    if (FAR) continue;
    for (const s of [-1, 1]) for (let k = a + .3; k < l - e - .6; k += 1.05) G.push(fin(new T.BoxGeometry(.012, h * .3, .75).translate(s * (w / 2), 3.0 + h * .55, z(f + k + .35)), kind ? UVP.dark : UVP.roof));
    if (kind) for (let k = a + .35; k < l - e - .2; k += .75) G.push(fin(new T.CylinderGeometry(.27, .29, .05, 16).translate(0, t + .02, z(f + k)), UVP.pod), fin(new T.CylinderGeometry(.23, .23, .06, 16).translate(0, t + .022, z(f + k)), UVP.dark));
    else for (let k = a + 1.1; k < l - e - .5; k += 1.4) G.push(fin(new T.BoxGeometry(w * .86, .006, .018).translate(0, t + .003, z(f + k)), UVP.dark));
  }
  for (const a of ax) for (const s of [-1, 1]) {
    G.push(...wheel(s, z(a)));
    // vnitřek podběhu
    const u = new T.CylinderGeometry(.66, .66, .46, 16, 1, true, -Math.PI / 2 - .2, Math.PI + .4).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2); u.scale(-1, 1, 1); u.attributes.normal.array.forEach((v, i, a) => a[i] = -v); G.push(fin(u.translate(s * 1.0, .48, z(a)), UVP.dark), fin(new T.CircleGeometry(.68, 18).rotateY(s * Math.PI / 2).translate(s * .76, .48, z(a)), UVP.dark));
  }
  const q = (w, h, m) => { const g = new T.PlaneGeometry(w, h).toNonIndexed(), u = g.attributes.uv.array.slice(); g.applyMatrix4(m); return fin(g, u, 1); };
  if (front && FAR) for (const s of [-1, 1]) G.push(fin(new T.BoxGeometry(.2, .46, .11).translate(s * 1.47, 2.27, z(f0) + .14), UVP.dark));
  else if (front) {
    const F = z(f0), nose = x => F - .15 + .15 * (1 - (x / 1.13) ** 2);
    for (const s of [-1, 1]) {   // zrcátka na ohnutých ramenech, stěrače
      G.push(tube([[s * 1.1, 2.78, F - .22], [s * 1.36, 2.82, F - .02], [s * 1.46, 2.7, F + .12], [s * 1.47, 2.5, F + .14]], .028, UVP.dark), fin(soft(.2, .46, .11, .045).translate(s * 1.47, 2.27, F + .14), UVP.dark), fin(new T.PlaneGeometry(.15, .38).rotateY(Math.PI).translate(s * 1.47, 2.27, F + .078), UVP.pole));
      const x0 = s * .62, x1 = s * .1; G.push(tube([[x0, 1.06, nose(x0) + .02], [(x0 + x1) / 2, 1.2, nose((x0 + x1) / 2) - .0], [x1, 1.3, nose(x1) + .005]], .011, UVP.dark, 6), tube([[x1 - .38 * s, 1.2, nose(x1 - .38 * s) + .0], [x1, 1.3, nose(x1) - .005], [x1 + .28 * s, 1.38, nose(x1 + .28 * s) - .018]], .009, UVP.dark, 6));
    }
  }
  if (front) {
    G.push(q(1.3, .25, new T.Matrix4().makeRotationY(-Math.PI / 2).setPosition(-1.268, 2.34, z(b.doors[1] - 1.5))));
  }
  if (b.trolley && rear) { const g = z(b.joint[1] + .55); G.push(fin(new T.BoxGeometry(1.1, .1, .8).translate(0, 3.1, g), UVP.dark), ...[-1, 1].flatMap(s => [fin(new T.CylinderGeometry(.08, .12, .28, 10).translate(s * .3, 3.26, g), UVP.dark), fin(new T.BoxGeometry(.07, .07, .8).translate(s * .3, 3.36, g + .3), UVP.dark)])); }
  if (front && b.joint) {   // měch: záhyby kolem celého obrysu, do oblouku je ohne shader
    const N = far ? 6 : 26, R = [[-1.24, .34], [-1.262, .7], [-1.262, 1.6], [-1.24, 2.45], [-1.16, 2.84], [-.95, 3.06], [.95, 3.06], [1.16, 2.84], [1.24, 2.45], [1.262, 1.6], [1.262, .7], [1.24, .34]], P = [], U = [], E = [], [j0, j1] = b.joint;
    const v = (i, k) => { const s = far ? .985 : k % 2 ? .945 : 1, [x, y] = R[i]; P.push(x * s, 1.7 + (y - 1.7) * s, z(j0 + (j1 - j0) * k / N)); U.push(...UVP.fold(far ? .3 : k % 2 ? 1 : 0)); E.push(-1 - k / N); };
    for (let k = 0; k < N; k++) for (let i = 0; i + 1 < R.length; i++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) v(i + a, k + b);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('buv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('em', new T.Float32BufferAttribute(E, 1)); g.computeVertexNormals(); G.push(g);
  }
  if (rear) G.push(q(.5, .2, new T.Matrix4().makeRotationY(Math.PI).setPosition(.62, 2.42, z(f1) - .025)));
  if (!FAR) G.push(...busTrim(b, f0, f1, front, rear, {fin, UVP, z, soft, H}));
  // úsporné uložení: společné vrcholy, normály a souřadnice laku v celých číslech
  const g = mergeVertices(mergeGeometries(G.map(g => { for (const k in g.attributes) if (!['position', 'normal', 'buv', 'em'].includes(k)) g.deleteAttribute(k); return g; })), 1e-3), v = g.attributes, nr = new Int8Array(v.normal.count * 4);
  for (let i = 0; i < v.normal.count; i++) { nr[i * 4] = v.normal.getX(i) * 127; nr[i * 4 + 1] = v.normal.getY(i) * 127; nr[i * 4 + 2] = v.normal.getZ(i) * 127; }
  g.setAttribute('normal', new T.BufferAttribute(nr, 4, true)); g.setAttribute('buv', new T.BufferAttribute(Uint16Array.from(v.buv.array, q => Math.round(Math.min(1, Math.max(0, q)) * 65535)), 2, true)); return g;
}

// odraz okolí: nad obzorem nízký pás domů, pod ním vozovka; zespodu světla ubývá
const SHINE = `{vec3 rw=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);float az=atan(rw.x,rw.z)*4.+vW.x*.04,hh=.1+.16*h1(vec2(floor(az),4.))*smoothstep(.5,.42,abs(fract(az)-.5)),e=.02+xR*.25;reflectedLight.indirectSpecular*=mix(1.05,mix(.3,.45,smoothstep(-.02,-.5,rw.y)),smoothstep(hh+e,hh-e,rw.y));reflectedLight.indirectDiffuse*=mix(.68,1.12,smoothstep(-.6,1.,inverseTransformDirection(normal,viewMatrix).y));}`;

export class BusFleet {
  constructor(patch, std, U, lines, mobile, cap = 90, dest = []) {
    this.near = mobile ? 45 : 75; this.half = mobile ? .5 : 1; this.eye = new T.Vector3(1e9);
    this.lines = Object.fromEntries(lines.map((l, i) => [l, i])); this.dest = Object.fromEntries(dest.map((l, i) => [l, i])); this.cap = cap; this.group = new T.Group(); this.n = [];
    // displeje: maska písma, barvu svítících bodů přidá shader podle typu vozu
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 3072; const c = cv.getContext('2d', {willReadFrequently: true}); c.fillStyle = '#000'; c.fillRect(0, 0, 1024, 3072);
    c.font = '700 56px "Overpass Mono",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    lines.forEach((l, i) => c.fillText(l, i % 4 * 256 + 128, (i >> 2) * 64 + 35));
    // cíle: dva sloupce po 24 řádcích pod čísly linek, dlouhé názvy na dva řádky
    const RH = 2560 / 24; dest.forEach((l, i) => {
      const x = i % 2 * 512 + 256, y = 512 + ((i >> 1) + .5) * RH + 2, put = (t, h, y) => { c.font = `600 ${h}px "Inter",sans-serif`; const w = c.measureText(t).width; if (w > 488) c.font = `600 ${h * 488 / w}px "Inter",sans-serif`; c.fillText(t, x, y); };
      c.font = '600 72px "Inter",sans-serif'; const w = l.split(' '); if (c.measureText(l).width < 600 || w.length < 2) return put(l, 72, y);
      let k = 1, m = 1e9; for (let j = 1; j < w.length; j++) { const d = Math.max(w.slice(0, j).join(' ').length, w.slice(j).join(' ').length); if (d < m) { m = d; k = j; } } put(w.slice(0, k).join(' '), 48, y - 24); put(w.slice(k).join(' '), 48, y + 26);
    });
    const px = c.getImageData(0, 0, 1024, 3072).data, on = new Uint8Array(1024 * 3072); for (let i = 0; i < on.length; i++) on[i] = px[i * 4];
    const disp = freeTex(new T.DataTexture(on, 1024, 3072, T.RedFormat)); disp.generateMipmaps = true; disp.minFilter = T.LinearMipmapLinearFilter; disp.magFilter = T.LinearFilter; disp.anisotropy = 4; disp.needsUpdate = true; cv.width = 1;
    this.types = []; this.fin = []; this.todo = BUS.map(b => () => {
      const skin = {value: null}, mat = patch(std({}), {
        k: 'bus', u2: {tSkin: skin, tDisp: {value: disp}, uB: {value: new T.Vector4(b.L, ...b.ax, ...(b.ax[2] ? [] : [-99]))}, uD: {value: new T.Vector4(...[0, 1, 2, 3].map(i => b.doors[i] ?? -99))}, uC: {value: new T.Vector4(...b.led, b.body == 'sor' ? 2.33 : 2.56)}, uS: {value: new T.Color(...(b.body == 'sor' ? [.36, .012, .03] : [.05, .09, .2]))}, uJ: {value: new T.Vector2(b.joint ? -b.joint[1] / 2 : 0, b.joint ? (b.joint[1] - b.joint[0]) / 2 : 1)}}, vd: 'attribute vec2 buv;attribute float em;attribute vec4 inst,sway;uniform vec2 uJ;flat varying float vO;varying vec2 vU;varying vec3 vP;flat varying float vE;flat varying vec4 vI;flat varying vec3 vC;',
        v: 'vU=buv;vE=em;vI=inst;if(em>3.){float a=inst.w/.48,c=cos(a),s=sin(a);vec2 q=transformed.yz-vec2(.48,em-14.);transformed.yz=vec2(.48,em-14.)+vec2(q.x*c-q.y*s,q.x*s+q.y*c);}vP=transformed;vO=sway.w;if(em<-.5){float t=-em-1.,d=sway.z,a=d*t,x=transformed.x;vec2 q=vec2(0.,uJ.x+uJ.y)*(1.-t)*(1.-t)+vec2(0.,uJ.x)*2.*t*(1.-t)+vec2(-sin(d)*uJ.y,uJ.x-cos(d)*uJ.y)*t*t;transformed.x=q.x+x*cos(a);transformed.z=q.y-x*sin(a);}if(em<3.){transformed.y+=sway.x*transformed.z+sway.y*transformed.x;transformed.x-=sway.y*(transformed.y-.5);}\n#ifdef USE_INSTANCING\nvC=transpose(mat3(instanceMatrix))*(cameraPosition-instanceMatrix[3].xyz);\n#endif\n',
        fd: `varying vec2 vU;varying vec3 vP;flat varying float vE;flat varying vec4 vI;flat varying vec3 vC;flat varying float vO;uniform sampler2D tSkin,tDisp;uniform vec4 uB,uD,uC;uniform vec3 uS;
         // displej: vlevo číslo linky, vpravo cíl
         vec2 dsq(vec2 u,float only){float n=only>.5?1.:.24;if(u.x<n)return vec2((mod(vI.x,4.)+clamp(only>.5?u.x*.56+.22:u.x/n*.4+.3,0.,1.))/4.,(floor(vI.x/4.)+1.-u.y)/48.);
          return vec2((mod(vI.z,2.)+(u.x-n)/(1.-n))/2.,1./6.+(floor(vI.z/2.)+1.-u.y)*.0347222);}
         // zblízka je vidět, že písmo skládají jednotlivé diody
         vec3 disp(vec2 u,float only){float t=texture2D(tDisp,dsq(u,only)).r,nr=smoothstep(8.,4.,distance(vW,cameraPosition));if(nr>0.){vec2 G=only>.5?vec2(44.,18.):abs(vP.x)>1.2?vec2(130.,25.):vec2(190.,30.),g=u*G,l=fract(g)-.5;t=mix(t,(.02+1.5*smoothstep(.3,.6,textureLod(tDisp,dsq((floor(g)+.5)/G,only),1.).r))*smoothstep(.5,.28,length(l)),nr);}return t*uC.rgb;}
         // jeden sloupec sedadel ve vzdálenosti x: opěradlo, sedák, cestující; w = krytí
         vec4 seat(vec3 h,float r,float px){float k=floor(h.z/.82),u=(h.z/.82-k)*.82,e=h1(vec2(k,r+vI.x)),y=h.y;vec4 o=vec4(0.);
          if(u>.06+(y-.8)*-.12&&u<.15+(y-.8)*-.12&&y>.8&&y<1.42||u>.08&&u<.5&&y>.78&&y<.88)o=vec4(uS*(.6+.5*smoothstep(.8,1.4,y)),1.);else if(u>.2&&u<.28&&y<.8)o=vec4(.1,.1,.11,1.);
          if(e>.62){vec3 cl=mix(vec3(.12,.13,.17),mix(vec3(.4,.1,.09),vec3(.13,.22,.33),h1(vec2(k,r+3.))),h1(vec2(k,r+5.)));float hd=length(vec2(u-.27,(y-1.58)*.85));if(hd<.095+px)o=vec4(mix(vec3(.5,.34,.26),vec3(.12,.08,.05),smoothstep(-px,px,y-1.62+(u-.27)*.5)),smoothstep(.095+px,.095-px,hd));else if(u>.13&&u<.4-(y-.88)*.12&&y>.88&&y<1.47)o=vec4(cl,1.);else if(u>.2&&u<.62&&y>.86&&y<1.)o=vec4(cl*.5,1.);}
          return o;}
         // pohled skrz sklo do vozu
         vec3 cabin(vec3 p,vec3 d,float fr,float hole){float s=sign(p.x),px=distance(vW,cameraPosition)*.0014+.002;vec3 c;vec3 e=vec3(d.x>0.?1.2:-1.2,d.y>0.?2.42:.38,0.);float tx=(e.x-p.x)/(abs(d.x)<1e-4?1e-4:d.x),ty=(e.y-p.y)/(abs(d.y)<1e-4?1e-4:d.y),tz=fr>.5?9./max(abs(d.z),.01):1e3,t=min(min(tx,ty),tz);vec3 h=p+d*t;
          if(t==ty)c=d.y>0.?mix(vec3(.5)*mix(1.,.42+.2*exp(-abs(h.z-p.z)*.3),night),vec3(1.4,1.36,1.25),smoothstep(.07+px,.07-px,abs(abs(h.x)-.55))):vec3(.09,.092,.095);else if(t==tz)c=vec3(.16);else{float w=smoothstep(1.2-px,1.2+px,h.y)*smoothstep(2.42+px,2.42-px,h.y)*smoothstep(.05-px,.05+px,.5-abs(fract(h.z/1.42)-.5));c=mix(vec3(.2,.205,.21)*(h.y>1.2?1.:.35+.5*max(h.y,0.)),mix(vec3(.95,1.05,1.15),vec3(.012,.014,.02),smoothstep(0.,.25,night)),w);}
          if(fr<.5){for(int i=3;i>=0;i--){float x=s*(i==0?.92:i==1?.48:i==2?-.48:-.92),q=(x-p.x)/d.x;if(q>0.&&q<t&&(i>0||hole<.5)){vec3 g=p+d*q;if(i==1||i==2){vec3 g2=p+d*((s*(i==1?.24:-.24)-p.x)/d.x);if(abs(fract(g2.z/1.64)-.5)<.012)c=vec3(.75,.55,.05);}vec4 o=seat(g,float(i)*7.,px);c=mix(c,o.rgb*(i==0?1.25:.9)*mix(vec3(1.),vec3(.62,.54,.46)*(.4+.35*g.y),night),o.w);}}}
          else{float q=.85/max(abs(d.z),.05);vec3 g=p+d*q;if(d.z<0.&&q<t){vec2 b=vec2(g.x-.62,g.y);if(length((b-vec2(0.,1.78))*vec2(1.,.85))<.105)c=b.y>1.83?vec3(.1,.07,.05):vec3(.5,.35,.27);else if(abs(b.x)<.24-(b.y-1.3)*.08&&b.y<1.64)c=vec3(.1,.13,.2);else if(abs(b.x)<.17&&b.y>1.6&&b.y<1.95)c=vec3(.03);if(g.x<.18&&g.x>.14)c=vec3(.75,.55,.05);}
           q=.35/max(abs(d.z),.05);g=p+d*q;if(d.z<0.){if(g.y<1.2)c=vec3(.03);if(abs(length((g.xy-vec2(.62,1.24))*vec2(1.,1.7))-.22)<.016)c=vec3(.015);}}
          return c;}`,
        c: `if(vE>.5&&vE<3.){vec3 d=disp(vU,step(vP.z,-1.)*step(abs(vP.x),1.2));diffuseColor.rgb=d*.2+vec3(.004);xE=d*1.5;xR=.3;}
         else{float sh=step(.1,vE)*step(vE,.5),face=step(vU.y,.355),side=sh*(1.-face),hole=0.;vec2 uv=vU;
          // dveře: křídla se při otevření odklopí dovnitř ke krajům, mezi nimi je vidět do vozu
          if(side>.5&&vO>.01&&vP.x<-1.1&&vP.y>.37&&vP.y<2.59){float f=(1.-vU.x)*uB.x;vec4 a=abs(f-uD);float k=min(min(a.x,a.y),min(a.z,a.w)),dc=a.x==k?uD.x:a.y==k?uD.y:a.z==k?uD.z:uD.w;if(k<.7){float w=.69*mix(1.,.09,vO),l=(.7-k)/w;if(l<1.)uv.x=1.-(dc+sign(f-dc)*(.7-.69*l))/uB.x;else hole=1.;}}
          vec4 t=textureGrad(tSkin,uv,dFdx(vU),dFdy(vU));if(hole>.5)t=vec4(0.,0.,0.,.51);if(vE>3.){xR=t.r>.3?.42:.85;xS=t.r>.3?.3:0.;}
          else xR=.5;float f=(1.-uv.x)*uB.x;if(side>.5&&abs(vP.x)>1.1){vec3 a=abs(vec3(f)-uB.yzw);float m=min(a.x,min(a.y,a.z));if(length(vec2(m,vP.y-.48))<.6)discard;}
          float gl=smoothstep(.12,.42,t.a)*smoothstep(.78,.6,t.a)*sh,li=smoothstep(.2,.08,t.a);vec3 c=t.rgb;xE=vec3(0.);
          // špína od kol a prach dole na boku
          float bk=face*step(vP.z,0.),dr=1.+.4*wet+.5*zima.z+.2*zima.x;vec2 mq=mix(vP.zy,vP.xy,face);float mud=sh*dr*(smoothstep(mix(1.15,1.7,bk),.35,vP.y+ns(mq*vec2(3.,5.))*.35)*(.22+.2*ns(mq*vec2(1.3,7.)+vI.x*5.))+.1*bk+.09*ns(vec2(mq.x*17.+vI.x*3.,mq.y*.8))*smoothstep(3.,1.,vP.y));if(side>.5){vec3 b=vec3(f)-uB.yzw,q=smoothstep(.5,.8,b)*exp(-max(b-.6,0.)*.8);/* za koly */mud+=dr*max(q.x,max(q.y,q.z))*smoothstep(1.55,.4,vP.y+ns(vP.zy*vec2(2.,4.))*.5)*(.3+.5*ns(vP.zy*vec2(6.,3.)+vI.x));}mud=min(mud,.75);c=mix(c,mix(vec3(.17,.155,.135),vec3(.2,.195,.185),zima.z),mud*(1.-gl*.75)*(1.-li));if(sh>.5){xR=mix(.15,.62,mud);xS=.06*(1.-mud);}
          if(gl>.01){vec3 d=normalize(vP-vC);float fr=face;vec3 p=vP;if(fr<.5)p.x=sign(vP.x)*1.22;vec3 i=cabin(p,d,fr,hole);float nr=smoothstep(110.,45.,distance(vW,cameraPosition));i=mix(vec3(.17),i,nr);c=mix(c,i*mix(mix(.045,.15,hole),.02,night),gl);xE+=gl*i*vec3(1.,.95,.84)*night*mix(.42,.16,fr);xR=mix(xR,mix(.04,.7,hole),gl);xS=mix(xS,mix(.075,.02,hole),gl);}
          if(face>.5&&sh>.5&&vP.z>0.&&vU.x<.187){vec2 q=(vP.xy-vec2(-.95,uC.w))/vec2(1.9,.3);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec3 d=disp(q,0.);c=d*.2+vec3(.005);xE=d*1.5;xR=.6;xS=.02;}}
          if(vE<.1&&vE>-.5&&vP.y>2.9){float g=ns(vP.xz*9.);c*=.85+.2*g;xR=.5;}
          c=mix(c,vec3(.86,.89,.93),snow*smoothstep(.75,.95,normalize(cross(dFdx(vW),dFdy(vW))).y)*.85*step(2.8,vP.y));
          diffuseColor.rgb=c;xE+=c*lampL(1.)*.75*(1.-gl)+li*t.rgb*(t.b<.1&&t.g>.1?.05+night*.12:t.b<.3&&t.g<.1?night*.95+vI.y*.8:.8+night*1.9);}`,
        // každý plech a sklo sedí o chlup jinak, proto se v nich obloha a domy lámou
        n: `if(vE>.1&&vE<.5&&vU.y>.355){float q=(1.-vU.x)*uB.x/1.42,k=floor(q);vec2 w=(vec2(h1(vec2(k,vI.x+3.)),h1(vec2(k,vI.x+8.)))-.5)*.03+(vec2(ns(vP.zy*vec2(1.6,2.3)),ns(vP.yz*vec2(2.1,1.4)+9.))-.5)*.035;normal=normalize(normal+(viewMatrix*vec4(0.,w.x,0.,0.)).xyz+cross(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)*w.y);}`,
        l: SHINE
      });
      { const f = mat.onBeforeCompile; mat.onBeforeCompile = s => { f(s); s.vertexShader = s.vertexShader.replace('#include <shadowmap_vertex>', T.ShaderChunk.shadowmap_vertex.replace(/directionalLightShadows\[ i \]\.shadowNormalBias/g, '(directionalLightShadows[i].shadowNormalBias+.3)')); }; }   // stín na vlastní karoserii se čte kus nad ní, jinak dělá pruhy
      const ends = b.joint ? [[0, b.joint[0], true, false], [b.joint[1], b.L, false, true]] : [[0, b.L, true, true]];
      const make = (e, far) => {
        const m = new T.InstancedMesh(busSection(b, ...e, far), mat, cap), [a, w] = [0, 1].map(() => new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(T.DynamicDrawUsage));
        m.geometry.setAttribute('inst', a); m.geometry.setAttribute('sway', w); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; this.group.add(m); return {m, a, w, c: (e[0] + e[1]) / 2, l: e[1] - e[0]};
      };
      const t = {b, skin, parts: ends.map(e => ({c: (e[0] + e[1]) / 2, l: e[1] - e[0]})), far: ends.map(e => make(e, true))}; ends.forEach((e, i) => this.fin.push(() => Object.assign(t.parts[i], make(e, false)))); return t;
    });
    // sběrače: tyč míří z počátku dozadu (-z) a končí kontaktní botkou, natočení ke drátu počítá main.js
    const L = POLE, tint = (g, f) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, c = new Float32Array(p.count * 3), q = new T.Color(); for (let i = 0; i < p.count; i++) q.set(f(p.getZ(i))).toArray(c, i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g; };
    const bent = new T.CatmullRomCurve3([[0, 0, 0], [0, .1, -L * .3], [0, .13, -L * .65], [0, .03, -L * .93], [0, -.05, -L + .1]].map(q => new T.Vector3(...q)));
    const pole = mergeGeometries([tint(new T.TubeGeometry(bent, 14, .03, 6), z => z > -L * .42 ? '#b01c24' : '#d9b62a'), tint(new T.BoxGeometry(.05, .05, .24).translate(0, -.035, -L), () => '#1b1c1e'), tint(new T.BoxGeometry(.025, .06, .1).translate(0, -.06, -L + .09), () => '#8d6a35')]);
    this.poles = new T.InstancedMesh(pole, std({vertexColors: true, roughness: .5}), cap * 2); this.poles.frustumCulled = false; this.poles.castShadow = true; this.poles.count = 0; this.group.add(this.poles);
  }
  async build() { for (const f of this.todo) { this.types.push(f()); await pause(); } this.todo = null; }   // typy po jednom, viz pace.js
  // podrobné vozy a ostré polepy: z výšky prvního záběru nejsou vidět, proto až po něm; do té doby jezdí zjednodušené
  async fine() { this.dist = false; for (const f of this.fin.splice(0)) { f(); await pause(); } for (const t of this.types) if (t.low) { t.low = false; const o = t.skin.value; t.skin.value = busSkin(t.b, this.half); o.dispose(); await pause(); } }
  dress(ty) { const t = this.types[ty]; if (!t.skin.value) { t.low = !!this.dist; t.skin.value = busSkin(t.b, this.dist ? .25 : this.half); } }   // polep se kreslí, až když vůz vyjede; dist: kamera je vysoko, stačí hrubý
  begin(eye) { if (eye) this.eye.copy(eye); for (const t of this.types) for (const p of [...t.parts, ...t.far]) if (p.m) p.m.count = 0; this.poles.count = 0; }
  put(ty, part, M, line, brake, to = '', roll = 0, sway = [0, 0, 0, 0]) {

    this.dress(ty); if (this.occ?.gone(M.elements[12], M.elements[14], 11, M.elements[13], 4)) return;
    const e = M.elements, v = this.eye, t = this.types[ty], p = (Math.hypot(e[12] - v.x, e[13] - v.y, e[14] - v.z) < this.near && t.parts[part].m ? t.parts : t.far)[part], i = p.m.count;
 if (i >= this.cap) return; p.m.setMatrixAt(i, M); p.a.setXYZW(i, this.lines[line] ?? 0, brake, this.dest[to] ?? 47, roll % 3.01593); p.w.setXYZW(i, ...sway); p.m.count++;
  }
  pole(M) { const m = this.poles; if (m.count < this.cap * 2) m.setMatrixAt(m.count++, M); }
  end() { for (const t of this.types) for (const p of [...t.parts, ...t.far]) if (p.m && (p.m.visible = p.m.count > 0)) { part(p.m.instanceMatrix, p.m.count); part(p.a, p.m.count); part(p.w, p.m.count); } const m = this.poles; if (m.visible = m.count > 0) part(m.instanceMatrix, m.count); }
}
