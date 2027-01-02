// Garáže a kůlny. Která stavba je garáž, na které straně má vrata a do které řady patří, je odhad z rozměrů a sousedů;
// typ vrat, nátěr, rez a stáří jsou odhad.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const WALL = [0xb9b5aa, 0xc9c2ae, 0xa9a7a1, 0xd2c9b2, 0xb7a992, 0xc6c6c0, 0x9f9a90, 0xcfc0a0];   // nátěr má celá řada stejný
const LIP = [[.23, .24, .24], [.24, .235, .22], [.12, .095, .075], [.3, .31, .31]];

// stejná stání vedle sebe mají jednu rovnou střechu; šikmina a výška přes tři metry u nich pocházejí z koruny stromu nad nimi
export function level(bld) {
  // kůlna a garáž do 45 m² se střechou nad 35°: výška v datech je koruna stromu nad ní, hřeben i okap se sníží (odhad)
  { const b = bld.b; for (let i = 0; i < bld.N; i++) { if ((b.st[i] & 15) != 4 || b.st[i] & 16 || bld.canopy.has(i) || bld.shops.has(i)) continue; const A = bld.areaOf(i, bld.RP[i]), m = Math.sqrt(A) * 35; if (A > 45) continue; let z = 0; for (let k = 0, v = bld.VI[i] * 3 + 2; k < b.nv[i]; k++) z = Math.max(z, b.rv[v + k * 3]); if (z <= m) continue; for (let k = 0, v = bld.VI[i] * 3 + 2; k < b.nv[i]; k++) b.rv[v + k * 3] *= m * .8 / z; b.eave[i] = Math.min(b.eave[i], b.base[i] + 235 + b.seed[i] % 40); } }
  const b = bld.b, G = new Map(), L = [], seen = new Set(), key = (x, y) => Math.floor(x / 10) * 8192 + Math.floor(y / 10); for (let i = 0; i < bld.N; i++) { if ((b.st[i] & 15) != 4 || b.rl[bld.RI[i]] != 4 || bld.canopy.has(i) || bld.shops.has(i)) continue; const A = bld.areaOf(i, bld.RP[i]); if (A < 12 || A > 30) continue; const q = {i, A, x: b.c[i * 2] / 100, y: b.c[i * 2 + 1] / 100}, k = key(q.x, q.y); L.push(q); (G.get(k) || G.set(k, []).get(k)).push(q); }
  for (const q of L) {
    if (seen.has(q)) continue; const g = [q]; seen.add(q); for (const a of g) for (let p = -1; p < 2; p++) for (let r = -1; r < 2; r++) for (const c of G.get(key(a.x + p * 10, a.y + r * 10)) || []) if (!seen.has(c) && Math.abs(c.A / a.A - 1) < .06 && Math.hypot(c.x - a.x, c.y - a.y) < 4.2) { seen.add(c); g.push(c); }
    if (g.length < 4) continue; const H = ({i}) => b.eave[i] - b.base[i], h = g.map(H).sort((a, c) => a - c)[(g.length - 1) >> 1], m = Math.min(290, Math.max(220, h));
    for (const c of g) { const i = c.i; if (!(b.st[i] & 16)) { b.st[i] |= 16; for (let k = 0; k < b.nv[i]; k++) b.rv[(bld.VI[i] + k) * 3 + 2] = 0; } else if (H(c) < h + 60) continue; b.eave[i] = b.base[i] + m; }
  }
}

export class Garages {
  // of: číslo domu -> [hrana s vraty, číslo řady 0-255, hloubka plochy před vraty]
  constructor(bld) {
    this.bld = bld; this.of = new Map(); const b = bld.b, L = [], G = new Map(), up = [], root = i => { while (up[i] != i) i = up[i] = up[up[i]]; return i; }, key = (x, y) => Math.floor(x / 10) * 8192 + Math.floor(y / 10);
    for (let i = 0; i < bld.N; i++) {
      if ((b.st[i] & 15) != 4 || !(b.st[i] & 16) || bld.canopy.has(i) || bld.shops.has(i)) continue; const o = bld.RP[i], n = b.rl[bld.RI[i]], H = (b.eave[i] - b.base[i]) / 100, A = bld.areaOf(i, o); if (H < 1.9 || H > 3.7 || A < 12.5 || A > 620 || n > 14) continue;
      const E = []; for (let e = 0; e < n; e++) { const w = b.we[o + e]; if (w & 1) continue; const s = (o + e) * 2, t = (o + (e + 1) % n) * 2, x = (b.rp[t] - b.rp[s]) / 100, y = (b.rp[t + 1] - b.rp[s + 1]) / 100, l = Math.hypot(x, y), d = A / l; if (l < 2.3 || d < 4.1 || d > 8.5 || A > 45 && l < 7) continue; E.push({e, l, nx: y / l, ny: -x / l, x: (b.c[i * 2] + (b.rp[s] + b.rp[t]) / 2) / 100, y: (b.c[i * 2 + 1] + (b.rp[s + 1] + b.rp[t + 1]) / 2) / 100, f: w & 2 ? 1 : 0}); }
      const q = {i, A, E, x: b.c[i * 2] / 100, y: b.c[i * 2 + 1] / 100}; up.push(L.length); q.k = L.length; L.push(q); const k = key(q.x, q.y); (G.get(k) || G.set(k, []).get(k)).push(q);
    }
    const by = function* (q) { for (let p = -1; p < 2; p++) for (let r = -1; r < 2; r++) yield* G.get(key(q.x + p * 10, q.y + r * 10)) || []; };
    for (const q of L) if (q.A < 45) for (const p of by(q)) if (p.k > q.k && p.A < 45 && Math.hypot(p.x - q.x, p.y - q.y) < 7) { const a = root(q.k), c = root(p.k); if (a != c) up[Math.max(a, c)] = Math.min(a, c); }
    const cnt = new Map(); for (const q of L) { q.r = root(q.k); cnt.set(q.r, (cnt.get(q.r) || 0) + 1); }
    for (const q of L) {
      const row = cnt.get(q.r) > 2 || q.A > 45, sd = b.seed[q.i] & 255; let m = null, best = -1; if (!q.E.length || !row && (sd % 5 > 2 || !q.E.some(e => e.f))) continue;
      // garáž s volnou přední i zadní stěnou má vrata tam, kam je mají sousedé v řadě
      for (const e of q.E) { let s = e.f * 1.2 + (e.l < 4.3 ? .3 : 0) + (e.nx + e.ny * .7) * .05; if (q.E.length > 1 && row) for (const p of by(q)) if (p != q) for (const g of p.E) if (g.nx * e.nx + g.ny * e.ny > .9 && Math.abs((g.x - e.x) * e.nx + (g.y - e.y) * e.ny) < 1.3) s += (p.E.length < 2 ? 3 : 0) + g.f; if (s > best) { best = s; m = e; } }
      this.of.set(q.i, [m.e, b.seed[L[q.r].i] & 255, row ? 2.7 : 2, m.l]);
    }
  }
  // plocha před vraty: čtyři rohy, první dva u zdi
  apron(i) { const g = this.of.get(i); if (!g) return null; const {bld} = this, b = bld.b, o = bld.RP[i], n = b.rl[bld.RI[i]], P = k => [(b.c[i * 2] + b.rp[(o + k % n) * 2]) / 100, (b.c[i * 2 + 1] + b.rp[(o + k % n) * 2 + 1]) / 100], p = P(g[0]), q = P(g[0] + 1), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = (q[1] - p[1]) / l * g[2], y = (p[0] - q[0]) / l * g[2]; return [p, q, [q[0] + x, q[1] + y], [p[0] + x, p[1] + y]]; }
  // okraje střechy, žlab, klika a zpevněná plocha před vraty; volá Buildings.cell pro každou volnou stěnu
  side(i, e, {w, box, quad, L, top, H, base, s8, rc}) {
    const {bld} = this, g = this.of.get(i), m = bld.mobile, lip = rc.map(v => v * .5 + .1);
    if (!g) { if (!m) box(-.06, L + .06, .001, .1, top - .1, top + .035, s8 % 3 ? lip : LIP[2], 1); return; }
    const [e0, r, dp] = g, k = LIP[r % 4]; if (e != e0) { if (!m) box(0, L, .001, .05, top - .09, top + .03, k, 1); return; }
    const ov = r % 3 ? .22 : .1; box(0, L, .001, ov, top - (r % 3 == 1 ? .13 : .09), top + .025, k, 1); if (r % 3 == 2) box(0, L, ov, ov + .1, top - .14, top - .04, LIP[3], 1);
    const n = Math.max(1, Math.floor(L / 3.1 + .5)), cw = L / n; for (let j = 0; j < n; j++) { const u = (j + .5) * cw; box(u - .06, u + .06, .001, .045, base + .98, base + 1.02, [.12, .12, .12], 1); if ((s8 + j * 5) % 7 == 0 && !m) { box(u - .1, u + .1, .001, .2, top - .3, top - .22, [.5, .5, .47], 1); } if ((s8 + j) % 4 == 1 && !m) box(u + cw * .28, u + cw * .28 + .09, -2.2, -2.1, top, top + .42, [.36, .35, .33], 1); }
    // spád plochy podle terénu, beton nebo zválcovaná škvára
    const z = (u, d) => { const p = w(u, d, 0); p[1] = bld.zat(p[0], -p[2]) + (d < .1 ? .05 : .03); return p; }, t = s8 % 9 / 300, c = r % 3 ? [.2 + t, .195 + t, .18 + t] : [.14 + t, .13 + t, .115 + t]; for (const [a, c0] of [[0, 1], [dp / 2, .93]]) quad(z(0, a), z(0, a + dp / 2), z(L, a + dp / 2), z(L, a), [0, 1, 0], c.map(v => v * c0), 4); quad(z(0, 0), z(L, 0), w(L, 0, base + .05), w(0, 0, base + .05), [0, 1, 0], c, 4);
  }
}
export const GARAGE = `
float gR(vec2 p,vec2 h,vec2 w){vec2 d=smoothstep(h+w,h-w,abs(p));return d.x*d.y;}
float gL(float d,float w,float f){return smoothstep(w+f,w-f*.3,abs(d))*min(1.,w*2.5/f);}
const vec3 GP[9]=vec3[9](vec3(.15,.075,.045),vec3(.085,.15,.09),vec3(.045,.085,.06),vec3(.33,.34,.335),vec3(.46,.4,.28),vec3(.12,.18,.24),vec3(.21,.06,.04),vec3(.55,.55,.53),vec3(.2,.21,.22));
// zdivo: tvárnice, cihly nebo omítka, vlhký spodek a stékání od střechy
vec3 gwall(vec3 c,vec2 b,float H,float sd,float t,vec2 fw,inout float hB){
 float f=max(fw.x,fw.y);if(t<.38){bool br=t<.16;vec2 z=br?vec2(.25,.077):vec2(.4,.2),g=b/z;g.x+=.5*mod(floor(g.y),2.);vec2 e=(.5-abs(fract(g)-.5))*z;float n=smoothstep(z.y*.45,z.y*.12,f),j=(1.-smoothstep(.003,.009+f,min(e.x,e.y)))*n;vec3 k=br?vec3(.19,.125,.097):c;k*=1.+(h1(floor(g)+sd)-.5)*.35*n;c=mix(k,vec3(.36,.35,.32),j*.7);hB-=j*.006;}
 float s=ns(vec2(b.x*3.1+sd,b.y*.35)),d=ns(b*vec2(1.3,2.1)+sd*3.);c*=.84+.26*ns(b*.8+sd);c*=1.-.34*smoothstep(.45,.85,s)*smoothstep(H-1.7,H,b.y);return mix(c,c*vec3(.5,.53,.44),smoothstep(.85,.1,b.y+d*.7)*.75);}
vec3 garage(vec3 c,vec2 b,float L,float H,float sd,float rw,bool gt,vec2 pv,vec2 fw,inout float hB,inout float ro){
 float f=max(fw.x,fw.y);c=gwall(c,b,H,sd,h1(vec2(rw,3.)),fw,hB);if(!gt)return c;
 float n=max(1.,floor(L/3.1+.5)),w=L/n,i=floor(b.x/w),r0=h1(vec2(i*7.3+sd,rw+1.)),r1=h1(vec2(i*3.1+sd,rw+2.)),r2=h1(vec2(i+sd,rw+5.)),r3=h1(vec2(i+sd*3.,8.));
 vec2 hs=vec2(min(1.22,w*.5-.17),min(2.1,H-.3)*.5),p=vec2(b.x-(i+.5)*w,b.y-hs.y-.03),q=p+pv*.1;
 if(r2<.3)c=mix(c,GP[int(r3*8.99)]*.5+.22,.8)*(.85+.2*ns(b*vec2(2.,.7)+sd));   // majitel natřel jen svůj kus
 c*=1.-.45*gL(b.x-i*w,.012,fw.x)*step(.5,i);
 float op=gR(p,hs,fw),rv=op*(1.-gR(q,hs,fw*2.))*(1.-smoothstep(.05,.3,f)),o=op-rv,no=smoothstep(.06,.012,f),fr=0.,jn=0.;vec2 e=hs-abs(q);vec3 g=GP[int(r1*8.99)];float y=q.y+hs.y;
 float h=0.;if(r0<.36){float x=fract(q.x/.16);float s=smoothstep(.0,.12,x)*smoothstep(.62,.5,x);g*=mix(.94,.82+.24*s,no);h=s*.012;fr=1.-smoothstep(.05,.05+f,min(abs(q.x),min(e.x,e.y)));jn=gL(q.x,.008,fw.x);fr=max(fr,gL(y-hs.y,.035,fw.y)*step(r3,.6));}   // dvoukřídlá plechová
 else if(r0<.6){float x=abs(fract(q.x/.11)-.5);float s=smoothstep(.2,.32,x);g=mix(g,vec3(.42),.25)*mix(.95,.84+.2*s,no);h=s*.01;fr=1.-smoothstep(.045,.045+f,min(e.x,e.y));fr=max(fr,gL(y-.95,.03,fw.y));}   // výklopná
 else if(r0<.76){float s=r3<.5?q.x:abs(q.x)*.8+y;float k=fract(s/.115),z=floor(s/.115);g=mix(vec3(.2,.115,.06),vec3(.3,.25,.19),r1)*(.75+.5*h1(vec2(z,sd))*no+.2*ns(vec2(s*30.,y*2.)));jn=max(gL(q.x,.008,fw.x),(1.-smoothstep(.03,.1,min(k,1.-k)))*no*.7);h=-jn*.006;}   // prkenná
 else if(r0<.88){float k=fract(y/.09);g=mix(g,vec3(.48),.45)*mix(.93,.74+.34*k,no);h=k*.008;}   // rolovací
 else{float k=(.5-abs(fract(y/.52)-.5))*.52;jn=gL(k,.008,fw.y);g=r1<.5?vec3(.56,.56,.54):r1<.75?vec3(.2,.105,.055)*(.8+.4*ns(vec2(q.x*2.,y*24.))):vec3(.06,.065,.07);float z=gR(vec2(abs(q.x)-hs.x*.5,fract(y/.52)*.52-.26),vec2(hs.x*.36,.13),fw);g*=1.-.12*z*no;h=-jn*.008;}   // sekční
 g*=mix(1.,.82,fr);g*=1.-.65*jn;
 float old=r0<.6?r2:r0<.88?r2*.5:0.,ru=smoothstep(.62,.8,ns(vec2(q.x*2.3+sd,y*1.1))*.4+ns(vec2(q.x*9.,y*6.))*.28+.5*smoothstep(.7,0.,y)+.12*fr)*old;g=mix(g,vec3(.17,.07,.03)*(.7+.6*ns(q*22.)),min(1.,ru*(g.r>.3?.6:1.1)));   // rez odspodu a u rámu
 g=mix(g,g*.7+.05,.5*smoothstep(.5,.9,ns(vec2(q.x*4.,y*.6)+sd)));g*=mix(.68,1.,smoothstep(0.,.35,y));
 if(r3>.7&&r0<.6){float vt=gR(vec2(abs(q.x)-hs.x*.5,y-hs.y*2.+.28),vec2(.16,.06),fw);g=mix(g,vec3(.02),vt*(.5+.5*step(.4,fract(y/.03))));}
 g*=1.-.3*smoothstep(.5,0.,hs.y-q.y)*step(0.,o);
 if(H>2.55&&r1>.45){vec2 z=b-vec2((i+.5)*w,H-.24);c=mix(c,vec3(.5,.5,.47),gR(z,vec2(.11,.07),fw));c=mix(c,vec3(.03),gR(z-vec2(h1(vec2(sd,i))*.05,0.),vec2(.05,.035),fw)*step(.35,h1(floor(z*60.)+sd))*step(f,.03));}
 c*=1.-.25*gR(p,hs+.07,fw+.04)*(1.-op);c=mix(c,c*.45,rv);hB=mix(hB,h*no,o);ro=mix(ro,.55,o*(1.-ru));return mix(c,g,o);}
vec3 shed(vec3 c,vec2 b,float L,float H,float sd,bool front,vec2 pv,vec2 fw,inout float hB,inout float ro){
 float f=max(fw.x,fw.y),k=h1(vec2(sd,61.)),t=h1(vec2(sd,62.)),no=smoothstep(.05,.01,f);
 if(k<.56){bool hz=t>.62;float w=hz?.15:.12,s=(hz?b.y:b.x)/w,z=floor(s),j=min(fract(s),1.-fract(s));vec3 a=t<.3?vec3(.2,.115,.065):t<.55?vec3(.27,.25,.22):t<.75?vec3(.3,.2,.11):t<.88?vec3(.11,.055,.035):vec3(.1,.14,.09);c=a*(.72+.5*mix(.5,h1(vec2(z,sd)),smoothstep(.2,.05,f))+.25*(ns(hz?vec2(b.x*1.5,b.y*40.):vec2(b.x*40.,b.y*1.5))-.5));c*=1.-.6*(1.-smoothstep(.02,.09,j))*no;hB=-(1.-smoothstep(.02,.1,j))*.008*no;c=mix(c,vec3(.2,.2,.18),.4*smoothstep(.9,0.,b.y)*ns(b*vec2(3.,2.)+sd));}
 else if(k<.7){float s=abs(fract(b.x/.2)-.5),r=smoothstep(.17,.28,s);c=(t<.4?vec3(.3,.32,.33):t<.7?vec3(.12,.17,.12):vec3(.25,.12,.08))*mix(.95,.8+.25*r,no);hB=r*.02*no;ro=.55;c=mix(c,vec3(.17,.07,.03),smoothstep(.6,.85,ns(b*vec2(1.7,.9)+sd)*.6+.4*ns(b*9.))*t);}
 else c=gwall(c*.92,b,H,sd,k<.86?t*.38:1.,fw,hB);
 // dveře do ulice, na bočních stěnách občas okénko
 bool d=front&&L>1.7;if(!d&&(L<1.9||h1(vec2(sd+floor(L*9.),63.))>.45))return c;float u=d?mix(.75,L-.75,.2+.6*t):L*.5;vec2 hs=d?vec2(L>3.4&&t>.5?.85:.46,min(1.95,H-.18)*.5):vec2(.38,.27),p=vec2(b.x-u,b.y-(d?hs.y+.04:min(1.5,H-.6)));float o=gR(p,hs,fw),r=gR(p,hs+.06,fw);
 vec3 fr=k<.56?c*1.25+.03:vec3(.4,.38,.34);c=mix(c,fr,(r-o)*.9);if(d){float s=min(fract(p.x/.13),1.-fract(p.x/.13));vec3 g=(t<.4?vec3(.17,.1,.06):t<.7?vec3(.1,.15,.1):vec3(.32,.31,.28))*(.85+.25*ns(vec2(p.x*20.,p.y*2.)+sd));g*=1.-.5*(1.-smoothstep(.02,.08,s))*no;g*=1.-.3*max(gL(p.y-hs.y*.6,.04,fw.y),gL(p.y+hs.y*.6,.04,fw.y));g=mix(g,vec3(.04),gR(p-vec2(hs.x-.1,0.),vec2(.02,.06),fw));c=mix(c,g,o);}
 else{vec3 g=mix(vec3(.03,.035,.04),vec3(.3,.29,.26),step(.55,t)*step(.1,p.x)*.6);c=mix(c,mix(g,fr,max(gL(p.x,.02,fw.x),0.)),o);ro=mix(ro,.12,o);hB*=1.-o;}
 return c;}
`;
