// Ovládání na počítači: kolečko, klávesy a tlačítka mapy, výběr místa na zemi myší a nápověda.
import * as T from 'three';
const $ = i => document.getElementById(i), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), UP = new T.Vector3(0, 1, 0);

export const FINE = matchMedia('(any-hover:hover) and (any-pointer:fine)').matches;
const typing = e => e.target.tagName == 'INPUT' && e.target.type != 'range' || e.ctrlKey || e.metaKey || e.altKey;

// paprsek z kamery pod kurzorem
const R = new T.Raycaster(), M = new T.Vector2();
export function ray(cam, dom, x, y) { const r = dom.getBoundingClientRect(); M.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); R.setFromCamera(M, cam); return R.ray; }

// kde paprsek narazí na terén; nad obzorem a příliš daleko nic
export function ground(q, zat, far) {
  const o = q.origin, d = q.direction, h = t => o.y + d.y * t - zat(o.x + d.x * t, -(o.z + d.z * t)); let t = 0, a = 0;
  for (let i = 0; i < 260 && t < far; i++) { const v = h(t); if (v <= 0) { for (let k = 0; k < 14; k++) { const m = (a + t) / 2; h(m) > 0 ? a = m : t = m; } return q.at(t, new T.Vector3()); } a = t; t += Math.max(.5, v * .6); }
  return null;
}

const HELP = {
  map: ['Jak se pohybovat nad městem', [['Tažení myší', 'posouváš mapu'], ['Shift + tažení', 'otáčíš a nakláníš'], ['Pole Otáčet', 'totéž bez klávesnice, táhni za něj'], ['Kolečko', 'přiblížení k místu pod kurzorem'], ['Dvojklik', 'přiletíš blíž'], ['W A S D, šipky', 'posun, Q a E otáčí']]],
  bike: ['Jak jezdit na kole', [['W, S', 'šlapání a brzda, se Shiftem rychleji'], ['A, D', 'zatáčení'], ['Klik na zem', 'dojedeš tam'], ['Tažení myší', 'rozhlížíš se'], ['Mezerník, X', 'skok, jízda po zadním'], ['B, C', 'zvonek, ohlédnutí'], ['V, K', 'pohled zezadu, slézt z kola'], ['N', 'velká mapa'], ['P, H', 'fotka, skrýt ovládání'], ['Pohyb myší', 'ukáže tlačítka, když zmizí']]],
  walk: ['Jak chodit po městě', [['Klik na zem', 'dojdeš na to místo'], ['Tažení myší', 'rozhlížíš se'], ['W A S D', 'chůze, se Shiftem běh'], ['Šipky ← →', 'otáčení, kolečko udělá pár kroků'], ['M', 'rozhlížení bez držení tlačítka'], ['K', 'na kolo'], ['N', 'velká mapa'], ['P, H', 'fotka, skrýt ovládání'], ['Pohyb myší', 'ukáže tlačítka, když zmizí'], ['Esc', 'zpět na mapu']]],
};

// telefon: nápověda jen při chůzi a na kole, otevře ji otazník
const TOUCH = {
  walk: ['Jak chodit po městě', [['Kolečko vlevo', 'chůze, čím dál ho vytáhneš, tím rychleji'], ['Ťuknutí na zem', 'dojdeš na to místo'], ['Tažení po obraze', 'rozhlížíš se'], ['Ťuknutí na mapku', 'velká mapa města'], ['Zastávka', 'u stojícího vozu se objeví Nastoupit']]],
  bike: ['Jak jezdit na kole', [['Drž prst na obraze', 'šlapeš'], ['Posun do stran', 'zatáčíš'], ['Posun nahoru', 'jedeš rychleji'], ['Posun dolů', 'brzdíš, ve stoje couváš'], ['Ťuknutí na zem', 'dojedeš tam'], ['Druhý prst', 'rozhlížíš se, ve stoje polož dva naráz'], ['Víc', 'hledání, počasí, čas a návrat na mapu'], ['Ťuknutí na mapku', 'velká mapa města']]],
};

export class Nav {
  // o: cam, ctl, dom, zat, stop() přeruší let a sledování, fly(cíl, kamera), walking(), touring()
  constructor(o) {
    Object.assign(this, o); this.keys = {}; this.z = 0; this.p = null; this.hold = null; if (!FINE) { $('ask2').textContent = '?'; $('ask2').setAttribute('aria-label', 'Nápověda k ovládání'); $('ask2').onclick = () => this.show(true); $('hx').onclick = () => this.show(false); return; }
    document.body.classList.add('fine'); const {dom, ctl} = this; ctl.mouseButtons.MIDDLE = T.MOUSE.ROTATE;
    // pravé tlačítko nic nedělá: tažení s ním bývá gesto prohlížeče (otevře list, vrátí stránku)
    ctl.mouseButtons.RIGHT = null;
    dom.addEventListener('wheel', e => { e.preventDefault(); if (this.walking() || this.touring()) return; e.stopImmediatePropagation(); this.zoom(clamp(e.deltaY * (e.deltaMode ? 24 : 1) * (e.ctrlKey ? .01 : .0016), -.6, .6), e.clientX, e.clientY); }, {capture: true, passive: false});
    dom.addEventListener('dblclick', e => { if (this.walking() || this.touring()) return; const p = ground(ray(this.cam, dom, e.clientX, e.clientY), this.zat, 9000); if (!p) return; this.stop(); const d = this.cam.position.clone().sub(ctl.target), l = d.length(); p.y += 4; this.fly(p, d.setLength(clamp(l * .4, Math.min(l, 45), 1500)).add(p)); });
    dom.addEventListener('pointerdown', () => { document.activeElement?.blur?.(); this.z = 0; });
    addEventListener('keydown', e => { if (typing(e) || this.touring()) return; const k = e.key.toLowerCase(); if (k == '?') return this.toggle(); if (this.walking()) return; const bar = e.target.type == 'range' && k.startsWith('arrow'); if (bar) return; this.keys[k] = 1; if (/^(arrow.*|[wasdqe+=-])$/.test(k)) { this.stop(); if (k.startsWith('arrow')) e.preventDefault(); } });
    addEventListener('keyup', e => { delete this.keys[e.key.toLowerCase()]; }); addEventListener('blur', () => { this.keys = {}; this.hold = null; });
    // posuvník času po puštění myši pustí i klávesnici, jinak by přestala fungovat chůze a posun
    $('time').addEventListener('pointerup', e => e.target.blur());
    for (const b of $('pad').querySelectorAll('[data-a]')) { const a = b.dataset.a; b.addEventListener('pointerdown', e => { if (e.button) return; this.stop(); this.hold = a; }); b.onclick = e => { if (!e.detail) { this.stop(); this.step(a, .3); } }; }
    const s = $('spin'); let q = null; s.addEventListener('pointerdown', e => { if (e.button) return; this.stop(); s.setPointerCapture(e.pointerId); q = [e.clientX, e.clientY]; }); s.addEventListener('pointermove', e => { if (!q) return; this.orbit(-(e.clientX - q[0]) * .008, -(e.clientY - q[1]) * .006); q = [e.clientX, e.clientY]; }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) s.addEventListener(n, () => { q = null; });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { this.hold = null; });
    $('tilt').onclick = () => this.tilt(); $('ask').onclick = () => this.toggle(); $('hx').onclick = () => this.toggle(false); $('ask2').onclick = () => this.toggle(); this.mode('map');
  }
  // sbalená nápověda si pamatuje, že ji už člověk nechce, zvlášť pro mapu a pro chůzi
  get closed() { try { return JSON.parse(localStorage.getItem('napoveda2') || '{}'); } catch { return {}; } }
  mode(m) { if (!FINE) { if (TOUCH[m]) this.fill(TOUCH[m]); return this.show(false); } this.m = m; this.keys = {}; this.z = 0; this.hold = null; this.fill(HELP[m]); delete $('help').dataset.keep; this.show(!this.closed[m]); }
  fill([h, l]) { $('hh').textContent = h; $('hl').replaceChildren(...l.flatMap(([a, b]) => { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; return [t, d]; })); }
  show(v) { $('help').hidden = !v; $('ask').setAttribute('aria-expanded', v); $('ask2').setAttribute('aria-expanded', v); $('ask2').hidden = v; }
  toggle(v = $('help').hidden) { this.show(v); v ? $('help').dataset.keep = 1 : delete $('help').dataset.keep; try { localStorage.setItem('napoveda2', JSON.stringify({...this.closed, [this.m]: !v})); } catch {} }
  // přiblížení k bodu pod kurzorem; na obloze se přibližuje střed obrazu
  zoom(a, x, y) { this.stop(); const d = this.cam.position.distanceTo(this.ctl.target); if (x != null && (!this.p || Math.abs(this.z) < .02 || Math.hypot(x - this.mx, y - this.my) > 8)) { this.p = ground(ray(this.cam, this.dom, x, y), this.zat, d * 4); this.mx = x; this.my = y; } if (x == null) this.p = null; this.z = clamp(this.z + a, -1.6, 1.6); }
  orbit(az, pol) { const {cam, ctl} = this, d = cam.position.clone().sub(ctl.target), s = new T.Spherical().setFromVector3(d); s.theta += az; s.phi = clamp(s.phi + pol, .02, ctl.maxPolarAngle); cam.position.setFromSpherical(s).add(ctl.target); }
  tilt() { const {cam, ctl} = this, s = new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)), flat = s.phi < .3; this.stop(); s.phi = flat ? .98 : .03; this.fly(ctl.target.clone(), new T.Vector3().setFromSpherical(s).add(ctl.target), 700); }
  step(a, t) { if (a == 'in' || a == 'out') this.zoom((a == 'in' ? -1 : 1) * t * 2.2); else this.orbit((a == 'left' ? 1 : -1) * t * 1.3, 0); }
  update(dt) {
    if (!FINE) return; const {cam, ctl, keys: k} = this; if (this.hold) this.step(this.hold, dt);
    if (k.q) this.step('left', dt); if (k.e) this.step('right', dt); if (k['+'] || k['=']) this.step('in', dt); if (k['-']) this.step('out', dt); if (k.pageup) this.orbit(0, -dt * .8); if (k.pagedown) this.orbit(0, dt * .8);
    const x = +!!(k.d || k.arrowright) - +!!(k.a || k.arrowleft), y = +!!(k.s || k.arrowdown) - +!!(k.w || k.arrowup); if (x || y) { const f = new T.Vector3(x, 0, y).normalize().applyAxisAngle(UP, ctl.getAzimuthalAngle()).multiplyScalar(dt * Math.max(25, cam.position.distanceTo(ctl.target)) * .9 * (k.shift ? 2 : 1)); ctl.target.add(f); cam.position.add(f); }
    if (Math.abs(this.z) > .001) { const c = this.p || ctl.target, d = cam.position.distanceTo(ctl.target), a = this.z * (1 - Math.exp(-dt * 11)), f = clamp(d * Math.exp(a), ctl.minDistance, ctl.maxDistance) / d; this.z -= a; cam.position.sub(c).multiplyScalar(f).add(c); ctl.target.sub(c).multiplyScalar(f).add(c); } else this.z = 0;
    const tilted = cam.position.y - ctl.target.y < cam.position.distanceTo(ctl.target) * .955; if (tilted != this.tilted) { this.tilted = tilted; $('tilt').textContent = tilted ? 'Shora' : 'Šikmo'; }
  }
}
