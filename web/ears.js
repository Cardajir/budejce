// Co je slyšet v místě kamery: z polohy aut, vozů, vlaků, lidí a vody spočítá síly a strany pro sound.js. Zdroje jsou z modelu, hlasitosti jsou odhad.
import {BUS} from './vehicles.js';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// síla podle vzdálenosti: do r metrů plná, pak klesá na polovinu s každým zdvojnásobením a u m plynule zmizí
const far = (d, r, m) => r / Math.max(r, d) * (1 - sst(m * .55, m, d)), FNT = [16, -22], TOWER = [117, 86, 45], DIESEL = [5, 8, 9, 10];
const hump = (x, a, b, s) => sst(a - s, a, x) * (1 - sst(b, b + s, x));

export class Ears {
  constructor(e) { this.e = e; this.t = 0; this.g = 0; this.gt = 1e9; }
  // povrch pod nohama pro zvuk kroku
  under(x, y, snow) {
    const e = this.e, sq = Math.abs(x - 16) < 72 && Math.abs(y + 22) < 72, road = e.gs.nearest(x, y, r => r[1] > 1 && !r[9]), on = road[0] < 9, soft = !sq && !on && !e.pathAt(x, y) && e.lawn(x, y);
    if (e.rail?.plat(x, y) != null || e.over(x, y)) return snow > .25 ? 'ice' : 'hard'; if (snow > .25) return soft || snow > .7 && !sq ? 'snow' : 'ice'; if (soft) { const m = e.p.m; return m == 10 || m == 11 ? 'leaves' : 'grass'; }
    if (sq) return 'sett'; if (on) { const s = road[1].r[8]; return s == 2 ? 'sett' : s == 4 ? 'gravel' : 'hard'; } return e.pathAt(x, y) && e.lawn(x, y) ? 'gravel' : 'hard';
  }
  // ptáci podle měsíce a výšky slunce: [druh, zpěvů za minutu, síla]
  birds(p, alt, rise, g, city, water, rain, wind) {
    const m = p.m + p.d / 31 - 1 + 1e-6, k = (rain > 0 ? .15 : 1) * (wind > 35 ? .3 : 1), day = sst(-.03, .06, alt), B = [], add = (n, r, a) => { r *= k; if (r > .02) B.push([n, r, a]); }, dawn = rise ? hump(alt, -.13, .12, .05) : 0, dusk = rise ? 0 : hump(alt, -.1, .1, .05);
    add('kos', g * hump(m, 3, 7, .5) * (15 * dawn + 8 * dusk + 1.5 * day), 1); add('sykora', g * (hump(m, 1.8, 5.6, .7) * 5 + .6) * day, .8); add('penkava', g * hump(m, 3, 6.4, .4) * 6 * Math.max(day, dawn * .7), .85);
    add('vrabec', (1.2 + 3 * city) * (.35 + .65 * hump(m, 3, 8.8, .8)) * day, .6); add('rorys', city * 5 * hump(m, 5, 7.9, .15) * Math.max(day, dusk), .7); add('hrdlicka', (.3 + g) * 1.6 * hump(m, 2.9, 8.8, .5) * Math.max(day, dawn), .8);
    add('havran', (m < 3.2 || m > 10.5 ? 2.2 : .15) * day, .75); add('kachna', water * 2.2 * Math.max(day, .15), .8); add('cvrcek', g * 26 * hump(m, 7, 9.2, .4) * (1 - sst(-.1, .05, alt)) * sst(9, 16, this.e.wx.temp ?? 15), .35); return B;
  }
  // stálý přehled každých .12 s; pomalé věci (zeleň, povrch v dálce) po dvou vteřinách
  hear(now, ctx) {
    { const w = ctx.walk; this.e.snd.pedal?.frame(w?.on && !w.ride ? w.bike : null, now); } const dt = (now - this.t) / 1000; if (dt < .12) return; this.t = now; const e = this.e = Object.assign(this.e, ctx), {cam, p, wx} = e, st = Math.min(dt, 1), M = cam.matrixWorld.elements, x = cam.position.x, y = -cam.position.z, z = cam.position.y, h = Math.max(0, z - e.zat(x, y)), low = 1 / (1 + (h / 60) ** 2), walk = e.walk, ride = walk?.on && walk.ride;
    const pan = (a, b, d) => clamp(((a - x) * M[0] - (b - y) * M[2]) / Math.max(4, d), -1, 1) * .85, D = q => Math.hypot(q.x - x, q.y - y, h);
    const hk = walk?.tr.honk; if (hk) { walk.tr.honk = null; const d = D(hk); if (e.speed == 1) e.snd.horn(far(d, 7, 150), pan(hk.x, hk.y, d), hk.bus); }
    // auta: energie zvlášť vlevo a vpravo
    let L = 0, Rr = 0, S = 0, V = 0, n = 0; const near = [], bk = walk?.on && !ride ? walk.bike : null; for (const q of e.cars) { if (Math.abs(q.x - x) > 260 || Math.abs(q.y - y) > 260) continue; const d = D(q); if (d < 260) n++; if (d > 170 || q.v < .4) continue; const a = (far(d, 7, 170) * (.12 + Math.min(1, q.v / 14))) ** 2, s = pan(q.x, q.y, d); L += a * (1 - s) / 2; Rr += a * (1 + s) / 2; S += a; V += a * q.v; if (d < 32 && h < 25 && q.v > 1 && !ride) near.push([q, d, clamp(((q.x - x) * M[0] - (q.y - y) * M[2]) / Math.max(2.2, d), -1, 1) * .92, 3 / Math.max(3, d) * (1 - sst(14, 32, d))]); }
    let bus = null, m = .02; for (const q of e.live) { const d = D(q), me = ride === q.id, a = me ? 1.1 : far(d, 7, 150), s = me ? 0 : pan(q.x, q.y, d); if (!me && q.v > .4) { const c = (a * Math.min(1, q.v / 14) * 1.3) ** 2; L += c * (1 - s) / 2; Rr += c * (1 + s) / 2; S += c; V += c * q.v; } const k = a * (q.id === this.bi ? 1.25 : 1); if (k > m) { m = k; const T = BUS[q.ty]; bus = {id: q.id, a, v: q.v, p: s, inside: me, el: !!T?.trolley || T?.id == '29BB', door: q.op > .02}; } } this.bi = bus?.id;
    // vlak je dlouhý, rozhoduje jeho nejbližší místo
    let rail = null; m = .015; for (const q of e.rail?.live || []) { if (q.x == null) continue; const c = Math.cos(q.h), s = Math.sin(q.h), t = clamp((x - q.x) * c + (y - q.y) * s, -q.len / 2, q.len / 2), X = q.x + c * t, Y = q.y + s * t, d = Math.hypot(X - x, Y - y, h), a = far(d, 14, 650); if (a > m) { m = a; rail = {id: q.id, a, v: q.v, p: pan(X, Y, d), el: !q.C.some(w => DIESEL.includes(w[0]))}; } }
    // lidé: šum hovoru roste s odmocninou počtu; psi a sedící jsou v tomtéž seznamu
    let tl = 0, tr = 0; if (h < 90) for (const l of [e.ppl.list, e.ppl.still || []]) for (const q of l) { const d = D(q); if (d > 70) continue; const a = far(d, 3.5, 70) ** 2 * .3, s = pan(q.x, q.y, d); tl += a * (1 - s) / 2; tr += a * (1 + s) / 2; }
    this.gt += dt; if (this.gt > 2) { this.gt = 0; let g = 0; if (h < 260) for (const q of e.cells) if (q.lo && Math.hypot(q.x - x, q.z + y) < 260) g += .25; this.g = Math.min(1, g); this.w = null; if (e.river) { let b = .004; for (const w of e.river.weirs) if (Math.hypot(w.x - x, w.y - y) < w.r + 420) { const d = Math.hypot(Math.max(0, e.river.at(w, x, y)[2] - 3), h), a = far(d, 9, 420) * Math.min(1.15, .35 + w.h * .22); if (a > b) { b = a; this.w = w; this.wa = a; } } this.fl = e.river.flow(x, y); } }
    const C = Math.min(1, Math.exp(-(((x - 0) ** 2 + (y - 0) ** 2) / 9e5))), weir = [0, 0]; if (this.w) { const w = this.w, d = Math.hypot(Math.max(0, e.river.at(w, x, y)[2] - 3), h); weir[0] = far(d, 9, 420) * Math.min(1.15, .35 + w.h * .22); weir[1] = pan(w.x, w.y, Math.max(d, 12)); }
    const fd = Math.hypot(FNT[0] - x, FNT[1] - y, h), td = Math.hypot(TOWER[0] - x, TOWER[1] - y, TOWER[2] - h), fw = this.fl ? 1 - sst(8, 55, this.fl[3]) : 0, dl = this.fl ? this.fl[2] : 0, hr = p.s / 3600, night = 1 - hump(hr, 6.5, 21, 1.6), alt = e.alt(e.t), rise = e.alt(e.t + 6e5) > alt, wind = wx.wind || 0, snow = e.U.snow.value;
    e.snd.update({
      pass: near, ride: bk ? {v: Math.abs(bk.v), ped: bk.idle === 0, go: Math.max(0, bk.go), brake: bk.v > .1 ? Math.max(0, -bk.go) : 0, near: walk.first ? 1 : .65} : null,
      // vzdálený hukot města: v noci tišší, ve výšce slábne, sníh ho tlumí
      hum: (.05 + .5 * Math.min(1, n / 70)) * (1 - .72 * night) * (.25 + .75 * low) * (1 - .35 * snow), tl: Math.min(1.1, Math.sqrt(L)), tr: Math.min(1.1, Math.sqrt(Rr)), tv: S > 1e-6 ? V / S : this.tv || 8, wet: clamp(e.U.wet.value, 0, 1), bus, rail, inside: !!ride,
      wind: Math.min(.75, .015 + wind / 85) * (1 + .5 * sst(20, 300, h)) * (.7 + .3 * low) + .06 * sst(80, 500, h), leaf: this.g * e.U.leaf.value * low, rain: wx.precip > 0 && !wx.snowing ? Math.min(1, .35 + wx.precip * .28) * (.35 + .65 * low) : 0, low,
      weir, brook: fw * Math.min(1, dl * 1.5) * low, fnt: [e.fountain ? far(fd, 7, 130) : 0, pan(FNT[0], FNT[1], fd)], talk: [tl, tr].map(v => Math.min(.9, Math.sqrt(v)) * (1 - .55 * night)),
      birds: this.birds(p, alt, rise, this.g * low, C * low, fw * low, wx.precip, wind), ground: walk?.on && !ride ? this.under(walk.x, walk.y, snow) : 'hard', s: p.s, bell: {a: e.speed == 1 ? .85 * far(td, 90, 3200) : 0, d: td, p: pan(TOWER[0], TOWER[1], td)}
    }, st); if (S > 1e-6) this.tv = V / S;
  }
}
