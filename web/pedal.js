// Zvuk jízdy na kole a aut, která těsně míjejí. Vše je spočítané a smyšlené, jen rychlost, povrch, mokro, brzda a strana auta jsou z modelu.
const R = Math.random, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, RATE = 24000;
// povrch: [valení, jeho výška Hz, kostky, zrnka, jejich výška Hz, tvrdost dopadu]
const SURF = {hard: [1, 1, 0, .05, 3600, 1], sett: [.8, .8, 1, .1, 3000, 1], gravel: [.8, .7, .1, 1, 2500, .7], grass: [.7, .5, .12, .1, 1500, .4], leaves: [.6, .6, .06, .6, 4200, .45], snow: [.35, .45, .04, .75, 950, .35], ice: [.7, .8, .03, .45, 2100, .8]};
// zvonek: kovová miska, každá složka je dvojice blízkých tónů, proto se chvěje; [Hz, síla, dozvuk]
const BELL = [[2140, .12, .34], [2156, .08, .36], [5320, .064, .15], [5371, .042, .14], [9480, .014, .05]];
export function ding(c, to, t) { for (const [d, k] of [[0, 1], [.17, .72]]) for (const [f, a, T] of BELL) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(a * k, t + d + .0015); g.gain.setTargetAtTime(0, t + d + .0015, T); o.connect(g).connect(to); o.start(t + d); o.stop(t + d + T * 8); } }

export class Pedal {
  constructor(s) {
    this.s = s; const c = s.c, {wl, wr, bl, br} = s.src, G = v => { const g = c.createGain(); g.gain.value = v; return g; }, bus = this.bus = G(1), roll = this.roll = G(1); roll.connect(bus);
    const lay = (src, type, f, q, to, pan = 0) => { const l = c.createBiquadFilter(), g = G(0), p = pan == null || pan ? s.pan(pan || 0) : null; l.type = type; l.frequency.value = f; l.Q.value = q; for (const x of [].concat(src)) x.connect(l); l.connect(g); (p ? g.connect(p) : g).connect(to); return {g: g.gain, f: l.frequency, p: p?.pan}; },
      loop = b => { const x = c.createBufferSource(); x.buffer = b; x.loop = true; x.start(); return x; }, osc = (type, f) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; };
    // kostky: 14,4 m jízdy po kamenech asi 15 cm, zadní kolo opakuje rány předního o metr později; rychlost přehrávání je rychlost kola
    const st = this.st = loop(s.buf(2.4, RATE, (d, r) => { const N = d.length, M = 96; for (let i = 0; i < M; i++) { const a = (.4 + .6 * R() ** 1.5) * (R() < .3 ? -1 : 1), p = (i + R() * .5) * N / M | 0, w = (.004 + .004 * R()) * r | 0; for (const [o, k] of [[0, 1], [.175 * r | 0, .65]]) for (let j = 0; j < w * 2; j++) d[(p + o + j) % N] += a * k * .6 * Math.sin(Math.PI * j / w) * (1 - j / w / 2); for (let j = 0; j < 90; j++) d[(p + j) % N] += a * .9 * (R() * 2 - 1) * Math.min(1, j / 5) * Math.exp(-j / 20); } }));
    // zrnka štěrku, sněhu a písku: stovky krátkých prasknutí různé síly
    const gr = this.gr = loop(s.buf(2, RATE, (d, r) => { const N = d.length; for (let i = 0; i < 900; i++) { const a = .08 + .9 * R() ** 4, p = R() * N | 0, m = (.0006 + .002 * R()) * r; for (let j = 0; j < m * 6; j++) d[(p + j) % N] += a * (R() * 2 - 1) * Math.min(1, j / 6) * Math.exp(-j / m); } }));
    this.L = {
      roll: lay(wl, 'bandpass', 600, .6, roll), body: lay(br, 'lowpass', 150, .6, roll), thud: lay(st, 'lowpass', 190, 1.2, roll), jar: lay(st, 'bandpass', 1050, 2.2, roll), clat: lay(st, 'bandpass', 2900, 2.6, roll), grit: lay(gr, 'bandpass', 2500, .5, roll), spray: lay(wr, 'highpass', 3000, .4, roll),
      windl: lay(bl, 'bandpass', 420, .5, bus, -.7), windr: lay(br, 'bandpass', 460, .5, bus, .7), hissl: lay(wl, 'bandpass', 1100, .4, bus, -.7), hissr: lay(wr, 'bandpass', 1180, .4, bus, .7)
    };
    // hrana pily puštěná úzkým filtrem je jedno cvaknutí: kmitočet pily = počet cvaknutí za vteřinu (24 zubů volnoběhu, 42 zubů převodníku)
    const fw = this.fw = osc('sawtooth', 20), ch = this.ch = osc('sawtooth', 50), wob = G(50); br.connect(wob); wob.connect(fw.detune); wob.connect(ch.detune); this.L.tick = lay(fw, 'bandpass', 3300, 2.5, bus); this.L.tick2 = lay(fw, 'bandpass', 5700, 4, bus);
    // řetěz zesílí při každém záběru, brzda o ráfek při každé otáčce kola
    const mod = (f, k) => { const o = osc('sine', f), d = G(k), m = G(1); o.connect(d).connect(m.gain); m.connect(bus); return [o.frequency, m]; }, [cf, cm] = mod(2, .45), [wf, wm] = mod(2, .3); this.cf = cf; this.wf = wf;
    this.L.chain = lay(ch, 'bandpass', 2500, 1.5, cm); this.L.chainh = lay(wr, 'bandpass', 3800, 1.5, cm); this.L.rub = lay(wl, 'bandpass', 1700, 1.1, wm); const sq = osc('triangle', 1480), vib = osc('sine', 7), vg = G(28); vib.connect(vg).connect(sq.frequency); this.L.sq = lay(sq, 'bandpass', 1900, .8, wm);
    // dvě nejbližší auta: pneumatiky a motor
    this.P = [0, 1].map(i => { const o = osc('sawtooth', 55); return {k: 'pass' + i, n: lay(i ? wr : wl, 'bandpass', 800, .5, s.air, null), m: lay(o, 'lowpass', 240, .6, s.air, null), o: o.frequency}; });
  }
  // každý snímek: odskok a dopad, hrana obrubníku, přední kolo zpět na zem
  frame(b, t) {
    if (!b) { this.hop = this.up = null; return; } const s = this.s, air = b.hp > 0, dt = (t - (this.ft || 0)) / 1000; this.ft = t; if (air != !!this.hop) { if (air) this.hit(.14); else this.hit(.35 + .65 * (b.jar || 0)); this.hop = air; } s.set(this.roll.gain, air ? 0 : 1, .018);
    if (!air && this.up != null && b.up != null && dt > .004 && dt < .2) { const k = (Math.abs(b.up - this.up) / dt - Math.abs(b.v * (b.sl || 0)) - .45) * Math.min(1, Math.abs(b.v) / 3); if (k > 0 && t > (this.ct || 0)) { this.ct = t + 450; this.hit(Math.min(.38, .16 + k * .3)); } }
    this.up = b.up; if (b.wh > .25) this.wl = 1; else if (this.wl && b.wh < .04) { this.wl = 0; this.hit(.3); }
  }
  // dopad, k síla 0 až 1: duté žuchnutí pneumatik (zadní kolo o chvíli později), zacinkání blatníků a plesknutí řetězu
  hit(k) {
    const s = this.s, c = s.c, t = c.currentTime + .004, h = (SURF[s.ground] || SURF.hard)[5], g = c.createGain(); g.gain.value = this.near || 1; g.connect(s.out); setTimeout(() => g.disconnect(), 1500);
    for (const [d, a] of [[0, 1], [.045, .7]]) { s.tone(105, t + d, .15, .23 * k * a, 'sine', [[.1, 52]], g); s.puff(h > .6 ? 420 : 260, .8, t + d, .06, .55 * k * a, .003, g); }
    if (k > .2) { for (let i = 0; i < 5; i++) s.puff(1300 + 2200 * R(), 7, t + .012 + .11 * R(), .03, .5 * k * h * (.4 + .6 * R()), .002, g); s.puff(2500, 2.5, t + .07, .035, .3 * k, .002, g); } if (h < .6) s.puff(1400, .6, t, .12, .12 * k, .01, g); if (s.wet > .3) s.puff(3600, .5, t + .01, .16, .1 * k * s.wet, .012, g);
  }
  // q: {v, ped šlape, go síla záběru, brake 0 až 1, near 1 z očí, méně zezadu}
  update(q, cars, dt) {
    const s = this.s, L = this.L, S = (l, v, T = .12) => s.set(l.g, v, T), f = (p, v, T = .12) => s.set(p, v, T);
    this.pass(cars || [], dt); if (!q) { if (this.in) { this.in = 0; this.out = s.c.currentTime + 2; for (const k in L) S(L[k], 0); } else if (this.out && s.c.currentTime > this.out) { this.out = 0; this.bus.disconnect(); } return; } if (!this.in) { this.in = 1; if (!this.out) this.bus.connect(s.out); this.out = 0; }
    const v = Math.min(12, q.v), u = Math.min(1.5, v / 6), [a, hz, cob, gt, gf] = SURF[s.ground] || SURF.hard, wet = s.ground == 'snow' ? 0 : s.wet, near = this.near = q.near, mv = sst(.15, 1.2, v), B = q.brake, hard = s.ground == 'hard' || s.ground == 'sett'; f(this.bus.gain, near, .2);
    // valení: s rychlostí sílí i stoupá, na mokru k němu přibude syčení vody
    S(L.roll, .075 * a * mv * u ** .8); f(L.roll.f, (380 + 75 * v) * hz); S(L.body, .1 * a * mv * u); S(L.spray, .036 * wet * mv * u * (hard ? 1 : .5)); f(L.spray.f, 2400 + 160 * v);
    // kostky drncají: duté rány, rám a blatníky; při rychlé jízdě rány splývají
    f(this.st.playbackRate, clamp(v / 6, .12, 1.7)); S(L.thud, .25 * cob * mv * (.45 + .55 * u)); S(L.jar, 1.7 * cob * mv * (.25 + .75 * u)); S(L.clat, 1.1 * cob * mv * u); f(this.gr.playbackRate, clamp(v / 5, .15, 1.7)); S(L.grit, .42 * gt * mv * (.35 + .65 * u)); f(L.grit.f, gf * (.85 + .15 * u));
    // volnoběh cvaká, jen když se nešlape
    const fr = q.ped ? 0 : sst(.5, 1.3, v); f(this.fw.frequency, Math.max(4, v / 2.1 * 24), .08); S(L.tick, .3 * fr * (.5 + .5 * u), q.ped ? .03 : .07); S(L.tick2, .24 * fr * (.5 + .5 * u), q.ped ? .03 : .07);
    const cad = .35 + v * .19, pd = q.ped ? .55 + .45 * clamp(1.4 - v / 7, 0, 1) * q.go : 0; f(this.ch.frequency, cad * 42, .1); f(this.cf, cad * 2, .1); S(L.chain, .1 * pd * (1 - .3 * wet), .07); S(L.chainh, .04 * pd * (1 + .6 * wet), .07);
    // vítr kolem uší roste s druhou mocninou rychlosti
    const w = u * u * (1 + .35 * (s.gust || 0)), sl = Math.sin(s.c.currentTime * .9) * .15; S(L.windl, .15 * w * (1 + sl), .3); S(L.windr, .15 * w * (1 - sl), .3); S(L.hissl, .016 * w * u, .3); S(L.hissr, .016 * w * u, .3); f(L.windl.f, 260 + 38 * v, .3); f(L.windr.f, 285 + 40 * v, .3);
    // špalíky o ráfek, za mokra před zastavením zapísknou
    f(this.wf, Math.max(.3, v / 2.1)); S(L.rub, .06 * B * sst(.1, 1.5, v) * (1 + .5 * wet), .06); f(L.rub.f, 1300 + 90 * v); S(L.sq, .022 * B * B * sst(.3, .9, v) * (1 - sst(2.2, 4.5, v)) * (.12 + .88 * sst(.25, .6, wet)), .06);
  }
  // auta do 32 m: [auto, vzdálenost, strana, síla]; hlas si své auto drží, aby přejelo ze strany na stranu plynule
  pass(C, dt) {
    const s = this.s, used = new Set; for (const h of this.P) { let m = .01, q = null; for (const c of C) { if (used.has(c[0]) || this.P.some(o => o != h && s.id[o.k]?.id === c[0])) continue; const k = c[3] * (s.id[h.k]?.id === c[0] ? 1.6 : 1); if (k > m) { m = k; q = c; } }
      if (q) used.add(q[0]); const b = s.who(h.k, q && {id: q[0], q}), T = .1; if (!b) { s.set(h.n.g, 0, .1); s.set(h.m.g, 0, .1); h.d = null; continue; } const [c, d, p, a] = q, vr = h.d == null || !dt ? 0 : clamp((d - h.d) / dt, -25, 25), dop = 340 / (340 + vr), v = Math.min(1.2, c.v / 14); h.d = d;
      s.set(h.n.g, a * (.05 + .95 * v) * .4 * (1 + .35 * s.wet), T); s.set(h.n.f, (480 + 42 * c.v + 900 * s.wet) * dop * (.75 + .5 * a), T); s.set(h.n.p, p, T); s.set(h.m.g, a * .11 * (.5 + .5 * v), T); s.set(h.o, (38 + 26 * (c.v % 7.5) / 7.5) * dop, T); s.set(h.m.p, p, T); }
  }
}
