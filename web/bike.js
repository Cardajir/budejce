// Kolo při procházce: jízda, kamera za jezdcem a obrys, před kterým brzdí auta. Jezdce kreslí figures.js pózou POSE.ride.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {bikeFrame, bikeCrank} from './props.js';
import {FINE} from './controls.js';
import {Cockpit} from './cockpit.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), turn = a => Math.atan2(Math.sin(a), Math.cos(a));

export class Bike {
  constructor(w) {
    this.w = w; this.v = this.lean = this.st = this.ph = this.idle = this.go = this.sl = this.ac = this.jolt = this.roll = 0; this.D = 4.4; const m = w.patch(w.std({vertexColors: true, metalness: .1}), {k: 'bkr', c: 'xR=.35;if(diffuseColor.g>.9)diffuseColor.rgb=vec3(.42,.018,.014);xE=diffuseColor.rgb*lampL(.6)*1.2;'});
    this.g = new T.Group(); this.f = new T.Mesh(bikeFrame(), m); this.k = new T.Mesh(bikeCrank(), m); this.k.position.set(0, .3, -.06); this.f.castShadow = this.k.castShadow = true; this.g.add(this.f, this.k); this.g.visible = false; this.g.rotation.order = 'YXZ'; w.scene.add(this.g); this.at = new T.Vector3(); this.cam = null; this.pit = null;
  }
  start() { this.up = null; this.sm = [0, 0]; this.hp = this.hv = this.wh = this.wt = this.bk = 0; this.h = this.w.yaw; this.v = this.lean = this.st = this.go = this.sl = this.ac = this.jolt = this.roll = 0; this.g.visible = true; this.cam = null; this.D = 4.4; }
  stop() { this.g.visible = false; this.w.rider(null); this.zoom(1); }
  // za jízdy se záběr trochu rozevře
  zoom(z) { const c = this.w.cam; if (Math.abs(c.zoom - z) > .0008) { c.zoom = z; c.updateProjectionMatrix(); } }
  // i: {go -1 až 1, side -1 až 1, fast}
  update(dt, i) {
    const w = this.w; let {go, side} = i, max = 5.6 + 3.4 * i.fast;
    if (w.goal) { const dx = w.goal[0] - w.x, dy = w.goal[1] - w.y, d = Math.hypot(dx, dy), a = turn(Math.atan2(dy, dx) - this.h); if (d < w.gd - .03) { w.gd = d; w.stuck = 0; } else w.stuck += dt; if (d < 1.1 || w.stuck > 2.5) { w.goal = null; go = this.v > .4 ? -1 : 0; } else { side = clamp(-a * 2.2, -1, 1); const want = Math.min(max, .9 + d * .55, Math.abs(a) > .5 ? 1.6 : 9); go = this.v < want ? 1 : this.v > want + .5 ? -1 : 0; } }
    // stoupání zpomaluje, z kopce kolo zrychlí
    // síla do pedálů i do brzd nabíhá, první záběr je pomalejší
    this.go += (go - this.go) * (1 - Math.exp(-dt * (go < 0 ? 9 : go ? 4 : 7))); const v0 = this.v, c = Math.cos(this.h), s = Math.sin(this.h), gr = clamp((w.gz(w.x + c * 2, w.y + s * 2) - w.gz(w.x - c * 2, w.y - s * 2)) / 4, -.3, .3), slope = this.sl += (gr - this.sl) * (1 - Math.exp(-dt * 7)); if (go > 0) this.v += (this.v < max ? 1 - Math.max(0, this.v) / max : 0) * 3.8 * Math.max(0, this.go) * dt; else if (go < 0) this.v = this.v > 0 ? Math.max(0, this.v + 5.5 * Math.min(0, this.go) * dt) : Math.max(-1.1, this.v - 1.2 * dt); else if (this.v < 0) this.v = Math.min(0, this.v + 3 * dt);
    if (this.v > 0) this.v = Math.max(0, this.v - (.12 + .012 * this.v * this.v + clamp(slope, -.12, .12) * 4) * dt);
    this.st += (side - this.st) * (1 - Math.exp(-dt * (Math.abs(side) > Math.abs(this.st) ? 5 : 8))); const rate = this.st * (Math.abs(this.v) < .3 ? 1.1 : Math.sign(this.v) * Math.min(1.7, 3.4 / Math.max(1, Math.abs(this.v)) + .25)); this.h = turn(this.h - rate * dt); if (w.first) w.yaw = turn(w.yaw - rate * dt);
    this.lean += (clamp(Math.atan(this.v * rate / 9.8), -.42, .42) - this.lean) * (1 - Math.exp(-dt * 5)); const C = Math.cos(this.h), S = Math.sin(this.h), n = Math.ceil(Math.abs(this.v) * dt / .2) || 1, x0 = w.x, y0 = w.y; for (let q = 0; q < n; q++) if (!w.step(C * this.v * dt / n, S * this.v * dt / n, .45)) { this.v *= Math.exp(-dt * 25); break; }
    // přední kolo je kus před jezdcem: do zdi ani do auta nesmí vjet, o zeď se stočí podél ní
    if (this.v >= 0) { const X = w.x + C * .62, Y = w.y + S * .62, a = w.solid(X, Y, .3), q = w.nudge(a[0], a[1], .3), dx = q[0] - X, dy = q[1] - Y, l = Math.hypot(dx, dy); if (l > .002 && l < 1) { const u = Math.min(1, .2 / l), t = clamp((dy * C - dx * S) / .62, -1, 1) * (1 - Math.exp(-dt * 9)); w.move(w.x + dx * u, w.y + dy * u, .45); this.h = turn(this.h + t); if (w.first) w.yaw = turn(w.yaw + t); } }
    if (dt > 0) { const f = 1 - Math.exp(-dt * 7), q = this.sm; q[0] += ((w.x - x0) / dt - q[0]) * f; q[1] += ((w.y - y0) / dt - q[1]) * f; }   // vyhlazený skutečný pohyb, v koutě kolo neškube ze strany na stranu
    // náraz do zdi nebo auta kolo zastaví, podél překážky se jede dál
    if (dt > 0) { const got = ((w.x - x0) * C + (w.y - y0) * S) / dt; if (Math.abs(got) < Math.abs(this.v) - .15) { const [mx, my] = this.sm, m = Math.hypot(mx, my), a = m > .25 ? turn(Math.atan2(my, mx) - this.h) : 9; this.v += ((Math.abs(a) < 1.3 ? Math.sign(this.v) * m : got) - this.v) * (1 - Math.exp(-dt * 10));
      // řídítka se srovnají podél zdi, takže kolo po ní sklouzne a jede dál
      if (this.v > 0 && Math.abs(a) < 1.3) { const q = a * (1 - Math.exp(-dt * 5)); this.h = turn(this.h + q); if (w.first) w.yaw = turn(w.yaw + q); } } this.ac += ((this.v - v0) / dt - this.ac) * (1 - Math.exp(-dt * 6)); }
    w.h += (w.gz(w.x, w.y) - w.h) * Math.min(1, dt * 12); if (go > 0) this.ph += dt * (.35 + this.v * .19); this.idle = go > 0 ? 0 : this.idle + dt;
    const up = w.h + w.lift(w.x, w.y); this.up = w.rise(this.up, up, dt, Math.abs(this.v)); if (this.hv || this.hp > 0) { this.hp += this.hv * dt; this.hv -= 9.8 * dt; if (this.hp <= 0) { this.jar = Math.min(1, -this.hv / 3); this.hp = this.hv = 0; } } this.jar = (this.jar || 0) * Math.exp(-dt * 9);
    { const a = i.up && this.v > 1.5 && !this.hp ? .42 : 0; this.wh += (a - this.wh) * (1 - Math.exp(-dt * (a ? 4 : 7))); if (this.wh > .3) { if ((this.wt += dt) > 3) w.found?.('zadni'); } else this.wt = 0; } this.bk += ((i.back ? 1 : 0) - this.bk) * (1 - Math.exp(-dt * 14)); this.shake(dt, go); this.g.position.set(w.x, this.up + this.hp + Math.sin(this.wh) * .5, -w.y); this.g.rotation.set(-Math.atan(slope) - this.wh - clamp(this.hv, -2, 2) * .05, this.h + Math.PI / 2, this.lean + this.roll); this.k.rotation.x = this.ph * 2 * Math.PI; this.g.updateMatrixWorld(); w.rider({m: this.g.matrixWorld, ph: this.ph, own: w.first});
    if (w.first && !this.pit) this.g.add((this.pit = new Cockpit(w)).g); this.pit?.update(w.first, this.v, this.st, w.t);
    // kamera se vrací za jezdce, dokud se člověk sám nerozhlíží
    if (!w.drag && w.t - (w.looked || -9) > 1.4 && Math.abs(this.v) > .5) { w.yaw += turn(this.h - (w.calm || w.first ? 0 : rate * .22) - w.yaw) * (1 - Math.exp(-dt * 2.6)); w.pitch += ((w.first ? -.05 : 0) - w.pitch) * (1 - Math.exp(-dt * 1.2)); }
  }
  // poskočí, když jede a stojí na zemi
  hop() { if (this.hp || this.hv) return; this.hv = 2.5; if (this.v > 2) this.w.found?.('hop'); }
  // jemné pohyby: kolébání při šlapání, drobné otřesy podle rychlosti, předklon při brzdění
  shake(dt, go) {
    if (this.w.calm) { this.roll = this.jolt = 0; return; } const v = Math.abs(this.v), t = this.w.t, e = Math.max(0, this.go) * clamp(1.3 - v / 6, .15, 1) * Math.min(1, v), a = this.ph * 2 * Math.PI;
    this.roll += ((go > 0 ? Math.sin(a) * .028 * e : 0) - this.roll) * Math.min(1, dt * 12); this.jolt = (Math.sin(t * 23) * .5 + Math.sin(t * 37 + 1) * .3 + Math.sin(t * 11.3) * .6) * .0022 * Math.min(1, v / 6) + Math.sin(a * 2) * .004 * e;
  }
  view(cam, tgt, dt) {
    const w = this.w, dip = w.calm ? 0 : clamp(this.ac, -4, 2) * .008; const wide = w.first ? w.cam.aspect < .8 ? .86 : .78 : 1, zt = wide * (w.calm ? 1 : 1 - .06 * clamp((Math.abs(this.v) - 2) / 7, 0, 1)); this.zf = this.zf == null || this.fst != w.first ? zt : this.zf + (zt - this.zf) * Math.min(1, dt * 2); this.fst = w.first; this.zoom(this.zf); const yw = w.yaw + (this.bk > .003 ? this.bk * Math.PI : 0), c = Math.cos(yw), s = Math.sin(yw); if (w.first) { const pt = w.pitch + (w.cam.aspect < .8 ? -.13 : -.09) + dip + this.wh * .55 - (this.jar || 0) * .03, e = Math.cos(pt); cam.position.set(0, 1.5 + this.jolt - (this.jar || 0) * .03, -.42).applyMatrix4(this.g.matrixWorld); tgt.set(cam.position.x + c * e * 24, cam.position.y + Math.sin(pt) * 24, cam.position.z - s * e * 24); cam.up.set(0, 3, 0).add(this.at.set(0, 1, 0).transformDirection(this.g.matrixWorld)).normalize(); cam.lookAt(tgt); cam.up.set(0, 1, 0); return; }
    const el = clamp(.2 - w.pitch, -.12, 1.25), ce = Math.cos(el); let D = 4.4; for (let t = .6; t <= 4.6; t += .4) { const x = w.x - c * ce * t, y = w.y - s * ce * t; if (w.solid(x, y, .3)[2] && w.sqr.pass(x, y, .3) !== true && Math.hypot(x - 16, y + 22) > 9) { D = Math.max(.9, t - .5); break; } } if (!w.calm) D += clamp(this.ac, -3, 2) * .12; D = Math.max(.9, D); this.D = Math.min(this.D, D + .35); this.D += (D - this.D) * Math.min(1, dt * (D < this.D - .4 ? 16 : 2));
    const o = this.at.set(w.x, this.up + 1.35, -w.y); cam.position.set(o.x - c * ce * this.D, o.y + Math.sin(el) * this.D, o.z + s * ce * this.D); const g = w.gz(cam.position.x, -cam.position.z) + .5; if (cam.position.y < g) cam.position.y = g; tgt.set(o.x + c * 1.5, o.y + .1 + this.jolt, o.z - s * 1.5); const rl = w.calm ? 0 : this.lean * .16; cam.up.set(s * rl, 1, c * rl); cam.lookAt(tgt); cam.up.set(0, 1, 0); tgt.set(w.x + c * 20, w.h + 1.5, -(w.y + s * 20));
  }
}
