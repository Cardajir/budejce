// Vzduch nad městem: mraky a jejich stíny na zemi, kouř z komínů a ptáci. Mraky plují podle skutečného větru,
// jejich tvar, kouř i ptáci jsou ilustrační.
import * as T from 'three';

// Hustota mraků ve směru pohledu. Stejný vzorec počítá oblohu i stíny, proto mrak před sluncem opravdu stíní místo, kde stojíte.
export const CLOUD_H = 1400;
export const CLOUDS = `float fb(vec2 p,int n){float a=0.,w=.5;for(int i=0;i<n;i++){a+=w*ns(p);p=mat2(1.62,1.22,-1.22,1.62)*p+7.;w*=.5;}return a;}
float cov(vec2 q,int n){return smoothstep(.72-cloud*.62,mix(.95,.6,cloud),fb(q,n)+.12);}`;

export class Air {
  constructor({world, U, hash, bounds, chimneys, zat, mobile}) {
    Object.assign(this, {U, zat, chim: chimneys}); this.off = new T.Vector2(); this.wind = new T.Vector2(1, .3); this.f = 0;
    // stíny mraků pro celé město v jedné malé textuře
    this.rt = new T.WebGLRenderTarget(256, 256, {depthBuffer: false}); this.rt.texture.minFilter = this.rt.texture.magFilter = T.LinearFilter; this.rt.texture.generateMipmaps = false; U.cldMap.value = this.rt.texture;
    this.cu = {cloud: {value: .3}, off: {value: this.off}, sd: {value: new T.Vector3(0, 1, 0)}, bnd: U.bnd};
    this.qs = new T.Scene(); this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({uniforms: this.cu, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform float cloud;uniform vec2 off;uniform vec3 sd;uniform vec4 bnd;varying vec2 u;${hash}${CLOUDS}
      void main(){vec2 w=mix(bnd.xz,bnd.yw,u)*vec2(1.,-1.);gl_FragColor=vec4(vec3(cov((w/${CLOUD_H}.+sd.xz/(max(sd.y,.04)+.12))*1.5+off,4)),1.);}`})); q.frustumCulled = false; this.qs.add(q);
    // kouř: 56 obláčků z komína teplárny, zbytek z domovních komínů poblíž
    this.big = [[832.4, -827, 120]].map(([x, y, h]) => [x, y, zat(x, y) + h]); this.nh = mobile ? 14 : 34; const NB = 64, NS = 16, n = NB + this.nh * NS; this.NB = NB; this.NS = NS;
    const g = new T.BufferGeometry(); this.src = new T.BufferAttribute(new Float32Array(n * 3), 3); const ph = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const b = i < NB; ph[i * 2] = b ? i / NB : ((i - NB) % NS) / NS + ((i - NB) / NS | 0) * .137; ph[i * 2 + 1] = b ? 1 : 0; if (b) this.src.setXYZ(i, this.big[0][0], this.big[0][2], -this.big[0][1]); else this.src.setXYZ(i, 0, -9999, 0); }
    g.setAttribute('position', this.src); g.setAttribute('ph', new T.BufferAttribute(ph, 2));
    this.su = {time: U.time, px: {value: 800}, wv: {value: new T.Vector2()}, col: {value: new T.Color()}, am: {value: 1}};
    this.smoke = new T.Points(g, new T.ShaderMaterial({transparent: true, depthWrite: false, uniforms: this.su, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
      vertexShader: `uniform float time,px;uniform vec2 wv;attribute vec2 ph;varying float a;varying vec2 s;void main(){bool b=ph.y>.5;float L=b?48.:8.,k=time/L+ph.x,g=fract(k),t=g*L,sd=floor(k)*3.7+ph.x*61.;s=vec2(fract(sin(sd)*437.),fract(sin(sd*1.7)*911.));vec3 p=position;float w=length(wv);
       vec2 j=(s-.5);if(b){p.y+=70.*(1.-exp(-t/15.))/(1.+.12*w)+3.;p.xz+=wv*1.25*t*(1.-exp(-t*.25))+j*t*.9;}else{p.y+=3.6*(1.-exp(-t*.55))/(1.+.1*w)+.2;p.xz+=wv*.55*t*(1.-exp(-t*.8))+j*t*.22;}
       vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min((b?7.+1.35*t:.45+.3*t)*px*2./-m.z,900.);a=smoothstep(0.,.05,g)*pow(1.-g,b?1.1:1.5)*(b?.42:.26)*smoothstep(1.,4.,-m.z);}`,
      fragmentShader: `uniform vec3 col;uniform float am;varying float a;varying vec2 s;${hash}void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;float n=ns(q*5.+s*40.)*.6+ns(q*11.+s*70.)*.4;float d=smoothstep(1.,.15,r+(n-.5)*.75);if(d*a<.004)discard;gl_FragColor=vec4(col*(.78+.5*(n-.5)-.25*q.y),d*a*am);}`}));
    this.smoke.frustumCulled = false; this.smoke.renderOrder = 3; world.add(this.smoke);
    // ptáci krouží nad věží, řekou a parky
    const W = [[117, 86, 62, 34], [-150, -330, 24, 46], [-376, -815, 48, 30], [16, -22, 38, 42], [-1130, 290, 34, 60]], N = 60, bg = new T.BufferGeometry();
    bg.setAttribute('position', new T.Float32BufferAttribute([0, 0, .2, 0, 0, -.24, .1, 0, 0, 0, 0, .2, -.1, 0, 0, 0, 0, -.24, .04, 0, .12, .04, 0, -.1, .52, 0, -.12, -.04, 0, .12, -.52, 0, -.12, -.04, 0, -.1], 3));
    const o = new Float32Array(N * 4), q2 = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const w = W[i % 5], a = Math.random; o.set([w[0], zat(w[0], w[1]) + w[2] + a() * 14, -w[1], w[3] * (.5 + a() * .7)], i * 4); q2.set([(i / 5 | 0) * .16 + a() * .35, a() * 6, 8 + a() * 3, .8 + a() * .4], i * 4); }
    const ig = new T.InstancedBufferGeometry(); ig.setAttribute('position', bg.attributes.position); ig.setAttribute('o', new T.InstancedBufferAttribute(o, 4)); ig.setAttribute('q', new T.InstancedBufferAttribute(q2, 4)); ig.instanceCount = N;
    this.bu = {time: U.time, col: this.su.col}; this.birds = new T.Mesh(ig, new T.ShaderMaterial({side: T.DoubleSide, uniforms: this.bu, vertexShader: `uniform float time;attribute vec4 o,q;void main(){float t=time*q.z/o.w+q.x*3.,b=sin(time*.23+q.y),c=cos(t),s=sin(t),r=o.w*(1.+.25*sin(t*.7+q.y));vec3 p=position*q.w;float gl=smoothstep(-.2,.5,sin(time*.6+q.y*3.));p.y+=abs(p.x)*(sin(time*13.+q.y*9.)*.75*gl+.12);vec2 d=vec2(-s,c);vec3 f=vec3(d.x,0.,d.y),l=vec3(c,.45,s);p=o.xyz+vec3(c*r,b*5.,s*r)+f*p.z+normalize(l)*p.x+vec3(0.,1.,0.)*p.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: 'uniform vec3 col;void main(){gl_FragColor=vec4(col*.09+.004,1.);}'}));
    this.birds.frustumCulled = false; world.add(this.birds);
  }
  // dir: odkud vítr vane ve stupních, v: km/h; bez údaje o směru platí převládající západní
  set({dir, v, cloud, sun, temp, day, rain, sunC}) {
    const a = (dir ?? 270) * Math.PI / 180, s = (v || 0) / 3.6; this.wind.set(-Math.sin(a) * s, Math.cos(a) * s); this.cu.cloud.value = cloud; this.cu.sd.value.copy(sun);
    const cold = temp == null ? 0 : temp; this.heat = cold < 13; this.am = Math.min(1, Math.max(0, (13 - cold) / 9)); this.su.am.value = .45 + .55 * this.am;
    this.su.wv.value.copy(this.wind); this.su.col.value.setRGB(.62, .65, .7).multiplyScalar(.05 + .75 * day).add(new T.Color().copy(sunC).multiplyScalar(.09));
    this.smoke.visible = this.heat; this.birds.visible = day > .6 && !rain; this.sx = 1e9; this.sy = 0;
  }
  update(ren, cam, dt, px) {
    this.off.addScaledVector(this.wind, -dt * 1.5 / CLOUD_H * (1.6)); this.su.px.value = px; const x = cam.position.x, y = -cam.position.z;
    if (this.f++ % 20 == 0) { const t = ren.getRenderTarget(), m = ren.toneMapping; ren.toneMapping = T.NoToneMapping; ren.setRenderTarget(this.rt); ren.render(this.qs, this.qc); ren.setRenderTarget(t); ren.toneMapping = m; }
    if (this.heat && Math.hypot(x - this.sx, y - this.sy) > 45) {
      this.sx = x; this.sy = y; const l = []; for (const c of this.chim) { const d = Math.hypot(c[0] - x, c[1] - y), h = Math.abs(Math.sin(c[0] * 12.9 + c[1] * 78.2) * 437.5) % 1; if (d < 420 && c[4] - this.zat(c[0], c[1]) < 27 && h < .12 + .34 * this.am) l.push([d, c]); } l.sort((a, b) => a[0] - b[0]);
      for (let i = 0; i < this.nh; i++) { const c = l[i]?.[1]; for (let k = 0; k < this.NS; k++) c ? this.src.setXYZ(this.NB + i * this.NS + k, c[0], c[4], -c[1]) : this.src.setXYZ(this.NB + i * this.NS + k, 0, -9999, 0); } this.src.needsUpdate = true;
    }
  }
}
