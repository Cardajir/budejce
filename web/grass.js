// Tráva kolem kamery: skutečná stébla tam, kde je na leteckém snímku zeleň a nestojí tam dům, ulice ani voda.
// Barva stébel je ze snímku pod nimi, takže tráva plynule přechází do dálky.
import {whole} from './pace.js';
import * as T from 'three';
import {freeTex} from './mem.js';
import {Patch} from './lean.js';
import {lawn, LAWNC} from './lawn.js';
import {DLAZ} from './ground.js';
import {FLD, FU} from './fields.js';
import {WORN} from './worn440.js';

const S = 512, W = 176;   // výřez města kolem kamery: bodů, metrů
const RW = [10, 9, 8.5, 7.5, 7, 6.2, 8.8, 5.6, 4.6, 5, 2.4, 2.6, 1.4, 2, 2.6, 3, 4.4, 0];

// trs stébel; výška 1, šířka ve skutečných metrech
function tuft(n, seg, w, spread) {
  const P = [], C = [], I = []; let v = 0, s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, d = Math.sqrt(rnd()) * spread, x = Math.cos(a) * d, z = Math.sin(a) * d, b = rnd() * 6.283, l = .25 + rnd() * .5, h = .55 + rnd() * .45, r = rnd();
    for (let k = 0; k <= seg; k++) {
      const t = k / seg, y = h * t, o = l * t * t * h, q = w * (1 - t * .85) * (.7 + r * .6);
      for (const e of k == seg ? [0] : [-1, 1]) { P.push(x - Math.sin(b) * q * e, y, z + Math.cos(b) * q * e); C.push(Math.cos(b) * o, Math.sin(b) * o, r); v++; }
      if (k) { const e = k == seg; if (e) I.push(v - 3, v - 2, v - 1); else I.push(v - 4, v - 3, v - 2, v - 3, v - 1, v - 2); }
    }
  }
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('bend', new T.Float32BufferAttribute(C, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(P.length).map((_, i) => i % 3 == 1 ? 1 : 0), 3)); g.setIndex(I);
  return g;
}

export class Grass {
  constructor({world, patch, std, HT, decks, NX, NY, CELL, bounds, roads, water, buildings, tiles, TX, base, mobile, film, trees}) {
    Object.assign(this, {film, roads, water, b: buildings, tiles, TX, base, bounds, trees});
    const h = new T.DataTexture(HT, NX, NY, T.RedIntegerFormat, T.ShortType); h.internalFormat = 'R16I'; h.needsUpdate = true;
    const M = decks.M + 1, it = (a, w, h) => { const t = new T.DataTexture(a, w, h, T.RedIntegerFormat, T.ShortType); t.internalFormat = 'R16I'; t.unpackAlignment = 1; t.needsUpdate = true; return freeTex(t); }, fh = Math.ceil(decks.fine.length / 64), fa = new Int16Array(fh * 64 * M * M); fa.set(decks.fz);   // jemný terén, 64 buněk v řádku textury
    this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = S; this.g = this.cv.getContext('2d');
    this.map = new T.CanvasTexture(this.cv); this.map.flipY = false; this.map.colorSpace = T.SRGBColorSpace; this.map.generateMipmaps = false; this.map.minFilter = T.LinearFilter;
    this.u = {gMap: {value: this.map}, gWin: {value: new T.Vector3(1e9, 1e9, W)}, hMap: {value: h}, hG: {value: new T.Vector4(bounds[0], bounds[2], CELL, NX)}, fiMap: {value: it(decks.fi, NX, NY)}, fMap: {value: it(fa, 64 * M * M, fh)}, ...FU};
    this.group = new T.Group(); this.key = ''; this.net = [];
    this.index();
    // společné: deklarace a výška země pod bodem p
    const VD = `attribute vec2 off;attribute vec3 bend;uniform sampler2D gMap,waterMap;uniform vec4 bnd;uniform vec3 gWin;uniform highp isampler2D hMap,fiMap,fMap;uniform vec4 hG;uniform float time,gust,snow,leaf,mo;varying vec3 vG;varying vec3 vC;varying vec4 vL;
         float gh(vec2 p){p=fract(mod(p,512.)*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
         float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}${lawn('gh', 'gn')}${FLD}${DLAZ}
         float hAt(ivec2 i){return float(texelFetch(hMap,i,0).r);}
         float fAt(ivec2 i,int k){return float(texelFetch(fMap,ivec2(k%64*${M * M}+i.y*${M}+i.x,k/64),0).r);}`,
      HZ = `vec2 f=clamp((p-hG.xy)/hG.z,vec2(0.),vec2(hG.w-1.001,${NY}.-1.001));ivec2 i=ivec2(f);f-=vec2(i);float A=hAt(i),B=hAt(i+ivec2(1,0)),C=hAt(i+ivec2(0,1)),D=hAt(i+ivec2(1,1));int kf=texelFetch(fiMap,i,0).r;if(kf>=0){f*=${M - 1}.;i=min(ivec2(f),ivec2(${M - 2}));f-=vec2(i);A=fAt(i,kf);B=fAt(i+ivec2(1,0),kf);C=fAt(i+ivec2(0,1),kf);D=fAt(i+ivec2(1,1),kf);}
          float z=(f.x+f.y<=1.?A+(B-A)*f.x+(C-A)*f.y:D+(C-D)*(1.-f.x)+(B-D)*(1.-f.y))/100.;`;
    // blízký prstenec hustý, vzdálený řidší s širšími stébly
    for (const [n, R, r0, seg, bl, w] of mobile ? [[110, 9, 0, 2, 4, .006], [120, 30, 8, 1, 3, .016]] : film ? [[244, 18, 0, 3, 5, .0042], [310, 64, 16, 1, 4, .0145]] : [[190, 14, 0, 3, 5, .0045], [230, 48, 12.5, 1, 4, .015]]) {
      const g = tuft(bl, seg, w, R / n * 1.1); this.net.push(new Patch(g, n, 2 * R / n, R));
      const st = (2 * R / n).toFixed(5), m = new T.Mesh(g, patch(std({side: T.DoubleSide}), {
        k: 'gx' + R, u2: this.u,
        vd: VD,
        v: `vG=vec3(0.);vC=vec3(0.);vL=vec4(0.);{float st=${st};vec2 c0=floor(vec2(cameraPosition.x,-cameraPosition.z)/st),k=off+c0;
         float q=gh(mod(k,977.));vec2 p=(k+vec2(q,gh(mod(k,977.)+31.7)))*st;float d=distance(vec3(p.x,cameraPosition.y,-p.y),cameraPosition);
         vec2 uv=(p-gWin.xy)/gWin.z;vec3 col=vec3(0.);float ok=0.;
         if(d<${R.toFixed(1)}&&d>=${r0.toFixed(1)}*(.93+.07*q)&&all(greaterThan(uv,vec2(.004)))&&all(lessThan(uv,vec2(.996)))){col=textureLod(gMap,uv,0.).rgb;ok=smoothstep(.0,.14,(col.g-max(col.r,col.b*1.04))/max(col.g,.001))*step(.006,col.g);ok=max(ok,step(.006,col.g)*(1.-smoothstep(.08,.44,textureLod(waterMap,(p-bnd.xz)/(bnd.yw-bnd.xz),0.).g)));ok*=1.-dlaz(p,textureLod(waterMap,(p-bnd.xz)/(bnd.yw-bnd.xz),0.).g);}
         // nízký posekaný trávník, místy vysoký; u obrubníku trsy plevele, na vyšlapaných místech nic
         float ed=0.;if(ok>0.){vL=lawn(vec2(p.x,-p.y));vec2 e=vec2(cos(q*50.),sin(q*50.))*.9/gWin.z;ed=1.-min(step(.006,textureLod(gMap,uv+e,0.).g),step(.006,textureLod(gMap,uv-e,0.).g));if(ed>.5){vL.z=max(vL.z,step(.5,fract(q*91.))*.8);vL.x=max(vL.x,step(fract(q*57.),.3)*.6);}ok*=1.-smoothstep(.35,.8,vL.z);}
         float hh=0.;if(ok>0.){float big=gn(p*.13);hh=mix(.06+.05*big+.05*gn(p*1.7),.11+.12*big+.09*gn(p*1.7),vL.x)*(1.-.25*vL.y)*(1.+.9*ed*step(.6,fract(q*37.)))*(.75+.5*bend.z)*ok*(1.-smoothstep(${(R * .72).toFixed(1)},${R.toFixed(1)},d))*(1.-min(1.,snow*1.3))*mix(.72+.35*gn(p*.6),1.,leaf);}
         // pole: místo trávy obilí, řepka nebo kukuřice v řádcích, na mezi kolem vysoká tráva
         float wi=1.,le=mix(1.7,1.,leaf);{vec2 F=fld(p);if(F.y>.5&&col.g>.006){if(F.x<.5){if(F.y<97.)hh*=1.+smoothstep(.02,.2,F.x);}else{vec3 Q=frow(p,F.y);int K=int(Q.x);vec3 S=fS[K];if(K<3||bed(Q.yz)>.5){
          float sp=K==2?.75:K==1?.36:.17,r=Q.y+(gn(vec2(Q.z*.05,Q.y*.02))-.5)*.5,q3=fract(q*131.7);p+=fnor(F.y)*(floor(r/sp+.5)*sp-r+(q-.5)*sp*.3);
          hh=S.x*(.78+.3*gn(p*.35)+.15*(q3-.5))*(.75+.4*bend.z)*step(q3,min(1.,S.y*1.15))*(1.-min(1.,snow*1.3)*step(S.x,.3))*(K<2?1.-.93*tram(Q.y):1.)*step(fract(q*57.3),1.-smoothstep(${(R * .5).toFixed(1)},${R.toFixed(1)},d));
          wi=1.6+S.x*1.4;le=S.x>.3?.35:1.;vL=vec4(0.,0.,0.,-1.-float(K));}}}}
         if(hh<.012)transformed=vec3(0.,-9999.,0.);else{
          float a=q*6.283,ca=cos(a),sa=sin(a);mat2 r=mat2(ca,sa,-sa,ca);vec2 xz=r*position.xz*wi,be=r*bend.xy*le;
          float gu=gn(p*.09-time*vec2(.9,.5)*(.5+gust));be+=(vec2(.55,.35)*gu*gust+vec2(sin(time*3.1+q*40.),cos(time*2.3+q*30.))*.06*(.3+gust))*position.y*position.y;
          ${HZ}
          transformed=vec3(p.x+xz.x+be.x*hh,z-.012+position.y*hh*(1.-.25*dot(be,be)),-p.y+xz.y+be.y*hh);
          vNormal=normalize((viewMatrix*vec4(normalize(vec3(be.x*.35,1.,be.y*.35)),0.)).xyz);vG=vec3(position.y,bend.z,q);vC=col;}}`,
        fd: `varying vec3 vG;varying vec3 vC;varying vec4 vL;uniform float mo;uniform vec3 fC[4];${LAWNC}`,
        c: `float l0=dot(max(vC,vec3(0.)),vec3(.3,.55,.15));vec3 c=mix(vec3(.058,.086,.024),vec3(.13,.137,.052),clamp(smoothstep(.07,.34,l0)*.75+(vG.z-.5)*.5+.1,0.,1.));float l=dot(c,vec3(.3,.55,.15));
         // barva stejná jako u země, v zimě zašlá; suchá stébla mezi zelenými
         c=lawnC(mix(c,vec3(l)*vec3(.95,1.12,.6),.35),vL,1.);
         c*=mix(.5,1.75,vG.x)*(.8+.4*vG.y);c=mix(c,vec3(l)*vec3(1.9,1.6,1.),step(.86-.3*vL.x,vG.y)*vG.x*.7);
         if(vL.w<-.5){c=fC[int(-vL.w-.5)];if(vL.w<-1.5&&vL.w>-2.5&&c.r>.25&&c.b<.03)c=mix(vec3(.06,.1,.028),c,smoothstep(.45,.75,vG.x));c*=mix(.65,1.4,vG.x)*(.75+.5*vG.y);}   // řepka kvete jen nahoře
         if(zima.y>.01)c=mix(c,vec3(.5,.53,.56),zima.y*smoothstep(.2,1.,vG.x)*(.2+.45*ns(vW.xz*.6)));diffuseColor.rgb=mix(c,vec3(.86,.89,.93),snow*smoothstep(.2,.7,vG.x));xR=mix(.8,.45,wet);xE=c*lampL(0.)*1.05;
         xE+=c*vec3(1.2,1.3,.5)*sunC*pow(max(dot(normalize(vW-cameraPosition),sunD),0.),3.)*vG.x*.12;`,
        n: 'normal=normalize(vNormal);'
      }));
      m.frustumCulled = false; m.receiveShadow = true; this.group.add(m);
    }
    // spadané listí: jen pod listnáči, nejvíc začátkem listopadu, v zimě zbytky
    const LR = mobile ? 11 : film ? 28 : 20, LN = mobile ? 76 : film ? 210 : 150, lg = new T.InstancedBufferGeometry(), ls = (2 * LR / LN).toFixed(5);
    lg.setAttribute('position', new T.Float32BufferAttribute([-.5, .12, 0, 0, 0, -.36, 0, .02, .36, .5, .1, 0], 3)); lg.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); lg.setAttribute('bend', new T.Float32BufferAttribute(new Float32Array(12), 3)); lg.setIndex([0, 2, 1, 2, 3, 1]);
    this.net.push(new Patch(lg, LN, 2 * LR / LN, LR));
    const cw = this.cc = document.createElement('canvas'); cw.width = cw.height = 256; this.cg = cw.getContext('2d'); this.cmap = new T.CanvasTexture(cw); this.cmap.flipY = false; this.cmap.generateMipmaps = false; this.cmap.minFilter = T.LinearFilter; this.fall = {value: 0};
    this.leaves = new T.Mesh(lg, patch(std({side: T.DoubleSide}), {
      k: 'gl', u2: {...this.u, cMap: {value: this.cmap}, fall: this.fall}, vd: VD + 'uniform sampler2D cMap;uniform float fall;',
      v: `vG=vec3(0.);vC=vec3(0.);{float st=${ls};vec2 c0=floor(vec2(cameraPosition.x,-cameraPosition.z)/st),k=off+c0;float q=gh(mod(k,977.)),q2=gh(mod(k,977.)+31.7),q3=gh(mod(k,977.)+71.3);vec2 p=(k+vec2(q,q2))*st,uv=(p-gWin.xy)/gWin.z;float d=distance(vec3(p.x,cameraPosition.y,-p.y),cameraPosition);
       float cr=textureLod(cMap,uv,0.).r*step(.006,textureLod(gMap,uv,0.).g)*step(max(abs(uv.x-.5),abs(uv.y-.5)),.49);
       if(q3>fall*cr*(.35+1.3*gn(p*.8))||d>${LR}.)transformed=vec3(0.,-9999.,0.);else{float a=q*6.283,ca=cos(a),sa=sin(a),w=(.05+.055*q2)*(1.-smoothstep(${(LR * .7).toFixed(1)},${LR}.,d));vec3 t=position*w;t.xy=mat2(.92,.38*(q2-.5)*2.,-.38*(q2-.5)*2.,.92)*t.xy;t.xz=mat2(ca,sa,-sa,ca)*t.xz;
        ${HZ}
        transformed=vec3(p.x+t.x,z+.022+.02*q+t.y,-p.y+t.z);vG=vec3(q,q2,fract(q*7.));}}`,
      fd: 'varying vec3 vG;varying vec3 vC;uniform float fall;',
      c: `vec3 c=mix(mix(vec3(.4,.27,.06),vec3(.36,.15,.05),vG.x),vec3(.17,.105,.06),clamp(vG.z+.75-fall*1.1,0.,1.));diffuseColor.rgb=mix(c*(.7+.5*vG.y),vec3(.86,.89,.93),snow*.8);xR=mix(.8,.4,wet);xE=c*lampL(0.)*1.05;`,
      n: 'normal=normalize(vNormal);'
    }));
    this.leaves.frustumCulled = false; this.leaves.receiveShadow = true; this.group.add(this.leaves);
    // květy v trávě: sedmikrásky, pampelišky (koncem května odkvetlé) a jetel; hustota i místa jsou odhad
    const FR = mobile ? 7 : 13, FN = mobile ? 76 : 150, fg = new T.InstancedBufferGeometry(), fp = [0, .3, 0], fb = [0, 0, 0], fi = []; for (let i = 0; i < 6; i++) { fp.push(Math.cos(i * 1.0472), 0, Math.sin(i * 1.0472)); fb.push(1, 0, 0); fi.push(0, (i + 1) % 6 + 1, i + 1); }
    fg.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); fg.setAttribute('normal', new T.Float32BufferAttribute(fp.map((_, i) => i % 3 == 1 ? 1 : 0), 3)); fg.setAttribute('bend', new T.Float32BufferAttribute(fb, 3)); fg.setIndex(fi); this.net.push(new Patch(fg, FN, 2 * FR / FN, FR));
    this.bloom = new T.Mesh(fg, patch(std({side: T.DoubleSide}), {
      k: 'gb', u2: this.u, vd: VD,
      v: `vG=vec3(0.);vC=vec3(0.);vL=vec4(0.);{float st=${(2 * FR / FN).toFixed(5)};vec2 c0=floor(vec2(cameraPosition.x,-cameraPosition.z)/st),k=off+c0;float q=gh(mod(k,977.)+13.),q2=gh(mod(k,977.)+47.),q3=gh(mod(k,977.)+89.);vec2 p=(k+vec2(q,q2))*st,uv=(p-gWin.xy)/gWin.z,w=vec2(p.x,-p.y);float d=distance(vec3(p.x,cameraPosition.y,-p.y),cameraPosition);
       vec3 col=textureLod(gMap,uv,0.).rgb;transformed=vec3(0.,-9999.,0.);
       if(d<${FR}.&&col.g>.006&&fld(p).y<.5&&max(abs(uv.x-.5),abs(uv.y-.5))<.49&&max((col.g-max(col.r,col.b*1.04))/max(col.g,.001)-.07,.25-textureLod(waterMap,(p-bnd.xz)/(bnd.yw-bnd.xz),0.).g)>0.&&dlaz(p,textureLod(waterMap,(p-bnd.xz)/(bnd.yw-bnd.xz),0.).g)<.5){
        vec4 A=lawn(w);vec3 F=vec3(bloom(w,A)*vec2(.55,.22),A.w*.3*sst(4.9,5.6,mo)*(1.-sst(8.6,9.5,mo)));float a=q3-F.x,b=a-F.y,D=1.-smoothstep(${(FR * .7).toFixed(1)},${FR}.,d);
        if(b<F.z&&snow<.05){float tl=.05*A.x,K=a<0.?0.:b<0.?(q*.9+4.35<mo?2.:1.):3.,r=(K<.5?.011:K<2.5?.0155:.012)*(.8+.4*q2)*(1.+.05*d)*D;
         vec3 t=position*r*(K>1.5?vec3(1.,2.6,1.):vec3(1.));t.xy=mat2(.96,.5*(q-.5),-.5*(q-.5),.96)*t.xy;
         ${HZ}
         transformed=vec3(p.x+t.x,z+(K<.5||K>2.5?.07:.11)+.04*q2+tl+t.y,-p.y+t.z);vG=vec3(bend.x,K,q2);}}}`,
      fd: 'varying vec3 vG;varying vec3 vC;',
      c: `float K=floor(vG.y+.5);vec3 c=K<.5?mix(vec3(.6,.4,.03),vec3(.66,.66,.63),smoothstep(.3,.42,vG.x)):K<1.5?mix(vec3(.55,.33,.01),vec3(.66,.5,.03),vG.x):K<2.5?vec3(.42,.42,.39):mix(vec3(.5,.42,.4),vec3(.42,.44,.33),vG.x);diffuseColor.rgb=c*(.85+.25*vG.z);xR=.85;xE=c*lampL(0.)*1.05;`,
      n: 'normal=normalize(vNormal);'
    }));
    this.bloom.frustumCulled = false; this.bloom.receiveShadow = true; this.group.add(this.bloom);
    world.add(this.group);
  }
  // koruny listnáčů ve výřezu, pod nimi leží listí
  crowns(x0, y0) {
    const g = this.cg, k = 256 / W; g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
    this.trees?.crowns(x0 + W / 2, y0 + W / 2, W / 2, (x, y, r) => { const X = (x - x0) * k, Y = (y - y0) * k, R = r * 1.45 * k, q = g.createRadialGradient(X, Y, R * .25, X, Y, R); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(X - R, Y - R, R * 2, R * 2); });
    this.cmap.needsUpdate = true;
  }
  // co leží v kterém čtverci 100 × 100 m
  index() {
    const add = (m, x0, y0, x1, y1, v) => { for (let i = Math.floor(x0 / 100); i <= Math.floor(x1 / 100); i++) for (let j = Math.floor(y0 / 100); j <= Math.floor(y1 / 100); j++) { const k = i * 4096 + j; (m.get(k) || m.set(k, []).get(k)).push(v); } };
    const r = this.roads, w = this.water, box = (p, a, n, d) => { let q = [1e9, 1e9, -1e9, -1e9]; for (let i = a; i < a + n; i++) { const x = p[i * 2] / 100, y = p[i * 2 + 1] / 100; q = [Math.min(q[0], x - d), Math.min(q[1], y - d), Math.max(q[2], x + d), Math.max(q[3], y + d)]; } return q; };
    this.rm = new Map(); this.wm = new Map(); let o = 0;
    for (let i = 0; i < r.n.length; i++) { if (RW[r.c[i]]) add(this.rm, ...box(r.p, o, r.n[i], 6), [o, r.n[i], r.c[i]]); o += r.n[i]; }
    o = 0; for (const n of w.rl) { add(this.wm, ...box(w.rp, o, n, 2), [o, n]); o += n; }
  }
  // parkoviště, vjezdy a cestičky v zahradách: tráva na nich neroste
  lots(l) { this.hd = new Map(); for (const q of l) { const p = [], a = q[1]; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) p.push(x += a[i] / 10, y += a[i + 1] / 10); const k = Math.floor(p[0] / 100) * 4096 + Math.floor(p[1] / 100); (this.hd.get(k) || this.hd.set(k, []).get(k)).push(p); } this.x = 1e9; }
  // další krok překreslování, jeden na snímek
  more() { if (this.job?.next().done) this.job = null; }
  // překreslí výřez: snímek a přes něj černě vše, kde tráva neroste; do konce platí výřez předchozí
  *draw(x, y) {
    const g = this.g, k = S / W, x0 = x - W / 2, y0 = y - W / 2, X = v => (v - x0) * k, Y = v => (v - y0) * k, seen = new Set(), b = this.b.b, B = this.b, [bx, bX, by, bY] = this.bounds;
    g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.imageSmoothingQuality = 'medium';
    for (const t of this.tiles) {
      if (t.x1 < x0 || t.x0 > x0 + W || t.y1 < y0 || t.y0 > y0 + W) continue;
      const f = this.TX.get(t.f)?.im, c = this.TX.get(t.c)?.im, im = f || c || this.base, n = f ? 1 : c ? 2 : 16, i = f ? 0 : c ? t.i & 1 : t.i, j = f ? 0 : c ? t.j & 1 : t.j, w = im.width / n, h = im.height / n;
      g.drawImage(im, i * w, j * h, w, h, X(t.x0), Y(t.y0), (t.x1 - t.x0) * k + .5, (t.y1 - t.y0) * k + .5);
    }
    yield; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#000';
    const ring = (p, o, n, cx, cy) => { for (let i = 0; i < n; i++) g[i ? 'lineTo' : 'moveTo'](X(cx + p[(o + i) * 2] / 100), Y(cy + p[(o + i) * 2 + 1] / 100)); g.closePath(); };
    for (let i = Math.floor(x0 / 100); i <= Math.floor((x0 + W) / 100); i++) for (let j = Math.floor(y0 / 100); j <= Math.floor((y0 + W) / 100); j++) {
      for (const q of this.rm.get(i * 4096 + j) || []) { if (seen.has(q)) continue; seen.add(q); const [o, n, c] = q, p = this.roads.p; g.lineWidth = (RW[c] + (c < 8 ? 4.6 : c == 9 && Math.hypot(p[o * 2], p[o * 2 + 1]) < 2e4 ? 6 : .5)) * k; g.beginPath(); for (let a = 0; a < n; a++) g[a ? 'lineTo' : 'moveTo'](X(p[(o + a) * 2] / 100), Y(p[(o + a) * 2 + 1] / 100)); g.stroke(); }
      for (const q of this.wm.get(i * 4096 + j) || []) { if (seen.has(q)) continue; seen.add(q); g.beginPath(); ring(this.water.rp, q[0], q[1], 0, 0); g.fill('evenodd'); }
    }
    yield; g.lineWidth = .8 * k;
    for (let i = -2; i < 3; i++) { if (i == 0) yield; g.beginPath(); for (let j = -2; j < 3; j++) for (const q of B.near.get(B.key(x + i * 100, y + j * 100)) || []) { let o = B.RP[q]; ring(b.rp, o, b.rl[B.RI[q]], b.c[q * 2] / 100, b.c[q * 2 + 1] / 100); B.gar.apron(q)?.forEach((p, k) => g[k ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); }
    g.fill('nonzero'); g.stroke(); }
    yield;
    if (this.hd) { g.beginPath(); for (let i = Math.floor(x0 / 100) - 1; i <= Math.floor((x0 + W) / 100) + 1; i++) for (let j = Math.floor(y0 / 100) - 1; j <= Math.floor((y0 + W) / 100) + 1; j++) for (const p of this.hd.get(i * 4096 + j) || []) { for (let a = 0; a < p.length; a += 2) g[a ? 'lineTo' : 'moveTo'](X(p[a]), Y(p[a + 1])); g.closePath(); } g.fill('nonzero'); }
    g.lineWidth = .75 * k; g.beginPath(); for (const p of WORN) { if (Math.abs(p[0] - x) > W / 2 + 40 || Math.abs(p[1] - y) > W / 2 + 40) continue; for (let a = 0; a < p.length; a += 2) g[a ? 'lineTo' : 'moveTo'](X(p[a]), Y(p[a + 1])); } g.stroke();   // vyšlapané cestičky
    yield; this.crowns(x0, y0); this.map.needsUpdate = true; this.u.gWin.value.set(x0, y0, W);
  }
  // jen čtverce v záběru
  cull(cam, g) { if (!this.group.visible) return; const {x, z} = cam.position; this.net.forEach((n, i) => { if (this.group.children[i].visible) n.cull(x, -z, g); }); }
  update(x, y, h, force, mo = 0) {
    // kolik listí leží: říjen přibývá, od prosince jen zbytky
    const S = (a, b) => { const t = Math.max(0, Math.min(1, (mo - a) / (b - a))); return t * t * (3 - 2 * t); }; this.fall.value = mo < 4.5 ? .26 * (1 - S(2.5, 4.3)) : S(9.2, 10.5) * 1.15 * (1 - .77 * S(10.8, 11.5)); this.leaves.visible = this.fall.value > .01; this.bloom.visible = mo > 2.5 && mo < 10.2;
    
    const on = h < 42; this.group.visible = on; this.group.children[1].visible = !this.low; if (!on) return;
    let k = ''; for (const t of this.tiles) if (t.x1 > x - W / 2 && t.x0 < x + W / 2 && t.y1 > y - W / 2 && t.y0 < y + W / 2) k += (this.TX.get(t.f)?.t ? 2 : this.TX.get(t.c)?.t ? 1 : 0);
    if (force || k != this.key || Math.hypot(x - (this.x ?? 1e9), y - (this.y ?? 1e9)) > (this.film ? 22 : 34)) { const far = !(Math.hypot(x - (this.x ?? 1e9), y - (this.y ?? 1e9)) < 90); this.key = k; this.x = x; this.y = y; this.job = this.draw(x, y); if (force || far) { whole(this.job); this.job = null; } }
  }
}
