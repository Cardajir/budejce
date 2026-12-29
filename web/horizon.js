// Krajina za městem: skutečné kopce až po Kleť, Šumavu a Novohradské hory. Síť navazuje na okraj města
// a směrem ven řídne; výšky a barvy připravuje tools/build_horizon.py, domy, silnice, stromy a druh plochy
// tools/build_around.py (ZABAGED, dál ESA WorldCover). Načítá se až po spuštění modelu.
import * as T from 'three';
import {tiles} from './lean.js';
import {FIELD, FU} from './fields.js';
const NA = 448, NR = 80, SM = 9, FAR = 45500, NEAR = 14200, SPLIT = 38;   // NA, NR a SM musí souhlasit s build_horizon.py, NEAR a FAR i s build_around.py

// Kde je les, pole, voda a obec, říká mapa (kMap: 0 obec, .33 pole, .67 les, 1 voda), barvu dává letecký snímek.
// Zrno korun a drobné skvrny jsou odhad; podle velikosti pixelu se rozplynou ve svůj průměr, aby v dálce neblikaly.
const LAND = `uniform sampler2D kMap,sMap;float gP=0.;
float fh(vec2 i){uvec2 u=uvec2(ivec2(i)+32768);uint n=(u.x*1597334673u)^(u.y*3812015801u);n*=2654435769u;return float(n>>8u)/16777216.;}
float fz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}
// zrno se středem v nule: pohled z boku protáhne pixel, každá velikost vzoru zmizí dřív, než by blikala
float gz(vec2 p,float s,float px){return (fz(p/s)-.5)*smoothstep(s*.8,s*.25,px);}`;

// Pruh ostřejšího snímku těsně za hranicí (948 m ven, 48 m dovnitř), čtyři strany pod sebou jako v build_horizon.py;
// barvy stejným vzorcem jako orto() v main.js.
const STRIP = `{vec2 q=vec2(p.x,-p.y),e=max(bnd.xz-q,q-bnd.yw);float o=max(e.x,e.y);if(o<930.){
  float L=bnd.y-bnd.x+1896.;bool ns_=e.y>e.x;vec2 u=ns_?vec2(q.x-bnd.x+948.,(q.y>0.?q.y-bnd.w+48.:q.y-bnd.z+948.)):vec2(q.y-bnd.z+948.,(q.x>0.?bnd.y+948.-q.x:bnd.x+48.-q.x));
  vec2 S=vec2(1./L,.25/996.),X=(ns_?dx:dx.yx)*S,Y=(ns_?dy:dy.yx)*S;float row=ns_?(q.y>0.?0.:1.):(q.x>0.?2.:3.);u=u*S;u.y=clamp(u.y,.004,.246)+row*.25;
  vec3 t=pow(textureGrad(sMap,u,X,Y).rgb,vec3(1.12))*1.42;float l=dot(t,vec3(.3,.55,.15)),g=smoothstep(.0,.035,t.g-max(t.r*1.02,t.b*1.05));t*=mix(vec3(1.),vec3(1.12,1.02,.72),g*leaf);t=mix(t,mix(vec3(l)*vec3(1.32,1.1,.74),t,.3),g*(1.-leaf)*.8);
  c=mix(c,t,smoothstep(930.,780.,o));}}`;

export async function horizon({load, bounds: [X0, X1, Y0, Y1], patch, std, tex, dir, world, first, cells = [], mobile}) {
  const get = (u, f) => fetch(u).then(r => { if (!r.ok) throw Error('obzor ' + r.status); return r[f](); });
  const pic = n => get(`${dir}obzor_${n}.webp`, 'blob').then(b => createImageBitmap(b, {imageOrientation: 'flipY'}));
  const [h16, a, b, ka, kb, strip, around] = await Promise.all([load('data/horizon.bin'), pic('a'), pic('b'), pic('ka'), pic('kb'), pic('s').catch(() => null), load('data/okoli.bin').catch(() => null)]), H = new Int16Array(h16);
  const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2, hx = (X1 - X0) / 2, hy = (Y1 - Y0) / 2, P = new Float32Array(NA * NR * 3);
  for (let r = 0; r < NR; r++) for (let i = 0; i < NA; i++) {
    const t = i / NA * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), k = SM ** (r / (NR - 1)) / Math.max(Math.abs(c) / hx, Math.abs(s) / hy), o = (r * NA + i) * 3;
    P[o] = cx + c * k; P[o + 1] = H[r * NA + i] / 10; P[o + 2] = -(cy + s * k);
  }
  const all = new T.BufferGeometry(), pos = new T.BufferAttribute(P, 3), ring = (r0, r1) => { const ix = []; for (let r = r0; r < r1; r++) for (let i = 0; i < NA; i++) { const j = (i + 1) % NA, p = r * NA + i, q = r * NA + j; ix.push(p, p + NA, q, q, p + NA, q + NA); } return ix; };
  all.setAttribute('position', pos); all.setIndex(ring(0, NR - 1)); all.computeVertexNormals();
  const one = new T.DataTexture(new Uint8Array([0, 255, 0, 255]), 1, 1); one.needsUpdate = true;
  const kind = im => { const t = tex(im, false, false); t.format = T.RedFormat; t.anisotropy = 4; return t; };
  [[a, NEAR, 0, SPLIT, ka], [b, FAR, SPLIT, NR - 1, kb]].forEach(([im, R, r0, r1, k], n) => {
    const g = new T.BufferGeometry(); g.setAttribute('position', pos); g.setAttribute('normal', all.attributes.normal); g.setIndex(ring(r0, r1));
    // stejný vzorec barev i povrch zblízka jako ve městě, jen jiný výřez snímku
    const u = {oMap: {value: tex(im, true, false)}, kMap: {value: kind(k)}, sMap: {value: n || !strip ? one : tex(strip, true, false)}, waterMap: {value: one}, oUV: {value: new T.Vector4((X1 - X0) / (2 * R), (Y1 - Y0) / (2 * R), (X0 + R) / (2 * R), (Y0 + R) / (2 * R))}, ...FU};
    const m = new T.Mesh(g, patch(std({}), {k: 'obzor' + n + !strip, u, a: 'gP>.5?3.:1.', fd: LAND + FIELD, c: `vec2 p=vW.xz,dx=dFdx(p),dy=dFdy(p),kq=(vec2(p.x,-p.y)-bnd.xz)/(bnd.yw-bnd.xz)*oUV.xy+oUV.zw;
      float px=max(length(dx),length(dy))+.01,d=length(vW-cameraPosition),bl=1.,near=1.-smoothstep(110.,480.,d);vec3 c=orto(vW);${n || !strip ? '' : STRIP}
      // okraj lesa roztřepený po korunách
      vec2 j=vec2(gz(p,17.,px)+gz(p,6.,px)*.6,gz(p+77.,17.,px)+gz(p+31.,6.,px)*.6)*18.;
      float k=texture2D(kMap,kq).r,kj=texture2D(kMap,kq+vec2(j.x,-j.y)/${(2 * R).toFixed(1)}).r,wa=smoothstep(.8,.87,k),w=smoothstep(.45,.57,kj)*(1.-wa),vil=1.-smoothstep(.08,.26,k);
      c*=1.+.22*gz(p,130.,px)+.16*gz(p,37.,px)+.12*gz(p,9.,px);xR=.95;
      if(near>0.&&w<1.){float g2,gh;vec3 s=gnd(vW,d,g2,gh);c=mix(c,s,near*(1.-w));
       // pole za hranicí města: dílce, meze mezi nimi a řádky jsou odhad, hnědou oranici a zelený porost rozliší snímek uprostřed dílce
       vec2 P=vec2(p.x,-p.y),I=vec2(290.,410.),i=floor(P/I),e=(.5-abs(fract(P/I)-.5))*I,o=max(bnd.xz-P,P-bnd.yw);vec3 q=textureLod(oMap,kq+((i+.5)*I-P)/(2.*${R.toFixed(1)}),2.).rgb;float r=fh(i),fe=min(min(e.x,e.y),max(o.x,o.y)),h;bool br=q.r>q.g*.99;
       if(br||r<.6){vec4 f=field(p,vec2(smoothstep(1.,7.,fe),1.+floor(fh(i+9.)*4.)*8.+floor(r*3.)+(br&&r<.7?64.:r<.15?32.:0.)),c,d,dot(orto(vW),vec3(.3,.55,.15)),h);c=mix(c,f.rgb,f.a*near*(1.-w)*(1.-vil)*(1.-smoothstep(.36,.42,k)));}}
      if(w>0.){vec2 pg=mat2(.8,.6,-.6,.8)*p;float gr=gz(pg,8.,px)*1.1+gz(pg.yx,21.,px)*.6+gz(pg,60.,px)*.4+gz(p,170.,px)*.35;
       // jehličnany a listnáče stejných barev jako stromy ve městě, jas podle snímku
       float dec=smoothstep(.42,.75,fz(p/260.+5.)+gz(pg,12.,px)*.7),l=dot(c,vec3(.3,.55,.15));
       vec3 fc=mix(vec3(.031,.055,.029),mix(vec3(.078,.069,.060),leafCol*.52,leaf),dec*.75)*(1.+gr)*mix(1.,clamp(l/.075,.6,1.6),.45);
       c=mix(c,fc*mix(1.,.6,near),w);}
      if(wa>0.){c=mix(c,vec3(.02,.034,.034),wa);xR=mix(xR,mix(.09,.2,smoothstep(60.,900.,d)),wa);if(wa>.5)gP=1.;}
      // sníh: pole bílá, koruny jen poprášené, v obci a na vodě méně
      float s=snow*smoothstep(0.,.25,snow*1.3-(.5+gz(p,9.,px))*.35)*mix(.94+.12*gz(p,40.,px),.2+.25*gz(p,14.,px),w)*(1.-.22*vil)*(1.-.8*wa);
      diffuseColor.rgb=mix(c*mix(1.,.72,wet*(1.-wa)),vec3(.86,.89,.93),clamp(s,0.,1.));
      // rozsvícené obce v dálce (odhad)
      if(night>0.&&vil>0.){float lc=step(.93,fh(floor(p/22.)))*(1.-smoothstep(.16,.3,length(fract(p/22.)-.5)));xE=vec3(1.,.66,.34)*night*vil*mix(.05,lc*1.4,smoothstep(30.,9.,px))*smoothstep(500.,1500.,d)*(hour>5.&&hour<23.?1.:.45);}`}));
    m.matrixAutoUpdate = false; world.add(m);
  });
  first?.removeFromParent();

  // výška sítě v libovolném místě za městem, stejné trojúhelníky, jaké se kreslí
  const V = (r, i) => (r * NA + (i + NA) % NA) * 3, hAt = (x, y) => {
    const dx = x - cx, dy = y - cy, t = Math.atan2(dy, dx) / 2 / Math.PI * NA, r = Math.max(0, Math.min(NR - 1.001, Math.log(Math.max(1, Math.max(Math.abs(dx) / hx, Math.abs(dy) / hy))) / Math.log(SM) * (NR - 1))), i = Math.floor(t), R = Math.floor(r);
    const tri = (a, b, c) => { const ax = P[a], az = P[a + 2], ux = P[b] - ax, uz = P[b + 2] - az, vx = P[c] - ax, vz = P[c + 2] - az, D = ux * vz - uz * vx, qx = x - ax, qz = -y - az, u = (qx * vz - qz * vx) / D, v = (ux * qz - uz * qx) / D; return [u, v, P[a + 1] + (P[b + 1] - P[a + 1]) * u + (P[c + 1] - P[a + 1]) * v]; };
    const q = tri(V(R, i), V(R + 1, i), V(R, i + 1)); return q[0] + q[1] <= 1.001 ? q[2] : tri(V(R, i + 1), V(R + 1, i), V(R + 1, i + 1))[2];
  };
  const pause = () => new Promise(r => setTimeout(r));
  far(); if (!around) return;
  // ---------- okoli.bin
  const [nb, nt, nl, np] = new Uint32Array(around, 0, 4); let o = 16; const take = (A, n) => { const v = new A(around, o, n); o += v.byteLength; return v; };
  const bp = take(Int16Array, nb * 2), bq = take(Uint8Array, nb * 4), tp = take(Int16Array, nt * 2), rp = take(Int16Array, np * 2), rl = take(Uint16Array, nl), rk = take(Uint8Array, nl), th = take(Uint8Array, nt);
  await pause(); roads(); await pause(); houses(); await pause(); trees();

  // instance po čtvercích: 12 nebo 8 bajtů na kus, čím dál od kamery, tím méně kusů (pořadí v souboru je náhodné)
  function squares(n, at, TS, geo, mat, fill, count, top) {
    const m = new Map(); for (let i = 0; i < n; i++) { const [x, y, s] = at(i), k = s ? -1 : Math.floor(x / TS) * 1000 + Math.floor(y / TS); (m.get(k) || m.set(k, []).get(k)).push(i); }
    for (const [k, l] of m) {
      const g = new T.InstancedBufferGeometry(); for (const q in geo.attributes) g.setAttribute(q, geo.attributes[q]); if (geo.index) g.setIndex(geo.index); g.instanceCount = l.length;
      const box = new T.Box3(), v = new T.Vector3(), A = new Int16Array(l.length * 4), B = fill.b && new Uint8Array(l.length * 4);
      l.forEach((i, j) => { const [x, y] = at(i), h = hAt(x, y); A[j * 4] = x * 2; A[j * 4 + 1] = h * 10; A[j * 4 + 2] = -y * 2; A[j * 4 + 3] = fill.a(i); if (B) B.set(fill.b(i), j * 4); box.expandByPoint(v.set(x, h, -y)); });
      box.expandByScalar(top); g.boundingSphere = box.getBoundingSphere(new T.Sphere()); g.setAttribute('ip', new T.InstancedBufferAttribute(A, 4)); if (B) g.setAttribute('iq', new T.InstancedBufferAttribute(B, 4));
      const e = new T.Mesh(g, mat), c = g.boundingSphere; e.matrixAutoUpdate = false; world.add(e);
      e.onBeforeRender = (r, s, cam) => { g.instanceCount = Math.ceil(l.length * count(Math.max(0, cam.position.distanceTo(c.center) - c.radius), k < 0)); };
    }
  }
  // domy: půdorys a poloha z mapy (nejmenší obdélník), výška, střecha a barvy odhad
  function houses() {
    // roh domu: x délka, y 0 pata, 1 okap, 2 hřeben, z hloubka; čtvrtý údaj 1 = střecha
    const p = [], n = [], q = (N, ...c) => { for (const i of c.length > 3 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) { p.push(...c[i]); n.push(...N); } };
    for (const s of [-1, 1]) {
      const f = s > 0 ? c => c : c => c.reverse();
      q([0, 0, s], ...f([[-.5, 0, .5 * s], [.5, 0, .5 * s], [.5, 1, .5 * s], [-.5, 1, .5 * s]])); q([-s, 0, 0], ...f([[-.5 * s, 0, -.5], [-.5 * s, 0, .5], [-.5 * s, 1, .5], [-.5 * s, 1, -.5]]));
      q([-s, 0, 0], ...f([[-.5 * s, 1, -.5], [-.5 * s, 1, .5], [-.5 * s, 2, 0]])); q([0, 2, s], ...f([[-.5, 1, .5 * s], [.5, 1, .5 * s], [.5, 2, 0], [-.5, 2, 0]]));
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    const mat = patch(std({side: T.DoubleSide}), {k: 'odum',
      vd: 'attribute vec4 ip,iq;flat varying vec4 vI;varying vec3 vB;',
      v: `float kd=floor(iq.w/64.),h=mod(iq.w,64.)*.5,l=iq.x*.5,w=iq.y*.5,ri=kd<.5?w*.42:kd<1.5?.25:h*.75,an=iq.z*.0122718,cs=cos(an),sn=sin(an);vec3 b=vec3(ip.xyz)*vec3(.5,.1,.5),q=position;
       float ev=min(q.y,1.),rg=max(0.,q.y-1.),fd=kd>1.5?1.:1.-smoothstep(${mobile ? '1900.,2600.' : '3600.,4800.'},distance(b,cameraPosition));
       vec3 z=vec3(q.x*l*(kd>1.5?1.-rg:1.),(ev*h+rg*ri)*fd-1.2*(1.-ev)*step(q.y,.5)-(1.-fd)*2.,q.z*w);
       vB=vec3(position.x*l+position.z*w,ev*h,abs(normal.y));vI=vec4(fract(ip.w*.137),fract(ip.w*.0713),kd,h);
       vec3 nn=normal.y>.5?normalize(vec3(0.,1.,kd<.5||kd>1.5?normal.z*.84:.02)):normal;nn=vec3(nn.x*cs+nn.z*sn,nn.y,nn.z*cs-nn.x*sn);
       transformed=b+vec3(z.x*cs+z.z*sn,z.y,z.z*cs-z.x*sn);vNormal=normalize(normalMatrix*nn);`,
      fd: 'flat varying vec4 vI;varying vec3 vB;',
      c: `vec3 c;if(vB.z>.5){float t=vI.x;c=vI.z>1.5?vec3(.10,.085,.08):vI.z>.5?mix(vec3(.17),vec3(.33,.32,.31),t):t<.62?mix(vec3(.21,.075,.045),vec3(.31,.125,.075),vI.y):t<.82?vec3(.12,.085,.07):vec3(.125,.125,.13);c=mix(c,vec3(.84,.87,.91),snow*.9);}
       else{c=vI.z>.5&&vI.z<1.5?mix(vec3(.42,.43,.43),vec3(.55,.52,.46),vI.y):mix(vec3(.6,.57,.5),vI.y<.3?vec3(.58,.49,.33):vI.y<.45?vec3(.42,.31,.24):vec3(.64,.62,.58),.8);
        // okna po 2,6 m, v dálce jen jejich průměr
        vec2 q=vec2(vB.x/2.6,vB.y/2.8),f=abs(fract(q)-.5),fw=fwidth(q)+.001;float o=(1.-smoothstep(.17,.17+fw.x,f.x))*(1.-smoothstep(.2,.2+fw.y,f.y))*step(.35,vB.y)*step(.25,h1(floor(q)+vI.yx*57.))*step(vB.y,vI.w-.4);o=mix(o,.1,smoothstep(.3,.8,max(fw.x,fw.y)));if(vI.z>.5)o*=.3;
        c=mix(c,vec3(.10,.11,.12),o);float on=mix(step(.72,h1(floor(q)+vI.xy*91.)),.28,smoothstep(.3,.8,max(fw.x,fw.y)));xE=vec3(1.,.62,.3)*night*o*on*mix(.9,3.5,smoothstep(300.,1500.,distance(vW,cameraPosition)))*(hour>5.&&hour<23.?1.:.08);}
       diffuseColor.rgb=c*mix(.78,1.,step(.5,vB.z));`});
    const lim = mobile ? 2700 : 5000;
    squares(nb, i => [bp[i * 2] / 2, bp[i * 2 + 1] / 2, bq[i * 4 + 3] > 127], mobile ? 2600 : 2200, g, mat, {a: i => i * 7919 % 32003, b: i => bq.subarray(i * 4, i * 4 + 4)}, (d, tower) => tower || d < lim ? 1 : 0, 25);
  }
  // stromy těsně za hranicí: tentýž zjednodušený strom jako ve městě, jen v úsporném zápisu
  function trees() {
    const TS = mobile ? 2200 : 1600;
    for (const con of [0, 1]) {
      const c = cells.find(c => c.lo && !!c.con == !!con); if (!c) continue;
      const src = c.lo.material, mat = src.clone(); mat.customProgramCacheKey = () => 'otr';
      mat.onBeforeCompile = (s, r) => { src.onBeforeCompile(s, r); s.uniforms.lampMap = {value: one}; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 ip;mat4 instanceMatrix;')
        .replace('#include <uv_vertex>', `{float h=floor(ip.w/64.)*.25,r=mod(ip.w,64.),w=min(h,6.+h*.55)*(.85+mod(r,16.)/36.),a=r*2.7;instanceMatrix=mat4(vec4(cos(a)*w,0.,-sin(a)*w,0.),vec4(0.,h,0.,0.),vec4(sin(a)*w,0.,cos(a)*w,0.),vec4(ip.xyz*vec3(.5,.1,.5)-vec3(0.,.3,0.),1.));}\n#include <uv_vertex>`)
        .replace('#include <project_vertex>', 'transformed=(instanceMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>'); };
      const ids = []; for (let i = 0; i < nt; i++) if ((th[i] >> 7) == con && (!mobile || i % 5 < 2)) ids.push(i);
      squares(ids.length, i => [tp[ids[i] * 2] / 2, tp[ids[i] * 2 + 1] / 2], TS, c.lo.geometry, mat, {a: i => (th[ids[i]] & 127) * 64 + ids[i] * 13 % 64}, d => Math.max(.3, Math.min(1, 1.5 - d / 3000)), 25);
    }
  }
  // silnice, cesty a železnice: pás na síti terénu, v dálce nejméně pixel široký a o to průhlednější, proto neblikají
  function roads() {
    const n = [], q = [], I = [], hw = [5.6, 3.2, 2.6, 1.7, 1.3, 2.3]; let s = 0;
    for (let l = 0; l < nl; s += rl[l++]) {
      const k = rk[l], pt = []; if (mobile && (k == 4 || k == 2 && Math.hypot(rp[s * 2], rp[s * 2 + 1]) > 19000)) continue;
      for (let i = 0; i < rl[l]; i++) { const x = rp[(s + i) * 2] / 2, y = rp[(s + i) * 2 + 1] / 2; if (i) { const [u, v] = pt.at(-1), L = Math.hypot(x - u, y - v), m = Math.ceil(L / ((mobile ? 36 : 22) + .012 * Math.hypot(x, y))); for (let j = 1; j < m; j++) pt.push([u + (x - u) * j / m, v + (y - v) * j / m]); } pt.push([x, y]); }
      const o = n.length / 4; pt.forEach(([x, y], i) => { const a = pt[Math.max(0, i - 1)], b = pt[Math.min(pt.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
        for (const e of [-1, 1]) { const X = x + nx * hw[k] * e, Y = y + ny * hw[k] * e; n.push(x * 2, Math.max(hAt(x, y), hAt(X, Y)) * 10, -y * 2, 0); q.push(nx * e * 127, -ny * e * 127, k, e); }
        if (i) { const v = o + i * 2; I.push(v - 2, v - 1, v, v - 1, v + 1, v); } });
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Int16Array(n), 4)); g.setAttribute('rd', new T.BufferAttribute(new Int8Array(q), 4)); g.setIndex(I);
    const keep = {blending: T.CustomBlending, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor};   // alfa nese značku pro odrazy
    const cm = patch(std({...keep, transparent: true, depthWrite: false, forceSinglePass: true, side: T.DoubleSide}), {k: 'ocesta', vd: 'attribute vec4 rd;varying vec2 vR;flat varying float vK;',
      v: `vec3 b=position*vec3(.5,.1,.5);float k=rd.z,d=distance(b,cameraPosition),w=k<.5?5.6:k<1.5?3.2:k<2.5?2.6:k<3.5?1.7:k<4.5?1.3:2.3,W=max(w,d*.00075),f=k<.5?15000.:k<1.5||k>4.5?11000.:k<2.5?5000.:3200.;
       vK=k;vR=vec2(rd.w*W/w,w/W*(1.-smoothstep(f*.6,f,d)));b.xz+=rd.xy/127.*W;b.y+=.25;b+=(cameraPosition-b)*min(.004,3./(d+1.));transformed=b;`, n: 'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);',
      fd: 'varying vec2 vR;flat varying float vK;', c: `float x=abs(vR.x);vec3 c=vK<3.5?vec3(.175,.172,.168)*(.9+.2*ns(vW.xz*.11)):vK<4.5?vec3(.25,.215,.155)*(.85+.3*ns(vW.xz*.3)):vec3(.165,.145,.125);
       if(vK>3.5&&vK<4.5)c=mix(c,vec3(.10,.115,.05),(1.-smoothstep(.1,.35,x))*.6);   // tráva mezi kolejemi
       // v dálce slábnou, na hřebenech by jinak byly černé čáry
       xR=mix(.9,.4,wet*step(vK,3.5));diffuseColor.rgb=mix(c*mix(1.,.72,wet),vec3(.84,.87,.91),snow*(vK<1.5?.3:vK<3.5?.6:.8));diffuseColor.a=vR.y*(vK<3.5?.92:.8)*(1.-smoothstep(.8,1.,x)*.7)*mix(1.,.35,smoothstep(900.,4500.,distance(vW,cameraPosition)));`});
    for (const m of tiles(g, cm, n, 4, [.5, .1, .5], 6000, 20)) { m.matrixAutoUpdate = false; m.renderOrder = -1; world.add(m); }
  }
  // stavby na obzoru: vysílače na Kleti (176, 62 a 60 m) a chladicí věže Temelína (155 m), poloha a výška ze ZABAGED, tvar a barvy odhad.
  // Tenký stožár je vždy široký aspoň půl pixelu, jinak by v dálce mizel a blikal.
  function far() {
    const add = (x, y, h, pts, k) => { const m = new T.Mesh(new T.LatheGeometry(pts.map(([r, t]) => new T.Vector2(r, t * h)), 20), patch(std({side: T.DoubleSide}), {k: 'ovez' + k + h, vd: 'varying float vH;',
      v: `vH=position.y/${h.toFixed(1)};${k ? 'transformed.xz*=max(1.,distance(cameraPosition,modelMatrix[3].xyz)*.00042/2.6);' : ''}`, fd: 'varying float vH;',
      c: k ? `diffuseColor.rgb=vH>.62?mix(vec3(.4,.39,.38),vec3(.36,.05,.03),step(.5,fract(vH*8.))):vec3(.25,.26,.27);xE=vec3(1.,.05,.02)*night*(vH>.97?6.:0.);` : 'diffuseColor.rgb=vec3(.44,.435,.42)*(.92+.16*ns(vec2(atan(vW.x,vW.z)*400.,vH*3.)));'}));
      m.position.set(x, hAt(x, y) - 4, -y); m.updateMatrix(); m.matrixAutoUpdate = false; world.add(m); };
    for (const [x, y, h] of [[-14087.7, -11953.3, 176], [-13972.2, -12165.1, 62], [-14036.7, -11973.5, 60]]) add(x, y, h, [[3.4, 0], [2.8, .3], [2.4, .62], [1.5, .8], [.6, 1], [0, 1]], 1);
    for (const [x, y] of [[-6859.7, 22510.5], [-6752.9, 22383.2], [-6950.5, 22414.1], [-6678.5, 22435.8]]) add(x, y, 155, [[65, 0], [55, .2], [46, .45], [41, .7], [41, .85], [43, 1]], 0);
  }
}
