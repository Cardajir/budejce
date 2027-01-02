// Fotka z města: stojící scéna se nakreslí několikrát s posunem o zlomek bodu a jiným rozhozením vzorků, průměr nemá schody ani šum.
// Kreslí se stranou do většího obrazu, než má obrazovka; na obrazovce zatím stojí poslední snímek.
import * as T from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';

const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', M = (f, o = {}) => new T.ShaderMaterial({uniforms: {t: {value: null}, a: {value: 1}}, vertexShader: VS, fragmentShader: 'uniform sampler2D t;uniform float a;varying vec2 vUv;' + f, depthTest: false, depthWrite: false, ...o});
export class Photo {
  // size(): šířka, výška a hustota bodů obrazovky; before/after se volají kolem každého kreslení
  constructor({ren, scene, cam, comp, fx, bloom, U, film, size, before, after}) { Object.assign(this, {ren, scene, cam, comp, fx, bloom, U, film, size, before, after}); this.on = false; }
  begin(done) {
    const [w, h, d] = this.size(), gl = this.ren.getContext(), lim = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)), p = Math.max(d, Math.min(d * 2, Math.sqrt((this.film ? 8.4e6 : 4.7e6) / (w * h)), lim / Math.max(w, h)));
    Object.assign(this, {on: true, k: 0, n: this.film ? 24 : 12, done, w, h, d, p, t: performance.now(), px: new Map()}); const {comp} = this;
    if (p > d) { comp.setPixelRatio(p); comp.setSize(w, h); this.bloom.setSize(w * d, h * d); }   // záře má být stejně široká jako na obrazovce
    this.scene.traverse(o => { const u = o.material?.uniforms; for (const k of ['px', 'pr']) if (typeof u?.[k]?.value == 'number') this.px.set(u[k], u[k].value); });   // velikost světel a kapek je v bodech
    this.W = comp.renderTarget1.width; this.H = comp.renderTarget1.height; this.acc = new T.WebGLRenderTarget(this.W, this.H, {type: T.HalfFloatType, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter});
    this.add ??= M('void main(){vec3 c=texture2D(t,vUv).rgb;gl_FragColor=vec4(c*c,a);}', {transparent: true}); this.out ??= M('void main(){vec3 q=fract(vec3(gl_FragCoord.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);gl_FragColor=vec4(sqrt(texture2D(t,vec2(vUv.x,1.-vUv.y)).rgb)+(fract((q.x+q.y)*q.z)+fract((q.x+q.z)*q.y)-1.)*.006,1.);}'); this.q ??= new FullScreenQuad(this.add);
  }
  // jeden snímek do průměru; na slabší kartě se skončí dřív
  step() {
    const {ren, cam, comp, k} = this, r = this.p / this.d, R = (x, y) => (x * (k + 1) + y) % 1;
    for (const [u, v] of this.px) u.value = v * r; cam.setViewOffset(this.W, this.H, R(.7548777, .5) - .5, R(.5698403, .5) - .5, this.W, this.H); this.U.shS.value = this.fx.u.sd.value = (k * .618034) % 1; comp.renderToScreen = false; this.before();
    try { comp.render(); } finally { this.after(); comp.renderToScreen = true; cam.clearViewOffset(); this.U.shS.value = this.fx.u.sd.value = 0; for (const [u, v] of this.px) u.value = v; }
    const ac = ren.autoClear, o = ren.getRenderTarget(); ren.autoClear = false; this.q.material = this.add; this.add.uniforms.t.value = comp.readBuffer.texture; this.add.uniforms.a.value = 1 / (k + 1); ren.setRenderTarget(this.acc); this.q.render(ren); ren.setRenderTarget(o); ren.autoClear = ac;
    if (++this.k >= this.n || this.k > 3 && performance.now() - this.t > 2500) this.finish();
  }
  finish() {
    const {ren, W, H, done} = this, rt = new T.WebGLRenderTarget(W, H, {depthBuffer: false}), b = new Uint8ClampedArray(W * H * 4), o = ren.getRenderTarget(); this.q.material = this.out; this.out.uniforms.t.value = this.acc.texture; ren.setRenderTarget(rt); this.q.render(ren); ren.setRenderTarget(o); ren.readRenderTargetPixels(rt, 0, 0, W, H, b); rt.dispose(); this.stop();
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(new ImageData(b, W, H), 0, 0); done(c);
  }
  // vrátí obraz do velikosti obrazovky
  stop() { if (!this.on) return; this.on = false; this.acc.dispose(); this.acc = null; if (this.p > this.d) { const [w, h, d] = this.size(); this.comp.setPixelRatio(d); this.comp.setSize(w, h); } this.px.clear(); }
}
