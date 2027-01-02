// Noc: mapa světla kolem kamery (lampy, výlohy, vánoční strom) a slavnostní osvětlení. Výzdobu staví xmas.js.
// Místa lamp a obchodů jsou skutečná (OSM), jejich síla a barva jsou odhad.
import * as T from 'three';
import {BIKE} from './glints.js';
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
// barva světla podle podílu LED: oranžový sodík, teplá LED, neutrální LED
vec3 lampC(float k){return k<.45?mix(vec3(1.,.585,.235),vec3(.98,.7,.41),k/.45):mix(vec3(.98,.7,.41),vec3(.97,.86,.71),min(1.,(k-.45)/.55));}
${BIKE}
vec3 lampL(float h){if(night<.01)return vec3(0.);vec3 n=wN();vec2 p=vec2(vW.x,-vW.z),o=vec2(n.x,-n.z)*2.;float u=smoothstep(.35,.75,n.y),k=1.-smoothstep(.82,.98,max(abs(p.x-locB.x),abs(p.y-locB.y))/max(locB.z,1e-3));o*=1.-u;
 float R=0.,G=0.,S=0.,fc=.7,hh=h;vec2 w=(p-bnd.xz)/(bnd.yw-bnd.xz),far=textureLod(lampMap,w,3.).rg;if(k<1.){R=G=texture2D(lampMap,(p+o-bnd.xz)/(bnd.yw-bnd.xz)).r;}
 if(k>0.){vec2 q=(p-locB.xy)/locB.z*.5+.5,e=o/locB.z*.5;vec4 a=textureLod(locMap,q+e,0.);float b=u>.99?a.g:textureLod(locMap,q-e,0.).g;
  R=mix(R,a.r,k);G=mix(G,a.g,k);S=a.b*k;hh=mix(h,vW.y-a.a/max(a.g,1e-3),k);fc=mix(fc,clamp(.42+(a.g-b)/(a.g+b+1e-3)*2.4,.1,1.),k);}
 float g=G/(1.+G*(hh-5.)*(hh-5.)*.04)*fc*mix(1.,.2,smoothstep(5.,15.,hh))*1.25,r=R*mix(1.,.03,smoothstep(3.5,7.,hh))*.95;
 // odraz od osvětlených zdí a dlažby v okolí: měkký, nad lampami slábne; ve starém městě není úplná tma ani tam, kde v mapě lampa chybí
 float b=max(far.r,.36*smoothstep(430.,350.,length(p-vec2(16.,-22.))))*mix(1.,.12,smoothstep(3.,17.,hh))*mix(1.,.8,u);
 float K=far.g/max(far.r,.004),c=textureLod(lampMap,w,5.).r;   // c = světlo rozptýlené nad čtvrtí: dvory nejsou černé, pole za městem ano
 return night*(lampC(K)*mix(g,r*(1.+.25*r),u)*1.04+mix(vec3(1.,.74,.5),vec3(1.,.87,.72),K)*c*.42*(.6+.4*n.y)+bikeL(n)+vec3(1.,.66,.36)*b*.72+vec3(1.,.82,.58)*S*2.3*mix(.32,1.,u)*smoothstep(3.6,.8,hh));}
// reflektory zdola na věže a kostely
vec3 floodL(){if(night<.01)return vec3(0.);vec2 p=vec2(vW.x,-vW.z);float s=0.;vec4 F[${FLOOD.length}]=vec4[${FLOOD.length}](${FLOOD.map(f => `vec4(${f.map(v => v.toFixed(1))})`)});
 for(int i=0;i<${FLOOD.length};i++){vec2 d=p-F[i].xy;if(dot(d,d)<F[i].z*F[i].z)s=mix(1.,.3,smoothstep(2.,F[i].w,vW.y))*smoothstep(-1.,5.,vW.y);}
 if(s<=0.)return vec3(0.);vec3 n=wN();return vec3(1.,.8,.5)*night*s*.5*(.3+.7*max(0.,.62+dot(normalize(n.xz+1e-4),vec2(.55,.83))*.38))*mix(1.,.05,smoothstep(.05,.45,n.y));}`;
// podíl rozsvícených oken během dne, mění se plynule, takže okna zhasínají po jednom
export const WINDOWS = 'float evn(float h){return .05+.42*smoothstep(4.8,6.6,h)*(1.-smoothstep(7.4,9.5,h))+.14*smoothstep(8.,9.,h)*(1.-smoothstep(15.,17.,h))+.5*smoothstep(15.2,18.4,h)*(1.-smoothstep(20.6,23.3,h))+.05*smoothstep(15.,17.,h);}';

export class Night {
  // P = lampy [x, y, výška, …]
  constructor({U, P, mobile}) {
    this.U = U; this.P = P; this.N = mobile ? 320 : 512; this.h0 = mobile ? 100 : 130; this.max = mobile ? 900 : 1600; this.key = ''; this.extra = [];
    this.rt = new T.WebGLRenderTarget(this.N, this.N, {type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter});
    const g = this.g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const k of ['a', 'b']) g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(this.max * 4), 4).setUsage(T.DynamicDrawUsage));
    const m = new T.ShaderMaterial({uniforms: {B: this.B = {value: new T.Vector3()}}, depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor,
      // a = x, y, výška země, síla; b = 0 lampa, jinak směr z výlohy ven a poloviční šířka, w = 1 lucerna v podloubí
      vertexShader: 'attribute vec4 a,b;uniform vec3 B;varying vec2 p;flat varying vec4 vA,vB;void main(){vA=a;vB=b;p=position.xy*(b.z>0.?7.:34.);gl_Position=vec4((a.xy+p-B.xy)/B.z,0.,1.);}',
      fragmentShader: `varying vec2 p;flat varying vec4 vA,vB;void main(){if(vB.w>.5){float d=dot(p,p);gl_FragColor=vec4(0.,0.,vA.w*pow(1.+d/8.,-1.5)*smoothstep(49.,24.,d),0.);return;}
        if(vB.z>0.){float d=dot(p,vB.xy),u=abs(dot(p,vec2(-vB.y,vB.x)));gl_FragColor=vec4(0.,0.,vA.w*smoothstep(-.9,-.2,d)*exp(-max(d,0.)*.42)*smoothstep(vB.z+.5+d*.55,vB.z-.7+d*.1,u)*smoothstep(6.8,4.,d),0.);return;}
        float d=dot(p,p),w=max(0.,1.-d/1156.);w*=w;float g=vA.w*w/(1.+d*.04);gl_FragColor=vec4(vA.w*w*pow(1.+d/52.,-1.5),g,0.,g*vA.z);}`});
    this.sc = new T.Scene(); const q = new T.Mesh(g, m); q.frustumCulled = false; this.sc.add(q); this.cam = new T.OrthographicCamera(); U.locMap.value = this.rt.texture;
  }
  // výlohy: síla světla podle toho, jestli je otevřeno
  shops(list) { this.sh = list; this.key = ''; }
  // přepočítá mapu, jen když se kamera dost posune nebo se změní výlohy
  update(ren, x, y, H) {
    if (this.U.night.value < .01) return; let h = this.h0; while (h < H * 1.5 && h < 520) h *= 1.5;
    if (this.key == h && Math.max(Math.abs(x - this.x), Math.abs(y - this.y)) < h * .16) return; const t = 2 * h / this.N; this.key = h; this.x = x = Math.round(x / t) * t; this.y = y = Math.round(y / t) * t;
    const {a, b} = this.g.attributes, A = a.array, C = b.array, P = this.P, R = h + 34; let n = 0; const add = (X, Y, z, s, nx = 0, ny = 0, w = 0, k = 0) => { if (n >= this.max || Math.abs(X - x) > R || Math.abs(Y - y) > R) return; A.set([X, Y, z, s], n * 4); C.set([nx, ny, w, k], n++ * 4); };
    for (const q of this.extra) if (q.on) add(...q.v); if (h < 400) for (const q of this.arc || []) add(q[0], q[1], 0, .95, 0, 0, 1, 1); if (h < 400) for (const q of this.sh || []) if (q.s) add(q.x - q.nx * .8, q.y - q.ny * .8, 0, q.s, q.nx, q.ny, 1.8); for (let i = 0; i < P.length; i += 3) if (P[i + 1] > -800) add(P[i], -P[i + 2], P[i + 1] - 6, 1);
    this.g.instanceCount = n; for (const q of [a, b]) { q.clearUpdateRanges(); q.addUpdateRange(0, n * 4); q.needsUpdate = true; } this.B.value.set(x, y, h); this.U.locB.value.set(x, y, h);
    const o = ren.getRenderTarget(), c = ren.getClearColor(new T.Color()), al = ren.getClearAlpha(); ren.setRenderTarget(this.rt); ren.setClearColor(0, 0); ren.clear(); ren.render(this.sc, this.cam); ren.setRenderTarget(o); ren.setClearColor(c, al);
  }
}
