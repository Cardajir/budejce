// Zima zblízka: hrázky sněhu odhrnuté k obrubníku a pára od úst. Obojí je odhad podle výšky sněhu a teploty z předpovědi; bez sněhu a v teple se nekreslí nic.
import * as T from 'three';
import {POSE} from './figures.js';

const KEEP = {transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor};   // značku pro odrazy v alfě nepřepsat
const sst = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, rnd = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5; return s - Math.floor(s); };
const PUFF = 6, LEN = 1.9;

export class Winter {
  constructor({scene, world, U, zat, patch, std, gs, ppl, lens, mobile}) {
    Object.assign(this, {world, zat, patch, std, gs, ppl, lens}); this.R = mobile ? 42 : 72; this.cap = mobile ? 260 : 900; this.x = this.y = 1e9; this.d = -1; this.ud = {value: 0}; this.m4 = new T.Matrix4(); this.v = new T.Vector3();
    const n = this.n = mobile ? 7 : 16, g = new T.BufferGeometry(), ph = new Float32Array(n * PUFF * 2); this.P = new T.BufferAttribute(new Float32Array(n * PUFF * 3), 3); this.D = new T.BufferAttribute(new Float32Array(n * PUFF * 3), 3); this.P.usage = this.D.usage = T.DynamicDrawUsage;
    g.setAttribute('position', this.P); g.setAttribute('d', this.D); this.u = {time: U.time, px: {value: 600}, lt: {value: 1}, am: {value: 0}, wnd: U.wnd};
    for (let i = 0; i < n * PUFF; i++) { ph[i * 2] = i % PUFF / PUFF; ph[i * 2 + 1] = rnd(i, 3); } g.setAttribute('k', new T.BufferAttribute(ph, 2));
    // výdech: první třetina dechu, obláčky vyjdou za sebou, zpomalí, stoupají a rozplynou se; d = směr obličeje a fáze člověka
    this.puff = new T.Points(g, new T.ShaderMaterial({...KEEP, uniforms: this.u,
      vertexShader: 'uniform float time,px;uniform vec2 wnd;attribute vec3 d;attribute vec2 k;varying float f;varying vec2 s;void main(){float t=fract(time*.27+d.z)*3.7-k.x*.7,g=clamp(t/1.25,0.,1.);s=vec2(k.y,d.z);vec3 p=position;p.xz+=d.xy*.42*(1.-exp(-2.6*g));p.xz+=vec2(wnd.x,-wnd.y)*.05*g*g;p.y+=(.16*g-.05)*g+(k.y-.5)*.07*g;vec4 m=viewMatrix*vec4(p,1.);float D=-m.z;gl_Position=projectionMatrix*m;gl_PointSize=min((.07+.34*g)*px/D,260.);f=step(0.,t)*smoothstep(0.,.08,g)*pow(1.-g,1.4)*smoothstep(20.,11.,D)*smoothstep(.6,1.4,D);if(f<.01||D<.5)gl_Position=vec4(2.,2.,2.,1.);}',
      fragmentShader: 'uniform float lt,am;varying float f;varying vec2 s;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.,w=sin(q.x*9.+s.x*40.)*sin(q.y*8.+s.y*50.);float a=smoothstep(1.,.1,r+w*.22)*f*am;if(a<.004)discard;gl_FragColor=vec4(vec3(.78,.8,.82)*lt,a);}'}));
    this.puff.frustumCulled = false; this.puff.visible = false; this.puff.renderOrder = 4; scene.add(this.puff);
  }
  // hrouda hrázky: 1,9 m dlouhá, 0,7 m široká, k oběma koncům se ztrácí; z vozovky strmější
  make() {
    const g = new T.PlaneGeometry(LEN, .7, 14, 7).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / LEN * 2, b = p.getZ(i) / .35, e = Math.max(0, 1 - a * a), c = Math.max(0, 1 - b * b); p.setY(i, e * Math.sqrt(c) * (.82 + .18 * Math.sin(a * 7 + b * 2) + .14 * Math.sin(a * 17 - b * 5)) - .04); p.setZ(i, p.getZ(i) * (.78 + .22 * Math.sqrt(e)) + .05 * Math.sin(a * 9)); } g.computeVertexNormals();
    const R = this.R, m = this.bank = new T.InstancedMesh(g, this.patch(this.std({}), {k: 'bnk', b: 1, u2: {uD: this.ud}, vd: 'varying vec2 vB;', v: `vB=vec2(position.y,position.z/.35);transformed.y-=.3*smoothstep(${R - 16}.,${R}.,distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz,cameraPosition))/max(.05,length(instanceMatrix[1].xyz));`, fd: 'uniform float uD;varying vec2 vB;',
      // nahoře čistší, dole a k vozovce špína, sůl a písek od kol; hroudy dělá výška xB
      c: 'float a=ns(vW.xz*3.1+vW.y*5.),b=ns(vW.xz*11.+vW.y*9.),d=ns(vW.xz*37.+vW.y*31.),nr=smoothstep(.03,.006,fwidth(vW.x)+fwidth(vW.z)),dr=clamp(smoothstep(.85,.1,vB.x+(a-.5)*.8-.25*vB.y)*(.4+.45*b)+.3*uD*(.4+b),0.,.9);vec3 c=mix(vec3(.8,.83,.87)*(.86+.2*b),mix(vec3(.33,.32,.3),vec3(.17,.155,.135),d),dr);c=mix(c,vec3(.1,.09,.08),step(.965-.05*uD,h1(floor(vW.xz*55.)+floor(vW.y*55.)))*nr*.7*snow);xB=((a*.05+b*.035)+d*.009)*nr;xR=mix(.9,.55,wet);diffuseColor.rgb=c;xE=c*lampL(0.)*1.1;'}), this.cap);
    m.frustumCulled = false; m.receiveShadow = true; m.count = 0; this.world.add(m);
  }
  // rozmístění kolem kamery; přechody, vjezdy a zastávky jsou prohrnuté
  lay(x, y) {
    const {gs, bank: m, m4: M, R} = this, h = .11 + .16 * sst(.01, .16, this.d); let n = 0; const seen = new Set();
    for (let i = -R; i <= R; i += 20) for (let j = -R; j <= R; j += 20) { const k = gs.key(x + i, y + j); if (seen.has(k)) continue; seen.add(k);
      for (const [A, B, nA, nB, s, id, fl, s0, s1] of gs.J.get(k)?.kerb || []) {
        if (fl == 3) continue; const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy); if (L < .05 || Math.hypot((A[0] + B[0]) / 2 - x, (A[1] + B[1]) / 2 - y) > R + L / 2) continue;
        const st = 1.15, q0 = Math.ceil(s / st); if (q0 * st >= s + L) continue; const {low, at} = gs.cuts(A, B, L, s, fl, s0, s1, id);
        for (let q = q0; q * st < s + L && n < this.cap; q++) {
          const t = (q * st - s) / L, r = rnd(q, id), big = Math.sin(q * .31 + id) + Math.sin(q * .13 + id * 2.1); if (big < -.95 || r < .06 || low(t) > .02 || at(t)) continue;
          const o = -.17 - .12 * rnd(q, id + 9), X = A[0] + dx * t + (nA[0] + (nB[0] - nA[0]) * t) * o, Y = A[1] + dy * t + (nA[1] + (nB[1] - nA[1]) * t) * o; if ((X - x) ** 2 + (Y - y) ** 2 > R * R) continue;
          const sx = .85 + .35 * r, sy = h * (.62 + .22 * big + .5 * rnd(q, id + 5)), sz = .75 + .45 * rnd(q, id + 2); M.makeRotationY(Math.atan2(dy, dx) + (r - .5) * .16 + (r * 7 % 1 < .5 ? Math.PI : 0)).scale(this.v.set(sx, sy, sz)).setPosition(X, this.zat(X, Y) + .17, -Y); m.setMatrixAt(n++, M); } } }
    m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true;
  }
  // depth: výška sněhu v m, temp: °C, h: výška kamery nad zemí, lt: jas okolí
  update(cam, h, lt, depth, temp) {
    const x = cam.position.x, y = -cam.position.z, d = h < 40 && depth > .012 ? Math.round(depth * 100) / 100 : 0;
    if (d) { this.ud.value = sst(-1, 2, temp); if (!this.bank) this.make(); const now = performance.now(); if (d != this.d || Math.hypot(x - this.x, y - this.y) > 9 || now - this.t > 4000) { this.d = d; this.x = x; this.y = y; this.t = now; this.lay(x, y); } this.bank.visible = this.bank.count > 0; } else if (this.bank) { this.bank.visible = false; this.d = -1; }
    const am = h < 12 ? .7 * sst(9, -2, temp) : 0, F = this.ppl.fig; this.puff.visible = false; if (am < .02 || !F?.ids) return; let n = 0; const {v, n: N, P, D} = this, near = [];
    for (const w of F.all) { const no = [POSE.ride, POSE.sit, POSE.halt, POSE.scoot].map(p => w.pose?.[p]?.[0]), z = w.mz ??= w.at(6).z + .12; for (const m of w.mesh || []) for (let i = 0; i < m.n; i++) { const e = m.instanceMatrix.array, o = i * 16; if (Math.abs(e[o + 12] - x) > 19 || Math.abs(e[o + 14] + y) > 19 || no.includes(m.an.array[i * 4])) continue; near.push([Math.hypot(e[o + 12] - x, e[o + 14] + y), w, m, i, z]); } }
    near.sort((a, b) => a[0] - b[0]);
    for (const [, w, m, i, z] of near.slice(0, N)) {
      const e = m.instanceMatrix.array, o = i * 16; v.set(0, w.h - .18, z); this.m4.fromArray(e, o); v.applyMatrix4(this.m4); const l = Math.hypot(e[o + 8], e[o + 10]) || 1; for (let k = 0; k < PUFF; k++) { P.setXYZ(n * PUFF + k, v.x, v.y, v.z); D.setXYZ(n * PUFF + k, e[o + 8] / l, e[o + 10] / l, m.sd.array[i * 4] * .37 % 1); } n++; }
    if (n) { this.u.px.value = this.lens(); this.u.lt.value = lt; this.u.am.value = am; P.needsUpdate = D.needsUpdate = true; this.puff.geometry.setDrawRange(0, n * PUFF); this.puff.visible = true; }
  }
}
