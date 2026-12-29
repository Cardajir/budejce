// Okolí kolejí: přejezdy se závorami a světly, protihlukové stěny a odstavené vozy (data/rails.json z tools/build_rails.py).
// Přejezdy a stěny jsou z OSM. Závory se řídí polohou vlaků podle řádu, ne skutečným stavem. Odstavené vozy a výška stěn jsou odhad.
import * as T from 'three';
import {mergeGeometries, mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {tiled, box, cyl} from './street.js';
import {freeGeo, part} from './mem.js';

// štěrk: buňky kolem náhodných středů, x odstín kamene, y vzdálenost od spáry
export const STONE = `vec2 stone(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,t=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),q=mod(i+g,311.);float h=h1(q);vec2 d=g+.12+.76*vec2(h,h1(q+17.))-f;float l=dot(d,d);if(l<a){b=a;a=l;t=h;}else b=min(b,l);}return vec2(fract(t*7.31),sqrt(b)-sqrt(a));}`;

const RAIL = .33, IRON = 0x26282a, RUST = 0x3f2c22, GREY = 0x6d7274, WH = 0xdedcd4, RD = 0xb01f1a, PAINT = new T.Color(1, 0, 1), CASE = new T.Color(0, 1, 1), LOAD = new T.Color(1, 1, 0), X = new T.Vector3(), S = new T.Vector3(), M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
const rod = (a, b, r, c, s = 4) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), L = d.length(); return cyl(r, L, 0, L / 2, 0, c, s).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(...a); };
// hranol podle průřezu [x, y] vytažený podél z
const prism = (pts, L, c) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))), g = new T.ExtrudeGeometry(s, {depth: L, bevelEnabled: false}).translate(0, 0, -L / 2), b = box(1, 1, 1, 0, 0, 0, c).attributes.color.array, n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = b[i % 3]; g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };

// ---------- nákladní vozy; z podél koleje, výška 0 je temeno kolejnice
function frame(L, bg) {
  const G = [box(.3, .26, L - 1.2, -.62, 1.06, 0, IRON), box(.3, .26, L - 1.2, .62, 1.06, 0, IRON), box(.9, .1, L - 3, 0, .98, 0, IRON)];
  for (const s of [-1, 1]) { const z = s * (L / 2 - .62); G.push(box(2.6, .34, .16, 0, 1.05, z, IRON), box(.14, .2, .5, 0, 1, z + s * .25, IRON)); for (const x of [-.875, .875]) G.push(cyl(.09, .42, 0, 0, 0, IRON, 7).rotateX(Math.PI / 2).translate(x, 1.06, z + s * .26), cyl(.22, .05, 0, 0, 0, GREY, 10).rotateX(Math.PI / 2).translate(x, 1.06, z + s * .48)); G.push(box(.03, .7, .35, 1.3 * s, .75, z - s * .3, GREY));
    G.push(box(1.5, .55, 2.3, 0, .62, s * bg, IRON)); }   // zdálky stačí hmota podvozku
  G.push(cyl(.2, 1, 0, 0, 0, IRON, 8).rotateX(Math.PI / 2).translate(.75, .72, .4)); return G;
}
// podvozek zblízka: dvě dvojkolí, rám, ložiska a pružiny
function bogie() {
  const G = []; for (const d of [-.9, .9]) for (const x of [-1, 1]) G.push(cyl(.46, .13, 0, 0, 0, IRON, 14).rotateZ(Math.PI / 2).translate(x * .79, .46, d), box(.2, .26, .34, x * 1.02, .5, d, RUST), box(.05, .3, .5, x * 1.02, .62, d, IRON));
  for (const x of [-1, 1]) G.push(box(.12, .2, 2.2, x, .74, 0, RUST), box(.18, .34, .5, x, .56, 0, RUST)); return G;
}
const BG = [4.5, 5, 8.5, 7.1, 4.1];   // půlrozvor podvozků podle druhu
const WAGON = [
  () => { const L = 14, G = frame(L, 4.5), l = 12.6, w = 1.4; G.push(box(2.8, .1, l, 0, 1.24, 0, PAINT), box(2.62, .5, l - .3, 0, 1.55, 0, LOAD)); for (const s of [-1, 1]) { G.push(box(.05, 1.95, l, s * w, 2.2, 0, PAINT), box(.12, .12, l + .1, s * w, 3.2, 0, PAINT), box(2.8, 1.95, .05, 0, 2.2, s * l / 2, PAINT), box(2.9, .12, .12, 0, 3.2, s * l / 2, PAINT), box(.1, .1, l, s * (w + .03), 1.3, 0, PAINT)); for (let i = 0; i < 9; i++) G.push(box(.1, 1.9, i % 4 ? .09 : .16, s * (w + .06), 2.2, (i / 8 - .5) * (l - .2), PAINT)); for (const x of [-.7, 0, .7]) G.push(box(.08, 1.9, .1, x, 2.2, s * (l / 2 + .05), PAINT)); } return G; },
  () => { const L = 15.2, G = frame(L, 5), l = 12, r = 1.42, y = 2.75, t = cyl(r, l, 0, 0, 0, PAINT, 18).rotateX(Math.PI / 2).translate(0, y, 0); G.push(t); for (const s of [-1, 1]) { const g = box(1, 1, 1, 0, 0, 0, PAINT).attributes.color.array, c = new T.SphereGeometry(r, 18, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .32, 1).rotateX(s * Math.PI / 2).translate(0, y, s * l / 2).toNonIndexed(), a = new Float32Array(c.attributes.position.count * 3); for (let i = 0; i < a.length; i++) a[i] = g[i % 3]; c.setAttribute('color', new T.BufferAttribute(a, 3)); c.deleteAttribute('uv'); G.push(c, box(2.1, .5, .5, 0, 1.4, s * 5, IRON)); for (const x of [-.24, .24]) G.push(rod([x * s + .9 * s, 1.1, s * 1.1], [x * s + .9 * s, 4.25, s * 1.1], .02, GREY)); }
    G.push(box(.7, .04, 4.2, 0, y + r + .1, 0, GREY), cyl(.3, .3, 0, y + r + .1, 0, GREY, 12)); for (const x of [-.42, .42]) G.push(box(.03, .03, 4.2, x, y + r + .75, 0, GREY), ...[-2, 0, 2].map(z => box(.03, .7, .03, x, y + r + .42, z, GREY))); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) G.push(box(.5, .025, .025, s * .9, 1.4 + i * .33, s * 1.1, GREY)); for (const z of [-3.6, 3.6]) G.push(cyl(r + .025, .1, 0, 0, 0, GREY, 18).rotateX(Math.PI / 2).translate(0, y, z)); return G; },
  () => { const L = 23.2, G = frame(L, 8.5), l = 21.8, w = 1.42; G.push(prism([[-w, 1.2], [w, 1.2], [w, 3.35], [w * .86, 3.75], [w * .5, 4.02], [0, 4.1], [-w * .5, 4.02], [-w * .86, 3.75], [-w, 3.35]], l, PAINT)); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) G.push(box(.05, 2.3, .07, s * (w + .02), 2.4, (i / 4 - .5) * (l - .2), GREY)); G.push(box(.07, .09, l, s * (w + .03), 1.28, 0, GREY), box(.07, .07, l, s * (w + .03), 3.42, 0, GREY)); for (const z of [-5.4, .4, 5.9]) G.push(box(.05, .5, .05, s * (w + .06), 2, z, IRON)); G.push(prism([[-w - .03, 1.15], [w + .03, 1.15], [w + .03, 3.4], [w * .5, 4.06], [-w * .5, 4.06], [-w - .03, 3.4]], .1, PAINT).translate(0, 0, s * l / 2)); } return G; },
  () => { const L = 19.7, G = frame(L, 7.1); for (const s of [-1, 1]) G.push(box(.16, .3, 18.4, s * 1.1, 1.05, 0, IRON)); for (const [z, l] of [[-3.1, 12.1], [6.35, 6.06]]) { G.push(box(2.38, 2.5, l - .1, 0, 2.5, z, CASE)); for (const s of [-1, 1]) { for (const x of [-1.17, 1.17]) G.push(box(.12, 2.6, .12, x, 2.5, z + s * (l / 2 - .06), CASE)); for (const y of [1.25, 3.75]) G.push(box(2.44, .12, .1, 0, y, z + s * (l / 2 - .05), CASE), box(.1, .12, l, s * 1.17, y, z, CASE)); for (const x of [-.75, -.35, .35, .75]) G.push(box(.04, 2.3, .04, x, 2.5, z + s * (l / 2 + .0), GREY)); } } return G; },
  () => { const L = 13.5, G = frame(L, 4.1), l = 10.6, w = 1.42, P = [[-.55, 1.15], [.55, 1.15], [w, 2.25], [w, 3.75], [-w, 3.75], [-w, 2.25]]; G.push(prism(P, l, PAINT), box(2.6, .06, l - .3, 0, 3.77, 0, LOAD)); for (const s of [-1, 1]) { G.push(box(.1, .12, l + .1, s * w, 3.78, 0, PAINT), box(2.9, .12, .1, 0, 3.78, s * l / 2, PAINT)); for (let i = 0; i < 8; i++) { const z = (i / 7 - .5) * (l - .15); G.push(box(.09, 1.5, .09, s * (w + .04), 3, z, PAINT)); if (i % 2) G.push(rod([s * (w + .04), 2.25, z], [s * .62, 1.2, z], .045, PAINT)); } G.push(box(2.3, .06, .9, 0, 1.25, s * 5.8, GREY)); for (const x of [-1.2, 1.2]) G.push(rod([x, 1.2, s * 6.2], [x, 3.7, s * 5.3], .035, GREY)); } return G; }
];
// nátěr podle druhu vozu: 0 hnědá, 1 šedá, 2 zelená, 3 modrá, 4 světle šedá, 5 tmavá
const TINT = [[0, 0, 0, 1, 2, 0], [1, 4, 5, 1, 4, 0], [4, 1, 3, 4, 1, 1], [0, 1, 2, 3, 4, 5], [0, 1, 0, 5, 0, 1]];

export class Railside {
  constructor(D, o) {
    Object.assign(this, o); this.D = D; this.group = new T.Group(); this.px = []; this.ts = null; this.k = 0;
    this.wagons(); this.walls(); this.crossings();
  }
  put(l, g, mat, d, set, sh = true) { if (l.length) this.group.add(tiled(l, mergeVertices(mergeGeometries(g.map(q => q.index ? q.toNonIndexed() : q)), 1e-3), mat, this.cells, d * (this.half || 1), set, sh)); }
  wagons() {
    // druh nátěru nese nepatrně zvětšená šířka vozu (o 0,4 % na stupeň)
    const mat = this.patch(this.std({vertexColors: true, side: T.DoubleSide}), {k: 'nv', vd: 'varying vec3 vP;varying vec3 vN;flat varying vec2 vI;', v: 'vP=position;vN=normal;vI=vec2(0.);\n#ifdef USE_INSTANCING\nvI=vec2(floor((length(instanceMatrix[0].xyz)-1.)/.004+.5),fract(dot(floor(instanceMatrix[3].xz*2.),vec2(.0371,.0717))));\n#endif\n', fd: STONE + 'varying vec3 vP;varying vec3 vN;flat varying vec2 vI;', c: `
      vec3 k=diffuseColor.rgb,c=k;float y=vP.y,z=vP.z,w=length(fwidth(vP))+.002,nr=smoothstep(.09,.015,w),pt=step(.9,k.r)*step(k.g,.1)*step(.9,k.b),cs=step(k.r,.1)*step(.9,k.g)*step(.9,k.b),ld=step(.9,k.r)*step(.9,k.g)*step(k.b,.1),n1=ns(vec2(z*1.1,y*.8)+vI.y*37.),st=ns(vec2(z*7.+vP.x*5.,y*.6)+vI.y*19.);
      float t=vI.x;if(cs>.5)t=floor(6.*fract(vI.y*5.3+step(3.2,z)*.37));
      vec3 a=t<.5?vec3(.125,.064,.047):t<1.5?vec3(.24,.245,.24):t<2.5?vec3(.07,.105,.08):t<3.5?vec3(.06,.1,.16):t<4.5?vec3(.42,.42,.4):vec3(.07,.072,.075);
      if(pt+cs>.5){c=a*(.8+.35*n1);float sd=step(abs(vN.y),.6);if(cs>.5&&abs(vP.x)>1.1){float g=abs(fract(z/.28)-.5);c*=mix(1.,.62+.6*smoothstep(.15,.3,g),nr*step(1.4,y)*step(y,3.65));}
        c=mix(c,vec3(.13,.06,.032)*(.7+.6*n1),smoothstep(.62,.9,st)*(.35+.4*smoothstep(3.2,1.2,y))*sd);c=mix(c,vec3(.1,.085,.07),(1.-sd)*.45*n1+sd*.4*smoothstep(1.9,1.1,y));
        // popisové pole s číslem je jen naznačené
        float px=abs(vP.x)>1.?1.:0.;vec2 q=vec2(z-sign(vP.x)*3.4,y-1.95);float m=px*step(abs(q.x),.75)*step(abs(q.y),.22)*step(.35,h1(floor(vec2(q.x/.085,q.y/.11))))*step(.25,fract(q.y/.11))*step(.2,fract(q.x/.085));c=mix(c,vec3(.5),m*nr*(1.-cs)*.8);}
      else if(ld>.5){vec2 g=stone(vP.xz*vec2(6.,6.));c=mix(vec3(.028,.027,.027),vec3(.17,.15,.13),step(.55,vI.y))*(.6+.8*g.x)*smoothstep(-.05,.2,g.y);}
      else c*=.75+.5*n1;
      xR=.72;xE=c*lampL(max(y,.5))*1.2;diffuseColor.rgb=mix(c,vec3(.86,.89,.93),snow*.75*step(.6,vN.y));`});
    const pose = (M, x, y, a, w) => { const u = Math.cos(a) * 4.5, v = Math.sin(a) * 4.5, h = this.zat(x + u, y + v), l = this.zat(x - u, y - v); M.compose(X.set(x, (h + l) / 2 + RAIL, -y), Q.setFromEuler(E.set(-Math.atan2(h - l, 9), a + Math.PI / 2, 0, 'YXZ')), S.set(w, 1, 1)); };
    WAGON.forEach((mk, k) => this.put(this.D.v.filter(q => q[3] == k), mk(), mat, 900, (M, [x, y, a, , c]) => pose(M, x, y, a, 1 + .004 * TINT[k][c])));
    this.put(this.D.v.flatMap(([x, y, a, k]) => [-1, 1].map(s => [x + Math.cos(a) * BG[k] * s, y + Math.sin(a) * BG[k] * s, a])), bogie(), mat, 260, (M, [x, y, a]) => pose(M, x, y, a, 1));
  }
  // ---------- protihlukové stěny: díly po čtyřech metrech mezi ocelovými sloupky
  walls() {
    const L = [[], [], [], []]; for (const [k, h, up, p] of this.D.n) for (let i = 2; i < p.length; i += 2) { const dx = p[i] - p[i - 2], dy = p[i + 1] - p[i - 1], l = Math.hypot(dx, dy), n = Math.max(1, Math.round(l / 4)), z = up ? this.zup : this.zat; if (l < .4) continue; for (let q = 0; q < n; q++) { const x = p[i - 2] + dx * (q + .5) / n, y = p[i - 1] + dy * (q + .5) / n, e = .5 * l / n, u = dx / l * e, v = dy / l * e; L[k].push([x, y, Math.atan2(dy, dx), l / n, h, Math.max(z(x + u, y + v), z(x - u, y - v), z(x, y))]); } }
    const mat = this.patch(this.std({vertexColors: true}), {k: 'ps', vd: 'varying vec3 vP;varying vec3 vN;', v: 'vP=position;vN=normal;', fd: 'varying vec3 vP;varying vec3 vN;', c: `
      vec3 c=diffuseColor.rgb;float w=fwidth(vP.x)+fwidth(vP.y)+.0005,nr=smoothstep(.05,.01,w),pn=step(.5,abs(vN.z))*step(abs(vP.x),1.89)*step(vP.y,2.96)*step(.01,c.g),n=ns(vW.xz*.6+vP.y*.3);
      c*=.82+.3*n;float lo=step(vP.y,.42);
      // pohltivé panely se svislým vlnovcem, vodorovné spáry po půl metru
      float g=abs(fract(vP.x/.125)-.5);c*=mix(1.,.72+.5*smoothstep(.12,.34,g),pn*nr*(1.-lo));c*=1.-.4*pn*smoothstep(.02+w,.006,abs(fract(vP.y/.64-.66)-.5)*.64);c=mix(c,vec3(.2,.195,.18)*(.8+.3*n),pn*lo*.8);
      c*=1.-.35*smoothstep(.55,.95,ns(vec2(dot(vW.xz,vec2(1.,1.))*2.,vP.y*.35)))*pn;c=mix(c,vec3(.09,.1,.06),smoothstep(.5,0.,vP.y)*.4);
      xR=.88;diffuseColor.rgb=mix(c,vec3(.86,.89,.93),snow*.8*step(.6,vN.y));xE=c*lampL(max(vP.y,.4));`});
    const post = [box(.18, 3.7, .24, -2, 1.27, 0, 0x7d8385), box(.18, 3.7, .24, 2, 1.27, 0, 0x7d8385)], set = (M, [x, y, a, l, h, z]) => M.compose(X.set(x, z, -y), Q.setFromEuler(E.set(0, a, 0)), S.set(l / 4, h / 3, 1));
    for (const [k, c] of [[0, 0xa39a86], [1, 0x76846f], [3, 0x7a5c3e]]) this.put(L[k], [box(3.96, 3.5, .15, 0, 1.23, 0, c), box(3.98, .07, .22, 0, 3, 0, 0x8d8b84), ...post], mat, 620, set);
    // skleněné stěny: sokl, rám a průhledná výplň, která nepřepíše značku v alfě
    this.put(L[2], [box(3.96, 1, .17, 0, .02, 0, 0x9b978d), box(3.96, .06, .07, 0, 2.98, 0, 0x7d8385), box(3.96, .05, .06, 0, 1.75, 0, 0x7d8385), ...post], mat, 620, set);
    const gl = this.patch(this.std({transparent: true, opacity: .26, roughness: .08, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor}), {k: 'pg', c: 'diffuseColor.rgb=vec3(.2,.27,.26);xR=.08;'}); this.put(L[2], [box(3.9, 2.46, .02, 0, 1.73, 0, 0xffffff)], gl, 420, set, false);
  }
  // ---------- přejezdy
  crossings() {
    const OFF = 0x131518, sign = [], arms = this.arms = [], lamps = this.lamps = [], base = [];
    this.C = this.D.x.map(([x, y, a, o, w, kind, light, dead]) => {
      let W = w; for (const e of this.tr.near(x, y)) { const q = this.tr.proj(e, x, y); if (q[0] < 5 && Math.abs(Math.cos(q[2] - a)) > .8) { W = e.hw || W; break; } }
      const c = {x, y, a, o, W, kind, light, dead, on: 0, ang: 1.5, wait: 0, g: []};
      for (const s of [-1, 1]) { const h = s < 0 ? a : a + Math.PI, ch = Math.cos(h), sh = Math.sin(h), at = (u, v) => { const X = x - ch * (o + u) + sh * v, Y = y - sh * (o + u) - ch * v; return [X, Y, this.zup(X, Y)]; };   // u proti směru jízdy, v doprava
        const p = at(.5, W + .95); sign.push([...p, h, light]); if (light && !dead) for (const [i, u, v] of [[0, -.19, 2.42], [1, .19, 2.42], [2, 0, 2.06]]) lamps.push({c, i, p: [p[0] + sh * u - ch * .1, p[1] - ch * u - sh * .1, p[2] + v], h});
        if (kind) for (const d of kind > 1 ? [1, -1] : [1]) { const q = at(0, d * (W + .75)); arms.push({c, p: q, h: h + d * Math.PI / 2, l: W + (kind > 1 ? .55 : .75)}); base.push([...q, h]); }
        // místo, kde auta před zavřeným přejezdem zastaví
        const b = at(.9, W / 2), v = {x: b[0], y: b[1], h, v: 0, len: .6, ped: 1}; v.box = {x: b[0], y: b[1], h, l: .5, w: Math.max(1.6, W - .7), o: v}; v.boxes = [v.box]; c.g.push(v); }
      return c;
    });
    const mat = this.mat, saltire = r => [box(1.25, .15, .03, 0, 0, 0, WH), box(.3, .152, .034, -.48, 0, 0, RD), box(.3, .152, .034, .48, 0, 0, RD)].map(g => g.rotateZ(r).translate(0, 3.12, .1 + r * .03)), pole = [cyl(.05, 3.5, 0, 1.75, 0, 0x8d9496, 8), box(.42, .5, .42, 0, .05, 0, 0x8c8a84), ...saltire(.5), ...saltire(-.5)];
    const disc = (x, y) => cyl(.125, .1, 0, 0, 0, OFF, 14).rotateX(Math.PI / 2).translate(x, y, .1), set = (M, [x, y, z, h]) => M.makeRotationY(h - Math.PI / 2).setPosition(x, z, -y);
    this.put(sign.filter(q => !q[4]), pole, mat, 340, set); this.put(sign.filter(q => q[4]), [...pole, box(.88, .92, .03, 0, 2.28, .02, WH), box(.8, .84, .05, 0, 2.28, .03, OFF), disc(-.19, 2.42), disc(.19, 2.42), disc(0, 2.06), box(.5, .75, .4, .75, .35, 0, 0x8f9698)], mat, 420, set);
    this.put(base, [box(.42, 1.15, .5, 0, .57, 0, 0xc9cbc8), box(.46, .06, .54, 0, 1.17, 0, 0x8d9496), box(.6, .3, .7, 0, .05, 0, 0x8c8a84)], mat, 420, set);
    // břevno: červenobílé pruhy, vzadu závaží
    const bar = mergeGeometries([...Array.from({length: 8}, (_, i) => box(.5, .12, .06, i * .5 + .25, 0, 0, i % 2 ? RD : WH)), box(.75, .16, .07, -.35, 0, 0, 0x8d9496), box(.28, .4, .2, -.75, -.06, 0, IRON)]), mk = (g, m, n) => { const k = new T.InstancedMesh(freeGeo(g), m, n); k.count = 0; k.frustumCulled = false; k.receiveShadow = true; this.group.add(k); return k; };
    this.am = mk(bar, mat, arms.length); this.am.castShadow = true; const cg = new T.CircleGeometry(.105, 14).toNonIndexed(); cg.setAttribute('color', new T.BufferAttribute(new Float32Array(cg.attributes.position.count * 3).fill(1), 3)); cg.deleteAttribute('uv'); this.lm = mk(cg, mat, lamps.length); this.lm.setColorAt(0, new T.Color(1, 1, 1));
  }
  // staničení přejezdu na trase vlaku, null když po ní nevede
  on(j, k) { const r = this.px[j] ??= this.C.map(c => { const q = this.P[j]; let m = 1e9, s = 0; for (let i = 1; i < q.p.length; i++) { const a = q.p[i - 1], b = q.p[i], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.min(1, Math.max(0, ((c.x - a[0]) * dx + (c.y - a[1]) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(c.x - a[0] - dx * t, c.y - a[1] - dy * t); if (d < m) { m = d; s = q.s[i - 1] + Math.hypot(dx, dy) * t; } } return m < c.o + 1 ? s : null; }); return r[k]; }
  update(p, cx, cz, live, where) {
    const R = 900, dt = this.ts == null ? 99 : p.s - this.ts, jump = dt < 0 || dt > 5; this.ts = p.s; let n = 0;
    this.C.forEach((c, k) => { c.near = Math.hypot(c.x - cx, c.y + cz) < R; if (!c.near) { c.on = 0; c.ang = 1.5; return; }
      // výstraha 30 s před vlakem, závory padají po osmi vteřinách a zvednou se, když mine poslední vůz
      let on = false; for (const b of live) { const s = this.on(b.t[8], k); if (s == null) continue; const h = b.len / 2 || 30; if (Math.abs(s - b.d) > 1500 || b.d - h > s + 6) continue; const f = where(b.t, b.e + 30), d = f && f.d != null ? f.d : b.d + b.v * 30; if (d + h > s - 8) { on = true; break; } }
      if (on) c.on = jump ? 60 : c.on + dt; else c.on = 0; const down = c.on > 8; c.ang = jump ? down ? 0 : 1.5 : Math.min(1.5, Math.max(0, c.ang + (down ? -1 : 1) * dt * .19));
      if (jump && on) this.tr.clear([{x: c.x, y: c.y, h: c.a, l: 2 * c.o + 1.5, w: 2 * c.W}]); if (!on) for (const b of c.g) b.set = 0; });
    this.arms.forEach(a => { if (!a.c.near) return; M4.compose(X.set(a.p[0], a.p[2] + 1.02, -a.p[1]), Q.setFromEuler(E.set(0, a.h, a.c.ang, 'YXZ')), S.set(a.l / 4, 1, 1)); this.am.setMatrixAt(n++, M4); }); this.am.count = n; if (n) part(this.am.instanceMatrix, n); n = 0; const fl = p.s % 1 < .5;
    this.lamps.forEach(l => { if (!l.c.near) return; const on = l.c.on > 0; M4.compose(X.set(l.p[0] - Math.cos(l.h) * .06, l.p[2], -l.p[1] + Math.sin(l.h) * .06), Q.setFromEuler(E.set(0, l.h - Math.PI / 2, 0, 'YXZ')), S.set(1, 1, 1)); this.lm.setMatrixAt(n, M4); this.lm.setColorAt(n++, l.i == 2 ? !on && p.s % 1.5 < .75 ? LIT : DIM : on && fl == !l.i ? RED : DIM); }); this.lm.count = n; if (n) { part(this.lm.instanceMatrix, n); part(this.lm.instanceColor, n); }
  }
  // překážky pro provoz: červená platí hned, auto už stojící na čáře se nechá dojet
  block() { const o = []; for (const c of this.C) if (c.near && c.on > 0) for (const b of c.g) { b.set ||= this.tr.hits(b.box, b) ? 0 : 1; if (b.set) o.push(b); } return o; }
}
const RED = new T.Color(2.8, .05, .03), LIT = new T.Color(1.9, 1.9, 1.75), DIM = new T.Color(.035, .037, .04);
