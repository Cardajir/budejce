// Zvuky města, celé spočítané v prohlížeči: žádná nahrávka se nestahuje a všechny jsou smyšlené. Co a jak silně hraje, říká ears.js.
import {Pedal, ding} from './pedal.js';
const R = Math.random, TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rn = (a, b) => a + R() * (b - a);
// smyčka hnědého šumu: filtr projde stejnou řadu dvakrát, takže konec přesně navazuje na začátek
const brown = (d, w) => { let b = 0; for (let k = 0; k < 2; k++) for (let i = 0; i < d.length; i++) { b = b * .985 + w[i] * .17; if (k) d[i] = b * .5; } };
const RATE = 24000, BELL = 196;
// kroky podle povrchu: [šum Hz, Q, délka, síla], úder paty [Hz, síla], počet zrnek, náběh
const STEP = {
  hard: [1150, .9, .045, .5, 105, .22, 0, .002], sett: [1500, 1.1, .05, .5, 120, .2, 1, .002], gravel: [3000, .7, .05, .3, 80, .1, 6, .004],
  grass: [750, .5, .15, .22, 70, .1, 2, .03], leaves: [3600, .5, .12, .16, 70, .08, 6, .02], snow: [2100, 1.3, .06, .2, 75, .08, 7, .01], ice: [1900, .9, .04, .4, 95, .15, 3, .003]
};

export class Sound {
  constructor() { this.on = false; this.lastS = null; this.ground = 'hard'; this.wet = 0; this.bells = []; }
  toggle() {
    if (!this.c) { this.init(); document.addEventListener('visibilitychange', () => { if (document.hidden) { this.hush(); this.c.suspend(); } else if (this.on) this.wake(); }); }
    this.on = !this.on; const c = this.c; this.lastS = null; this.out.gain.setTargetAtTime(this.on ? .8 : 0, c.currentTime, .25);
    // vypnutý zvuk nic nepočítá, celý se po ztišení uspí
    if (this.on) this.wake(); else { this.hush(); setTimeout(() => this.on || c.suspend(), 1500); } return this.on;
  }
  wake() { this.lastS = null; this.c.resume()?.catch?.(() => {}); }
  hush() { const t = this.c.currentTime; for (const [s, g] of this.bells) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .1); s.stop(t + .8); } this.bells = []; }
  buf(sec, rate, f) { const b = this.c.createBuffer(1, Math.round(sec * rate), rate); f(b.getChannelData(0), rate); return b; }

  init(ctx) {
    const c = this.c = ctx || new (window.AudioContext || window.webkitAudioContext)(), W = this.white = this.buf(3, c.sampleRate, d => { for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }), B = this.buf(5, RATE, d => brown(d, Float32Array.from(d, () => R() * 2 - 1)));
    this.out = c.createGain(); this.out.gain.value = 0; const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.knee.value = 14; k.ratio.value = 5; k.attack.value = .004; k.release.value = .3; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38; hp.Q.value = .5; this.out.connect(hp).connect(k); const end = c.createGain(); end.gain.value = .86; k.connect(end).connect(c.destination);
    // svět venku jde přes jeden filtr: uvnitř autobusu ho karoserie ztlumí
    this.air = c.createBiquadFilter(); this.air.type = 'lowpass'; this.air.frequency.value = 18000; this.air.Q.value = .3; this.air.connect(this.out);
    const loop = (b, o, r = 1) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = r; s.start(0, o); return s; };
    const wl = loop(W, 0), wr = loop(W, 1.37), bl = loop(B, 0), br = loop(B, 2.1), lay = (src, type, f, q = .5, pan = 0, to = this.air) => {
      const l = c.createBiquadFilter(), g = c.createGain(), p = this.pan(pan); l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; for (const s of [].concat(src)) s.connect(l); l.connect(g).connect(p).connect(to); return {g: g.gain, f: l.frequency, p: p.pan};
    }, osc = (type, f) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; };
    const L = this.L = {
      hum: lay(bl, 'lowpass', 190), tl: lay(wl, 'bandpass', 800, .55, -.75), tr: lay(wr, 'bandpass', 800, .55, .75), mot: lay(br, 'bandpass', 110, .6),
      sl: lay(wl, 'bandpass', 4200, .4, -.75), sr: lay(wr, 'bandpass', 4200, .4, .75),
      windl: lay(bl, 'bandpass', 260, .7, -.6), windr: lay(br, 'bandpass', 310, .7, .6), leaf: lay(wr, 'bandpass', 4600, .4),
      rainl: lay(wl, 'highpass', 1900, .3, -.7), rainr: lay(wr, 'highpass', 2100, .3, .7), weir: lay(br, 'lowpass', 620), weirh: lay(wl, 'bandpass', 1500, .4), brook: lay(wr, 'bandpass', 900, .9), fnt: lay(wl, 'bandpass', 2700, .5), fntl: lay(bl, 'bandpass', 700, .8),
      rail: lay(bl, 'lowpass', 170), railh: lay(wr, 'bandpass', 950, .6), cab: lay(br, 'lowpass', 260, .5, 0, this.out)
    };
    // motory: naftový a plynový vůz (pila přes dolní propust), měnič trolejbusu, vlak
    const o1 = osc('sawtooth', 32), o2 = osc('sawtooth', 48.3), e1 = osc('triangle', 130), e2 = osc('sine', 530), r1 = osc('sawtooth', 41), r2 = osc('triangle', 110);
    L.dies = lay([o1, o2], 'lowpass', 230, .7, 0, this.out); L.elec = lay([e1], 'lowpass', 1500, .4, 0, this.out); L.elec2 = lay([e2], 'lowpass', 2600, .4, 0, this.out); L.rdies = lay([r1], 'lowpass', 260, .8); L.relec = lay([r2], 'lowpass', 1400, .4);
    Object.assign(L.dies, {o: o1.frequency, o2: o2.frequency}); L.elec.o = e1.frequency; L.elec2.o = e2.frequency; L.rdies.o = r1.frequency; L.relec.o = r2.frequency;
    // hlasy a kapky jsou krátké smyčky, spustí se až napoprvé, když jsou slyšet
    this.lazy = {talk: () => { const b = this.babble(); L.talkl = lay([loop(b, 0, .97)], 'bandpass', 900, .35, -.5); L.talkr = lay([loop(b, 3.7, 1.03)], 'bandpass', 900, .35, .5); }, drop: () => { const b = this.drops(); L.drop = lay([loop(b, 0)], 'highpass', 500, .4, -.3); L.drop2 = lay([loop(b, 1.3, .87)], 'highpass', 500, .4, .3); }};
    this.src = {wl, wr, bl, br}; this.id = {}; this.V = new Map(); this.gust = 0; this.pedal = null;
  }
  pan(x) { const c = this.c; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = x; return p; } const g = c.createGain(); g.pan = null; return g; }
  // plynulá změna; nezměněná hodnota se znovu neposílá
  set(p, v, T = .15) { if (!p || !isFinite(v)) return; const o = this.V.get(p) ?? 1e9; if (Math.abs(o - v) < Math.max(1e-5, Math.abs(v) * .008)) return; if (v < 1e-5 && v > -1e-5) v = 0; this.V.set(p, v); p.setTargetAtTime(v, this.c.currentTime, T); }
  // hlas jednoho zdroje: když se nejbližší vůz vymění, starý se nejdřív ztiší a teprve pak se přeladí
  who(k, q) { const t = this.c.currentTime, s = this.id[k] ||= {id: null, t: 0}; if (q && q.id !== s.id) { if (s.t == 0 && s.id != null) s.t = t + .35; if (s.t <= t) { s.id = q.id; s.t = 0; return q; } return null; } s.t = 0; return q; }

  // ---------- předpočítané smyčky
  // hovor bez slov: každý hlas je řada slabik, hlasivky projdou třemi formanty; zapisuje se dokola, smyčka nemá šev
  babble() {
    return this.buf(7, RATE, (d, r) => { const N = d.length, F = [[700, 1200], [450, 1900], [320, 2300], [520, 950], [360, 800]];
      for (let v = 0; v < 6; v++) { const f0 = v % 2 ? rn(180, 235) : rn(95, 135), k = v % 2 ? 1.14 : 1; let i = R() * N | 0; const end = i + N - r * .3;
        while (i < end) { const words = rn(3, 9) | 0; for (let s = 0; s < words && i < end; s++) {
          const n = rn(.09, .2) * r | 0, [fa, fb] = F[R() * 5 | 0], z = (f, w) => { const q = Math.exp(-Math.PI * w / r); return [2 * q * Math.cos(TAU * f / r), q * q, 1 - q]; }, [a1, a2, a3] = z(fa * k, 80), [b1, b2, b3] = z(fb * k, 110), [c1, c2, c3] = z(2600 * k, 180), p0 = f0 * rn(.88, 1.18) * (1.08 - .15 * s / words), hiss = R() < .3 ? n * .22 : 0, m = n + 400;
          let ph = 0, e = 0, de = 0, w = 0, u0 = 0, u1 = 0, v0 = 0, v1 = 0, w0 = 0, w1 = 0, o = i % N;
          for (let j = 0; j < m; j++) { if (j % 32 == 0) { const t = Math.min(1, (j + 32) / n); de = (Math.sqrt(Math.max(0, Math.sin(Math.PI * t))) - e) / 32; w = p0 * (1 + .05 * Math.sin(t * 5)) / r; } e += de; ph += w; let x = j < hiss ? (R() - .5) * .9 : 0; if (ph >= 1) { ph -= 1; x += 14 * e; }
            const A = a1 * u0 - a2 * u1 + x * a3, B = b1 * v0 - b2 * v1 + x * b3 * .55, C = c1 * w0 - c2 * w1 + x * c3 * .2; u1 = u0; u0 = A; v1 = v0; v0 = B; w1 = w0; w0 = C; d[o] += (A + B + C) * (j < n ? .1 : .1 * (m - j) / 400); if (++o == N) o = 0; }
          i += n * rn(.95, 1.25) | 0; } i += rn(.3, 1.8) * r | 0; } }
    });
  }
  drops() { return this.buf(3, RATE, (d, r) => { const N = d.length; for (let k = 0; k < 210; k++) { const i = R() * N | 0, f = rn(900, 4200), a = R() ** 3 * .5 + .03, m = rn(.004, .016) * r; for (let j = 0; j < m * 6; j++) d[(i + j) % N] += a * Math.min(1, j / 12) * Math.exp(-j / m) * Math.sin(TAU * f * (1 + j / r * 9) * j / r); } }); }
  // jeden úder zvonu: neharmonické složky (spodní oktáva, prima, malá tercie, kvinta, oktáva…) se zázněji a krátký náraz srdce
  strike() { return this.buf(7, RATE, (d, r) => { for (const [k, a, T] of [[.5, .5, 3.4], [1, .8, 2.1], [1.003, .35, 2.3], [1.19, .55, 1.5], [1.5, .3, 1], [2, .7, .95], [2.006, .3, 1.1], [2.51, .25, .5], [2.67, .3, .5], [3.01, .22, .35], [4.17, .14, .18]]) { const w = TAU * BELL * k / r, q = Math.exp(-1 / (T * r)), c1 = 2 * q * Math.cos(w); let y1 = 0, y2 = -Math.sin(w) / q; y1 = 0; for (let i = 0; i < d.length; i++) { d[i] += y1 * a; const y = c1 * y1 - q * q * y2; y2 = y1; y1 = y; } } for (let i = 0; i < 500; i++) d[i] += (R() - .5) * .8 * Math.exp(-i / 90); const n = d.length, f = r * 1.2; for (let i = 0; i < n; i++) d[i] *= .3 * Math.min(1, i / 40) * Math.min(1, (n - i) / f); }); }

  // ---------- jednorázové zvuky
  // tón s náběhem a dozvukem; F je řada [čas, Hz], kterou výška plynule projde
  tone(f, t, dur, vol, type = 'sine', F, to = this.air) { const c = this.c, o = c.createOscillator(), g = c.createGain(), a = Math.min(.012, dur * .25); o.type = type; o.frequency.setValueAtTime(f, t); if (F) for (const [s, v] of F) o.frequency.linearRampToValueAtTime(v, t + s); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setTargetAtTime(0, t + Math.max(a, F ? dur * .6 : a), dur * (F ? .1 : .16)); o.connect(g).connect(to); o.start(t); o.stop(t + dur + .02); return o; }
  puff(f, q, t, dur, vol, up = .002, to = this.out, type = 'bandpass') { const c = this.c, s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.white; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + up); g.gain.setTargetAtTime(0, t + up, dur * .32); s.connect(l).connect(g).connect(to); s.start(t, R() * 2.5); s.stop(t + up + dur * 2.6); }
  // jeden krok, v je síla podle rychlosti; povrch dává ears.js
  step(v) {
    if (!this.on || !this.c) return; const [f, q, d, a, th, ta, n, up] = STEP[this.ground] || STEP.hard, t = this.c.currentTime + .005, w = v * rn(1.5, 2), tune = rn(.88, 1.14); this.foot = -(this.foot || 1); const to = this.pan(this.foot * .12); to.connect(this.out); setTimeout(() => to.disconnect(), 1500);
    this.puff(f * tune, q, t, d, a * w * .5, up, to); this.tone(th * tune, t, .07, ta * w * .6, 'sine', [[.07, th * .6]], to); this.puff(f * 1.25 * tune, q, t + .085 / Math.max(.7, v), d * .8, a * w * .2, up, to);
    for (let i = 0; i < n; i++) this.puff(f * rn(.7, 1.6), 2.5, t + .01 + R() * .15, .018, a * w * rn(.2, .55), .002, to); if (this.wet > .3 && this.ground != 'snow') this.puff(4200, .6, t + .02, .07, .07 * w * this.wet, .015, to);
  }
  // zvonek na kole zní i při vypnutém zvuku
  ring() {
    const off = !this.on || !this.c, c = off ? this.bc ||= new (window.AudioContext || window.webkitAudioContext)() : this.c, t = c.currentTime + .005, g = c.createGain(); g.gain.value = off ? .8 : 1; this.dg?.gain.setTargetAtTime(0, this.dg.context.currentTime, .06); this.dg = g;
    g.connect(off ? c.destination : this.out); if (off) { c.resume?.()?.catch?.(() => {}); clearTimeout(this.bt0); this.bt0 = setTimeout(() => c.suspend(), 3500); } ding(c, g, t); setTimeout(() => g.disconnect(), 3400);
  }
  // krátké zatroubení: dva tóny houkačky, autobus má hlubší
  horn(a, p, bus) { if (!this.on || !this.c || a < .02) return; const c = this.c, t = c.currentTime + .02, l = c.createBiquadFilter(), n = this.pan(p), d = .26; l.type = 'lowpass'; l.frequency.value = 2300; l.Q.value = .8; l.connect(n).connect(this.air); for (const f of bus ? [311, 370] : [415, 494]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07 * a, t + .02); g.gain.setValueAtTime(.07 * a, t + d); g.gain.linearRampToValueAtTime(0, t + d + .06); o.connect(g).connect(l); o.start(t); o.stop(t + d + .1); } setTimeout(() => n.disconnect(), 1500); }
  // zvon Černé věže odbije k úderů; zvuk letí 340 m/s a s dálkou ztrácí výšky
  bell(k, {a, d, p}) { const c = this.c; this.bt ||= this.strike(); const l = c.createBiquadFilter(), g = c.createGain(), n = this.pan(p), s0 = c.currentTime + .1 + d / 340; l.type = 'lowpass'; l.frequency.value = 5200 / (1 + d / 300); l.Q.value = .3; g.gain.value = a; l.connect(g).connect(n).connect(this.air); this.bells = []; for (let i = 0; i < k; i++) { const s = c.createBufferSource(); s.buffer = this.bt; s.connect(l); s.start(s0 + i * 2.3); this.bells.push([s, g]); if (i == k - 1) s.onended = () => n.disconnect(); } }

  // ---------- ptáci a cvrčci: tvar písně podle druhu, a síla, p strana
  bird(k, a, p) {
    const t = this.c.currentTime + .03, to = this.pan(p); to.connect(this.air); let e = 2; const T = (f, s, d, v, F, ty) => { this.tone(f, t + s, d, a * v, ty, F, to); e = Math.max(e, s + d + .3); };
    if (k == 'kos') { let s = 0; for (let i = 0, n = rn(4, 8) | 0; i < n; i++) { const f = rn(1550, 2500), d = rn(.12, .3), g = f * rn(.82, 1.25); T(f, s, d, 1, [[d * .45, g], [d, g * rn(.9, 1.1)]]); s += d + rn(.02, .1); } for (let i = 0; i < 5; i++) T(rn(3800, 5600), s + i * .05, .045, .3, [[.045, rn(3500, 6000)]]); }
    else if (k == 'sykora') { const f = rn(4000, 4500), n = rn(3, 6) | 0; for (let i = 0; i < n; i++) { T(f * 1.22, i * .34, .11, .7); T(f, i * .34 + .15, .14, .8); } }
    else if (k == 'penkava') { let s = 0; for (let i = 0; i < 13; i++) { const f = 5000 - i * 190, d = .1 - i * .003; T(f, s, d * .7, .6, [[d * .7, f * .72]]); s += d; } T(2600, s, .16, .9, [[.06, 4300], [.16, 2500]]); }
    else if (k == 'vrabec') for (let i = 0, s = 0, n = rn(2, 7) | 0; i < n; i++, s += rn(.13, .4)) { const f = rn(2900, 3700); T(f, s, .075, .7, [[.025, f * 1.45], [.075, f * .9]], 'triangle'); }
    else if (k == 'rorys') { for (let i = 0; i < 3; i++) { const f = rn(5200, 6200); T(f, i * .09, .5, .28, [[.18, f * 1.16], [.5, f * .84]], 'triangle'); } }
    else if (k == 'hrdlicka') { const f = rn(470, 540); for (let i = 0, n = rn(2, 5) | 0; i < n; i++) { T(f, i * 1.5, .22, .8, [[.22, f * 1.04]]); T(f * 1.1, i * 1.5 + .32, .46, 1, [[.2, f * 1.14], [.46, f * 1.05]]); T(f, i * 1.5 + .92, .24, .7, [[.24, f * .97]]); } }
    else if (k == 'havran') { const l = this.c.createBiquadFilter(); l.type = 'bandpass'; l.frequency.value = rn(1050, 1350); l.Q.value = 1.4; l.connect(to); for (let i = 0, n = rn(1, 4) | 0; i < n; i++) { const f = rn(210, 270); this.tone(f, t + i * .55, .32, a * 2.2, 'sawtooth', [[.08, f * 1.12], [.32, f * .85]], l); this.puff(1300, 1, t + i * .55, .18, a * .5, .03, l); } }
    else if (k == 'kachna') { const l = this.c.createBiquadFilter(); l.type = 'bandpass'; l.frequency.value = 1250; l.Q.value = 2; l.connect(to); for (let i = 0, n = rn(2, 6) | 0; i < n; i++) this.tone(260, t + i * .24, .13, a * (2.4 - i * .3), 'sawtooth', [[.13, 200]], l); }
    else if (k == 'cvrcek') { const f = rn(4300, 4900); for (let j = 0, m = rn(2, 5) | 0; j < m; j++) for (let i = 0; i < 3; i++) T(f, j * .62 + i * .045, .034, .5); }
    setTimeout(() => to.disconnect(), (e + 6) * 1e3);
  }

  // q z ears.js, dt čas od minula
  update(q, dt) {
    if (!this.on) return; const t = this.c.currentTime, L = this.L, s = (l, v, T) => l && this.set(l.g, v, T), f = (p, v, T) => this.set(p, v, T), dim = q.inside ? .45 : 1; this.ground = q.ground; this.wet = q.wet;
    f(this.air.frequency, q.inside ? 750 : 18000, .3); s(L.hum, q.hum * dim);
    // pneumatiky: rychlejší auto zní výš, na mokru syčí
    const hi = 520 + q.tv * 46; s(L.tl, q.tl * .3 * dim); s(L.tr, q.tr * .3 * dim); f(L.tl.f, hi, .3); f(L.tr.f, hi * 1.04, .3); s(L.sl, q.tl * q.wet * .15); s(L.sr, q.tr * q.wet * .15); s(L.mot, Math.hypot(q.tl, q.tr) * .55); f(L.mot.f, 85 + q.tv * 4, .3);
    // nejbližší autobus nebo trolejbus
    const b = this.who('bus', q.bus), el = b && b.el ? b.a : 0, di = b && !b.el ? b.a : 0; if (b) { const v = b.v, i = b.inside ? 0 : b.p, G = [0, 3.2, 6, 9.5, 14, 30], g = Math.max(0, G.findIndex(x => x > v) - 1), rev = v < .3 ? .33 : .55 + .45 * (v - G[g]) / (G[g + 1] - G[g]), load = clamp(.62 + (v - (this.bv ?? v)) / Math.max(.05, dt) * .5, .4, 1.25);
      for (const l of [L.dies, L.elec, L.elec2, L.cab]) f(l.p, i); f(L.dies.o, 30 + 55 * rev, .14); f(L.dies.o2, (30 + 55 * rev) * 1.505, .14); f(L.dies.f, 130 + 190 * rev * load + (b.inside ? 0 : 90)); f(L.elec.o, 120 + v * 38, .2); f(L.elec2.o, 490 + v * 113, .2); s(L.dies, di * .15 * load); s(L.elec, el * Math.min(1, v / 3) * .07 * load); s(L.elec2, el * Math.min(1, v / 5) * .014 * load); s(L.cab, b.a * (.12 + Math.min(1, v / 12) * (b.inside ? .42 : .3)));
      if (b.door && !this.door && b.a > .15) { const n = this.pan(i); n.connect(this.out); setTimeout(() => n.disconnect(), 3000); this.puff(3300, .5, t + .02, .35, .07 * b.a, .03, n); this.puff(420, 1, t + .75, .08, .1 * b.a, .004, n); } this.door = b.door; this.bv = v; }
    else { for (const l of [L.dies, L.elec, L.elec2, L.cab]) s(l, 0, .1); this.bv = null; }
    // vlak: valení, podvozky a motor
    const r = this.who('rail', q.rail); if (r) { const k = Math.min(1, r.v / 16); for (const l of [L.rail, L.railh, L.rdies, L.relec]) f(l.p, r.p); s(L.rail, r.a * k * .8 * dim, .3); s(L.railh, r.a * k * k * .3 * dim, .3); f(L.railh.f, 600 + r.v * 28, .3); s(L.rdies, r.el ? 0 : r.a * (r.v < .3 ? .13 : .26), .3); f(L.rdies.o, r.v < .3 ? 33 : 42 + Math.min(30, r.v * 1.6), .5); s(L.relec, r.el ? r.a * .05 * Math.min(1, .25 + r.v / 6) : 0, .3); f(L.relec.o, r.v < .3 ? 100 : 100 + r.v * 26, .4); } else for (const l of [L.rail, L.railh, L.rdies, L.relec]) s(l, 0, .1);
    // vítr v nárazech, listí jen když na stromech je; déšť šumí a blízko kape
    this.gust = clamp(this.gust + (R() - .5) * dt * 1.6 - this.gust * dt * .35, -.7, 1); const w = q.wind * (1 + this.gust) * dim; s(L.windl, w * (1 + .2 * Math.sin(t * .31)), .6); s(L.windr, w * (1 - .2 * Math.sin(t * .31)), .6); f(L.windl.f, 220 + 300 * w, .6); f(L.windr.f, 260 + 340 * w, .6); s(L.leaf, q.leaf * w * .22, .5);
    s(L.rainl, q.rain * .1, .5); s(L.rainr, q.rain * .1, .5); if (q.rain > 0 && this.lazy.drop) { this.lazy.drop(); this.lazy.drop = 0; } s(L.drop, q.rain * q.low * (q.inside ? .5 : .28), .5); s(L.drop2, q.rain * q.low * .24, .5);
    // jez, proud u břehu, kašna
    s(L.weir, q.weir[0] * .6, .3); s(L.weirh, q.weir[0] ** 1.5 * .3, .3); f(L.weir.p, q.weir[1], .3); f(L.weirh.p, q.weir[1], .3); s(L.brook, q.brook * .03 * (1 + this.gust * .4), .4); s(L.fnt, q.fnt[0] * .16, .3); s(L.fntl, q.fnt[0] * .3, .3); f(L.fnt.p, q.fnt[1], .3); f(L.fntl.p, q.fnt[1], .3);
    // hlasy podle lidí kolem
    if (q.talk[0] + q.talk[1] > .02 && this.lazy.talk) { this.lazy.talk(); this.lazy.talk = 0; } const br = 1 + .25 * this.gust; s(L.talkl, q.talk[0] * .95 * br * dim, .5); s(L.talkr, q.talk[1] * .95 / br * dim, .5);
    // kolo a auta těsně kolem
    if (q.ride || q.pass?.length) this.pedal ||= new Pedal(this); this.pedal?.update(q.ride, q.pass, dt);
    // ptáci: [druh, kolikrát za minutu, síla]; naráz nejvýš jeden nový
    if (!q.inside) for (const [k, n, a] of q.birds) if (R() < n / 60 * dt) { const d = R(); this.bird(k, a * .05 * (.25 + .75 * d * d), rn(-.85, .85)); break; }
    // zvon jen když hodiny opravdu přejdou celou, ne při posunu času
    const S = q.s, o = this.lastS; this.lastS = S; if (o != null && q.bell.a > .003) { const e = (S - o + 86400) % 86400, h = Math.floor(S / 3600); if (e < 20 && h != Math.floor(o / 3600)) this.bell(h % 12 || 12, q.bell); }
  }
}
