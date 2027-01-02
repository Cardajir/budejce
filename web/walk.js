// Procházka městem z první osoby: chůze s kolizemi, tabule s odjezdy na zastávkách, svezení autobusem.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {BUS} from './vehicles.js';
import {box, cyl} from './street.js';
import {FINE, ray} from './controls.js';
import {Bike} from './bike.js';
import {Grip} from './grip.js';
const $ = i => document.getElementById(i), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), hm = m => { m = (Math.floor(m) % 1440 + 1440) % 1440; return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

const FOUNT = [16, -22];   // Samsonova kašna, stejně jako v landmarks() v main.js

export class Walk {
  constructor(o) {
    Object.assign(this, o); this.on = false; this.x = this.y = this.h = 0; this.yaw = this.pitch = 0; this.v = [0, 0]; this.keys = {}; this.joy = [0, 0]; this.bob = 0; this.ride = null; this.auto = null; this.street = '';
    // tělo postavy vrhá stín a je vidět při pohledu dolů
    const c = 0x2c3a4a; this.body = new T.Group(); const mat = this.std({vertexColors: true}); this.legs = [-1, 1].map(s => { const m = new T.Mesh(mergeGeometries([box(.15, .82, .17, 0, -.41, 0, 0x23262c), box(.12, .09, .28, 0, -.82, -.05, 0x5a3a24)]), mat); m.position.set(s * .1, .88, .12); m.castShadow = true; this.body.add(m); return m; });
    const up = new T.Mesh(mergeGeometries([box(.42, .6, .24, 0, 1.16, .2, c), box(.1, .56, .12, -.27, 1.15, .18, c), box(.1, .56, .12, .27, 1.15, .18, c)]), mat); const head = new T.Mesh(new T.SphereGeometry(.12, 10, 8).translate(0, 1.62, .14), this.std({})); up.castShadow = head.castShadow = true; head.material.colorWrite = head.material.depthWrite = false; this.body.add(up, head); this.body.visible = false; this.scene.add(this.body);
    // tabule na označnících nejbližších nástupišť
    this.boards = Array.from({length: 5}, () => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const g = new T.Group(), f = new T.PlaneGeometry(1.2, .75), m = new T.MeshBasicMaterial({map: t, toneMapped: false}); const fr = new T.Mesh(new T.BoxGeometry(1.28, .83, .07), this.std({color: 0x1a1c1e, roughness: .5})); fr.castShadow = true; const a = new T.Mesh(f, m), b = new T.Mesh(f, m); a.position.z = .037; b.position.z = -.037; b.rotation.y = Math.PI; g.add(fr, a, b); g.visible = false; this.scene.add(g); return {cv, t, g, m, k: -1, s: ''}; });
    // kroužek pod kurzorem ukazuje, kam postava po kliknutí dojde
    this.ring = new T.Mesh(new T.RingGeometry(.3, .42, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .85, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -20, blending: T.CustomBlending, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor})); this.ring.renderOrder = 5; this.ring.visible = false; this.scene.add(this.ring); this.goal = this.mouse = null;
    this.bk = new Bike(this); this.bike = null; this.first = true; $('bike').onclick = () => this.on ? this.cycle() : this.begin?.(); $('bell').onclick = () => this.ring1(); $('hop').onclick = () => this.bike?.hop(); $('view').onclick = () => this.eyes();
    this.grip = new Grip(this); $('vic').onclick = () => this.menu(); this.grip.menu = () => { const v = document.body.classList.contains('vic') && ['places', 'info', 'wxp'].every(i => $(i).hidden); if (v) this.menu(false); return v; };
    this.events();
  }
  events() {
    const el = this.dom, touch = new Map(); this.look = null; const stick = $('stick'), nub = stick.firstElementChild;
    addEventListener('keydown', e => { if (!this.on || e.target.tagName == 'INPUT' && e.target.type != 'range') return; const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) return; this.keys[k] = 1; if ('wasd'.includes(k) || k == 'arrowup' || k == 'arrowdown') this.goal = null; if (k == 'm' && FINE && !e.repeat) document.pointerLockElement ? document.exitPointerLock() : el.requestPointerLock?.()?.catch?.(() => {}); if (k.startsWith('arrow') || k == ' ') e.preventDefault(); if (this.bike && k == 'b' && !e.repeat) this.ring1(); if (this.bike && k == ' ' && !e.repeat) this.bike.hop(); if (this.bike && k == 'v' && !e.repeat) this.eyes(); if (k == 'k' && !e.repeat) this.cycle(); if (k == 'e') $('board').hidden || $('board').click(); if (k == 'escape' && !document.pointerLockElement) this.leave(); }); addEventListener('keyup', e => delete this.keys[e.key.toLowerCase()]); addEventListener('blur', () => { this.keys = {}; });
    el.addEventListener('pointerdown', e => { if (!this.on) return; if (e.pointerType == 'mouse') { if (e.button) return; this.drag = [e.clientX, e.clientY]; this.moved = 0; return; } if (this.bike) return this.grip.down(e); touch.set(e.pointerId, [e.clientX, e.clientY, 0, e.timeStamp]); });
    addEventListener('pointermove', e => { if (!this.on) return; if (document.pointerLockElement == el) return this.turn(-clamp(e.movementX, -160, 160) * .0022, -clamp(e.movementY, -160, 160) * .0022); if (e.pointerType == 'mouse') { this.mouse = e.target == el ? [e.clientX, e.clientY] : null; if (this.drag && e.buttons) { const dx = e.clientX - this.drag[0], dy = e.clientY - this.drag[1]; this.moved += Math.abs(dx) + Math.abs(dy); this.turn(dx * .0034, dy * .0034);   // jako u panoramat: obraz se drží kurzoru
        this.drag = [e.clientX, e.clientY]; } return; } if (this.bike) return this.grip.move(e); const p = touch.get(e.pointerId); if (p) { this.turn(-(e.clientX - p[0]) * .0052, -(e.clientY - p[1]) * .0052); p[2] += Math.abs(e.clientX - p[0]) + Math.abs(e.clientY - p[1]); p[0] = e.clientX; p[1] = e.clientY; } });
    const end = e => { if (this.bike && e.pointerType != 'mouse') { touch.delete(e.pointerId); return this.grip.up(e); } const f = touch.get(e.pointerId); if (f && e.type == 'pointerup' && touch.size == 1 && f[2] < 10 && e.timeStamp - f[3] < 280 && this.on && !this.ride && !this.in && !this.joy[0] && !this.joy[1]) { const q = this.spot(e.clientX, e.clientY); if (q) this.head(q); }   // ťuknutí prstem dělá totéž co klik
      touch.delete(e.pointerId); if (e.type == 'pointerup' && e.pointerType == 'mouse' && !e.button && this.on && !this.ride && this.drag && this.moved < 6 && e.target == el && !document.pointerLockElement) { const q = this.spot(e.clientX, e.clientY); if (q) this.head(q); } this.drag = null; };
    el.addEventListener('wheel', e => { if (!this.on || this.ride) return; e.preventDefault(); const s = -Math.sign(e.deltaY) * Math.min(3, Math.abs(e.deltaY) * (e.deltaMode ? 24 : 1) * .03), g = this.goal || [this.x, this.y], q = [g[0] + Math.cos(this.yaw) * s, g[1] + Math.sin(this.yaw) * s]; if (Math.hypot(q[0] - this.x, q[1] - this.y) < 9) this.head(q); }, {passive: false}); addEventListener('pointerup', end); addEventListener('pointercancel', end);
    const mv = e => { const r = stick.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } const f = Math.max(0, Math.min(1, l) - .1) / .9 / Math.min(1, l || 1); this.joy = [x * f, y * f];   // malý pohyb palce kolem středu se nepočítá
      nub.style.transform = `translate(${x * R * .6}px,${y * R * .6}px)`; };
    stick.addEventListener('pointerdown', e => { stick.setPointerCapture(e.pointerId); mv(e); e.stopPropagation(); }); stick.addEventListener('pointermove', e => { if (stick.hasPointerCapture(e.pointerId)) mv(e); e.stopPropagation(); }); const z = () => { this.joy = [0, 0]; nub.style.transform = ''; }; stick.addEventListener('pointerup', z); stick.addEventListener('pointercancel', z); stick.addEventListener('lostpointercapture', z);
    $('board').onclick = () => { const b = this.can; if (this.ride) this.exit(); else if (b) { this.ride = b.id; this.yaw = b.h; this.pitch = 0; this.card(null); $('board').hidden = true; } };
  }
  // místo na zemi pod kurzorem; dům paprsek zastaví, cíl je pak těsně před ním
  spot(x, y) {
    const {origin: o, direction: d} = ray(this.cam, this.dom, x, y); let l = null;
    for (let t = 1; t < 90; t += t < 25 ? .25 : .6) { const X = o.x + d.x * t, Y = -(o.z + d.z * t), h = o.y + d.y * t - this.gz(X, Y) - .2; if (h > 0 && h < 9 && this.solid(X, Y, .05)[2] && !this.sqr.pass(X, Y, .05)) return l && h < 3 ? l : null; if (h <= 0) return this.wet(X, Y) ? null : [X, Y]; l = [X, Y]; }
    return null;
  }
  head(q) { this.goal = q; this.stuck = 0; this.gd = 1e9; }
  // nasedne na kolo nebo z něj sesedne
  // přes řídítka nebo zezadu na jezdce
  eyes() { this.first = !this.first; this.pitch = this.first ? -.05 : 0; $('view').textContent = this.first ? 'Zezadu' : FINE ? 'Přes řídítka' : 'Řídítka'; }
  cycle(on = !this.bike) { if (!this.on || this.ride || on == !!this.bike) return; this.goal = null; this.grip.clear(); this.menu(false); if (on) { this.bike = this.bk; this.bk.start(); this.pitch = -.05; if (!FINE) this.tip('Drž prst na obraze a šlapeš. Posunem do stran zatáčíš, dolů brzdíš.'); } else { this.bk.stop(); this.bike = null; this.pitch = .03; this.v = [0, 0]; } document.body.classList.toggle('ride', on); $('bike').textContent = on ? FINE ? 'Slézt z kola' : 'Slézt' : 'Na kolo'; this.mode(on ? 'bike' : 'walk'); }
  tip(t) { const h = $('hint'); h.textContent = t; h.hidden = false; clearTimeout(this.tt); this.tt = setTimeout(() => { h.hidden = true; }, 7000); }
  // vozidla kolem: auta, oba články autobusů a zaparkovaná auta
  *near(x, y) { const lv = z => z == null || Math.abs(z - this.h) < 3; for (const c of this.tr.cars) if (lv(c.box.z) && Math.abs(c.x - x) < 5 && Math.abs(c.y - y) < 5) yield [c.x, c.y, c.h, c.len / 2, .9]; for (const b of this.live()) for (const c of b.boxes || []) if (lv(c.z) && Math.abs(c.x - x) < 12 && Math.abs(c.y - y) < 12) yield [c.x, c.y, c.h, c.l / 2, 1.27]; yield* this.marks.near(x, y); if (this.yard) yield* this.yard.near(x, y); if (this.props) yield* this.props.near(x, y); for (const q of this.cars(x, y)) yield [q[0], q[1], q[2], q.box.l / 2 - .15, .88]; }
  // Mosty: zábradlí, plachty, táhla a oblouky nad mostovkou, pilíře a opěry pod ní. Rozměry stejné jako v bridges.js. null = tudy ne
  span(x, y, r) {
    const G = this.decks, h = this.h; for (const D of G.grid.get(Math.floor(x / 40) * 4096 + Math.floor(y / 40)) || []) {
      const [s, v, dx, dy] = G.loc(D, x, y), o = D.o; if (v < o[0] - 1 || v > o[1] + 1) continue; const [a, b] = G.span(D, clamp(v, o[0], o[1])); if (s < a - 1.4 || s > b + 1.4) continue;
      const top = G.top(D, clamp(s, a, b)), L = D.L, sp = D.sp, rail = D.k == 'rail', foot = D.k == 'foot', big = D.q > 1.2; let S = s, V = v; const out = (s0, v0, l, w) => { const p = S - s0, q = V - v0; if (l < .5 && w < .5) { const d = Math.hypot(p, q) || 1e-3, m = l + r * .7; if (d < m) { S = s0 + (p * .94 - q * .34) / d * m; V = v0 + (q * .94 + p * .34) / d * m; } return; }   /* sloup se obejde */
      const i = l + r - Math.abs(p), j = w + r - Math.abs(q); if (i <= 0 || j <= 0) return; if (j < i) V += Math.sign(q || 1) * j; else S += Math.sign(p || 1) * i; };
      if (Math.abs(h - top) < .6) {
        if (s < a || s > b) continue; const u = (s - a) / (b - a || 1);
        if (sp.sail) for (const q of [D.c[0] - .55, D.c[1] + .55]) out(a + (b - a) * .53, q, 31, .24);
        if (sp.up && D.c.length) for (const q of [Math.min(D.c[0] - .35, o[0] + 1.1), Math.max(D.c[1] + .35, o[1] - 1.1)]) { const [f, m] = sp.up, e = 1 - Math.sqrt(Math.max(0, 1 - 2.2 / f)); if (Math.min(u, 1 - u) < e / 2) out(u < .5 ? a + (b - a) * e / 4 : b - (b - a) * e / 4, q, (b - a) * e / 4, .22); else out(a + (b - a) * Math.round(u * m) / m, q, .13, .13); }
        if (L > 5 && D.q > .6 || L > 40 && D.q > .4) { const c = this.decks.loc(D, this.x, this.y)[1]; for (const g of [0, 1]) { const e = o[g] + (g ? -.12 : .12), n = g ? -1 : 1, side = (c - e) * n < 0 ? -1 : 1, z = e + n * side * r; if ((V - z) * n * side < 0 && Math.abs(V - e) < 1 && top - G.land(x - dy * (e + n * -1 - v), y + dx * (e + n * -1 - v)) > .6) V = z; } }
      } else if (h < top - 1) {
        if (s > a && s < b && v > o[0] && v < o[1]) { const g = G.land(x, y); if (top - g < 1.95 && top - g < top - G.land(this.x, this.y) - .001) return null; }
        if (big || L < 14) { const w = .9 * L / Math.max(L, 3); if (v > o[0] - r && v < o[1] + r && (s > a - w * .5 - r && s < a + w + r || s < b + w * .5 + r && s > b - w - r)) { const c = this.decks.loc(D, this.x, this.y); if (Math.min(Math.abs(s - a), Math.abs(s - b)) < Math.min(Math.abs(c[0] - a), Math.abs(c[0] - b)) - .001) return null; } }
        if (big && D.id != 72 && !D.t.includes('suspension')) { const W = o[1] - o[0], m = (o[0] + o[1]) / 2, k = clamp((G.span(D, o[1] - .1)[0] - G.span(D, o[0] + .1)[0]) / W, -.7, .7); for (const q of D.pier) if (Math.abs(q + (V - m) * k - S) < 3) { if (!foot && !rail && W > 9 && !sp.stone) { const n = Math.max(2, Math.round(W * .82 / 4.5)); for (let i = 0; i < n; i++) { const e = (i / (n - 1) - .5) * W * .82 * .86; out(q + e * k, m + e, .44, .44); } } else out(q + clamp(V - m, -W / 2, W / 2) * k, m, foot ? .32 : rail ? .9 : .55, (foot ? Math.min(W * .5, 1.6) : rail ? W * .8 : W * .82) / 2); } }
      }
      x += (S - s) * dx - (V - v) * dy; y += (S - s) * dy + (V - v) * dx;
    }
    return [x, y];
  }
  // kmeny stromů kolem kamery a sloupy lamp
  *poles(x, y) {
    for (const [, , s] of this.trunks?.() || []) { const dx = s[12] - x, dy = -s[14] - y; if (dx * dx + dy * dy < 4) yield [s[12], -s[14], Math.min(.42, Math.hypot(s[0], s[1], s[2]) * .03)]; }
    if (!this.lg) this.posts([]);
    const k = Math.floor(x / 20), j = Math.floor(y / 20); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const i of this.lg.get((k + a) * 4096 + j + b) || []) { const X = this.ps[i], Y = this.ps[i + 1]; if (Math.abs(X - x) + Math.abs(Y - y) < 1.5) yield [X, Y, .09]; }
  }

  // sloupy tam, kde opravdu stojí (lampPosts je odsouvá z vozovky), ne v bodech z dat; z těch platí jen lampy na náměstí
  posts(l) {
    const p = this.lamps, a = [], m = this.lg = new Map(); for (let i = 0; i < p.length; i += 2) if (Math.hypot(p[i] / 10 - 16, p[i + 1] / 10 + 22) < 85) a.push(p[i] / 10, p[i + 1] / 10); for (const q of l) a.push(q[0], q[1]);
    this.ps = Float32Array.from(a); for (let i = 0; i < a.length; i += 2) { const k = Math.floor(a[i] / 20) * 4096 + Math.floor(a[i + 1] / 20), q = m.get(k); q ? q.push(i) : m.set(k, [i]); }
  }

  // drobné věci (sloupek, koš, označník, cedule): obcházejí se jako kmeny, čelní náraz nezastaví
  *bits(x, y) { for (const l of [this.marks.near(x, y), this.yard?.near(x, y) || [], this.props?.near(x, y) || []]) for (const q of l) if (q[3] <= .5 && q[4] <= .5) yield [q[0], q[1], Math.max(q[3], q[4]) * .9]; }

  // za jízdy na telefonu jsou hledání, počasí, zvuk, čas a návrat na mapu pod tlačítkem Víc
  menu(v = !document.body.classList.contains('vic')) { document.body.classList.toggle('vic', v); $('vic').setAttribute('aria-expanded', v); }
  ring1() { if (!this.bike) return; this.rung = (this.rung || 0) + 1; this.snd.ring(); this.found?.('cink'); }
  // postaví kolo do pravého pruhu nejbližší ulice
  lane() {
    const b = this.gs.nearest(this.x, this.y, r => r[1] > 1 && r[1] < 8 && !r[9]); if (b[0] > 60 || Math.hypot(this.x - 16, this.y + 22) < 62) return; const {A, B, L, w} = b[1], h = Math.atan2(B[1] - A[1], B[0] - A[0]), o = w * .5;
    const p = this.nudge(...this.solid(A[0] + (B[0] - A[0]) * b[2] + Math.sin(h) * o, A[1] + (B[1] - A[1]) * b[2] - Math.cos(h) * o), .45); [this.x, this.y] = p; this.yaw = h; this.h = this.zat(this.x, this.y, h);
  }
  // krok s klouzáním: když to přímo nejde (voda, sráz, zeď pod mostem), zkusí to šikmo podél překážky
  step(dx, dy, r) {
    if (this.move(this.x + dx, this.y + dy, r)) return true; const s = this.sl || 1;
    for (const a of [.45, .9, 1.3]) for (const g of [s, -s]) { const c = Math.cos(a), q = Math.sin(a) * g; if (this.move(this.x + (dx * c - dy * q) * c, this.y + (dx * q + dy * c) * c, r)) { this.sl = g; return true; } }
    return false;
  }
  // krok na nové místo: odstrčí od domů a vozidel, kmen nebo sloup obejde po bližší straně; false, když tam nejde
  move(x, y, r) {
    const X = x, Y = y; for (const [px, py, w] of [...this.poles(x, y), ...this.bits(x, y)]) { const d = Math.hypot(x - px, y - py), m = w + r * .7; if (d < m) { const k = m / (d || 1e-3), nx = (x - px) / (d || 1), ny = (y - py) / (d || 1), t = (m - d) * .6 * (nx * (Y - this.y) < ny * (X - this.x) ? -1 : 1); x = px + (x - px) * k - ny * t; y = py + (y - py) * k + nx * t; } }
    for (let n = 0; n < 2; n++) { [x, y] = this.solid(x, y, r); const b = this.span(x, y, r); if (!b) return false; [x, y] = b; [x, y] = this.nudge(x, y, r); }
    if (this.wet(x, y) || Math.abs(this.gz(x, y) - this.gz(this.x, this.y)) > 1.1 && Math.hypot(x - this.x, y - this.y) < 1.5 || x < this.bounds[0] + 30 || x > this.bounds[1] - 30 || y < this.bounds[2] + 30 || y > this.bounds[3] - 30 || Math.hypot(x - X, y - Y) > 1.2 && !this.solid(this.x, this.y, .05)[2]) return false; this.x = x; this.y = y; return true;
  }
  // odstrčí od vozidel a pevných věcí
  nudge(x, y, r) { for (const [cx, cy, h, l, w] of this.near(x, y)) { if (l <= .5 && w <= .5) continue; const c = Math.cos(h), s = Math.sin(h), dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = -dx * s + dy * c, a = l + r - Math.abs(u), b = w + r - Math.abs(v); if (a <= 0 || b <= 0) continue; const e = Math.min(.15, l / 2, w / 2), R = r + e; if (a < R && b < R) { const i = R - a, j = R - b, d = Math.hypot(i, j); if (d < R) { const k = (R - d) / (d || 1), p = i * k * (Math.sign(u) || 1), t = j * k * (Math.sign(v) || 1); x += c * p - s * t; y += s * p + c * t; } continue; }   /* roh je zaoblený, kolo po něm sklouzne */
    if (b < a) { const t = Math.sign(v || 1) * b; x -= s * t; y += c * t; } else { const t = Math.sign(u || 1) * a; x += c * t; y += s * t; } } return [x, y]; }
  // odstup očí od zdí: kdo jde proti fasádě, zastaví se kousek před ní, kdo u ní stojí, od ní poodstoupí. V průchodech a úzkých uličkách se nic neděje
  room(dt) {
    const R = .85, p = this.solid(this.x, this.y, R); if (!p[2]) return; let dx = p[0] - this.x, dy = p[1] - this.y; const l = Math.hypot(dx, dy); if (l < .01 || l > .7) return; const q = this.solid(p[0], p[1], R - .03); if (Math.hypot(q[0] - p[0], q[1] - p[1]) > .05) return;
    const v = Math.hypot(...this.v); if (v > .3) { const c = this.v[0] / v, s = this.v[1] / v, a = this.solid(this.x + c * .9, this.y + s * .9, .38), n = (this.v[0] * dx + this.v[1] * dy) / l, g = clamp(Math.hypot(a[0] - this.x - c * .9, a[1] - this.y - s * .9) / .35, 0, 1), u = (dx * c + dy * s) * (1 - g), f = Math.min(0, n) * Math.min(1, l / .2) / l * g; this.v[0] -= dx * f; this.v[1] -= dy * f; dx -= c * u; dy -= s * u; }
    const f = 1 - Math.exp(-dt * 5); this.move(this.x + dx * f, this.y + dy * f, .38);
  }
  // výška pro oči: schod nebo obrubník se vyjde plynule, po přenesení jinam platí hned
  rise(a, b, dt, v) { const m = (1.3 + v * .5) * dt; return a == null || Math.abs(b - a) > 1.6 ? b : a + clamp((b - a) * (1 - Math.exp(-dt * 12)), -m, m); }
  // přílet z mapy: nejdřív nad místo, pak dolů do ulice, aby kamera neletěla skrz domy
  fall(dt) {
    const f = this.in, c = this.cam, k = Math.min(1, (f.u += Math.min(dt, .05)) / f.s), e = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, h = e(k / .7), v = e((k - .2) / .8), t = this.qt ||= new T.Quaternion(); t.copy(c.quaternion);
    c.position.set(f.p.x + (c.position.x - f.p.x) * h, f.p.y + (c.position.y - f.p.y) * v, f.p.z + (c.position.z - f.p.z) * h); c.quaternion.copy(f.q).slerp(t, e((k - .1) / .9)); { const z = this.bike ? this.bk.zf ?? 1 : 1; this.bk.zoom(f.z + (z - f.z) * e(k)); } this.body.visible = this.ring.visible = false; if (k >= 1) this.in = null;
  }
  // výška pod nohama: na mostě mostovka, pod mostem terén
  gz(x, y) { return this.zwalk(x, y, this.h); }
  deck(x, y) { const D = this.over(x, y); return D && this.gz(x, y) > this.zat(x, y) + .05 ? D : null; }
  // výška vozovky nebo chodníku nad terénem
  lift(x, y) { const D = this.deck(x, y); if (D) return D.k == 'foot' ? .13 : D.k == 'rail' ? .1 : .23; const w = this.gs.nearest(x, y, r => r[1] < 8 && !r[9]), e = w[1] ? w[0] - w[1].w : 9; return e < 0 ? .2 : e < 2.2 ? .27 : .12; }
  turn(a, b) { this.looked = this.t; this.yaw += a; this.pitch = clamp(this.pitch + b, -1.35, 1.3); }
  // stěny domů: poloha se odsune na nejbližší volné místo
  solid(x, y, r = .38) {
    const b = this.bld.b, B = this.bld, F = B.reach(); let hit = false;
    { const dx = x - FOUNT[0], dy = y - FOUNT[1], d = Math.hypot(dx, dy) || .1; if (d < 8.9) { x = FOUNT[0] + dx / d * 8.9; y = FOUNT[1] + dy / d * 8.9; hit = true; } }
    { const q = this.tree?.(x, y, r); if (q) { [x, y] = q; hit = true; } }   // vánoční strom a stánky
    const q = this.sqr.pass(x, y, r); if (q === true) return [x, y, hit]; if (q) return [...q, true]; { const p = this.gates.at(x, y, r); if (p) return p; }
    for (let pass = 0; pass < 3; pass++) {
      let best = null;
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of B.near.get(B.key(x + i * 100, y + j * 100)) || []) {
        if (b.base[q] > 220 || b.eave[q] - b.base[q] < 80) continue; const cx = b.c[q * 2] / 100, cy = b.c[q * 2 + 1] / 100; let o = B.RP[q]; const px = x - cx, py = y - cy; let ins = false, m = [1e9]; const n = b.rl[B.RI[q]]; if (px * px + py * py > (F[q] + r) ** 2) continue;
        for (let e = 0, f = n - 1; e < n; f = e++) { const ax = b.rp[(o + f) * 2] / 100, ay = b.rp[(o + f) * 2 + 1] / 100, bx = b.rp[(o + e) * 2] / 100, by = b.rp[(o + e) * 2 + 1] / 100; if (ay > py != by > py && px < (bx - ax) * (py - ay) / (by - ay) + ax) ins = !ins; const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1e-6, t = clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1), qx = ax + dx * t, qy = ay + dy * t, d = Math.hypot(px - qx, py - qy); if (d < m[0]) m = [d, qx, qy, dy / Math.sqrt(l), -dx / Math.sqrt(l)]; }
        // průchod podloubím a otevřeným dvorem (vnitřní obrys) je volný
        if (ins && b.nr[q] > 1) { let oo = o + n; for (let k = 1; k < b.nr[q]; k++) { const c = b.rl[B.RI[q] + k]; let h = false; for (let e = 0, f = c - 1; e < c; f = e++) { const ay = b.rp[(oo + f) * 2 + 1] / 100, by = b.rp[(oo + e) * 2 + 1] / 100, ax = b.rp[(oo + f) * 2] / 100, bx = b.rp[(oo + e) * 2] / 100; if (ay > py != by > py && px < (bx - ax) * (py - ay) / (by - ay) + ax) h = !h; } if (h) ins = false; oo += c; } if (!ins) continue; }
        const depth = ins ? m[0] + r : r - m[0]; if (depth > 0 && (!best || depth > best[0])) { let nx, ny; if (ins) { nx = m[3]; ny = m[4]; } else { nx = (px - m[1]) / (m[0] || 1); ny = (py - m[2]) / (m[0] || 1); } best = [depth, cx + m[1] + nx * (r + .005), cy + m[2] + ny * (r + .005)]; }
      }
      if (!best) break; hit = true; x = best[1]; y = best[2];
    }
    return [x, y, hit];
  }
  wet(x, y) { if (!this.water(x, y) || this.deck(x, y)) return false; if (this.over(x, y)) return this.gs.nearest(x, y, r => r[1] < 9 && !r[9])[0] > 5; for (const e of this.tr.near(x, y)) if (this.tr.proj(e, x, y)[0] < 5) return false; return !this.paths(x, y) && this.gs.nearest(x, y, r => r[1] == 8)[0] > 1.6; }
  // from: přiletí z místa, kde je kamera nad mapou
  enter(x, y, from) {
    const C = this.cam, f0 = Math.tan(C.fov * Math.PI / 360); this.in = from && !this.calm ? {p: C.position.clone(), q: C.quaternion.clone(), u: 0} : null; this.ey = null; this.joy = [0, 0];
    this.on = true; this.ride = null; document.body.classList.add('walk'); this.to(x, y); this.body.visible = true; this.goal = this.mouse = null; document.activeElement?.blur?.(); this.mode('walk'); this.ctl.enabled = false; this.cam.near = .12; this.resize(); this.card(null); if (this.in) { this.in.z = Math.tan(C.fov * Math.PI / 360) / f0; this.in.s = clamp(1.1 + Math.log2(Math.max(1, Math.hypot(C.position.x - this.x, C.position.y - this.h, C.position.z + this.y) / 60)) * .3, 1.1, 2.4); }
    if (!this.seen && !FINE) { this.seen = 1; const h = $('hint'); h.textContent = 'Kolečkem vlevo jdeš, tažením po obraze se rozhlížíš.'; h.hidden = false; setTimeout(() => { h.hidden = true; }, 9000); }
  }
  // postaví postavu na chodník u nejbližší ulice, čelem podél ní
  to(x, y) {
    this.ride = null; const b = this.gs.nearest(x, y, r => r[1] > 1 && !r[9]);
    if (b[0] < 200) { const {A, B, L, w, r} = b[1], h = Math.atan2(B[1] - A[1], B[0] - A[0]); this.yaw = h; if (b[0] < 45) { const o = r[1] > 7 ? .6 : w + 1.1; x = A[0] + (B[0] - A[0]) * b[2] + Math.sin(h) * o; y = A[1] + (B[1] - A[1]) * b[2] - Math.cos(h) * o; } }
    // uprostřed náměstí je kašna: postaví se před ni s výhledem na Černou věž
    if (Math.hypot(x - FOUNT[0], y - FOUNT[1]) < 17) { x = FOUNT[0] - 17; y = FOUNT[1] - 17; this.yaw = .72; }
    [this.x, this.y] = this.solid(x, y); this.pitch = .03; this.h = this.zat(this.x, this.y, this.yaw); this.v = [0, 0];
  }
  // postaví se k označníku čelem k tabuli s odjezdy
  toStop(q) { const c = Math.cos(q.h), s = Math.sin(q.h); [this.x, this.y] = this.solid(q.x - c * 3.4 + s * .5, q.y - s * 3.4 - c * .5); this.yaw = Math.atan2(q.y - this.y - s * .5, q.x - this.x - c * .5); this.h = this.zat(this.x, this.y); this.pitch = .02; }
  leave() { if (!this.on) return; this.cycle(false); this.on = false; this.joy = [0, 0]; if (this.in) { this.in = null; this.bk.zoom(1); } this.ride = null; this.auto = null; document.exitPointerLock?.(); document.body.classList.remove('walk'); this.body.visible = this.ring.visible = false; this.mode('map'); for (const b of this.boards) { b.g.visible = false; b.k = -1; } this.ctl.enabled = true; this.cam.near = 1.5; this.resize(); this.card(null); $('board').hidden = $('hint').hidden = true; this.back([this.x, this.y, this.yaw]); }
  exit() { const b = this.live().find(b => b.id == this.ride); this.ride = null; if (b) { this.x = b.x + Math.sin(b.h) * 2.4 + Math.cos(b.h) * 2; this.y = b.y - Math.cos(b.h) * 2.4 + Math.sin(b.h) * 2; [this.x, this.y] = this.solid(this.x, this.y); this.h = this.zat(this.x, this.y, b.h); } }
  update(dt, p) {
    const k = this.keys, cam = this.cam, tgt = this.ctl.target; this.t = (this.t || 0) + dt; let eye = 1.68, roll = 0, side = 0; if (this.ride || this.bike) this.lf = .27;
    if (this.ride) {
      const b = this.live().find(b => b.id == this.ride); if (!b) this.exit(); else { const d = Math.atan2(Math.sin(b.h - (this.rh ?? b.h)), Math.cos(b.h - (this.rh ?? b.h))); this.yaw += d; this.rh = b.h; const f = this.busAt(b), o = -.62; this.x = f[0] + Math.sin(f[2]) * -o; this.y = f[1] - Math.cos(f[2]) * -o; this.h = this.zat(f[0], f[1], f[2]); eye = 2.35 + Math.sin(this.t * 9) * .004 * Math.min(1, b.v / 5); }
    } else {
      this.rh = null; if (this.bike) { this.grip.step(); if (this.joy[0] || this.joy[1]) this.goal = null; if (k.a || k.d || k.arrowleft || k.arrowright) this.goal = null; this.bk.update(dt, {go: clamp((k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0) - this.joy[1] * 1.2, -1, 1), side: clamp((k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0) + this.joy[0] * (.45 + .55 * Math.abs(this.joy[0])), -1, 1), fast: k.shift ? 1 : clamp((-this.joy[1] - .8) * 6, 0, 1), up: k.x, back: k.c}); }
      const fw = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0) - this.joy[1], sd = (k.d ? 1 : 0) - (k.a ? 1 : 0) + this.joy[0], rot = (k.arrowleft || k.q ? 1 : 0) - (k.arrowright ? 1 : 0); if (!this.bike) this.yaw += rot * dt * 1.9; const l = Math.max(1, Math.hypot(fw, sd)), jl = Math.hypot(...this.joy), sp = k.shift ? 7.5 : 2.7 + 1.9 * clamp((jl - .75) * 5, 0, 1), c = Math.cos(this.yaw), s = Math.sin(this.yaw); let wx = (c * fw + s * sd) / l * sp, wy = (s * fw - c * sd) / l * sp; if (jl) this.goal = null; if (this.goal && !this.bike) { const dx = this.goal[0] - this.x, dy = this.goal[1] - this.y, d = Math.hypot(dx, dy); if (d < this.gd - .02) { this.gd = d; this.stuck = 0; } else this.stuck += dt; if (d < .25 || this.stuck > .6) this.goal = null; else { const v = Math.min(k.shift ? 7.5 : d > 18 ? 5.5 : 3.2, d * 3 + .5); wx = dx / d * v; wy = dy / d * v; } } const a = 1 - Math.exp(-dt * (Math.hypot(wx, wy) > Math.hypot(...this.v) ? 6 : 10)); this.v[0] += (wx - this.v[0]) * a; this.v[1] += (wy - this.v[1]) * a;
      if (!this.bike) this.room(dt);
      const n = this.bike ? 0 : Math.ceil(Math.hypot(...this.v) * dt / .25) || 1; if (!this.bike) { const x0 = this.x, y0 = this.y; for (let i = 0; i < n; i++) if (!this.step(this.v[0] * dt / n, this.v[1] * dt / n, .38)) break; if (dt > 0) { const q = Math.hypot(this.x - x0, this.y - y0) / dt, v = Math.hypot(...this.v), b = 1 - Math.exp(-dt * 12); if (q < v) { const f = 1 + (Math.max(q, .4) / v - 1) * b; if (f < 1) { this.v[0] *= f; this.v[1] *= f; } } } }
      if (!this.bike) { const g = this.gz(this.x, this.y); this.h += (g - this.h) * Math.min(1, dt * 12); const v = Math.hypot(...this.v); { const o = this.bob; this.bob += v * dt * (v > 5 ? 2.1 : 2.5); if (Math.floor(o / Math.PI) != Math.floor(this.bob / Math.PI)) this.snd.step(Math.min(1.4, v / 3)); } if (!this.calm) { const f = Math.min(1, v / 2.5); eye -= Math.cos(this.bob * 2) * (.017 + .013 * clamp((v - 3) / 4, 0, 1)) * f; eye += Math.sin(this.t * 1.4) * .003 * (1 - f); side = Math.sin(this.bob) * .014 * f; const w = (this.v[0] * s - this.v[1] * c) * .0035; this.tilt = (this.tilt || 0) + (w - (this.tilt || 0)) * Math.min(1, dt * 6); roll = this.tilt + Math.sin(this.bob) * .0018 * f; } this.lf = (this.lf ?? .27) + (this.lift(this.x, this.y) - (this.lf ?? .27)) * Math.min(1, dt * 9); }
    }
    { const g = this.h + this.lf; this.ey = this.ride || Math.hypot(this.x - (this.ox ?? 1e9), this.y - this.oy) > 3 ? g : this.rise(this.ey, g, dt, Math.hypot(...this.v)); this.ox = this.x; this.oy = this.y; }
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch); cam.position.set(this.x + sy * side, this.ey + eye, -(this.y - cy * side)); tgt.set(this.x + cy * cp * 24, cam.position.y + Math.sin(this.pitch) * 24, -(this.y + sy * cp * 24)); cam.up.set(sy * roll, 1, cy * roll); cam.lookAt(tgt); cam.up.set(0, 1, 0); tgt.y = this.h + 1.5; if (this.bike) this.bk.view(cam, tgt, dt);
    { const g = this.goal || (this.mouse && !this.ride && !this.drag && !document.pointerLockElement ? this.spot(...this.mouse) : null); this.ring.visible = !!g && !this.ride; if (g) { const w = this.gs.nearest(g[0], g[1], r => r[1] < 8), e = w[1] ? w[0] - w[1].w : 9; this.ring.position.set(g[0], this.gz(g[0], g[1]) + (e > 0 && e < 2.3 ? .3 : .24), -g[1]); this.ring.scale.setScalar(clamp(Math.hypot(g[0] - this.x, g[1] - this.y) / 9, 1, 3.5)); this.ring.material.opacity = this.goal ? 1 : .6; } this.dom.style.cursor = this.drag ? 'grabbing' : ''; }
    this.body.visible = !this.ride && !this.bike; this.body.position.set(this.x, this.ey, -this.y); this.body.rotation.y = this.yaw - Math.PI / 2; const sw = Math.sin(this.bob) * Math.min(.55, Math.hypot(...this.v) * .2); this.legs[0].rotation.x = sw; this.legs[1].rotation.x = -sw;
    if (this.in) this.fall(dt);
    if ((this.n = (this.n || 0) + 1) % 12 == 1) this.hud(p); if (this.n % 4 == 2) this.map?.draw(this.x, this.y, this.yaw);
  }
  // překážka pro řidiče, když postava stojí ve vozovce
  block() { if (!this.on || this.ride) return []; if (this.bike) { const b = this.me ||= {len: 2, ped: 1, rider: 1}, B = b.box ||= {l: 1.9, w: .8, o: b}; b.boxes = [B]; B.x = b.x = this.x; B.y = b.y = this.y; B.h = b.h = this.bk.h; b.v = Math.max(0, this.bk.v); let m = 9; for (const e of this.tr.near(b.x, b.y)) m = Math.min(m, this.tr.proj(e, b.x, b.y)[0] - e.hw); b.off = m > .2; return m < 6 ? [b] : []; } const o = []; for (const e of this.tr.near(this.x, this.y)) { const q = this.tr.proj(e, this.x, this.y); if (q[0] < (e.one ? e.lanes * 1.6 : 3.1) && !o.some(b => Math.cos(b.h - q[2]) > .9)) o.push({x: this.x, y: this.y, h: q[2], v: 0, len: 1, ped: 1}); } for (const b of o) { b.box = {x: b.x, y: b.y, h: b.h, l: 2.4, w: 2.2, o: b}; b.boxes = [b.box]; } return o; }
  hud(p) {
    const P = this.mhd.plat, near = P.map(q => [Math.hypot(q.x - this.x, q.y - this.y), q]).filter(a => a[0] < 110 && a[1].lines.size).sort((a, b) => a[0] - b[0]);
    // ulice, na které postava stojí
    const b = this.gs.nearest(this.x, this.y, r => r[2] >= 0), nm = this.place(this.x, this.y) || (b[0] < 18 ? this.names[b[1].r[2]] : ''); if (nm) this.street = nm; else if (b[0] > 45) this.street = ''; const sh = this.ride ? null : this.places.near(this.x, this.y, 9), q = sh && this.places.state(sh, p); { const c = this.ride || !this.street || sh ? '' : this.map?.corner(this.x, this.y, this.street); $('street').textContent = this.ride ? '' : this.street + (this.bike && !this.first ? (this.street ? ', ' : '') + Math.round(Math.abs(this.bk.v) * 3.6) + ' km/h' : ''); if (!sh) this.cor = c ? 'poblíž: ' + c : ''; } $('shop').textContent = sh ? sh.n + (q.open == null ? '' : ', ' + q.txt) : this.cor; this.finds?.step(this, p);
    this.boards.forEach((d, i) => { const q = near[i]; d.g.visible = !!q && !this.ride; if (!q) { d.k = -1; return; } this.draw(d, q[1], p); });
    // karta s odjezdy u nejbližší zastávky
    if (this.ride) { const r = this.live().find(b => b.id == this.ride); if (r) { if (this.auto != 'r') { this.auto = 'r'; this.card({bus: r.id}); } $('bike').hidden = true; const bt = $('board'); bt.hidden = !r.stand; bt.textContent = 'Vystoupit'; } return; }
    const n = near[0]; if (!FINE && this.bike && this.bk.v > 1.5) { if (this.auto != null) { this.auto = null; this.card(null); } }   // za jízdy na telefonu by karta odjezdů zakryla výhled
    else if (Math.hypot(this.x - 1075, this.y + 80) < 75 && !(n && n[0] < 14)) { if (this.auto !== 's') { this.auto = 's'; this.card({station: 1}); } } else if (n && n[0] < 22) { if (this.auto !== n[1].i) { this.auto = n[1].i; this.card({stop: this.mhd.names.get(n[1].n), k: n[1].i}); } } else if (this.auto != null && (!n || n[0] > 32)) { this.auto = null; this.card(null); }
    $('bike').hidden = false; let can = null; if (!this.bike) for (const b of this.live()) if (b.stand) { const dx = this.x - b.x, dy = this.y - b.y, u = dx * Math.cos(b.h) + dy * Math.sin(b.h), w = dx * Math.sin(b.h) - dy * Math.cos(b.h); if (Math.abs(u) < b.len * .62 && w > 0 && w < 6) can = b; } if (this.bike) can = null; this.can = can; const bt = $('board'); bt.hidden = !can; if (can) bt.textContent = `Nastoupit do ${can.l.line} směr ${can.l.to}` + (this.mobile ? '' : ' (E)');
  }
  draw(d, q, p) {
    const m = p.s / 60, s = q.i + '|' + Math.floor(p.s / 15) + '|' + p.d; if (d.s == s) return; d.s = s; d.k = q.i; const led = q.f & 2, L = this.mhd.next([q.i], p, 5), c = d.cv.getContext('2d');
    c.fillStyle = led ? '#0b0c0d' : '#f6f3ea'; c.fillRect(0, 0, 512, 320); c.fillStyle = '#c8202b'; c.fillRect(0, 0, 512, 54); c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '700 30px Overpass,system-ui,sans-serif'; const fit = (t, w) => { if (c.measureText(t).width <= w) return t; while (t && c.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; }; c.fillText(fit(q.n, 390), 14, 30); c.textAlign = 'right'; c.fillText(hm(m), 500, 30); c.textAlign = 'left'; const ink = led ? '#ffb43a' : '#1d1a17';
    L.forEach(([t, l], i) => { const y = 82 + i * 46, w = Math.floor(t - m); c.font = '800 32px Overpass,system-ui,sans-serif'; if (led) c.fillStyle = ink; else { c.fillStyle = l.kind == 'T' ? '#c8202b' : '#2f6fb5'; c.fillRect(12, y - 19, 58, 38); c.fillStyle = '#fff'; } c.textAlign = 'center'; c.fillText(l.line, 41, y + 2); c.textAlign = 'left'; c.fillStyle = ink; c.font = '600 28px Overpass,system-ui,sans-serif'; c.fillText(fit(l.to, 290), 84, y + 2); c.textAlign = 'right'; c.font = '800 30px Overpass,system-ui,sans-serif'; c.fillText(w < 1 ? 'teď' : w < 60 ? w + ' min' : hm(t), 500, y + 2); c.textAlign = 'left'; });
    if (!L.length) { c.fillStyle = ink; c.font = '600 28px Overpass,system-ui,sans-serif'; c.fillText('Teď odsud nic nejede', 16, 100); } c.fillStyle = led ? '#8a8a86' : '#6d665e'; c.font = '500 19px Overpass,system-ui,sans-serif'; c.fillText('podle jízdního řádu', 14, 304); d.t.needsUpdate = true;
    const h = q.h, [o, z, k, t = k] = q.bd || [.57, 1.8, .8]; d.g.position.set(q.x + Math.sin(h) * o, this.zat(q.x, q.y) + z, -(q.y - Math.cos(h) * o)); d.g.scale.set(k, k, t); d.g.rotation.y = h + Math.PI / 2; d.m.color.setScalar(led ? 1 : clamp(1 - this.U.night.value * .45, .5, 1) * .92);
  }
}
