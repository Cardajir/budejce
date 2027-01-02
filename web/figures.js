// Realistické postavy Microsoft Rocketbox (licence MIT, web/people/LICENSE-ROCKETBOX.md).
// Pohyb je předpočítaný do textury kostí, každá postava je jedna instancovaná síť ve dvou podrobnostech.
import * as T from 'three';
import {freeTex, half} from './mem.js';
import {shrink} from './astc.js';
import {ground, occl, wear, slim, WV, WEAR, HIDE, ASIDE, WF, CLOTH, SHADE} from './figwear.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, NB = 23, HEAD = 6, NECK = 5, CHEST = 4, HAND = [10, 18], ARM = [[7, 8, 9, 10], [15, 16, 17, 18]];
export const POSE = {walk: 0, walkCall: 1, walkHold: 2, idle: 3, text: 4, call: 5, talk: 6, listen: 7, hold: 8, ride: 9, sit: 10, push: 11, halt: 12, scoot: 13};
// část: 0 tělo, 1 hlava, 2 vlasy s průhledností, 3 deštník, 4 telefon, 5 čepice, 6 šála, 7 batoh, 8 kabelka přes rameno, 9 nákup v ruce
// zlomek v an.w je ohlédnutí: nejvíc se otočí hlava, méně krk a ramena
const GLSL = `uniform float cold;uniform highp sampler2D tBone;uniform vec3 hR,hC,hH,hB;attribute vec4 bj,bw,an;attribute vec4 em;varying float vE,vHand,vSk;flat varying float vS;varying float vY;${WV}
mat4 bone(float b,float f){int x=int(b+.5)*3,y=int(f);vec4 a=texelFetch(tBone,ivec2(x,y),0),c=texelFetch(tBone,ivec2(x+1,y),0),d=texelFetch(tBone,ivec2(x+2,y),0);return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);}
mat4 pose(float b){float f=floor(an.y),k=an.y-f,g=f+1.;if(g>=an.z)g=an.w>.5?0.:f;mat4 m=bone(b,an.x+f)*(1.-k)+bone(b,an.x+g)*k;float q=an.w-floor(an.w+.5);if(q==0.)return m;
 q*=abs(b-6.)<.5?3.:abs(b-5.)<.5?1.8:b>3.5&&b<10.5||b>14.5&&b<18.5?.75:abs(b-3.)<.5?.35:0.;float s=sin(q),c=cos(q),z=hH.z*.5;return mat4(c,0.,-s,0.,0.,1.,0.,0.,s,0.,c,0.,-s*z,0.,z-c*z,1.)*m;}`,
  BODY = `vE=em.x;vS=sd.x;vY=position.y;vHand=0.;{float e=floor(em.x+.5);bool nl=sd.z>7.5;float zz=mod(sd.z,8.),bg=floor(zz*.5+.01);bool um=sd.y>.5,ph=mod(zz,2.)>.5,hat=cold>.5&&sd.w>.5&&sd.w<1.5||cold>.5&&sd.w>2.5,sc=cold>.5&&sd.w>1.5;
 for(int i=0;i<4;i++)if(abs(bj[i]-10.)<.5||abs(bj[i]-18.)<.5)vHand+=bw[i];
 vSk=max(1.-cold,max(vHand,step(hH.y-.27,position.y)*step(abs(position.x),.07)));   // kde může být holá kůže
 if(e==0.&&cold>.5)transformed+=normal*.009*(1.-vHand)*smoothstep(.45,.8,position.y);
 ${WEAR}
 if(hat&&(e==1.||e==2.)){vec3 q=(transformed-hH)/vec3(.092,.103,.114);float l=length(q);if(q.y>-.12&&l>.93)transformed=hH+(transformed-hH)*.93/l;}
 mat4 K;vec3 nq=normal;if(e==3.){K=pose(hR.x);transformed=um?(K*vec4(hC,1.)).xyz+position:vec3(0.,-9.,0.);}
 else if(e==9.){K=pose(hR.y);transformed=bg==3.?(K*vec4(hB,1.)).xyz+position:vec3(0.,-9.,0.);}
 else{K=pose(bj.x)*bw.x+pose(bj.y)*bw.y+pose(bj.z)*bw.z;transformed=(K*vec4(transformed,1.)).xyz;nq=mat3(K)*normal;if(e==4.&&!ph||e==5.&&!hat||e==6.&&!sc||e==7.&&bg!=1.||e==8.&&bg!=2.||${HIDE})transformed=vec3(0.,-9.,0.);}
 ${ASIDE}
 #ifdef NRM
 transformedNormal=normalMatrix*(mat3(instanceMatrix)*nq);vNormal=normalize(transformedNormal);
 #endif
 }`;

function tag(g, e, b) { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count; if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); const j = new Float32Array(n * 4), w = new Float32Array(n * 4); for (let i = 0; i < n; i++) b.forEach(([k, v], q) => { j[i * 4 + q] = k; w[i * 4 + q] = v; }); g.setAttribute('bj', new T.BufferAttribute(j, 4)); g.setAttribute('bw', new T.BufferAttribute(w, 4)); g.setAttribute('em', new T.BufferAttribute(new Float32Array(n).fill(e), 1)); return g; }

export class Figures {
  constructor(patch, std, mobile, base = 'people/') { Object.assign(this, {patch, std, mobile, base}); this.all = []; this.group = new T.Group(); this.cold = {value: 0}; this.busy = false; }
  // stáhne seznam a pak postupně postavy vhodné k počasí; po každé hotové se hned začne používat
  async load(season) {
    if (this.season == season) return; this.season = season; if (this.busy) return; this.busy = true;   // změna ročního období rozdělané stahování přeruší
    try {
      this.idx ??= await fetch(this.base + 'people.json').then(r => { if (!r.ok) throw 0; return r.json(); }); for (let s; this.season && s != this.season;) { s = this.season; let ids = Object.keys(this.idx.who).filter(k => this.idx.who[k].t == s || this.idx.who[k].t == 'a'); if (this.mobile) ids = ids.filter((k, i) => i % 2 == 0 || k.includes('Child')).slice(0, 9);
      this.ids = ids; for (const id of ids) { if (this.season != s) break; if (!this.all.some(f => f.id == id)) await this.one(id).catch(() => {}); } }
    } catch { this.season = null; } this.busy = false;
  }
  clips(g) { // kvaterniony klipů a složené pózy: nohy z chůze, ruka z telefonování nebo psaní
    this.cg ??= {}; if (this.cg[g]) return this.cg[g]; const a = this.idx.anim[g], q = new Int16Array(bytes(a.q)), p = new Float32Array(bytes(a.p)), at = {}; let o = 0; for (const [n, c, d] of this.idx.clips[g]) { at[n] = [o, c, d]; o += c; } return this.cg[g] = {q, p, at};
  }
  bake(w, bin) {
    const {q, p, at} = this.clips(w.g), par = this.idx.par, rest = w.rest, R = new T.Matrix4(), rootM = new T.Matrix4().fromArray(w.root), W = Array.from({length: NB}, () => new T.Matrix4()), inv = [], P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), A = new T.Matrix4();
    const rw = []; rest.forEach((r, b) => { rw[b] = new T.Matrix4().compose(P.fromArray(r), Q.fromArray(r, 3), S.fromArray(r, 7)).premultiply(par[b] < 0 ? rootM : rw[par[b]]); inv[b] = rw[b].clone().invert(); });
    const k = rw[1].elements[13] / (w.g == 'female' ? .9194 : .8952), travel = w.g == 'female' ? 1.4565 : 1.214;
    const def = [['walk'], ['walk', 'phone_talk', 1], ['walk', 'phone_text', 2], ['idle_look_around'], ['phone_text'], ['phone_talk'], ['talk'], ['listen'], ['idle_look_around', 'phone_text', 2]], RN = 16, SN = 24, H = def.reduce((s, d) => s + at[d[0]][1], RN + SN + at.walk[1] + 2), D = new Float32Array(NB * 3 * H * 4), out = []; let row = 0;
    const local = (f, b) => { const i = (f * NB + b) * 4; return Q.set(q[i], q[i + 1], q[i + 2], q[i + 3]).normalize(); };
    const run = (f, f2, arm, walk, n, i) => { for (let b = 0; b < NB; b++) { const r = rest[b], up = arm != null && ARM[arm].includes(b); if (b < 2) { P.fromArray(p, f * 6 + b * 3).multiplyScalar(k); if (walk && b == 1) P.z -= travel * k * i / n; if (b == 0) P.fromArray(r); } else P.fromArray(r); W[b].compose(P, local(up ? f2 : f, b), S.fromArray(r, 7)).premultiply(par[b] < 0 ? rootM : W[par[b]]); } };
    // ruka, která drží telefon: ta výš
    const side = c => { const [o, n] = at[c]; run(o + (n >> 1), 0, null); return W[HAND[0]].elements[13] > W[HAND[1]].elements[13] ? 0 : 1; }; w.hand = side('phone_text'); w.callHand = side('phone_talk');
    for (const [a, b, kind] of def) { const [o, n, d] = at[a], walk = a == 'walk', arm = b ? kind == 2 ? w.hand : w.callHand : null, s2 = b ? at[b][0] + 12 : 0; out.push([row, n, d, walk]);
      for (let i = 0; i < n; i++, row++) { run(o + i, s2, arm, walk, n, i); for (let c = 0; c < NB; c++) { const e = A.multiplyMatrices(W[c], inv[c]).elements, z = (row * NB * 3 + c * 3) * 4; for (let r = 0; r < 3; r++) for (let l = 0; l < 4; l++) D[z + r * 4 + l] = e[l * 4 + r]; } } }
    // jízda na kole: trup se předkloní, ruce sáhnou na řídítka a nohy na šlapky (inverzní kinematika). Rozměry kola jsou z props.js
    const pos = b => new T.Vector3().setFromMatrixPosition(W[b]), kids = b => { const o = [b]; for (let c = b + 1; c < NB; c++) if (o.includes(par[c])) o.push(c); return o; }, X = new T.Matrix4(), q1 = new T.Quaternion();
    const rot = (b, u) => { const c = pos(b); X.makeTranslation(c).multiply(new T.Matrix4().makeRotationFromQuaternion(u)).multiply(new T.Matrix4().makeTranslation(c.negate())); for (const k of kids(b)) W[k].premultiply(X); }, aim = (b, c, to) => { const o = pos(b); rot(b, q1.setFromUnitVectors(pos(c).sub(o).normalize(), to.clone().sub(o).normalize())); };
    const reach = (a, b, c, to, pole) => { const A0 = pos(a), l1 = pos(b).distanceTo(A0), l2 = pos(c).distanceTo(pos(b)), d = to.clone().sub(A0), L = Math.min(d.length(), (l1 + l2) * .995); d.normalize(); const x = (L * L + l1 * l1 - l2 * l2) / (2 * L), n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); aim(a, b, A0.clone().addScaledVector(d, x).addScaledVector(n, Math.sqrt(Math.max(0, l1 * l1 - x * x)))); aim(b, c, A0.clone().addScaledVector(d, L)); };
    out.push([row, RN, 1, true]); const xq = a => new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), a), [i0] = at.idle_look_around, V3 = (x, y, z) => new T.Vector3(x, y, z);
    for (let i = 0; i < RN; i++, row++) { run(i0, 0, null); const hip = pos(1), mv = new T.Matrix4().makeTranslation(-hip.x, 1.085 - hip.y, -.25 - hip.z); for (const m of W) m.premultiply(mv);
      rot(2, xq(.2)); for (const b of [11, 19]) rot(b, xq(-.2)); rot(3, xq(.12)); rot(4, xq(.1)); rot(NECK, xq(-.18)); rot(HEAD, xq(-.16)); const th = i / RN * 2 * Math.PI;
      for (const [a, s] of [[7, 1], [15, -1]]) { reach(a + 1, a + 2, a + 3, V3(s * .255, 1.085, .19), V3(s * .75, -.7, -.25)); }
      for (const [a, s, f] of [[11, 1, Math.PI], [19, -1, 0]]) { const cy = .3 + .17 * Math.cos(th + f), cz = -.06 + .17 * Math.sin(th + f); reach(a, a + 1, a + 2, V3(s * .125, cy + .115, cz - .1), V3(s * .08, .25, 1)); aim(a + 2, a + 3, pos(a + 2).add(V3(s * .03, -.075, .13))); }
      for (let c = 0; c < NB; c++) { const e = A.multiplyMatrices(W[c], inv[c]).elements, z = (row * NB * 3 + c * 3) * 4; for (let r = 0; r < 3; r++) for (let l = 0; l < 4; l++) D[z + r * 4 + l] = e[l * 4 + r]; } }
    // sezení na lavičce: kyčle na sedáku, kolena vpřed, ruce na stehnech; hlava a trup se hýbou podle postoje
    { const [o, n, d] = at.idle_look_around; out.push([row, SN, d, false]);
      for (let i = 0; i < SN; i++, row++) { run(o + Math.floor(i * (n - 1) / (SN - 1)), 0, null); const hip = pos(1), mv = new T.Matrix4().makeTranslation(-hip.x, .59 - hip.y, -hip.z); for (const m of W) m.premultiply(mv); rot(2, xq(-.1));
        for (const [a, s] of [[11, 1], [19, -1]]) { reach(a, a + 1, a + 2, V3(s * .13, .1, .47), V3(s * .1, .8, .6)); aim(a + 2, a + 3, pos(a + 2).add(V3(s * .03, -.06, .14))); }
        for (const [a, s] of [[7, 1], [15, -1]]) reach(a + 1, a + 2, a + 3, V3(s * .1, .7, .3), V3(s * .8, -.3, -.5));
        for (let c = 0; c < NB; c++) { const e = A.multiplyMatrices(W[c], inv[c]).elements, z = (row * NB * 3 + c * 3) * 4; for (let r = 0; r < 3; r++) for (let l = 0; l < 4; l++) D[z + r * 4 + l] = e[l * 4 + r]; } } }
    // chůze s kočárkem: obě ruce na rukojeti
    { const [o, n, d] = at.walk; out.push([row, n, d, true]); let m = 1e9; for (let i = 0; i < n; i++, row++) { run(o + i, 0, null, true, n, i); const z = Math.abs(pos(13).z - pos(21).z); if (z < m) { m = z; w.mid = i / n; } rot(3, xq(.07));
        for (const [a, s] of [[7, 1], [15, -1]]) { reach(a + 1, a + 2, a + 3, V3(s * .19, 1.02, .4), V3(s * .7, -.8, -.4)); aim(a + 2, a + 3, pos(a + 2).add(V3(0, -.01, .1))); }
        for (let c = 0; c < NB; c++) { const e = A.multiplyMatrices(W[c], inv[c]).elements, z = (row * NB * 3 + c * 3) * 4; for (let r = 0; r < 3; r++) for (let l = 0; l < 4; l++) D[z + r * 4 + l] = e[l * 4 + r]; } } }
    // stojí s kolem: levá noha na zemi, sedlo za sebou; na koloběžce: obě nohy na prkně, ruce na řídítkách (rozměry z cyclists.js)
    for (const k of [0, 1]) { out.push([row, 1, 1, true]); run(i0, 0, null); const hip = pos(1), mv = new T.Matrix4().makeTranslation(-hip.x, k ? .1 : .98 - hip.y, (k ? -.06 : -.04) - hip.z); for (const m of W) m.premultiply(mv); rot(2, xq(k ? .06 : .14)); if (!k) for (const b of [11, 19]) rot(b, xq(-.14)); rot(3, xq(.05)); rot(NECK, xq(-.1));
      for (const [a, s] of [[7, 1], [15, -1]]) reach(a + 1, a + 2, a + 3, k ? V3(s * .21, 1.17, .33) : V3(s * .255, 1.085, .19), V3(s * .75, -.7, -.35));
      for (const [a, s] of [[11, 1], [19, -1]]) { reach(a, a + 1, a + 2, k ? V3(s * .035, .255, s * .13 - .02) : s > 0 ? V3(.27, .12, .06) : V3(-.125, .47, .06), V3(s * .1, .2, 1)); aim(a + 2, a + 3, pos(a + 2).add(V3(s * .03, -.07, .13))); }
      for (let c = 0; c < NB; c++) { const e = A.multiplyMatrices(W[c], inv[c]).elements, z = (row * NB * 3 + c * 3) * 4; for (let r = 0; r < 3; r++) for (let l = 0; l < 4; l++) D[z + r * 4 + l] = e[l * 4 + r]; } row++; }
    w.foot = ground(w, bin, D, out.map((q, i) => [...q, i == POSE.ride || i == POSE.sit || i > POSE.push]), H);   // jízda a sezení se k zemi neposouvají
    const t = new T.DataTexture(D, NB * 3, H, T.RGBAFormat, T.FloatType); t.needsUpdate = true; freeTex(t); w.pose = out; w.speed = travel * k / 1.2; w.at = b => new T.Vector3().setFromMatrixPosition(rw[b]); return t;
  }
  async one(id) {
    const w = {...this.idx.who[id], id}, [bin, bmp] = await Promise.all([fetch(`${this.base}${id}.bin`).then(r => r.arrayBuffer()), fetch(`${this.base}${id}.webp`).then(r => r.blob()).then(b => createImageBitmap(b, {premultiplyAlpha: 'none'}))]); const bones = this.bake(w, bin), ao = await occl(w, bin, bones.image.data, w.pose[POSE.idle][0]);
    const map = new T.Texture(bmp); map.flipY = false; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; map.needsUpdate = true; map.onUpdate = () => { bmp.close?.(); map.onUpdate = null; }; if (this.mobile) shrink(map, true);
    const hd = w.at(HEAD), nk = w.at(NECK), hs = HAND[w.hand], hp = w.at(hs), fore = w.at(hs - 1), dir = hp.clone().sub(fore).normalize(), palm = hp.clone().addScaledVector(dir, .075).add(new T.Vector3(0, -.03, 0)), sz = w.h / 1.78, headC = new T.Vector3(0, w.h - .088, hd.z + .012);
    // doplňky: deštník, telefon, čepice, šála
    const cyl = (a, b, h, x, y, z, s = 5) => new T.CylinderGeometry(a, b, h, s).translate(x, y, z), extra = (far, bk, hw) => { const n = far ? 8 : 12, ph = new T.BoxGeometry(.15, .008, .074); ph.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), dir)).setPosition(palm));
      const hat = new T.SphereGeometry(1, far ? 9 : 18, far ? 5 : 9, 0, 6.2832, 0, 1.72).scale(.098, .107, .121).translate(...headC), rim = new T.TorusGeometry(1, .09, far ? 4 : 7, far ? 9 : 20).rotateX(1.5708).scale(.097, .2, .12).translate(headC.x, headC.y - .008, headC.z), sc = new T.TorusGeometry(.075, .034, far ? 4 : 8, far ? 9 : 18).rotateX(1.5708 + .22).scale(1.05, 1.15, 1.1).translate(0, nk.y + .035 * sz, nk.z + .028), tail = new T.BoxGeometry(.075, .3, .022, 1, 3, 1).translate(.045, nk.y - .15, nk.z + .135);
      const p = [tag(new T.ConeGeometry(.55, .22, n, 1, true).translate(0, .86, 0), 3, [[hs, 1]]), tag(cyl(.008, .008, .92, 0, .42, 0, 4), 3, [[hs, 1]]), tag(hat, 5, [[HEAD, 1]]), tag(sc, 6, [[NECK, .45], [CHEST, .55]])]; if (!far) p.push(tag(ph, 4, [[hs, 1]]), tag(rim, 5, [[HEAD, 1]]), tag(tail, 6, [[CHEST, 1]]));
      // batoh na zádech, kabelka na boku s popruhem, papírová taška v ruce
      const by = nk.y - .27 * sz, hy = w.at(1).y, hx = -hw - .045, S = far ? 1 : 2, soft = (a, b, c, x, y, z, r = .25) => { const g = new T.BoxGeometry(a, b, c, S + 1, S + 1, S), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const X = q.getX(i) / a * 2, Y = q.getY(i) / b * 2, Z = q.getZ(i) / c * 2, k = 1 - r * (X * X * Y * Y + X * X * Z * Z + Y * Y * Z * Z) / 3; q.setXYZ(i, q.getX(i) * k, q.getY(i) * k, q.getZ(i) * k); } g.computeVertexNormals(); return g.translate(x, y, z); };
      p.push(tag(soft(.29 * sz, .43 * sz, .17, 0, by, bk - .075), 7, [[CHEST, .7], [3, .3]]), tag(soft(.1, .22, .28, hx, hy + .02, .02), 8, [[1, 1]]), tag(soft(.25, .3, .1, 0, -.33, 0, .06), 9, [[HAND[1 - w.hand], 1]]));
      if (!far) p.push(tag(soft(.21 * sz, .17 * sz, .06, 0, by - .09, bk - .17), 7, [[CHEST, .7], [3, .3]]), ...[-1, 1].map(s => tag(new T.TorusGeometry(.13, .017, 4, 9, 4.2).rotateZ(-2.1).rotateY(Math.PI / 2).scale(1.6, 1.25, 1).translate(s * .115 * sz, by + .1, bk + .13), 7, [[CHEST, 1]])), ...[-1, 1].map(s => tag(cyl(.007, .007, .5 * sz, 0, 0, 0, 4).rotateX(s * .11).rotateZ(-.32).translate(hx + .085, hy + .33 * sz, s * .055), 8, [[1, .5], [CHEST, .5]])), ...[-.04, .04].map(z => tag(new T.TorusGeometry(.055, .005, 3, 8, Math.PI).scale(1, 2.6, 1).translate(0, -.185, z), 9, [[HAND[1 - w.hand], 1]])));
      p.push(...wear(w, bin, far, tag)); for (const g of p) for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'bj', 'bw', 'em'].includes(k)) g.deleteAttribute(k); return mergeGeometries(p); };
    const uni = {tBone: {value: bones}, hR: {value: new T.Vector3(hs, HAND[1 - w.hand])}, hB: {value: w.at(HAND[1 - w.hand]).addScaledVector(w.at(HAND[1 - w.hand]).sub(w.at(HAND[1 - w.hand] - 1)).normalize(), .085)}, hC: {value: palm}, hH: {value: headC}, cold: this.cold, hL: {value: new T.Vector4(w.at(1).y, nk.y, w.h / 1.78, id.includes('Child') ? 1 : 0)}};
    const mat = this.patch(this.std({map, side: T.DoubleSide, alphaTest: .4}), {k: 'fig', b: 1, u2: uni, vd: '\n#define NRM\nattribute vec4 sd;' + GLSL, v: BODY, fd: 'varying float vE,vHand,vSk;flat varying float vS;varying float vY;uniform float cold;' + WF, l: SHADE,
      c: `vec3 c=diffuseColor.rgb;float e=floor(vE+.5),h=h1(vec2(vS,3.)),h2=h1(vec2(vS,7.));if(e<2.5){float l=dot(c,vec3(.3,.6,.1));if(e<.5&&cold>.5&&vHand<.5&&vY<.85)c=mix(c,vec3(.028,.027,.032),smoothstep(1.2,1.4,c.r/max(c.g,.01))*smoothstep(1.05,1.2,c.g/max(c.b,.01))*smoothstep(.13,.2,l));   // v zimě punčochy místo holých nohou
       if(e<.5){vec3 tn=mix(vec3(1.),vec3(.7+.6*h,.7+.6*h2,.7+.6*fract(h*7.)),.55*(1.-vHand)*(vA.y<.5?.4:1.));if(!(vSk>.5&&c.r>c.g*1.25&&c.g>c.b*1.12&&l>.2)){c*=tn*mix(.85+.4*h2,.72+.4*h2,cold);float h4=h1(vec2(vS,11.)),L=dot(c,vec3(.3,.6,.1));vec3 dk=h4<.35?vec3(1.):h4<.55?vec3(.75,.95,1.5):h4<.7?vec3(1.35,1.,.7):h4<.82?vec3(1.05,1.1,.75):vec3(1.3,.88,.84);c=mix(c,mix(c,dk*L,step(h2,.6)*.75)*.2/(.2+max(0.,L-.05)*2.2),cold*(1.-vHand));}xB=l*.006;xR=.86;}else{xR=e<1.5?.62:.7;c*=.94;}
      }else{xR=.8;vec3 k=h<.2?vec3(.02):h<.4?vec3(.25,.03,.04):h<.55?vec3(.04,.07,.17):h<.7?vec3(.3,.28,.25):h<.85?vec3(.1,.15,.11):vec3(.36,.2,.05);if(e<3.5){c=vY<.74?vec3(.04):h2<.5?vec3(.018):h2<.65?vec3(.2,.02,.03):h2<.82?vec3(.03,.06,.16):vec3(.12,.16,.13);xR=.5;}else if(e<4.5){c=vec3(.012);xR=.15;xE=vec3(.25,.32,.4)*night*.5;}else if(e>6.5){float q=fract(h*5.+h2*3.);c=e<8.5?(q<.4?vec3(.02):q<.6?vec3(.035,.05,.1):q<.75?vec3(.1,.055,.03):q<.88?vec3(.09,.095,.1):vec3(.16,.025,.03)):(q<.35?vec3(.33,.22,.12):q<.6?vec3(.5,.5,.48):q<.8?vec3(.03):vec3(.09,.16,.1));c*=.85+.3*fract(vY*9.+vE);xR=.75;}else{c=mix(vec3(dot(k,vec3(.33))),e<5.5?k:k.grb*.7+.02,e<5.5?.6:.4);c*=.93+.1*step(.5,fract(vY*70.));}if(e<9.5)diffuseColor.a=1.;}
      if(e>9.5)diffuseColor.a=1.;${CLOTH}
      diffuseColor.rgb=c;xE+=c*lampL(1.)*1.2;`});
    const dep = new T.MeshDepthMaterial({depthPacking: T.RGBADepthPacking, side: T.DoubleSide}); dep.onBeforeCompile = s => { Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 sd;\n' + GLSL).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + BODY); }; dep.customProgramCacheKey = () => 'figd';
    const cap = this.mobile ? 24 : this.big ? 72 : 40, mesh = []; let o = 0;
    w.lod.forEach(([n, m], q) => { const g = new T.BufferGeometry(), take = (C, c, s) => { const a = new C(bin, o, n * c); o += a.byteLength; const f = new Float32Array(n * c); for (let i = 0; i < a.length; i++) f[i] = a[i] * s; return f; }, pos = take(Int16Array, 3, 1e-4), nr = take(Int8Array, 4, 1), uv = take(Uint16Array, 2, 1 / 65535), bj = take(Uint8Array, 4, 1), bw = take(Uint8Array, 4, 1 / 255), ix = new Uint16Array(bin.slice(o, o + (m - m % 3) * 2)); o += m * 2;
      const N3 = new Float32Array(n * 3), em = new Float32Array(n); for (let i = 0; i < n; i++) { for (let z = 0; z < 3; z++) N3[i * 3 + z] = nr[i * 4 + z] / 127; em[i] = nr[i * 4 + 3]; } for (const [k, a, c] of [['position', pos, 3], ['normal', N3, 3], ['uv', uv, 2], ['bj', bj, 4], ['bw', bw, 4], ['em', em, 1]]) g.setAttribute(k, new T.BufferAttribute(a, c)); g.setIndex(new T.BufferAttribute(ix, 1));
      let bk = 0, hw = .1; for (let i = 0; i < n; i++) if (!em[i] && bj[i * 4] < 5) { const y = pos[i * 3 + 1] - nk.y; if (y < -.1 && y > -.4 && Math.abs(pos[i * 3]) < .13) bk = Math.min(bk, pos[i * 3 + 2]); if (Math.abs(pos[i * 3 + 1] - w.at(1).y) < .07) hw = Math.max(hw, Math.abs(pos[i * 3])); } const x = extra(q, bk, hw); x.setIndex([...Array(x.attributes.position.count).keys()]); const G = slim(mergeGeometries([g, x]), ao[q]); G.computeBoundingSphere(); half(G); const an = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4), sd = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4);
 an.usage = sd.usage = T.DynamicDrawUsage; G.setAttribute('an', an); G.setAttribute('sd', sd); const M = new T.InstancedMesh(G, mat, cap); M.customDepthMaterial = dep; M.frustumCulled = false; M.castShadow = M.receiveShadow = true; M.count = 0; M.an = an; M.sd = sd; mesh.push(M); this.group.add(M); });
    w.mesh = mesh; this.all.push(w);
  }
  begin() { for (const w of this.all) for (const m of w.mesh) m.n = 0; }
  kid(n) { const l = this.ids.filter(k => k.includes('Child')); return this.all.find(w => w.id == l[n % l.length]); }
  get(n) { const id = this.ids[n % this.ids.length]; return this.all.find(w => w.id == id); }
  // vrátí false, když pro danou postavu není místo; pose viz POSE, t čas nebo fáze chůze
  put(w, M, pose, t, seed, umb, wear, near, bag = 0, tel = 0, yaw = 0) {
    const m = w.mesh[near ? 0 : 1], e = M.elements; if (!near && this.occ?.gone(e[12], e[14], 1, e[13], 2.3)) return false;
 if (m.n >= m.instanceMatrix.count) return false; const [r, n, d, walk] = w.pose[pose]; let f; if (walk) f = (t % 1 + 1) % 1 * n; else { const L = 2 * (n - 1), z = t / d * n % L; f = z > n - 1 ? L - z : z; }
    m.setMatrixAt(m.n, M); m.an.setXYZW(m.n, r, Math.min(f, n - 1e-3), n, (walk ? 1 : 0) + Math.max(-.44, Math.min(.44, yaw / 3))); m.sd.setXYZW(m.n, seed, umb ? 1 : 0, (pose == POSE.ride || pose == POSE.sit || pose > POSE.push ? 8 : 0) + (pose == POSE.text || pose == POSE.call || pose == POSE.walkCall || tel == 2 && pose == POSE.walkHold && !umb ? 1 + bag * 2 : bag * 2), wear);
 m.n++; return true;
  }
  // kde má postava v dané póze chodidla: [x, z, výška] levé a pravé
  feet(w, pose, t) { const [r, n, d, walk] = w.pose[pose], L = 2 * (n - 1), z = t / d * n % L, f = walk ? (t % 1 + 1) % 1 * n : z > n - 1 ? L - z : z, i = Math.min(n - 1, Math.floor(f)), j = i + 1 < n ? i + 1 : walk ? 0 : i, k = f - i, o = this.ft ??= [0, 0, 0, 0, 0, 0]; for (let q = 0; q < 6; q++) o[q] = w.foot[(r + i) * 6 + q] * (1 - k) + w.foot[(r + j) * 6 + q] * k; return o; }
  end() { for (const w of this.all) for (const m of w.mesh) { m.count = m.n; m.visible = m.n > 0; if (m.n) m.instanceMatrix.needsUpdate = m.an.needsUpdate = m.sd.needsUpdate = true; } }
}
