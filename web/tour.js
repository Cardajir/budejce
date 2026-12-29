// Automatická prohlídka: pomalé záběry na skutečná místa s tím, co se tam podle času právě děje.
import * as T from 'three';
import {shot} from './sights.js';
const mk = (t, s, c) => { const e = document.createElement(t); if (s != null) e.textContent = s; if (c) e.className = c; return e; }, pl = (n, a, b, c) => n + ' ' + (n == 1 ? a : n > 1 && n < 5 ? b : c), D = Math.PI / 180;

export class Tour {
  constructor(o) { Object.assign(this, o); this.on = false; this.el = document.getElementById('cap'); this.veil = document.getElementById('veil'); document.getElementById('nextt').onclick = () => { if (this.on && !(this.wait > 0)) this.next(); }; }
  // [název, text, cíl x, y, výška cíle, azimut od, do, vzdálenost od, do, výška kamery od, do, délka]
  shots() {
    const p = this.now(), bus = this.live().filter(b => !b.stand).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))[0], tr = this.rail.live.filter(b => Math.hypot(b.x - 1060, b.y) < 3500).sort((a, b) => a.stand - b.stand)[0], S = this.places.list, op = S.filter(s => this.places.state(s, p).open).length, nx = this.rail.next(p, 1)[0], hm = t => `${(t / 60 | 0) % 24}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    const line = (n, s, d = 1) => { const q = this.mhd.names.get(n), r = q && this.mhd.next(q.p.map(v => v.i), p, 1)[0]; return r ? `Ze zastávky ${n} jede jako další linka ${r[1].line} v ${hm(r[0])}.` : ''; };
    return [
      ['České Budějovice', `Podle jízdních řádů jede právě ${pl(this.live().length, 'vůz', 'vozy', 'vozů')} MHD${(n => n ? ' a ' + pl(n, 'vlak', 'vlaky', 'vlaků') : '')(this.rail.live.filter(b => !b.stand).length)}.`, 60, 40, 10, 215, 250, 900, 620, 420, 250, 13],
      ['Náměstí Přemysla Otakara II.', 'Čtvercové náměstí má stranu 133 metrů a uprostřed Samsonovu kašnu.', 16, -22, 5, 150, 205, 118, 96, 44, 34, 13],
      ['Černá věž', 'Věž je vysoká 72 metrů. Hodiny ukazují aktuální čas modelu.', 117, 86, 44, 255, 300, 105, 88, 62, 52, 11],
      shot('Bílá věž a klášterní kostel'),
      bus && ['Linka ' + bus.l.line, `Jede ve směru ${bus.l.to}. Poloha je podle jízdního řádu.`, bus, 12],
      ['Obchody a podniky', `Otevřeno má podle údajů v mapě právě ${pl(op, 'podnik', 'podniky', 'podniků')} z ${S.filter(s => s.h).length}, u kterých otevírací dobu známe.`, 420, 20, 6, 262, 285, 150, 90, 42, 30, 11],
      shot('Jirsíkův národní dům'),
      ['Hlavní nádraží', nx ? `Další vlak odjíždí v ${hm(nx[0])}: ${nx[1][1]} ${nx[1][0]}, ${nx[1][4].replace(/\.$/, '')}. ${line('Nádraží')}` : line('Nádraží'), 1055, -50, 8, 60, 100, 190, 120, 58, 36, 13],
      tr && [`${tr.t[1]} ${tr.t[0]}`, `${tr.t[3]} – ${tr.t[4]}, podle ročního jízdního řádu.`, tr, 12],
      shot('Jihočeské muzeum'), shot('Jihočeské divadlo'),
      ['Soutok Malše a Vltavy', 'Tady se Malše vlévá do Vltavy.', -150, -330, 3, -60, -15, 210, 160, 70, 44, 12],
      shot('Budvar aréna'), shot('Fotbalový stadion'), shot('Dlouhý most'), shot('Vodní elektrárna'),
      ['Sídliště Máj', 'Výšky domů jsou z laserového měření ČÚZK.', -2750, 1150, 12, 300, 340, 420, 330, 190, 130, 12],
    ].filter(Boolean);
  }
  start() { if (this.on) return; this.on = true; this.i = -1; this.keep = [this.cam.position.clone(), this.ctl.target.clone()]; document.body.classList.add('tour'); this.next(true); }
  next(first) {
    this.wait = first ? .01 : .55; this.veil.style.opacity = 1; clearTimeout(this.to);
  }
  cut() {
    const L = this.shots(); this.i = (this.i + 1) % L.length; const s = this.s = L[this.i]; this.t = 0; this.obj = typeof s[2] == 'object' ? s[2] : null; this.dur = this.obj ? s[3] : s[11];
    this.el.replaceChildren(mk('b', s[0]), mk('span', s[1])); this.pos(0); this.veil.style.opacity = 0; this.cutdone?.();
  }
  pos(k) {
    const s = this.s, still = this.still ? .5 : k, e = still * still * (3 - 2 * still) * .5 + still * .5, L = (a, b) => a + (b - a) * e, t = this.ctl.target, c = this.cam.position;
    if (this.obj) { const b = (this.obj.train ? this.rail.live : this.live()).find(q => q.id == this.obj.id); if (!b) return false; const far = this.obj.train ? 58 : 30, a = b.h + Math.PI + (this.obj.train ? L(.75, .28) : L(.2, .06)); this.h ??= a; let d = a - this.h; d = Math.atan2(Math.sin(d), Math.cos(d)); this.h = k ? this.h + d * .04 : a; t.set(b.x, this.zat(b.x, b.y) + 3, -b.y); const x = b.x + Math.cos(this.h) * far, y = b.y + Math.sin(this.h) * far; c.set(x, this.zat(x, y) + L(this.obj.train ? 24 : 22, this.obj.train ? 15 : 15), -y); }
    else { const a = (90 - L(s[5], s[6])) * D, r = L(s[7], s[8]), x = s[2] + Math.cos(a) * r, y = s[3] + Math.sin(a) * r; t.set(s[2], this.zat(s[2], s[3]) + s[4], -s[3]); c.set(x, this.zat(x, y) + L(s[9], s[10]), -y); }
    this.cam.lookAt(t); return true;
  }
  update(dt) {
    if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) this.cut(); else if (this.s) this.pos(Math.min(1, this.t / this.dur)); return; }
    this.t += dt; if (!this.pos(Math.min(1, this.t / this.dur)) || this.t > this.dur - .5) this.next();
  }
  stop() { if (!this.on) return; this.on = false; this.veil.style.opacity = 0; document.body.classList.remove('tour'); this.el.replaceChildren(); if (this.cam.position.distanceTo(this.ctl.target) < 1) { this.cam.position.copy(this.keep[0]); this.ctl.target.copy(this.keep[1]); } this.ctl.update(); }
}
