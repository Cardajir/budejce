// Počasí zblízka: odstřik kapek na zemi, vodní tříšť za koly, vlajky na stožárech a mokré zdi.
// Stožáry jsou z OSM; která vlajka na nich visí, mapa neuvádí, a je to proto odhad.
import * as T from 'three';
import {tiled} from './street.js';

// mokrá zeď: déšť hnaný větrem ztmaví návětrnou stranu, pod římsou zůstane sucho a u země je pruh od odstřiku; q místo na zdi, v výška nad zemí, H výška zdi, N kolmice; vrací 0 až 1
export const WETW = `uniform vec2 wnd;float wetw(vec2 q,float v,float H,vec2 N,float s){float w=length(wnd),f=smoothstep(-.35,.8,-dot(N,vec2(wnd.x,-wnd.y)/max(w,.01)))*smoothstep(0.,6.,w),n=ns(vec2(q.x*1.6+s,v*.2))*.6+ns(vec2(q.x*6.3+s,v*.55))*.4;
 float a=smoothstep(.78-.5*f,.98-.42*f,n+.12*uRn)*smoothstep(-.1,1.6+2.*n,H-v),b=smoothstep(.95,.05,v+n*.8);return max(a,b*.9)*smoothstep(.2,.8,wet)*mix(.55,1.,uRn);}`;

const KEEP = {transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor};   // značku pro odrazy v alfě nepřepsat
const BOX = 28, PER = 60;

export class Weather {
  // solid: je tam dům, strom nebo voda? cars, buses: seznamy vozidel
  constructor({scene, world, U, cells, zat, zup, patch, std, poles, solid, cars, buses, lens, mobile}) {
    Object.assign(this, {U, zup, solid, cars, buses, lens}); this.x = this.y = 1e9; const n = this.n = mobile ? 500 : 2000, g = new T.BufferGeometry(), rnd = new Float32Array(n);
    this.P = new Float32Array(n * 3).fill(-9999); this.S = Float32Array.from({length: n * 2}, () => Math.random() * BOX); for (let i = 0; i < n; i++) rnd[i] = Math.random();
    g.setAttribute('position', new T.BufferAttribute(this.P, 3)); g.setAttribute('r', new T.BufferAttribute(rnd, 1));
    this.u = {time: U.time, uSl: U.uSl, px: {value: 600}, lt: {value: 1}, am: {value: 1}};
    this.drops = new T.Points(g, new T.ShaderMaterial({...KEEP, uniforms: this.u,
      vertexShader: 'uniform float time,px;attribute float r;varying float t,k,f;void main(){float h=time*(1.7+r)+r*17.;t=fract(h);k=fract(sin(floor(h)*12.9+r*78.2)*4375.5);vec4 m=viewMatrix*vec4(position+vec3(k-.5,0.,fract(k*57.3)-.5),1.);float d=-m.z;m.y+=.055;m.xyz*=1.-min(1.1,d*.16)/d;gl_Position=projectionMatrix*m;gl_PointSize=min(.2*px/d,72.);f=smoothstep(14.,4.,d)*smoothstep(.8,2.,d);if(d<.8||gl_PointSize<1.5)gl_Position=vec4(2.,2.,2.,1.);}',
      // korunka: pár kapiček vyletí do stran a spadne, uprostřed krátký sloupek
      fragmentShader: 'uniform float lt,am;varying float t,k,f;void main(){vec2 q=vec2(gl_PointCoord.x-.5,.86-gl_PointCoord.y);float a=0.;for(int i=0;i<5;i++){float s=float(i)-2.+fract(k*float(13+i*11))-.5,v=.3+.7*fract(k*float(7+i*5));vec2 p=vec2(s*.21*t*v,(2.7*t-3.1*t*t)*v*(1.-abs(s)*.13));a=max(a,smoothstep(.035+.035*v,.0,length((q-p)*vec2(1.,.6)))*step(-.03,p.y));}a=max(a,smoothstep(.045,.015,abs(q.y))*smoothstep(.04+.4*t,.4*t,abs(q.x))*max(0.,.7-2.*t));a*=f*am*.8*(1.-t*.6);if(a<.012)discard;gl_FragColor=vec4(vec3(.85)*lt,a);}'}));
    this.drops.frustumCulled = false; this.drops.visible = false; scene.add(this.drops);
    // tříšť za koly: každé jedoucí vozidlo poblíž táhne chomáč obláčků, čím rychleji jede, tím delší
    const m = this.m = mobile ? 14 : 36, s = new T.InstancedBufferGeometry(); s.setAttribute('position', new T.BufferAttribute(Float32Array.from({length: PER * 3}, Math.random), 3));
    this.A = new T.InstancedBufferAttribute(new Float32Array(m * 4), 4); this.B = new T.InstancedBufferAttribute(new Float32Array(m * 3), 3); s.setAttribute('a', this.A); s.setAttribute('b', this.B); s.instanceCount = 0;
    this.spray = new T.Points(s, new T.ShaderMaterial({...KEEP, uniforms: this.u,
      vertexShader: 'uniform float time,px;attribute vec4 a;attribute vec3 b;varying float f;void main(){float g=fract(time*1.5+position.x),s=position.y<.5?-1.:1.,v=clamp((b.x-3.)/11.,0.,1.);vec2 d=vec2(cos(a.w),-sin(a.w)),n=vec2(-d.y,d.x);vec3 p=a.xyz;p.xz-=d*(b.y+g*(1.+5.5*v)*(.6+.8*position.z));p.xz+=n*(s*(.7+.1*b.z)+(position.z-.5)*(.3+1.1*g));p.y+=.12+g*(1.2-.7*g)*(.35+1.1*v)*(.4+position.z)*(1.+.4*b.z);vec4 m=viewMatrix*vec4(p,1.);float D=-m.z;gl_Position=projectionMatrix*m;gl_PointSize=min((.25+(.7+1.1*v)*g*(.6+.8*fract(position.x*37.)))*px/D,220.);f=v*(1.-g)*smoothstep(0.,.08,g)*smoothstep(110.,60.,D)*smoothstep(1.,3.,D);if(f<.01||D<.5)gl_Position=vec4(2.,2.,2.,1.);}',
      fragmentShader: 'uniform float lt,am,uSl;varying float f;void main(){float a=smoothstep(.5,.0,length(gl_PointCoord-.5));a*=a*f*am*.3;if(a<.004)discard;gl_FragColor=vec4(mix(vec3(.62,.64,.67),vec3(.74,.75,.77),uSl)*lt,a);}'}));
    this.spray.frustumCulled = false; this.spray.visible = false; scene.add(this.spray);
    world.add(this.flags(poles, {patch, std, cells, zat, U, mobile}));
  }
  // vlajka 1,5 × 1 m: ve větru vlaje po něm, v bezvětří visí podél žerdi; na skupině stožárů první česká, druhá evropská, ostatní jednobarevné
  flags(poles, {patch, std, cells, zat, U, mobile}) {
    const L = [], g = new T.PlaneGeometry(1.5, 1, mobile ? 8 : 14, 3).translate(.75, 0, 0);
    for (const [x, y] of poles) { const k = L.filter(q => Math.hypot(q[0] - x, q[1] - y) < 16).length; L.push([x, y, k > 2 ? 3 + (k & 1) : k]); }
    const m = patch(std({side: T.DoubleSide}), {k: 'flg', u2: {wnd: U.wnd}, vd: 'uniform float time,gust;uniform vec2 wnd;varying vec2 vF;flat varying float vT;varying float vS;',
      v: `{vF=uv;vT=floor((instanceMatrix[1][1]-1.)*1000.+.5);float w=length(wnd),r=clamp(w/7.,0.,1.),ph=instanceMatrix[3][0]*.7+instanceMatrix[3][2]*.4,gs=.75+.25*sin(time*.6+ph),e=uv.x,dr=mix(1.42,.1,smoothstep(.05,.75,r*gs))+.06*sin(time*1.7+ph),wv=sin(e*7.5-time*(3.+7.*r)+ph+uv.y*.8)*e*(.05+.13*r)+sin(e*13.-time*(5.+9.*r)+ph*2.)*e*.035;
       vec2 d=w>.2?vec2(wnd.x,-wnd.y)/w:vec2(.8,.6);float s=position.x,fold=smoothstep(.6,1.4,dr);wv+=fold*sin(uv.y*9.+e*3.)*.07;vec3 p=vec3(d.x,0.,d.y)*(s*cos(dr)*(1.-.35*fold)+position.y*fold*.18)+vec3(0.,position.y*(1.-.1*fold)-s*sin(dr),0.)+vec3(-d.y,0.,d.x)*wv;transformed=p;vS=cos(e*7.5-time*(3.+7.*r)+ph+uv.y*.8)*e;}`,
      fd: 'varying vec2 vF;flat varying float vT;varying float vS;',
      c: `vec2 p=vF*vec2(1.5,1.);vec3 c;float w=fwidth(p.y)+.002;if(vT<.5){c=mix(vec3(.5,.012,.022),vec3(.8),smoothstep(.5-w,.5+w,p.y));c=mix(c,vec3(.012,.045,.19),smoothstep(w,-w,p.x*.6667-.5+abs(p.y-.5)));}
       else if(vT<1.5){c=vec3(.0,.022,.3);vec2 q=p-vec2(.75,.5);float a=atan(q.y,q.x)*1.90986,b=(floor(a)+.5)/1.90986;a=smoothstep(.055+w,.055-w,length(q-.333*vec2(cos(b),sin(b))));c=mix(c,vec3(.85,.6,.0),a*.9);}
       else{float r=h1(floor(vW.xz*.02));c=vT<3.5?vec3(.78):r<.4?vec3(.04,.16,.09):r<.7?vec3(.05,.1,.24):vec3(.42,.04,.04);if(vT<3.5)c=mix(c,r<.5?vec3(.05,.1,.24):vec3(.04,.2,.1),smoothstep(.2+w,.2-w,abs(p.y-.5))*step(abs(p.x-.75),.45));}
       c*=(.86+.2*vS)*(1.-.18*wet);diffuseColor.rgb=c;xR=.85;xE=c*(lampL(6.)*1.1+sunC*.02);`});
    return tiled(L, g, m, cells, mobile ? 260 : 420, (M, [x, y, t]) => { M.makeScale(1, 1 + t * .001, 1).setPosition(x, zat(x, y) + 7.5, -y); }, false, 320);
  }
  // rain, wet, slush: 0 až 1, lt: jas okolí, h: výška kamery nad zemí
  update(cam, h, lt) {
    const U = this.U, rain = U.uRn.value > 0 && h < 30, wet = Math.max(U.wet.value, U.uSl.value) > .3 && h < 60, x = cam.position.x, y = -cam.position.z; this.u.lt.value = lt; this.drops.visible = rain;
    if (rain || wet) this.u.px.value = this.lens();
    if (rain && Math.hypot(x - this.x, y - this.y) > .7) { const {P, S} = this, far = Math.hypot(x - this.x, y - this.y) > BOX; this.x = x; this.y = y; let ch = false;
      for (let i = 0; i < this.n; i++) { const X = S[i * 2] + Math.round((x - S[i * 2]) / BOX) * BOX, Y = S[i * 2 + 1] + Math.round((y - S[i * 2 + 1]) / BOX) * BOX; if (!far && Math.abs(P[i * 3] - X) < .01 && Math.abs(P[i * 3 + 2] + Y) < .01) continue; ch = true; P[i * 3] = X; P[i * 3 + 1] = this.solid(X, Y) ? -9999 : this.zup(X, Y) + .15; P[i * 3 + 2] = -Y; }
      if (ch) this.drops.geometry.attributes.position.needsUpdate = true; }
    let n = 0; if (wet) { const put = (X, Y, a, v, r, w) => { if (n < this.m && v > 3.5 && Math.abs(X - x) < 105 && Math.abs(Y - y) < 105) { this.A.setXYZW(n, X, this.zup(X, Y), -Y, a); this.B.setXYZ(n++, v, r, w); } };
      for (const b of this.buses()) put(b.x, b.y, b.h, b.v || 0, 4.6, 1); for (const c of this.cars()) if (c.lx != null) put(c.lx, c.ly, c.h, c.v, 1.5, 0); this.A.needsUpdate = this.B.needsUpdate = true; this.u.am.value = Math.min(1, Math.max(U.wet.value * (U.uRn.value ? 1 : .7), U.uSl.value * .8)); } else this.u.am.value = 1;
    this.spray.geometry.instanceCount = n; this.spray.visible = n > 0;
  }
}
