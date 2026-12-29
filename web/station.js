// Kolejiště: nástupiště, koleje zblízka, trakční vedení, návěstidla, výhybky a zarážedla.
// Nástupiště, návěstidla, zarážedla a výhybky jsou z OSM (tools/build_station.py), stožáry, brány a zastřešení odhad.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {tiled, box, cyl, thin} from './street.js';
import {freeGeo} from './mem.js';
import {STONE} from './railside.js';
import {under} from './lavka.js';

// střechy nástupišť z mapy domů, které nahrazuje zastřešení odsud: [číslo domu, osa střechy ax, ay, bx, by, šířka]
export const ROOFS = [[30240, 1018, 18.4, 1056.3, -109.3, 6.4], [30241, 1033.4, 23.1, 1071.3, -105, 8], [30244, 1049.5, 28.2, 1087.3, -100.4, 8], [30246, 1065.8, 34.3, 1104.1, -95.2, 7.6]];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), RAIL = .33, UP = .55, STEEL = 0x6f7a7c, DARK = 0x2a2e31, RUST = 0x4a2d1e;   // temeno kolejnice nad terénem, hrana nástupiště nad temenem

// kus, který se postaví, až je na dohled, a po čase mimo dohled zmizí
class Part {
  constructor(x, z, d, group, make) { Object.assign(this, {x, z, d, group, make, m: null, off: 0}); }
  show(on) { if (on) { this.off = 0; if (!this.m) this.group.add(this.m = this.make()); this.m.visible = true; } else if (this.m) { this.m.visible = false; if (++this.off > 900) { this.group.remove(this.m); this.m.traverse(o => o.geometry?.dispose()); this.m = null; } } }
}
// trubka nebo nosník mezi dvěma body
const bar = (a, b, r, c, s = 5) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), L = d.length(), g = cyl(r, L, 0, L / 2, 0, c, s); return g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(...a); };

export class Station {
  constructor(D, {zat, patch, std, cells, tracks, half = 1}) {
    Object.assign(this, {D, zat, patch, std, cells, half}); this.group = new T.Group(); this.next = null; this.tk = -1;
    // svítící díly mají barvu vrcholu nad 1
    this.mat = patch(std({vertexColors: true, side: T.DoubleSide, metalness: .15}), {k: 'stv', c: 'vec3 v=diffuseColor.rgb;float m=max(v.r,max(v.g,v.b)),g=step(1.02,m);v=mix(v,v/max(m,1.),g);xR=mix(.6,.35,wet);diffuseColor.rgb=mix(v,vec3(.86,.89,.93),0.);xE=v*lampL(1.5)*1.2+v*g*(1.1+night*2.4);'});
    this.plats(); this.tracks(tracks); this.wires(); this.gear(); this.signs();
  }
  // ---------- nástupiště
  plats() {
    this.P = this.D.plat.map(([ref, halt, sh, S, no]) => { const c = S.map(q => ({l: [q[0], q[1]], r: [q[2], q[3]], f: q[4], y: this.zat(q[5], q[6]) + RAIL + UP})); for (let k = 0; k < 3; k++) { const y = c.map(q => q.y); c.forEach((q, i) => q.y = (y[Math.max(0, i - 1)] + y[i] * 2 + y[Math.min(y.length - 1, i + 1)]) / 4); } let s = 0; c.forEach((q, i) => { q.m = [(q.l[0] + q.r[0]) / 2, (q.l[1] + q.r[1]) / 2]; if (i) s += Math.hypot(q.m[0] - c[i - 1].m[0], q.m[1] - c[i - 1].m[1]); q.s = s; }); const X = c.flatMap(q => [q.l[0], q.r[0]]), Y = c.flatMap(q => [q.l[1], q.r[1]]); return {ref, halt, sh, no, c, L: s, box: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]}; });
    // lampy mimo zastřešení po 24 m
    const lamps = []; for (const p of this.P) { p.lamp = []; for (let s = 10; s < p.L - 4; s += 24) { const q = this.on(p, s); if (!p.sh || !this.roofed(...q.m)) { p.lamp.push(s); lamps.push([...q.m, q.a, q.y]); } } }
    const mat = this.patch(this.std({}), {k: 'stp', b: 1, vd: 'attribute vec4 pu;attribute float li;varying vec4 vU;varying float vI;', v: 'vU=pu;vI=li;', fd: 'varying vec4 vU;varying float vI;', c: `
      float s=vU.z,k=vU.w,fw=fwidth(vU.x)+fwidth(s)+.0005,nr=smoothstep(.09,.02,fw);vec3 c;xR=mix(.8,.3,wet);
      if(k<.5){float e=min(vU.x,vU.y);vec2 p=vec2(vU.x<vU.y?vU.x:-vU.y,s);
        // zámková dlažba 20 × 10 cm na vazbu
        vec2 q=vec2(p.y/.2+.5*mod(floor(p.x/.1),2.),p.x/.1),f=abs(fract(q)-.5);float j=smoothstep(.43,.49,max(f.x+.0,f.y))*nr,t=h1(mod(floor(q),211.));c=vec3(.265,.26,.248)*(1.+(t-.5)*.2*nr)*(1.-.4*j)*(.86+.28*ns(vW.xz*.35));xB=-.006*j+.0015*ns(vW.xz*60.);
        // hrana z betonových desek, kontrastní pruh a drážkovaná vodicí linie
        float ed=step(e,.58);vec2 g=vec2(fract(s/1.)-.5,0.);float jj=smoothstep(.485,.497,abs(g.x))*nr;vec3 a=vec3(.36,.355,.342)*(.88+.22*ns(vW.xz*2.3))*(1.-.45*jj);c=mix(c,a,ed);xB=mix(xB,-.005*jj+.0012*ns(vW.xz*90.),ed);
        float wl=smoothstep(.07+fw*.5,.07-fw*.5,abs(e-.86));c=mix(c,vec3(.68,.67,.63)*(.8+.25*ns(vW.xz*3.)),wl*.92);
        float tz=smoothstep(.2+fw*.5,.2-fw*.5,abs(e-1.14)),gr=smoothstep(.2,.34,abs(fract(e/.05)-.5));c=mix(c,vec3(.2,.195,.185)*(1.-.35*gr*nr),tz);xB=mix(xB,-.004*gr*nr,tz);
        // žvýkačky a skvrny
        vec2 w=vW.xz*3.;float sp=step(.86,h1(floor(w)))*smoothstep(.11,.07,length(fract(w)-.5-(vec2(h1(floor(w)+3.),h1(floor(w)+7.))-.5)*.6));c*=1.-.35*sp*nr;}
      else{float y=vU.y;c=vec3(.36,.35,.33)*(.75+.35*ns(vec2(s*.9,y*5.)));c*=1.-.45*smoothstep(.485,.497,abs(fract(s)-.5))*nr;c*=mix(1.,.42,step(.17,y));c=mix(c,vec3(.13,.1,.075),smoothstep(.25,.75,y)*.6);xB=0.;}
      float sn=snow*(k<.5?.75*smoothstep(.0,.3,snow*1.3-vI*0.-ns(vW.xz*.5)*.5):0.)*step(vI,1.5);c=mix(c*mix(1.,.72,wet*step(vI,1.5)),vec3(.86,.89,.93),sn);
      diffuseColor.rgb=c;xE=c*(lampL(0.)*.6+vec3(1.,.93,.82)*night*(vI>1.5?.5:vI*.8*(1.-.55*sn)));`});
    for (const p of this.P) {
      const g = new T.BufferGeometry(), P = [], U = [], I = [], L = [], N = [], c = p.c, x0 = c[0].m[0], z0 = -c[0].m[1]; let n = 0;
      const li = q => { if (p.sh && this.roofed(...q.m)) return 2; let d = 99; for (const s of p.lamp) d = Math.min(d, Math.abs(s - q.s)); return .12 + .9 / (1 + (d / 4.5) ** 2); };
      const put = (x, y, z, nx, ny, nz, u, l) => { P.push(x - x0, y, z - z0); N.push(nx, ny, nz); U.push(...u); L.push(l); return n++; };
      c.forEach((q, i) => { const W = Math.hypot(q.r[0] - q.l[0], q.r[1] - q.l[1]), e = li(q); put(q.l[0], q.y, -q.l[1], 0, 1, 0, [q.f & 1 ? 0 : 99, q.f & 2 ? W : 99, q.s, 0], e); put(q.r[0], q.y, -q.r[1], 0, 1, 0, [q.f & 1 ? W : 99, q.f & 2 ? 0 : 99, q.s, 0], e); if (i) { const a = n - 4; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
      const lo = Math.max(1.2, ...c.map(q => q.y - Math.min(this.zat(...q.l), this.zat(...q.r)) + .3));
      for (const [k, sg] of [['l', -1], ['r', 1]]) c.forEach((q, i) => { const W = Math.hypot(q.r[0] - q.l[0], q.r[1] - q.l[1]) || 1, nx = (q.r[0] - q.l[0]) / W * sg, ny = (q.r[1] - q.l[1]) / W * sg, e = Math.min(1, li(q)) * .4; for (const [o, y] of [[0, 0], [0, .17], [-.14, .17], [-.14, lo]]) put(q[k][0] + nx * o, q.y - y, -(q[k][1] + ny * o), nx, 0, -ny, [0, y, q.s, 1], e); if (i) for (const j of [0, 1, 2]) { const a = n - 8 + j; I.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); } });
      for (const q of [c[0], c[c.length - 1]]) { const a = Math.atan2(c[c.length - 1].m[1] - c[0].m[1], c[c.length - 1].m[0] - c[0].m[0]) + (q == c[0] ? Math.PI : 0), k = n; for (const [w, y] of [['l', 0], ['r', 0], ['l', lo], ['r', lo]]) put(q[w][0], q.y - y, -q[w][1], Math.cos(a), 0, -Math.sin(a), [0, y, w == 'l' ? 0 : 5, 1], .2); I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      mat.side = T.DoubleSide; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('pu', new T.Float32BufferAttribute(U, 4)); g.setAttribute('li', new T.Float32BufferAttribute(L, 1)); g.setIndex(I); const m = new T.Mesh(freeGeo(g), mat); m.position.set(x0, 0, z0); m.receiveShadow = true; this.group.add(m);
    }
    // sloup se svítidlem k oběma hranám
    const lm = mergeGeometries([cyl(.055, 5.2, 0, 2.6, 0, 0x8b9396), cyl(.12, .5, 0, .25, 0, 0x5b6264), box(2.1, .05, .05, 0, 5.2, 0, 0x8b9396), ...[-1, 1].flatMap(s => [box(.75, .07, .2, s * .95, 5.22, 0, 0x8b9396), box(.62, .02, .15, s * .95, 5.18, 0, new T.Color(1.6, 1.5, 1.3))])]);
    this.group.add(tiled(lamps, lm, this.mat, this.cells, 420 * this.half, (M, [x, y, a, h]) => M.makeRotationY(a + Math.PI / 2).setPosition(x, h, -y), true, 250));
    this.roofs();
  }
  // místo na ose nástupiště: střed, směr, výška, hrany
  on(p, s) { const c = p.c; let i = 1; while (i < c.length - 1 && c[i].s < s) i++; const a = c[i - 1], b = c[i], t = (s - a.s) / (b.s - a.s || 1), m = (u, v) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; return {m: m(a.m, b.m), l: m(a.l, b.l), r: m(a.r, b.r), y: a.y + (b.y - a.y) * t, a: Math.atan2(b.m[1] - a.m[1], b.m[0] - a.m[0]), f: a.f & b.f}; }
  roofed(x, y, m = 0) { return ROOFS.some(([, ax, ay, bx, by, w]) => { const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, t = (x - ax) * ux + (y - ay) * uy; return t > -m && t < L + m && Math.abs((y - ay) * ux - (x - ax) * uy) < w / 2 + 1; }); }
  // výška povrchu nástupiště, nebo null
  top(x, y) {
    for (const p of this.P) { const b = p.box; if (x < b[0] || y < b[1] || x > b[2] || y > b[3]) continue; const c = p.c;
      for (let i = 1; i < c.length; i++) { const q = [c[i - 1].l, c[i - 1].r, c[i].r, c[i].l]; let s = 0; for (let e = 0; e < 4; e++) { const u = q[e], v = q[(e + 1) % 4]; s += Math.sign((v[0] - u[0]) * (y - u[1]) - (v[1] - u[1]) * (x - u[0])); } if (Math.abs(s) >= 3) return (c[i - 1].y + c[i].y) / 2; } }
    return null;
  }
  roofs() {
    // zastřešení: řada ocelových sloupů do V, dvě mírně skloněné plochy se žlabem uprostřed, pod nimi zářivky; tvar je odhad
    for (const [, ax, ay, bx, by, w] of ROOFS) {
      const L = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax), at = t => [ax + Math.cos(a) * t, ay + Math.sin(a) * t], y0 = this.top(...at(4)) ?? this.zat(...at(4)) + .88, y1 = this.top(...at(L - 4)) ?? this.zat(...at(L - 4)) + .88, h = w / 2, ey = 3.95, vy = 3.55, mid = at(L / 2);
      const make = () => {
        const G = [], n = Math.round(L / 9), WH = 0xc9cdcd, SO = 0xb9b4a8, li = new T.Color(1.5, 1.45, 1.35);
        const quad = (p, c) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap(i => p[i]), 3)); g.computeVertexNormals(); const k = new T.Color(c), v = []; for (let i = 0; i < 6; i++) v.push(k.r, k.g, k.b); g.setAttribute('color', new T.Float32BufferAttribute(v, 3)); G.push(g); };
        // osa x podél, z napříč
        for (const s of [-1, 1]) { const o = [[0, vy, 0], [L, vy, 0], [L, ey, h * s], [0, ey, h * s]], u = o.map(q => [q[0], q[1] + .16, q[2]]); quad(s < 0 ? u : [...u].reverse(), 0x92979a); quad(s < 0 ? [...o].reverse() : o, SO); quad([o[3], o[2], u[2], u[3]], DARK); for (const e of [0, 1]) quad(e ? [o[1], o[2], u[2], u[1]] : [o[0], o[3], u[3], u[0]], DARK); }
        for (let i = 0; i <= n; i++) { const x = Math.min(L - .8, Math.max(.8, i * L / n)); G.push(box(.24, 3.4, .16, x, 1.6, 0, STEEL), box(.36, .1, .36, x, .05, 0, STEEL)); for (const s of [-1, 1]) G.push(bar([x, 2.5, 0], [x, ey - .12, s * h * .72], .055, STEEL), bar([x, vy - .08, 0], [x, ey - .08, s * (h - .08)], .06, STEEL)); }
        for (const s of [-1, 1]) { G.push(box(L, .14, .09, L / 2, vy + (ey - vy) * .72 - .1, s * h * .72, STEEL)); for (let x = 2.4; x < L - 2; x += 4.5) G.push(box(1.5, .06, .13, x, vy + (ey - vy) * .4 - .06, s * h * .4, WH), box(1.44, .02, .1, x, vy + (ey - vy) * .4 - .1, s * h * .4, li)); }
        G.push(box(L, .12, .2, L / 2, vy - .02, 0, DARK)); for (let i = 1; i < n; i += 3) G.push(cyl(.05, 3.5, i * L / n + .25, 1.75, 0, WH));
        const m = new T.Mesh(freeGeo(mergeGeometries(G)), this.mat); m.castShadow = m.receiveShadow = true; m.position.set(ax, y0, -ay); m.rotation.set(0, a, Math.atan2(y1 - y0, L), 'YZX'); return m;
      };
      this.cells.push(new Part(mid[0], -mid[1], 1500, this.group, make));
    }
  }
  // ---------- cedule: název stanice, čísla kolejí, tabule odjezdů podle řádu
  signs() {
    const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = 1024; cv.height = 512; this.cv = cv; const NM = ['České Budějovice', 'České Budějovice severní zast.', 'České Budějovice jižní zast.', 'Nové Hodějovice'], blue = '#14306e';
    c.fillStyle = blue; c.fillRect(0, 0, 1024, 512); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; NM.forEach((t, i) => { c.font = `700 ${i == 1 || i == 2 ? 33 : 46}px Overpass,system-ui,sans-serif`; c.fillText(t, 256, i * 64 + 34, 490); }); for (let i = 0; i < 10; i++) { c.font = '700 50px Overpass,system-ui,sans-serif'; c.fillText(String(i + 1), 32 + i * 64 % 512, (i > 7 ? 5 : 4) * 64 + 35); }
    const t = this.tx = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = this.patch(this.std({map: t, roughness: .5}), {k: 'stn', vd: 'varying vec2 vQ;', v: 'vQ=uv;', fd: 'varying vec2 vQ;', c: 'float b=step(.5,vQ.x);xR=.35;xE=diffuseColor.rgb*(b*(.35+night*1.1)+(1.-b)*(lampL(1.5)+night*.5));'});
    const P = [], N = [], V = [], X = [], C = [], fr = [];
    // deska čitelná z obou stran; střed, směr nápisu a, rozměr, výřez plátna v bodech
    const put = (x, y, z, a, w, h, [u, v, uw, vh]) => { const cs = Math.cos(a), sn = Math.sin(a); fr.push([x, y, z, a, w, h]); for (const s of [1, -1]) for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const o = (i - .5) * w * s, d = .045 * s; P.push(x + cs * o + sn * d, y + (j - .5) * h, -(z + sn * o - cs * d)); N.push(sn * s, 0, cs * s); V.push((u + i * uw) / 1024, 1 - (v + (1 - j) * vh) / 512); } };
    const num = k => { k = +k - 1; return [k * 64 % 512, (k > 7 ? 5 : 4) * 64, 64, 64]; }, post = [];
    for (const p of this.P) { const nm = !p.halt ? 0 : p.halt[0] == 's' ? 1 : p.halt[0] == 'j' ? 2 : 3;
      for (const f of p.L > 150 ? [.06, .94] : [.12, .88]) { const q = this.on(p, p.L * f), o = Math.min(1, Math.hypot(q.r[0] - q.l[0], q.r[1] - q.l[1]) / 5); put(q.m[0], q.y + 2.55, q.m[1], q.a, 3.6, .45, [0, nm * 64 + 2, 512, 60]); post.push([...q.m, q.a, q.y, 1.5]); }
      if (p.sh) for (const f of [.3, .5, .72]) { const q = this.on(p, p.L * f); if (!this.roofed(...q.m, -3)) continue; put(q.m[0] + Math.cos(q.a) * 4, q.y + 2.95, q.m[1] + Math.sin(q.a) * 4, q.a, 3.2, .4, [0, 2, 512, 60]);
        for (const [e, sd] of [[p.no[0], -1], [p.no[1], 1]]) if (e) put(q.m[0] + Math.sin(q.a) * 1.7 * sd * (this.flip(p) ? -1 : 1), q.y + 2.95, q.m[1] - Math.cos(q.a) * 1.7 * sd * (this.flip(p) ? -1 : 1), q.a + Math.PI / 2, .62, .62, num(e)); if (f == .5 && p.ref != '1' || f == .3 && p.ref == '1') put(q.m[0] - Math.cos(q.a) * 2.2, q.y + 2.8, q.m[1] - Math.sin(q.a) * 2.2, q.a + Math.PI / 2, 2.1, 1.05, [512, 0, 512, 256]); } }
    const g = new T.BufferGeometry(); for (const [k, v, s] of [['position', P, 3], ['normal', N, 3], ['uv', V, 2]]) g.setAttribute(k, new T.Float32BufferAttribute(v, s)); const h = new T.Mesh(freeGeo(g), m); this.group.add(h);
    this.group.add(tiled(fr.map(q => [q[0], q[2], q]), box(1, 1, 1, 0, 0, 0, DARK), this.mat, this.cells, 300, (M, [, , [x, y, z, a, w, h]]) => M.makeRotationY(a).scale(new T.Vector3(w + .05, h + .05, .08)).setPosition(x, y, -z), true, 250));
    this.group.add(tiled(post.flatMap(([x, y, a, h, o]) => [-1, 1].map(s => [x + Math.cos(a) * o * s, y + Math.sin(a) * o * s, h])), cyl(.04, 2.8, 0, 1.4, 0, 0x8b9396), this.mat, this.cells, 260, (M, [x, y, h]) => M.makeTranslation(x, h, -y), true, 250));
  }
  flip(p) { const q = this.on(p, p.L / 2); return (q.r[0] - q.l[0]) * Math.sin(q.a) - (q.r[1] - q.l[1]) * Math.cos(q.a) < 0; }
  // tabule odjezdů se překreslí jednou za minutu, jen když je kamera poblíž
  board(p, next, cx, cz) {
    const k = p.s / 60 | 0; if (k == this.tk || !this.tx || Math.hypot(cx - 1060, cz - 40) > 260) return; this.tk = k; const c = this.cv.getContext('2d'); c.fillStyle = '#05070a'; c.fillRect(512, 0, 512, 256); c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#9fb4c8'; c.font = '600 19px Overpass,system-ui,sans-serif'; c.fillText('Odjezdy podle jízdního řádu', 526, 18, 330); c.textAlign = 'right'; c.fillText('kolej', 1012, 18);
    next(p, 7).forEach(([t, q], i) => { const y = 48 + i * 31, m = (Math.floor(t) + 1440) % 1440; c.fillStyle = '#ffd36b'; c.font = '700 23px Overpass,system-ui,sans-serif'; c.textAlign = 'left'; c.fillText(`${m / 60 | 0}:${String(m % 60).padStart(2, '0')}`, 526, y); c.fillText(q[1], 600, y); c.fillText(q[4], 652, y, 300); c.textAlign = 'right'; c.fillText(q[6], 1006, y); }); this.tx.needsUpdate = true;
  }
  // ---------- kolejnice a svah lože do 170 m; štěrk a pražce kreslí shader v main.js
  tracks(R) {
    const Z = new Map(), S = 120, X = this.D.lx, lx = new Map(); for (const [x, y] of X) { const k = Math.floor(x / S) + ',' + Math.floor(y / S); (lx.get(k) || lx.set(k, []).get(k)).push([x, y]); }
    const cross = (x, y) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of lx.get(Math.floor(x / S + i) + ',' + Math.floor(y / S + j)) || []) if (Math.hypot(q[0] - x, q[1] - y) < 7) return true; return false; };
    // stejné dělení jako roadsMesh, jinak by kolejnice neseděla na loži
    let o = 0; for (let q = 0; q < R.n.length; q++) { const n = R.n[q]; if (R.c[q] == 16) { const p = []; for (let i = 0; i < n; i++) p.push([R.p[(o + i) * 2] / 100, R.p[(o + i) * 2 + 1] / 100]); const d = [p[0]]; for (let i = 1; i < n; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let e = R.fine(...a) || R.fine(...b); for (let k = 10; k < L && !e; k += 10) e = R.fine(a[0] + (b[0] - a[0]) * k / L, a[1] + (b[1] - a[1]) * k / L); const s = Math.ceil(L / (e ? 4 : 12)); for (let k = 1; k <= s; k++) d.push([a[0] + (b[0] - a[0]) * k / s, a[1] + (b[1] - a[1]) * k / s]); }
      for (let i = 1; i < d.length; i++) { const k = Math.floor((d[i][0] + d[i - 1][0]) / 2 / S) + ',' + Math.floor((d[i][1] + d[i - 1][1]) / 2 / S); (Z.get(k) || Z.set(k, []).get(k)).push([d[i - 1], d[i], d[Math.max(0, i - 2)], d[Math.min(d.length - 1, i + 1)]]); } } o += n; }
    this.Z = Z; this.S = S;
    const mat = this.patch(this.std({side: T.DoubleSide}), {k: 'str', vd: 'attribute vec3 ru;varying vec3 vU;', v: 'vU=ru;', fd: STONE + 'varying vec3 vU;', c: `
      vec3 c;if(vU.z>.5){vec2 q=vW.xz;float n=ns(q*19.),g=ns(q*7.),nr=smoothstep(.09,.025,length(fwidth(q)));vec2 sq=nr>0.?stone(mod(q,512.)*24.+(vec2(ns(q*31.),ns(q*31.+9.))-.5)*.9):vec2(.5,.3);float g1=.14+.72*sq.x-.5*(1.-smoothstep(0.,.45,sq.y));c=mix(vec3(.165,.145,.122),vec3(.125,.112,.085),smoothstep(.2,1.,vU.x))*(.86+.28*ns(q*.45))*(1.+((g1-.5)*.95+(g-.5)*.45)*nr);xR=.95;}
      else{float y=vU.y,h=smoothstep(.103,.112,y);c=mix(vec3(.14,.078,.045)*(.8+.45*ns(vec2(vU.x*3.,y*30.))),vec3(.42,.415,.41),h);xR=mix(.85,.22,h);xS=.3*h;
        // upevnění na pražci
        float t=abs(fract(vU.x/.6-.215)-.5);c*=mix(1.,.62,step(t,.12)*step(y,.05));}
      diffuseColor.rgb=mix(c,vec3(.86,.89,.93),snow*(vU.z>.5?.8*smoothstep(.0,.3,snow*1.3-ns(vW.xz*.5)*.4):.25));xE=diffuseColor.rgb*lampL(0.);`});
    // průřez kolejnice: [od osy, výška nad ložem, normála]
    const PR = [[-.07, .006, -.4, .9], [-.018, .03, -1, .2], [-.034, .085, -1, 0], [-.034, .118, -.5, .85], [.034, .118, .5, .85], [.034, .085, 1, 0], [.018, .03, 1, .2], [.07, .006, .4, .9]];
    for (const [k, l] of Z) { const [i, j] = k.split(',').map(Number), cx = (i + .5) * S, cy = (j + .5) * S; this.cells.push(new Part(cx, -cy, (this.half < 1 ? 130 : 190), this.group, () => {
      const P = [], N = [], U = [], I = []; let n = 0; const put = (x, y, z, nx, ny, nz, u, v, w) => { P.push(x - cx, y, z + cy); N.push(nx * 127, ny * 127, nz * 127, 0); U.push(u, v, w); n++; };
      for (const [a, b, a0, b1] of l) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05) continue; const nm = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], e = Math.hypot(x, y) || 1; return [-y / e, x / e, Math.atan2(y, x)]; }, E = [[a, nm(a0, b)], [b, nm(a, b1)]].map(([p, m]) => { const z = s => this.zat(p[0] + m[0] * 1.7 * s, p[1] + m[1] * 1.7 * s, m[2], 2) + .21; return [p, m, z(-1), z(1)]; });
        const hide = L < 40 && cross((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        // na přejezdu jsou kolejnice zapuštěné, stačí ty nakreslené
        const cut = []; if (hide || cross(...a) || cross(...b)) { let u = null; const K = Math.ceil(L); for (let s = 0; s <= K; s++) { const t = s / K, f = !cross(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); if (f && u == null) u = t; if ((!f || s == K) && u != null) { if (t > u) cut.push([u, t]); u = null; } } } else cut.push([0, 1]);
        for (const [t0, t1] of cut) { const F = [t0, t1].map(t => { const [p, m, zl, zr] = E[0], [q, k, wl, wr] = E[1], g = (u, v) => u + (v - u) * t; return {x: g(p[0], q[0]), y: g(p[1], q[1]), nx: g(m[0], k[0]), ny: g(m[1], k[1]), l: g(zl, wl), r: g(zr, wr), s: t * L}; });
          for (const sd of [-.752, .752]) { const b0 = n; for (const f of F) { const z = f.l + (f.r - f.l) * (sd / 3.4 + .5); for (const [o, y, u, v] of PR) put(f.x + f.nx * (sd + o), z + y, -(f.y + f.ny * (sd + o)), f.nx * u, v, -f.ny * u, f.s, y, 0); } for (let e = 0; e < 7; e++) I.push(b0 + e, b0 + e + 1, b0 + e + 8, b0 + e + 1, b0 + e + 9, b0 + e + 8); }
          for (const s of [-1, 1]) { const b0 = n; for (const f of F) for (const [d, u, h] of [[1.58, 0, .012], [2.4, .4, .06], [3.05, 1, 0]]) { const x = f.x + f.nx * d * s, y = f.y + f.ny * d * s, z = s < 0 ? f.l : f.r, g = Math.max(this.zat(x, y, null, 2) - .03, z - .9); put(x, h ? z - h : Math.min(g, z - .08), -y, f.nx * s * .4, .9, -f.ny * s * .4, u, f.s, 1); } I.push(b0, b0 + 1, b0 + 3, b0 + 1, b0 + 4, b0 + 3, b0 + 1, b0 + 2, b0 + 4, b0 + 2, b0 + 5, b0 + 4); } } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(N), 4, true)); g.setAttribute('ru', new T.Float32BufferAttribute(U, 3)); g.setIndex(I); const m = new T.Mesh(freeGeo(g), mat); m.position.set(cx, 0, -cy); m.receiveShadow = true; return m;
    })); }
  }
  // leží místo na koleji?
  track(x, y, r = 2.4) { const S = this.S; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [a, b] of this.Z.get(Math.floor(x / S + i * .12) + ',' + Math.floor(y / S + j * .12)) || []) { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < r) return true; } return false; }
  // ---------- trakční vedení
  wires() {
    const H = RAIL + 5.38, seg = new Map(), D = this.D, y = (a, b) => this.zat(a, b, null, 2);
    for (const p of D.wire) for (let i = 2; i < p.length; i += 2) { const ax = p[i - 2], ay = p[i - 1], bx = p[i], by = p[i + 1], L = Math.hypot(bx - ax, by - ay); if (L < .1) continue; const za = y(ax, ay) + H, zb = y(bx, by) + H, k = Math.floor(ax / 400) * 1000 + Math.floor(ay / 400); let s = seg.get(k); if (!s) seg.set(k, s = []); const n = Math.max(2, Math.ceil(L / 7)), sag = Math.min(.95, L * L / 3000), at = t => [ax + (bx - ax) * t, -(ay + (by - ay) * t), za + (zb - za) * t], m = t => under(ax + (bx - ax) * t, ay + (by - ay) * t) ? .15 : 1.35 - sag * 4 * t * (1 - t);
      s.push(ax, za, -ay, bx, zb, -by); for (let q = 0; q < n; q++) { const u = q / n, v = (q + 1) / n, a = at(u), b = at(v); s.push(a[0], a[2] + m(u), a[1], b[0], b[2] + m(v), b[1]); if (q) s.push(a[0], a[2], a[1], a[0], a[2] + m(u), a[1]); } }
    const lm = thin(new T.LineBasicMaterial({color: 0x22262a, transparent: true, opacity: .6}), 90); for (const s of seg.values()) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(s, 3)); const l = new T.LineSegments(freeGeo(g), lm); l.visible = false; this.group.add(l); this.cells.push({hi: l, x: g.boundingSphere.center.x, z: g.boundingSphere.center.z, d: 650}); }
    // stožár s konzolou: osa x míří ke koleji 3 m daleko, výška od temene
    const ISO = 0x33211c, CN = 0x8d9490, ins = (a, b) => [bar(a, b, .05, ISO), ...[.25, .5, .75].map(t => { const p = a.map((v, i) => v + (b[i] - v) * t); return bar(p.map((v, i) => v - (b[i] - a[i]) * .04), p.map((v, i) => v + (b[i] - a[i]) * .04), .085, ISO, 6); })];
    const arm = [...ins([.12, 7.15, 0], [.55, 7.12, 0]), bar([.55, 7.12, 0], [2.95, 6.82, 0], .03, CN), ...ins([.12, 5.75, 0], [.5, 5.95, 0]), bar([.5, 5.95, 0], [2.7, 6.86, 0], .035, CN), bar([1.1, 6.2, 0], [2.5, 5.95, 0], .025, CN), bar([2.5, 5.95, 0], [3, 5.4, 0], .015, CN)];
    const mast = mergeGeometries([cyl(.13, 11, 0, 2.4, 0, CN, 8), box(.62, 2.6, .62, 0, -1.55, 0, 0x8c8a84), box(.3, .18, .02, .1, 2.2, .14, 0xe8e8e2), ...arm]);
    this.group.add(tiled(D.mast, mast, this.mat, this.cells, 750 * this.half + 100, (M, [x, z, a, o]) => M.makeRotationY(a).scale(new T.Vector3(o / 3, 1, 1)).setPosition(x, y(x + Math.cos(a) * o, z + Math.sin(a) * o) + RAIL, -z)));
    // brány: příhradové nohy a břevno po dílech, nad každou kolejí závěs
    const legs = [], beam = [], hang = []; for (const [ax, ay, bx, by, o] of D.gate) { const L = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax), at = t => [ax + Math.cos(a) * t, ay + Math.sin(a) * t], m = at(o[o.length >> 1]), h = y(...m) + RAIL, n = Math.max(1, Math.round(L / 1.5)), lg = [0, L]; if (Math.max(...o) > L) o.length = 1;
      for (let r = 0; r < 3; r++) { lg.sort((p, q) => p - q); let w = 0, W = 34; for (let i = 1; i < lg.length; i++) if (lg[i] - lg[i - 1] > W) { w = i; W = lg[i] - lg[i - 1]; } if (!w) break; const c = (lg[w] + lg[w - 1]) / 2; let best = null; for (let i = 1; i < o.length; i++) { const g = o[i] - o[i - 1], q = (o[i] + o[i - 1]) / 2; if (g > 6.5 && q > lg[w - 1] + 5 && q < lg[w] - 5 && (best == null || Math.abs(q - c) < Math.abs(best - c))) best = q; } if (best == null) break; lg.push(best); }
      for (const t of lg) legs.push([...at(t), a, h]); for (let i = 0; i < n; i++) beam.push([...at((i + .5) * L / n), a, h, L / n / 1.5]); for (const t of o) hang.push([...at(t), a, h, y(...at(t)) + RAIL]); }
    const lat = (w, h, d, L, v) => { const g = [], e = [[-w, -d], [w, -d], [w, d], [-w, d]]; for (const [a, b] of e) g.push(v ? box(.09, L, .09, a, L / 2, b, CN) : box(L, .08, .08, 0, h + a, b, CN)); return g; };
    const leg = mergeGeometries([...lat(.24, 0, .24, 8.5, 1), ...[-1, 1].flatMap(s => Array.from({length: 11}, (_, i) => bar([-.24, i * .77, s * .24], [.24, i * .77 + .77, s * .24], .022, CN, 4))), ...[-1, 1].flatMap(s => Array.from({length: 11}, (_, i) => bar([s * .24, i * .77, -.24], [s * .24, i * .77 + .77, .24], .022, CN, 4))), box(.9, 5.4, .9, 0, -2.7, 0, 0x8c8a84)]);
    const bm = mergeGeometries([...lat(.3, 8.1, .22, 1.52, 0), bar([-.75, 7.8, .22], [0, 8.4, .22], .022, CN, 4), bar([0, 8.4, .22], [.75, 7.8, .22], .022, CN, 4), bar([-.75, 7.8, -.22], [0, 8.4, -.22], .022, CN, 4), bar([0, 8.4, -.22], [.75, 7.8, -.22], .022, CN, 4)]);
    const hg = mergeGeometries([bar([0, 7.8, 0], [0, 7.25, 0], .035, CN), ...ins([0, 7.25, 0], [0, 6.78, 0]), bar([1.25, 7.8, 0], [1.25, 5.8, 0], .04, CN), ...ins([1.25, 5.9, 0], [.85, 5.86, 0]), bar([.85, 5.86, 0], [0, 5.4, 0], .016, CN)]), sc = new T.Vector3(1, 1, 1), G = 850 * this.half + 100;
    this.group.add(tiled(legs, leg, this.mat, this.cells, G, (M, [x, z, a, h]) => M.makeRotationY(a).setPosition(x, h - RAIL, -z)), tiled(beam, bm, this.mat, this.cells, G, (M, [x, z, a, h, k]) => M.makeRotationY(a).scale(sc.set(k, 1, 1)).setPosition(x, h, -z)), tiled(hang, hg, this.mat, this.cells, 420, (M, [x, z, a, h, y]) => M.makeRotationY(a).setPosition(x, Math.min(y, h + .4), -z)));
  }
  // ---------- návěstidla v základním stavu (stůj, posun zakázán), výměníky a zarážedla
  gear() {
    const D = this.D, R = new T.Color(2.4, .06, .03), B = new T.Color(.1, .3, 2.6), OFF = 0x14161a, WH = 0xe4e4de, RD = 0xb3261e, BL = 0x1d4c9c, disc = (y, c, z = -.115, x = 0) => { const g = new T.CircleGeometry(.085, 12).rotateY(Math.PI).translate(x, y, z), k = cyl(.1, .1, 0, 0, 0, OFF, 10).rotateX(Math.PI / 2).translate(x, y, z + .05), q = g.toNonIndexed(), n = q.attributes.position.count, a = [], w = new T.Color(c); for (let i = 0; i < n; i++) a.push(w.r, w.g, w.b); q.setAttribute('color', new T.Float32BufferAttribute(a, 3)); q.deleteAttribute('uv'); return [q, k]; };
    // čelo míří proti vlaku, tedy k zápornému z
    const stripe = (h, c) => Array.from({length: Math.round(h / .5)}, (_, i) => cyl(.06, .5, 0, i * .5 + .25, 0, i % 2 ? c : WH, 8));
    const main = mergeGeometries([...stripe(3.5, RD), cyl(.055, 2.3, 0, 4.6, 0, 0x565c5e), box(.46, 1.5, .1, 0, 4.75, -.05, OFF), ...[[5.33, OFF], [5.05, OFF], [4.77, R], [4.49, OFF], [4.21, OFF]].flatMap(([y, c]) => disc(y, c)), box(.42, .26, .02, 0, 3.6, -.08, WH), box(.45, .5, .4, 0, .2, 0, 0x8c8a84), ...[-.2, .2].map(x => box(.025, 5.2, .025, x, 2.9, .32, 0x7d8488)), ...Array.from({length: 15}, (_, i) => box(.4, .02, .02, 0, .6 + i * .33, .32, 0x7d8488)), box(.7, .04, .6, 0, 3.8, .3, 0x565c5e)]);
    const mdw = mergeGeometries([box(.4, .3, .35, 0, .15, 0, 0x8c8a84), box(.62, .72, .16, 0, .66, 0, OFF), ...disc(.85, R, -.115, -.15), ...disc(.85, OFF, -.115, .15), ...disc(.6, OFF, -.115, -.15), ...disc(.6, OFF, -.115, .15)]);
    const shu = mergeGeometries([...stripe(2.5, BL), box(.3, .62, .1, 0, 2.75, -.05, OFF), ...disc(2.9, B), ...disc(2.6, OFF), box(.3, .18, .02, 0, 2.2, -.08, WH), box(.4, .45, .4, 0, .15, 0, 0x8c8a84)]), sdw = mergeGeometries([box(.35, .25, .3, 0, .12, 0, 0x8c8a84), box(.3, .55, .15, 0, .5, 0, OFF), ...disc(.62, B), ...disc(.38, OFF)]);
    const put = (M, [x, y, h]) => M.makeRotationY(h + Math.PI / 2).setPosition(x, this.top(x, y) ?? this.zat(x, y, null, 2) + .12, -y); [main, mdw, shu, sdw].forEach((g, k) => this.group.add(tiled(D.sig.filter(q => q[3] == k), g, this.mat, this.cells, k & 1 ? 260 : 480, put)));
    // elektrický výměník s táhly k jazykům výhybky; osa z podél koleje, x od koleje
    const sw = mergeGeometries([box(.34, .26, .95, 0, .26, 0, 0x6a6f70), box(.4, .1, 1.05, 0, .1, 0, 0x55595a), box(1.6, .03, .05, -.95, .22, .2, RUST), box(1.6, .03, .05, -.95, .22, -.2, RUST)]);
    this.group.add(tiled(D.sw, sw, this.mat, this.cells, 200, (M, [x, y, h, s]) => M.makeRotationY(h + Math.PI / 2 + (s < 0 ? Math.PI : 0)).setPosition(x, this.zat(x, y, null, 2) + .1, -y)));
    const bf = mergeGeometries([box(2.6, .34, .16, 0, 1.05, 0, RD), ...[-.95, 0, .95].map(x => box(.42, .345, .17, x, 1.05, 0, WH)), ...[-.75, .75].flatMap(x => [box(.12, 1.05, .16, x, .55, .1, STEEL), bar([x, .95, .1], [x, .15, 1.7], .055, STEEL), box(.14, .12, 1.8, x, .14, .9, RUST)]), ...[-.88, .88].flatMap(x => [bar([x, 1.05, -.05], [x, 1.05, -.4], .08, DARK, 8), bar([x, 1.05, -.4], [x, 1.05, -.45], .2, DARK, 12)])]);
    this.group.add(tiled(D.buf, bf, this.mat, this.cells, 350, (M, [x, y, h]) => M.makeRotationY(h + Math.PI / 2).setPosition(x, this.zat(x, y, null, 2) + .21, -y)));
  }
}
