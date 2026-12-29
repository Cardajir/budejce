// Noc: mapa světla kolem kamery (lampy, výlohy, vánoční strom), slavnostní osvětlení a adventní výzdoba.
// Místa lamp a obchodů jsou skutečná (OSM), jejich síla, barva a celá výzdoba jsou odhad.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// stavby s nočním nasvícením: x, y, poloměr, výška, kam až světlo sahá (radnici, kašnu a nádraží svítí square.js)
const FLOOD = [[116, 86.2, 9, 78], [132, 62, 27, 42], [-188, 121, 14, 40], [-165, 117, 13, 40], [-143, 112, 14, 40], [-151, 72, 6, 56], [-161, 319, 9, 34], [194, -243, 36, 30], [-372, -760, 8, 52], [61, -275, 27, 24]];
// světlo lamp v bodě: r = osvětlení země, g = osvětlení stěny ve výšce lampy, a = g krát výška země, b = světlo z výloh
// stěny berou světlo z místa kousek před sebou, takže svítí jen strana k lampě
export const LAMP = `uniform sampler2D locMap;uniform vec3 locB;
vec3 wN(){
#ifdef FLAT_SHADED
vec3 n=cross(dFdx(vW),dFdy(vW));
#else
vec3 n=(vec4(vNormal,0.)*viewMatrix).xyz;
#ifdef DOUBLE_SIDED
if(!gl_FrontFacing)n=-n;
#endif
#endif
return n/max(length(n),1e-9);}
vec3 lampL(float h){if(night<.01)return vec3(0.);vec3 n=wN();vec2 p=vec2(vW.x,-vW.z),o=vec2(n.x,-n.z)*2.;float u=smoothstep(.35,.75,n.y),k=1.-smoothstep(.82,.98,max(abs(p.x-locB.x),abs(p.y-locB.y))/max(locB.z,1e-3));o*=1.-u;
 float R=0.,G=0.,S=0.,fc=.7,hh=h;if(k<1.){R=G=texture2D(lampMap,(p+o-bnd.xz)/(bnd.yw-bnd.xz)).r;}
 if(k>0.){vec2 q=(p-locB.xy)/locB.z*.5+.5,e=o/locB.z*.5;vec4 a=textureLod(locMap,q+e,0.);float b=u>.99?a.g:textureLod(locMap,q-e,0.).g;
  R=mix(R,a.r,k);G=mix(G,a.g,k);S=a.b*k;hh=mix(h,vW.y-a.a/max(a.g,1e-3),k);fc=mix(fc,clamp(.42+(a.g-b)/(a.g+b+1e-3)*2.4,.1,1.),k);}
 float g=G/(1.+G*(hh-5.)*(hh-5.)*.04)*fc*mix(1.,.28,smoothstep(5.5,10.,hh))*1.05,r=R*mix(1.,.03,smoothstep(3.5,7.,hh));
 return night*(vec3(1.,.69,.38)*mix(g,r,u)+vec3(1.,.82,.58)*S*1.6*mix(.32,1.,u)*smoothstep(3.6,.8,hh));}
// reflektory zdola na věže a kostely
vec3 floodL(){if(night<.01)return vec3(0.);vec2 p=vec2(vW.x,-vW.z);float s=0.;vec4 F[${FLOOD.length}]=vec4[${FLOOD.length}](${FLOOD.map(f => `vec4(${f.map(v => v.toFixed(1))})`)});
 for(int i=0;i<${FLOOD.length};i++){vec2 d=p-F[i].xy;if(dot(d,d)<F[i].z*F[i].z)s=mix(1.,.3,smoothstep(2.,F[i].w,vW.y))*smoothstep(-1.,5.,vW.y);}
 if(s<=0.)return vec3(0.);vec3 n=wN();return vec3(1.,.8,.5)*night*s*.5*(.3+.7*max(0.,.62+dot(normalize(n.xz+1e-4),vec2(.55,.83))*.38))*mix(1.,.05,smoothstep(.05,.45,n.y));}`;
// podíl rozsvícených oken během dne, mění se plynule, takže okna zhasínají po jednom
export const WINDOWS = 'float evn(float h){return .05+.42*smoothstep(4.8,6.6,h)*(1.-smoothstep(7.4,9.5,h))+.14*smoothstep(8.,9.,h)*(1.-smoothstep(15.,17.,h))+.5*smoothstep(15.2,18.4,h)*(1.-smoothstep(20.6,23.3,h))+.05*smoothstep(15.,17.,h);}';

export class Night {
  // P = lampy [x, y, výška, …]
  constructor({U, P, mobile}) {
    this.U = U; this.P = P; this.N = mobile ? 320 : 512; this.h0 = mobile ? 100 : 130; this.max = mobile ? 700 : 1400; this.key = ''; this.extra = [];
    this.rt = new T.WebGLRenderTarget(this.N, this.N, {type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter});
    const g = this.g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const k of ['a', 'b']) g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(this.max * 4), 4).setUsage(T.DynamicDrawUsage));
    const m = new T.ShaderMaterial({uniforms: {B: this.B = {value: new T.Vector3()}}, depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor,
      // a = x, y, výška země, síla; b = 0 lampa, jinak směr z výlohy ven a poloviční šířka
      vertexShader: 'attribute vec4 a,b;uniform vec3 B;varying vec2 p;flat varying vec4 vA,vB;void main(){vA=a;vB=b;p=position.xy*(b.z>0.?7.:34.);gl_Position=vec4((a.xy+p-B.xy)/B.z,0.,1.);}',
      fragmentShader: `varying vec2 p;flat varying vec4 vA,vB;void main(){if(vB.z>0.){float d=dot(p,vB.xy),u=abs(dot(p,vec2(-vB.y,vB.x)));gl_FragColor=vec4(0.,0.,vA.w*smoothstep(-.9,-.2,d)*exp(-max(d,0.)*.42)*smoothstep(vB.z+.5+d*.55,vB.z-.7+d*.1,u)*smoothstep(6.8,4.,d),0.);return;}
        float d=dot(p,p),w=max(0.,1.-d/1156.);w*=w;float g=vA.w*w/(1.+d*.04);gl_FragColor=vec4(vA.w*w*pow(1.+d/52.,-1.5),g,0.,g*vA.z);}`});
    this.sc = new T.Scene(); const q = new T.Mesh(g, m); q.frustumCulled = false; this.sc.add(q); this.cam = new T.OrthographicCamera(); U.locMap.value = this.rt.texture;
  }
  // výlohy: síla světla podle toho, jestli je otevřeno
  shops(list) { this.sh = list; this.key = ''; }
  // přepočítá mapu, jen když se kamera dost posune nebo se změní výlohy
  update(ren, x, y, H) {
    if (this.U.night.value < .01) return; let h = this.h0; while (h < H * 1.5 && h < 520) h *= 1.5;
    if (this.key == h && Math.max(Math.abs(x - this.x), Math.abs(y - this.y)) < h * .16) return; const t = 2 * h / this.N; this.key = h; this.x = x = Math.round(x / t) * t; this.y = y = Math.round(y / t) * t;
    const {a, b} = this.g.attributes, A = a.array, C = b.array, P = this.P, R = h + 34; let n = 0; const add = (X, Y, z, s, nx = 0, ny = 0, w = 0) => { if (n >= this.max || Math.abs(X - x) > R || Math.abs(Y - y) > R) return; A.set([X, Y, z, s], n * 4); C.set([nx, ny, w, 0], n++ * 4); };
    for (const q of this.extra) if (q.on) add(...q.v); if (h < 400) for (const q of this.sh || []) if (q.s) add(q.x - q.nx * .8, q.y - q.ny * .8, 0, q.s, q.nx, q.ny, 1.8); for (let i = 0; i < P.length; i += 3) add(P[i], -P[i + 2], P[i + 1] - 6, 1);
    this.g.instanceCount = n; for (const q of [a, b]) { q.clearUpdateRanges(); q.addUpdateRange(0, n * 4); q.needsUpdate = true; } this.B.value.set(x, y, h); this.U.locB.value.set(x, y, h);
    const o = ren.getRenderTarget(), c = ren.getClearColor(new T.Color()), al = ren.getClearAlpha(); ren.setRenderTarget(this.rt); ren.setClearColor(0, 0); ren.clear(); ren.render(this.sc, this.cam); ren.setRenderTarget(o); ren.setClearColor(c, al);
  }
}

// ---------- adventní výzdoba
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, HT = 15.5, env = t => 3.75 * (1 - t) ** .88 + .12;
// větvička smrku: osa, postranní větvičky a jehličí
function twig() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c = cv.getContext('2d'); let s = 1; const R = () => rnd(s++), nd = (x, y, a, l) => { c.strokeStyle = `hsl(${128 + R() * 26},${26 + R() * 18}%,${13 + R() * 17}%)`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); };
  const br = (x, y, a, L, w) => { for (let i = 0; i < L * 1.5; i++) { const d = i / 1.5, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, l = 10 * (1 - .4 * d / L); for (const e of [-1, 1]) nd(X, Y, a + e * (.75 + R() * .5), l * (.7 + .5 * R())); } c.strokeStyle = '#33261a'; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke(); };
  for (let i = 0; i < 15; i++) { const u = i / 15, x = 8 + u * 205; for (const e of [-1, 1]) br(x, 64, e * (.8 - .2 * u), (58 * Math.sin(Math.PI * Math.min(1, u * .75 + .3)) + 6) * (.8 + .3 * R()), 1.5); } br(2, 64, 0, 236, 3);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
// strom na náměstí: větve v patrech, řetězy světel, baňky a hvězda; pts = vzhled světel
export function spruce({patch, std, U, GLOW, px, mobile}) {
  const G = new T.Group(), P = [], N = [], T2 = [], I = [];
  for (let i = 0, id = 0; i < 34; i++) {
    const t = i / 34, y = 1 + (HT - 1.6) * t ** .93, n = Math.round(11 - 6 * t);
    for (let j = 0; j < n; j++, id++) {
      const a = j / n * 6.283 + i * 2.4 + rnd(id) * .35, L = env(t) * (.86 + .26 * rnd(id + .4)), w = L * .3 + .24, dr = .3 - .5 * t, ca = Math.cos(a), sa = Math.sin(a);
      for (const roll of [.5, -.6]) { const cr = Math.cos(roll), sr = Math.sin(roll), b = P.length / 3; for (let k = 0; k < 3; k++) { const u = k / 2, r = L * u, h = y + .3 - L * dr * u + L * .16 * u * u; for (const e of [-1, 1]) { P.push(ca * r - sa * w * e * cr, h + w * e * sr, sa * r + ca * w * e * cr); const nx = ca * .75 - sa * -sr * .4, nz = sa * .75 + ca * -sr * .4; N.push(nx, .65, nz); T2.push(u, e * .5 + .5); } if (k) I.push(b + k * 2 - 2, b + k * 2, b + k * 2 - 1, b + k * 2, b + k * 2 + 1, b + k * 2 - 1); } }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(T2, 2)); g.setIndex(I);
  // čím blíž ke kmeni, tím tmavší; světla v řetězech osvětlují jehličí kolem sebe
  const nm = patch(std({map: twig(), alphaTest: .32, side: T.DoubleSide}), {k: 'smrk', vd: 'varying vec3 vT;', v: 'vT=position;', fd: 'varying vec3 vT;', c: `float t=clamp((vT.y-1.)/${(HT - 1.6).toFixed(1)},0.,1.),r=length(vT.xz)/(3.75*pow(1.-t,.88)+.3),o=mix(.22,1.,smoothstep(.3,1.05,r));vec3 c=diffuseColor.rgb*o*vec3(1.2,1.12,1.2);c=mix(c,vec3(.85,.89,.93),snow*.7*smoothstep(.35,.7,r)*step(.35,ns(vT.xz*9.)));diffuseColor.rgb=c;xE=c*(lampL(vT.y)+vec3(1.,.74,.42)*night*(.2+.8*smoothstep(.45,1.,r)*ns(vT.xz*4.+vT.y*5.)));`});
  const m = new T.Mesh(g, nm); m.castShadow = true; m.receiveShadow = true; G.add(m);
  const dk = std({color: 0x0c1510, roughness: 1}), core = new T.Mesh(new T.ConeGeometry(2, HT - 3.2, 9).translate(0, (HT - 3.2) / 2 + 1.5, 0), dk); core.castShadow = true; G.add(core, new T.Mesh(new T.CylinderGeometry(.16, .24, 3, 8).translate(0, 1.5, 0), std({color: 0x4a3828})), new T.Mesh(mergeGeometries([new T.CylinderGeometry(1.35, 1.25, .75, 8).translate(0, .37, 0), new T.TorusGeometry(1.36, .06, 5, 8).rotateX(Math.PI / 2).rotateY(Math.PI / 8).translate(0, .74, 0)].map(q => q.toNonIndexed())), std({color: 0x6a4a2e})));
  // řetězy ve šroubovici, mezi větvemi se prověšují
  const l = [], s = [], n = mobile ? 620 : 900; for (let i = 0; i < n; i++) { const t = 1 - Math.sqrt((i + .5) / n), a = i * .137 + 2.2 * t * 13, r = env(t) * (.94 + .05 * Math.sin(a * 5.)) + .05; l.push(Math.cos(a) * r, 1.15 + (HT - 1.6) * t ** .93 - r * .1 - .12 * Math.cos(a * 5.), Math.sin(a) * r); s.push(rnd(i)); }
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(l, 3)); lg.setAttribute('s', new T.Float32BufferAttribute(s, 1));
  G.add(new T.Points(lg, new T.ShaderMaterial({transparent: true, depthWrite: false, ...GLOW, uniforms: {night: U.night, time: U.time, px}, vertexShader: 'uniform float px,time;attribute float s;varying float f;varying vec3 c;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float z=px*.2/-m.z;f=min(1.,z*z/9.+.06);f*=s>.88?.5+.5*sin(time*2.+s*400.):1.;c=s>.88?vec3(1.,.93,.82):vec3(1.,.74,.4);gl_PointSize=clamp(z,3.,34.);}', fragmentShader: 'uniform float night;varying float f;varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.,a=smoothstep(.34,.12,d)*2.6+pow(max(0.,1.-d),2.5)*.5;gl_FragColor=vec4(mix(c,vec3(1.),.35*step(d,.2))*a*f*(min(1.,night*3.)+.05),1.);}'})));
  // baňky: červené, zlaté a stříbrné
  const nb = 130, bm = new T.InstancedMesh(new T.SphereGeometry(.11, 12, 9), patch(std({metalness: .35}), {k: 'bank', c: 'xR=.22;xS=.3;xE=diffuseColor.rgb*(lampL(4.)+vec3(1.,.8,.55)*night*.26);'}), nb), M = new T.Matrix4(), K = [0xa8141a, 0xa8141a, 0xc8922e, 0xc8922e, 0xb9bcc0].map(c => new T.Color(c));
  for (let i = 0; i < nb; i++) { const t = .04 + .96 * (1 - Math.sqrt((i + .5) / nb)), a = i * 2.4, r = env(t) * .93; M.makeScale(1 + .3 * rnd(i), 1 + .3 * rnd(i), 1 + .3 * rnd(i)).setPosition(Math.cos(a) * r, .95 + (HT - 1.6) * t ** .93 - r * .08, Math.sin(a) * r); bm.setMatrixAt(i, M); bm.setColorAt(i, K[i % 5]); } G.add(bm);
  const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .24 : .6; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const st = G.userData.star = std({color: 0xd9a441, metalness: .5, roughness: .3, emissive: 0xffc46a, emissiveIntensity: 0}); G.add(new T.Mesh(new T.ExtrudeGeometry(sh, {depth: .1, bevelEnabled: true, bevelSize: .03, bevelThickness: .05, bevelSegments: 1}).translate(0, HT + .25, -.05).rotateY(.4), st)); return G;
}
// světelné hvězdy na lampách v centru, jedna síť; svítí po celou noc jako lampy
export function stars(P, sel, U, GLOW) {
  const l = []; for (let i = 0; i < P.length / 3; i++) if (sel(P[i * 3], -P[i * 3 + 2])) l.push(i); const M = new T.Matrix4(), m = new T.InstancedMesh(new T.PlaneGeometry(1.1, 1.1).translate(.68, -1.2, 0), new T.ShaderMaterial({side: T.DoubleSide, transparent: true, depthWrite: false, ...GLOW, uniforms: {night: U.night, time: U.time}, vertexShader: 'varying vec2 u;flat varying float s;void main(){u=(uv-.5)*1.1;s=fract(instanceMatrix[3].x*.37);gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float night,time;varying vec2 u;flat varying float s;void main(){vec2 p=u;float r=length(p),a=atan(p.y,p.x)+1.5708,w=fwidth(p.x)+fwidth(p.y),k=6.2832/6.,b=a-floor(a/k+.5)*k,L=.47;vec2 q=vec2(cos(b),sin(b))*r;
      float e=max(.013,w*.6),ln=smoothstep(e*1.6,e*.5,abs(q.y))*step(q.x,L)*step(.05,q.x)*min(1.,.03/e),dt=smoothstep(.022,.008,length(vec2(mod(q.x,.075)-.0375,q.y)))*step(q.x,L);
      float rg=smoothstep(e*1.6,e*.5,abs(r-.19))*min(1.,.03/e),tw=smoothstep(e*1.6,e*.5,abs(abs(q.y)-(q.x-.25)*.8)*.78)*step(.25,q.x)*step(q.x,.38)*min(1.,.03/e);rg+=tw;float v=mix(dt*2.2+rg*.35,(ln+rg*.7)*.9,smoothstep(.012,.035,w))+.05*exp(-r*r*9.);gl_FragColor=vec4(mix(vec3(1.,.8,.52),vec3(.8,.9,1.),step(.72,s))*v*min(1.,night*2.5)*1.1,1.);}`}), l.length);
  l.forEach((i, k) => { M.makeRotationY(i * 1.7).setPosition(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); m.setMatrixAt(k, M); }); m.computeBoundingSphere(); m.renderOrder = 3; return m;
}
