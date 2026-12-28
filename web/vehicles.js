// Vozidla: skutečné typy MHD Českých Budějovic a 30 nejprodávanějších osobních aut v Česku (2025).
// Osa z míří dopředu, pravý bok vozu je na straně -x. Rozměry jsou v metrech.
import {freeTex, part} from './mem.js';
import * as T from 'three';
import {mergeGeometries, mergeVertices, toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';

// ---------- MHD
// doors: středy dveří od předního čela, ax: nápravy od předního čela, joint: konec předního článku a začátek zadního
export const BUS = [
  {id: '33Tr', name: 'Škoda 33Tr', note: 'kloubový bateriový trolejbus, 18 m', L: 18, body: 'sor', trolley: true, doors: [1.35, 5.6, 9, 14.3], ax: [2.75, 8.6, 14.9], joint: [10.35, 11.75], pods: [[1.2, 6.2, .34], [6.9, 2, .28], [12.4, 4.4, .3]]},
  {id: '27Tr', name: 'Škoda 27Tr Solaris', note: 'kloubový trolejbus, 18 m', L: 18, body: 'solaris', trolley: true, doors: [1.3, 5.3, 9.4, 14.4], ax: [2.7, 8.6, 14.8], joint: [10.5, 11.8], pods: [[2.4, 4.6, .42], [12.2, 3.2, .26]]},
  {id: '25Tr', name: 'Škoda 25Tr Irisbus', note: 'kloubový trolejbus, 18 m', L: 17.8, body: 'citelis', white: true, trolley: true, doors: [1.3, 5.4, 9.2, 14.4], ax: [2.7, 8.8, 14.9], joint: [10.6, 11.9], pods: [[1.4, 5.6, .3], [12.4, 3, .3]]},
  {id: 'U18', name: 'Solaris Urbino 18', note: 'kloubový autobus, 18 m', L: 18, body: 'solaris4', doors: [1.3, 5.3, 9.4, 14.4], ax: [2.7, 8.6, 14.8], joint: [10.5, 11.8], pods: [[4.2, 3.2, .4], [13.4, 1.6, .2]]},
  {id: 'UW18', name: 'Iveco Urbanway 18 hybrid', note: 'kloubový hybridní autobus, 18 m', L: 18, body: 'iveco', doors: [1.3, 5.5, 9.3, 14.4], ax: [2.75, 8.8, 14.9], joint: [10.6, 11.9], pods: [[3.4, 2.6, .3], [12.6, 2.4, .3]]},
  {id: 'U12', name: 'Solaris Urbino 12 CNG', note: 'plynový autobus, 12 m', L: 12, body: 'solaris4', doors: [1.3, 5.9, 10], ax: [2.7, 8.7], pods: [[1.6, 5.6, .46]]},
  {id: 'C12', name: 'Irisbus Citelis 12', note: 'autobus, 12 m', L: 12, body: 'citelis', doors: [1.3, 5.8, 10.3], ax: [2.7, 8.8], pods: [[3.4, 2, .24]]},
  {id: 'CLE', name: 'Iveco Crossway LE', note: 'nízkovstupní autobus, 12 m', L: 12, body: 'iveco', doors: [1.3, 6.1], ax: [2.75, 8.9], pods: [[3.6, 2, .26]]},
  {id: '29BB', name: 'Škoda 29BB Perun', note: 'elektrobus, 8,9 m', L: 8.95, body: 'solaris', doors: [1.25, 5], ax: [2.6, 6.35], pods: [[1.8, 4.6, .5]]}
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

const RED = '#d3202b', DARK = '#15171a', WHITE = '#eceae4';
const W = 2.55, H = 3.05;
// písmeno Q se na českých značkách nepoužívá, číslo proto nepatří žádnému skutečnému vozu
const plate = b => '5CQ ' + (2100 + BUS.indexOf(b) * 137);

// Boky, čela a střechu kreslí plátno. Vedlejší plátno drží masku: 255 lak, 130 sklo, 0 světlo.
function busSkin(b, k) {
  const mk = () => { const c = document.createElement('canvas'); c.width = 2048 * k; c.height = 1024 * k; const g = c.getContext('2d', {willReadFrequently: true}); g.scale(k, k); return g; };
  const g = mk(), m = mk(), paint = b.white ? WHITE : RED;
  g.fillStyle = paint; g.fillRect(0, 0, 2048, 1024); m.fillStyle = '#fff'; m.fillRect(0, 0, 2048, 1024);
  const S = 2048 / b.L, V = 330 / H;
  for (const right of [true, false]) {
    const oy = right ? 0 : 330, X = f => 2048 - f * S, Y = y => oy + 330 - y * V;   // f = metry od předního čela
    const rect = (f0, f1, y0, y1, c, mask) => { g.fillStyle = c; g.fillRect(X(f1), Y(y1), (f1 - f0) * S, (y1 - y0) * V); if (mask != null) { m.fillStyle = `rgb(${mask},${mask},${mask})`; m.fillRect(X(f1), Y(y1), (f1 - f0) * S, (y1 - y0) * V); } };
    const sweep = b.body == 'solaris4' || b.body == 'sor', lo = 1.12, hi = 2.6;
    rect(0, b.L, 0, .36, DARK);
    rect(0, b.L, lo, hi, DARK);
    if (b.body == 'sor' || b.body == 'solaris4') { rect(0, 1.9, .42, hi, DARK); }
    if (sweep) {   // zešikmený přechod černé do střechy u předních dveří
      g.fillStyle = DARK; g.beginPath(); g.moveTo(X(0), Y(H)); g.lineTo(X(2.3), Y(hi)); g.lineTo(X(0), Y(hi)); g.fill();
    }
    const doors = right ? b.doors : [], isDoor = f => doors.some(d => Math.abs(d - f) < .72);
    const joint = b.joint || [b.L + 9, b.L + 9];
    const pane = (f0, f1, y0, y1, r) => {   // sklo se zaoblenými rohy, světlou hranou nahoře a těsněním kolem
      const p = c => { c.beginPath(); c.roundRect(X(f1), Y(y1), (f1 - f0) * S, (y1 - y0) * V, r * S); c.fill(); }, lg = g.createLinearGradient(0, Y(y1), 0, Y(y0)); lg.addColorStop(0, '#46545e'); lg.addColorStop(1, '#1a2229'); g.fillStyle = lg; p(g); m.fillStyle = 'rgb(130,130,130)'; p(m);
    };
    // lak: dolní pruh ve stínu, světlá hrana pod okny
    rect(0, b.L, 1.06, 1.12, 'rgba(255,255,255,.16)'); rect(0, b.L, .36, .5, 'rgba(0,0,0,.16)');
    for (let f = .55; f < b.L - .6; f += 1.42) {   // okna
      const e = Math.min(f + 1.34, b.L - .35);
      if (f + .9 > joint[0] && f < joint[1] + .1) continue;
      pane(f + .04, e, lo + .07, hi - .06, .07);
      if ((f * 7 | 0) % 3) { rect(f + .04, e, hi - .55, hi - .52, '#07090a', 255); rect(f + .04, e, hi - .52, hi - .51, 'rgba(200,210,215,.35)'); rect((f + e) / 2 - .05, (f + e) / 2 + .05, hi - .6, hi - .55, '#050607', 255); }   // výklopná ventilačka
      else { rect(e - .3, e - .12, lo + .12, lo + .26, '#d9b51e', 200); rect(e - .27, e - .15, lo + .16, lo + .22, '#15171a', 255); }   // nálepka
    }
    for (const d of doors) {
      rect(d - .74, d + .74, .33, 2.7, '#050607', 255); rect(d - .71, d + .71, 2.6, 2.68, '#1d2023', 255); rect(d - .1, d + .1, 2.62, 2.66, '#7d2b20', 255);
      for (const s of [-1, 1]) { const a = d + s * .345; rect(a - .325, a + .325, .38, 2.58, '#1a1d20', 255); pane(a - .285, a + .285, .52, 2.5, .05); rect(a - .325, a - .315, .38, 2.58, '#4a4f54', 255); rect(a - .02 * s - .25 * s - .012, a - .02 * s - .25 * s + .012, .85, 1.85, '#e0b81c', 255); }
      rect(d - .012, d + .012, .4, 2.56, '#000', 255); rect(d - .7, d + .7, .36, .385, '#c9a21a', 255);
      rect(d + .82, d + .9, 1.28, 1.36, '#2f8f4c', 255);   // tlačítko dveří
    }
    if (b.doors[1] && right) { const x = b.doors[1] - 1.02; rect(x - .1, x + .1, .78, .98, '#1c5fb0'); g.strokeStyle = '#fff'; g.lineWidth = .014 * S; g.beginPath(); g.arc(X(x + .01), Y(.845), .038 * S, -.4, 3.9); g.moveTo(X(x), Y(.92)); g.lineTo(X(x), Y(.86)); g.lineTo(X(x - .045), Y(.855)); g.lineTo(X(x - .06), Y(.81)); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X(x), Y(.945), .014 * S, 0, 7); g.fill(); }   // plošina pro vozík
    // servisní dvířka: tmavá spára a světlá hrana vedle ní
    for (let f = .9; f < b.L; f += 1.42) { if (isDoor(f) || f > joint[0] - .1 && f < joint[1] + .1) continue; rect(f, f + .014, .38, 1.06, 'rgba(0,0,0,.5)'); rect(f + .014, f + .026, .38, 1.06, 'rgba(255,255,255,.14)'); rect(f + .1, f + .2, .93, .96, 'rgba(0,0,0,.4)'); }
    rect(0, b.L, .56, .57, 'rgba(0,0,0,.28)');
    if (!right) { rect(b.L - 2.1, b.L - .5, .5, 1.02, b.white ? '#b9b7b0' : '#7e1017'); for (let y = .53; y < 1; y += .055) rect(b.L - 2.06, b.L - .54, y, y + .022, '#1c0c0d', 255); }   // větrání motoru
    for (let f = 1.9; f < b.L; f += 2.9) if (!isDoor(f)) rect(f, f + .1, .62, .67, '#ff9a1f');
    { const f = right ? 7.2 : 7.6; g.fillStyle = b.white ? '#7c1a1f' : 'rgba(255,255,255,.92)'; g.font = `600 ${.15 * V}px "Inter",sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.save(); g.translate(X(f), 0); if (!right) g.scale(-1, 1); g.fillText('Dopravní podnik města', 0, Y(.86)); g.fillText('České Budějovice', 0, Y(.68)); g.restore(); }
    if (b.joint) {   // měch
      rect(b.joint[0], b.joint[1], .3, H, '#8d9094', 255);
      for (let f = b.joint[0]; f < b.joint[1]; f += .13) rect(f, f + .05, .3, H, '#5d6064');
    }
    for (const a of b.ax) {
      // lem podběhu; samotný otvor vyřízne shader
      g.fillStyle = '#0a0b0c'; m.fillStyle = '#fff'; for (const c of [g, m]) { c.beginPath(); c.ellipse(X(a), Y(.48), .67 * S, .67 * V, 0, 0, 7); c.fill(); }
    }
    // znak dopravního podniku: dva propletené oblouky
    const lf = right ? 3.9 : 4.6, lx = X(lf), ly = Y(.78);
    g.strokeStyle = b.white ? RED : '#fff'; g.lineWidth = 6; g.lineJoin = 'round';
    g.beginPath(); g.roundRect(lx - 24, ly - 9, 24, 18, 7); g.stroke(); g.beginPath(); g.roundRect(lx - 8, ly - 2, 24, 18, 7); g.stroke();
  }
  // čela: levý horní roh výřezu, šířka 380, výška 364
  const face = (ox, fn) => { g.save(); m.save(); for (const c of [g, m]) { c.beginPath(); c.rect(ox, 660, 380, 364); c.clip(); c.translate(ox, 1024); c.scale(380 / W, -364 / H); } fn(); g.restore(); m.restore(); };
  const poly = (c, p, mask) => { for (const [q, s] of [[g, c], [m, mask == null ? null : `rgb(${mask},${mask},${mask})`]]) { if (!s) continue; q.fillStyle = s; q.beginPath(); p.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.fill(); } };
  const lamp = (x, y, r, c) => { for (const [q, s] of [[g, c], [m, '#000']]) { q.fillStyle = s; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } };
  face(0, () => {   // předek
    const sor = b.body == 'sor', iv = b.body == 'iveco' || b.body == 'citelis';
    poly(paint, [[0, 0], [W, 0], [W, H], [0, H]], 255);
    poly(DARK, [[0, 0], [W, 0], [W, .32], [0, .32]]);
    poly(DARK, sor ? [[.06, .95], [W / 2, .72], [W - .06, .95], [W - .06, 2.95], [.06, 2.95]] : [[.08, 1.02], [W - .08, 1.02], [W - .06, 2.92], [.06, 2.92]]);
    poly('#2a363f', [[.16, 1.16], [W - .16, 1.16], [W - .18, 2.52], [.18, 2.52]], 130);
    poly('rgba(255,255,255,.12)', [[.1, 1.0], [W - .1, 1.0], [W - .1, 1.03], [.1, 1.03]]); poly('rgba(0,0,0,.35)', [[.45, .36], [.465, .36], [.52, .9], [.5, .9]]); poly('rgba(0,0,0,.35)', [[W - .45, .36], [W - .465, .36], [W - .52, .9], [W - .5, .9]]);
    for (let y = .38; y < .44; y += .025) poly('#121416', [[.7, y], [W - .7, y], [W - .7, y + .012], [.7, y + .012]]);
    if (sor) { poly('#c9ccd0', [[.1, .98], [W / 2, .74], [W - .1, .98], [W - .1, .88], [W / 2, .62], [.1, .88]]); poly(DARK, [[.05, .3], [.42, .3], [.5, .86], [.05, .98]]); poly(DARK, [[W - .05, .3], [W - .42, .3], [W - .5, .86], [W - .05, .98]]); }
    else if (iv) poly('#8f9498', [[.75, .8], [W - .75, .8], [W - .8, .9], [.8, .9]]);
    for (const s of [0, 1]) { const x = v => s ? W - v : v; if (!sor) poly('#1b1d20', [[x(.08), .5], [x(.52), .46], [x(.5), .68], [x(.08), .84]]); for (const [u, y, r] of [[.24, .62, .085], [.4, .57, .06]]) { poly('#70767b', Array.from({length: 14}, (_, i) => [x(u) + Math.cos(i * .449) * r, y + Math.sin(i * .449) * r]), 200); lamp(x(u), y, r * .72, '#fffbe8'); } lamp(x(.15), .76, .03, '#ffb030'); poly('#dfe6ea', [[x(.1), .86], [x(.3), .78], [x(.3), .765], [x(.1), .84]], 200); }
    g.save(); g.scale(1, -1); g.fillStyle = '#e3c22e'; g.font = 'bold .17px sans-serif'; g.textAlign = 'center'; g.fillText({'33Tr': '412', '27Tr': '401', '25Tr': '68', U18: '103', UW18: '188', U12: '187', C12: '96', CLE: '260', '29BB': '305'}[b.id], W * .73, -.84 - (sor ? .05 : 0)); g.fillStyle = '#f4f4f4'; g.fillRect(W / 2 - .26, -.47, .52, .12); g.fillStyle = '#1c4fa0'; g.fillRect(W / 2 - .26, -.47, .045, .12); g.fillStyle = '#111'; g.font = 'bold .1px sans-serif'; g.fillText(plate(b), W / 2 + .02, -.375); g.restore();
  });
  face(384, () => {   // záď
    poly(paint, [[0, 0], [W, 0], [W, H], [0, H]], 255);
    poly(DARK, [[0, 0], [W, 0], [W, .34], [0, .34]]);
    if (b.body == 'sor') poly(DARK, [[0, 1.25], [W / 2, 1.1], [W, 1.25], [W, H], [0, H]]);
    if (b.body == 'iveco') poly(DARK, [[.2, 2.35], [W - .2, 2.35], [W - .2, 2.85], [.2, 2.85]]);
    else poly('#27323a', [[.42, 1.62], [W - .42, 1.62], [W - .42, 2.5], [.42, 2.5]], 130);
    for (let y = .62; y < .98; y += .08) poly('#8c1219', [[.7, y], [W - .7, y], [W - .7, y + .03], [.7, y + .03]]);
    for (const x of [.17, W - .17]) { for (const y of [.62, .8, .98]) lamp(x, y, .07, y == .8 ? '#ff8a10' : '#e80d0d'); lamp(x + (x < 1 ? .04 : -.04), 2.75, .05, '#e80d0d'); }
    g.save(); g.scale(1, -1); g.fillStyle = '#f4f4f4'; g.fillRect(W / 2 - .26, -.52, .52, .12); g.fillStyle = '#1c4fa0'; g.fillRect(W / 2 - .26, -.52, .045, .12); g.fillStyle = '#111'; g.font = 'bold .1px sans-serif'; g.textAlign = 'center'; g.fillText(plate(b), W / 2 + .02, -.425); g.restore(); poly('rgba(0,0,0,.4)', [[.35, .5], [.365, .5], [.365, 1.5], [.35, 1.5]]); poly('rgba(0,0,0,.4)', [[W - .35, .5], [W - .365, .5], [W - .365, 1.5], [W - .35, 1.5]]);
  });
  g.fillStyle = b.white ? '#d9d7d0' : '#b51d26'; g.fillRect(768, 660, 200, 364);   // střecha
  g.fillStyle = b.white ? '#cfcdc6' : '#c2212b'; g.fillRect(968, 660, 120, 364);
  g.fillStyle = '#17191b'; g.fillRect(1088, 660, 120, 364); g.fillStyle = '#6f7377'; g.fillRect(1208, 660, 60, 364); g.fillStyle = '#b4b8bc'; g.fillRect(1268, 660, 60, 364);
  const w = g.canvas.width, h = g.canvas.height, a = g.getImageData(0, 0, w, h), q = m.getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, o = ((h - 1 - y) * w + x) * 4; out[o] = a.data[i]; out[o + 1] = a.data[i + 1]; out[o + 2] = a.data[i + 2]; out[o + 3] = q[i]; }
  const t = new T.DataTexture(out, w, h); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

const UVP = {roof: [868 / 2048, 1 - 842 / 1024], pod: [1028 / 2048, 1 - 842 / 1024], dark: [1148 / 2048, 1 - 842 / 1024], hub: [1238 / 2048, 1 - 842 / 1024], pole: [1298 / 2048, 1 - 842 / 1024]};
// em: 0 = plátno, 1 = displej s číslem linky (buv = 0..1)
function fin(g, buv, em = 0) {
  g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count;
  if (Array.isArray(buv)) { const a = new Float32Array(n * 2); for (let i = 0; i < n; i++) a.set(buv, i * 2); buv = a; }
  g.deleteAttribute('uv'); g.setAttribute('buv', new T.BufferAttribute(buv, 2)); g.setAttribute('em', new T.BufferAttribute(new Float32Array(n).fill(em), 1));
  return g;
}
function shell(b, f0, f1, front, rear) {   // plášť článku mezi vzdálenostmi f0 a f1 od předního čela
  const ring = [[-1.24, .3], [-1.275, .7], [-1.275, 1.6], [-1.25, 2.45], [-1.17, 2.8], [-.98, 2.97], [-.5, 3.04], [0, 3.05], [.5, 3.04], [.98, 2.97], [1.17, 2.8], [1.25, 2.45], [1.275, 1.6], [1.275, .7], [1.24, .3]];
  const st = []; const push = (f, k, drop = 0) => st.push([f, k, drop]);
  if (front) { push(f0 + .15, .885, .07); push(f0 + .17, .925, .045); push(f0 + .22, .962, .022); push(f0 + .31, .988, .007); push(f0 + .46, 1); } else push(f0, 1);
  if (rear) { push(f1 - .3, 1); push(f1 - .16, .988, .008); push(f1 - .08, .96, .025); push(f1 - .05, .92, .05); } else push(f1, 1);
  const c = (f0 + f1) / 2, P = [], U = [];
  const vtx = ([x, y], [f, k, d]) => { const lean = front && y > 1.2 && f < f0 + .46 ? (y - 1.2) * .09 * (1 - Math.max(0, f - f0 - .15) / .31) : 0; return [x * k, y > .5 ? y - d * (y / 3) : y, c - f - lean]; };
  const uvOf = (i, p, f) => { const roof = i >= 5 && i <= 9; if (roof) return UVP.roof; const right = p[0] < 0; return [1 - f / b.L, 1 - ((right ? 0 : 330) + 330 - Math.min(p[1], H - .02) / H * 330) / 1024]; };
  for (let s = 0; s + 1 < st.length; s++) for (let i = 0; i + 1 < ring.length; i++) {
    const q = [vtx(ring[i], st[s]), vtx(ring[i + 1], st[s]), vtx(ring[i + 1], st[s + 1]), vtx(ring[i], st[s + 1])];
    const roof = i >= 5 && i <= 8, u = [[i, 0, s], [i + 1, 1, s], [i + 1, 2, s + 1], [i, 3, s + 1]].map(([j, n, z]) => roof ? UVP.roof : uvOf(j == 5 || j == 9 ? 4 : j, [ring[i][0] + ring[i + 1][0], q[n][1]], st[z][0]));
    for (const n of [0, 1, 2, 0, 2, 3]) { P.push(...q[n]); U.push(...u[n]); }
  }
  const cap = (S, ox, sgn) => {   // čelo jako vějíř přes obrys
    const r = ring.map(p => vtx(p, S)), y0 = .3;
    const tu = p => [(ox + 6 + (sgn > 0 ? .5 + p[0] / W : .5 - p[0] / W) * 368) / 2048, 1 - (1024 - Math.min(p[1], H - .03) / H * 364) / 1024];
    // vyklenuté čelo: uprostřed vystupuje dopředu
    const N = FAR ? 3 : 10, at = (p, q, t) => { const u = t * 2 - 1; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + sgn * (sgn > 0 ? .15 : .05) * (1 - u * u) * (1 - .25 * u * u)]; };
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
  for (const [f, l, h] of b.pods) if (f >= f0 - .01 && f + l <= f1 + .3) {
    G.push(fin(soft(1.72, h + .1, l, .09).translate(0, 3 + h / 2, z(f + l / 2)), UVP.pod));
    // mřížky a ventilátory klimatizace
    if (FAR) continue;
    for (const s of [-1, 1]) for (let k = .4; k < l - .5; k += .95) G.push(fin(new T.BoxGeometry(.012, h * .45, .7).translate(s * .862, 3.0 + h * .55, z(f + k + .3)), UVP.dark));
    for (let k = .7; k < l - .5; k += 1.3) G.push(fin(new T.CylinderGeometry(.3, .32, .05, 16).translate(0, 3.06 + h, z(f + k)), UVP.pole), fin(new T.CylinderGeometry(.25, .25, .06, 16).translate(0, 3.062 + h, z(f + k)), UVP.dark));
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
    G.push(q(1.3, .2, new T.Matrix4().makeRotationY(-Math.PI / 2).setPosition(-1.272, 2.32, z(f0 + 2.95))));
  }
  if (b.trolley && rear) G.push(fin(soft(1.1, .3, 1.5, .08).translate(0, 3.16, .3), UVP.pod), ...[-1, 1].map(s => fin(new T.CylinderGeometry(.09, .13, .2, 10).translate(s * .3, 3.33, 0), UVP.dark)));
  if (rear) G.push(q(.5, .2, new T.Matrix4().makeRotationY(Math.PI).setPosition(.72, 2.36, z(f1) + .02)));
  // úsporné uložení: společné vrcholy, normály a souřadnice laku v celých číslech
  const g = mergeVertices(mergeGeometries(G.map(g => { for (const k in g.attributes) if (!['position', 'normal', 'buv', 'em'].includes(k)) g.deleteAttribute(k); return g; })), 1e-3), v = g.attributes, nr = new Int8Array(v.normal.count * 4);
  for (let i = 0; i < v.normal.count; i++) { nr[i * 4] = v.normal.getX(i) * 127; nr[i * 4 + 1] = v.normal.getY(i) * 127; nr[i * 4 + 2] = v.normal.getZ(i) * 127; }
  g.setAttribute('normal', new T.BufferAttribute(nr, 4, true)); g.setAttribute('buv', new T.BufferAttribute(Uint16Array.from(v.buv.array, q => Math.round(Math.min(1, Math.max(0, q)) * 65535)), 2, true)); return g;
}

export class BusFleet {
  constructor(patch, std, U, lines, mobile, cap = 90, dest = []) {
    this.near = mobile ? 45 : 75; this.eye = new T.Vector3(1e9);
    this.lines = Object.fromEntries(lines.map((l, i) => [l, i])); this.dest = Object.fromEntries(dest.map((l, i) => [l, i])); this.cap = cap; this.group = new T.Group(); this.n = [];
    // displeje: číslo linky oranžově na černé
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 2048; const c = cv.getContext('2d'); c.fillStyle = '#050505'; c.fillRect(0, 0, 1024, 2048);
    c.font = '700 52px "Overpass Mono",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffd9a0';
    lines.forEach((l, i) => c.fillText(l, i % 4 * 256 + 128, (i >> 2) * 64 + 34));
    // cíle: dva sloupce po 24 řádcích pod čísly linek
    dest.forEach((l, i) => { c.font = '600 46px "Inter",sans-serif'; const w = c.measureText(l).width; if (w > 490) c.font = `600 ${46 * 490 / w}px "Inter",sans-serif`; c.fillText(l, i % 2 * 512 + 256, 512 + (i >> 1) * 64 + 34); });
    const disp = new T.CanvasTexture(cv); disp.colorSpace = T.SRGBColorSpace; disp.anisotropy = 4;
    this.types = BUS.map(b => {
      const skin = {value: busSkin(b, mobile ? .5 : 1)}, mat = patch(std({}), {
        k: 'bus', u2: {tSkin: skin, tDisp: {value: disp}, uB: {value: new T.Vector4(b.L, ...b.ax, ...(b.ax[2] ? [] : [-99]))}}, vd: 'attribute vec2 buv;attribute float em;attribute vec4 inst;varying vec2 vU;varying vec3 vP;flat varying float vE;flat varying vec4 vI;flat varying vec3 vC;',
        v: 'vU=buv;vE=em;vI=inst;if(em>3.){float a=inst.w/.48,c=cos(a),s=sin(a);vec2 q=transformed.yz-vec2(.48,em-14.);transformed.yz=vec2(.48,em-14.)+vec2(q.x*c-q.y*s,q.x*s+q.y*c);}vP=transformed;\n#ifdef USE_INSTANCING\nvC=transpose(mat3(instanceMatrix))*(cameraPosition-instanceMatrix[3].xyz);\n#endif\n',
        fd: `varying vec2 vU;varying vec3 vP;flat varying float vE;flat varying vec4 vI;flat varying vec3 vC;uniform sampler2D tSkin,tDisp;uniform vec4 uB;
         // displej: vlevo číslo linky, vpravo cíl
         vec3 disp(vec2 u,float only){float n=only>.5?1.:.24;if(u.x<n){vec2 q=vec2((mod(vI.x,4.)+clamp(only>.5?u.x:u.x/n*.52+.24,0.,1.))/4.,(floor(vI.x/4.)+1.-u.y)/32.);return texture2D(tDisp,vec2(q.x,1.-q.y)).rgb;}
          vec2 q=vec2((mod(vI.z,2.)+(u.x-n)/(1.-n))/2.,.25+(floor(vI.z/2.)+1.-u.y)/32.);return texture2D(tDisp,vec2(q.x,1.-q.y)).rgb;}
         // jeden sloupec sedadel ve vzdálenosti x: opěradlo, sedák, cestující; w = krytí
         vec4 seat(vec3 h,float r){float k=floor(h.z/.82),u=(h.z/.82-k)*.82,e=h1(vec2(k,r+vI.x)),y=h.y;vec4 o=vec4(0.);
          if(u>.06+(y-.8)*-.12&&u<.15+(y-.8)*-.12&&y>.8&&y<1.42||u>.08&&u<.5&&y>.78&&y<.88)o=vec4(.05,.09,.2,1.);else if(u>.2&&u<.28&&y<.8)o=vec4(.1,.1,.11,1.);
          if(e>.62){vec3 cl=mix(vec3(.12,.13,.17),mix(vec3(.4,.1,.09),vec3(.13,.22,.33),h1(vec2(k,r+3.))),h1(vec2(k,r+5.)));if(length(vec2(u-.27,(y-1.58)*.85))<.095)o=vec4(y>1.62?vec3(.12,.08,.05):vec3(.5,.34,.26),1.);else if(u>.13&&u<.4-(y-.88)*.12&&y>.88&&y<1.47)o=vec4(cl,1.);else if(u>.2&&u<.62&&y>.86&&y<1.)o=vec4(cl*.5,1.);}
          return o;}
         // pohled skrz sklo do vozu
         vec3 cabin(vec3 p,vec3 d,float fr){float s=sign(p.x);vec3 c;vec3 e=vec3(d.x>0.?1.2:-1.2,d.y>0.?2.42:.38,0.);float tx=(e.x-p.x)/(abs(d.x)<1e-4?1e-4:d.x),ty=(e.y-p.y)/(abs(d.y)<1e-4?1e-4:d.y),tz=fr>.5?9./max(abs(d.z),.01):1e3,t=min(min(tx,ty),tz);vec3 h=p+d*t;
          if(t==ty)c=d.y>0.?mix(vec3(.5),vec3(1.4,1.36,1.25),step(abs(abs(h.x)-.55),.07)):vec3(.12,.125,.13);else if(t==tz)c=vec3(.16);else{float w=step(1.2,h.y)*step(h.y,2.45)*step(.07,abs(fract(h.z/1.42)-.5));c=mix(vec3(.34,.35,.36),mix(vec3(.95,1.05,1.15),vec3(.02,.025,.04),night),w);}
          if(fr<.5){for(int i=3;i>=0;i--){float x=s*(i==0?.92:i==1?.48:i==2?-.48:-.92),q=(x-p.x)/d.x;if(q>0.&&q<t){vec3 g=p+d*q;if(i==1||i==2){vec3 g2=p+d*((s*(i==1?.24:-.24)-p.x)/d.x);if(abs(fract(g2.z/1.64)-.5)<.012)c=vec3(.75,.55,.05);}vec4 o=seat(g,float(i)*7.);c=mix(c,o.rgb*(i==0?1.25:.9),o.w);}}}
          else{float q=.85/max(abs(d.z),.05);vec3 g=p+d*q;if(d.z<0.&&q<t){vec2 b=vec2(g.x-.62,g.y);if(length((b-vec2(0.,1.78))*vec2(1.,.85))<.105)c=b.y>1.83?vec3(.1,.07,.05):vec3(.5,.35,.27);else if(abs(b.x)<.24-(b.y-1.3)*.08&&b.y<1.64)c=vec3(.1,.13,.2);else if(abs(b.x)<.17&&b.y>1.6&&b.y<1.95)c=vec3(.03);if(g.x<.18&&g.x>.14)c=vec3(.75,.55,.05);}
           q=.35/max(abs(d.z),.05);g=p+d*q;if(d.z<0.){if(g.y<1.2)c=vec3(.03);if(abs(length((g.xy-vec2(.62,1.24))*vec2(1.,1.7))-.22)<.016)c=vec3(.015);}}
          return c;}`,
        c: `if(vE>.5&&vE<3.){vec3 d=disp(vU,step(vP.z,-1.)*step(abs(vP.x),1.2));diffuseColor.rgb=d*.3;xE=d*vec3(1.6,1.45,1.2);xR=.4;}
         else{vec4 t=texture2D(tSkin,vU);float sh=step(.1,vE)*step(vE,.5),face=step(vU.y,.355),side=sh*(1.-face);if(vE>3.){xR=t.r>.3?.42:.85;xS=t.r>.3?.3:0.;}
          else xR=.5;float f=(1.-vU.x)*uB.x;if(side>.5&&abs(vP.x)>1.1){vec3 a=abs(vec3(f)-uB.yzw);float m=min(a.x,min(a.y,a.z));if(length(vec2(m,vP.y-.48))<.6)discard;}
          float gl=smoothstep(.12,.42,t.a)*smoothstep(.78,.6,t.a)*sh,li=smoothstep(.2,.08,t.a);vec3 c=t.rgb;xE=vec3(0.);
          // špína od kol a prach dole na boku
          float mud=sh*smoothstep(1.15,.35,vP.y+ns(vP.zy*vec2(3.,5.))*.35)*(.22+.2*ns(vP.zy*vec2(1.3,7.)+vI.x*5.));c=mix(c,vec3(.2,.18,.155),mud*(1.-gl));if(sh>.5){xR=mix(.24,.6,mud);xS=.055*(1.-mud);}
          if(gl>.01){vec3 d=normalize(vP-vC);float fr=face;vec3 p=vP;if(fr<.5)p.x=sign(vP.x)*1.22;vec3 i=cabin(p,d,fr);float nr=smoothstep(110.,45.,distance(vW,cameraPosition));i=mix(vec3(.17),i,nr);c=mix(c,i*mix(.17,.02,night),gl);xE+=gl*i*vec3(1.,.95,.84)*night*.6;xR=mix(xR,.04,gl);xS=mix(xS,.13,gl);}
          if(face>.5&&sh>.5&&vP.z>0.&&vU.x<.187){vec2 q=(vP.xy-vec2(-.95,2.56))/vec2(1.9,.29);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec3 d=disp(q,0.);c=d*.3+vec3(.006);xE=d*vec3(1.6,1.45,1.2);xR=.15;}}
          if(vE<.1&&vP.y>2.9){float g=ns(vP.xz*9.);c*=.85+.2*g;xR=.5;}
          c=mix(c,vec3(.86,.89,.93),snow*smoothstep(.75,.95,normalize(cross(dFdx(vW),dFdy(vW))).y)*.85*step(2.8,vP.y));
          diffuseColor.rgb=c;xE+=c*lampL(1.)*1.1*(1.-gl)+li*t.rgb*(.15+night*2.4)*(t.b<.1&&t.g>.1?.12:t.b<.3&&t.g<.1?.3+vI.y*.5:1.);}`
      });
      const ends = b.joint ? [[0, b.joint[0] + .75, true, false], [b.joint[0] + .7, b.L, false, true]] : [[0, b.L, true, true]];
      const make = (e, far) => {
        const m = new T.InstancedMesh(busSection(b, ...e, far), mat, cap), a = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4);
        a.setUsage(T.DynamicDrawUsage); m.geometry.setAttribute('inst', a); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = true; m.count = 0; this.group.add(m); return {m, a, c: (e[0] + e[1]) / 2, l: e[1] - e[0]};
      };
      return {b, parts: ends.map(e => make(e, false)), far: ends.map(e => make(e, true))};
    });
    // sběrače: konec tyče je ve výšce troleje 5,5 m, ve složené poloze leží na střeše
    const pole = up => mergeGeometries([-1, 1].map(s => { const L = 6.2, r = up ? Math.asin(2.25 / L) : .02; return new T.CylinderGeometry(.022, .036, L, 6).translate(0, L / 2, 0).rotateX(-Math.PI / 2 + r).translate(s * .3, 3.35, 0); }));
    this.poles = [true, false].map(up => { const m = new T.InstancedMesh(pole(up), std({color: 0x7a1c1c, roughness: .5}), cap); m.frustumCulled = false; m.castShadow = true; m.count = 0; this.group.add(m); return m; });
  }
  begin(eye) { if (eye) this.eye.copy(eye); for (const t of this.types) for (const p of [...t.parts, ...t.far]) p.m.count = 0; this.poles[0].count = this.poles[1].count = 0; }
  put(ty, part, M, line, brake, to = '', roll = 0) {
    const e = M.elements, v = this.eye, t = this.types[ty], p = (Math.hypot(e[12] - v.x, e[13] - v.y, e[14] - v.z) < this.near ? t.parts : t.far)[part], i = p.m.count; if (i >= this.cap) return; p.m.setMatrixAt(i, M); p.a.setXYZW(i, this.lines[line] ?? 0, brake, this.dest[to] ?? 47, roll % 3.01593); p.m.count++;
  }
  pole(up, M) { const m = this.poles[up ? 0 : 1]; if (m.count < this.cap) m.setMatrixAt(m.count++, M); }
  end() { for (const t of this.types) for (const p of [...t.parts, ...t.far]) if (p.m.visible = p.m.count > 0) { part(p.m.instanceMatrix, p.m.count); part(p.a, p.m.count); } for (const m of this.poles) if (m.visible = m.count > 0) part(m.instanceMatrix, m.count); }
}
