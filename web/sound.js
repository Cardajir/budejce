// Zvuky města se skládají přímo v prohlížeči: šum dopravy, déšť, vítr, ptáci, kroky a zvon na celou hodinu.
export class Sound {
  constructor() { this.on = false; this.lastH = -1; }
  toggle() { if (!this.c) this.init(); this.on = !this.on; this.on ? this.c.resume() : 0; this.out.gain.setTargetAtTime(this.on ? .8 : 0, this.c.currentTime, .3); return this.on; }
  init() {
    const c = this.c = new (window.AudioContext || window.webkitAudioContext)(), n = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = (b + .02 * w) / 1.02; d[i] = w * .35 + b * 2.2; } this.nb = n;
    this.out = c.createGain(); this.out.gain.value = 0; const k = c.createDynamicsCompressor(); this.out.connect(k).connect(c.destination);
    const loop = (type, f, q) => { const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = n; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; s.connect(l).connect(g).connect(this.out); s.start(0, Math.random() * 3); return {g: g.gain, f: l.frequency}; };
    this.tr = loop('lowpass', 260, .4); this.near = loop('bandpass', 620, .5); this.rain = loop('highpass', 2600, .3); this.wind = loop('bandpass', 380, .9); this.el = c.createOscillator(); this.el.type = 'triangle'; this.eg = c.createGain(); this.eg.gain.value = 0; this.el.connect(this.eg).connect(this.out); this.el.start();
  }
  tone(f, t, dur, vol, type = 'sine') { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(this.out); o.start(t); o.stop(t + dur); return o; }
  step(v) { if (!this.on) return; const c = this.c, s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = this.nb; l.type = 'bandpass'; l.frequency.value = 700 + Math.random() * 500; g.gain.setValueAtTime(.16 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .09); s.connect(l).connect(g).connect(this.out); s.start(t, Math.random() * 3, .1); }
  // zvonek na kole
  ring() { if (!this.on) return; const t = this.c.currentTime; for (const d of [0, .14]) for (const [f, a] of [[2350, .1], [3520, .05], [5900, .02]]) this.tone(f, t + d, .7, a); }
  // zvon Černé věže: spodní tón a jeho neharmonické složky
  bell(k, vol) { const t = this.c.currentTime + .1; for (let i = 0; i < k; i++) for (const [r, a, d] of [[.5, .5, 5], [1, 1, 4], [1.19, .6, 2.6], [1.5, .4, 2], [2, .7, 1.8], [2.67, .3, 1]]) this.tone(196 * r, t + i * 2.1, d, vol * a * .16); }
  // q: {traffic 0-1, car 0-1, bus: rychlost nejbližšího trolejbusu a blízkost, rain, wind, green 0-1, night, season, hour, tower 0-1}
  update(q) {
    if (!this.on) return; const t = this.c.currentTime, s = (p, v) => p.setTargetAtTime(v, t, .35); s(this.tr.g, .05 + q.traffic * .34); s(this.near.g, q.car * .3); s(this.near.f, 420 + q.car * 500); s(this.rain.g, q.rain * .16); s(this.wind.g, Math.min(.22, q.wind / 90) + q.high * .1); s(this.wind.f, 260 + 160 * Math.sin(t * .23) + q.wind * 4); s(this.eg.gain, q.bus[1] * Math.min(1, q.bus[0] / 4) * .035); s(this.el.frequency, 130 + q.bus[0] * 38);
    if (q.night < .4 && q.green > .1 && q.rain < .1 && q.season && Math.random() < .12 * q.green) { const f = 2300 + Math.random() * 2200; for (let i = 0, n = 2 + Math.random() * 5 | 0; i < n; i++) { const o = this.tone(f * (1 + Math.random() * .2), t + i * .11, .09, .035); o.frequency.exponentialRampToValueAtTime(f * .8, t + i * .11 + .08); } }
    const h = Math.floor(q.hour), m = (q.hour - h) * 60; if (this.lastH >= 0 && h != this.lastH && m < 1 && q.tower > 0) this.bell(h % 12 || 12, q.tower); this.lastH = h;
  }
}
