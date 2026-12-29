// Domy: hmota podle ČÚZK, styl a počet podlaží podle OSM/RÚIAN, průčelí kreslí shader (okna mají skutečnou hloubku),
// v blízkosti kamery se přidají římsy, okapy, svody, balkony, markýzy a vývěsní štíty skutečných obchodů.
import * as T from 'three';
import {WINDOWS} from './night.js';
import {tiled} from './street.js';
import {FRONTS, SHOP, portal, bays, doorAt, code} from './shop.js';
import {hoursTable} from './places.js';
import {freeTex, freeGeo, pack, nor4} from './mem.js';
const lite = c => c.map(v => Math.min(1, v * 1.35 + .012)), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;

export const S = {HOUSE: 0, OLD: 1, PANEL: 2, HALL: 3, SHED: 4, MODERN: 5, CHURCH: 6, TOWER: 7, TENEMENT: 8, BRICKS: 9, RETAIL: 10, GLASS: 11};
const PAL = [
  [0xefe6d2, 0xf0ead9, 0xe6cf9b, 0xe3ddd0, 0xe7bd94, 0xd4dbc4, 0xf2f0ea, 0xdcab86, 0xe8d9b0, 0xd2d8dc, 0xe9c58a, 0xc9b79c, 0xf4f1e6, 0xd9c7ae, 0xf1f1ef, 0xdadbd9, 0xcfa07e, 0xeeeeec, 0xbfc6bd, 0xdcc08a, 0xb7b4ae],
  [0xf0dcab, 0xe9c98c, 0xf3e9d4, 0xe2b795, 0xd6dcc4, 0xeed7c4, 0xc9d5de, 0xf4eedd, 0xdfc27e, 0xe0a98c, 0xe8d8c8, 0xcfd8cc],
  [0xf0ece2, 0xe9e4d6, 0xf1e6c8, 0xeadcc8, 0xe4e8e4, 0xeeeeea],
  [0xbfc3c4, 0xa9b1b6, 0xd4d2c8, 0xc7bca6, 0x9fa9a3, 0x8f9aa3, 0xdcdcd8], [0xc9bda6, 0xb3a893, 0xd6cfbf, 0xa5998a, 0xc4c0b8, 0x9b8468], [0xe2ded4, 0xcfd3d4, 0xe9e4d6, 0xd4cabb, 0xc9d1d6, 0xf0efea], [0xf2e9d2, 0xeee0bd], [0xd9d0bd],
  [0xe6d5ab, 0xdfc08c, 0xeee3cc, 0xd9b08c, 0xcbd2b9, 0xe3cdb8, 0xc3cbd0, 0xe9dfc6, 0xcfae80, 0xd0a58a, 0xb9b3a4, 0xd8cfc0],
  [0xe9dfc8, 0xe6cfa0, 0xdfd9cc, 0xe5bf98, 0xd2dac8, 0xeeeae0, 0xd9ccb4], [0xe4e4e0, 0xd2d5d6, 0xc4c9cb, 0xf0f0ec], [0x8b979e, 0xa7b2b8, 0x6f7c84]];
const RPAL = [0xb4532f, 0xa54a2c, 0xc0633a, 0x8f4a35, 0x9c5a40, 0xb0603f], RDK = [0x5c5a5a, 0x6b5148, 0x4c4e52];
const HS = {}, calm = (c, m, lo = .24) => { c.getHSL(HS, T.SRGBColorSpace); const warm = HS.h < .11 || HS.h > .97; c.setHSL(HS.h, Math.min(HS.s, warm ? m : m * .6), clamp(HS.l, lo, .86), T.SRGBColorSpace); };
// výška přízemí a podlaží: stejný výpočet má i shader
const ground = (st, fl, H) => (st == 1 || st == 8) && fl > 1 ? Math.min(4.3, H / fl * 1.2) : H / fl;
// střešní krytina: p.x podél okapu, p.y po spádu nahoru (m); vrací odstín a jas, výšku hB a drsnost
const ROOFING = `vec4 roofing(vec2 p,float mt,float sd,vec2 fw,out float hB,inout float ro){hB=0.;float f=max(fw.x,fw.y),nr=smoothstep(.16,.03,f),md=smoothstep(.5,.1,f);vec3 t=vec3(1.);float l=1.;
 float big=ns(p*.16+sd)*.6+ns(p*.6+sd*3.)*.4;
 if(mt<.5){
  if(h1(vec2(sd,5.))<.55){ // bobrovky: zaoblené konce, řady posunuté o půl tašky
   vec2 q=vec2(p.x/.18,p.y/.155);float r=floor(q.y),g=q.y-r,x=q.x+.5*mod(r,2.),fx=fract(x)-.5,e=.42*fx*fx*4.;vec2 id=vec2(floor(x),r);if(g<e){r-=1.;x=q.x+.5*mod(r,2.);fx=fract(x)-.5;id=vec2(floor(x),r);g+=1.;}
   float a=h1(id+sd),n=smoothstep(.07,.012,f);float s=smoothstep(.47,.5,abs(fx))+smoothstep(.0,.2,g-.86-.0)*.55;l=mix(1.,(1.-.42*min(s,1.))*1.07,n);l*=1.+(a-.5)*.34*nr;t=mix(vec3(1.),mix(vec3(1.08,.97,.9),vec3(.9,.98,1.06),h1(id+7.+sd)),.6*nr);l*=1.-.3*step(.975,a)*nr;hB=(1.-clamp(g,0.,1.4)*.7)*.016*n;l*=1.-.1*smoothstep(.3,.5,abs(fract(p.y/.62)-.5))*(1.-n)*md;
  }else{ // vlnité tašky
   float r=floor(p.y/.34),g=fract(p.y/.34),x=p.x/.215,fx=fract(x);vec2 id=vec2(floor(x),r);float a=h1(id+sd),n=smoothstep(.11,.02,f),w=.5+.5*sin(fx*6.2832);
   l=mix(1.,.74+.38*w,n)*(1.-.45*smoothstep(.9,.99,g)*n);l*=1.+(a-.5)*.26*nr;t=mix(vec3(1.),mix(vec3(1.07,.98,.92),vec3(.92,.98,1.05),h1(id+7.+sd)),.5*nr);hB=(w*.03+(1.-g)*.014)*n;l*=1.-.1*smoothstep(.25,.5,abs(fract(p.x/.43)-.5))*(1.-n)*md;}
  l*=.84+.32*big;ro=.86;
 }else if(mt<1.5){ // falcovaný plech
  float x=p.x/.56,s=abs(fract(x)-.5)*.56,id=floor(x),k=1.-smoothstep(.012+fw.x*.6,.0,.28-s)*min(1.,.03/fw.x)*.45;l=k*(.93+.14*h1(vec2(id,sd)));float j=abs(fract((p.y+h1(vec2(id,sd+2.))*2.)/2.4)-.5)*2.4;l*=1.-.25*smoothstep(.01+fw.y,.0,1.2-j)*min(1.,.02/fw.y);
  l*=1.-.2*smoothstep(.45,.9,ns(vec2(p.x*3.+sd,p.y*.3)));l*=.9+.2*big;t=mix(vec3(1.),vec3(1.12,.92,.78),smoothstep(.66,.85,ns(p*1.3+sd)*.6+ns(p*5.)*.4)*.5);hB=smoothstep(.018,.008,.28-s)*.022*smoothstep(.05,.01,f);ro=.48;
 }else if(mt<2.5){ // šindel a eternit
  float r=floor(p.y/.19),x=p.x/.31+.5*mod(r,2.)+.1*h1(vec2(r,sd)),g=fract(p.y/.19);vec2 id=vec2(floor(x),r);float a=h1(id+sd);l=1.+(a-.5)*.3*nr;l*=1.-(.35*smoothstep(.86,.98,g)+.25*smoothstep(.47,.5,abs(fract(x)-.5)))*smoothstep(.08,.015,f);l*=.86+.28*big;hB=(1.-g)*.007*smoothstep(.06,.015,f);ro=.9;
 }else if(mt<4.5){ // lepenka v pásech, světlá fólie
  bool w=mt>3.5;float d=w?2.:1.,x=p.x/d,s=(.5-abs(fract(x)-.5))*d,id=floor(x),y=(p.y+h1(vec2(id,sd))*8.)/(w?18.:7.5),e=(.5-abs(fract(y)-.5))*(w?18.:7.5),sm=max(smoothstep(.05+fw.x,.02,s)*min(1.,.09/fw.x),smoothstep(.05+fw.y,.02,e)*min(1.,.09/fw.y));l=1.-(w?.1:.24)*sm;l*=1.+(h1(vec2(id,floor(y))+sd)-.5)*(w?.05:.16);
  float pd=smoothstep(.55,.75,ns(p*.23+sd*2.));l*=1.-(w?.16:.12)*pd;l*=.88+.24*big;l*=1.-.22*step(.93,h1(floor(p/vec2(1.7,2.3))+sd))*(w?0.:1.);l*=1.+(ns(p*37.)-.5)*.2*smoothstep(.04,.01,f);hB=sm*.004*smoothstep(.06,.02,f);ro=w?.6:.88;
 }else{l=(.8+.4*mix(.5,h1(floor(p/.035)),smoothstep(.04,.012,f)))*(.86+.28*big);hB=h1(floor(p/.035))*.012*smoothstep(.02,.006,f);ro=.95;}
 return vec4(t,l);}`;
// okno v posledním patře starších domů končí pod hlavní římsou (stejně ho kreslí shader): [střed, půlka výšky] v podlaží vysokém rh
const topWin = (cy, hh, rh) => { const y = rh - 1.2; if (cy + hh <= y) return [cy, hh]; const a = Math.min(cy - hh, .5), h = Math.max(.35, (y - a) / 2); return [y - h, h]; };
const SP = [3.1, 2.5, 3, 6, 3.1, 2.6, 5.5, 3.1, 2.7, 3, 5, 1.6];

export class Buildings {
  // own: domy, které celé staví square.js; arc: domy s podloubím, jejichž průčelí (hrana e) staví square.js a boční stěny jsou u chodby seříznuté do výšky hc; bare: domy se střechou ze square.js
  constructor({B, D, C, kd, roofs, cells, bounds, zat, patch, std, tiles, world, U, arcade, mobile}) {
    Object.assign(this, {roofs, zat, patch, std, world, U, cells, mobile}); const b = this.b = {...B}, N = this.N = b.st.length;
    this.own = new Set(); this.arc = new Map(); this.bare = new Set(); b.we = D.we; b.st = D.st; b.fl = D.lv; b.fc = D.fc; for (let i = 0; i < N; i++) { const c = b.fc[i], q = [c >> 16 & 255, c >> 8 & 255, c & 255]; if (Math.max(...q) - Math.min(...q) > 150) b.fc[i] = q.reduce((s, v, k) => s | Math.round(v * .42 + 58) << 16 - 8 * k, c & 0xff000000); }
    // barva v mapě bývá jen slovo („blue“), skutečný nátěr tak nesvítí
    this.canopy = new Map(C.canopies); this.shelters(b); for (const i of this.canopy.keys()) b.base[i] = b.eave[i] - 40;
    [this.X0, this.X1, this.Y0, this.Y1] = bounds; this.shops = new Map(); this.names = C.names; this.kd = kd; this.all = C.shops; this.open = new Uint8Array(2048); C.shops.forEach((s, j) => { s.j = j; (this.shops.get(s[0]) || this.shops.set(s[0], []).get(s[0])).push(s); });
    this.tiles = tiles; this.RP = new Uint32Array(N); this.RI = new Uint32Array(N); this.VI = new Uint32Array(N); this.FI = new Uint32Array(N); this.nW = new Uint32Array(N); this.near = new Map(); let ri = 0, rp = 0, vi = 0, fi = 0;
    for (let i = 0; i < N; i++) {
      this.RI[i] = ri; this.RP[i] = rp; this.VI[i] = vi; this.FI[i] = fi; let e = 0; for (let k = 0; k < b.nr[i]; k++) e += b.rl[ri++]; rp += e; this.nW[i] = e;
      // vysoké paneláky mají rovnou střechu, i když měření výšek ukázalo hrboly (strojovny výtahů)
      if ((b.st[i] & 15) == 2 && b.fl[i] > 4) { b.st[i] |= 16; for (let k = 0; k < b.nv[i]; k++) b.rv[(vi + k) * 3 + 2] = 0; }
      // kůlna vysoká přes patro nebo s podnikem je ve skutečnosti dům: bez prken, s okny; počet podlaží podle výšky
      { const st = b.st[i] & 15, H = (b.eave[i] - b.base[i]) / 100, dc = Math.hypot(b.c[i * 2], b.c[i * 2 + 1]) / 100; if (st == 4 && !this.canopy.has(i)) { const A = this.areaOf(i, rp - e); if (H > 5.5 && (A > 60 || dc < 700) || H > 2.8 && A > 45 && this.shops.has(i)) { b.st[i] += dc < 700 ? -3 : -4; b.fl[i] = Math.max(1, Math.round(H / 3.4)); } } else if (st == 3 && b.fl[i] < 2 && H > 6.5 && this.areaOf(i, rp - e) < 800) b.fl[i] = Math.round(H / 3.5); }
      vi += b.nv[i]; fi += b.nf[i] + b.ng[i];
      const k = this.key(b.c[i * 2] / 100, b.c[i * 2 + 1] / 100); (this.near.get(k) || this.near.set(k, []).get(k)).push(i);
    }
    this.join(); this.colW = new Uint8Array(N * 3); this.colR = new Uint8Array(N * 3); this.chim = []; this.shopV = new Map();
  }
  // místo uvnitř domu vrátí před nejbližší zeď (m metrů od ní), jinak null; dvory domů jsou venku
  outside(x, y, m) {
    const b = this.b; let hit = false; for (let k = 0; k < 4; k++) {
      let to = null; for (let p = -1; p < 2 && !to; p++) for (let q = -1; q < 2 && !to; q++) for (const i of this.near.get(this.key(x + p * 100, y + q * 100)) || []) {
        if (b.base[i] > 0) continue; const X = x - b.c[i * 2] / 100, Y = y - b.c[i * 2 + 1] / 100; let o = this.RP[i], c = false, d = 1e9, at = null;
        for (let r = 0; r < b.nr[i]; r++) { const n = b.rl[this.RI[i] + r]; for (let e = 0; e < n; e++) { const s = (o + e) * 2, t = (o + (e + 1) % n) * 2, ax = b.rp[s] / 100, ay = b.rp[s + 1] / 100, bx = b.rp[t] / 100, by = b.rp[t + 1] / 100; if (ay > Y != by > Y && X < (bx - ax) * (Y - ay) / (by - ay) + ax) c = !c; const L = Math.hypot(bx - ax, by - ay); if (L < .5 || b.we[o + e] & 1) continue; const u = clamp(((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / L / L, 0, 1), px = ax + (bx - ax) * u, py = ay + (by - ay) * u, w = Math.hypot(X - px, Y - py); if (w < d) { d = w; at = [x - X + px + (by - ay) / L * m, y - Y + py - (bx - ax) / L * m]; } } o += n; }
        if (c) { to = at; if (!to) return null; break; }
      }
      if (!to) return hit ? [x, y] : null; hit = true; [x, y] = to;
    }
    return null;
  }
  // čekárny zastávek před nádražím jsou v mapě jako domy, ve skutečnosti otevřené přístřešky na sloupcích
  shelters(b) {
    let r = 0, o = 0; for (let i = 0; i < b.st.length; i++) {
      const x = b.c[i * 2] / 100, y = b.c[i * 2 + 1] / 100, n = b.rl[r];
      if ((Math.abs(x - 970) < 6 && Math.abs(y - 8) < 22 || Math.hypot(x - 977, y + 63) < 4) && (b.st[i] & 15) == 4 && !this.canopy.has(i)) { const ps = []; for (let e = 0; e < n; e++) { const p = j => [b.rp[(o + (j + n) % n) * 2] / 100 * .86, b.rp[(o + (j + n) % n) * 2 + 1] / 100 * .94], [ax, ay] = p(e), [bx, by] = p(e + 1), m = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 5)); if (m > 1) for (let k = 0; k <= m; k++) ps.push(+(x + ax + (bx - ax) * k / m).toFixed(1), +(y + ay + (by - ay) * k / m).toFixed(1)); } b.eave[i] = Math.max(b.eave[i], b.base[i] + 290); this.canopy.set(i, ps); this.roofs.set([150, 154, 156, 2], i * 4); }
      for (let k = 0; k < b.nr[i]; k++) o += b.rl[r++];
    }
  }
  areaOf(i, o) { const p = this.b.rp, n = this.b.rl[this.RI[i]]; let a = 0; for (let e = 0; e < n; e++) { const s = (o + e) * 2, t = (o + (e + 1) % n) * 2; a += p[s] * p[t + 1] - p[t] * p[s + 1]; } return Math.abs(a) / 2e4; }
  key(x, y) { return Math.floor((x + 6000) / 100) * 256 + Math.floor((y + 6000) / 100); }
  // sekce jednoho paneláku nebo řadového bytového domu mají společné semínko: stejné barvy, okna i lodžie
  join() {
    const b = this.b, up = new Map(), pts = new Map(), root = i => { while (up.get(i) != i) i = up.get(i); return i; }; b.seed = b.seed.slice();
    for (let i = 0; i < this.N; i++) { const st = b.st[i] & 15; if (st != 2 && st != 9) continue; up.set(i, i); const n = b.rl[this.RI[i]];
      for (let k = this.RP[i]; k < this.RP[i] + n; k++) { const x = (b.c[i * 2] + b.rp[k * 2]) / 100, y = (b.c[i * 2 + 1] + b.rp[k * 2 + 1]) / 100, X = Math.floor(x), Y = Math.floor(y);
        for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (const [j, u, v] of pts.get((X + p) * 16384 + Y + q) || []) if (j != i && (b.st[j] & 15) == st && Math.abs(b.fl[j] - b.fl[i]) < 2 && Math.hypot(u - x, v - y) < .7) { const a = root(i), c = root(j); if (a != c) up.set(Math.max(a, c), Math.min(a, c)); }
        const t = X * 16384 + Y; (pts.get(t) || pts.set(t, []).get(t)).push([i, x, y]); } }
    for (const i of up.keys()) b.seed[i] = b.seed[root(i)];
  }
  // osa domu: směr nejdelší hrany obrysu
  axis(i) { const b = this.b, o = this.RP[i], n = b.rl[this.RI[i]]; let m = 0, a = 0; for (let e = 0; e < n; e++) { const s = o + e, t = o + (e + 1) % n, x = b.rp[t * 2] - b.rp[s * 2], y = b.rp[t * 2 + 1] - b.rp[s * 2 + 1], l = x * x + y * y; if (l > m) { m = l; a = Math.atan2(y, x); } } return a; }
  // štítová stěna paneláku bez oken
  blind(i, e) { const b = this.b, o = this.RP[i], n = b.rl[this.RI[i]]; if ((b.st[i] & 15) != 2 || b.fl[i] < 5 || e >= n || b.we[o + e] & 3) return false; const s = o + e, t = o + (e + 1) % n, x = (b.rp[t * 2] - b.rp[s * 2]) / 100, y = (b.rp[t * 2 + 1] - b.rp[s * 2 + 1]) / 100, L = Math.hypot(x, y), a = this.axis(i); return L > 5 && L < 15.5 && Math.abs(x * Math.cos(a) + y * Math.sin(a)) < L * .3; }
  style(i) { return this.b.st[i] & 15; }
  // úsek boční stěny, kterým prochází podloubí náměstí: [od, do] v metrech, nebo null
  zone(i, e, L) { const a = this.arc.get(i), n = this.b.rl[this.RI[i]]; return !a || L <= 4 || e >= n ? null : e == (a.e + 1) % n ? [0, 3.7] : e == (a.e - 1 + n) % n ? [L - 3.7, L] : null; }
  // rozdělení výloh na stěně e domu i mezi podniky (bays v shop.js)
  bays(i, e) {
    const c = this.byc ??= new Map(), k = i * 4096 + e; if (c.has(k)) return c.get(k); const b = this.b, st = b.st[i] & 15, sh = this.shops.get(i).filter(q => q[1] == e); let o = this.RP[i], r = this.RI[i], a = e; while (a >= b.rl[r]) { a -= b.rl[r]; o += b.rl[r++]; }
    const s = o + a, t = o + (a + 1) % b.rl[r], L = Math.hypot(b.rp[t * 2] - b.rp[s * 2], b.rp[t * 2 + 1] - b.rp[s * 2 + 1]) / 100, S = sh.map(q => [q[2], q.j, this.kd[q.j]]), Z = this.zone(i, e, L); let v;
    if (!Z) v = bays(L, S, st == 10); else {   // v podloubí výlohy nejsou, podniky se vejdou do zbytku stěny
      const n = Math.max(1, Math.floor(L / 3.4)), w = L / n, off = Array.from({length: n}, (_, j) => Math.min(Z[1], (j + 1) * w) - Math.max(Z[0], j * w) > .3), m = off.filter(q => !q).length, o0 = Math.max(0, off.indexOf(false)) * w, r = m ? bays(m * w, S.map(q => [clamp(q[0] - o0, 0, m * w - .01), q[1], q[2]]), m) : {q: [], span: new Map()}; let j = 0;
      v = {n, w, q: off.map(q => q ? {s: -1, k: 0, pc: 0} : r.q[j++]), span: new Map([...r.span].map(([k, [a, b]]) => [k, [a + o0, b + o0]]))};
    }
    c.set(k, v); return v;
  }
  // předstupující část uličního průčelí starších domů: arkýř v patrech, nebo mělký rizalit přes celou výšku
  // [hrana, první osa, za poslední osou, předsazení, dolní a horní hrana od paty zdi]; okna na ní kreslí tentýž shader
  bump(i) {
    const c = this.bp ??= new Map(); if (c.has(i)) return c.get(i); c.set(i, null); const b = this.b, st = b.st[i] & 15, s8 = b.seed[i] & 255, fl = clamp(b.fl[i] || 1, 1, 60), H = (b.eave[i] - b.base[i]) / 100;
    if (st != 1 && st != 8 || fl < 3 || H < 8 || this.own.has(i) || this.arc.has(i) || this.canopy.has(i)) return null; const n = b.rl[this.RI[i]], o = this.RP[i], g0 = ground(st, fl, H), fh = (H - g0) / (fl - 1); let best = null, bl = 8.5;
    for (let e = 0; e < n; e++) {
      const s = o + e, t = o + (e + 1) % n; if ((b.we[s] & 3) != 2) continue; const L = Math.hypot(b.rp[t * 2] - b.rp[s * 2], b.rp[t * 2 + 1] - b.rp[s * 2 + 1]) / 100; if (L < bl || L > 40) continue;
      const m = Math.floor(L / SP[st]), shop = this.shops.get(i)?.some(q => q[1] == e);
      if (m >= 3 && (st == 8 ? s8 % 4 == 3 : s8 % 9 == 4)) best = [e, m >> 1, (m >> 1) + 1, .7, g0 + .12, g0 + (fl > 3 ? fl - 2 : fl - 1) * fh - (fl > 3 ? 0 : 1)]; else if (m >= 5 && !shop && s8 % 4 % 2 == 0) { const w = m % 2 ? (m > 6 ? 3 : 1) : 2, a = (m - w) / 2; best = [e, a, a + w, .16, 0, H]; } else continue;
      bl = L;
    }
    c.set(i, best); return best;
  }
  async build(progress) {
    const {b, N, X0, X1, Y0, Y1} = this, TW = (X1 - X0) / 16, TH = (Y1 - Y0) / 16, W = 16, grid = new Map(), col = new T.Color(); let tn = 0;
    for (let i = 0; i < N; i++) { if (this.own.has(i)) continue; const t = clamp((b.c[i * 2] / 100 - X0) / TW | 0, 0, 15) + W * clamp((b.c[i * 2 + 1] / 100 - Y0) / TH | 0, 0, 15); (grid.get(t) || grid.set(t, []).get(t)).push(i); }
    for (const t of this.tiles) t.mat = this.material(t.u);
    for (const [tk, ids] of grid) {
      let nv = 0, ni = 0; for (const i of ids) { const r = (b.nf[i] + b.ng[i]) * 3; if (this.arc.has(i)) { nv += 8; ni += 12; } nv += this.nW[i] * 4 + r; ni += this.nW[i] * 6 + r; if (this.canopy.has(i)) { nv += r; ni += r; } if (this.bump(i)) { nv += 20; ni += 30; } for (const e of new Set((this.shops.get(i) || []).map(q => q[1]))) { const k = this.bays(i, e).n - 1; nv += k * 4; ni += k * 6; } }
      const P = new Float32Array(nv * 3), NR = new Int8Array(nv * 4), CL = new Uint8Array(nv * 4), UV = new Int16Array(nv * 4), A = new Uint8Array(nv * 4), IX = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, q = 0;
      const open = [], put = (x, y, z, nx, ny, nz, u, w, l, h, c, a, f) => { P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z; NR[v * 4] = nx * 127; NR[v * 4 + 1] = ny * 127; NR[v * 4 + 2] = nz * 127; CL.set(c, v * 4); UV[v * 4] = Math.round(u * 64); UV[v * 4 + 1] = Math.round(w * 64); UV[v * 4 + 2] = Math.round(l * 64); UV[v * 4 + 3] = Math.round(h * 64); A.set(a, v * 4); A[v * 4 + 3] = f; v++; };
      // stejný vrchol sousedního trojúhelníku střechy se neukládá podruhé
      const same = v0 => { const e = v - 1; for (let j = e - 1, m = Math.max(v0, e - 40); j >= m; j--) if (P[j * 3] == P[e * 3] && P[j * 3 + 2] == P[e * 3 + 2] && P[j * 3 + 1] == P[e * 3 + 1] && NR[j * 4] == NR[e * 4] && NR[j * 4 + 2] == NR[e * 4 + 2] && UV[j * 4] == UV[e * 4] && UV[j * 4 + 1] == UV[e * 4 + 1] && UV[j * 4 + 2] == UV[e * 4 + 2] && A[j * 4 + 3] == A[e * 4 + 3]) { v = e; return j; } return e; };
      for (const i of ids) {
        const cx = b.c[i * 2] / 100, cy = b.c[i * 2 + 1] / 100, z = b.z[i] / 100, base = z + b.base[i] / 100, top = z + b.eave[i] / 100, st = b.st[i] & 15, flat = b.st[i] & 16, sd = b.seed[i], H = top - base;
        const th = Math.hypot(cx + 62, cy + 44) < 27 && st == 1, mon = Math.hypot(cx - 117, cy - 86) < 14;   // radnice, Černá věž
        const pal = PAL[st]; col.setHex(b.fc[i] ? b.fc[i] & 0xffffff : pal[sd % pal.length]); if (th) col.setHex(0xa9c3da); if (mon && !b.fc[i]) col.setHex(0xb9ae9a); calm(col, .5, st == 7 || st == 11 || mon ? .24 : .62); const wc = [col.r * 255, col.g * 255, col.b * 255, 255]; this.colW.set(wc.slice(0, 3), i * 3);
        let rc = b.rc[i] ? b.rc[i] & 0xffffff : flat && st != 1 ? [0x77756f, 0x66676a, 0x8b8880][sd % 3] : ((st == 0 || st == 9) && sd % 7 == 0 ? RDK[sd % 3] : RPAL[(sd >> 3) % 6]); if (st == 6 || st == 7 && !flat || mon) rc = b.rc[i] ? rc : (mon ? 0x9c4a30 : (H < 3 || b.eave[i] > 3000 ? 0x4d6b5e : 0x9a4e34)); const R4 = this.roofs.subarray(i * 4, i * 4 + 4), rk = R4[0] + R4[1] ? !flat && R4[3] > 2 ? 1 : R4[3] : flat ? 3 : 0;
        if (R4[0] + R4[1] && !(st == 1 && this.bare.has(i))) { col.setRGB(R4[0] / 255, R4[1] / 255, R4[2] / 255, T.SRGBColorSpace); for (const k of ['r', 'g', 'b']) col[k] = Math.min(.62, col[k]); } else calm(col.setHex(rc), .44); const rcc = [col.r * 255, col.g * 255, col.b * 255, rk]; this.colR.set(rcc.slice(0, 3), i * 3);
        const ang = st == 2 || !flat ? this.axis(i) : 0, a = [mon || st == 7 ? 7 : st, sd & 255, clamp(b.fl[i] || 1, 1, 60)], sh = this.shops.get(i); let o = this.RP[i], e0 = o; const arc = this.arc.get(i);
        for (let k = 0; k < b.nr[i] && !this.hall?.has(i); k++) {   // stěny velkých budov staví halls.js
          const n = b.rl[this.RI[i] + k];
          for (let e = 0; e < n; e++) {
            const s = o + e, t = o + (e + 1) % n, ax = cx + b.rp[s * 2] / 100, ay = cy + b.rp[s * 2 + 1] / 100, bx = cx + b.rp[t * 2] / 100, by = cy + b.rp[t * 2 + 1] / 100, L = Math.hypot(bx - ax, by - ay), nx = (by - ay) / (L || 1), nz = (bx - ax) / (L || 1);
            const mx = (ax + bx) / 2 - 16, my = (ay + by) / 2 + 22, dd = Math.hypot(mx, my), we = b.we[s];
            const f = st == 1 && dd < 98 && (mx * nx - my * nz) / dd < -.6 && H > 6 ? 2 : this.canopy.has(i) || we & 1 ? 5 : sh && sh.some(q => q[1] == s - e0) ? 6 : we & 2 ? 3 : !k && this.blind(i, e) ? 243 : 0;
            if (arc && !k && e == arc.e) continue; const wall = (u0, u1, h0) => { const s = v, x = u => ax + (bx - ax) * u / L, y = u => -(ay + (by - ay) * u / L); for (const [u, h] of [[u0, h0], [u1, h0], [u1, H], [u0, H]]) put(x(u), base + h, y(u), nx, 0, nz, u, h, L, H, wc, a, f); IX.set([s, s + 1, s + 2, s, s + 2, s + 3], q); q += 6; };
            if (arc && !k && L > 4 && f != 6) { const D = 3.7; if (e == (arc.e + 1) % n) { wall(0, D, arc.hc); wall(D, L, 0); continue; } if (e == (arc.e - 1 + n) % n) { wall(0, L - D, 0); wall(L - D, L, arc.hc); continue; } }
            const s0 = v; if (f == 6) { const B = this.bays(i, s - e0), w = L / B.n, Z = k ? null : this.zone(i, e, L); B.q.forEach((c, j) => { let a0 = j * w, a1 = a0 + w; if (Z) { const p = Math.max(a0, Z[0]), r = Math.min(a1, Z[1]); if (r - p > .01) { const s = v; for (const [u, h] of [[p, arc.hc], [r, arc.hc], [r, H], [p, H]]) put(ax + (bx - ax) * u / L, base + h, -(ay + (by - ay) * u / L), nx, 0, nz, u, h, L, H, wc, a, 250); IX.set([s, s + 1, s + 2, s, s + 2, s + 3], q); q += 6; if (Z[0] > 0) a1 = p; else a0 = r; if (a1 - a0 < .01) return; } } const v0 = v, x = u => ax + (bx - ax) * u / L, y = u => -(ay + (by - ay) * u / L), g = c.s < 0 ? c.gate ? 251 : 250 : code(c.k, c.pc, 0); if (c.s >= 0) open.push([c.s, v, c]); for (const [u, h] of [[a0, 0], [a1, 0], [a1, H], [a0, H]]) put(x(u), base + h, y(u), nx, 0, nz, u, h, L, H, wc, a, g); IX.set([v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3], q); q += 6; }); continue; }
            put(ax, base, -ay, nx, 0, nz, 0, 0, L, H, wc, a, f); put(bx, base, -by, nx, 0, nz, L, 0, L, H, wc, a, f); put(bx, top, -by, nx, 0, nz, L, H, L, H, wc, a, f); put(ax, top, -ay, nx, 0, nz, 0, H, L, H, wc, a, f); IX.set([s0, s0 + 1, s0 + 2, s0, s0 + 2, s0 + 3], q); q += 6;
          }
          o += n;
        }
        const bp = this.bump(i); if (bp) {
          const [e, qa, qb, d, h0, h1] = bp, s = this.RP[i] + e, t = this.RP[i] + (e + 1) % b.rl[this.RI[i]], ax = cx + b.rp[s * 2] / 100, ay = cy + b.rp[s * 2 + 1] / 100, bx = cx + b.rp[t * 2] / 100, by = cy + b.rp[t * 2 + 1] / 100, L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, cw = L / Math.floor(L / SP[st]), in_ = h0 ? .12 : 0, u0 = qa * cw + in_, u1 = qb * cw - in_;
          const side = (n, f, ...c) => { const s = v; for (const [u, g, h] of c) put(ax + ux * u + uy * g, base + h, -(ay + uy * u - ux * g), ...n, f == 4 ? g : u, h, L, H, wc, a, f); IX.set([s, s + 1, s + 2, s, s + 2, s + 3], q); q += 6; };
          side([uy, 0, ux], h0 ? 0 : 3, [u0, d, h0], [u1, d, h0], [u1, d, h1], [u0, d, h1]); side([-ux, 0, uy], 4, [u0, 0, h0], [u0, d, h0], [u0, d, h1], [u0, 0, h1]); side([ux, 0, -uy], 4, [u1, d, h0], [u1, 0, h0], [u1, 0, h1], [u1, d, h1]);
          side([0, 1, 0], 4, [u0, 0, h1], [u0, d, h1], [u1, d, h1], [u1, 0, h1]); side([0, -1, 0], 4, [u0, 0, h0], [u1, 0, h0], [u1, d, h0], [u0, d, h0]);
        }
        if (st == 2 && flat && b.fl[i] > 4) this.chim.push([cx, cy, 1.9, top - .1, top + 2.5, [176, 174, 166], ang]);   // strojovna výtahu
        if (this.bare.has(i)) continue; const F = this.FI[i], V = this.VI[i], nf = b.nf[i];
        if (!flat && (st < 2 || st == 8 || st == 9) && Math.hypot(cx, cy) < 3200 && b.nv[i] >= 6) {
          let mx = 0, at = null; for (let k = 0; k < b.nv[i]; k++) { const w = (V + k) * 3; if (b.rv[w + 2] > mx) { mx = b.rv[w + 2]; at = w; } }
          if (at !== null && mx > 120) {
            const m = b.nv[i] == 6 && b.rv[(V + 4) * 3 + 2] == b.rv[(V + 5) * 3 + 2];
            for (let k = 0; k < (m && (st == 1 || st == 8) ? 2 : 1); k++) {
              const f = (k ? .7 : .22) + (sd % 5) * .06, qx = cx + (m ? lerp(b.rv[(V + 4) * 3], b.rv[(V + 5) * 3], f) : b.rv[at]) / 100, qy = cy + (m ? lerp(b.rv[(V + 4) * 3 + 1], b.rv[(V + 5) * 3 + 1], f) : b.rv[at + 1]) / 100, r = .34 + (sd % 3) * .08;
              this.chim.push([qx, qy, r, top + mx / 100 - .9, top + mx / 100 + .75 + (sd % 4) * .12, [[126, 90, 76], [190, 182, 168], [112, 82, 72], [168, 158, 146], [132, 98, 84]][(sd >> 2) % 5], ang]);
            }
          }
        }
        const v0 = v; for (let f = 0; f < nf + b.ng[i]; f++) {
          const g = []; for (let k = 0; k < 3; k++) { const w = (V + b.ri[(F + f) * 3 + k]) * 3; g.push([cx + b.rv[w] / 100, top + b.rv[w + 2] / 100, -(cy + b.rv[w + 1] / 100)]); }
          const [p, r, s] = g, ux = r[0] - p[0], uy = r[1] - p[1], uz = r[2] - p[2], wx = s[0] - p[0], wy = s[1] - p[1], wz = s[2] - p[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
          const roof = f < nf, h = Math.hypot(nx, nz); let tx = 1, tz = 0; if (h > .02) { tx = nz / h; tz = -nx / h; } const by = h, bx = -nx * ny / (h || 1), bz = -nz * ny / (h || 1);
          const q3 = !roof && b.nv[i] == 6 && g.reduce((m, w) => w[1] > m[1] ? w : m), gx = q3 ? q3[0] : cx, gz = q3 ? q3[2] : -cy, gh = q3 ? top - q3[1] : 0;
          for (const w of g) { const u = (w[0] - cx) * tx + (w[2] + cy) * tz, vv = h > .02 ? (w[0] - cx) * bx + (w[1] - top) * by + (w[2] + cy) * bz : w[2] + cy; if (roof) put(...w, nx, ny, nz, h > .02 ? u : w[0] - cx, vv, flat ? 1 : 0, w[1] - z, rcc, a, 1); else put(...w, nx, ny, nz, (w[0] - gx) * tx + (w[2] - gz) * tz, w[1] - top, gh, H, wc, a, 4); IX[q++] = same(v0); }
          if (this.canopy.has(i)) for (const w of [g[0], g[2], g[1]]) { put(w[0], w[1] - .38, w[2], -nx, -ny, -nz, 0, 0, 0, H, wc, a, 5); IX[q++] = v - 1; }
        }
      }
      const g = new T.BufferGeometry(), m = pack(new T.Mesh(g, this.tiles[tk].mat), P.subarray(0, v * 3), .01); g.setAttribute('normal', new T.BufferAttribute(NR.slice(0, v * 4), 4, true)); g.setAttribute('color', new T.BufferAttribute(CL.slice(0, v * 4), 4, true)); g.setAttribute('buv', new T.BufferAttribute(UV.slice(0, v * 4), 4)); g.setAttribute('inf', new T.BufferAttribute(A.slice(0, v * 4), 4)); g.setIndex(new T.BufferAttribute(IX.slice(0, q), 1));
      freeGeo(g, open.length ? ['inf'] : []); m.castShadow = m.receiveShadow = true; this.world.add(m); for (const [j, v, c] of open) (this.shopV.get(j) || this.shopV.set(j, []).get(j)).push([g.attributes.inf, v, c]); if (++tn % 30 == 0) await progress(tn / grid.size);
    }
    this.chimneys(); await Promise.race([document.fonts?.load('800 34px Overpass', 'Příliš'), new Promise(r => setTimeout(r, 1200))]).catch(() => {}); this.detailInit(); const po = []; for (const [i, q] of this.canopy) if (!this.own.has(i)) for (let k = 0; k < q.length; k += 2) po.push([q[k], q[k + 1], b.eave[i] / 100 - .2, b.z[i] / 100]);
    this.world.add(tiled(po, new T.CylinderGeometry(.12, .12, 1, 8).translate(0, .5, 0), this.std({color: 0x6d7674, roughness: .6}), this.cells, 900, (m, [x, y, h, z]) => m.makeScale(1, h + .3, 1).setPosition(x, z - .3, -y)));
  }
  // podnik j: 0 neznámá doba, 1 otevřeno, 2 zavřeno; mění výlohu, svícení štítu i tabulku na dveřích
  setShop(j, st) {
    if (this.open[j] == st) return; this.open[j] = st; if (this.stT) this.stT.needsUpdate = true;
    for (const [a, v, c] of this.shopV.get(j) || []) { const f = code(c.k, c.pc, st); for (let k = 0; k < 4; k++) a.array[(v + k) * 4 + 3] = f; a.needsUpdate = true; }
  }
  chimneys() {
    const g = new T.BoxGeometry(1, 1, 1), m = new T.InstancedMesh(g, this.patch(this.std({}), {k: 'ch', c: `diffuseColor.rgb*=.75+.3*ns(vW.xy*3.+vW.z);diffuseColor.rgb*=1.-.22*step(.84,fract(vW.y*12.))*smoothstep(.06,.01,fwidth(vW.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85),snow*.35);xE=diffuseColor.rgb*lampL(9.);`}), this.chim.length * 2), M = new T.Matrix4(), V = new T.Vector3(), c = new T.Color();
    this.chim.forEach(([x, y, r, a, b, k, g], i) => { M.makeRotationY(g).scale(V.set(r * 2, b - a, r * 1.5)).setPosition(x, (a + b) / 2, -y); m.setMatrixAt(i * 2, M); m.setColorAt(i * 2, c.setRGB(k[0] / 255, k[1] / 255, k[2] / 255, T.SRGBColorSpace)); M.makeRotationY(g).scale(V.set(r * 2.35, .12, r * 1.85)).setPosition(x, b - .06, -y); m.setMatrixAt(i * 2 + 1, M); m.setColorAt(i * 2 + 1, c.setRGB(.5, .48, .45, T.SRGBColorSpace)); });
    m.castShadow = true; m.frustumCulled = false; this.world.add(m);
  }

  material(u) {
    return this.patch(this.std({vertexColors: true}), {
      k: 'bd', b: 1, u, vd: 'attribute vec4 buv;attribute vec4 inf;varying vec4 vB;flat varying vec4 vI;varying vec3 vG;', v: 'vB=buv*.015625;vI=inf;vG=normal;',
      fd: `varying vec4 vB;flat varying vec4 vI;varying vec3 vG;vec3 xN;const vec3 FR[8]=vec3[8](${FRONTS.map(c => `vec3(${c.map(v => v.toFixed(3))})`)});${SHOP}${WINDOWS}
${ROOFING}
       float bx(vec2 p,vec2 c,vec2 h,vec2 w){vec2 d=smoothstep(h+w,h-w,abs(p-c));return d.x*d.y;}
       float ln(float x,float w,float f){return smoothstep(w+f,w-f*.3,abs(x))*min(1.,w*2.5/f);}
       vec3 acc(float sd){int k=(int(sd+.5)/7)%5;return k==0?vec3(.72,.53,.38):k==1?vec3(.75,.66,.45):k==2?vec3(.53,.6,.51):k==3?vec3(.5,.57,.64):vec3(.58,.41,.36);}
       // pokoj za sklem: průsečík pohledu s kvádrem místnosti; vrací barvu stěny, stropu nebo zadní stěny
       vec3 room(vec2 q,vec2 pv,vec4 b,float dp,float r){vec2 e=vec2(pv.x>0.?b.y:b.x,pv.y>0.?b.w:b.z);vec2 k=(e-q)/(pv+vec2(1e-5));float d=min(dp,min(k.x,k.y));vec2 h=q+pv*d;
        vec3 w=mix(vec3(.62,.56,.47),mix(vec3(.5,.56,.55),vec3(.66,.6,.55),h1(vec2(r,2.))),h1(vec2(r,7.)));
        if(d==k.y)w=pv.y>0.?vec3(.8):vec3(.3,.21,.14);else if(d==dp){float f=step(h.y,b.z+.9+.9*h1(vec2(floor(h.x*1.1),r)))*step(.35,h1(vec2(floor(h.x*1.1),r+3.)));w=mix(w,w*vec3(.42,.34,.3),f);}
        return w*(1.-.5*d/dp);}`,
      n: 'normal=normalize(normal+xN);',
      c: `
 float st=vI.x,sd=vI.y;vec3 c=diffuseColor.rgb;vec2 fw=fwidth(vB.xy)+1e-4;xN=vec3(0.);
 if(vI.w==1.){
  // krytina: barvu má dům z leteckého snímku (roofs.bin), tašky, plech a lepenku kreslí shader
  float mt=floor(vColor.a*255.+.5);vec3 fn=normalize(cross(dFdx(vW),dFdy(vW)));if(mt>2.5&&abs(fn.y)<.35)mt=1.;xR=.93;vec4 rf=roofing(vB.xy,mt,sd,fw,xB,xR);c=rf.rgb*c*rf.w;
  if(mt>2.5){vec3 o=orto(vW);c*=mix(1.,clamp(dot(o,vec3(.3,.55,.15))/max(.02,dot(diffuseColor.rgb,vec3(.3,.55,.15))),.6,1.4),.3);}
  else if(mt!=1.){float ms=smoothstep(.5,.78,ns(vB.xy*.55+sd)*.6+ns(vB.xy*2.7)*.4-vG.z*.12)*h1(vec2(sd,17.));c=mix(c,vec3(.075,.085,.04),ms*.32);}
  xR=mix(xR,mt==1.?.25:.4,wet);
  c*=mix(1.,.75,wet);{float n=ns(vB.xy*.8+sd)*.6+ns(vB.xy*3.1)*.4,s=snow*(vB.z<.5?.9:.97)*smoothstep(0.,.3,snow*1.5-n*.75)*mix(1.,smoothstep(.12,.42,abs(fn.y)+(n-.5)*.2),.9);c=mix(c,vec3(.88,.91,.95),s);xB*=1.-.85*s;xR=mix(xR,.92,s);xS*=1.-s;}xE=c*lampL(vB.w)*.5;
 }else{
  float H=vB.w,L=vB.z,v=vB.y,fl=max(1.,vI.z),far=smoothstep(.06,.25,fw.x);bool gab=vI.w==4.,blind=vI.w>241.&&vI.w<245.,front=vI.w>1.5&&vI.w!=4.&&vI.w!=5.&&!blind,plain=vI.w>245.,shop=vI.w>5.5&&vI.w<241.;int cd=int(vI.w+.5)-6,kd=(cd/3)%13,pc=cd/39;bool shut=shop&&cd%3==2,opn=shop&&cd%3==1;  bool orn=st==1.||st==8.;float g0=orn&&fl>1.5?min(4.3,H/fl*1.2):H/fl,fh=fl>1.5?(H-g0)/(fl-1.):H;
  vec3 V=normalize(vW-cameraPosition),Tn=vec3(vG.z,0.,-vG.x);vec2 pv=vec2(dot(V,Tn),V.y)/max(.09,-dot(V,vG));
  {float mx=max(c.r,max(c.g,c.b)),sa=(mx-min(c.r,min(c.g,c.b)))/max(mx,.01);c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.55,.15))),c,mix(1.25,.78,smoothstep(.2,.75,sa))));}vec3 trim=mix(vec3(.74,.72,.67),c*.98,step(.55,h1(vec2(sd,4.))));vec3 base=c;
  // omítka, zašlé soklové pásmo, stékání pod římsou
  // zateplené a nově natřené domy mají hladkou čistou omítku
  float cl=st==2.?step(h1(vec2(sd,5.)),.72):st==0.||st==9.||st==5.?step(h1(vec2(sd,33.)),.6):orn?.45*step(h1(vec2(sd,33.)),.5):0.;c*=mix(.62+.12*ns(vB.xy*.33+sd),.68,cl*.7);
  if(st!=3.&&st!=10.&&st!=11.){c*=mix(1.,clamp(dot(texture2D(tPla,vec2(vB.x+sd*.37,v)*.31).rgb,vec3(.333))/.62,.6,1.25),(.9-.62*cl)*(1.-smoothstep(.01,.12,max(fw.x,fw.y))));xB=dot(texture2D(tPla,vec2(vB.x+sd*.37,v)*.31).rgb,vec3(.333))*.012*(1.-smoothstep(.006,.05,max(fw.x,fw.y)));}
  // stáří: šmouhy od deště a oprýskaná omítka u části starších domů
  float wn=h1(vec2(sd,31.))*(1.-.7*cl),dry=ns(vec2(vB.x*2.9+sd*3.,v*.5))*smoothstep(.3,.8,ns(vB.xy*.21+sd*5.));c*=1.-.1*wn*smoothstep(.4,.9,dry);
  if(wn>.86&&(st==1.||st==8.)&&fw.x<.2&&length(vW.xz-vec2(16.,22.))>150.){float pe=smoothstep(.015,.0,.66+.13*smoothstep(.6,3.,v)-ns(vec2(vB.x*.55+sd,v*.6))*.7-ns(vec2(vB.x*2.3,v*2.3+sd))*.3);vec3 br=vec3(.42,.27,.2)*(.75+.4*h1(floor(vec2(vB.x*3.6+.5*mod(floor(v*12.),2.),v*12.))));c=mix(c,mix(br,vec3(.5,.46,.4),.35),pe*.5*(1.-smoothstep(.08,.2,fw.x)));xB-=pe*.012;}
  if(!gab){c*=1.-.16*smoothstep(H-1.4,H,v)*ns(vec2(vB.x*3.+sd,v*.3));c*=mix(.78,1.,smoothstep(0.,1.1,v+ns(vW.xz)*.5));}
  // sokl
  if(!gab&&st!=3.&&st!=4.&&st!=11.){float pl=st==0.?.5:.75;float s=smoothstep(pl+fw.y,pl-fw.y,v);float pk=h1(vec2(sd,9.));vec3 pc=mix(vec3(.5,.48,.45),c*.6,step(.62,pk))*(.85+.25*ns(vW.xz*6.+v*7.));
   if(pk<.4&&!orn){float g=mix(.5,h1(floor(vec2(vB.x,v)*220.)),smoothstep(.012,.003,fw.x));pc=(pk<.14?vec3(.3,.25,.21):pk<.28?vec3(.33,.33,.34):vec3(.36,.25,.2))*(.72+.56*g);} // mramorová omítka
   else if(pk>.85&&st==0.){vec2 b=vec2(vB.x/.34+.5*mod(floor(v/.17),2.)+h1(vec2(floor(v/.17),sd))*.4,v/.17);float e=max(smoothstep(.44,.49,abs(fract(b.x)-.5)),smoothstep(.4,.48,abs(fract(b.y)-.5)))*smoothstep(.06,.015,fw.x);pc=mix(vec3(.4,.37,.33)*(.7+.6*h1(floor(b)+sd)),vec3(.22),e);} // kamenný obklad
   s*=shop?0.:1.;c=mix(c,pc,s*.92);c*=1.-.3*ln(v-pl-.02,.018,fw.y);}
  float sp=st==1.?2.5:st==2.?3.:st==3.?6.:st==5.?2.6:st==6.?5.5:st==8.?2.7:st==9.?3.:st==10.?5.:st==11.?1.6:3.1;
  bool has=L>2.3&&st!=4.&&!gab&&vI.w!=5.&&!blind;
  if(st==3.||st==10.){float w=abs(fract(vB.x*2.6)-.5);c*=mix(.86+.2*smoothstep(.16,.3,w),.96,smoothstep(.05,.2,fw.x));}
  if(st==11.){c=mix(c,vec3(.2,.24,.27),.6);}
  // štít paneláku: barevné pole zateplení, nebo spáry panelů
  if(blind){float t=vB.x/L,k=h1(vec2(sd,15.));if(h1(vec2(sd,5.))<.72){float s=k<.35?step(.33,t)*step(t,.67):k<.6?step(floor(t*4.)/4.+.13,v/H):k<.8?step(.55,h1(vec2(floor(t*3.),floor(v/H*4.)+sd))):step(t,.24);c=mix(c,acc(sd)*(.93+.1*ns(vB.xy*.4)),s*.85);if(v<g0)c=mix(c,acc(sd)*.72,.8);}
   else{float w=L/max(1.,floor(L/3.6+.5));c*=.86*(1.-.3*max(ln((abs(fract(vB.x/w)-.5)-.5)*w,.025,fw.x),ln((abs(fract((v-g0)/fh)-.5)-.5)*fh,.025,fw.y)));}}
  // štít rodinného domu: okno do podkroví, u části domů dřevěný obklad
  if(gab&&L<0.&&(st==0.||st==9.||orn)){float rh=-L;vec2 p=vec2(vB.x,v);if(st==0.&&h1(vec2(sd,43.))<.22){float b=fract(vB.x*6.5);c=mix(vec3(.36,.22,.13),vec3(.5,.38,.27),h1(vec2(sd,44.)))*(.88+.16*h1(vec2(floor(vB.x*6.5),sd)))*mix(1.-.5*step(b,.1),.95,far);}
   if(rh>1.7){bool two=rh>3.4&&h1(vec2(sd,45.))<.45;vec2 h=vec2(two?.42:.5,min(.62,rh*.2)),ce=vec2(two?.75:0.,min(1.35,rh*.36));if(two)p.x=abs(p.x);if(rh<2.4)h=vec2(.28);float o=bx(p,ce,h,fw);vec2 e=h-abs(p-ce);float fr=max(smoothstep(.07+fw.x,.07-fw.x,min(e.x,e.y)),two||rh<2.4?0.:ln(p.x,.035,fw.x));vec3 fc=h1(vec2(sd,1.))<.62?vec3(.86):vec3(.3,.17,.09);
    c=mix(c,trim,bx(p,ce,h+.1,fw)*.6);c=mix(c,mix(vec3(.05,.055,.065)+.16*step(.45,h1(vec2(sd,46.)))*(.7+.3*sin(p.x*50.))*step(abs(p.x-ce.x),h.x),fc,fr),o);c*=1.-.45*o*smoothstep(ce.y+h.y-.1,ce.y+h.y,p.y);c=mix(c,vec3(.7),bx(p,ce-vec2(0.,h.y+.04),vec2(h.x+.08,.03),fw));xR=mix(xR,.06,o*(1.-fr));xS=.2*o*(1.-fr);xB*=1.-o;xE+=o*(1.-fr)*step(.72,h1(vec2(sd,47.)))*step(17.,hour)*night*vec3(1.,.7,.4)*.6;}
  }
  if(has){
   float n=max(1.,floor(L/sp)),cw=L/n,ci=floor(vB.x/cw),row=v<g0?0.:min(fl-1.,1.+floor((v-g0)/fh)),y0=row<.5?0.:g0+(row-1.)*fh,rh=row<.5?g0:fh;if(st==6.){row=0.;y0=0.;rh=H;}
   if(plain&&row<.5){n=max(1.,floor(L/3.4));cw=L/n;ci=floor(vB.x/cw);}vec2 p=vec2(vB.x-(ci+.5)*cw,v-y0);float rn=h1(vec2(ci+sd*1.7,row*3.1+sd)),dp=.13;int si=int(sd+.5),ii=int(ci+.5);
   vec2 h=vec2(.52,.78),ce=vec2(0.,rh*.55);float mull=1.,trans=1.;vec3 frm=h1(vec2(sd,1.))<.62?vec3(.86):h1(vec2(sd,1.))<.82?vec3(.3,.17,.09):vec3(.17,.18,.19);bool skip=false;
   if(st==0.){float w=h1(vec2(sd,41.)),y=ce.y+.66;h=w<.35?vec2(.68,.66):w<.58?vec2(.95,.66):w<.76?vec2(.55,.7):w<.88?vec2(.8,.52):vec2(1.1,.6);skip=rn<.1&&row>.5;trans=w>.58&&w<.7?1.:0.;mull=h.x>.6?1.:0.;if(cw<2.*h.x+.7)h.x=max(.5,cw*.5-.35);
    if(rn>.86){h=vec2(.34,.42);mull=0.;}else if(!front&&row<.5&&rn>.6&&rh>2.5){h=vec2(min(1.1,cw*.4),1.04);y=2.2;mull=1.;}ce.y=min(y,rh-.35)-h.y;frm=h1(vec2(sd,1.))<.6?vec3(.84):h1(vec2(sd,1.))<.82?vec3(.33,.19,.1):vec3(.15,.16,.17);}
   if(st==1.){h=vec2(.5,.8);dp=.2;}
   if(st==8.){h=vec2(.52,.95);dp=.2;}
   if(st==9.){h=vec2(.78,.72);trans=0.;}
   if(st==2.){h=vec2(.95,.7);trans=0.;frm=vec3(.85);dp=.12;}
   if(st==3.){h=vec2(cw*.42,.5);ce.y=min(rh*.74,rh-.9);skip=row>.5&&fl<2.5;mull=3.;}
   if(st==5.){h=vec2(cw*.44,min(.85,rh*.32));ce.y=rh*.56;frm=vec3(.55);}
   if(st==6.){h=vec2(.75,H*.27);ce.y=H*.55;dp=.4;}
   if(st==7.){h=vec2(.35,.7);skip=mod(row,2.)<1.||mod(ci,3.)!=1.;dp=.4;}
   if(st==10.){h=vec2(cw*.47,1.35);ce.y=1.5;skip=!(front||shop)||row>.5||mod(ci,3.)>1.5;frm=vec3(.2);dp=.1;}
   if(st==11.){h=vec2(cw*.47,rh*.44);ce.y=rh*.5;frm=vec3(.3);dp=.05;trans=0.;mull=0.;}
   h=min(h,vec2(cw*.46,rh*.45));bool low=false;if(orn&&fl>1.5&&row>fl-1.5&&ce.y+h.y>rh-1.2){low=true;float a=min(ce.y-h.y,.5);h.y=max(.35,(rh-1.2-a)*.5);ce.y=rh-1.2-h.y;}
   // výzdoba podle stylu
   if(st==2.){vec3 ac=acc(sd);
    if(h1(vec2(sd,5.))<.72){float k=h1(vec2(sd,15.)),s;if(k<.35){s=(ii+si)%4==2?1.:0.;if((si/3)%2==0)s=max(s,step(fl-1.5,row));}else if(k<.6)s=step(.55,h1(vec2(floor((ci+mod(sd,2.))*.5),floor(row/3.)+sd)));else if(k<.8)s=max(ii%6==int(min(3.,n-1.))?1.:0.,step(fl-1.5,row)*.6);else s=mod(floor(row*.5)+((ii/3)%2==0?0.:1.),2.)*.55;
     c=mix(c,ac*(.93+.1*ns(vB.xy*.4)),s*.85);if(row<.5)c=mix(c,ac*.72,.8);}
    else{c*=.86;float sm=max(ln(abs(p.x)-cw*.5,.025,fw.x),ln(min(p.y,rh-p.y),.025,fw.y));c*=1.-.3*sm;}
   }
   if(orn){
    float cor=ln(v-g0+.06,.11,fw.y)*step(1.5,fl);
    if(st==8.||(si&3)==1){if(row<.5&&!shop&&vI.w!=2.){vec2 bq=vec2(vB.x/.9+.5*mod(floor(v/.42),2.),v/.42);float jn=max(ln(abs(fract(bq.y+.5)-.5),.05,fw.y/.42),ln(fract(bq.x)-.5,.03,fw.x/.9)*step(.5,h1(vec2(sd,11.))));c*=1.-.16*jn;}}
    if((si&7)<3&&fl>1.5&&row>.5){float pi=smoothstep(.2+fw.x,.2-fw.x,abs(abs(p.x)-cw*.5));c=mix(c,trim,pi*.7);c*=1.-.12*ln(abs(abs(p.x)-cw*.5)-.2,.02,fw.x);}
    if(st==8.&&(si&15)<5&&row>.5){vec2 bq=vec2(vB.x*3.9+.5*mod(floor(v*13.),2.),v*13.),b2=abs(fract(bq)-.5);float nb=smoothstep(.05,.012,fw.x),mo=mix(.2,max(smoothstep(.455,.475,b2.x),smoothstep(.4,.44,b2.y)),nb);vec3 bk=mix(vec3(.45,.24,.175),vec3(.38,.19,.14),ns(vB.xy*.8+sd))*(1.+.26*(h1(floor(bq))-.5)*nb);c=mix(c,mix(bk,vec3(.47,.43,.38),mo*.75),.94);}
    c=mix(c,trim,cor*.85);c*=1.-.25*ln(v-g0+.2,.03,fw.y);
   }
   if(orn&&!gab&&fl>1.5){float dy=v-H+.92;if((si&3)!=2){float de=step(abs(dy),.085)*smoothstep(.2,.26,abs(fract(vB.x*3.4)-.5)+.0);c=mix(c,mix(trim,c*.55,smoothstep(.24,.27,abs(fract(vB.x*3.4)-.5))),step(abs(dy),.085)*(1.-far));}c*=1.-.3*smoothstep(-.35,.1,v-H+.75)*step(v,H-.7);}
   if(st==0.&&fl>1.5&&(si&7)==5&&row>.5)c=mix(c,mix(vec3(.6,.58,.54),acc(sd),.35)*.9,.7);
   if(st==0.&&(si&7)==2&&row<.5)c=mix(c,vec3(.42,.27,.16)*(.8+.35*step(.12,fract(v*6.5))),.8);
   // vchod
   float per=(st==2.||st==9.)?6.:n;bool door=front&&!shop&&vI.w!=2.&&row<.5&&st!=3.&&st!=6.&&st!=7.&&st!=10.&&(plain?vI.w>250.5:mod(ci,per)==min(floor(per*.5),n-1.));
   bool gate=st==3.&&row<.5&&(ii+si)%3==1&&(front||(si&1)==1);
   bool ald=st==2.||st==9.||st==5.;if(door){h=vec2(st==0.?.52:st==11.?.8:ald?min(1.02,cw*.42):.75,min(st==0.?1.08:1.32,g0*.42));ce.y=h.y+.12;dp=.28;skip=false;}
   if(gate){h=vec2(min(2.,cw*.42),min(2.1,g0*.42));ce.y=h.y;dp=.15;skip=false;}
   // garáž v rodinném domě
   bool gar=st==0.&&front&&row<.5&&!door&&n>2.5&&(si&3)==1&&ci==0.;if(gar){h=vec2(min(1.3,cw*.45),1.08);ce.y=1.1;dp=.2;skip=false;}
   // podloubí na náměstí
   if(vI.w==2.&&row<.5){float ac=max(1.,floor(L/4.4)),aw=L/ac;vec2 q=vec2(vB.x-(floor(vB.x/aw)+.5)*aw,v);float r=aw*.36;vec2 q2=q+pv*.7;
    float in_=q.y<2.1?smoothstep(r+fw.x,r-fw.x,abs(q.x)):smoothstep(r+fw.x,r-fw.x,length(vec2(q.x,q.y-2.1)));float i2=q2.y<2.1?step(abs(q2.x),r):step(length(vec2(q2.x,q2.y-2.1)),r);
    c=mix(c,trim,smoothstep(r+.2,r+.16,q.y<2.1?abs(q.x):length(vec2(q.x,q.y-2.1)))*.6);vec3 rm=room(q2,pv,vec4(-aw*.5,aw*.5,0.,3.7),3.6,floor(vB.x/aw)+sd);vec3 deep=rm*vec3(.3,.27,.24);
    c=mix(c,mix(base*.55,deep,i2),in_);xE+=in_*i2*rm*vec3(1.,.66,.36)*night*.5;skip=true;}
   // výloha: nl polí téhož podniku vlevo, nr vpravo, dx osa dveří
   float nl=pc==2||pc==4?1.:pc==5?2.:0.,nr=pc==1||pc==4?1.:pc==3?2.:0.,dx=0.,shw=cw;bool dr=false;
   if(shop&&row<.5&&st!=10.){float sn=max(1.,floor(L/3.4)),sw=L/sn;p.x=vB.x-(floor(vB.x/sw)+.5)*sw;ci=floor(vB.x/sw);rn=h1(vec2(ci+sd,2.));float t=min(2.95,g0*.76);shw=sw;dr=pc==0||pc==2||pc==4;float y1=dr?.1:.5;h=vec2(sw*.42,(t-y1)*.5);ce=vec2(0.,y1+h.y);dp=.16;mull=2.;trans=0.;frm=si%4==3?vec3(.09):FR[(si/4)%8]*1.15;skip=false;dx=pc==4?0.:pc==0?h.x-.62:.62-h.x;ci-=nl;}
   // panelák: schodiště jako svislý pás oken nad vchodem, zapuštěné lodžie (stejné podmínky má cell)
   if(st==2.&&row>.5&&fl>2.5){float sc=min(3.,n-1.);bool stair=front&&mod(ci,6.)==sc,log=(ii+si)%4==2&&si%5!=1&&si%3!=0&&!stair;
    if(stair){h=vec2(.72,rh*.42);ce.y=rh*.5;mull=2.;trans=0.;}
    if(log){vec2 lh=vec2(cw*.47,rh*.5-.09),lc=vec2(0.,rh*.5);float D=1.25,o=bx(p,lc,lh,fw);vec2 q=p+pv*D;vec2 k=(vec2(pv.x>0.?lh.x:-lh.x,pv.y>0.?rh-.09:.09)-p)/(pv+vec2(1e-5));float hd=min(k.x,k.y);vec3 lo;
     if(hd<D){vec2 g=p+pv*hd;lo=base*(k.y<k.x?(pv.y>0.?.42:.36):.56)*(1.-.5*hd/D);if(k.y<k.x&&pv.y<0.)lo=vec3(.2,.19,.18);}
     else{lo=base*.36*mix(1.1,.6,smoothstep(.45,1.,q.y/rh));float gd=0.;vec2 wc=vec2(-lh.x*.32,rh*.56),wh=vec2(lh.x*.5,rh*.24),dc2=vec2(lh.x*.52,rh*.41),dh=vec2(.38,rh*.39);vec2 e1=wh-abs(q-wc),e2=dh-abs(q-dc2);float i1=min(e1.x,e1.y),i2=min(e2.x,e2.y),ie=max(i1,i2);if(ie>0.){lo=vec3(.62);if(ie>.07&&!(i2>i1&&q.y<rh*.3)){float lit=step(1.-evn(hour),h1(vec2(rn,2.)));vec3 cu=vec3(.34,.33,.31)*(.8+.2*sin(q.x*40.));lo=mix(vec3(.05,.06,.07),cu,step(.45,h1(vec2(rn,floor(q.x*2.)))));xE+=o*lit*night*vec3(1.,.72,.42)*.7;xR=mix(xR,.25,o);}}
      if(h1(vec2(rn,12.))>.6&&q.y<rh*.34&&abs(q.x+lh.x*.6)<.3)lo=mix(vec3(.35,.2,.13),vec3(.2,.3,.36),h1(vec2(rn,13.)));}
     if(h1(vec2(rn,14.))<.28&&p.y>1.05){float g=max(ln(fract((p.x+lh.x)/(lh.x*.5)-.5)-.5,.05,fw.x/(lh.x*.5)),max(smoothstep(rh-.2,rh-.16,p.y),smoothstep(1.13,1.09,p.y)));lo=mix(lo*.8+vec3(.03,.034,.038),vec3(.6),g);xR=mix(xR,mix(.06,.5,g),o);xS=.2*o*(1.-g);} // zasklená lodžie
     c=mix(c,lo,o);xB=mix(xB,0.,o);skip=true;}
   }
   if(!skip){
    if(shop&&row<.5&&st!=10.&&si%4!=3)c=mix(c,frm*(.85+.15*ns(vec2(p.x*40.,p.y*2.))),step(p.y,ce.y+h.y+.1));
    // šambrána a nadokenní římsa
    if(orn&&!shop){float fr=bx(p,ce,h+.15,fw);c=mix(c,trim,fr*.9);if((si&1)==0&&row>.5&&row<fl-.5+step(fl,2.5)&&!low){float rm=bx(p,ce+vec2(0.,h.y+.27),vec2(h.x+.24,.07),fw);c=mix(c,trim*1.03,rm);c*=1.-.35*bx(p,ce+vec2(0.,h.y+.16),vec2(h.x+.22,.035),fw);
      if(st==8.&&row<1.5){float tr=smoothstep(fw.y,-fw.y,p.y-(ce.y+h.y+.34)-(h.x+.24-abs(p.x))*.42)*step(ce.y+h.y+.3,p.y)*step(abs(p.x),h.x+.24);c=mix(c,trim,tr);}}}
    else if(!shop&&(st==0.||st==9.)&&(si&3)==2)c=mix(c,trim,bx(p,ce,h+.11,fw)*.7);
    // stékání od rohů parapetu
    if(!shop&&cl<.9&&!door&&!gate&&!gar&&st!=11.&&st!=3.){float dn=ce.y-h.y-p.y,sx=abs(abs(p.x)-h.x-.04);c*=1.-(.06+.2*rn)*smoothstep(.16,.02,sx+.05*ns(vec2(p.y*3.,rn*9.)))*step(0.,dn)*exp(-max(dn,0.)*1.7)*ns(vec2(p.x*14.+rn*7.,p.y*.8))*1.7;}
    float o=bx(p,ce,h,fw);vec2 q=p+pv*dp;float in_=bx(q,ce,h,fw),near=1.-smoothstep(.03,.12,fw.x);
    // ostění: strany ve stínu, parapet světlejší
    vec3 rev=(shop&&row<.5?frm*1.5+.02:base)*(q.y<ce.y-h.y?.85:q.y>ce.y+h.y?.42:.6);c=mix(c,rev,o*(1.-in_));
    float win=o*in_;vec2 e=h-abs(q-ce);
    if(door||gate||gar){
     vec3 wd=gate||gar?mix(vec3(.62,.63,.63),vec3(.36,.24,.16),step(.6,h1(vec2(sd,8.)))):h1(vec2(sd,12.))<.4?vec3(.28,.16,.09):h1(vec2(sd,12.))<.7?vec3(.16,.2,.17):vec3(.62,.62,.6);
     float pn=gate||gar?ln(fract(q.y*2.)-.5,.03,fw.y*2.):max(ln(q.x,.02,fw.x),0.);if(!gate&&!gar){pn=max(pn,ln(abs(abs(q.x)-h.x*.5)-h.x*.3,.015,fw.x)*.6);}
     vec3 dc=wd*(.93+(wd.r>wd.b*1.4?.12:.03)*(ns(vec2(q.x*40.,q.y*2.))-.5))*(1.-.5*pn);float tl=!gate&&!gar?step(ce.y+h.y-.42,q.y)*step(.06,min(e.x,e.y)):0.;
     if(door){float y=q.y-ce.y+h.y,dk=h1(vec2(sd,19.));vec2 a=abs(q-vec2(0.,ce.y));
      if(ald){ // hliníkové nebo plastové dveře se sklem a bočním světlíkem
       wd=dk<.35?vec3(.62):dk<.6?vec3(.2,.21,.22):dk<.8?vec3(.3,.19,.12):vec3(.22,.3,.27);float xs=h.x*.36,x=q.x-xs*.0;float bar=max(max(step(min(e.x,e.y),.06),ln(q.x-xs,.05,fw.x)),max(ln(y-2.12,.045,fw.y),step(y,.24)));bar=max(bar,ln(y-1.02,.05,fw.y)*step(q.x,xs));tl=1.-bar;dc=wd;dc*=1.-.35*ln(q.x-xs+.06,.01,fw.x);if(abs(q.x-xs+.12)<.018&&abs(y-1.1)<.22){dc=vec3(.55);tl=0.;}}
      else{ // kazetové dveře
       float w=orn?h.x*.5:h.x,x=orn?abs(q.x)-w:q.x,z=y<.85?.5:1.45,hz=y<.85?.27:.5;vec2 k=vec2(w*.66,hz)-abs(vec2(x,y-z));float m=min(k.x,k.y);dc=wd*(.95+.1*(ns(vec2(q.x*40.,q.y*2.))-.5));dc*=1.-.42*ln(m,.014,fw.x)-.1*step(.02,m);if(orn)dc*=1.-.6*ln(q.x,.012,fw.x);bool gz=dk>.45&&y>.85&&m>.02;tl=max(gz?1.:0.,orn?step(2.14,y)*step(.06,min(e.x,e.y)):0.);if(abs(q.x-(orn?.09:h.x*.78))<.02&&abs(y-1.05)<.09){dc=vec3(.5,.48,.42);tl=0.;}}
      dc*=1.-.25*smoothstep(.12,.0,y);}dc=mix(dc,mix(vec3(.05,.06,.07),vec3(.17,.17,.16),ald?.35*ns(q*2.+sd):.4),tl);xS=.2*win*tl;c=mix(c,dc,win);xR=mix(xR,mix(.6,.1,tl),win);
     xE+=win*tl*night*vec3(1.,.74,.42)*(ald?.24:(.025+.3*step(.55,h1(vec2(sd,33.))))*(.45+.55*smoothstep(ce.y-h.y,ce.y+h.y,q.y)));   // na chodbě se svítí jen někde
    }else{
     float fr=max(smoothstep(.075+fw.x,.075-fw.x,min(e.x,e.y)),0.);if(mull>.5)fr=max(fr,shop&&row<.5&&st!=10.?max(ln(q.y-ce.y-h.y+.42,.035,fw.y),dr?max(ln(abs(q.x-dx)-.53,.04,fw.x),abs(q.x-dx)<.53?max(ln(abs(q.x-dx)-.46,.045,fw.x)*step(q.y,ce.y+h.y-.42),step(q.y,.3)):step(q.y,.5)):h.x>1.15?ln(q.x,.03,fw.x):0.):mull>2.5?ln(fract(q.x/1.2)-.5,.03,fw.x/1.2):mull>1.5?0.:ln(q.x-ce.x,.045,fw.x));float hb=0.,grl=0.;if(trans>.5)fr=max(fr,ln(q.y-ce.y-h.y*.32,.04,fw.y));fr*=mix(1.,.6,far);
     if(shop&&row<.5&&dr&&st!=10.){vec2 g=p+pv*(dp-.055);float s=pc==2?-1.:1.;hb=ln(g.x-dx+s*.37,.016,fw.x)*step(abs(g.y-1.12),.26);fr=max(fr,hb);}if(shut&&row<.5&&(kd==12||h1(vec2(sd+ci,19.))>.82)){grl=max(ln(fract(q.y/.11)-.5,.1,fw.y/.11),ln(fract(q.x/.34+.5*step(.5,fract(q.y/.22)))-.5,.05,fw.x/.34));fr=max(fr,grl*.85);}
     float ev=evn(hour);if(st==3.||st==5.||st==11.)ev*=.45;if(st==6.||st==7.)ev=0.;if(shop&&row<.5||st==10.)ev=opn?1.:shut?.1:hour>7.&&hour<20.?.97:.35;
     float lit=step(1.-ev,rn);vec3 warm=mix(vec3(1.,.62,.28),vec3(1.,.86,.62),h1(vec2(rn,3.)));if(st==3.||st==5.||st==10.||st==11.||h1(vec2(rn,8.))>.93)warm=vec3(.82,.92,1.);if(shop&&row<.5){warm=kd==1||kd==2||kd==5?vec3(1.,.77,.5):kd==3||kd==4||kd==8||kd==10||kd==11?vec3(.95,.97,1.):vec3(1.,.88,.72);lit=opn?1.:shut?0.:hour>7.&&hour<20.5?1.:step(.7,h1(vec2(sd+ci,23.)));rn=h1(vec2(sd+ci,2.));}
     // za sklem: záclona, závěs, roleta nebo pohled do místnosti
     vec2 r2=q+pv*.12;vec3 rm=near>.01?mix(vec3(.3,.27,.24),room(q,pv,vec4(-cw*.5,cw*.5,0.,rh-.1),3.6,rn*37.+row),near):vec3(.3,.27,.24);float day=1.-night;
     vec3 ins=rm*mix(.02,.16,day),em=rm*warm*lit*1.25;
     if(st!=3.&&st!=6.&&st!=7.&&!(shop&&row<.5)&&st!=10.&&st!=11.){
      float kc=h1(vec2(rn,5.)),fold=.8+.2*sin(r2.x*46.+ns(vec2(r2.x*7.,rn*30.))*5.)*near;
      if(kc<.5){float lace=smoothstep(ce.y-h.y+.02,ce.y-h.y+.12,r2.y+.05*sin(r2.x*20.))*(kc<.2?step(r2.y,ce.y+h.y*.3):1.);ins=mix(ins,vec3(.5,.5,.48)*fold*mix(.12,.62,day),lace*.72);em=mix(em,warm*lit*fold*.62,lace*.7);}
      if(kc>.3&&kc<.75){float cu=smoothstep(h.x*.62-.02,h.x*.62+.05,abs(r2.x-ce.x));vec3 cc=mix(vec3(.55,.42,.28),mix(vec3(.4,.2,.17),vec3(.3,.38,.42),h1(vec2(rn,6.))),h1(vec2(rn,9.)));ins=mix(ins,cc*fold*mix(.05,.42,day),cu);em=mix(em,cc*warm*lit*fold*.55,cu);}
      if(kc>.84){float bl=step(ce.y+h.y-2.*h.y*(.3+.7*h1(vec2(rn,4.))),r2.y);vec3 bc=vec3(.66,.64,.6)*(.8+.2*step(.3,fract(r2.y*22.))*near);ins=mix(ins,bc*mix(.1,.6,day),bl);em*=1.-.85*bl;}
     }
     vec3 rfl=vec3(0.);float skyR=1.;if(shop&&row<.5){float c3=st==10.?mod(ci,3.):0.,x0=st==10.?-(c3+.5)*cw:-(nl+.5)*shw+.1,x1=st==10.?(2.5-c3)*cw:(nr+.5)*shw-.1;vec3 si=fw.x>.25?vec3(.36,.32,.27):shopI(q,pv,x0,x1,g0-.25,(st==10.?floor(ci/3.):ci)*7.+sd,max(fw.x,fw.y)*1.2,kd,dr?vec2(dx,.5):vec2(1e3,0.));
      float cs=clamp(-dot(V,vG),0.,1.),fz=.09+.91*pow(1.-cs,5.);vec4 rs=shRef(reflect(V,vG),vG,Tn,v,sd,night,hour);rfl=rs.rgb*rs.w*fz;skyR=1.-rs.w;si*=1.-fz;ins=si*.05;xE+=win*(1.-fr)*(si*mix(warm,vec3(1.),.45)*(opn||!shut&&lit>.5?.8:.2)*day+rfl);em=si*warm*(shut?.05:lit>.5?.8:.05);if(hb>0.)frm=mix(frm,vec3(.4,.4,.39),hb);if(grl>0.)frm=mix(frm,vec3(.3,.31,.32),step(fr,grl*.86));}
     float gl=win*(1.-fr);c=mix(c,mix(ins,frm,fr),win);xR=mix(xR,mix(.05,mix(.45,.25,hb),fr),win);xS=.2*gl*skyR;xB*=1.-win;
     xE+=gl*em*night*(shop&&row<.5?1.1*(.6+.6*h1(vec2(rn,1.))):.3+1.05*h1(vec2(rn,1.))*h1(vec2(rn,16.)));xN+=(vec3(h1(vec2(rn,21.)),h1(vec2(rn,22.)),h1(vec2(rn,23.)))-.5)*.035*gl;
     float sill=bx(p,ce-vec2(0.,h.y+.05),vec2(h.x+.09,.035),fw);if(st!=3.&&st<9.5&&!shop){c=mix(c,vec3(.72,.71,.69),sill*.9);c*=1.-.3*bx(p,ce-vec2(0.,h.y+.13),vec2(h.x+.07,.04),fw);float dr=smoothstep(h.x+.1,h.x-.2,abs(p.x-ce.x))*smoothstep(1.3,0.,ce.y-h.y-.2-p.y)*step(p.y,ce.y-h.y-.2);c*=1.-.16*dr*smoothstep(.35,.9,ns(vec2(vB.x*9.,sd)))*wn;}
    }
   }
  }
  if(st==4.&&!gab){if(sd<110.){c=mix(vec3(.42,.3,.2),vec3(.5,.45,.38),h1(vec2(sd,2.)))*(.75+.3*step(.08,fract(vB.x*5.))*(.7+.5*h1(vec2(floor(vB.x*5.),sd))));}if(front&&L>2.2&&L<9.){float n=max(1.,floor(L/3.)),w=L/n;vec2 p=vec2(vB.x-(floor(vB.x/w)+.5)*w,v);float d=bx(p,vec2(0.,1.05),vec2(min(1.2,w*.42),1.05),fw);c=mix(c,mix(vec3(.5,.51,.5),vec3(.34,.24,.17),h1(vec2(floor(vB.x/w),sd)))*(.82+.25*step(.1,fract(v*4.))),d);}}
  c=mix(c,vec3(.88,.91,.95),snow*.2*ns(vec2(vB.x*2.,v*2.))*step(v,.35));xE+=c*(lampL(v)*1.15+floodL());}
 // z dálky: domy se od sebe liší jasem a u země jsou v ulici tmavší, jinak splynou v bílou plochu
 {float dk=smoothstep(140.,900.,distance(vW,cameraPosition));if(dk>0.){float a=vI.w==1.?.84+.24*h1(vec2(sd,51.)):(.66+.24*h1(vec2(sd,52.)))*mix(.7,1.06,smoothstep(-.1,.85,vB.y/max(vB.w,3.)));c*=mix(1.,a,dk);}}
 diffuseColor.rgb=c;`
    });
  }

  // ---------- prostorové detaily jen v okolí kamery
  detailInit() {
    this.live = new Map(); this.queue = []; this.dm = this.patch(this.std({vertexColors: true, side: T.DoubleSide}), {k: 'dt', u: this.tiles[0].u0, vd: 'attribute float sz;varying float vZ;', v: 'vZ=sz;', fd: 'varying float vZ;', c: 'if(vZ>2.5)diffuseColor.rgb=mix(diffuseColor.rgb*.95,vec3(.88,.91,.95),snow*.8);else if(vZ>1.5){diffuseColor.rgb*=.85+.2*step(.5,fract(vW.x*1.3+vW.z*1.3));}diffuseColor.rgb*=.92+.12*ns(vW.xz*2.+vW.y);if(snow>.01&&vZ<=2.5){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.91,.95),snow*.92*smoothstep(.6,.88,n.y));}xE=diffuseColor.rgb*lampL(3.)*1.1;xR=vZ>.5?.45:.85;'});
    // nápisy: jednobarevné masky ve čtyřech kanálech jedné textury, hranu písmen dopočítá shader, takže jsou zblízka ostré; barvy jsou v bodech sítě
    const W = 2048, ks = this.mobile ? .75 : 1, A = this.at = new Map(), rows = [[46, 34, new Set(this.names)], [32, 23, new Set(['OTEVŘENO', 'ZAVŘENO', 'Otevírací doba'])]]; this.hrs = this.all.map(s => s[5] ? hoursTable(s[5]) : null); for (const h of this.hrs) for (const q of h || []) q.forEach(v => rows[1][2].add(v));
    const cv = document.createElement('canvas'), c = cv.getContext('2d', {willReadFrequently: true}), font = f => `800 ${f}px Overpass,system-ui,sans-serif`, L = []; cv.width = 8; let y = 0; for (const [h, f, S] of rows) { c.font = font(f); let x = 0; for (const s of S) { const w = Math.min(W, Math.ceil(c.measureText(s).width) + 12); if (x + w > W) { x = 0; y += h; } L.push([s, x, y, w, h, f]); x += w; } y += h; }
    const H = Math.ceil(y / 4 / 92 + .6) * 92, w = W * ks, h = H * ks, out = new Uint8Array(w * h * 4); cv.width = w; cv.height = h; c.textBaseline = 'middle'; let p = 0, y0 = 0; const PG = [[], [], [], []];
    for (const q of L) { if (q[2] + q[4] - y0 > H && p < 3) { y0 = q[2]; p++; } PG[p].push(q); A.set(q[0] + (q[4] == 46 ? '' : '\n'), [q[1], q[2] - y0, q[3], q[4], p]); }
    for (p = 0; p < 4; p++) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.scale(ks, ks); c.fillStyle = '#fff'; let yp = PG[p].length ? PG[p][0][2] : 0; for (const [s, x, y, , rh, f] of PG[p]) { c.font = font(f); c.fillText(s, x + 6, y - yp + rh / 2 + f * .06); }
      const d = c.getImageData(0, 0, w, h).data; for (let j = 1; j < h - 1; j++) for (let k = (j * w + 1) * 4, e = k + (w - 2) * 4, r = w * 4; k < e; k += 4) { const m = d[k]; out[k + p] = m == d[k - 4] && m == d[k + 4] && m == d[k - r] && m == d[k + r] ? m : (4 * m + 2 * (d[k - 4] + d[k + 4] + d[k - r] + d[k + r]) + d[k - r - 4] + d[k - r + 4] + d[k + r - 4] + d[k + r + 4]) >> 4; } }
    cv.width = cv.height = 1; const t = new T.DataTexture(out, w, h); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; this.stT = new T.DataTexture(this.open, 64, 32, T.RedFormat); this.stT.needsUpdate = true;
    // barvy štítu: u řetězců jejich obvyklé barvy (ne loga), jinak podle jména
    const lin = h => { const q = new T.Color(h); return [q.r, q.g, q.b]; }, BR = {albert: ['#fff', '#0a4ea2'], lidl: ['#0050aa', '#ffe500'], billa: ['#ffd400', '#d5202a'], penny: ['#cd1719', '#fff'], kaufland: ['#e10915', '#fff'], tesco: ['#fff', '#d6222a'], žabka: ['#3f8f2e', '#fff'], dm: ['#fff', '#2b2d7c'], rossmann: ['#d4111b', '#fff'], teta: ['#e4007c', '#fff'], mcdonald: ['#264f36', '#ffc72c'], 'česká spoř': ['#1f5cb4', '#fff'], čsob: ['#003366', '#fff'], komerční: ['#111', '#fff'], pepco: ['#fff', '#1d4f9f'], kfc: ['#e4002b', '#fff']}, BG = [['#e9e3d4', '#3a2a20'], ['#23352c', '#f0e3b8'], ['#5a1f1c', '#f6ead2'], ['#1e2a3a', '#f2f2ee'], ['#dcdad4', '#20303f'], ['#2a2a2a', '#f4d58a'], ['#e6e6e4', '#a3202a'], ['#3c4a4e', '#f4f1e6'], ['#6b5236', '#f7ecd6'], ['#17181a', '#ffffff']];
    this.sc = this.names.map(s => { const k = s.toLowerCase(), b = Object.entries(BR).find(e => k.startsWith(e[0]) && !/\p{L}/u.test(k[e[0].length] || '') || e[0].length > 5 && k.startsWith(e[0])); return (b ? b[1] : BG[(s.length * 7 + s.charCodeAt(0) * 3 + s.charCodeAt(s.length >> 1)) % BG.length]).map(lin); });
    // m: 0 malovaný a nasvícený shora, 1 svítící písmena, 2 svítící skříň, 3 papír, 4 jen při otevřeno, 5 jen při zavřeno; sb.w = hloubka za rovinou zdi (cm), bod se posune po paprsku před zeď
    this.sm = this.patch(this.std({side: T.DoubleSide, roughness: .5}), {k: 'sg', u2: {sgT: {value: t}, sgO: {value: this.stT}, sgS: {value: new T.Vector2(w, h)}}, vd: 'attribute vec4 sq,sf,sb;uniform sampler2D sgO;uniform vec2 sgS;varying vec2 vQ;flat varying vec4 vC;flat varying vec3 vF,vD;flat varying vec2 vM;',
      v: `vQ=sq.xy*${ks.toFixed(2)}/sgS;vC=vec4(equal(vec4(sf.w),vec4(0.,1.,2.,3.)));vF=sf.rgb/255.;vD=sb.rgb/255.;{float id=mod(sq.w,2048.),op=floor(texelFetch(sgO,ivec2(int(mod(id,64.)),int(id/64.)),0).r*255.+.5);vM=vec2(floor(sq.w/2048.),op);if(vM.x>3.5&&vM.x!=op+3.)transformed=vec3(0.);else if(sb.w>0.){vec3 w=(modelMatrix*vec4(transformed,1.)).xyz,c=cameraPosition-w;float dn=dot(c,normal);if(dn<=0.)transformed=vec3(0.);else transformed+=c*clamp((sb.w*.01+.008+sq.z*.001)/max(.02,dn),0.,.9)/modelMatrix[0][0];}}`,
      fd: 'uniform sampler2D sgT;uniform vec2 sgS;varying vec2 vQ;flat varying vec4 vC;flat varying vec3 vF,vD;flat varying vec2 vM;',
      c: `float m=dot(texture2D(sgT,vQ),vC);vec2 s=fwidth(vQ)*sgS;float px=max(s.x,s.y),a=mix(clamp((m-.47)/max(fwidth(m),.004)*.8+.5,0.,1.),m,smoothstep(.7,1.6,px));vec3 bg=vD;float k=.92+.12*ns(vW.xz*2.+vW.y);if(vM.x<2.5)bg*=k;diffuseColor.rgb=mix(bg,vF,a);xR=.45;
 float on=hour>6.&&hour<22.5?(vM.y==2.?.3:1.):vM.y==1.?1.:.1;vec3 c=diffuseColor.rgb;xE=c*lampL(2.)*1.1+night*(vM.x<.5?c*vec3(1.,.84,.62)*.55*on:vM.x<1.5?(vF*a*.85+bg*.12)*on:vM.x<2.5?c*.85*on:c*(vM.y==1.?.5:.05));`});
  }
  // drží detaily pro buňky 100 m do vzdálenosti reach; nové buňky staví po kouscích work()
  update(x, y, reach, all) {
    this.queue.length = 0; const want = new Set(), R = Math.ceil(reach / 100);
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const px = (Math.floor(x / 100) + i + .5) * 100, py = (Math.floor(y / 100) + j + .5) * 100, d = Math.hypot(px - x, py - y); if (d < reach + 50) { const k = this.key(px, py); want.add(k); if (!this.live.has(k) && this.near.has(k)) this.queue.push([d, k]); } }
    for (const [k, m] of this.live) if (!want.has(k) && (this.live.size > (this.mobile ? 18 : 90) || reach < 60)) { for (const g of m) { this.world.remove(g); g.geometry.dispose(); } this.live.delete(k); } else for (const g of m) g.visible = want.has(k);
    this.queue.sort((a, b) => a[0] - b[0]); return all ? this.work(1e9) : 0;
  }
  // rozestavěná buňka: pracuje nejdéle ms, vrátí počet hotových
  work(ms) {
    const t = performance.now(); let made = 0;
    do {
      if (!this.job) { let q; do q = this.queue.shift(); while (q && this.live.has(q[1])); if (!q) break; this.job = [q[1], this.cell(q[1])]; }
      const r = this.job[1].next(); if (r.done) { this.live.set(this.job[0], r.value); this.job = null; made++; }
    } while (performance.now() - t < ms); return made;
  }
  // zápraží rodinného domu: rovná deska, stříška s taškami na vzpěrách nebo sklo; schránka a světlo u dveří
  porch(s8, uc, base, w, quad, tri, box, nn, tn, trim, rc, cw) {
    const k = s8 % 5, a = Math.min(.95, cw * .46), y = base + 2.4, wood = [.24, .14, .08];
    if (k < 2) { const p = [w(uc - a, 1.05, y), w(uc + a, 1.05, y), w(uc + a, .02, y + .5), w(uc - a, .02, y + .5)]; quad(...p, [nn[0] * .43, .9, nn[2] * .43], rc, 3); box(uc - a, uc + a, .99, 1.05, y - .1, y + .01, wood); tri(w(uc - a, .02, y), p[0], p[3], tn.map(v => -v), wood, 0); tri(p[1], w(uc + a, .02, y), p[2], tn, wood, 0); for (const s of [-1, 1]) { const x = uc + s * (a - .07); box(x - .04, x + .04, 0, .07, y - .75, y, wood); quad(w(x, .05, y - .7), w(x, .95, y - .08), w(x, .95, y), w(x, .05, y - .55), tn, wood); } }
    else if (k == 2) { box(uc - a, uc + a, 0, 1.05, y, y + .13, [.6, .59, .57]); box(uc - a - .02, uc + a + .02, 0, 1.07, y + .1, y + .15, [.4, .42, .43], 1); }
    else if (k == 3) { box(uc - .8, uc + .8, .02, .95, y, y + .025, [.35, .42, .43], 1); for (const s of [-1, 1]) box(uc + s * .6 - .015, uc + s * .6 + .015, 0, .9, y + .03, y + .055, [.4, .41, .42], 1); }
    if (cw > 1.7) { box(uc + .68, uc + .98, 0, .1, base + 1.05, base + 1.4, s8 % 2 ? [.12, .13, .14] : [.45, .46, .46], 1); box(uc - .8, uc - .68, 0, .12, base + 1.85, base + 2.08, [.14, .14, .14], 1); }
  }
  // střecha zblízka: přesah a lemování štítu, komín na okraji města, odvětrání, anténa a jednotky na ploché střeše
  top(i, {quad, tri, s8, st, flat, fl, cx, cy, top, H, rc, trim, gut, area}) {
    if (this.bare.has(i) || st == 6 || st == 7 || st == 4) return; const b = this.b, o = this.RP[i], n = b.rl[this.RI[i]], g = this.axis(i), X = Math.cos(g), Y = Math.sin(g), at = (u, v) => [cx + X * u - Y * v, cy + Y * u + X * v];
    const blk = (u, v, hu, hv, y0, y1, c, z = 1) => { const q = [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]].map(([p, r]) => at(u + p, v + r)), P = (k, y) => [q[k & 3][0], y, -q[k & 3][1]]; for (let k = 0; k < 4; k++) { const s = k % 2 ? (k == 1 ? [X, Y] : [-X, -Y]) : k ? [-Y, X] : [Y, -X]; quad(P(k, y0), P(k + 1, y0), P(k + 1, y1), P(k, y1), [s[0], 0, -s[1]], c, z); } quad(P(0, y1), P(1, y1), P(2, y1), P(3, y1), [0, 1, 0], c, z); };
    if (!flat) {
      if (b.nv[i] != 6 || st > 1 && st != 9 && st != 8) return; const V = this.VI[i] * 3, r = k => [cx + b.rv[V + k * 3] / 100, cy + b.rv[V + k * 3 + 1] / 100, b.rv[V + k * 3 + 2] / 100], R = [0, 1, 2, 3, 4, 5].map(r), rh = R[4][2]; if (rh < 1) return;
      if (Math.hypot(cx, cy) >= 3200 && s8 % 6) { const f = .25 + s8 % 5 * .1, [x, y] = [R[4][0] + (R[5][0] - R[4][0]) * f, R[4][1] + (R[5][1] - R[4][1]) * f], u = (x - cx) * X + (y - cy) * Y, v = (y - cy) * X - (x - cx) * Y; blk(u, v, .32, .24, top + rh - .7, top + rh + .7, s8 % 2 ? [.2, .105, .075] : [.5, .47, .41], 0); blk(u, v, .38, .3, top + rh + .6, top + rh + .7, [.3, .29, .27], 0); }
      if (st == 1 || st == 8) return;
      for (const [p, q, c] of [[R[0], R[3], R[4]], [R[1], R[2], R[5]]]) {
        const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (Math.hypot(c[0] - mx, c[1] - my) > .4) continue; let on = true;   // valba nebo soused u štítu
        for (let e = 0; e < n; e++) { const s = (o + e) * 2, t = (o + (e + 1) % n) * 2; if (b.we[o + e] & 1 && Math.hypot(cx + (b.rp[s] + b.rp[t]) / 200 - mx, cy + (b.rp[s + 1] + b.rp[t + 1]) / 200 - my) < 1.5) on = false; } if (!on) continue;
        const d = c === R[4] ? [R[4][0] - R[5][0], R[4][1] - R[5][1]] : [R[5][0] - R[4][0], R[5][1] - R[4][1]], l = Math.hypot(...d) || 1, ex = d[0] / l * .32, ey = d[1] / l * .32, fc = st == 0 && s8 % 3 ? [.24, .15, .09] : trim, A = (w, k, h) => [w[0] + ex * k, top + w[2] + h, -(w[1] + ey * k)];
        for (const w of [p, q]) { const sx = w[0] - mx, sy = w[1] - my, sl = Math.hypot(sx, sy) || 1, k = rh / sl, m = Math.hypot(1, k), nr = [sx / sl * k / m, 1 / m, -sy / sl * k / m], w2 = [w[0] + sx / sl * .5, w[1] + sy / sl * .5, -.5 * k]; quad(A(w2, 0, .07), A(w2, 1, .07), A(c, 1, .07), A(c, 0, .07), nr, rc, 3); quad(A(w2, 1, -.13), A(c, 1, -.13), A(c, 1, .07), A(w2, 1, .07), [ex / .32, 0, -ey / .32], fc); quad(A(w2, 0, -.05), A(c, 0, -.05), A(c, 1, -.12), A(w2, 1, -.12), nr.map(v => -v), fc); }
      }
      return;
    }
    if (Math.abs(area) < 120) return; let hu = 0, hv = 0; const pl = []; for (let e = 0; e < n; e++) { const x = b.rp[(o + e) * 2] / 100, y = b.rp[(o + e) * 2 + 1] / 100, u = x * X + y * Y, v = y * X - x * Y; pl.push([u, v]); hu = Math.max(hu, Math.abs(u)); hv = Math.max(hv, Math.abs(v)); }
    const ins = (u, v) => { let r = false; for (let k = 0, j = n - 1; k < n; j = k++) if (pl[k][1] > v != pl[j][1] > v && u < (pl[j][0] - pl[k][0]) * (v - pl[k][1]) / (pl[j][1] - pl[k][1]) + pl[k][0]) r = !r; return r; }, ok = (u, v, m) => ins(u - m, v - m) && ins(u + m, v - m) && ins(u - m, v + m) && ins(u + m, v + m), y = top, zi = [.42, .44, .45];
    const step = st == 3 || st == 10 ? 11 : 6, big = st == 3 || st == 10; let c = 0; for (let u = -hu + 2.5; u < hu; u += step) for (let v = big ? -hv + 5 : -1.7; v < (big ? hv : 2); v += big ? step : 3.4) { if (!ok(u, v, 1.3) || ++c > (this.mobile ? 8 : 40) || Math.abs(u) < 2.6 && st == 2 && fl > 4) continue; const h = (c * 7 + s8) % 5;
      if (big) { if (h < 3) { blk(u, v, .6, 1.25, y, y + .32, [.55, .56, .56]); blk(u, v, .5, 1.15, y + .32, y + .42, [.62, .68, .7]); } else if (h == 3) { blk(u, v, 1.1, .75, y + .15, y + 1.35, [.5, .51, .5]); blk(u + .3, v, .55, .55, y + 1.35, y + 1.45, [.1, .1, .1]); } }
      else if (h < 3) { blk(u, v, .3, .3, y, y + .55, [.42, .41, .39]); blk(u, v, .4, .4, y + .62, y + .68, zi); } else if (h == 3) blk(u, v, .07, .07, y, y + .7, zi); else if (st != 2) blk(u, v, .45, .2, y + .12, y + .8, [.6, .6, .58]); }
    if (!big && fl > 2) { const u = s8 % 2 ? 3.4 : -3.4; if (ok(u, .4, .3)) { const hh = st == 2 ? 3.4 : 2.2; blk(u, .4, .025, .025, y, y + hh, zi); for (let k = 0; k < 4; k++) blk(u, .4, .5 - k * .07, .012, y + hh - .15 - k * .28, y + hh - .125 - k * .28, zi); } }
  }
  // společná pole pro stavbu detailů: polohy, normály s druhem (sz) a barvy
  room() { const o = this.buf, m = o ? o.n * 2 : 32768, s = {n: m, P: new Float32Array(m * 3), N: new Int8Array(m * 4), C: new Uint8Array(m * 4).fill(255)}; if (o) for (const k of ['P', 'N', 'C']) s[k].set(o[k]); return this.buf = s; }
  *cell(k) {
    let F = this.buf || this.room(), nv = 0; const sP = [], sU = [], sN = [], sF = [], sB = [], b = this.b;
    const vert = (p, n, col, z) => { const i = nv * 3, j = nv++ * 4, {P, N, C} = F; P[i] = p[0]; P[i + 1] = p[1]; P[i + 2] = p[2]; for (let k = 0; k < 3; k++) { N[j + k] = Math.max(-127, Math.min(127, n[k] * 127)); C[j + k] = Math.min(255, col[k] * 255 + .5); } N[j + 3] = z; };
    const tri = (a, q, c, n, col, z) => { if (nv + 3 > F.n) F = this.room(); vert(a, n, col, z); vert(q, n, col, z); vert(c, n, col, z); };
    const quad = (a, q, c, d, n, col, z = 0) => { tri(a, q, c, n, col, z); tri(a, c, d, n, col, z); };
    for (const i of this.near.get(k)) {
      // lm: dům podle fotografií, odsud jen štíty podniků
      yield; const lm = this.own.has(i) && this.lm?.has(i) && this.shops.has(i); if (this.own.has(i) && !lm || this.hall?.has(i)) continue; const st = b.st[i] & 15, flat = b.st[i] & 16, sd = b.seed[i], s8 = sd & 255, cx = b.c[i * 2] / 100, cy = b.c[i * 2 + 1] / 100, z = b.z[i] / 100, base = z + b.base[i] / 100, top = z + b.eave[i] / 100, H = top - base, fl = clamp(b.fl[i] || 1, 1, 60); if (H < 2 || b.base[i] > 100 && H < 3) continue;
      const wc = [...this.colW.subarray(i * 3, i * 3 + 3)].map(v => v / 255), rc = [...this.colR.subarray(i * 3, i * 3 + 3)].map(v => v / 255), orn = st == 1 || st == 8, trim = orn ? wc.map(v => Math.min(.75, v * .46 + .33)) : wc.map(v => v * .95), zinc = [.42, .44, .45], cop = [.33, .2, .13], gut = s8 % 3 ? zinc : cop, g0 = ground(st, fl, H), fh = fl > 1 ? (H - g0) / (fl - 1) : H;
      const n = b.rl[this.RI[i]], o = this.RP[i], pt = j => [cx + b.rp[(o + (j + n) % n) * 2] / 100, cy + b.rp[(o + (j + n) % n) * 2 + 1] / 100], sh = this.shops.get(i);
      let area = 0; for (let e = 0; e < n; e++) { const p = pt(e), q = pt(e + 1); area += p[0] * q[1] - q[0] * p[1]; } if (Math.abs(area) < 50 && st == 4 || this.canopy.has(i)) continue;
      for (let e = 0; e < n; e++) {
        const we = b.we[o + e], [ax, ay] = pt(e), [bx, by] = pt(e + 1), L = Math.hypot(bx - ax, by - ay); if (L < .4) continue; const ux = (bx - ax) / L, uy = (by - ay) / L, nx = uy, ny = -ux, nn = [nx, 0, -ny];
        // bod na stěně: u podél, d od stěny, h výška
        let dz = 0; const w = (u, d, h) => [ax + ux * u + nx * (d + dz), h, -(ay + uy * u + ny * (d + dz))], tn = [ux, 0, -uy];
        const box = (u0, u1, d0, d1, h0, h1, col, zz = 0) => {
          quad(w(u0, d1, h0), w(u1, d1, h0), w(u1, d1, h1), w(u0, d1, h1), nn, col, zz); quad(w(u0, d0, h1), w(u0, d1, h1), w(u1, d1, h1), w(u1, d0, h1), [0, 1, 0], col, zz); quad(w(u0, d0, h0), w(u1, d0, h0), w(u1, d1, h0), w(u0, d1, h0), [0, -1, 0], col.map(v => v * .8), zz);
          quad(w(u0, d0, h0), w(u0, d1, h0), w(u0, d1, h1), w(u0, d0, h1), tn.map(v => -v), col, zz); quad(w(u1, d0, h0), w(u1, d0, h1), w(u1, d1, h1), w(u1, d1, h0), tn, col, zz);
        };
        // vystupující deska s obrysem c (body [u, h] proti směru hodin)
        const cut = (c, d, col) => { for (let k = 1; k < c.length - 1; k++) tri(w(c[0][0], d, c[0][1]), w(c[k][0], d, c[k][1]), w(c[k + 1][0], d, c[k + 1][1]), nn, col, 0); c.forEach(([u, h], k) => { const [u2, h2] = c[(k + 1) % c.length], l = Math.hypot(u2 - u, h2 - h) || 1, s = (h2 - h) / l, y = (u - u2) / l; quad(w(u, 0, h), w(u2, 0, h2), w(u2, d, h2), w(u, d, h), [ux * s, y, -uy * s], col); }); };
        // nízký hranol bez zadní stěny
        const slab = (u0, u1, d, h0, h1, col) => { quad(w(u0, d, h0), w(u1, d, h0), w(u1, d, h1), w(u0, d, h1), nn, col); quad(w(u0, 0, h1), w(u0, d, h1), w(u1, d, h1), w(u1, 0, h1), [0, 1, 0], col); quad(w(u0, 0, h0), w(u1, 0, h0), w(u1, d, h0), w(u0, d, h0), [0, -1, 0], col.map(v => v * .8)); quad(w(u0, 0, h0), w(u0, d, h0), w(u0, d, h1), w(u0, 0, h1), tn.map(v => -v), col); quad(w(u1, 0, h0), w(u1, 0, h1), w(u1, d, h1), w(u1, d, h0), tn, col); };
        if (we & 1) continue; const pn = pt(e + 2), pp = pt(e - 1), cv = (a, q, c) => (q[0] - a[0]) * (c[1] - q[1]) - (q[1] - a[1]) * (c[0] - q[0]) > 0, x0 = cv(pp, [ax, ay], [bx, by]) && !(b.we[o + (e - 1 + n) % n] & 1) ? 1 : 0, x1 = cv([ax, ay], [bx, by], pn) && !(b.we[o + (e + 1) % n] & 1) ? 1 : 0;
        if (lm) { for (const s of sh) { if (s[1] != e) continue; const [bg, fg] = this.sc[s[3]], a = this.at.get(this.names[s[3]]), A = a[2] / a[3], W2 = clamp(A * .26, .7, 1.3), H2 = W2 / A, P2 = Math.max(H2 + .14, .46) / 2, d0 = .4, uc = clamp(s[2], .3, L - .3), yc = base + 3.55, bk = [.04, .04, .045];
            box(uc - .03, uc + .03, d0, d0 + W2 + .1, yc - P2, yc + P2, bg, 1); box(uc - .015, uc + .015, -.1, d0 + W2 + .1, yc + P2 + .05, yc + P2 + .08, bk, 1); for (const v of [d0 + .1, d0 + W2 - .05]) box(uc - .01, uc + .01, v, v + .02, yc + P2, yc + P2 + .06, bk, 1);
            for (const q of [-1, 1]) { const g = q < 0 ? d0 + .05 : d0 + W2 + .05, c = q < 0 ? d0 + W2 + .05 : d0 + .05, f = uc + q * .034, Q = [w(f, g, yc - H2 / 2), w(f, c, yc - H2 / 2), w(f, c, yc + H2 / 2), w(f, g, yc + H2 / 2)], U = [[a[0], a[1] + a[3]], [a[0] + a[2], a[1] + a[3]], [a[0] + a[2], a[1]], [a[0], a[1]]]; for (const v of [0, 1, 2, 0, 2, 3]) { sP.push(...Q[v]); sN.push(...tn.map(t => t * q)); sU.push(...U[v], 0, s.j + 4096); sF.push(...fg.map(t => t * 255 + .5), a[4]); sB.push(...bg.map(t => t * 255 + .5), 0); } } } continue; }
        if (st == 6 || st == 7) { box(-.25 * x0, L + .25 * x1, 0, .25, top - .5, top - .1, trim); continue; }
        const arc = this.arc.get(i), own = arc?.e == e, shop = sh && sh.filter(q => q[1] == e);   // průčelí ze square.js: odsud jen vývěsní štíty
        // římsa, okap, atika
        const Z = this.zone(i, e, L), inZ = u => Z && u > Z[0] - .7 && u < Z[1] + .7;   // v podloubí okna v přízemí nejsou
        if (!own) {
        if (orn) { box(-.12 * x0, L + .12 * x1, 0, .12, top - .75, top - .5, trim); box(-.26 * x0, L + .26 * x1, 0, .26, top - .5, top - .22, trim); box(-.42 * x0, L + .42 * x1, 0, .42, top - .22, top, trim); if (fl > 1 && !(sh && sh.some(q => q[1] == e))) box(-.09 * x0, L + .09 * x1, 0, .09, base + g0 - .16, base + g0 + .02, trim); }
        // předsazená část: římsa se kolem ní zalomí, arkýř dostane konzolu a plechovou stříšku
        const bp = this.bump(i), bay = bp && bp[0] == e ? bp : null, bw = bay && L / Math.floor(L / SP[st]);
        if (bay) { const [, qa, qb, d, h0, h1] = bay, u0 = qa * bw, u1 = qb * bw; if (h0) { const a = u0 + .12, c = u1 - .12;
            for (let k = 0; k < 4; k++) box(a + k * .1, c - k * .1, 0, d * (1 - k * .24), base + h0 - .13 * (k + 1), base + h0 - .13 * k, k % 2 ? wc : trim); box(a - .07, c + .07, 0, d + .07, base + h0, base + h0 + .16, trim);
            box(a - .1, c + .1, 0, d + .1, base + h1 - .16, base + h1, trim); const y = base + h1, p = [w(a - .14, d + .14, y), w(c + .14, d + .14, y), w(c, .02, y + .5), w(a, .02, y + .5)]; quad(...p, [nx * .5, .86, -ny * .5], gut, 1); tri(w(a - .14, 0, y), p[0], p[3], tn.map(v => -v), gut, 1); tri(p[1], w(c + .14, 0, y), p[2], tn, gut, 1);
          } else { dz = d; box(u0 - .05, u1 + .05, -d, .1, top - .75, top - .5, trim); box(u0 - .12, u1 + .12, -d, .22, top - .5, top - .22, trim); box(u0 - .2, u1 + .2, -d, .36, top - .22, top - .01, trim); box(u0 - .04, u1 + .04, -d, .09, base + g0 - .16, base + g0 + .02, trim); dz = 0; } }
        const off = u => bay && u > bay[1] * bw && u < bay[2] * bw ? bay : null;
        if (orn && L > 2.3 && !this.bare.has(i)) {
          // konzoly pod hlavní římsou, pilastry (stejné osy jako ve shaderu) a nárožní bosáž
          const m = Math.max(1, Math.floor(L / SP[st])), cw = L / m, y1 = top - .75; if (s8 % 4 != 2 && fl > 1 && !this.mobile) { const k = Math.max(2, Math.round(L / (this.mobile ? 1.4 : .8))); for (let q = 0; q < k; q++) { const u = (q + .5) * L / k, z = off(u); dz = z && !z[4] ? z[3] : 0; slab(u - .07, u + .07, .2, y1 - .26, y1, trim); } dz = 0; }
          if (s8 % 8 < 3 && fl > 1) for (let q = 0; q <= m; q++) { const a = Math.max(.01, q * cw - .2), c = Math.min(L - .01, q * cw + .2), y0 = base + g0 + .02; if (bay && q >= bay[1] && q <= bay[2]) continue; slab(a, c, .06, y0, y1, trim); slab(a - .04, c + .04, .11, y0, y0 + .28, trim); slab(a - .05, c + .05, .12, y1 - .3, y1 - .06, trim); }
          else if (s8 % 5 == 2) for (const [on, s] of [[x0, 0], [x1, 1]]) if (on) for (let y = base + .75, k = 0; y + .36 < y1; y += .4, k++) { const l = k % 2 ? .62 : .4; slab(s ? L - l : -.04, s ? L + .04 : l, .045, y, y + .35, trim); }
        }
        if (!flat && !this.bare.has(i)) {
          const ov = orn ? .5 : st == 4 ? .25 : .55, dr = orn ? .1 : .3; quad(w(-ov * x0 * .9, ov, top - dr), w(L + ov * x1 * .9, ov, top - dr), w(L, -.05, top + .06), w(0, -.05, top + .06), [nx * .5, .86, -ny * .5], rc, 3); if (!orn) quad(w(0, 0, top - dr - .04), w(L, 0, top - dr - .04), w(L + ov * x1 * .9, ov, top - dr - .04), w(-ov * x0 * .9, ov, top - dr - .04), [0, -1, 0], st == 0 ? [.42, .3, .2] : [.6, .58, .54]);
          if (st != 4) box(-ov * x0, L + ov * x1, ov, ov + .13, top - dr - .1, top - dr + .02, gut, 1);
        } else if (st != 4 && !this.bare.has(i)) box(-.07 * x0, L + .07 * x1, -.25, .07, top - .08, top + .22, st == 2 || st == 5 || st == 9 ? [.5, .52, .53] : zinc, 1);
        if (st == 4) continue;
        // okapové svody na nárožích uliční stěny
        if (!flat && L > 5 && x0) box(.25, .36, .02, .13, base, top - .3, gut, 1);
        const sp = SP[st], m = Math.max(1, Math.floor(L / sp)), cw = L / m, front = we & 2;
        // balkony: předsazená deska a zábradlí
        const acc = [[.62, .39, .23], [.65, .52, .29], [.36, .45, .34], [.34, .42, .51], [.44, .25, .2]][(s8 / 7 | 0) % 5], blind = this.blind(i, e);
        if (L > 6 && fl > 1 && !blind) for (let r = 1; r < fl; r++) for (let q = 0; q < m; q++) {
          const y = base + g0 + (r - 1) * fh, uc = (q + .5) * cw; let ok = 0; if (st == 2) ok = (q + s8) % 4 == 2 && s8 % 5 != 1; else if (st == 9) ok = (q + s8) % 3 == 1 && s8 % 3 != 0; else if (st == 8) ok = front && q == m >> 1 && s8 % 4 == 1 && r < 3 && m > 2; else if (st == 0) ok = r == 1 && q == 0 && s8 % 6 == 1 && m > 1; if (!ok) continue;
          if (st == 2 && fl > 2) {
            const step = front && q % 6 == Math.min(3, m - 1); if (step) continue;
            // zapuštěná lodžie: vpředu jen zábradlí, plné, skleněné nebo mřížové
            if (s8 % 3) { const a = uc - cw * .47, e = uc + cw * .47, k = s8 % 4, pc = k == 0 ? [.42, .5, .53] : k == 3 ? [.5, .5, .48] : acc.map(v => v * .72); box(a, e, .0, .05, y + .02, y + .14, [.42, .41, .4]); if (k == 3 && !this.mobile) for (let x = a; x < e; x += .13) box(x, x + .02, .02, .04, y + .1, y + 1, [.25, .26, .27], 1); else box(a + .03, e - .03, .01, .04, y + .13, y + .98, pc); box(a, e, 0, .06, y + 1, y + 1.05, [.36, .37, .38], 1); continue; }
          }
          const hw = Math.min(cw * .48, st == 8 ? 1 : 1.5), dp = st == 8 ? .85 : 1.15, u0 = uc - hw, u1 = uc + hw, sol = st == 2 || st == 9 && s8 % 2, rail = st == 8 ? [.07, .07, .07] : sol ? [[.55, .6, .62], acc, [.6, .59, .56], [.3, .31, .32]][s8 % 4] : [.45, .46, .47]; box(u0, u1, 0, dp, y - .16, y, st == 8 ? trim : [.68, .67, .65]);
          if (sol) { box(u0, u1, dp - .05, dp, y + .08, y + 1.02, rail); box(u0, u0 + .05, 0, dp, y + .08, y + 1.02, rail); box(u1 - .05, u1, 0, dp, y + .08, y + 1.02, rail); if (st == 2 && fl > 4) { box(u0 - .08, u0, 0, dp, y, y + fh - .1, wc); box(u1, u1 + .08, 0, dp, y, y + fh - .1, wc); } }
          else { box(u0, u1, dp - .04, dp, y + .98, y + 1.04, rail, 1); box(u0, u0 + .04, 0, dp, y + .98, y + 1.04, rail, 1); box(u1 - .04, u1, 0, dp, y + .98, y + 1.04, rail, 1); for (let a = u0; a <= u1 + .01; a += (u1 - u0) / 12) box(a - .012, a + .012, dp - .03, dp - .006, y, y + 1, rail, 1); }
        }
        // okna v patrech: parapet, u starších domů i šambrána a nadokenní římsa (rozměry stejné jako ve shaderu)
        if (L > 2.3 && !blind && (orn || st == 2 || st == 9) && !(st == 0 && s8 % 6 == 1)) { const hw = Math.min(st == 1 ? .5 : st == 8 ? .52 : st == 2 ? .95 : st == 9 ? .78 : .68, cw * .46), wh = (r, rh) => Math.min(st == 1 ? .8 : st == 8 ? .95 : st == 2 ? .7 : st == 9 ? .72 : .66, rh * .45), sc = orn || s8 % 2 ? trim : zinc;
          const mx = (ax + bx) / 2 - 16, my = (ay + by) / 2 + 22, md = Math.hypot(mx, my), arc = st == 1 && md < 98 && (mx * nx + my * ny) / md < -.6; for (let r = front || arc || shop && shop.length || st == 0 ? 1 : 0; r < fl; r++) { const rh = r ? fh : g0, y0 = base + (r ? g0 + (r - 1) * fh : 0), h0 = wh(r, rh), [c0, hh] = orn && r == fl - 1 && r ? topWin(rh * .55, h0, rh) : [rh * .55, h0], cy = y0 + c0, low = hh != h0; if (st == 0) continue; if (cy + hh > top - .3) continue;
            for (let q = 0; q < m; q++) { const uc = (q + .5) * cw, bz = off(uc); if (!r && inZ(uc)) continue; dz = bz && cy - base > bz[4] && cy - base < bz[5] ? bz[3] : 0; const bal = (st == 2 ? (q + s8) % 4 == 2 && s8 % 5 != 1 : st == 9 && (q + s8) % 3 == 1 && s8 % 3 != 0) && r || st == 2 && fl > 2 && r && front && q % 6 == Math.min(3, m - 1); if (!bal) slab(uc - hw - .1, uc + hw + .1, orn ? .13 : .1, cy - hh - .085, cy - hh - .015, sc);
              if (orn) { slab(uc - hw - .15, uc - hw, .045, cy - hh, cy + hh + .15, trim); slab(uc + hw, uc + hw + .15, .045, cy - hh, cy + hh + .15, trim); slab(uc - hw, uc + hw, .045, cy + hh, cy + hh + .15, trim); if (s8 % 2 == 0 && r && !low) slab(uc - hw - .24, uc + hw + .24, .15, cy + hh + .2, cy + hh + .34, trim);
                // výplň pod parapetem a štítek nad okny prvního patra
                const p0 = base + g0 + (r - 1) * fh + .2; if (!this.mobile && r && (s8 >> 3) % 3 == 0 && cy - hh - .25 - p0 > .25) slab(uc - hw + .04, uc + hw - .04, .03, p0, cy - hh - .22, trim);
                if (r == 1 && !low && s8 % 2 == 0 && fh - rh * .55 - hh > .75) { const a = hw + .24, y = cy + hh + .34; if (st == 8 || s8 % 3 == 0) cut([[uc - a, y], [uc + a, y], [uc, y + a * .42]], .13, trim); else if (s8 % 3 == 1) cut([[uc - a, y], [uc + a, y], ...[1, 2, 3, 4, 5].map(k => [uc + a * Math.cos(k * Math.PI / 6), y + a * .36 * Math.sin(k * Math.PI / 6)])], .13, trim); }
                else if (!this.mobile && r && !low && s8 % 2) cut([[uc - .09, cy + hh - .02], [uc + .09, cy + hh - .02], [uc + .14, cy + hh + .26], [uc - .14, cy + hh + .26]], .09, trim); } } dz = 0; } }
        // stříška a schod u vchodu
        if (front && !(shop && shop.length) && st != 3 && st != 10 && L > 1.7) { const per = st == 2 || st == 9 ? 6 : m, d0 = Math.min(per >> 1, m - 1); for (let q = d0; q < m; q += per) { const uc = (q + .5) * cw, bz = off(uc); if (inZ(uc)) continue; dz = bz && !bz[4] ? bz[3] : 0; if (orn && cw > 2.05) { const h = base + .12 + 2 * Math.min(1.32, g0 * .42); for (const s of [-1, 1]) { const a = uc + s * .87; box(a - .13, a + .13, 0, .13, base, h + .06, trim); box(a - .16, a + .16, 0, .17, base, base + .34, trim); box(a - .16, a + .16, 0, .17, h - .06, h + .06, trim); } box(uc - 1.03, uc + 1.03, 0, .13, h + .06, h + .24, trim); box(uc - 1.1, uc + 1.1, 0, .26, h + .24, h + .34, trim); } if (st == 0) this.porch(s8, uc, base, w, quad, tri, box, nn, tn, trim, rc, cw);
          else if (!orn) { const y = base + .22 + 2 * Math.min(1.32, g0 * .42), a = Math.min(1.35, cw * .48), d = st == 2 ? 1.5 : 1.15; box(uc - a, uc + a, 0, d, y, y + .13, [.58, .57, .55]); box(uc - a - .03, uc + a + .03, 0, d + .03, y + .1, y + .17, st == 2 ? acc : zinc, 1); if (st == 2 && s8 % 3 == 0) for (const s of [-1, 1]) box(uc + s * (a - .05) - .03, uc + s * (a - .05) + .03, d - .12, d - .06, base - .1, y, zinc, 1);
            const b = Math.min(cw * .5, 1.3); box(uc + b - .14, uc + b + .14, 0, .05, base + 1.15, base + 1.6, [.5, .51, .52], 1); box(uc - .12, uc + .12, 0, .1, y - .14, y - .04, [.8, .8, .76]); }
          if (orn) box(uc + 1.12, uc + 1.26, 0, .03, base + 1.2, base + 1.55, [.45, .36, .2], 1); box(uc - .85, uc + .85, 0, .42, base - .2, base + .13, [.55, .54, .52]); } dz = 0; }
        }
        // obchody: každý podnik má svůj portál přes svá pole, štít s celým názvem, dveře, markýzu; rozměry výloh a dveří jako ve shaderu
        if (shop && shop.length) {
          const big = st == 10 || st == 3, B = own ? null : this.bays(i, e), sw = B ? B.w : L, wt = Math.min(2.95, g0 * .76), pc = !own && !big && L > 2.6 ? portal(s8) : null, f1 = pc ? Math.min(g0 - .16, wt + .78) : 0, hx = sw * .42, step1 = [.46, .45, .43];
          // text v obdélníku na stěně: m způsob svícení, z hloubka za rovinou zdi v cm, l vrstva
          const txt = (key, u0, u1, d, y0, y1, fg, bg, m, j, z = 0, l = 0, f = null, nr = nn) => { const a = key ? this.at.get(key) : null, [x, y, tw, th, ch] = a || [0, 0, 0, 0, 0], q = f || [w(u0, d, y0), w(u1, d, y0), w(u1, d, y1), w(u0, d, y1)], U = [[x, y + th], [x + tw, y + th], [x + tw, y], [x, y]]; for (const v of [0, 1, 2, 0, 2, 3]) { sP.push(...q[v]); sN.push(...nr); if (a) sU.push(...U[v]); else sU.push(1, 0); sU.push(l, j + m * 2048); sF.push(...fg.map(v => v * 255 + .5), ch); sB.push(...bg.map(v => v * 255 + .5), z); } };
          const asp = n => { const a = this.at.get(n); return a[2] / a[3]; };
          if (B && !big) {
            for (let q = 0; q < B.n; q++) { const c = B.q[q], a = q * sw, uc = a + sw / 2; if (c.s < 0) { if (inZ(uc)) continue;
                // obyčejné pole: šambrána okna, nebo domovní dveře se schodem
                if (c.gate) box(uc - .85, uc + .85, 0, .42, base - .2, base + .13, [.55, .54, .52]); if (!orn) continue; const hw = c.gate ? .75 : Math.min(st == 1 ? .5 : .52, sw * .46), hh = c.gate ? Math.min(1.32, g0 * .42) : Math.min(st == 1 ? .8 : .95, g0 * .45), cy = base + (c.gate ? hh + .12 : g0 * .55); for (const s of [-1, 1]) slab(uc + s * (hw + .075) - .075, uc + s * (hw + .075) + .075, .05, c.gate ? base : cy - hh, cy + hh + .15, trim); slab(uc - hw - .15, uc + hw + .15, .07, cy + hh, cy + hh + .15, trim); if (!c.gate) slab(uc - hw - .1, uc + hw + .1, .13, cy - hh - .085, cy - hh - .015, trim); continue; }
              const dx = doorAt(c.pc, hx), a0 = uc - hx, a1 = uc + hx, riser = (a, c) => { if (!pc || c - a < .15) return; const hi = lite(pc); box(a, c, 0, .05, base, base + .46, pc, 1); box(a, c, 0, .13, base + .46, base + .52, hi, 1); const k = Math.max(1, Math.round((c - a) / 1.2)), g = (c - a) / k; for (let j = 0; j < k; j++) box(a + j * g + .08, a + (j + 1) * g - .08, .05, .07, base + .12, base + .38, hi, 1); };
              if (dx == null) { riser(a0, a1); continue; } const ud = uc + dx; riser(a0, ud - .56); riser(ud + .56, a1); box(ud - .62, ud + .62, 0, .3, base - .15, base + .1, step1);
              // papír s otevírací dobou a tabulka na skle dveří; jen když je doba v mapě
              const H = this.hrs[c.s], P1 = [.8, .79, .76], K1 = [.03, .03, .035]; if (H) { const rh = H.length > 5 ? .042 : .05, hgt = (H.length + 1.5) * rh + .03, y1 = base + 1.5 + hgt / 2, k = asp('Otevírací doba\n') * rh, dw = Math.max(...H.map(q => asp(q[0] + '\n'))) * rh, tw = Math.max(...H.map(q => asp(q[1] + '\n'))) * rh, W1 = Math.max(k, dw + tw + .03) + .03, z = Math.min(1, .76 / W1), x0 = ud - W1 * z / 2, z15 = 15; const at = (s, u, y) => txt(s + '\n', x0 + u * z, x0 + (u + asp(s + '\n') * rh) * z, -.15, y1 - (y + rh) * z, y1 - y * z, K1, P1, 3, c.s, z15, 3);
                txt(null, x0, x0 + W1 * z, -.15, y1 - hgt * z, y1, P1, P1, 3, c.s, z15); at('Otevírací doba', .015, .015); H.forEach((q, j) => { const y = .015 + (j + 1.4) * rh; at(q[0], .015, y); at(q[1], W1 - .015 - asp(q[1] + '\n') * rh, y); });
                if (wt > 2.5) for (const [s, m, co] of [['OTEVŘENO', 4, [.02, .2, .07]], ['ZAVŘENO', 5, [.4, .03, .03]]]) { const a = asp(s + '\n') * .085 / 2, y = base + 1.93; txt(null, ud - a - .02, ud + a + .02, -.15, y - .015, y + .1, co, co, m, c.s, z15); txt(s + '\n', ud - a, ud + a, -.15, y, y + .085, [.85, .85, .83], co, m, c.s, z15, 3); } }
            }
            // pilíře portálu jen u polí, která patří podnikům
            if (pc) { const hi = lite(pc); for (let q = 0; q <= B.n; q++) { const l = q && B.q[q - 1].s >= 0, r = q < B.n && B.q[q].s >= 0; if (!l && !r) continue; const a = Math.max(.02, (q - (l ? .08 : 0)) * sw), c = Math.min(L - .02, (q + (r ? .08 : 0)) * sw), th = base + wt; box(a, c, 0, .09, base, th + .06, pc, 1); box(a - .03, c + .03, 0, .13, base, base + .22, hi, 1); box(a - .03, c + .03, 0, .14, th - .06, th + .08, hi, 1); if (c - a > .3) box(a + .09, c - .09, .09, .105, base + .42, th - .3, hi, 1); } }
          }
          const taken = []; for (const s of shop) {
            const ni = s[3], kd = this.kd[s.j], [bg, fg] = this.sc[ni], at = own && arc.at?.get(s.j), sp = B && !big ? B.span.get(s.j) || [0, 0] : at ? [at.u - at.w / 2, at.u + at.w / 2] : [0, L], wS = sp[1] - sp[0], fh = pc ? f1 - wt - .24 : 0, A = asp(this.names[ni]); if (wS < .7) continue;
            // výška písma: co nejvíc, aby se vešel celý název
            let hh = big ? 1.5 : pc ? Math.min(.5, fh) : own ? .42 : .56, wd = Math.min(A * hh, wS - .36, big ? 14 : 7); hh = wd / A; let u0 = big || own ? clamp((at ? at.u : s[2]) - wd / 2, .15, Math.max(.15, L - wd - .15)) : (sp[0] + sp[1] - wd) / 2;
            if (big || own) { const hit = v => taken.some(([a, c]) => v < c + .12 && v + wd > a - .12); if (hit(u0)) { let m = 1e9, f = null; for (const [a, c] of taken) for (const v of [c + .15, a - wd - .15]) if (v > .1 && v + wd < L - .1 && !hit(v) && Math.abs(v - u0) < m) { m = Math.abs(v - u0); f = v; } if (f == null) continue; u0 = f; } taken.push([u0, u0 + wd]); }
            const md = big ? 2 : [0, 1, 0, 2, 1][(ni * 7 + s8) % 5], y0 = base + (own ? arc.y ?? 2.95 : big ? Math.min(H - hh - .4, 4.4) : pc ? wt + .1 + (fh - hh) / 2 + .02 : Math.min(3.05, g0 * .79)), d = own ? -3.45 : pc ? .13 : .1;
            if (pc) { const a = sp[0] + .01, c = sp[1] - .01, t0 = base + wt + .06, t1 = base + f1, hi = lite(pc); box(a, c, 0, .1, t0, t1 - .08, pc, 1); box(a - .02, c + .02, 0, .24, t1 - .08, t1, hi, 1); box(a, c, 0, .16, t1 - .15, t1 - .08, pc, 1); box(a + .08, c - .08, .1, d, t0 + .04, t1 - .17, bg, 1); }
            else box(u0 - .12, u0 + wd + .12, d - .09, d, y0 - .06, y0 + hh + .06, bg, 1);
            if (md) pc ? txt(null, sp[0] + .09, sp[1] - .09, d + .006, base + wt + .1, base + f1 - .17, bg, bg, md, s.j) : txt(null, u0 - .12, u0 + wd + .12, d + .006, y0 - .06, y0 + hh + .06, bg, bg, md, s.j);   // celá deska svítí stejně jako podklad písmen
            txt(this.names[ni], u0, u0 + wd, d + .016, y0, y0 + hh, fg, bg, md, s.j);
            // lampičky nad malovaným štítem
            if (md == 0 && !own && !big && !this.mobile) { const k = Math.max(1, Math.round(wd / 1.3)), y = pc ? base + f1 - .02 : y0 + hh + .14; for (let q = 0; q < k; q++) { const u = u0 + (q + .5) * wd / k; box(u - .012, u + .012, pc ? .24 : 0, .46, y - .02, y + .004, [.05, .05, .055], 1); box(u - .06, u + .06, .4, .5, y - .07, y - .01, [.05, .05, .055], 1); } }
            // náměstí: malá vývěska na pilíři podloubí, z obou stran čitelná
            if (at && A < 9) { const aw = arc.aw, W2 = clamp(A * .2, .5, .95), H2 = W2 / A, P2 = Math.max(H2 + .1, .34) / 2, uc = clamp(at.p * aw, .3, L - .3), yc = base + 2.75, bk = [.04, .04, .045]; box(uc - .02, uc + .02, .3, .36 + W2, yc - P2, yc + P2, bg, 1); box(uc - .012, uc + .012, 0, .4 + W2, yc + P2 + .05, yc + P2 + .075, bk, 1); for (const v of [.4, W2 + .24]) box(uc - .008, uc + .008, v, v + .015, yc + P2, yc + P2 + .06, bk, 1); for (const q of [-1, 1]) { const a = q < 0 ? .33 : .33 + W2, c = q < 0 ? .33 + W2 : .33, f = uc + q * .024; txt(this.names[ni], 0, 0, 0, 0, 0, fg, bg, md || 2, s.j, 0, 0, [w(f, a, yc - H2 / 2), w(f, c, yc - H2 / 2), w(f, c, yc + H2 / 2), w(f, a, yc + H2 / 2)], tn.map(v => v * q)); } }
            if (own || big) continue;
            // markýza: pruhy, volán a ramena; štít nad ní zůstane vidět
            const awn = wt > 2.55 && (kd == 1 ? ni % 3 == 0 : kd == 2 || kd == 5 ? ni % 2 == 0 : kd == 11 || kd == 12 ? ni % 4 == 0 : ni % 9 == 0);
            if (awn) { const a0 = sp[0] + .12, a1 = sp[1] - .12, n = Math.max(3, Math.round((a1 - a0) / .3) | 1), g = (a1 - a0) / n, co = [[.4, .045, .045], [.04, .15, .08], [.36, .22, .08], [.05, .08, .2], [.12, .12, .13]][ni % 5], wh = ni % 4 == 1 ? co : [.72, .69, .62], y1 = base + wt + .05, y2 = y1 - .46, D = 1.15, up = [nx * .4, .9, -ny * .4];
              for (let q = 0; q < n; q++) { const a = a0 + q * g, c = a + g, k = q % 2 ? wh : co, m = (a + c) / 2; quad(w(a, .11, y1), w(c, .11, y1), w(c, D, y2), w(a, D, y2), up, k); quad(w(a, D, y2), w(c, D, y2), w(c, D, y2 - .15), w(a, D, y2 - .15), nn, k); tri(w(a, D, y2 - .15), w(c, D, y2 - .15), w(m, D, y2 - .22), nn, k, 0); }
              for (const [u, s] of [[a0, -1], [a1, 1]]) { tri(w(u, .11, y1), w(u, D, y2), w(u, .11, y2), tn.map(v => v * s), co, 0); quad(w(u, .11, y2), w(u, D, y2), w(u, D, y2 - .15), w(u, .11, y2 - .15), tn.map(v => v * s), co); } box(a0, a1, D - .03, D + .02, y2 - .01, y2 + .02, [.5, .5, .5], 1); }
            // výstrč: štít kolmo ke zdi, z obou stran čitelný
            else if (A < 7 && L > 2.2 && (kd == 1 || kd == 2 || kd == 9 || ni % 3 == 0)) {
              const W2 = clamp(A * .24, .62, 1.15), H2 = W2 / A, P2 = Math.max(H2 + .12, .44) / 2, d0 = .28, uc = sp[0] + .12, yc = Math.min(base + H - .8, Math.max(base + (pc ? f1 : g0 * .79 + .6) + P2 + .12, base + 2.75)), bk = [.04, .04, .045];
              box(uc - .03, uc + .03, d0, d0 + W2 + .1, yc - P2, yc + P2, bg, 1); box(uc - .035, uc + .035, d0 - .01, d0 + W2 + .11, yc + P2 - .01, yc + P2 + .02, bk, 1); box(uc - .012, uc + .012, 0, d0 + W2 + .1, yc + P2 + .05, yc + P2 + .075, bk, 1); for (const v of [d0 + .1, d0 + W2 - .05]) box(uc - .008, uc + .008, v, v + .015, yc + P2, yc + P2 + .06, bk, 1);
              for (const q of [-1, 1]) { const a = q < 0 ? d0 + .05 : d0 + W2 + .05, c = q < 0 ? d0 + W2 + .05 : d0 + .05, f = uc + q * .034; txt(this.names[ni], 0, 0, 0, 0, 0, fg, bg, md || 2, s.j, 0, 0, [w(f, a, yc - H2 / 2), w(f, c, yc - H2 / 2), w(f, c, yc + H2 / 2), w(f, a, yc + H2 / 2)], tn.map(v => v * q)); }
            }
          }
        }
      }
      if (lm) continue; this.top(i, {quad, tri, s8, st, flat, fl, cx, cy, top, H, rc, trim, gut, area});
      // střešní okna a vikýře na delších stranách sedlové střechy
      if (!flat && !this.bare.has(i) && b.nv[i] == 6 && (orn || st == 9 || st == 0 && s8 % 3 == 0)) {
        const V = this.VI[i] * 3, r = k => [b.rv[V + k * 3] / 100, b.rv[V + k * 3 + 1] / 100, b.rv[V + k * 3 + 2] / 100], R4 = r(4), R5 = r(5), rh = R4[2]; if (rh > 1.8) for (const [p, q, c, d] of [[r(0), r(1), R5, R4], [r(2), r(3), R4, R5]]) {
          const L = Math.hypot(q[0] - p[0], q[1] - p[1]), cnt = Math.floor(L / 4.2); if (cnt < 1 || L < 5) continue; const up = [(c[0] + d[0] - p[0] - q[0]) / 2, (c[1] + d[1] - p[1] - q[1]) / 2], ul = Math.hypot(...up) || 1, sl = rh / ul, tx = (q[0] - p[0]) / L, ty = (q[1] - p[1]) / L, ox = -up[0] / ul, oy = -up[1] / ul, dorm = orn ? s8 % 3 == 0 : st == 0 && s8 % 12 == 3;
          for (let j = 0; j < cnt; j++) { if ((j * 5 + s8) % 7 > (dorm ? 6 : 3)) continue; const u = (j + .5) * L / cnt, f = .42, at = (a, ff, h) => [cx + p[0] + tx * (u + a) + up[0] * ff, top + rh * ff + h, -(cy + p[1] + ty * (u + a) + up[1] * ff)];
            if (dorm) { const hf = 1.15 / rh * .95, f0 = .22, fr = (a, h) => { const q = at(a, f0, 0); q[1] += h; return q; }, bk = a => at(a, Math.min(.97, f0 + hf), 0), n0 = [ox, 0, -oy]; quad(fr(-.62, 0), fr(.62, 0), fr(.62, 1.1), fr(-.62, 1.1), n0, trim); const g = (a, h) => { const q = fr(a, h); q[0] += ox * .02; q[2] -= oy * .02; return q; }; quad(g(-.42, .15), g(.42, .15), g(.42, .98), g(-.42, .98), n0, [.05, .06, .075], 1); tri(fr(-.62, 0), fr(-.62, 1.1), bk(-.62), [-tx, 0, ty], trim, 0); tri(fr(.62, 0), bk(.62), fr(.62, 1.1), [tx, 0, -ty], trim, 0); const e0 = (a, h) => { const q = fr(a, h); q[0] += ox * .2; q[2] -= oy * .2; return q; }; const bb = a => { const q = bk(a); q[1] += .12; return q; }; quad(e0(-.78, 1.08), e0(.78, 1.08), bb(.78), bb(-.78), [ox * .2, .97, -oy * .2], rc, 2); quad(e0(-.78, 1.0), e0(.78, 1.0), e0(.78, 1.09), e0(-.78, 1.09), n0, gut, 1); }
            else { const df = .55 / Math.hypot(ul, rh), nr = [ox * sl, 1, -oy * sl], l = Math.hypot(...nr); for (const [a, e, h, cc] of [[.44, 1.12, .05, [.2, .2, .21]], [.35, .94, .08, [.1, .13, .17]]]) quad(at(-a, f - df * e, h), at(a, f - df * e, h), at(a, f + df * e, h), at(-a, f + df * e, h), nr.map(v => v / l), cc, 1); } }
        }
      }
    }
    const out = [], mk = (p, nn, m, extra) => { const g = new T.BufferGeometry(), q = pack(new T.Mesh(g, m), p, .005); extra(g, nn && nor4(nn)); freeGeo(g); q.castShadow = q.receiveShadow = true; q.matrixAutoUpdate = false; this.world.add(q); out.push(q); };
    yield; if (nv) mk(F.P.subarray(0, nv * 3), null, this.dm, g => { const c = F.C.slice(0, nv * 4), b = new T.InterleavedBuffer(F.N.slice(0, nv * 4), 4); g.setAttribute('normal', new T.InterleavedBufferAttribute(b, 3, 0, true)); g.setAttribute('sz', new T.InterleavedBufferAttribute(b, 1, 3)); g.setAttribute('color', new T.BufferAttribute(c, 4, true)); });
if (sP.length) mk(sP, sN, this.sm, (g, n) => { g.setAttribute('normal', n); g.setAttribute('sq', new T.BufferAttribute(Uint16Array.from(sU), 4)); g.setAttribute('sf', new T.BufferAttribute(Uint8Array.from(sF), 4)); g.setAttribute('sb', new T.BufferAttribute(Uint8Array.from(sB), 4)); }); return out;
  }
}
