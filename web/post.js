// Dokreslení obrazu: ztmavení v koutech (AO), odrazy ve vodě a kalužích (SSR), záře světel a filmové barvy.
import * as T from 'three';
import {GLINT} from './glints.js';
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
const POS = `uniform highp sampler2D tDepth;uniform mat4 iP;uniform float rev,sd;
float dep(vec2 u){return textureLod(tDepth,u,0.).r;}
vec3 pos(vec2 u,float d){vec4 q=iP*vec4(u*2.-1.,rev>.5?d:d*2.-1.,1.);return q.xyz/q.w;}
bool sky(float d){return rev>.5?d<1e-7:d>.9999999;}
vec2 sn(vec2 u){return(floor(u/px-.25)+.5)*px;}   // střed bodu hloubky: menší obraz má středy na rozhraní bodů a poloha by pak neseděla s hloubkou
float lz(float d){return rev>.5?d:1.-d;}
// ztmavení si nese i hloubku (logaritmus ve třech bajtech), rozmazání a zvětšení ji pak nečte zvlášť
vec4 pk(float o,float d){vec3 e=fract(vec3(1.,255.,65025.)*clamp((log2(max(lz(d),6e-8))+24.)/25.,0.,.99999));e.xy-=e.yz/255.;return vec4(o,e);}
float un(vec4 t){return dot(t.gba,vec3(1.,1./255.,1./65025.))*25.-24.;}   // zůstává v logaritmu, rozdíl je rovnou poměr vzdáleností
// normála: hloubka se po rovině mění přímkou, strana s menším ohybem tedy leží na stejné ploše
vec3 nor(vec2 u,vec3 p,float d){vec2 x=vec2(px.x,0.),y=vec2(0.,px.y);float a=dep(u+x),b=dep(u-x),c=dep(u+y),e=dep(u-y);
 bool h=abs(dep(u+2.*x)-2.*a+d)<abs(dep(u-2.*x)-2.*b+d),v=abs(dep(u+2.*y)-2.*c+d)<abs(dep(u-2.*y)-2.*e+d);
 return normalize(cross(h?pos(u+x,a)-p:p-pos(u-x,b),v?pos(u+y,c)-p:p-pos(u-y,e)));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))+sd);}`;

class Fx extends Pass {
  constructor(cam, U, hash) {
    super(); this.cam = cam; this.level = 2; this.vol = true; this.night = U.night;
    const u = this.u = {tDepth: {value: null}, iP: {value: new T.Matrix4()}, P: {value: new T.Matrix4()}, cW: {value: new T.Matrix4()}, rev: {value: 1}, px: {value: new T.Vector2()}, tD: {value: null}, tAO: {value: null}, dir: {value: new T.Vector2()}, ssr: {value: 1}, ao: {value: 1}, time: U.time, night: U.night, wet: U.wet, snow: U.snow, wnd: U.wnd, gust: U.gust, uRn: U.uRn, uSl: U.uSl, gP: U.gP, gC: U.gC, gN: U.gN, sd: {value: 0}, tH: {value: null}, hB: {value: new T.Vector3()}};
    const mat = (f, d = {}) => new T.ShaderMaterial({uniforms: u, vertexShader: VS, fragmentShader: `varying vec2 vUv;uniform vec2 px;${POS}${f}`, depthTest: false, depthWrite: false, defines: d});
    // vzorky houstnou ke středu, aby měly stín i nohy, sloupky a obrubníky; zblízka se s výřezem zmenší i dosah, jinak by okno házelo šmouhu přes půl zdi
    this.aoM = mat(`uniform mat4 P,cW;uniform sampler2D tH;uniform vec3 hB;
      // kolik oblohy zakryjí domy kolem: do několika směrů se měří, jak vysoko sahá střecha nad bodem; úzká ulice je dole tmavší než nahoře
      float vis(vec3 p,vec3 n,float g){vec2 e=abs(p.xz-hB.xy)/hB.z;float f=smoothstep(1.,.85,max(e.x,e.y)),s=0.,w=0.;if(f<=0.)return 1.;for(int i=0;i<M;i++){float a=(float(i)+g)*6.2832/float(M),j=fract(g*13.7+float(i)*.618);vec2 d=vec2(cos(a),sin(a));float t=3.+5.*j,q=10.+22.*j,k=max(0.,dot(n.xz,d))+max(0.,n.y)*.6+.02;
       float h=max(0.,max((texture2D(tH,(p.xz+d*t-hB.xy)*vec2(1.,-1.)/hB.z*.5+.5).r-p.y)/t,(texture2D(tH,(p.xz+d*q-hB.xy)*vec2(1.,-1.)/hB.z*.5+.5).r-p.y)/q));h*=h;s+=k*h/(1.+h);w+=k;}return 1.-.44*f*s/w;}
      void main(){vec2 u=sn(vUv);float d=dep(u);if(sky(d)){gl_FragColor=pk(1.,d);return;}vec3 p=pos(u,d),n=nor(u,p,d);float D=-p.z,r0=min(clamp(D*.045,.9,16.)*P[0][0]*.5/D,.13),g=ign(gl_FragCoord.xy),j=fract(g*7.31),s=0.;p+=n*D*.0012;
      for(int i=0;i<N;i++){float k=(float(i)+j)/float(N),a=float(i)*2.4+g*6.2832;k*=k*.75+.25;/* sudé vzorky hledají styk se zemí, liché měkký stín celé ulice, průjezdu a dvora */float W=float(i&1),r=min(r0*(1.+3.2*W),.3),R=r*D*2./P[0][0];vec2 q=sn(u+vec2(cos(a),sin(a)*px.y/px.x)*max(r*k,px.x*1.5));float e=dep(q);if(sky(e))continue;vec3 v=pos(q,e)-p;float vv=dot(v,v);s+=max(0.,dot(v,n)*inversesqrt(vv+1e-7)-.07)*max(0.,1.-vv/(R*R))*(1.15-.25*W);}
      float o=max(.1,1.-s*3./float(N));if(hB.z>0.)o*=vis((cW*vec4(p,1.)).xyz,mat3(cW)*n,g);gl_FragColor=pk(mix(o,1.,smoothstep(900.,2600.,D)),d);}`, {N: 12, M: 5});
    // rozmazání po ploše: sousedé se srovnávají s hloubkou, jakou by tam rovina měla mít, takže funguje i na zdi viděné zešikma
    const blur = (get, K, out, sky = '') => mat(`uniform sampler2D tD;uniform vec2 dir;void main(){${sky}float z[7];vec4 t[7];for(int i=0;i<7;i++){vec2 q=vUv+dir*float(i-3);t[i]=texture2D(tD,q);z[i]=${get};}float c=z[3],g=abs(z[1]-2.*z[2]+c)<abs(z[5]-2.*z[4]+c)?c-z[2]:z[4]-c,w=0.;vec2 s=vec2(0.);for(int i=0;i<7;i++){float x=float(i-3),k=exp(-abs(z[i]-c-g*x)*${K})*(1.-abs(x)*.16);s+=t[i].rg*k;w+=k;}gl_FragColor=${out};}`);
    this.blA = blur('un(t[i])', '31.', 'vec4(s.r/w,t[3].gba)', 'vec4 o=texture2D(tD,vUv);if(un(o)<-23.5){gl_FragColor=o;return;}'); this.blM = blur('lz(dep(sn(q)))', '45./max(c,1e-9)', 'vec4(s/w,0.,1.)');
    // paprsky: krok za krokem mezi okem a scénou se ptá mapy stínů, kam slunce svítí; g je mlha ležící nad vodou
    Object.assign(u, {tS: {value: null}, sM: {value: new T.Matrix4()}, tM: {value: null}, bnd: U.bnd, sunD: U.sunD, sunC: U.sunC, vK: {value: 0}, mist: {value: 0}, hz: {value: new T.Color()}, mv: {value: new T.Vector2()}, vR: {value: 700}, tV: {value: null}});
    this.voM = mat(`uniform highp sampler2DShadow tS;uniform sampler2D tM;uniform mat4 sM,cW;uniform vec4 bnd;uniform float mist,vR,vK,time;uniform vec2 mv;${hash}void main(){float d=dep(vUv);vec3 e=pos(vUv,.5);float L=vR;vec3 v=normalize(e);if(!sky(d))L=min(L,length(pos(vUv,d)));vec3 o=cW[3].xyz,w=mat3(cW)*v;
      float j=ign(gl_FragCoord.xy),s=0.,m=0.,T=0.;for(int i=0;i<VN;i++){float a=(float(i)+j)/float(VN),t=L*a*a,dt=2.*a*L/float(VN);vec3 p=o+w*t;float l=1.;if(vK>.001){vec3 q=(sM*vec4(p,1.)).xyz;if(all(lessThan(abs(q-.5),vec3(.495))))l=texture(tS,q);}
       vec2 z=(vec2(p.x,-p.z)-bnd.xz)/(bnd.yw-bnd.xz);vec4 h=texture2D(tM,z);s+=l*dt*exp(-max(p.y-h.g*170.+40.,0.)/45.);if(mist>.01){float y=p.y-(h.g*170.-40.),n=ns(p.xz*.045+mv)*.65+ns(p.xz*.13-mv*1.7+p.y*.1)*.35;m+=dt*h.r*exp(-max(y,0.)*.34)*smoothstep(.25,.75,n);}}
      gl_FragColor=vec4(sqrt(1.-exp(-s*.0022)),sqrt(1.-exp(-m*.03*mist)),0.,1.);}`, {VN: 14});
    this.mix = mat(`uniform sampler2D tD,tAO,tV;uniform float vK,mist;uniform vec3 sunD,sunC,hz;uniform mat4 P,cW;uniform float ssr,ao,time,night,wet,snow,gust,uRn,uSl;uniform vec2 wnd;${hash}${PUDDLE}${WAVE}${GLINT}
      vec2 prj(vec3 p){vec4 q=P*vec4(p,1.);return q.xy/q.w*.5+.5;}
      // zvětšení z poloviny: bere jen body ze stejné hloubky, stín tak nepřeteče přes hranu
      float up(float d){vec2 h=floor(gl_FragCoord.xy)*.5,f=fract(h);ivec2 b=ivec2(h),m=textureSize(tAO,0)-1;if(f.x+f.y<.1)return texelFetch(tAO,min(b,m),0).r;float c=log2(max(lz(d),6e-8)),s=0.,w=0.;for(int i=0;i<4;i++){ivec2 o=ivec2(i&1,i>>1);vec2 q=mix(1.-f,f,vec2(o));float k=q.x*q.y;if(k<.01)continue;vec4 t=texelFetch(tAO,min(b+o,m),0);k*=exp(-abs(un(t)-c)*42.)+1e-4;s+=t.r*k;w+=k;}return s/w;}
      void main(){vec4 t=texture2D(tD,vUv);vec3 c=t.rgb;float d=dep(vUv);
       if(ao>.5){float a=sky(d)?1.:up(d),l=dot(c,vec3(.3,.6,.1));a=pow(a,1.25);c*=mix(a/(1.-.5*c/(c+.35)*(1.-a)),vec3(1.),clamp(l*.5-.15,0.,.6));}   // světlo odražené mezi stěnami: světlé a barevné kouty ztmavnou míň a do své barvy
       bool wa=t.a>2.45,ro=t.a>1.8&&!wa&&wet>.05;
       if(ssr>.5&&(wa||ro)&&!sky(d)){vec3 p=pos(vUv,d);vec3 w=(cW*vec4(p,1.)).xyz;// mokrý asfalt mezi loužemi odráží rozmazaně, protáhle směrem ke kameře
        float pu=wa?(t.a<2.54?1.:clamp((t.a-2.55)/.45,0.,1.)):pud(w.xz)*smoothstep(.0,.4,wet),gl=wa?0.:(1.-pu)*wet*.6*smoothstep(170.,70.,-p.z),k=(pu+gl)*(wa?1.:1.-.8*uSl);gl/=max(k,.001);
        if(k>.02){vec3 V=normalize(p),nw=vec3(0.,1.,0.);float D=-p.z;if(wa)nw.xz=wave(w.xz,wnd,gust,time,D);if(uRn>.05)nw.xz+=rip(w.xz,time)*.16*smoothstep(38.,6.,D);// v noci se drobné vlnky ztratí, jakmile jsou menší než bod obrazu, jinak by se v nich lampy třpytily
         float ft=D*D*px.y*2./P[1][1]/max(cW[3].y-w.y,.8),nq=1.-night*smoothstep(.015,.06,ft);nw.xz+=(vec2(ns(w.xz*13.),ns(w.xz*13.+7.))-.5)*.09*gl*smoothstep(45.,8.,D)*nq;
         vec3 n=normalize((vec4(normalize(nw),0.)*cW).xyz),r=reflect(V,n);float ry=1.;if(wa){vec3 z=mat3(cW)*r;ry=z.y=max(abs(z.y),.004);r=z*mat3(cW);}float F=.03+.97*pow(1.-max(0.,-dot(V,n)),5.),st=D*(SN>30?.014:.02)+(SN>30?.08:.12),l=st*(wa?.7:mix(.7,.4+ign(gl_FragCoord.xy)*.6,smoothstep(70.,15.,D)*(1.-.8*night))),o=0.;vec2 h=vec2(-1.);
         for(int i=0;i<SN;i++){vec3 q=p+r*l;if(q.z>-.3)break;vec2 s=prj(q);if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)break;float e=pos(s,dep(s)).z-q.z;if(e>0.&&e<st*2.5+l*.12){float a=l-st,b=l;for(int j=0;j<5;j++){float m=(a+b)*.5;vec3 u=p+r*m;vec2 z=prj(u);if(pos(z,dep(z)).z>u.z)b=m;else a=m;}h=prj(p+r*b);break;}l+=st;st*=SN>30?1.125:1.17;}
         bool ok=h.x>=0.&&!sky(dep(h));if(ok&&wa&&texture2D(tD,h).a>2.45)ok=false;
         // nízko nad obzorem stojí ve městě stromy a domy: kde je paprsek nenajde, nesmí zbýt světlé nebe (bílé čtverečky u břehu)
         if(wa&&!ok)c*=mix(1.,mix(.42,1.,smoothstep(.03,.2,ry)),pu*smoothstep(650.,250.,D)*(1.-night));
         if(ok){vec2 g=smoothstep(vec2(0.),vec2(.08),h)*smoothstep(vec2(0.),vec2(.08),1.-h);vec3 z=min(texture2D(tD,h).rgb,vec3(6.));if(wa||gl<=.05){float e=px.y*(1.+3.*smoothstep(40.,300.,D));z=z*.4+min(texture2D(tD,h+vec2(0.,e)).rgb,vec3(6.))*.3+min(texture2D(tD,h-vec2(0.,e)).rgb,vec3(6.))*.3;}else if(night>.5){float e=.011*gl*min(1.,l/6.)*(1.+smoothstep(12.,45.,D)),q=0.;z=vec3(0.);for(int i=-5;i<6;i++){float a=float(i),v=exp(-a*a*.09);z+=min(texture2D(tD,h+vec2(e*.12*a,e*a)).rgb,vec3(2.2))*v;q+=v;}z/=q;}   // lampa se v mokru protáhne v pruh
          else{float e=.02*gl*min(1.,l/6.);z=z*.3+(texture2D(tD,h+vec2(0.,e)).rgb+texture2D(tD,h-vec2(0.,e)).rgb)*.22+(texture2D(tD,h+vec2(e*.2,e*2.1)).rgb+texture2D(tD,h-vec2(e*.2,e*2.1)).rgb)*.13;}c=mix(c,min(z,vec3(6.)),clamp(F*1.25,0.,1.)*k*g.x*g.y);}if(ro&&gN>0&&night>.05)c+=glint(w,cW[3].xyz,normalize(vec3(nw.x*.6,1.,nw.z*.6)),pu)*min(1.,wet*1.3)*(1.-.8*uSl)*smoothstep(75.,55.,D)*(.75+.5*ns(w.xz*9.)*nq);}}
       if(vK>.001||mist>.01){vec2 q=texture2D(tV,vUv).rg;q*=q;vec3 v=normalize(mat3(cW)*pos(vUv,.5));float mu=max(dot(v,sunD),0.),ph=.012+.16*pow(mu,4.)+.5*pow(mu,16.);
        c+=sunC*vK*q.r*ph*.42;c=mix(c,hz*.92+sunC*q.r*(.035+.12*ph),q.g*.85);}
       if(!sky(d))c=min(c,vec3(9.));   // jeden přepálený bod (odlesk na hraně) by záře rozmazala v kouli
       gl_FragColor=vec4(c,1.);}`, {SN: 30});
    this.all = [this.voM, this.aoM, this.blA, this.blM, this.mix]; this.q = new FullScreenQuad(this.aoM); const o2 = {type: T.UnsignedByteType, format: T.RGFormat, depthBuffer: false}; this.va = new T.WebGLRenderTarget(4, 4, o2); this.vb = new T.WebGLRenderTarget(4, 4, o2); this.vq = 2; const o4 = {type: T.UnsignedByteType, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter}; this.a = new T.WebGLRenderTarget(4, 4, o4); this.b = new T.WebGLRenderTarget(4, 4, o4);
  }
  // výšky střech kolem kamery shora: kreslí se jen po větším posunu, zpočátku i častěji, protože domy teprve přibývají
  above(ren, world, x, y, H) {
    let h = 300; while (h < H * 3 && h < 1500) h *= 1.5; const B = this.u.hB.value, t = performance.now(); if (B.z == h && Math.max(Math.abs(x - B.x), Math.abs(y + B.y)) < h * .2 && (this.hn > 8 || t - this.ht < 6000)) return; this.hn = (this.hn || 0) + 1; this.ht = t;
    if (!this.hR) { const n = this.small ? 384 : this.film ? 1024 : 512; this.hR = new T.WebGLRenderTarget(n, n, {type: T.HalfFloatType, format: T.RedFormat, generateMipmaps: false}); this.u.tH.value = this.hR.texture; this.hC = new T.OrthographicCamera(-1, 1, 1, -1, 1, 3000); this.hC.up.set(0, 0, -1); this.hS = new T.Scene(); this.hS.matrixWorldAutoUpdate = false; this.hS.overrideMaterial = new T.ShaderMaterial({side: T.DoubleSide, vertexShader: 'varying float h;void main(){vec4 w=modelMatrix*vec4(position,1.);h=w.y;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying float h;void main(){gl_FragColor=vec4(h,0.,0.,1.);}'}); }
    B.set(x, -y, h); const c = this.hC; c.left = c.bottom = -h; c.right = c.top = h; c.updateProjectionMatrix(); c.position.set(x, 2000, -y); c.lookAt(x, 0, -y); c.updateMatrixWorld(); this.hS.children = world.children.flatMap(m => m.isGroup && m.visible && !m.matrixAutoUpdate && m.children.length < 9 ? m.children : m).filter(m => m.isMesh && !m.isInstancedMesh && !m.isBatchedMesh && !m.geometry.isInstancedBufferGeometry && m.castShadow && m.visible); for (const m of this.hS.children) m.updateWorldMatrix(true, false);
    const o = ren.getRenderTarget(), k = ren.getClearColor(new T.Color()), al = ren.getClearAlpha(); ren.setRenderTarget(this.hR); ren.setClearColor(new T.Color(-999, 0, 0), 1); ren.clear(); ren.render(this.hS, c); ren.setRenderTarget(o); ren.setClearColor(k, al); this.hS.children = [];
  }
  // slunce se svou mapou stínů a mapa míst s ranní mlhou
  setAir(sun, map, mobile, film) { if (film) { this.film = true; this.aoM.defines.N = 24; this.aoM.defines.M = 8; this.voM.defines.VN = 24; this.mix.defines.SN = 46; this.aoM.needsUpdate = this.voM.needsUpdate = this.mix.needsUpdate = true; this.vq = 1.5; } this.sun = sun; this.u.tM.value = map; if (mobile) { this.small = true; this.aoM.defines.N = 8; this.aoM.defines.M = 3; this.voM.defines.VN = 9; this.aoM.needsUpdate = this.voM.needsUpdate = true; this.vq = 3; } }
  // mist: mlha nad vodou 0 až 1, haze: zákal vzduchu 0 až 1
  air({mist, haze, day, hz, wind}) { const u = this.u; u.mist.value = mist; u.vK.value = day > .15 ? .3 + .8 * haze : 0; u.hz.value.copy(hz); this.wind = wind; }
  setSize(w, h) { this.w = w; this.h = h; for (const t of [this.va, this.vb]) t.setSize(Math.ceil(w / this.vq), Math.ceil(h / this.vq)); this.a.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); this.b.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); }
  render(ren, wr, rd) {
    const u = this.u, on = this.level > 0; u.tDepth.value = rd.depthTexture; u.P.value.copy(this.cam.projectionMatrix); u.iP.value.copy(this.cam.projectionMatrixInverse); u.cW.value.copy(this.cam.matrixWorld); u.rev.value = ren.state.buffers.depth.getReversed() ? 1 : 0; u.ao.value = u.ssr.value = on ? 1 : 0;
    const go = (m, rt) => { this.q.material = m; ren.setRenderTarget(rt); this.q.render(ren); };
    if (this.bloom) this.bloom.threshold = 1.5 - .5 * this.night.value;   // ve dne září jen lesk a slunce, ne bílé zdi
    if (on) { u.px.value.set(1 / this.w, 1 / this.h); go(this.aoM, this.a); u.tD.value = this.a.texture; u.dir.value.set(2 / this.w, 0); go(this.blA, this.b); u.tD.value = this.b.texture; u.dir.value.set(0, 2 / this.h); go(this.blA, this.a); }
    // paprsky jen s kamerou níž nad městem, z velké výšky nejsou poznat
    const S = this.sun?.shadow, sc = u.sunC.value, k = u.vK.value, V = on && this.vol && S?.map?.depthTexture && (k > 0 && sc.r > .02 || u.mist.value > .01);
    if (V) { if (sc.r <= .02) u.vK.value = 0; u.tS.value = S.map.depthTexture; u.sM.value.copy(S.matrix); u.vR.value = Math.min(1500, S.camera.right * 2.4); const t = u.time.value * .02; u.mv.value.set(-t * (this.wind?.x || .3), -t * (this.wind?.y || .1)); go(this.voM, this.va); const q = this.vq; u.tD.value = this.va.texture; u.dir.value.set(q / this.w, 0); go(this.blM, this.vb); u.tD.value = this.vb.texture; u.dir.value.set(0, q / this.h); go(this.blM, this.va); u.tV.value = this.va.texture; } else { u.vK.value = 0; }
    const mi = u.mist.value; if (!V) u.mist.value = 0;
    u.tD.value = rd.texture; u.tAO.value = this.a.texture; go(this.mix, wr); u.vK.value = k; u.mist.value = mi;
  }
}

// převod na obrazovku: clona podle jasu záběru, ACES, barevné ladění, vinětace a zrno, které zároveň ruší pruhy v obloze
class Grade extends Pass {
  constructor() {
    super(); this.m = new T.RawShaderMaterial({uniforms: {tDiffuse: {value: null}, toneMappingExposure: {value: 1}, night: {value: 0}, px: {value: new T.Vector2()}, sh: {value: 1}, tE: {value: null}, gr: {value: 0}}, depthTest: false, depthWrite: false,
      vertexShader: 'precision highp float;attribute vec3 position;attribute vec2 uv;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `precision highp float;uniform sampler2D tDiffuse,tE;uniform float night,sh,gr;uniform vec2 px;
      #include <tonemapping_pars_fragment>
      #include <colorspace_pars_fragment>
      varying vec2 vUv;vec3 tx(vec2 o){vec3 c=max(texture2D(tDiffuse,vUv+o*px).rgb,0.);return c/(1.+c);}
      void main(){vec3 c=tx(vec2(0.));
       // doostření: nikdy nepřekročí nejsvětlejšího a nejtmavšího souseda, proto kolem hran nesvítí obrys
       if(sh>0.){vec3 a=tx(vec2(1.,0.)),b=tx(vec2(-1.,0.)),e=tx(vec2(0.,1.)),f=tx(vec2(0.,-1.));c=clamp(c+(c-(a+b+e+f)*.25)*sh,min(c,min(min(a,b),min(e,f))),max(c,max(max(a,b),max(e,f))));}
       c=min(c,.9998);c/=1.-c;c*=mix(texture2D(tE,vec2(.5)).g,1.,night);float l=dot(c,vec3(.3,.59,.11));c*=1.+.45*(1.-night)*exp(-l*22.)+vec3(.6,.65,.78)*night*exp(-l*28.);   // oko vidí i do stínů, ale nejtmavší místa zůstanou tmavá
       c=sRGBTransferOETF(vec4(ACESFilmicToneMapping(c),1.)).rgb;l=dot(c,vec3(.3,.59,.11));
       c+=mix(vec3(-.003,.0,.004),vec3(.004,.001,-.004),smoothstep(.12,.7,l));c=mix(c,c*c*(3.-2.*c),mix(.34,.3,night));l=dot(c,vec3(.3,.59,.11));{float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b));c=mix(vec3(l),c,1.04-.2*smoothstep(.5,.95,(m-n)/max(m,.05)));}   // syté střechy a nápisy foťák utlumí
       vec2 v=vUv-.5;c*=1.-dot(v,v)*mix(.28,.42,night);vec3 q=fract(vec3(gl_FragCoord.xy,gr).xyx*vec3(.1031,.103,.0973)+gr);q+=dot(q,q.yzx+33.33);c+=(fract((q.x+q.y)*q.z)+fract((q.x+q.z)*q.y)-1.)*mix(.016,.006,l);gl_FragColor=vec4(c,1.);}`}); this.q = new FullScreenQuad(this.m);
    // clona: průměrný jas záběru (obloha váží míň) v jediném bodě, který se míchá se svou minulou hodnotou jako oko, jež si zvyká
    this.e = new T.WebGLRenderTarget(1, 1, {type: T.HalfFloatType, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter}); this.m.uniforms.tE.value = this.e.texture; this.t = 0;
    this.eM = new T.RawShaderMaterial({uniforms: {tD: {value: null}, ex: {value: 1}, k: {value: 1}}, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'attribute vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `precision highp float;uniform sampler2D tD;uniform float ex,k;void main(){float s=0.,w=0.;for(int i=0;i<12;i++)for(int j=0;j<9;j++){vec2 u=(vec2(float(i),float(j))+.5)/vec2(12.,9.);float a=mix(1.,.3,smoothstep(.5,.85,u.y));s+=a*log2(clamp(dot(texture2D(tD,u).rgb,vec3(.3,.59,.11)),.004,3.));w+=a;}
       gl_FragColor=vec4(0.,clamp(pow(.17/(ex*exp2(s/w)),.36),.84,1.4),0.,k);}`}); this.eQ = new FullScreenQuad(this.eM);
  }
  render(ren, wr, rd) { const u = this.m.uniforms, e = this.eM.uniforms, t = performance.now(), ac = ren.autoClear;
    e.tD.value = rd.texture; e.ex.value = ren.toneMappingExposure; e.k.value = this.t && t - this.t < 1500 ? 1 - Math.exp((this.t - t) / 700) : 1; this.t = t; ren.autoClear = false; ren.setRenderTarget(this.e); this.eQ.render(ren); ren.autoClear = ac; u.gr.value = t * .06 % 1;
    u.tDiffuse.value = rd.texture; u.px.value.set(1 / rd.width, 1 / rd.height); u.sh.value = this.fx.level && this.fx.vol ? .18 : 0; this.m.uniforms.toneMappingExposure.value = ren.toneMappingExposure; ren.setRenderTarget(this.renderToScreen ? null : wr); this.q.render(ren); }
}

// scéna se kreslí do druhého cíle, první jen přebírá hotový obraz a vyhlazování ani hloubku nepotřebuje
const slim = c => { const t = c.renderTarget1; t.samples = 0; t.depthTexture?.dispose(); t.depthTexture = null; t.depthBuffer = false; t.dispose(); return c; };

export function makePost(ren, scene, cam, U, hash) {
  const z = ren.getDrawingBufferSize(new T.Vector2()), rt = new T.WebGLRenderTarget(z.x, z.y, {type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(z.x, z.y, T.FloatType)}), comp = slim(new EffectComposer(ren, rt)), fx = new Fx(cam, U, hash), bloom = new UnrealBloomPass(new T.Vector2(z.x / 2, z.y / 2), .3, .55, 1), grade = new Grade(); grade.fx = fx; fx.bloom = bloom;
  comp.addPass(new RenderPass(scene, cam)); comp.addPass(fx); comp.addPass(bloom); comp.addPass(grade); return {comp, fx, bloom, grade};
}
