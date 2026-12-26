// Dokreslení obrazu: ztmavení v koutech (AO), odrazy ve vodě a kalužích (SSR), záře světel a filmové barvy.
import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {Pass, FullScreenQuad} from 'three/addons/postprocessing/Pass.js';

// kaluže: stejný vzorec používá povrch vozovky i odrazy
export const PUDDLE = `float pud(vec2 p){return smoothstep(.56,.66,ns(p*.17)*.65+ns(p*.62+5.)*.35);}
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
    super(); this.cam = cam; this.level = 2;
    const u = this.u = {tDepth: {value: null}, iP: {value: new T.Matrix4()}, P: {value: new T.Matrix4()}, cW: {value: new T.Matrix4()}, rev: {value: 1}, px: {value: new T.Vector2()}, tD: {value: null}, tAO: {value: null}, dir: {value: new T.Vector2()}, ssr: {value: 1}, ao: {value: 1}, time: U.time, wet: U.wet, snow: U.snow};
    const mat = (f, d = {}) => new T.ShaderMaterial({uniforms: u, vertexShader: VS, fragmentShader: `varying vec2 vUv;uniform vec2 px;${POS}${f}`, depthTest: false, depthWrite: false, defines: d});
    this.aoM = mat(`uniform mat4 P;void main(){float d=dep(vUv);if(sky(d)){gl_FragColor=vec4(1.);return;}vec3 p=pos(vUv,d),n=nor(vUv,p,px);float D=-p.z,R=clamp(D*.045,.9,16.),r=min(R*P[1][1]*.5/D,.16),ph=ign(gl_FragCoord.xy)*6.2832,s=0.;p+=n*D*.0012;
      for(int i=0;i<N;i++){float k=(float(i)+.5)/float(N),a=float(i)*2.4+ph;vec2 q=vUv+vec2(cos(a),sin(a)*px.y/px.x)*r*k*vec2(1.,1.);vec3 v=pos(q,dep(q))-p;float vv=dot(v,v);s+=max(0.,dot(v,n)-.04*R*k)*smoothstep(R*R,0.,vv)/(vv+.02*R*R)*R*k;}
      float o=max(0.,1.-s*3.4/float(N));gl_FragColor=vec4(mix(o,1.,smoothstep(900.,2600.,D)),0.,0.,1.);}`, {N: 12});
    this.blM = mat(`uniform sampler2D tD;uniform vec2 dir;void main(){float d=dep(vUv);if(sky(d)){gl_FragColor=vec4(1.);return;}float z=pos(vUv,d).z,s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 q=vUv+dir*float(i);float k=exp(-abs(pos(q,dep(q)).z-z)*18./-z)*(1.-abs(float(i))*.16);s+=texture2D(tD,q).r*k;w+=k;}gl_FragColor=vec4(s/w,0.,0.,1.);}`);
    this.mix = mat(`uniform sampler2D tD,tAO;uniform mat4 P,cW;uniform float ssr,ao,time,wet,snow;${hash}${PUDDLE}
      vec2 prj(vec3 p){vec4 q=P*vec4(p,1.);return q.xy/q.w*.5+.5;}
      void main(){vec4 t=texture2D(tD,vUv);vec3 c=t.rgb;float d=dep(vUv);
       if(ao>.5){float a=texture2D(tAO,vUv).r,l=dot(c,vec3(.3,.6,.1));c*=mix(vec3(a*a*.35+a*.65),vec3(1.),clamp(l*.35-.12,0.,.55));c+=t.rgb*(1.-a)*vec3(.05,.03,.01);}
       bool wa=t.a>2.5,ro=t.a>1.8&&!wa&&wet>.05&&snow<.4;
       if(ssr>.5&&(wa||ro)&&!sky(d)){vec3 p=pos(vUv,d);vec3 w=(cW*vec4(p,1.)).xyz;float k=wa?1.:pud(w.xz)*smoothstep(.0,.5,wet);
        if(k>.02){vec3 V=normalize(p),nw=vec3(0.,1.,0.);float D=-p.z;if(wa){vec2 q=w.xz*.55;float t2=time*.5,a=.05/(1.+D*.02);nw.x=(ns(q+t2)-ns(q+vec2(.1,0.)+t2))*a*8.;nw.z=(ns(q+t2)-ns(q+vec2(0.,.1)+t2))*a*8.;}if(wet>.05)nw.xz+=rip(w.xz,time)*.16*smoothstep(38.,6.,D);
         vec3 n=normalize((vec4(normalize(nw),0.)*cW).xyz),r=reflect(V,n);float F=.03+.97*pow(1.-max(0.,-dot(V,n)),5.),st=D*.02+.12,l=st*(.4+ign(gl_FragCoord.xy)*.6),o=0.;vec2 h=vec2(-1.);
         for(int i=0;i<30;i++){vec3 q=p+r*l;if(q.z>-.3)break;vec2 s=prj(q);if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)break;float e=pos(s,dep(s)).z-q.z;if(e>0.&&e<st*2.5+l*.12){float a=l-st,b=l;for(int j=0;j<5;j++){float m=(a+b)*.5;vec3 u=p+r*m;vec2 z=prj(u);if(pos(z,dep(z)).z>u.z)b=m;else a=m;}h=prj(p+r*b);break;}l+=st;st*=1.17;}
         if(h.x>=0.&&!sky(dep(h))){vec2 g=smoothstep(vec2(0.),vec2(.08),h)*smoothstep(vec2(0.),vec2(.08),1.-h);vec3 z=texture2D(tD,h).rgb;c=mix(c,min(z,vec3(6.)),clamp(F*1.25,0.,1.)*k*g.x*g.y);}}}
       gl_FragColor=vec4(c,1.);}`);
    this.all = [this.aoM, this.blM, this.mix]; this.q = new FullScreenQuad(this.aoM); const o = {type: T.UnsignedByteType, format: T.RedFormat, depthBuffer: false}; this.a = new T.WebGLRenderTarget(4, 4, o); this.b = new T.WebGLRenderTarget(4, 4, o);
  }
  setSize(w, h) { this.w = w; this.h = h; this.a.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); this.b.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); }
  render(ren, wr, rd) {
    const u = this.u, on = this.level > 0; u.tDepth.value = rd.depthTexture; u.P.value.copy(this.cam.projectionMatrix); u.iP.value.copy(this.cam.projectionMatrixInverse); u.cW.value.copy(this.cam.matrixWorld); u.rev.value = ren.state.buffers.depth.getReversed() ? 1 : 0; u.ao.value = u.ssr.value = on ? 1 : 0;
    const go = (m, rt) => { this.q.material = m; ren.setRenderTarget(rt); this.q.render(ren); };
    if (on) { u.px.value.set(1 / this.w, 1 / this.h); go(this.aoM, this.a); u.tD.value = this.a.texture; u.dir.value.set(2 / this.w, 0); go(this.blM, this.b); u.tD.value = this.b.texture; u.dir.value.set(0, 2 / this.h); go(this.blM, this.a); }
    u.tD.value = rd.texture; u.tAO.value = this.a.texture; go(this.mix, wr);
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
      varying vec2 vUv;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;c*=1.+vec3(.85,.72,.48)*(1.-night)*exp(-dot(c,vec3(.3,.59,.11))*16.);c=ACESFilmicToneMapping(c);   // ve dne oko vidí i do stínů
      
       c=sRGBTransferOETF(vec4(c,1.)).rgb;float l=dot(c,vec3(.3,.59,.11));
       c+=mix(vec3(-.006,.0,.012),vec3(.018,.006,-.016),smoothstep(.15,.75,l));c=mix(c,c*c*(3.-2.*c),.2);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.1);
       vec2 v=vUv-.5;c*=1.-dot(v,v)*mix(.28,.42,night);c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/200.;gl_FragColor=vec4(c,1.);}`}); this.q = new FullScreenQuad(this.m);
  }
  render(ren, wr, rd) { this.m.uniforms.tDiffuse.value = rd.texture; this.m.uniforms.toneMappingExposure.value = ren.toneMappingExposure; ren.setRenderTarget(this.renderToScreen ? null : wr); this.q.render(ren); }
}

export function makePost(ren, scene, cam, U, hash) {
  const z = ren.getDrawingBufferSize(new T.Vector2()), rt = new T.WebGLRenderTarget(z.x, z.y, {type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(z.x, z.y, T.FloatType)}), comp = new EffectComposer(ren, rt), fx = new Fx(cam, U, hash), bloom = new UnrealBloomPass(new T.Vector2(z.x / 2, z.y / 2), .3, .55, 1), grade = new Grade();
  comp.addPass(new RenderPass(scene, cam)); comp.addPass(fx); comp.addPass(bloom); comp.addPass(grade); return {comp, fx, bloom, grade};
}
