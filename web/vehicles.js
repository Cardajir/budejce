// Vozidla: skutečné typy MHD Českých Budějovic a 30 nejprodávanějších osobních aut v Česku (2025).
// Osa z míří dopředu, pravý bok vozu je na straně -x. Rozměry jsou v metrech.
import {freeTex, part} from './mem.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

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
    for (let f = .55; f < b.L - .6; f += 1.42) {   // okna
      const e = Math.min(f + 1.34, b.L - .35);
      if (f + .9 > joint[0] && f < joint[1] + .1) continue;
      const lg = g.createLinearGradient(0, Y(hi), 0, Y(lo)); lg.addColorStop(0, '#3b4a55'); lg.addColorStop(.45, '#26313a'); lg.addColorStop(1, '#1a2229');
      rect(f + .05, e, lo + .07, hi - .06, lg, 130);
      rect(f + .05, e, hi - .52, hi - .485, DARK, 255);
    }
    for (const d of doors) {
      rect(d - .7, d + .7, .36, 2.66, '#0c0e10', 255);
      for (const s of [-1, 1]) { const a = d + s * .335; rect(a - .285, a + .285, .5, 2.56, '#2b3740', 130); g.strokeStyle = '#d8b21c'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(a - s * .2), Y(.9)); g.lineTo(X(a - s * .2), Y(1.75)); g.stroke(); }
    }
    if (!right) rect(b.L - 2.1, b.L - .5, .5, 1.02, '#a5151f');   // větrání motoru
    g.strokeStyle = 'rgba(0,0,0,.32)'; g.lineWidth = 1.6;
    for (let f = .9; f < b.L; f += 1.42) { if (isDoor(f)) continue; g.beginPath(); g.moveTo(X(f), Y(1.08)); g.lineTo(X(f), Y(.38)); g.stroke(); }
    for (let f = 1.9; f < b.L; f += 2.9) if (!isDoor(f)) rect(f, f + .1, .62, .67, '#ff9a1f');
    if (b.joint) {   // měch
      rect(b.joint[0], b.joint[1], .3, H, '#8d9094', 255);
      for (let f = b.joint[0]; f < b.joint[1]; f += .13) rect(f, f + .05, .3, H, '#5d6064');
    }
    for (const a of b.ax) {
      g.fillStyle = '#08090a'; g.beginPath(); g.ellipse(X(a), Y(.5), .62 * S, .62 * V, 0, 0, 7); g.fill(); g.fillRect(X(a + .62), Y(.5), 1.24 * S, .5 * V);
      m.fillStyle = '#fff'; m.beginPath(); m.ellipse(X(a), Y(.5), .62 * S, .62 * V, 0, 0, 7); m.fill();
    }
    // znak dopravního podniku: dva propletené oblouky
    const lf = right ? 3.9 : 4.4, lx = X(lf), ly = Y(.78);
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
    poly('#0a0b0d', [[.3, 2.56], [W - .3, 2.56], [W - .3, 2.86], [.3, 2.86]], 255);
    if (sor) { poly('#c9ccd0', [[.1, .98], [W / 2, .74], [W - .1, .98], [W - .1, .88], [W / 2, .62], [.1, .88]]); poly(DARK, [[.05, .3], [.42, .3], [.5, .86], [.05, .98]]); poly(DARK, [[W - .05, .3], [W - .42, .3], [W - .5, .86], [W - .05, .98]]); }
    else if (iv) poly('#8f9498', [[.75, .8], [W - .75, .8], [W - .8, .9], [.8, .9]]);
    for (const s of [0, 1]) { const x = v => s ? W - v : v; if (!sor) poly('#1b1d20', [[x(.08), .5], [x(.52), .46], [x(.5), .68], [x(.08), .84]]); lamp(x(.24), .62, .075, '#fffbe8'); lamp(x(.4), .57, .05, '#fffbe8'); lamp(x(.15), .76, .03, '#ffb030'); }
    g.save(); g.scale(1, -1); g.fillStyle = '#e3c22e'; g.font = 'bold .17px sans-serif'; g.textAlign = 'center'; g.fillText({'33Tr': '412', '27Tr': '401', '25Tr': '68', U18: '103', UW18: '188', U12: '187', C12: '96', CLE: '260', '29BB': '305'}[b.id], W * .73, -.84 - (sor ? .05 : 0)); g.fillStyle = '#f4f4f4'; g.fillRect(W / 2 - .26, -.47, .52, .12); g.restore();
  });
  face(384, () => {   // záď
    poly(paint, [[0, 0], [W, 0], [W, H], [0, H]], 255);
    poly(DARK, [[0, 0], [W, 0], [W, .34], [0, .34]]);
    if (b.body == 'sor') poly(DARK, [[0, 1.25], [W / 2, 1.1], [W, 1.25], [W, H], [0, H]]);
    if (b.body == 'iveco') poly(DARK, [[.2, 2.35], [W - .2, 2.35], [W - .2, 2.85], [.2, 2.85]]);
    else poly('#27323a', [[.42, 1.62], [W - .42, 1.62], [W - .42, 2.5], [.42, 2.5]], 130);
    for (let y = .62; y < .98; y += .08) poly('#8c1219', [[.7, y], [W - .7, y], [W - .7, y + .03], [.7, y + .03]]);
    for (const x of [.17, W - .17]) { for (const y of [.62, .8, .98]) lamp(x, y, .07, y == .8 ? '#ff8a10' : '#e80d0d'); lamp(x + (x < 1 ? .04 : -.04), 2.75, .05, '#e80d0d'); }
    g.save(); g.scale(1, -1); g.fillStyle = '#f4f4f4'; g.fillRect(W / 2 - .26, -.52, .52, .12); g.restore();
  });
  g.fillStyle = b.white ? '#d9d7d0' : '#b51d26'; g.fillRect(768, 660, 200, 364);   // střecha
  g.fillStyle = b.white ? '#cfcdc6' : '#c2212b'; g.fillRect(968, 660, 120, 364);
  g.fillStyle = '#17191b'; g.fillRect(1088, 660, 120, 364); g.fillStyle = '#8b8e92'; g.fillRect(1208, 660, 120, 364);
  const w = g.canvas.width, h = g.canvas.height, a = g.getImageData(0, 0, w, h), q = m.getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, o = ((h - 1 - y) * w + x) * 4; out[o] = a.data[i]; out[o + 1] = a.data[i + 1]; out[o + 2] = a.data[i + 2]; out[o + 3] = q[i]; }
  const t = new T.DataTexture(out, w, h); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

const UVP = {roof: [868 / 2048, 1 - 842 / 1024], pod: [1028 / 2048, 1 - 842 / 1024], dark: [1148 / 2048, 1 - 842 / 1024], hub: [1268 / 2048, 1 - 842 / 1024]};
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
  if (front) { push(f0 + .02, .9, .06); push(f0 + .1, .965, .02); push(f0 + .28, 1); } else push(f0, 1);
  if (rear) { push(f1 - .22, 1); push(f1 - .06, .975, .015); push(f1, .93, .04); } else push(f1, 1);
  const c = (f0 + f1) / 2, P = [], U = [];
  const vtx = ([x, y], [f, k, d]) => { const lean = front && y > 1.2 && f < f0 + .3 ? (y - 1.2) * .09 * (1 - (f - f0) / .3) : 0; return [x * k, y > .5 ? y - d * (y / 3) : y, c - f - lean]; };
  const uvOf = (i, p, f) => { const roof = i >= 5 && i <= 9; if (roof) return UVP.roof; const right = p[0] < 0; return [1 - f / b.L, 1 - ((right ? 0 : 330) + 330 - Math.min(p[1], H - .02) / H * 330) / 1024]; };
  for (let s = 0; s + 1 < st.length; s++) for (let i = 0; i + 1 < ring.length; i++) {
    const q = [vtx(ring[i], st[s]), vtx(ring[i + 1], st[s]), vtx(ring[i + 1], st[s + 1]), vtx(ring[i], st[s + 1])];
    const roof = i >= 5 && i <= 8, u = [[i, 0, s], [i + 1, 1, s], [i + 1, 2, s + 1], [i, 3, s + 1]].map(([j, n, z]) => roof ? UVP.roof : uvOf(j == 5 || j == 9 ? 4 : j, [ring[i][0] + ring[i + 1][0], q[n][1]], st[z][0]));
    for (const n of [0, 1, 2, 0, 2, 3]) { P.push(...q[n]); U.push(...u[n]); }
  }
  const cap = (S, ox, sgn) => {   // čelo jako vějíř přes obrys
    const r = ring.map(p => vtx(p, S)), y0 = .3;
    const tu = p => [(ox + 6 + (sgn > 0 ? .5 + p[0] / W : .5 - p[0] / W) * 368) / 2048, 1 - (1024 - Math.min(p[1], H - .03) / H * 364) / 1024];
    for (let i = 0; i < 7; i++) {
      const [a, b, c, d] = [r[i], r[i + 1], r[13 - i], r[14 - i]];
      for (const v of sgn > 0 ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) { P.push(...v); U.push(...tu(v)); }
    }
  };
  if (front) cap(st[0], 0, 1); if (rear) cap(st[st.length - 1], 384, -1);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
  g.setAttribute('buv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('em', new T.BufferAttribute(new Float32Array(P.length / 3), 1));
  return g;
}
function busSection(b, f0, f1, front, rear) {
  const c = (f0 + f1) / 2, z = f => c - f, G = [shell(b, f0, f1, front, rear)];
  G.push(fin(new T.BoxGeometry(2.3, .3, f1 - f0 - .3).translate(0, .32, 0), UVP.dark));
  for (const [f, l, h] of b.pods) if (f >= f0 - .01 && f + l <= f1 + .3) {
    const g = new T.BoxGeometry(1.7, h, l), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * .82); p.setZ(i, p.getZ(i) * .9); }
    g.computeVertexNormals(); G.push(fin(g.translate(0, 3.0 + h / 2, z(f + l / 2)), UVP.pod));
  }
  for (const a of b.ax) if (a > f0 && a < f1) for (const s of [-1, 1]) {
    G.push(fin(new T.CylinderGeometry(.48, .48, .3, 18).rotateZ(Math.PI / 2).translate(s * 1.08, .48, z(a)), UVP.dark));
    G.push(fin(new T.CylinderGeometry(.27, .27, .02, 12).rotateZ(Math.PI / 2).translate(s * 1.235, .48, z(a)), UVP.hub));
  }
  if (front) {
    for (const s of [-1, 1]) { G.push(fin(new T.BoxGeometry(.16, .42, .22).translate(s * 1.5, 2.1, z(f0 - .22)), UVP.dark)); G.push(fin(new T.BoxGeometry(.4, .07, .1).translate(s * 1.32, 2.42, z(f0 - .1)), UVP.dark)); }
    const q = (w, h, m) => { const g = new T.PlaneGeometry(w, h).toNonIndexed(), u = g.attributes.uv.array.slice(); g.applyMatrix4(m); return fin(g, u, 1); };
    G.push(q(.95, .25, new T.Matrix4().makeTranslation(0, 2.68, z(f0) - .06 + .1)));
    const sd = new T.Matrix4().makeRotationY(-Math.PI / 2).setPosition(-1.262, 2.33, z(f0 + 2.9)); G.push(q(.8, .21, sd));
  }
  if (rear) { const g = new T.PlaneGeometry(.55, .2).toNonIndexed(), u = g.attributes.uv.array.slice(); g.rotateY(Math.PI).translate(.55, 2.35, z(f1) - .06); G.push(fin(g, u, 1)); }
  return mergeGeometries(G);
}

export class BusFleet {
  constructor(patch, std, U, lines, mobile, cap = 90) {
    this.lines = Object.fromEntries(lines.map((l, i) => [l, i])); this.cap = cap; this.group = new T.Group(); this.n = [];
    // displeje: číslo linky oranžově na černé
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d'); c.fillStyle = '#050505'; c.fillRect(0, 0, 1024, 512);
    c.font = '700 52px "Overpass Mono",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffd9a0';
    lines.forEach((l, i) => c.fillText(l, i % 4 * 256 + 128, (i >> 2) * 64 + 34));
    const disp = new T.CanvasTexture(cv); disp.colorSpace = T.SRGBColorSpace; disp.anisotropy = 4;
    this.types = BUS.map(b => {
      const skin = {value: busSkin(b, mobile ? .5 : 1)}, mat = patch(std({}), {
        k: 'bus', u2: {tSkin: skin, tDisp: {value: disp}}, vd: 'attribute vec2 buv;attribute float em;attribute vec2 inst;varying vec2 vU;flat varying float vE;flat varying vec2 vI;', v: 'vU=buv;vE=em;vI=inst;',
        fd: 'varying vec2 vU;flat varying float vE;flat varying vec2 vI;uniform sampler2D tSkin,tDisp;',
        c: `if(vE>.5){vec2 q=vec2((mod(vI.x,4.)+vU.x)/4.,1.-(floor(vI.x/4.)+1.-vU.y)/8.);vec3 d=texture2D(tDisp,q).rgb;diffuseColor.rgb=d*.3;xE=d*1.5;xR=.4;}
         else{vec4 t=texture2D(tSkin,vU);float gl=smoothstep(.12,.42,t.a)*smoothstep(.78,.6,t.a),li=smoothstep(.2,.08,t.a);xR=mix(.26,.06,gl);diffuseColor.rgb=t.rgb;
          xE=t.rgb*lampL(1.)*1.1+gl*vec3(1.,.93,.8)*night*(.1+.2*ns(vU*vec2(60.,34.)))+li*t.rgb*(.15+night*2.4)*(t.b<.3&&t.g<.2?.5+vI.y:1.);}`
      });
      const ends = b.joint ? [[0, b.joint[0] + .75, true, false], [b.joint[0] + .7, b.L, false, true]] : [[0, b.L, true, true]];
      const parts = ends.map(e => {
        const m = new T.InstancedMesh(busSection(b, ...e), mat, cap), a = new T.InstancedBufferAttribute(new Float32Array(cap * 2), 2);
        a.setUsage(T.DynamicDrawUsage); m.geometry.setAttribute('inst', a); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = true; m.count = 0; this.group.add(m); return {m, a, c: (e[0] + e[1]) / 2, l: e[1] - e[0]};
      });
      return {b, parts};
    });
    // sběrače: konec tyče je ve výšce troleje 5,5 m, ve složené poloze leží na střeše
    const pole = up => mergeGeometries([-1, 1].map(s => { const L = 6.2, r = up ? Math.asin(2.25 / L) : .02; return new T.CylinderGeometry(.028, .045, L, 5).translate(0, L / 2, 0).rotateX(-Math.PI / 2 + r).translate(s * .3, 3.35, 0); }));
    this.poles = [true, false].map(up => { const m = new T.InstancedMesh(pole(up), std({color: 0x7a1c1c, roughness: .5}), cap); m.frustumCulled = false; m.castShadow = true; m.count = 0; this.group.add(m); return m; });
  }
  begin() { for (const t of this.types) for (const p of t.parts) p.m.count = 0; this.poles[0].count = this.poles[1].count = 0; }
  put(ty, part, M, line, brake) {
    const p = this.types[ty].parts[part], i = p.m.count; if (i >= this.cap) return; p.m.setMatrixAt(i, M); p.a.setXY(i, this.lines[line] ?? 0, brake); p.m.count++;
  }
  pole(up, M) { const m = this.poles[up ? 0 : 1]; if (m.count < this.cap) m.setMatrixAt(m.count++, M); }
  end() { for (const t of this.types) for (const p of t.parts) if (p.m.visible = p.m.count > 0) { part(p.m.instanceMatrix, p.m.count); part(p.a, p.m.count); } for (const m of this.poles) if (m.visible = m.count > 0) part(m.instanceMatrix, m.count); }
}
