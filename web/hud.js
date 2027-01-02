// Mapka kolem jezdce nebo chodce, název křižovatky, fotka a skrytí ovládání.
import {Quiet, DESK} from './quiet.js';
const $ = i => document.getElementById(i), R = 120;   // kolik metrů od středu mapka ukazuje
export class Hud {
  // o: net (ulice), wet(x, y), finds
  constructor(o) {
    Object.assign(this, o); const c = this.cv = $('mini'), d = Math.min(2, devicePixelRatio || 1); this.S = DESK ? 112 : 92; c.width = c.height = this.S * d; this.g = c.getContext('2d'); this.d = d; this.calm = new Quiet();
    this.cells = new Map(); this.net.roads.forEach((r, i) => { if (r[1] < 0) return; const p = r[0], s = new Set(); for (let q = 2; q < p.length; q += 2) { const n = Math.ceil(Math.hypot(p[q] - p[q - 2], p[q + 1] - p[q - 1]) / 100) || 1; for (let k = 0; k <= n; k++) s.add(Math.floor((p[q - 2] + (p[q] - p[q - 2]) * k / n) / 200) * 4096 + Math.floor((p[q - 1] + (p[q + 1] - p[q - 1]) * k / n) / 200)); } for (const k of s) (this.cells.get(k) || this.cells.set(k, []).get(k)).push(i); });
  }
  near(x, y) { const s = new Set(); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const k of this.cells.get((Math.floor(x / 200) + i) * 4096 + Math.floor(y / 200) + j) || []) s.add(k); return s; }
  // nejbližší jiná pojmenovaná ulice do 70 m
  corner(x, y, now) {
    let m = 70, n = ''; for (const i of this.near(x, y)) { const r = this.net.roads[i], s = this.net.names[r[2]]; if (!s || s.normalize('NFKC').toLowerCase() == now.normalize('NFKC').toLowerCase() || r[1] > 9) continue; const p = r[0]; for (let q = 2; q < p.length; q += 2) { const ax = p[q - 2], ay = p[q - 1], dx = p[q] - ax, dy = p[q + 1] - ay, t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (d < m) { m = d; n = s; } } } return n;
  }
  // mapka se točí s pohledem, nahoře je vždy směr jízdy
  draw(x, y, yaw) {
    this.calm.moved(x, y);
    const g = this.g, h = this.S / 2, k = h / R, c = Math.cos(Math.PI / 2 - yaw), s = Math.sin(Math.PI / 2 - yaw), T = (X, Y) => { const a = (X - x) * k, b = (Y - y) * k; return [h + a * c - b * s, h - (a * s + b * c)]; };
    g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, 2 * h, 2 * h); g.save(); g.beginPath(); g.arc(h, h, h - 1, 0, 7); g.clip(); g.fillStyle = 'rgba(27,20,19,.72)'; g.fillRect(0, 0, 2 * h, 2 * h);
    g.fillStyle = '#3f6f92'; const q = 10; for (let a = -R - 20; a <= R + 20; a += q) for (let b = -R - 20; b <= R + 20; b += q) { const X = (Math.floor(x / q) + .5) * q + a, Y = (Math.floor(y / q) + .5) * q + b; if (!this.wet(X, Y)) continue; const [u, v] = T(X, Y); g.beginPath(); g.arc(u, v, q * k * .8, 0, 7); g.fill(); }
    g.lineCap = g.lineJoin = 'round'; for (const i of this.near(x, y)) { const r = this.net.roads[i]; g.strokeStyle = r[1] == 9 ? '#c9b8a6' : '#eee6dd'; g.lineWidth = r[1] < 5 ? 4.6 : r[1] < 8 ? 3.2 : 2; g.beginPath(); const p = r[0]; for (let j = 0; j < p.length; j += 2) { const a = T(p[j], p[j + 1]); j ? g.lineTo(...a) : g.moveTo(...a); } g.stroke(); }
    for (const f of this.spots()) { let [u, v] = T(f[4], f[5]); const a = u - h, b = v - h, l = Math.hypot(a, b); if (l > h * 4) continue; if (l > h - 7) { u = h + a / l * (h - 7); v = h + b / l * (h - 7); } g.fillStyle = '#ffc24a'; g.beginPath(); g.arc(u, v, l > h - 7 ? 2.6 : 4, 0, 7); g.fill(); }
    g.restore(); { g.fillStyle = '#fff8f1'; g.font = '700 10px Overpass,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('S', h - s * (h - 9), h - c * (h - 9)); }
    g.fillStyle = '#d63426'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(h, h - 9); g.lineTo(h + 6.5, h + 7); g.lineTo(h, h + 3.5); g.lineTo(h - 6.5, h + 7); g.closePath(); g.fill(); g.stroke();
  }
}
// uloží právě nakreslený obraz; na telefonu nabídne sdílení
export async function save(cv, name) {
  const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .92)); if (!b) return; const f = new File([b], name, {type: 'image/jpeg'});
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({files: [f]})) { try { await navigator.share({files: [f]}); } catch { /* zavřeno */ } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3);
}
