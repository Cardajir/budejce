// Dokreslení obrazu: ztmavení v koutech (AO), odrazy ve vodě a kalužích (SSR), záře světel a filmové barvy.
import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {Pass, FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {WAVE} from './water.js';

// kaluže: stejný vzorec používá povrch vozovky i odrazy
export const PUDDLE = `float pud(vec2 p){return smoothstep(0.,.06,ns(p*.17)*.65+ns(p*.62+5.)*.35+(ns(p*3.1)-.5)*.05-mix(.7,.57,wet));}   // jak vozovka schne, louže se zmenšují
// kruhy od dešťových kapek
vec2 rip(vec2 p,float t){vec2 r=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(k==0?2.1:3.3)+float(k)*7.3,i=floor(q);float h=t*1.3+h1(i),a=fract(h),n=floor(h);vec2 d=fract(q)-.3-.4*vec2(h1(i+n*1.7),h1(i-n*2.3));float l=length(d);r+=d/max(l,.01)*sin((l-a*.45)*48.)*smoothstep(.08,0.,abs(l-a*.45))*(1.-a);}return r;}`;
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
// poloha bodu před kamerou z hloubky
const POS = `uniform highp sampler2D tDepth;uniform mat4 iP;uniform float rev;
float dep(vec2 u){return textureLod(tDepth,u,0.).r;}
vec3 pos(vec2 u,float d){vec4 q=iP*vec4(u*2.-1.,rev>.5?d:d*2.-1.,1.);return q.xyz/q.w;}
bool sky(float d){return rev>.5?d<1e-7:d>.9999999;}
vec3 nor(vec2 u,vec3 p,vec2 e){vec3 a=pos(u+vec2(e.x,0.),dep(u+vec2(e.x,0.)))-p,b=p-pos(u-vec2(e.x,0.),dep(u-vec2(e.x,0.))),c=pos(u+vec2(0.,e.y),dep(u+vec2(0.,e.y)))-p,d=p-pos(u-vec2(0.,e.y),dep(u-vec2(0.,e.y)));return normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;

class Fx extends Pass {
  constructor(cam, U, hash) {
    super(); this.cam = cam; this.level = 2; this.vol = true;
    const u = this.u = {tDepth: {value: null}, iP: {value: new T.Matrix4()}, P: {value: new T.Matrix4()}, cW: {value: new T.Matrix4()}, rev: {value: 1}, px: {value: new T.Vector2()}, tD: {value: null}, tAO: {value: null}, dir: {value: new T.Vector2()}, ssr: {value: 1}, ao: {value: 1}, time: U.time, wet: U.wet, snow: U.snow, wnd: U.wnd, gust: U.gust, uRn: U.uRn, uSl: U.uSl};
    const mat = (f, d = {}) => new T.ShaderMaterial({uniforms: u, vertexShader: VS, fragmentShader: `varying vec2 vUv;uniform vec2 px;${POS}${f}`, depthTest: false, depthWrite: false, defines: d});
    this.aoM = mat(`uniform mat4 P;void main(){float d=dep(vUv);if(sky(d)){gl_FragColor=vec4(1.);return;}vec3 p=pos(vUv,d),n=nor(vUv,p,px);float D=-p.z,R=clamp(D*.045,.9,16.),r=min(R*P[1][1]*.5/D,.16),ph=ign(gl_FragCoord.xy)*6.2832,s=0.;p+=n*D*.0012;
      for(int i=0;i<N;i++){float k=(float(i)+.5)/float(N),a=float(i)*2.4+ph;vec2 q=vUv+vec2(cos(a),sin(a)*px.y/px.x)*r*k*vec2(1.,1.);vec3 v=pos(q,dep(q))-p;float vv=dot(v,v);s+=max(0.,dot(v,n)-.04*R*k)*smoothstep(R*R,0.,vv)/(vv+.02*R*R)*R*k;}
      float o=max(0.,1.-s*3.4/float(N));gl_FragColor=vec4(mix(o,1.,smoothstep(900.,2600.,D)),0.,0.,1.);}`, {N: 12});
    // rozmazání, které nepřeteče přes hrany
    this.blM = mat(`uniform sampler2D tD;uniform vec2 dir;float zz(vec2 q){float d=dep(q);return sky(d)?-6e4:pos(q,d).z;}void main(){float z=zz(vUv),w=0.;vec2 s=vec2(0.);for(int i=-3;i<=3;i++){vec2 q=vUv+dir*float(i);float k=exp(-abs(zz(q)-z)*18./-z)*(1.-abs(float(i))*.16);s+=texture2D(tD,q).rg*k;w+=k;}gl_FragColor=vec4(s/w,0.,1.);}`);
    // paprsky: krok za krokem mezi okem a scénou se ptá mapy stínů, kam slunce svítí; g je mlha ležící nad vodou
    Object.assign(u, {tS: {value: null}, sM: {value: new T.Matrix4()}, tM: {value: null}, bnd: U.bnd, sunD: U.sunD, sunC: U.sunC, vK: {value: 0}, mist: {value: 0}, hz: {value: new T.Color()}, mv: {value: new T.Vector2()}, vR: {value: 700}, tV: {value: null}});
    this.voM = mat(`uniform highp sampler2DShadow tS;uniform sampler2D tM;uniform mat4 sM,cW;uniform vec4 bnd;uniform float mist,vR,vK,time;uniform vec2 mv;${hash}void main(){float d=dep(vUv);vec3 e=pos(vUv,.5);float L=vR;vec3 v=normalize(e);if(!sky(d))L=min(L,length(pos(vUv,d)));vec3 o=cW[3].xyz,w=mat3(cW)*v;
      float j=ign(gl_FragCoord.xy),s=0.,m=0.,T=0.;for(int i=0;i<VN;i++){float a=(float(i)+j)/float(VN),t=L*a*a,dt=2.*a*L/float(VN);vec3 p=o+w*t;float l=1.;if(vK>.001){vec3 q=(sM*vec4(p,1.)).xyz;if(all(lessThan(abs(q-.5),vec3(.495))))l=texture(tS,q);}
       vec2 z=(vec2(p.x,-p.z)-bnd.xz)/(bnd.yw-bnd.xz);vec4 h=texture2D(tM,z);s+=l*dt*exp(-max(p.y-h.g*170.+40.,0.)/45.);if(mist>.01){float y=p.y-(h.g*170.-40.),n=ns(p.xz*.045+mv)*.65+ns(p.xz*.13-mv*1.7+p.y*.1)*.35;m+=dt*h.r*exp(-max(y,0.)*.34)*smoothstep(.25,.75,n);}}
      gl_FragColor=vec4(sqrt(1.-exp(-s*.0022)),sqrt(1.-exp(-m*.03*mist)),0.,1.);}`, {VN: 14});
    this.mix = mat(`uniform sampler2D tD,tAO,tV;uniform float vK,mist;uniform vec3 sunD,sunC,hz;uniform mat4 P,cW;uniform float ssr,ao,time,wet,snow,gust,uRn,uSl;uniform vec2 wnd;${hash}${PUDDLE}${WAVE}
      vec2 prj(vec3 p){vec4 q=P*vec4(p,1.);return q.xy/q.w*.5+.5;}
      void main(){vec4 t=texture2D(tD,vUv);vec3 c=t.rgb;float d=dep(vUv);
       if(ao>.5){float a=texture2D(tAO,vUv).r,l=dot(c,vec3(.3,.6,.1));c*=mix(vec3(a*a*.35+a*.65),vec3(1.),clamp(l*.35-.12,0.,.55));c+=t.rgb*(1.-a)*vec3(.025,.025,.025);}
       bool wa=t.a>2.5,ro=t.a>1.8&&!wa&&wet>.05;
       if(ssr>.5&&(wa||ro)&&!sky(d)){vec3 p=pos(vUv,d);vec3 w=(cW*vec4(p,1.)).xyz;// mokrý asfalt mezi loužemi odráží rozmazaně, protáhle směrem ke kameře
        float pu=wa?clamp((t.a-2.55)/.45,0.,1.):pud(w.xz)*smoothstep(.0,.4,wet),gl=wa?0.:(1.-pu)*wet*.6*smoothstep(170.,70.,-p.z),k=(pu+gl)*(wa?1.:1.-.8*uSl);gl/=max(k,.001);
        if(k>.02){vec3 V=normalize(p),nw=vec3(0.,1.,0.);float D=-p.z;if(wa)nw.xz=wave(w.xz,wnd,gust,time,D);if(uRn>.05)nw.xz+=rip(w.xz,time)*.16*smoothstep(38.,6.,D);nw.xz+=(vec2(ns(w.xz*13.),ns(w.xz*13.+7.))-.5)*.09*gl*smoothstep(45.,8.,D);
         vec3 n=normalize((vec4(normalize(nw),0.)*cW).xyz),r=reflect(V,n);float F=.03+.97*pow(1.-max(0.,-dot(V,n)),5.),st=D*.02+.12,l=st*(wa?.7:.4+ign(gl_FragCoord.xy)*.6),o=0.;vec2 h=vec2(-1.);
         for(int i=0;i<30;i++){vec3 q=p+r*l;if(q.z>-.3)break;vec2 s=prj(q);if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)break;float e=pos(s,dep(s)).z-q.z;if(e>0.&&e<st*2.5+l*.12){float a=l-st,b=l;for(int j=0;j<5;j++){float m=(a+b)*.5;vec3 u=p+r*m;vec2 z=prj(u);if(pos(z,dep(z)).z>u.z)b=m;else a=m;}h=prj(p+r*b);break;}l+=st;st*=1.17;}
         if(h.x>=0.&&!sky(dep(h))){vec2 g=smoothstep(vec2(0.),vec2(.08),h)*smoothstep(vec2(0.),vec2(.08),1.-h);vec3 z=texture2D(tD,h).rgb;if(gl>.05){float e=.02*gl*min(1.,l/6.);z=z*.3+(texture2D(tD,h+vec2(0.,e)).rgb+texture2D(tD,h-vec2(0.,e)).rgb)*.22+(texture2D(tD,h+vec2(e*.2,e*2.1)).rgb+texture2D(tD,h-vec2(e*.2,e*2.1)).rgb)*.13;}c=mix(c,min(z,vec3(6.)),clamp(F*1.25,0.,1.)*k*g.x*g.y);}}}
       if(vK>.001||mist>.01){vec2 q=texture2D(tV,vUv).rg;q*=q;vec3 v=normalize(mat3(cW)*pos(vUv,.5));float mu=max(dot(v,sunD),0.),ph=.012+.16*pow(mu,4.)+.5*pow(mu,16.);
        c+=sunC*vK*q.r*ph*.42;c=mix(c,hz*.92+sunC*q.r*(.035+.12*ph),q.g*.85);}
       gl_FragColor=vec4(c,1.);}`);
    this.all = [this.voM, this.aoM, this.blM, this.mix]; this.q = new FullScreenQuad(this.aoM); const o = {type: T.UnsignedByteType, format: T.RedFormat, depthBuffer: false}, o2 = {...o, format: T.RGFormat}; this.va = new T.WebGLRenderTarget(4, 4, o2); this.vb = new T.WebGLRenderTarget(4, 4, o2); this.vq = 2; this.a = new T.WebGLRenderTarget(4, 4, o); this.b = new T.WebGLRenderTarget(4, 4, o);
  }
  // slunce se svou mapou stínů a mapa míst s ranní mlhou
  setAir(sun, map, mobile) { this.sun = sun; this.u.tM.value = map; if (mobile) { this.voM.defines.VN = 9; this.vq = 3; } }
  // mist: mlha nad vodou 0 až 1, haze: zákal vzduchu 0 až 1
  air({mist, haze, day, hz, wind}) { const u = this.u; u.mist.value = mist; u.vK.value = day > .15 ? .3 + .8 * haze : 0; u.hz.value.copy(hz); this.wind = wind; }
  setSize(w, h) { this.w = w; this.h = h; for (const t of [this.va, this.vb]) t.setSize(Math.ceil(w / this.vq), Math.ceil(h / this.vq)); this.a.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); this.b.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); }
  render(ren, wr, rd) {
    const u = this.u, on = this.level > 0; u.tDepth.value = rd.depthTexture; u.P.value.copy(this.cam.projectionMatrix); u.iP.value.copy(this.cam.projectionMatrixInverse); u.cW.value.copy(this.cam.matrixWorld); u.rev.value = ren.state.buffers.depth.getReversed() ? 1 : 0; u.ao.value = u.ssr.value = on ? 1 : 0;
    const go = (m, rt) => { this.q.material = m; ren.setRenderTarget(rt); this.q.render(ren); };
    if (on) { u.px.value.set(1 / this.w, 1 / this.h); go(this.aoM, this.a); u.tD.value = this.a.texture; u.dir.value.set(2 / this.w, 0); go(this.blM, this.b); u.tD.value = this.b.texture; u.dir.value.set(0, 2 / this.h); go(this.blM, this.a); }
    // paprsky jen s kamerou níž nad městem, z velké výšky nejsou poznat
    const S = this.sun?.shadow, sc = u.sunC.value, k = u.vK.value, V = on && this.vol && S?.map?.depthTexture && (k > 0 && sc.r > .02 || u.mist.value > .01);
    if (V) { if (sc.r <= .02) u.vK.value = 0; u.tS.value = S.map.depthTexture; u.sM.value.copy(S.matrix); u.vR.value = Math.min(1500, S.camera.right * 2.4); const t = u.time.value * .02; u.mv.value.set(-t * (this.wind?.x || .3), -t * (this.wind?.y || .1)); go(this.voM, this.va); const q = this.vq; u.tD.value = this.va.texture; u.dir.value.set(q / this.w, 0); go(this.blM, this.vb); u.tD.value = this.vb.texture; u.dir.value.set(0, q / this.h); go(this.blM, this.va); u.tV.value = this.va.texture; } else { u.vK.value = 0; }
    const mi = u.mist.value; if (!V) u.mist.value = 0;
    u.tD.value = rd.texture; u.tAO.value = this.a.texture; go(this.mix, wr); u.vK.value = k; u.mist.value = mi;
  }
}

// převod na obrazovku: ACES, pak barevné ladění, vinětace a jemný šum proti pruhům v obloze
class Grade extends Pass {
  constructor() {
    super(); this.m = new T.RawShaderMaterial({uniforms: {tDiffuse: {value: null}, toneMappingExposure: {value: 1}, night: {value: 0}}, depthTest: false, depthWrite: false,
      vertexShader: 'precision highp float;attribute vec3 position;attribute vec2 uv;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `precision highp float;uniform sampler2D tDiffuse;uniform float night;
      #include <tonemapping_pars_fragment>
      #include <colorspace_pars_fragment>
      varying vec2 vUv;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;c*=1.+vec3(.92,.94,.96)*(1.-night)*exp(-dot(c,vec3(.3,.59,.11))*16.)+vec3(.62,.66,.8)*night*exp(-dot(c,vec3(.3,.59,.11))*28.);c=ACESFilmicToneMapping(c);   // ve dne oko vidí i do stínů
      
       c=sRGBTransferOETF(vec4(c,1.)).rgb;float l=dot(c,vec3(.3,.59,.11));
       c+=mix(vec3(-.004,.0,.006),vec3(.008,.003,-.007),smoothstep(.12,.7,l));c=mix(c,c*c*(3.-2.*c),.3);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.04);
       vec2 v=vUv-.5;c*=1.-dot(v,v)*mix(.28,.42,night);c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/200.;gl_FragColor=vec4(c,1.);}`}); this.q = new FullScreenQuad(this.m);
  }
  render(ren, wr, rd) { this.m.uniforms.tDiffuse.value = rd.texture; this.m.uniforms.toneMappingExposure.value = ren.toneMappingExposure; ren.setRenderTarget(this.renderToScreen ? null : wr); this.q.render(ren); }
}

// scéna se kreslí do druhého cíle, první jen přebírá hotový obraz a vyhlazování ani hloubku nepotřebuje
const slim = c => { const t = c.renderTarget1; t.samples = 0; t.depthTexture?.dispose(); t.depthTexture = null; t.depthBuffer = false; t.dispose(); return c; };

export function makePost(ren, scene, cam, U, hash) {
  const z = ren.getDrawingBufferSize(new T.Vector2()), rt = new T.WebGLRenderTarget(z.x, z.y, {type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(z.x, z.y, T.FloatType)}), comp = slim(new EffectComposer(ren, rt)), fx = new Fx(cam, U, hash), bloom = new UnrealBloomPass(new T.Vector2(z.x / 2, z.y / 2), .3, .55, 1), grade = new Grade();
  comp.addPass(new RenderPass(scene, cam)); comp.addPass(fx); comp.addPass(bloom); comp.addPass(grade); return {comp, fx, bloom, grade};
}
