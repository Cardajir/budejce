// Kolo při procházce: jízda, kamera za jezdcem a obrys, před kterým brzdí auta. Jezdce kreslí figures.js pózou POSE.ride.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {bikeFrame, bikeCrank} from './props.js';
import {FINE} from './controls.js';
import {Cockpit} from './cockpit.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), turn = a => Math.atan2(Math.sin(a), Math.cos(a));

export class Bike {
  constructor(w) {
    this.w = w; this.v = this.lean = this.st = this.ph = this.idle = 0; this.D = 4.4; const m = w.patch(w.std({vertexColors: true, metalness: .1}), {k: 'bkr', c: 'xR=.35;if(diffuseColor.g>.9)diffuseColor.rgb=vec3(.42,.018,.014);xE=diffuseColor.rgb*lampL(.6)*1.2;'});
    this.g = new T.Group(); this.f = new T.Mesh(bikeFrame(), m); this.k = new T.Mesh(bikeCrank(), m); this.k.position.set(0, .3, -.06); this.f.castShadow = this.k.castShadow = true; this.g.add(this.f, this.k); this.g.visible = false; this.g.rotation.order = 'YXZ'; w.scene.add(this.g); this.at = new T.Vector3(); this.cam = null; this.pit = null;
  }
  start() { this.h = this.w.yaw; this.v = this.lean = this.st = 0; this.g.visible = true; this.cam = null; this.D = 4.4; }
  stop() { this.g.visible = false; this.w.rider(null); }
  // i: {go -1 až 1, side -1 až 1, fast}
  update(dt, i) {
    const w = this.w; let {go, side} = i, max = i.fast ? 9 : 5.6;
    if (w.goal) { const dx = w.goal[0] - w.x, dy = w.goal[1] - w.y, d = Math.hypot(dx, dy), a = turn(Math.atan2(dy, dx) - this.h); if (d < w.gd - .03) { w.gd = d; w.stuck = 0; } else w.stuck += dt; if (d < 1.1 || w.stuck > 2.5) { w.goal = null; go = this.v > .4 ? -1 : 0; } else { side = clamp(-a * 2.2, -1, 1); const want = Math.min(max, .9 + d * .55, Math.abs(a) > .5 ? 1.6 : 9); go = this.v < want ? 1 : this.v > want + .5 ? -1 : 0; } }
    // stoupání zpomaluje, z kopce kolo zrychlí
    const c = Math.cos(this.h), s = Math.sin(this.h), slope = (w.zat(w.x + c * 2, w.y + s * 2) - w.zat(w.x - c * 2, w.y - s * 2)) / 4; if (go > 0) this.v += Math.max(0, 1 - this.v / max) * 2.6 * go * dt; else if (go < 0) this.v = this.v > 0 ? Math.max(0, this.v - 5 * dt) : Math.max(-1.1, this.v - 1.2 * dt); else if (this.v < 0) this.v = Math.min(0, this.v + 3 * dt);
    if (this.v > 0) this.v = Math.max(0, this.v - (.12 + .012 * this.v * this.v + clamp(slope, -.12, .12) * 4) * dt);
    this.st += (side - this.st) * (1 - Math.exp(-dt * 7)); const rate = this.st * (Math.abs(this.v) < .3 ? 1.1 : Math.sign(this.v) * Math.min(1.7, 3.4 / Math.max(1, Math.abs(this.v)) + .25)); this.h = turn(this.h - rate * dt); if (w.first) w.yaw = turn(w.yaw - rate * dt);
    this.lean += (clamp(Math.atan(this.v * rate / 9.8), -.42, .42) - this.lean) * (1 - Math.exp(-dt * 8)); const C = Math.cos(this.h), S = Math.sin(this.h), n = Math.ceil(Math.abs(this.v) * dt / .2) || 1, x0 = w.x, y0 = w.y; for (let q = 0; q < n; q++) if (!w.move(w.x + C * this.v * dt / n, w.y + S * this.v * dt / n, .45)) { this.v *= .2; break; }
    // náraz do zdi nebo auta kolo zastaví, podél překážky se jede dál
    if (dt > 0) { const got = ((w.x - x0) * C + (w.y - y0) * S) / dt; if (Math.abs(got) < Math.abs(this.v) - .3) this.v += (got - this.v) * Math.min(1, dt * 14); }
    w.h += (w.zat(w.x, w.y) - w.h) * Math.min(1, dt * 12); if (go > 0) this.ph += dt * (.35 + this.v * .19); this.idle = go > 0 ? 0 : this.idle + dt;
    const up = w.h + w.lift(w.x, w.y); this.up = this.up == null || Math.abs(this.up - up) > 1 ? up : this.up + (up - this.up) * Math.min(1, dt * 10); this.g.position.set(w.x, this.up, -w.y); this.g.rotation.set(-Math.atan(slope), this.h + Math.PI / 2, this.lean); this.k.rotation.x = this.ph * 2 * Math.PI; this.g.updateMatrixWorld(); w.rider({m: this.g.matrixWorld, ph: this.ph, own: w.first});
    if (w.first && !this.pit) this.g.add((this.pit = new Cockpit(w)).g); this.pit?.update(w.first, this.v, this.st, w.t);
    // kamera se vrací za jezdce, dokud se člověk sám nerozhlíží
    if (!w.drag && w.t - (w.looked || -9) > 1.4 && Math.abs(this.v) > .5) { w.yaw += turn(this.h - w.yaw) * (1 - Math.exp(-dt * 2.2)); w.pitch += ((w.first ? -.05 : 0) - w.pitch) * (1 - Math.exp(-dt * 1.2)); }
  }
  view(cam, tgt, dt) {
    const w = this.w, c = Math.cos(w.yaw), s = Math.sin(w.yaw); if (w.first) { const e = Math.cos(w.pitch - .3); cam.position.set(0, 1.52, -.42).applyMatrix4(this.g.matrixWorld); tgt.set(cam.position.x + c * e * 24, cam.position.y + Math.sin(w.pitch - .3) * 24, cam.position.z - s * e * 24); cam.up.set(0, 3, 0).add(this.at.set(0, 1, 0).transformDirection(this.g.matrixWorld)).normalize(); cam.lookAt(tgt); cam.up.set(0, 1, 0); return; }
    const el = clamp(.2 - w.pitch, -.12, 1.25), ce = Math.cos(el); let D = 4.4; for (let t = .6; t <= 4.6; t += .4) { const x = w.x - c * ce * t, y = w.y - s * ce * t; if (w.solid(x, y, .3)[2] && w.sqr.pass(x, y, .3) !== true && Math.hypot(x - 16, y + 22) > 9) { D = Math.max(.9, t - .5); break; } } this.D = D < this.D ? D : this.D + (D - this.D) * Math.min(1, dt * 2);
    const o = this.at.set(w.x, this.up + 1.35, -w.y); cam.position.set(o.x - c * ce * this.D, o.y + Math.sin(el) * this.D, o.z + s * ce * this.D); const g = w.zat(cam.position.x, -cam.position.z) + .5; if (cam.position.y < g) cam.position.y = g; tgt.set(o.x + c * 1.5, o.y + .1, o.z - s * 1.5); cam.up.set(0, 1, 0); cam.lookAt(tgt); tgt.set(w.x + c * 20, w.h + 1.5, -(w.y + s * 20));
  }
}
