// Vozidla: skutečné typy MHD Českých Budějovic a 30 nejprodávanějších osobních aut v Česku (2025).
// Osa z míří dopředu, pravý bok vozu je na straně -x. Rozměry jsou v metrech.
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
  end() { for (const t of this.types) for (const p of t.parts) { p.m.instanceMatrix.needsUpdate = true; p.a.needsUpdate = true; } for (const m of this.poles) m.instanceMatrix.needsUpdate = true; }
}

// ---------- osobní auta
// délka, šířka, výška, rozvor, karoserie, přední světla, maska, zadní světla, prodeje 2025 (Cebia)
const C = (name, L, W, H, wb, body, fl, gr, rl, n) => ({name, L, W, H, wb, body, fl, gr, rl, n});
export const CARS = [
  C('Škoda Octavia Combi', 4.69, 1.83, 1.47, 2.69, 'wagon', 0, 0, 0, 18330), C('Škoda Kamiq', 4.24, 1.79, 1.53, 2.65, 'suv', 1, 0, 0, 11550),
  C('Škoda Karoq', 4.39, 1.84, 1.6, 2.64, 'suv', 0, 0, 0, 11454), C('Škoda Kodiaq', 4.76, 1.86, 1.66, 2.79, 'suv', 1, 0, 0, 10854),
  C('Škoda Fabia', 4.11, 1.78, 1.46, 2.55, 'hatch', 0, 0, 0, 10117), C('Škoda Scala', 4.36, 1.79, 1.47, 2.65, 'hatchL', 0, 0, 0, 9536),
  C('Hyundai i30', 4.34, 1.8, 1.46, 2.65, 'wagon', 0, 1, 2, 8031), C('Škoda Superb Combi', 4.9, 1.85, 1.48, 2.84, 'wagon', 0, 0, 0, 6620),
  C('Toyota Corolla TS', 4.65, 1.79, 1.44, 2.7, 'wagon', 0, 3, 1, 6465), C('Hyundai Tucson', 4.51, 1.87, 1.65, 2.68, 'suv', 2, 3, 1, 5964),
  C('Kia Ceed', 4.31, 1.8, 1.45, 2.65, 'hatch', 0, 1, 2, 5564), C('Dacia Duster', 4.34, 1.81, 1.66, 2.66, 'box', 3, 1, 2, 4282),
  C('MG ZS', 4.43, 1.82, 1.64, 2.61, 'suv', 0, 3, 2, 3188), C('Volkswagen Golf', 4.28, 1.79, 1.49, 2.62, 'hatch', 0, 2, 2, 3082),
  C('Škoda Elroq', 4.49, 1.88, 1.63, 2.77, 'suv', 1, 2, 1, 2872), C('Toyota RAV4', 4.6, 1.86, 1.69, 2.69, 'box', 0, 3, 2, 2863),
  C('Dacia Jogger', 4.55, 1.78, 1.63, 2.9, 'mpv', 3, 1, 2, 2580), C('Volkswagen Tiguan', 4.54, 1.84, 1.64, 2.68, 'suv', 0, 2, 1, 2432),
  C('Škoda Enyaq', 4.65, 1.88, 1.62, 2.77, 'suv', 0, 0, 0, 2386), C('Hyundai i20', 4.04, 1.78, 1.45, 2.58, 'hatch', 0, 3, 1, 2367),
  C('Dacia Sandero', 4.09, 1.85, 1.5, 2.6, 'hatch', 3, 1, 2, 2346), C('Kia Sportage', 4.52, 1.87, 1.65, 2.68, 'suv', 2, 3, 1, 2345),
  C('Dacia Bigster', 4.57, 1.81, 1.71, 2.7, 'box', 3, 1, 2, 2233), C('Renault Captur', 4.23, 1.8, 1.58, 2.64, 'suv', 2, 1, 0, 2055),
  C('Renault Clio', 4.05, 1.8, 1.44, 2.58, 'hatch', 2, 1, 0, 1977), C('Toyota C-HR', 4.36, 1.83, 1.56, 2.64, 'coupe', 2, 2, 1, 1922),
  C('Ford Kuga', 4.61, 1.88, 1.67, 2.71, 'suv', 0, 3, 2, 1864), C('Peugeot 2008', 4.3, 1.77, 1.55, 2.61, 'suv', 2, 3, 1, 1801),
  C('Toyota Yaris Cross', 4.18, 1.77, 1.6, 2.56, 'suv', 0, 3, 1, 1735), C('Ford Tourneo Custom', 5.05, 2.03, 1.98, 3.1, 'van', 0, 3, 2, 1578)
];
// podíl délky od zádi: patka zadního skla, konec střechy, začátek střechy, patka čelního skla; výška boků, kapoty a zádi k výšce vozu
const BODY = {
  hatch: [.03, .12, .56, .73, .62, .61, .66], hatchL: [.03, .15, .56, .73, .62, .6, .66], wagon: [.02, .09, .55, .71, .62, .6, .66], suv: [.02, .11, .57, .72, .62, .62, .65], box: [.015, .07, .58, .71, .62, .64, .64],
  coupe: [.03, .25, .56, .72, .64, .62, .68], mpv: [.015, .06, .59, .74, .6, .6, .62], van: [.01, .035, .68, .85, .56, .54, .56]
};
const PAINT = [[0xe9e9e6, 23], [0x6c7176, 22], [0x17191c, 17], [0xb3b7ba, 11], [0x2b4a78, 9], [0x8e1b1f, 6], [0x3a4a57, 5], [0x2f4a3a, 3], [0xc9c2b2, 2], [0xc4561e, 1], [0x1c5fa8, 1]];
const pick = (list, w, r) => { let s = 0; for (const x of list) s += w(x); r *= s; for (let i = 0; i < list.length; i++) if ((r -= w(list[i])) <= 0) return i; return 0; };
export const carModel = r => pick(CARS, c => c.n, r), carPaint = r => PAINT[pick(PAINT, p => p[1], r)][0];

function carGeo(c, fine) {
  const [t0, r1, r0, t1, bh, hh, dh] = BODY[c.body], Z = k => (k - .5) * c.L, HW = c.W / 2, gc = c.body == 'suv' || c.body == 'box' ? .24 : .16;
  const zt = Z(t0), zr1 = Z(r1), zr0 = Z(r0), zc = Z(t1), belt = c.H * bh, hood = c.H * hh, deck = c.H * dh, end = c.L / 2;
  const top = z => {
    if (z <= zt) return T.MathUtils.lerp(deck * .93, deck, T.MathUtils.smoothstep(z, -end, zt));
    if (z < zr1) return T.MathUtils.lerp(deck, c.H * .985, Math.pow((z - zt) / (zr1 - zt), .8));
    if (z <= zr0) { const k = (z - zr1) / (zr0 - zr1); return c.H * (.985 + .015 * Math.sin(Math.PI * Math.min(1, k * .9 + .1))); }
    if (z < zc) return T.MathUtils.lerp(c.H * .985, hood * 1.06, Math.pow((z - zr0) / (zc - zr0), 1.12));
    const k = (z - zc) / (end - zc); return hood * (1.08 - .07 * k - .09 * Math.pow(k, 5));
  };
  const wid = z => { const k = Math.abs(z) / end; return HW * (1 - .05 * k * k - (z > 0 ? .17 : .11) * Math.pow(k, 9)); };
  let zs = [-end, -end + .05, -end + .16, zt + .03, (zt + zr1) / 2, zr1, (zr1 * 2 + zr0) / 3, (zr1 + zr0 * 2) / 3, zr0, (zr0 * 2 + zc) / 3, (zr0 + zc * 2) / 3, zc, (zc * 2 + end) / 3, (zc + end * 2) / 3, end - .2, end - .07, end];
  if (!fine) zs = [-end, zt + .03, zr1, zr0, zc, end - .1, end];
  zs = [...new Set(zs)].sort((a, b) => a - b);
  const ring = z => {
    const w = wid(z), h = top(z), b = Math.min(belt + (z < 0 ? .03 : 0), h - .05), e = Math.max(0, Math.abs(z) / end - .9) * 10, y0 = gc + e * .1, gh = Math.max(0, h - b), rw = w * (1 - Math.min(.27, gh * .42));
    const half = [[w * .93, y0], [w * .99, y0 + .12], [w, (y0 + b) * .55], [w * .985, b - .06], [w * .955, b], [rw + (w * .955 - rw) * .12, b + gh * .84], [rw * .9, b + gh * .97], [rw * .45, h]];
    return [...half.map(([x, y]) => [-x, y, z]), ...half.reverse().map(([x, y]) => [x, y, z])];
  };
  const P = [], I = [], R = zs.map(ring), n = R[0].length;
  R.forEach(r => r.forEach(p => P.push(...p)));
  for (let s = 0; s + 1 < R.length; s++) for (let i = 0; i + 1 < n; i++) { const a = s * n + i, b = a + 1, d = a + n, e = d + 1; I.push(a, d, b, b, d, e); }
  for (const [s, f] of [[0, 0], [R.length - 1, 1]]) { const m = P.length / 3; P.push(0, c.H * .4, zs[s] + (f ? .02 : -.02)); const base = P.length / 3; R[s].forEach(p => P.push(...p)); for (let i = 0; i < n; i++) { const a = base + i, b = base + (i + 1) % n; f ? I.push(m, b, a) : I.push(m, a, b); } }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g = g.toNonIndexed();
  const tag = (g, e) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.setAttribute('em', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(e), 1)); return g; };
  const G = [tag(g, 0)];
  for (const z of [-c.wb / 2, c.wb / 2]) for (const s of [-1, 1]) {
    const r = c.W > 1.95 || c.body == 'suv' || c.body == 'box' ? .35 : .32;
    G.push(tag(new T.CylinderGeometry(r, r, .22, fine ? 16 : 7).rotateZ(Math.PI / 2).translate(s * (HW - .115), r, z), 1));
    if (fine) G.push(tag(new T.CylinderGeometry(r * .66, r * .66, .02, 10).rotateZ(Math.PI / 2).translate(s * (HW - .002), r, z), 2));
  }
  if (fine) for (const s of [-1, 1]) G.push(tag(new T.BoxGeometry(.2, .13, .11).translate(s * (HW + .06), belt + .05, zc - .32), 3));
  return mergeGeometries(G);
}

export class CarFleet {
  constructor(patch, std, near = 46, far = 400, reach = 110) {
    this.group = new T.Group(); this.near = near; this.far = far; this.reach2 = reach * reach;
    this.models = CARS.map(c => {
      const [t0, r1, r0, t1, bh, hh, dh] = BODY[c.body], Z = k => (k - .5) * c.L;
      const u = {cA: {value: new T.Vector4(Z(t0), Z(r1), Z(r0), Z(t1))}, cB: {value: new T.Vector4(c.H * bh, c.H, c.L / 2, c.W / 2)}, cS: {value: new T.Vector4(c.fl, c.gr, c.rl, c.wb / 2)}};
      const mat = patch(std({roughness: .3, envMapIntensity: 1.15}), {
        k: 'car', u2: u, vd: 'attribute float em;attribute float brk;varying vec3 vP;varying vec3 vN;flat varying float vE;flat varying float vB;', v: 'vP=position;vN=normal;vE=em;vB=brk;',
        fd: `varying vec3 vP;varying vec3 vN;flat varying float vE;flat varying float vB;uniform vec4 cA,cB,cS;
         float bx(vec2 p,vec2 c,vec2 h,float w){vec2 d=smoothstep(h+w,h-w,abs(p-c));return d.x*d.y;}`,
        c: `vec3 c=diffuseColor.rgb;float y=vP.y,z=vP.z,ax=abs(vP.x),w=length(fwidth(vP))*.7+.004,gl=0.,li=0.;vec3 lc=vec3(0.);xR=.24;
         if(vE>.5){c=vE<1.5?vec3(.018):vE<2.5?vec3(.42,.43,.45)*(.55+.45*step(.35,fract(atan(vP.y-.33,abs(z)-cS.w)*.796))):c;xR=vE<1.5?.95:.35;}
         else{float B=cB.x,H=cB.y,E=cB.z,W=cB.w,sd=abs(vN.x);
          float slope=z<cA.y?mix(B,H,(z-cA.x)/(cA.y-cA.x)):z>cA.z?mix(H,B,(z-cA.z)/(cA.w-cA.z)):H;
          if(sd>.55){gl=smoothstep(B+.015-w,B+.015+w,y)*smoothstep(slope-.1+w,slope-.1-w,y)*smoothstep(H-.13+w,H-.13-w,y);
           float bp=mix(cA.x,cA.w,.52);gl*=smoothstep(.035-w,.035+w,abs(z-bp));gl*=smoothstep(.03-w,.03+w,abs(z-mix(cA.x,bp,.3)));
           float ln=min(abs(z-bp),min(abs(z-mix(bp,cA.w,.96)),abs(z-mix(cA.x,bp,.3))));c*=1.-.5*smoothstep(w+.006,0.,ln)*step(.3,y)*step(y,B);
           c*=1.-.35*smoothstep(.03+w,0.,abs(y-B*.74))*step(abs(z),E*.8);c=mix(c,vec3(.03),bx(vec2(z,y),vec2(bp-.16,B-.13),vec2(.09,.012),w)*.6);
           for(int i=0;i<2;i++){float q=length(vec2(z-(i==0?cS.w:-cS.w),y-.33));c=mix(c,vec3(.012),smoothstep(.405+w,.405-w,q));}
           c=mix(vec3(.03),c,smoothstep(.31-w,.31+w,y));}
          else if(y>B-.02&&y<H*.985&&z>cA.z-.03&&vN.z>.1)gl=smoothstep(W*.86+w,W*.86-w,ax/(1.-.24*(y-B)/(H-B)))*smoothstep(cA.z-.02,cA.z+.05,z)*smoothstep(cA.w-.03,cA.w-.1,z);
          else if(y>B-.02&&y<H*.985&&z<cA.y+.03&&vN.z<-.1)gl=smoothstep(W*.8+w,W*.8-w,ax/(1.-.24*(y-B)/(H-B)))*smoothstep(B+.02,B+.07,y)*smoothstep(H*.95,H*.93,y);
          if(z>E-.42&&y<B){float h=B*.77,f=smoothstep(E-.42,E-.3,z)*smoothstep(.82,.62,vN.y);vec2 q=vec2(ax,y);
           float lm=cS.x<.5?bx(q,vec2(W*.76,h),vec2(W*.2,.062),w):cS.x<1.5?max(bx(q,vec2(W*.72,h+.07),vec2(W*.23,.022),w),bx(q,vec2(W*.76,h-.12),vec2(W*.13,.055),w)):cS.x<2.5?bx(q,vec2(W*.8-(y-h)*.3,h),vec2(W*.13,.1),w):bx(q,vec2(W*.76,h),vec2(W*.17,.075),w);
           float gr=cS.y<.5?bx(q,vec2(0.,h-.03),vec2(W*.5,.105),w):cS.y<1.5?bx(q,vec2(0.,h-.02),vec2(W*.56,.06),w):cS.y<2.5?0.:bx(q,vec2(0.,h-.14),vec2(W*.62,.15),w);
           float lo=bx(q,vec2(0.,.37),vec2(W*.72,.07),w);vec3 gc=vec3(.02)+.05*step(.5,fract(cS.y<.5?vP.x*16.:y*24.));
           c=mix(c,gc,max(gr,lo)*f);c=mix(c,vec3(.75),bx(q,vec2(0.,.46),vec2(.26,.055),w)*f);li=lm*f;lc=vec3(1.,.96,.86);c=mix(c,vec3(.2,.22,.24)+.5*bx(vec2(fract(ax*9.),.5),vec2(.5),vec2(.28,1.),.1),li);xR=mix(xR,.08,li);}
          if(z<-E+.36&&y<B+.1){float h=B*.92,f=smoothstep(-E+.36,-E+.24,z);vec2 q=vec2(ax,y);
           float lm=cS.z<.5?max(bx(q,vec2(W*.75,h),vec2(W*.2,.035),w),bx(q,vec2(W*.9,h-.05),vec2(W*.06,.085),w)):cS.z<1.5?max(bx(q,vec2(0.,h),vec2(W*.95,.022),w),bx(q,vec2(W*.8,h-.02),vec2(W*.14,.055),w)):bx(q,vec2(W*.84,h-.02),vec2(W*.1,.12),w);
           c=mix(c,vec3(.75),bx(q,vec2(0.,cS.z<1.5?h-.2:.5),vec2(.26,.055),w)*f);c=mix(c,vec3(.025),smoothstep(.36+w,.36-w,y)*f);li=lm*f;lc=vec3(1.,.03,.015)*(.35+1.5*vB);c=mix(c,vec3(.28,.01,.01),li);}
          gl*=1.-li;}
         c=mix(c,vec3(.012,.016,.019),gl);xR=mix(xR,.04,gl);c=mix(c,vec3(.85),snow*.0);diffuseColor.rgb=c;xE=c*lampL(1.)*1.1+li*lc*(vB<0.?0.:(night*2.6+.1+max(vB,0.)*.6));`
      });
      const mk = (fine, cap) => { const m = new T.InstancedMesh(carGeo(c, fine), mat, cap), a = new T.InstancedBufferAttribute(new Float32Array(cap), 1); a.setUsage(T.DynamicDrawUsage); m.geometry.setAttribute('brk', a); m.setColorAt(0, new T.Color(1, 1, 1)); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = fine; m.receiveShadow = false; m.count = 0; this.group.add(m); return {m, a, cap}; };
      return [mk(true, near), mk(false, far)];
    });
    this.col = new T.Color();
  }
  begin(cx, cz) { this.cx = cx; this.cz = cz; for (const p of this.models) for (const q of p) q.m.count = 0; }
  // brake: 0 jede, 1 brzdí, -1 zaparkované (nesvítí)
  put(model, paint, M, brake) {
    const e = M.elements, d = (e[12] - this.cx) ** 2 + (e[14] - this.cz) ** 2, p = this.models[model]; let q = p[d < this.reach2 ? 0 : 1]; if (q.m.count >= q.cap) q = p[1]; if (q.m.count >= q.cap) return;
    const i = q.m.count++; q.m.setMatrixAt(i, M); q.m.setColorAt(i, this.col.setHex(paint)); q.a.setX(i, brake);
  }
  end() { for (const p of this.models) for (const q of p) if (q.m.count) { q.m.instanceMatrix.needsUpdate = q.m.instanceColor.needsUpdate = q.a.needsUpdate = true; } }
}
