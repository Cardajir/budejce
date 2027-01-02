// Dotykové řízení kola: první prst kdekoli na obraze šlape, do stran zatáčí, dolů brzdí; druhý prst rozhlíží.
import {FINE} from './controls.js';
const $ = i => document.getElementById(i), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const HOLD = 170, TAP = 280;   // ms: od kdy se držení počítá jako šlapání a do kdy je dotyk ťuknutí

export class Grip {
  // w: Walk; prsty na obraze v p, řídicí prst v d
  constructor(w) { this.w = w; this.p = new Map(); this.d = null; this.s = $('stick'); w.dom.addEventListener('contextmenu', e => { if (this.p.size) e.preventDefault(); }); addEventListener('blur', () => { if (w.bike) this.clear(); }); }
  clear() { this.p.clear(); this.end(); this.w.look = 0; }
  end() { if (!this.d) return; this.d = null; this.w.joy = [0, 0]; this.s.classList.remove('on'); this.s.style.transform = this.s.firstElementChild.style.transform = ''; }
  down(e) {
    const f = {id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, l: 0}, d = this.d; this.p.set(f.id, f); f.no = this.menu?.();   // ťuknutí, které zavře nabídku, nikam nevede
    // dva prsty položené naráz jen rozhlížejí, hodí se ve stoje
    if (!d && this.p.size == 1) this.d = Object.assign(f, {ax: f.x, ay: f.y, rev: Math.abs(this.w.bk.v) < .3}); else if (d && !d.on && f.t - d.t < 250 && d.l < 10) this.end(); this.w.look = this.p.size - (this.d ? 1 : 0);
  }
  move(e) {
    const f = this.p.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; f.l += Math.abs(dx) + Math.abs(dy);
    if (f != this.d) { const k = .0052 / (this.w.look || 1); this.w.turn(-dx * k, -dy * k); }
  }
  up(e) {
    const f = this.p.get(e.pointerId), w = this.w; if (!f) return; this.p.delete(f.id);
    if (f == this.d) { this.end(); if (e.type == 'pointerup' && !this.p.size && !f.no && f.l < 10 && e.timeStamp - f.t < TAP && !w.in) { const q = w.spot(e.clientX, e.clientY); if (q) w.head(q); } }
    w.look = this.p.size - (this.d ? 1 : 0);
  }
  // každý snímek převede polohu prstu na totéž, co dává kolečko; střed se za prstem posouvá, takže zatáčku jde hned srovnat
  step() {
    const d = this.d, w = this.w; if (!d) return; if (!d.on) { if (d.l < 10 && performance.now() - d.t < HOLD) return; d.on = true; if (!FINE && !$('help').hidden) $('hx').click(); this.s.classList.add('on'); }
    const R = clamp(Math.min(innerWidth, innerHeight) * .2, 62, 96); d.ax = clamp(d.ax, d.x - R, d.x + R); d.ay = clamp(d.ay, d.y - 62, d.y + 40); const x = d.x - d.ax, y = d.y - d.ay, a = Math.abs(x), b = 30 + a * .3;
    if (w.bk.v > 1) d.rev = false; let go = y > b ? .35 + .65 * Math.min(1, (y - b) / 24) : y > b - 8 ? 0 : -.8 - .2 * clamp((-y - 20) / 20, 0, 1); if (go > 0 && !d.rev && w.bk.v < .05) go = 0;   // brzda kolo jen zastaví, couvá se až dalším stažením
    w.joy = [Math.sign(x) * Math.max(0, a - 6) / (R - 6), go]; this.s.style.transform = `translate(${d.ax - 62}px,${d.ay - 62}px)`; this.s.firstElementChild.style.transform = `translate(${x * .6}px,${y * .6}px)`;
  }
}
