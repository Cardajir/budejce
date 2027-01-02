// Mosty a lávky. Obrys, druh a stáří je z OSM, výška mostovky a břehů z laserového měření ČÚZK (tools/build_bridges.py).
// Pilíře, nosníky a zábradlí jsou odhad podle délky a druhu mostu, u známých mostů podle fotografií (SPECIAL).
import {pause} from './pace.js';
import * as T from 'three';
import {freeGeo, nor4, welded} from './mem.js';
import {nearRails} from './rails.js';
import {vysky} from './lavka71.js';
import {lavka, cage, ramp} from './lavka.js';
import {streetHalf} from './lanes.js';
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// druhy povrchu ve shaderu
const CON = 0, ASP = 1, PAV = 2, SET = 3, MET = 4, WOO = 5, BAL = 6, STO = 7, RUST = 8;
// beton: PIER pilíř a opěra (výška hranolu, výška země nad patou), SOF spodek mostu, SLP dlážděný svah pod mostem
const PIER = (h, g) => [1, clamp(g * 10, 0, 255), clamp(h * 10, 0, 255)], SOF = [2, 0, 0], SLP = [3, 0, 0];
const GREY = [150, 154, 155], DARK = [44, 50, 52], GREEN = [58, 78, 66], BLUE = [38, 92, 158];
// výjimky: up = oblouky nad mostovkou [vzepětí, počet závěsů, ztužidla nahoře, barva], rail = barva zábradlí, wall = kamenné opěry
const SPECIAL = {
  'Zlatý most': {up: [5.4, 13, 0, [118, 126, 126]], rail: [70, 76, 76], stone: 1, girder: [96, 104, 104]}, 'Železný most': {up: [5.4, 13, 0, [108, 118, 120]], rail: [66, 72, 74], stone: 1, girder: [88, 96, 98]},
  'Modrý most': {up: [6.2, 9, 5, BLUE], rail: BLUE, girder: BLUE}, 'Dlouhý most': {sail: 1, rail: GREY, girder: GREY}, 'Krumlovský most': {under: 1, stone: 1}, 'Litvínovický most': {stone: 1}
};
// lávka u Plzeňské ulice: betonový stožár na říčním pilíři a dvě žluté vzpěry (v mapě nemá jméno, pozná se podle začátku osy); mast = staničení, příčná poloha, výška, rozpětí, pobřežní pilíř
const MAST = {mast: [49.5, 1.9, 9.2, 20, 25], rail: [92, 44, 54], girder: [150, 160, 168]};

export class Decks {
  constructor(J, fine, level, {X0, Y0, CELL, NX, NY, ground}) {
    Object.assign(this, {X0, Y0, CELL, NX, NY, M: J.m, level}); this.fi = new Int16Array(NX * NY).fill(-1); const m = (J.m + 1) ** 2, c = new Int16Array(fine, 0, J.nf * 2); this.fz = new Int16Array(fine, J.nf * 4); this.fine = Array.from({length: J.nf}, (_, k) => this.fz.subarray(k * m, k * m + m));
    for (let k = 0; k < J.nf; k++) this.fi[c[k * 2 + 1] * NX + c[k * 2]] = k; this.grid = new Map(); this.ground = ground;
    this.D = vysky(lavka(J.decks), (x, y) => this.land(x, y)).map((d, id) => this.deck(d, id));
  }
  deck(d, id) {
    const p = d.p, n = p.length / 2, s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]));
    // rampa do patra pavilonu na náměstí Vltava: staví ji lm/q210.js, tady je jen stoupání pro chodce (stejné číslo v obou souborech)
    const ramp = Math.hypot(p[0] + 1410.4, p[1] - 1687.9) < 1, z0 = ramp && Math.min(...[2, 10, 20].map(u => this.land(-1404.4 - u, 1693))) + .15;
    const L = s[n - 1], h = d.h.map((v, i) => ramp ? z0 + 3.39 * Math.min(1, s[i] / 43) : v / 100), a = []; for (let i = 0; i < n; i++) { const u = Math.max(0, i - 1), v = Math.min(n - 1, i + 1), l = Math.hypot(p[v * 2] - p[u * 2], p[v * 2 + 1] - p[u * 2 + 1]) || 1; a.push([(p[v * 2] - p[u * 2]) / l, (p[v * 2 + 1] - p[u * 2 + 1]) / l]); }
    const D = {...d, id, L, s, h, a, n, pier: d.s, sp: ramp ? {own: 1} : SPECIAL[d.n] || d.cage && {girder: [106, 118, 112]} || (Math.hypot(p[0] + 971.2, p[1] - 1656.4) < 9 ? MAST : Math.hypot(p[0] + 683.4, p[1] + 653.6) < 9 ? {rail: BLUE} : {}), box: [1e9, 1e9, -1e9, -1e9]};
    // terén, který by mostovkou prorazil, ji nadzvedne nejvýš o 80 cm
    for (let i = 0; i < n; i++) { let t = -1e9; for (const o of [d.o[0] + .3, 0, d.o[1] - .3]) t = Math.max(t, this.land(p[i * 2] - a[i][1] * o, p[i * 2 + 1] + a[i][0] * o)); h[i] = Math.max(h[i], Math.min(t - .02, h[i] + .8)); }
    for (let i = 0; i < n; i++) for (const o of d.o) { const x = p[i * 2] - a[i][1] * o, y = p[i * 2 + 1] + a[i][0] * o, m = i && i < n - 1 ? 1 : 26; D.box = [Math.min(D.box[0], x - m), Math.min(D.box[1], y - m), Math.max(D.box[2], x + m), Math.max(D.box[3], y + m)]; }
    for (let i = Math.floor(D.box[0] / 40); i <= D.box[2] / 40; i++) for (let j = Math.floor(D.box[1] / 40); j <= D.box[3] / 40; j++) { const k = i * 4096 + j; (this.grid.get(k) || this.grid.set(k, []).get(k)).push(D); }
    return D;
  }
  // terén: kolem mostů, na březích, náspech a svazích jemná síť 6 m, jinde hrubá 25 m
  land(x, y) {
    const fx = clamp((x - this.X0) / this.CELL, 0, this.NX - 1.001), fy = clamp((y - this.Y0) / this.CELL, 0, this.NY - 1.001), i = fx | 0, j = fy | 0, k = this.fi[j * this.NX + i]; if (k < 0) return this.ground(x, y);
    const M = this.M, F = this.fine[k], u = (fx - i) * M, v = (fy - j) * M, a = Math.min(M - 1, u | 0), b = Math.min(M - 1, v | 0), s = u - a, t = v - b, q = b * (M + 1) + a, A = F[q], B = F[q + 1], C = F[q + M + 1], D = F[q + M + 2]; return (s + t <= 1 ? A + (B - A) * s + (C - A) * t : D + (C - D) * (1 - s) + (B - D) * (1 - t)) / 100;
  }
  isFine(x, y) { return this.fi[(clamp((y - this.Y0) / this.CELL, 0, this.NY - 1) | 0) * this.NX + (clamp((x - this.X0) / this.CELL, 0, this.NX - 1) | 0)] >= 0; }
  // hladina vody, nebo null
  water(x, y) { const v = this.level[clamp(Math.round((y - this.Y0) / this.CELL), 0, this.NY - 1) * this.NX + clamp(Math.round((x - this.X0) / this.CELL), 0, this.NX - 1)]; return v ? v / 100 : null; }
  // poloha vůči ose mostu: [podél, napříč, směr x, směr y]
  loc(D, x, y) {
    const p = D.p; let m = 1e9, r = null; const e = D.n - 1;
    for (let i = 1; i <= e; i++) { const ax = p[i * 2 - 2], ay = p[i * 2 - 1], dx = p[i * 2] - ax, dy = p[i * 2 + 1] - ay, l = Math.hypot(dx, dy) || 1e-6; let t = ((x - ax) * dx + (y - ay) * dy) / l; if (i > 1) t = Math.max(0, t); if (i < e) t = Math.min(l, t); const px = x - ax - dx / l * t, py = y - ay - dy / l * t, q = px * px + py * py; if (q < m) { m = q; r = [D.s[i - 1] + t, (dx * py - dy * px) / l, dx / l, dy / l]; } }
    return r;
  }
  // výška mostovky na staničení s
  top(D, s) { const S = D.s, h = D.h, n = D.n; if (s <= 0) return h[0] + (h[1] - h[0]) / (S[1] - S[0] || 1) * Math.max(s, -20); if (s >= D.L) return h[n - 1] + (h[n - 1] - h[n - 2]) / (S[n - 1] - S[n - 2] || 1) * Math.min(s - D.L, 20); let i = 1; while (i < n - 1 && S[i] < s) i++; return lerp(h[i - 1], h[i], (s - S[i - 1]) / (S[i] - S[i - 1] || 1)); }
  // kde na příčné souřadnici o most začíná a končí (šikmé mosty)
  span(D, o) { const t = (o - D.o[0]) / (D.o[1] - D.o[0]); return [lerp(D.e[0], D.e[2], t), lerp(D.e[1], D.e[3], t)]; }
  // Výška mostovky pro toho, kdo jede směrem h; null mimo most. m: 0 silnice a chodci, 1 cesta, která na mostě neleží (jen nájezd), 2 koleje, 3 kdokoli
  at(x, y, h, m = 0, ap = 6) {
    const L = this.grid.get(Math.floor(x / 40) * 4096 + Math.floor(y / 40)); if (!L) return null; let best = null;
    for (const D of L) {
      if (m < 2 && D.k == 'rail' || m == 2 && D.k != 'rail' || x < D.box[0] || y < D.box[1] || x > D.box[2] || y > D.box[3]) continue;
      const q = this.loc(D, x, y); if (h != null && Math.abs(Math.cos(h) * q[2] + Math.sin(h) * q[3]) < (m == 2 ? .93 : .72)) continue; const sd = Math.max(D.o[0] - .4 - q[1], q[1] - D.o[1] - .4); if (sd > (m == 3 ? 2.4 : 0)) continue;   // vedle nájezdu chodec stoupá plynule, ne skokem
      const [a, b] = this.span(D, q[1]), out = Math.max(a - q[0], q[0] - b); if (out > ap || m == 1 && out < -7 || sd > 0 && out <= 0) continue; const z = this.top(D, clamp(q[0], a, b)); let v = z; if (out > 0) { const g = this.land(x, y); v = Math.max(g, lerp(z, g, out / ap)); if (sd > 0) v = lerp(v, g, sd / 2.4); } if (best == null || v > best) best = v;
    }
    return best;
  }
  // je tu mostovka? vrací most
  on(x, y, pad = 0) { for (const D of this.grid.get(Math.floor(x / 40) * 4096 + Math.floor(y / 40)) || []) { const q = this.loc(D, x, y); if (q[1] < D.o[0] - pad || q[1] > D.o[1] + pad) continue; const [a, b] = this.span(D, q[1]); if (q[0] > a - pad && q[0] < b + pad) return D; } return null; }

  // ---------- stavba
  async build({patch, std, world, cells, wet, mobile, roads = []}) {
    this.cross(roads); this.mob = mobile;
    this.group = new T.Group(); world.add(this.group); const Z = new Map(), NR = mobile ? 26 : 44; this.near = [];
    for (const D of this.D) { if (D.sp.own) continue; const m = D.p.length >> 2, k = Math.floor(D.p[m * 2] / 900) * 99 + Math.floor(D.p[m * 2 + 1] / 900); let K = Z.get(k); if (!K) Z.set(k, K = new Kit()); this.one(K, D, wet); await pause(); }
    const mat = patch(std({}), {k: 'br', b: 1, vd: 'attribute vec4 col;attribute vec2 guv;flat varying vec4 vC;varying vec2 vG;varying vec3 vN2;', v: 'vC=col;vG=guv;vN2=normal;', fd: 'flat varying vec4 vC;varying vec2 vG;varying vec3 vN2;', c: `float k=vC.w,d=distance(vW,cameraPosition),fw=max(fwidth(vG.x),fwidth(vG.y))+.0005,up=step(.7,vN2.y);vec3 c;xS=0.;float s=0.;
      vec2 wq=abs(vN2.y)>.7?vW.xz:abs(vN2.x)>abs(vN2.z)?vW.zy:vW.xy;
      if(k<.5){float R=vC.r,nr=1.-smoothstep(.01,.07,fw),wh=vW.y,al=vG.y;c=vec3(.315,.307,.285)*(.8+.32*ns(wq*.35))*(.9+.2*ns(wq*2.3))*mix(1.,clamp(dot(texture2D(tPla,wq*.45).rgb,vec3(.333))/.6,.6,1.25),.65*nr);xB=(ns(wq*9.)*.002+dot(texture2D(tPla,wq*.45).rgb,vec3(1.))*.0025)*nr;
        if(R<1.5||R>3.5&&R<4.5){vec2 q=vG/vec2(1.25,1.2),g=(.5-abs(fract(q)-.5))*1.22;float dn=vC.b*.1-vG.y,gr=vG.y-vC.g*.1,ln=smoothstep(.01+fw,.002,min(g.x,g.y))*smoothstep(.12,.02,fw)*step(R,1.5);c*=(.92+.16*h1(floor(q)+3.)*step(R,1.5))*(1.-.34*ln);xB-=.004*ln*nr;   // otisk bednění a zazátkované otvory
          vec2 th=abs(abs(fract(q)-.5)-.27)*1.22;c*=1.-.45*nr*step(R,1.5)*smoothstep(.024,.016,length(th));
          c*=1.-(1.-up)*(.24*smoothstep(.45,.9,ns(vec2(vG.x*2.6,wh*.16))*.7+ns(vec2(vG.x*.7,3.))*.3)*smoothstep(3.4,.1,dn)+.3*smoothstep(.75,.0,gr+.5*ns(wq*2.)-.2));c=mix(c,vec3(.1,.115,.06),(1.-up)*.45*smoothstep(.35,.0,gr-.25*ns(wq*5.)));}
        else if(R<2.5){float b=smoothstep(.02+fw,.004,abs(fract(vG.x/.6)-.5)*.6)*smoothstep(.12,.02,fw);c*=.74*(1.-.16*b)*(1.-.3*smoothstep(.55,.85,ns(vec2(vG.x*.9,al*.35))));}   // spodek: prkna bednění a zatekliny
        else if(R<3.5){vec2 q=vG/.5,g=abs(fract(q)-.5);float j2=smoothstep(.43,.49,max(g.x,g.y))*smoothstep(.2,.03,fw);c=mix(c*(.62+.3*h1(floor(q))),vec3(.075,.085,.04),.75*j2);c=mix(c,vec3(.09,.105,.05),.5*smoothstep(.5,.8,ns(wq*.9+4.)));xB-=.01*j2;}
        else{float j=smoothstep(.012+fw,.004,abs(fract(al/3.)-.5)*3.)*(1.-smoothstep(.02,.15,fw));c*=1.-.3*j;c*=1.-(1.-up)*(.24*smoothstep(.45,.9,ns(vec2(al*3.1,wh*.25))*.6+ns(vec2(al*.43,1.))*.4)+.12*smoothstep(.4,.8,ns(vec2(al*.6,wh*.3+3.))));}
        s=up;}
      else if(k<1.5){c=asf(vW.xz,.1).rgb;xB=dot(texture2D(tAsph,vW.xz*.16,1.5).rgb,vec3(1.))*.012*smoothstep(.08,.015,fw);s=.4;}
      else if(k<2.5){vec2 q=vG/.4,g=abs(fract(q)-.5);float j=smoothstep(.45,.49,max(g.x,g.y))*smoothstep(.14,.03,fw);c=vec3(.275,.267,.25)*mix(1.,clamp(dot(texture2D(tPla,vW.xz*.6).rgb,vec3(.333))/.6,.6,1.25),.6*smoothstep(.07,.01,fw))*(.85+.25*mix(.5,h1(floor(q)),smoothstep(.2,.04,fw)))*(1.-.4*j)*(.85+.3*ns(vW.xz*.6));s=.6;}
      else if(k<3.5){float hb,hr;c=sett(vG,fw,hb,hr);xB=hb;xR=hr;s=.45;}
      else if(k<4.5){c=pow(vC.rgb/255.,vec3(2.2))*(.8+.25*ns(wq*1.1));c=mix(c,vec3(.12,.05,.02),smoothstep(.72,.88,ns(wq*1.7+3.)*.5+ns(wq*9.)*.5)*.08);xR=.5;xS=.05;s=up*.8;}
      else if(k<5.5){float p=vG.y/.16,j=smoothstep(.42,.49,abs(fract(p)-.5))*smoothstep(.12,.02,fw);c=mix(vec3(.25,.185,.12),vec3(.33,.29,.24),h1(vec2(floor(p),2.)))*(.75+.4*ns(vec2(vG.x*1.5,vG.y*14.)))*(1.-.65*j);s=.7;}
      else if(k<6.5){c=vec3(.3,.27,.25)*(.55+.8*ns(vW.xz*6.));s=.5;xR=.95;}
      else if(k<7.5){// kvádrové zdivo v řadách, každý kámen trochu jiný
        vec2 w=abs(vN2.y)>.7?vW.xz:vec2(dot(vW.xz,normalize(vec2(vN2.z,-vN2.x)+1e-5)),vW.y);w+=(vec2(ns(w*3.),ns(w*3.+7.))-.5)*.014;float ro=floor(w.y/.36),bw=.55+.35*h1(vec2(ro,7.)),X=w.x/bw+h1(vec2(ro,2.));vec2 id=vec2(floor(X),ro),g=vec2(.5-abs(fract(X)-.5),.5-abs(fract(w.y/.36)-.5))*vec2(bw,.36);
        float ed=min(g.x,g.y),nr=1.-smoothstep(.03,.16,fw),j=smoothstep(.018+fw*.5,.006,ed)*nr,t=h1(id),gt=clamp(dot(texture2D(tPla,w*.7+t*3.).rgb,vec3(.333))/.6,.5,1.3);c=mix(vec3(.235,.224,.2),vec3(.205,.202,.193),step(.5,h1(id+5.)));c*=mix(.9,(.82+.32*t)*(1.-.45*j),nr)*mix(1.,gt,.7*nr)*(.82+.36*ns(w*.5));c*=1.-(1.-up)*.17*smoothstep(.55,.85,ns(vec2(w.x*1.9,w.y*.2)));c=mix(c,vec3(.1,.11,.065),.35*smoothstep(.62,.85,ns(w*.7+4.)));xB=(smoothstep(0.,.035,ed)*.022+gt*.008+t*.006)*nr;s=up;}
      else{c=mix(vec3(.135,.085,.06),vec3(.085,.058,.045),ns(wq*2.))*(.8+.3*ns(wq*13.));c*=1.-.4*smoothstep(.06+fw,.02,abs(fract(vG.y/1.5)-.5)*1.5)*(1.-up);xR=.85;s=up;}
      if(k<3.5&&k>.5||k>5.5&&k<6.5)c*=mix(1.,.7,wet);if(k<3.5&&k>.5)xR=mix(xR,.3,wet);diffuseColor.rgb=mix(c,vec3(.85,.88,.92),snow*s*(k>.5&&k<1.5?.2+.8*uSl:1.)*smoothstep(.2,.6,ns(vW.xz*.8)+.3));xE=diffuseColor.rgb*lampL(0.)*1.25;`});
    const rail = patch(std({side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor}), {k: 'brr', vd: 'attribute vec4 col;attribute vec2 guv;flat varying vec4 vC;varying vec2 vG;', v: 'vC=col;vG=guv;', fd: 'flat varying vec4 vC;varying vec2 vG;', c: `float h=vG.y,x=vG.x,w=fwidth(x),wh=fwidth(h),k=vC.w,a=max(smoothstep(.035+wh,.035,abs(h-1.06)),step(abs(fract(x/2.)-.5)*2.,.045+w*.5));
      if(k<.5)a=max(a,max(step(abs(h-.12),.02+wh*.5),step(abs(fract(x/.13)-.5),.09)*step(.1,h)));else if(k<1.5)a=max(a,max(step(abs(h-.4),.022+wh*.5),step(abs(h-.73),.022+wh*.5)));else{vec2 q=vec2(x+h,x-h)*14.,g=abs(fract(q)-.5);a=max(a,step(.38,max(g.x,g.y)));}
      float fade=smoothstep(.018,.06,w),cov=k<.5?.26:k<1.5?.12:.38;a=mix(a,max(smoothstep(.06+wh,.06,abs(h-1.05))*min(1.,.07/wh),cov*step(.08,h)),fade);if(k<1.5)a*=smoothstep(${NR-8}.,${NR}.,distance(vW,cameraPosition));if(a<.02)discard;diffuseColor=vec4(pow(vC.rgb/255.,vec3(2.2))*.9,a);xR=.5;xS=.04;xE=diffuseColor.rgb*lampL(1.)*1.2;`});
    for (const K of Z.values()) { await pause(); const g = K.geo(), m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; this.group.add(m); if (K.R.P.length) { const r = new T.Mesh(K.R.geo(), rail), c = r.geometry.boundingSphere.center; r.receiveShadow = true; r.renderOrder = 4; r.visible = false; this.group.add(r); cells.push({hi: r, x: c.x, z: c.z, d: (mobile ? 420 : 800) + r.geometry.boundingSphere.radius}); } this.tris = (this.tris || 0) + K.P.length / 9; }
    world.add(nearRails(this.near, {patch, std, cells, R: NR})); this.near = null;
  }
  one(K, D, wet) {
    const {o, c, k, sp, L, q} = D, W = o[1] - o[0], foot = k == 'foot', isRail = k == 'rail', big = q > 1.2;
    const at = (s, v) => { const S = D.s; let i = 1; while (i < D.n - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), p = D.p, a0 = D.a[i - 1], a1 = D.a[i], tt = clamp(t, 0, 1), dx = lerp(a0[0], a1[0], tt), dy = lerp(a0[1], a1[1], tt), l = Math.hypot(dx, dy) || 1; return [lerp(p[i * 2 - 2], p[i * 2], t) - dy / l * v, lerp(p[i * 2 - 1], p[i * 2 + 1], t) + dx / l * v]; };
    // bod mostu: u podél 0..1, v napříč, z nad mostovkou
    const P = (u, v, z) => { const [a, b] = this.span(D, v), s = lerp(a, b, u), [x, y] = at(s, v); return [x, this.top(D, s) + z, -y, s]; };
    const n = Math.max(1, Math.ceil(L / (Math.abs(D.h[0] - D.h[D.n >> 1]) > .3 || D.n > 4 ? 4 : 9))), arc = sp.up || D.id == 72 || D.t == 'arch' && foot && D.q > 2;
    const th = D.cage ? .4 : D.slim ? .9 : sp.sail ? 1.5 : sp.mast ? 1.15 : D.t.includes('suspension') || arc ? .45 : foot ? clamp(L / 32, .3, 1.) : isRail ? clamp(L / 16, .7, 2.2) : clamp(L / (D.pier.length + 1) / 19, .55, 1.6), t = Math.max(.25, big ? Math.min(th, q * .42) : .5);
    // povrch: chodníky výš než vozovka
    const kd = D.w == 'wood' ? WOO : D.w == 'sett' || D.w == 'cobblestone' ? SET : D.w == 'paving_stones' || D.w == 'paved' ? PAV : foot && D.w == 'asphalt' ? ASP : foot ? CON : ASP;
    const strip = (v0, z0, v1, z1, f, col) => { for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, A = P(a, v0, z0), B = P(a, v1, z1), C = P(b, v1, z1), E = P(b, v0, z0); K.quad(B, A, E, C, f, col, [[v1 + z1, B[3]], [v0 + z0, A[3]], [v0 + z0, E[3]], [v1 + z1, C[3]]]); } };
    const kr = foot ? 0 : .24, dk = foot ? .13 : .1, side = isRail && D.y && D.t != 'arch' ? RUST : sp.girder ? MET : CON, sc = sp.girder || DARK;
    if (isRail) { strip(o[0], .28, o[0] + .3, .28, CON); strip(o[0] + .3, .1, o[1] - .3, .1, BAL); strip(o[1] - .3, .28, o[1], .28, CON); strip(o[0] + .3, .28, o[0] + .3, .1, CON); strip(o[1] - .3, .1, o[1] - .3, .28, CON); }
    else if (sp.mast) { strip(o[0], dk, sp.mast[1], dk, MET, [150, 112, 106]); strip(sp.mast[1], dk, o[1], dk, kd); }
    else if (!c.length) strip(o[0], dk, o[1], dk, kd);
    else { strip(c[0], dk, c[1], dk, kd == PAV || kd == WOO ? kd : ASP); if (c[0] - o[0] > .2) { strip(c[0], kr, c[0], dk, CON); strip(o[0], kr, c[0], kr, c[0] - o[0] > 1.1 ? PAV : CON); } if (o[1] - c[1] > .2) { strip(c[1], dk, c[1], kr, CON); strip(c[1], kr, o[1], kr, o[1] - c[1] > 1.1 ? PAV : CON); } }
    const ez = foot ? dk : isRail ? .28 : kr;
    // boky a spodek
    strip(o[0], -t, o[0], ez, side, sc); strip(o[1], ez, o[1], -t, side, sc);
    if (side != CON && big) for (const [v, g] of [[o[0], -.14], [o[1], .14]]) for (const z of [-t, -t + .035]) g < 0 == z > -t ? strip(v + Math.min(g, 0), z, v + Math.max(g, 0), z, side, sc) : strip(v + Math.max(g, 0), z, v + Math.min(g, 0), z, side, sc);
    // římsa přes okraj mostovky
    if (!foot) for (const [v, g] of [[o[0], -.13], [o[1], .13]]) { const S = (z0, v0, z1, v1) => g < 0 ? strip(v0, z0, v1, z1, CON) : strip(v1, z1, v0, z0, CON); S(ez - .24, v + g, ez + .02, v + g); S(ez + .02, v + g, ez + .02, v - g); S(ez - .24, v, ez - .24, v + g); }
    if (big) { strip(o[1], -t, o[0], -t, side == RUST ? RUST : CON, SOF); if (W > 5 && q > 2.4 && !isRail) { const m = Math.round(W / 2.6); for (let i = 0; i <= m; i++) { const v = lerp(o[0] + 1, o[1] - 1, i / m), d = -t - Math.min(.7, t * .7); strip(v - .25, d, v - .25, -t, CON, SOF); strip(v + .25, -t, v + .25, d, CON, SOF); strip(v + .25, d, v - .25, d, CON, SOF); } const cr = [.4 / L, ...D.pier.map(s => s / L), 1 - .4 / L];   // příčníky nad podporami
      for (const u of cr) K.prism([P(u - .2 / L, o[0] + .8, -t), P(u - .2 / L, o[1] - .8, -t), P(u + .2 / L, o[1] - .8, -t), P(u + .2 / L, o[0] + .8, -t)], this.top(D, u * L) - t - Math.min(.55, t * .55), CON, SOF); } }
    // opěry: zeď pod oběma konci až do svahu, s krátkými křídly
    if (q > .5 || L < 14) for (const u of [0, 1]) { const w = .9 / Math.max(L, 3), z = v => { const p = P(u, v, 0); return Math.min(this.land(p[0], -p[2]), P(clamp(u + (u ? -1 : 1) * 3 / L, 0, 1), v, 0)[1] - Math.min(q, 4)) - 1; }, f = sp.stone || D.y && D.y < 1940 ? STO : CON, a = u ? u - w : u + w, b = u ? u + w * .5 : u - w * .5; const box = (v0, v1) => { const T0 = [P(a, v0, -t * .5), P(a, v1, -t * .5), P(b, v1, -t * .5), P(b, v0, -t * .5)], y0 = Math.min(z(v0), z(v1)); K.prism(T0, y0, f, f == CON ? PIER(T0[0][1] - y0, 1) : undefined); }; box(o[0] + .05, o[1] - .05); }
    if (q > .8 && L > 5) this.ends({K, D, P, at, ez, dk, foot, isRail, wet, stone: sp.stone || D.y && D.y < 1940});
    // pilíře stojí na dně nebo v terénu
    const base = (x, y) => { const l = this.water(x, y), g = this.land(x, y); return Math.min(g, l != null && wet(x, y) ? l - 2.5 : g) - .8; }, under = (s, v) => this.top(D, s) - t, pc = (x, y, y0, y1) => PIER(y1 - y0, Math.max(this.land(x, y), wet(x, y) ? this.water(x, y) ?? -1e9 : -1e9) - y0);
    for (const s of D.pier) {
      if (D.id == 72 || D.t.includes('suspension') || !big) continue; const bw = foot ? Math.min(W * .5, 1.6) : isRail ? W * .8 : W * .82, m = (o[0] + o[1]) / 2, d = foot ? .32 : isRail ? .9 : .55, sk = (this.span(D, o[1] - .1)[0] - this.span(D, o[0] + .1)[0]) / W, k1 = clamp(sk, -.7, .7); const c0 = at(s, m), y0 = base(...c0), gd = W > 5 && q > 2.4 && !isRail ? Math.min(.7, t * .7) : 0, y2 = this.top(D, s) - t + .02, y1 = foot ? y2 : y2 - gd - .2;
      if (y1 - y0 < 1) continue; const water = wet(...c0), rect = (h0, dd, w2) => [[-dd, -w2], [-dd, w2], [dd, w2], [dd, -w2]].map(([a, v]) => { const p = at(s + a + v * k1, m + v); return [p[0], h0, -p[1]]; });
      if (!foot && !isRail && W > 9 && !water && !sp.stone) { const cn = Math.max(2, Math.round(bw / 4.5)); for (let i = 0; i < cn; i++) { const v = m + (i / (cn - 1) - .5) * bw * .86, p = at(s + (v - m) * k1, v); const b0 = base(...p); K.cyl(p[0], b0, y1 - .7, -p[1], .48, CON, [4, ...pc(...p, b0, y1).slice(1)]); if (i % (cn - 1) == 0) K.cyl(p[0] - .5 * D.a[0][0], b0, y1 - .4, -p[1] + .5 * D.a[0][1], .07, MET, [112, 116, 116]); } K.prism(rect(y1, .65, W * .46), y1 - .8, CON, PIER(.8, -2)); }
      // ocelová ložiska mezi pilířem a nosníky
      if (!foot) { const m2 = gd ? Math.round(W / 2.6) : 3; for (let i = 0; i <= m2; i++) { const v = gd ? lerp(o[0] + 1, o[1] - 1, i / m2) : m + (i / m2 - .5) * bw * .86; if (Math.abs(v - m) > bw / 2) continue; K.prism([[-.24, -.24], [-.24, .24], [.24, .24], [.24, -.24]].map(([a, u]) => { const p = at(s + a + (v - m) * k1, v + u); return [p[0], y1 + .22, -p[1]]; }), y1 - .02, MET, DARK); } }
      if (!foot && !isRail && W > 9 && !water && !sp.stone); else { const f = sp.stone || isRail && D.y && D.y < 1940 ? STO : CON; K.prism(rect(y1, d, bw / 2), y0, f, f == CON ? pc(...c0, y0, y1) : undefined); if (water && !foot) K.prism(rect((this.water(...c0) ?? y0) + .5, d + .45, bw / 2 + .5), y0, f); }
    }
    // oblouky pod mostovkou
    if (D.t == 'arch' && !sp.up && !arc && q > 2.2) {
      const N = 14, spans = isRail && L > 60 ? 5 : 1, f = isRail ? STO : CON; for (let j = 0; j < spans; j++) { const u0 = lerp(.03, .97, j / spans), u1 = lerp(.03, .97, (j + 1) / spans), pw = .012; const ribs = spans > 1 || foot ? [[o[0] + .1, o[1] - .1]] : [[o[0] + .8, o[0] + 2.2], [-.9, .9], [o[1] - 2.2, o[1] - .8]];
        for (const [v0, v1] of ribs) { const rise = Math.min(q - t - .4, (u1 - u0) * L * .42), z = a => { const w = Math.abs(a * 2 - 1); return -t - .1 - rise * (spans > 1 ? 1 - Math.sqrt(Math.max(0, 1 - w * w)) : w * w); }; for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, ua = lerp(u0 + pw, u1 - pw, a), ub = lerp(u0 + pw, u1 - pw, b), za = z(a), zb = z(b), d = spans > 1 ? 0 : .55, A = P(ua, v0, za), B = P(ua, v1, za), C = P(ub, v1, zb), E = P(ub, v0, zb); K.quad(A, B, C, E, f); const top = (p, z) => spans > 1 ? [p[0], p[1] - z - t + .02, p[2]] : [p[0], p[1] + d, p[2]]; const A2 = top(A, za), B2 = top(B, za), C2 = top(C, zb), E2 = top(E, zb); K.quad(A, E, E2, A2, f); K.quad(C, B, B2, C2, f); if (spans < 2) { K.quad(B2, A2, E2, C2, f); if (i && i % 2 == 0 && za < -t - 1) { K.prism([P(ua - .3 / L, v0, -t), P(ua - .3 / L, v1, -t), P(ua + .3 / L, v1, -t), P(ua + .3 / L, v0, -t)], A2[1] - .1, f); } } } }
        if (spans > 1 && j) { const y0 = base(...at(u0 * L, 0)); K.prism([P(u0 - pw * 1.3, o[0], -t), P(u0 - pw * 1.3, o[1], -t), P(u0 + pw * 1.3, o[1], -t), P(u0 + pw * 1.3, o[0], -t)], y0, STO); } }
    }
    // oblouky nad mostovkou: Zlatý, Železný a Modrý most, lávka přes Vltavu
    if (arc) {
      const [f, m, X, col] = sp.up || [clamp(L * .13, 3.4, 7), Math.round(L / 4.4), 0, D.id == 72 ? GREY : [120, 126, 126]], hw = sp.up && !X ? .22 : .2, hh = sp.up && !X ? .42 : .24, N = 26, z = u => ez + f * (1 - (u * 2 - 1) ** 2) - .1, vs = sp.up && c.length ? [Math.min(c[0] - .35, o[0] + 1.1), Math.max(c[1] + .35, o[1] - 1.1)] : [o[0] + .15, o[1] - .15];
      for (const v of vs) { for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; K.beam(P(a, v, z(a)), P(b, v, z(b)), hw, hh, MET, col); } for (let i = 1; i < m; i++) { const u = i / m; K.beam(P(u, v, ez - .1), P(u, v, z(u)), sp.up && !X ? .13 : .05, sp.up && !X ? .13 : .05, MET, col); } }
      for (let i = 1; i <= X; i++) { const u = .5 + (i - (X + 1) / 2) * .115; K.beam(P(u, vs[0], z(u)), P(u, vs[1], z(u)), .16, .16, MET, col); }
    }
    // Dlouhý most: dvě ocelové plachty nad středním pilířem
    if (sp.sail) {
      const u0 = .53, R = 31 / L, H = 6.3, z = d => ez + .25 + H * Math.pow(Math.max(0, 1 - d), 1.75), S = [c[0] - .55, c[1] + .55], col = [172, 175, 172];
      for (const v of S) { for (const g of [-1, 1]) { const N = 16; for (let i = 0; i < N; i++) K.beam(P(u0 + g * R * i / N, v, z(i / N)), P(u0 + g * R * (i + 1) / N, v, z((i + 1) / N)), .24, .42 - .2 * i / N, MET, col); for (let i = 0; i < 9; i++) { const d0 = (i + .6) / 10.5, d1 = Math.max(0, d0 - .13 * (1 - d0) - .02), q = .5; K.beam(P(u0 + g * R * d0 * .72, v, ez), P(u0 + g * R * lerp(d0, d1, q), v, z(d0) * .56), .16, .27, MET, col); K.beam(P(u0 + g * R * lerp(d0, d1, q), v, z(d0) * .56), P(u0 + g * R * (d0 + .02), v, z(d0 + .02)), .16, .24, MET, col); if (i) K.beam(P(u0 + g * R * d0 * .72, v, ez), P(u0 + g * R * (d0 - .1), v, z(Math.max(0, d0 - .1)) * .93), .13, .17, MET, col); } K.beam(P(u0 + g * R * .02, v, ez), P(u0 + g * R * .008, v, z(0)), .2, .5, MET, col); } K.beam(P(u0 - R, v, ez + .2), P(u0 + R, v, ez + .2), .15, .2, MET, col); }
      K.beam(P(u0, S[0], z(0) - .1), P(u0, S[1], z(0) - .1), .3, .28, MET, col); const p = at(u0 * L, 0), y1 = this.top(D, u0 * L) - t; { const w = W * .42, r = (h, d, b) => [[-d, -b], [-d, b], [d, b], [d, -b]].map(([a, v]) => { const q = at(u0 * L + a, v + (o[0] + o[1]) / 2); return [q[0], h, -q[1]]; }); K.prism(r(y1, 2.6, w), y1 - .9, CON); K.prism(r(y1 - .9, 1.3, w * .8), base(...p), STO); }
    }
    if (sp.mast) {
      const [s0, v, H, R, s1] = sp.mast, m = (o[0] + o[1]) / 2, r = (s, h, d, b, v) => [[-d, -b], [-d, b], [d, b], [d, -b]].map(([a, w]) => { const q = at(s + a, v + w); return [q[0], h, -q[1]]; }), Y = [222, 184, 92], z = this.top(D, s0);
      for (const [s, d, b] of [[s0, .65, 2.4], [s1, .5, 1.5]]) K.prism(r(s, this.top(D, s) - t + .02, d, b, m), base(...at(s, m)), CON); const l = this.water(...at(s0, m)); if (l != null) K.prism(r(s0, l + .35, 1.5, 3.6, m), base(...at(s0, m)), CON);
      K.prism(r(s0, z + H, .5, .38, v), z - .2, MET, [172, 180, 186]); for (const g of [-1, 1]) for (const k of [0, 1]) { const p = at(s0 + g * .45, v), q = at(s0 + g * R, v), A = [p[0], z + H - .75, -p[1]], B = [q[0], this.top(D, s0 + g * R) + dk - .1, -q[1]]; K.beam(A, B, k ? .17 : .28, k ? .28 : .17, MET, Y); }
    }
    // visutá lávka: pylony a lana
    if (D.t == 'suspension' && !sp.mast && foot && D.id != 72) { const ph = L * .09 + 1.5, us = [.13, .87], col = GREY, z = u => u < us[0] ? lerp(1.2, ph, u / us[0]) : u > us[1] ? lerp(ph, 1.2, (u - us[1]) / (1 - us[1])) : 1.5 + (ph - 1.5) * ((u - .5) / (us[1] - .5)) ** 2, V = [-1.75, 1.75]; for (const v of V) { for (const u of us) { const p = P(u, v * 1.15, 0); K.cyl(p[0], base(p[0], -p[2]), p[1] + ph, p[2], .19, MET, col); } const N = 30; for (let i = 0; i < N; i++) { K.beam(P(i / N, v, z(i / N)), P((i + 1) / N, v, z((i + 1) / N)), .045, .045, MET, DARK); if (i > 4 && i < 26) K.beam(P(i / N, v, dk), P(i / N, v, z(i / N)), .018, .018, MET, DARK); } } for (const u of us) K.beam(P(u, V[0] * 1.15, ph - .3), P(u, V[1] * 1.15, ph - .3), .12, .16, MET, col); }
    // předpjatý pás přes Vltavu: pilíře u břehů
    if (D.t == 'simple-suspension' && L > 60) for (const s of [L * .2, L * .8]) { const p = at(s, 0); K.prism([[-.9, -1.2], [-.9, 1.2], [.9, 1.2], [.9, -1.2]].map(([a, v]) => { const q = at(s + a, v); return [q[0], under(s), -q[1]]; }), base(...p), CON); }
    if (D.cage) cage(K, D, P, (x, y) => this.land(x, y)); if (D.ramp) ramp(K, D, P, (x, y) => this.land(x, y));
    if (D.t == 'truss') { const H = 1.5; for (const v of [o[0] + .1, o[1] - .1]) { const N = Math.round(L / 1.8); for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; K.beam(P(a, v, H), P(b, v, H), .1, .1, WOO); K.beam(P(i % 2 ? a : b, v, H), P(i % 2 ? b : a, v, .1), .07, .07, WOO); } } }
    // zábradlí na obou okrajích; na krátkých propustcích bez skutečné mezery pod mostem chybí
    if (L > 5 && q > .6 || L > 40 && q > .4) { const f = isRail ? 1 : sp.sail ? 2 : foot && D.w != 'wood' ? (D.id % 3 ? 0 : 2) : D.w == 'wood' ? 1 : 0, col = D.w == 'wood' ? [112, 96, 78] : sp.rail || [GREY, DARK, GREEN, [120, 126, 128]][D.id * 7 % 4]; for (const v of [o[0] + .12, o[1] - .12]) { const m = Math.max(1, Math.round(L / 2)); for (let i = 0; i < m; i++) { const A = P(i / m, v, ez), B = P((i + 1) / m, v, ez); this.near.push([A[0], -A[2], A[1], B[0], -B[2], B[1], D.w == 'wood' ? 3 : f, col]); } const e = P(1, v, ez), pw = D.w == 'wood' ? .055 : .03; K.beam(e, [e[0], e[1] + 1.08, e[2]], pw, pw, D.w == 'wood' ? WOO : MET, col); }
      for (const [A, B] of D.S || []) { const w = D.w == 'wood'; this.near.push([A[0], -A[2], A[1], B[0], -B[2], B[1], w ? 3 : f, col]); K.R.quad(A, B, [B[0], B[1] + 1.1, B[2]], [A[0], A[1] + 1.1, A[2]], f, col, [[0, 0], [2, 0], [2, 1.1], [0, 1.1]]); K.beam(B, [B[0], B[1] + 1.08, B[2]], w ? .055 : .03, w ? .055 : .03, w ? WOO : MET, col); } D.S = D.X = null;
      for (const v of [o[0] + .12, o[1] - .12]) for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, A = P(a, v, ez), B = P(b, v, ez), C = P(b, v, ez + 1.1), E = P(a, v, ez + 1.1); K.R.quad(A, B, C, E, f, col, [[A[3], 0], [B[3], 0], [B[3], 1.1], [A[3], 1.1]]); } if (sp.sail) for (const v of [o[0], o[1]]) for (let i = 0; i < n * 2; i++) K.beam(P(i / n / 2, v, ez + 1.1), P((i + 1) / n / 2, v, ez + 1.1), .13, .07, MET, col); }
  }
  // ulice kolem konců mostů: nájezd chodníku nesmí ležet přes příčnou ulici
  cross(roads) {
    const E = this.D.flatMap(D => [0, 1].map(u => [D.p[u ? D.p.length - 2 : 0], D.p[u ? D.p.length - 1 : 1], D.X ??= [[], []], u]));
    for (const r of roads) { const p = r[0], w = streetHalf(r) + .5; for (let i = 2; i < p.length; i += 2) { const x0 = Math.min(p[i], p[i - 2]) - 18, x1 = Math.max(p[i], p[i - 2]) + 18, y0 = Math.min(p[i + 1], p[i - 1]) - 18, y1 = Math.max(p[i + 1], p[i - 1]) + 18; for (const e of E) if (e[0] > x0 && e[0] < x1 && e[1] > y0 && e[1] < y1) e[2][e[3]].push([p[i - 2], p[i - 1], p[i] - p[i - 2], p[i + 1] - p[i - 1], w]); } }
  }
  // nájezd chodníku z ulice na most: stejný sklon, po jakém jdou chodci (at), s bokem až do země a zábradlím nad srázem (odhad)
  slope({K, D, at, ez, foot, u, g, f}) {
    const {o, c, L} = D, e0 = D.a[u ? D.n - 1 : 0], z = this.top(D, u ? L : 0);
    for (const e of c.length ? [0, 1] : [2]) {
      const v0 = e == 1 ? c[1] : o[0], v1 = e == 0 ? c[0] : o[1]; if (v1 - v0 < .5) continue; const P = (d, v) => at(this.span(D, v)[u] + g * d, v), gap = d => Math.max(...[v0 + .2, v1 - .2].map(v => z - this.land(...P(d, v))));
      const h = gap(.4); if (h < .22 || h > 4.6) continue; let R = 6; const hit = (x, y) => D.X[u].some(([a, b, i, j, w]) => { const l = i * i + j * j || 1, t = clamp(((x - a) * i + (y - b) * j) / l, 0, 1); return Math.abs(i * e0[0] + j * e0[1]) < .6 * Math.sqrt(l) && Math.hypot(x - a - i * t, y - b - j * t) < w; }); for (let d = .5; d < 6; d += .5) if (hit(...P(d, (v0 + v1) / 2))) { R = d - .3; break; } if (R < 1) continue;
      const n = R > 3 ? 3 : 2, T = (i, v) => { const d = i * R / n, t = i / n, p = P(d - (i ? 0 : .05), v), l = this.land(...p); return [p[0], foot ? lerp(z, l, t) + lerp(ez - .03, -.3, t) /* lávku kryje povrch cesty */ : Math.max(l + .03, lerp(z, l, t) + lerp(ez, .04, t)), -p[1], l, d]; }, low = (a, y) => [a[0], y, a[2]], kd = foot ? CON : v1 - v0 > 1.1 ? PAV : CON;
      const face = (a, b, out) => { const y = Math.min(a[3], b[3]) - .5, q = out == g > 0; q ? K.quad(low(a, y), low(b, y), b, a, f, PIER(3, -2)) : K.quad(low(b, y), low(a, y), a, b, f, PIER(3, -2)); };
      for (let i = 0; i < n; i++) { const a = T(i, v0), b = T(i, v1), q = T(i + 1, v1), w = T(i + 1, v0), G = [[v0, a[4]], [v1, b[4]], [v1, q[4]], [v0, w[4]]]; g > 0 ? K.quad(b, a, w, q, kd, undefined, [G[1], G[0], G[3], G[2]]) : K.quad(a, b, q, w, kd, undefined, G); face(a, w, 1); face(b, q, 0);
        for (const [v, k] of [[o[0] + .12, 0], [o[1] - .12, 1]]) if (e == 2 || e == k) { const A = T(i, v), B = T(i + 1, v); if (A[1] - A[3] > .55) (D.S ??= []).push([A, B]); } }
    }
  }
  // konce mostu: křídla opěr podél náspu, mostní závěr přes jízdní dráhu a dlážděný svah pod krajním polem (odhad)
  ends({K, D, P, at, ez, dk, foot, isRail, wet, stone}) {
    const {o, c, L, q} = D, f = stone ? STO : CON; for (const u of [0, 1]) {
      const g = u ? 1 : -1, len = Math.min(5, 1 + q * .8);
      for (const e of [0, 1]) { const v = o[e], n = e ? -1 : 1, [s0, s1] = this.span(D, v), s = (u ? s1 : s0) - g * .1, C = (d, w, z) => { const p = at(s + g * d, v + n * w); return [p[0], z, -p[1]]; }, out = d => { const p = at(s + g * d, v - n * .7); return this.land(...p); };
        const y1 = this.top(D, clamp(s, 0, L)) + ez - .26, l0 = out(0), l1 = out(len), y2 = Math.min(y1, Math.max(l1 + .2, y1 - len * .75)); if (y1 - Math.min(l0, l1) < .5 || y1 - Math.max(l0, l1) > 9) continue; const y0 = Math.min(l0, l1, y2 - .3) - .6; K.prism([C(0, -.03, y1), C(0, .34, y1), C(len, .34, y2), C(len, -.03, y2)], y0, f, f == CON ? PIER(y1 - y0, l0 - y0) : undefined); }
      if (!isRail && L > 14) { const v0 = c.length ? c[0] : o[0] + .1, v1 = c.length ? c[1] : o[1] - .1, a = u ? 1 - .32 / L : 0, b = u ? 1 : .32 / L, z = .178, m = (a + b) / 2, h = .05 / L; for (const [x, y, col] of [[a, m - h, [88, 90, 90]], [m - h, m + h, [16, 16, 16]], [m + h, b, [88, 90, 90]]]) K.quad(P(x, v1, z), P(x, v0, z), P(y, v0, z), P(y, v1, z), MET, col); }
      if (!isRail && !(this.mob && Math.hypot(D.p[0], D.p[1]) > 2500)) this.slope({K, D, at, ez, foot, u, g, f});
      if (isRail || q < 1.8) continue; const N = 5, st = 1.5, X = i => { const v = lerp(o[0] + .2, o[1] - .2, i / N), [a, b] = this.span(D, v), t = u ? b : a; return d => { const p = at(t - g * d, v), z = this.land(...p); return [p[0], z + .09, -p[1], v, wet(...p)]; }; }, F = Array.from({length: N + 1}, (_, i) => X(i));
      for (let k = 0; k < 7; k++) { const d0 = .8 + k * st, d1 = d0 + st; if (d1 > L * .4) break; let ok = false; for (let i = 0; i < N; i++) { const A = F[i](d0), B = F[i + 1](d0), C = F[i + 1](d1), E = F[i](d1); if (A[4] || B[4] || C[4] || E[4] || A[1] - E[1] < .32 && B[1] - C[1] < .32 || this.top(D, u ? L : 0) - A[1] < .5) continue; ok = true; const G = [[A[3], d0], [B[3], d0], [C[3], d1], [E[3], d1]]; u ? K.quad(A, B, C, E, CON, SLP, G) : K.quad(B, A, E, C, CON, SLP, [G[1], G[0], G[3], G[2]]); } if (!ok) break; }
    }
  }
}

// sběrač trojúhelníků
class Kit {
  constructor(r = 1) { this.P = []; this.N = []; this.C = []; this.G = []; if (r) this.R = new Kit(0); }
  quad(a, b, c, d, k, col = [255, 255, 255], g) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]; let x = uy * wz - uz * wy + wy * vz - wz * vy, y = uz * wx - ux * wz + wz * vx - wx * vz, z = ux * wy - uy * wx + wx * vy - wy * vx; const l = Math.hypot(x, y, z); if (l < 1e-6) return; x *= 127 / l; y *= 127 / l; z *= 127 / l; g ||= [[0, 0], [Math.hypot(ux, uy, uz), 0], [Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz)], [0, Math.hypot(vx, vy, vz)]]; const p = [a, b, c, d]; for (const i of [0, 1, 2, 0, 2, 3]) { this.P.push(p[i][0], p[i][1], p[i][2]); this.N.push(x, y, z); this.C.push(col[0], col[1], col[2], k); this.G.push(g[i][0], g[i][1]); } }
  // hranol: horní obrys (4 body) a výška dna
  prism(t, y0, k, col) { const b = t.map(p => [p[0], y0, p[2]]), s = (t[1][0] - t[0][0]) * (t[2][2] - t[1][2]) - (t[1][2] - t[0][2]) * (t[2][0] - t[1][0]) > 0; if (s) { t = [...t].reverse(); b.reverse(); } this.quad(t[0], t[1], t[2], t[3], k, col); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(b[i], b[j], t[j], t[i], k, col); } }
  cyl(x, y0, y1, z, r, k, col) { const n = 8; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, p = [x + Math.cos(a) * r, z + Math.sin(a) * r], q = [x + Math.cos(b) * r, z + Math.sin(b) * r]; this.quad([q[0], y0, q[1]], [p[0], y0, p[1]], [p[0], y1, p[1]], [q[0], y1, q[1]], k, col); } }
  // trám z a do b, w a h jsou poloviční rozměry
  beam(a, b, w, h, k, col) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d); if (L < .01) return; d[0] /= L; d[1] /= L; d[2] /= L; let s = Math.hypot(d[0], d[2]) < .05 ? [1, 0, 0] : [-d[2], 0, d[0]]; const l = Math.hypot(...s); s = s.map(v => v / l); const u = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]], q = (p, i, j) => [p[0] + s[0] * w * i + u[0] * h * j, p[1] + s[1] * w * i + u[1] * h * j, p[2] + s[2] * w * i + u[2] * h * j], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], A = C.map(c => q(a, ...c)), B = C.map(c => q(b, ...c)), o = (u[0] * (s[1] * d[2] - s[2] * d[1]) + u[1] * (s[2] * d[0] - s[0] * d[2]) + u[2] * (s[0] * d[1] - s[1] * d[0])) > 0; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; o ? this.quad(A[i], A[j], B[j], B[i], k, col) : this.quad(A[j], A[i], B[i], B[j], k, col); } }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', nor4(this.N, 1)); g.setAttribute('col', new T.BufferAttribute(Uint8Array.from(this.C), 4)); g.setAttribute('guv', new T.Float32BufferAttribute(this.G, 2)); return this.P.length ? freeGeo(welded(g, false)[0]) : freeGeo(g); }
}
