// Hloučky chodců a jejich reakce na kolo (ilustrační): čekání u přechodů, postávání v ulicích, uhýbání před jezdcem a ohlédnutí za zvonkem.
// Místa (přechody, semafory, chodníky, školy, obchody) jsou z mapy, kdo tam stojí, je odhad.
import {POSE} from './figures.js';
import {seeded, near1, SCHOOL, MALL, pupils, shopping, home, crowdAt} from './people.js';
const turn = a => Math.atan2(Math.sin(a), Math.cos(a)), lim = (x, a, b) => Math.min(b, Math.max(a, x));

// přechody v okolí [úsek, vrchol, x, y]
export function zebras(P, x, y, R) { const Z = [], seen = new Set(); for (const i of P.near) { const r = P.R[i]; if (r[1] < 2 || r[1] > 7 || r[9]) continue; const p = r[0]; for (let v = 0; v < p.length; v += 2) { if (Math.abs(p[v] - x) > R || Math.abs(p[v + 1] - y) > R) continue; const k = P.key(p[v], p[v + 1]); if (P.zeb.has(k) && !seen.has(k)) { seen.add(k); Z.push([i, v, p[v], p[v + 1]]); } } } return Z; }
// leží místo v ulici, kterou je vidět před sebou?
export const ahead = (P, x, y) => { const d = P.dir; if (!d) return false; const X = x - P.ex, Y = y - P.ey, f = X * d[0] + Y * d[1]; return f > -12 && Math.abs(Y * d[0] - X * d[1]) < 10 + f * .08; };

// hlouček u přechodu: se semaforem čeká na zelenou, bez něj na mezeru mezi auty; pak přejde a jde dál po chodníku
export function wait(P, x, y, R, fill, day) {
  const Z = P.zbr; if (!Z?.length || !P.env || P.list.filter(w => w.wp?.[0]?.[3] && !w.on).length > P.cap * .16) return; let z; for (let q = 0; q < 4; q++) { z = Z[Math.random() * Z.length | 0]; if (ahead(P, z[2], z[3])) break; } const [i, v, a, b] = z, D = Math.hypot(a - x, b - y); if (D > R || !fill && (D < R * .6 || P.passed(a, b))) return;
  const f = crowdAt(a, b), p = P.R[i][0]; if (Math.random() > day * (.3 + f + .3 * home(a, b))) return; const d = v + 2 < p.length && (v < 2 || Math.random() < .5) ? 2 : -2, L = Math.hypot(p[v + d] - a, p[v + d + 1] - b); if (!(L > .1)) return; const ux = (p[v + d] - a) / L, uy = (p[v + d + 1] - b) / L, s = Math.random() < .5 ? 1 : -1, h = P.half(i) + .55, at = (e, o) => [a + ux * e - uy * s * o, b + uy * e + ux * s * o];
  const sg = P.lamp(at(0, -h), at(0, h)); if (sg && P.go(sg)) return; const n = 1 + Math.floor(Math.random() * (sg ? 1.6 + 3.6 * f : .9 + 1.4 * f) * Math.min(1, day * 1.2));
  for (let q = 0, c = 0; q < 12 && c < n; q++) {
    const e = (Math.random() - .5) * 2.6, E = at(e, -h - .1 - Math.random() * (n > 2 ? 1.5 : .8)), F = at(e * .9, h); if (!P.ok(...E, .28) || !P.ok(...F, .2) || P.list.some(o => Math.abs(o.x - E[0]) < .6 && Math.abs(o.y - E[1]) < .6)) continue;
    const w = {...P.look(), s, v: 1.1 + Math.random() * .45, o: Math.random(), bad: 0, vv: 0, wt: 0, on: 0, sg, x: E[0], y: E[1], h: Math.atan2(F[1] - E[1], F[0] - E[0]) + (Math.random() - .5) * .5, e: P.surf(...E), wp: [[...F, P.surf(...F), E]]}; P.enter(w, i, v, d); P.kit(w); P.list.push(w); c++;
  }
}

// běžná ulice: sousedé v řeči, někdo s telefonem, rodič s dítětem; u škol ráno a odpoledne děti, u nákupních středisek víc lidí
export function loiter(P, x, y, R, day) {
  for (const i of P.near) { const r = P.R[i], p = r[0]; if (r[1] < 2 || r[1] > 7 || r[9]) continue;
    for (let k = 0; k < p.length - 2; k += 2) { const ux = p[k + 2] - p[k], uy = p[k + 3] - p[k + 1], l = Math.hypot(ux, uy), m = Math.ceil(l / 45);
      for (let j = 0; j < m; j++) {
        const rnd = seeded(i * 7.13 + k * 1.37 + j * .71 + 3), t = (j + rnd()) / m, go = rnd(), s = rnd() < .5 ? 1 : -1, o = s * (P.half(i) + .8 + rnd() * .9), a = p[k] + ux * t - uy / l * o, b = p[k + 1] + uy * t + ux / l * o; if (Math.hypot(a - x, b - y) > R) continue;
        const ps = P.school ? pupils(P.hour) * near1(SCHOOL, a, b, 130) : 0, den = .0035 + .022 * crowdAt(a, b) + .003 * home(a, b) + .012 * shopping(P.hour) * near1(MALL, a, b, 130) + .07 * ps; if (go > den * l / m * day) continue;
        const [d, g] = P.env?.gs?.nearest(a, b, q => q[1] > 1 && q[1] < 8) || []; if (g && d < g.w + .45) continue; const q = rnd(), G = rnd() * 6.283; if (ps > .1 && q < .8) { group(P, rnd, a, b, G, 2 + Math.floor(rnd() * 2.4), 1); continue; } if (q < .5) { P.pair(rnd, a, b, G, q < .12 ? 3 : 2); continue; } if (q < .65) { group(P, rnd, a, b, G, 2, 2); continue; }
        if (!P.ok(a, b)) continue; const w = P.look(rnd); P.kit(w); P.put({...w, x: a, y: b, h: Math.atan2(-ux * s, uy * s) + (rnd() - .5) * 1.6, pose: q < .8 ? POSE.text : q < .88 ? POSE.call : POSE.idle});
      } } }
}
// děti v hloučku (kind 1) nebo rodič s dítětem (2)
function group(P, rnd, x, y, g, n, kind) { if (P.rain && rnd() < .7) return; const r = n > 2 ? .62 : .42, f = rnd() * 997 | 0; for (let i = 0; i < n; i++) { const a = g + i * 6.283 / n, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r, kid = kind == 1 || i > 0, w = P.look(rnd); if (!P.ok(X, Y)) continue; w.f = f + i; w.kid = kid; P.kit(w); if (kind == 1) w.bag = 1; P.put({...w, um: false, sz: kid ? .76 + w.it * .26 : w.sz, x: X, y: Y, h: a + Math.PI + (rnd() - .5) * .5, pose: i ? kind == 2 ? POSE.idle : POSE.listen : POSE.talk}); } }

// kolo hráče: kde je, jak rychle jede a kdy naposled zazvonilo
export function react(P, dt) {
  const T = P.T, e = P.rider, all = [P.list, P.still || []]; if (!e) { if (P.by) for (const l of all) for (const w of l) w.hd = 0; P.by = null; return; } if (!(dt > 0)) return;
  const {x, y, h} = e, c = Math.cos(h), s = Math.sin(h), o = P.by, d = o ? Math.hypot(x - o.x, y - o.y) : 0, rung = o && P.rider.bell != o.bell; if (rung) P.tb = T; const v = o && d < 6 ? o.v + (lim(((x - o.x) * c + (y - o.y) * s) / dt, 0, 12) - o.v) * (1 - Math.exp(-dt * 8)) : 0, heard = T - (P.tb ?? -99) < 2.6, go = v > 1.2 || rung;
  P.by = {x, y, h, v, c, s, bell: P.rider.bell, len: 2};
  for (const l of all) for (const w of l) {
    const X = w.x - x, Y = w.y - y; if (Math.abs(X) + Math.abs(Y) > 36) { w.hd = 0; w.gs = 0; continue; } const f = X * c + Y * s, q = Y * c - X * s, D = Math.hypot(X, Y), glance = (late, p) => { if (Math.random() < p && !(w.gu > T)) { w.gt = T + late; w.gu = w.gt + .9 + Math.random() * 1.1; } };
    if (rung && D < 26 && f > -4) glance(.12 + Math.random() * .45, D < 14 ? .95 : .6); if (!w.gs && v > 2 && f > 0 && D < 8) { w.gs = 1; glance(Math.random() * .3, .45); } else if (f < -10) w.gs = 0;
    // stojí nebo jde v cestě: ustoupí na bližší stranu, na zvonek dřív; když je tam zeď, na druhou
    const W = heard ? 1.75 : 1.3; if (go && f > -.3 && f < Math.max(v, rung ? 2 : 0) * (heard ? 3 : 1.8) + 1 && Math.abs(q) < W && w.pose != POSE.sit) { if (!(w.dg > T)) { const ld = w.ld; let k = ld?.dg > T ? ld.ds : Math.sign(q) || 1; if (Math.abs(q) < .8 && P.env?.solid(w.x - s * k * 1.2, w.y + c * k * 1.2, .2)[2]) k = -k; w.ds = k; glance(.05, .8); } w.dg = T + .3; }
    const look = w.gt <= T && w.gu > T ? lim(turn(Math.atan2(-Y, -X) - w.h), -1.3, 1.3) : 0; w.hd = (w.hd || 0) + (look - (w.hd || 0)) * (1 - Math.exp(-dt * 7)); if (l !== P.list) aside(P, w, dt);
  }
}
// kam ustoupí chodec: napříč směru kola, podle toho, kam je natočený
export const flee = (P, w) => { const a = P.by.h + w.ds * 1.3, b = P.by.h + w.ds * 1.85; return Math.abs(turn(a - w.h)) < Math.abs(turn(b - w.h)) ? a : b; };
// stojící člověk udělá pár kroků stranou a otočí se zpátky
function aside(P, w, dt) {
  const on = w.dg > P.T; if (!on && w.h0 == null) return; w.h0 ??= w.h; w.b0 ??= [w.x, w.y]; const a = on ? flee(P, w) : w.h0, d = turn(a - w.h); w.h += lim(d, -dt * 6, dt * 6); w.mv = 0;
  if (!on) { if (Math.abs(d) < .03) { w.h = w.h0; w.h0 = null; } return; } const m = 1.35 * dt * lim(1.3 - Math.abs(d) * .7, .15, 1), X = w.x + Math.cos(w.h) * m, Y = w.y + Math.sin(w.h) * m; if (!P.ok(X, Y, .22)) return; w.x = X; w.y = Y; w.z = null; w.mv = 1; w.ph += m / ((P.fig.get(w.f)?.speed || 1.2) * w.sz * 1.2);
}
// po přepočtu okolí zůstane každý tam, kam ustoupil
export const keep = P => { const m = P.was = new Map(); for (const w of P.still || []) m.set(P.key(...(w.b0 || [w.x, w.y])), w); };
export const same = (P, o) => { const w = P.was?.get(P.key(o.x, o.y)); if (!w) return; for (const k of ['hd', 'gt', 'gu', 'gs', 'dg', 'ds', 'h0', 'b0', 'ph']) if (w[k] != null) o[k] = w[k]; if (w.b0) { o.x = w.x; o.y = w.y; o.h = w.h; } };
