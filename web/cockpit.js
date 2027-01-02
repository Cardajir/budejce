// Pohled přes řídítka: gripy, brzdy, zvonek, košík, ruce a tachometr s rychlostí jízdy. Osa kola míří do +z, stejně jako v props.js; x kladné je vlevo.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {geo, fist, pair, sleeve, wrist} from './gloves.js';
const v3 = p => new T.Vector3(...p), UP = new T.Vector3(0, 1, 0), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// druhy povrchu: 0 plast, 1 hliník, 2 mosaz, 3 guma gripu, 4 rukavice, 5 konce prstů, 6 rukáv, 7 košík, 8 bowden, 9 černý elox
const P = 0, AL = 1, BR = 2, GR = 3, BA = 7, CA = 8, EL = 9;
const as = (g, id, ao = 1) => { const n = g.attributes.position.count, q = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { q[i * 4] = id; q[i * 4 + 1] = (typeof ao == 'function' ? ao(g.attributes.position, i) : ao) * 255; } return geo(g.attributes.position.array, g.attributes.normal.array, q, g.index ? [...g.index.array] : [...Array(n).keys()]); };
const pipe = (pts, r, id, n = 14, s = 8) => as(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v3)), n, r, s), id);
const rod = (a, b, r0, r1, id, s = 16) => { const A = v3(a), d = v3(b).sub(A), l = d.length(), c = Math.min(.0018, r0 * .2, l * .3); return as(new T.LatheGeometry([[0, 0], [r0 - c, 0], [r0, c], [r1, l - c], [r1 - c, l], [0, l]].flatMap(([x, y], i) => i && i < 5 ? [[x, y], [x, y]] : [[x, y]]).map(p => new T.Vector2(...p)), s).applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(...a), id); };
const ball = (c, s, id) => as(new T.SphereGeometry(1, 14, 10).scale(...s).translate(...c), id);
// zaoblená deska w × d, tloušťka h, leží v rovině xz
const slab = (w, d, h, r, b, id) => { const s = new T.Shape(), x = w / 2 - b, y = d / 2 - b; s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y).lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y); return as(new T.ExtrudeGeometry(s, {depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 4}).translate(0, 0, b - h / 2).rotateX(-Math.PI / 2), id); };
const Y = 1.108, Z = .17, SW = .315, G0 = [.31, Y + .028, .097], ax = (t, y = 0, z = 0) => [G0[0] + t * Math.cos(SW) + z * Math.sin(SW), G0[1] + y, G0[2] - t * Math.sin(SW) + z * Math.cos(SW)];   // bod na ose gripu, t ven

// jedna polovina řídítek, druhá je zrcadlo
function half() {
  const o = [pipe([[0, Y, Z], [.05, Y, Z], [.11, Y + .007, Z - .003], [.17, Y + .022, Z - .022], ax(-.068), ax(0), ax(.06)], .0127, AL, 28, 14)];
  o.push(rod(ax(-.052), ax(.066), .0166, .0172, GR, 18), rod(ax(-.056), ax(-.05), .0185, .0185, P, 18), rod(ax(.064), ax(.07), .0188, .0188, EL, 18));
  for (const [t, r, l, id] of [[-.077, .0178, .016, EL], [-.1, .0195, .018, P], [-.124, .0165, .012, EL]]) o.push(rod(ax(t - l / 2, (t + .068) * .1), ax(t + l / 2, (t + .068) * .1), r, r, id, 18), rod(ax(t, r * .6, -r * .7), ax(t, r * 1.16, -r * .9), .0032, .0032, AL, 8));
  // držák brzdové páky s bowdenem
  o.push(rod(ax(-.077, 0, .012), ax(-.072, -.001, .046), .0085, .0075, EL, 10), rod(ax(-.072, .008, .044), ax(-.072, -.01, .044), .0065, .0065, AL, 10), rod(ax(-.084, .001, .03), ax(-.104, .004, .037), .0048, .0042, AL, 8));
  o.push(pipe([ax(-.1, .003, .036), [.135, Y + .036, Z + .04], [.085, Y + .037, Z + .062], [.042, Y + .018, Z + .095], [.02, Y - .04, Z + .115], [.022, Y - .2, .31]], .0029, CA, 26, 6), pipe([ax(-.1, -.008, .018), [.16, Y + .004, Z + .012], [.1, Y + .002, Z + .046], [.05, Y - .016, Z + .058], [.028, Y - .06, Z + .1], [.026, Y - .2, .3]], .0026, CA, 22, 6));
  return mergeGeometries(o);
}
// páka kolem čepu: blízko čepu silná, na konci kulička
const lever = () => mergeGeometries([pipe([[-.004, 0, 0], [.014, -.001, .014], [.045, -.002, .0165], [.08, -.003, .013], [.112, -.004, .012]], .0049, EL, 18, 8).scale(1, .8, 1), ball([.113, -.0035, .012], [.0062, .0058, .0062], EL)]);
// košík: prstence zaobleného obdélníku [výška, polovina šířky, polovina hloubky, zastínění]
function basket() {
  const R = [[.757, .1, .062, .5], [.92, .134, .082, 1], [.92, .14, .088, .7], [.926, .1425, .0905, 1], [.935, .1425, .0905, 1], [.939, .139, .087, 1], [.939, .134, .082, 1], [.93, .1305, .0785, .8], [.87, .12, .072, .4], [.765, .098, .06, .13], [.764, .001, .001, .12]], S = 40, P = [], Q = [], I = [];
  for (const [y, a, b, ao] of R) for (let j = 0; j <= S; j++) { const t = j / S * 6.2832, c = Math.cos(t), s = Math.sin(t), e = .36; P.push(Math.sign(c) * Math.abs(c) ** e * a, y, Math.sign(s) * Math.abs(s) ** e * b + .462 + (y - .85) * .1); Q.push(BA, ao * 255, 0, 0); }
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); return geo(P, g.attributes.normal.array, Q, I);
}
function middle() {
  const o = [pipe([[0, .915, .315], [0, .98, .293], [0, 1.045, .262], [0, Y - .012, Z + .035], [0, Y, Z]], .0165, EL, 16, 14), rod([0, .925, .312], [0, .94, .307], .021, .021, AL), rod([-.026, Y, Z], [.026, Y, Z], .0205, .0205, EL, 20), basket()];
  // zvonek: mosazný vršek na černé patce s palečkem
  const B = [.128, Y + .012, Z - .007]; o.push(rod([B[0] - .007, Y + .008, Z - .006], [B[0] + .007, Y + .012, Z - .008], .0168, .0168, P, 16), rod([B[0], B[1] + .004, B[2] - .004], [B[0], B[1] + .02, B[2] - .009], .007, .0165, P, 16));
  const cup = new T.LatheGeometry([[.0222, 0], [.0228, .0008], [.0226, .003], [.0212, .0085], [.0176, .0135], [.0115, .0168], [.005, .018], [.0046, .0192], [.003, .0202], [0, .0204]].map(p => new T.Vector2(...p)), 26).rotateX(-.3).translate(B[0], B[1] + .0195, B[2] - .009); o.push(as(cup, BR), pipe([[B[0] - .016, B[1] + .016, B[2] - .01], [B[0] - .027, B[1] + .018, B[2] - .016], [B[0] - .031, B[1] + .021, B[2] - .026]], .0028, P, 6, 6));
  // blatník předního kola
  return mergeGeometries(o);
}
const LOOK = {k: 'bkc', b: 1, vd: 'attribute vec4 bq;varying vec2 vBq;varying vec3 vBp;', v: 'vBq=vec2(bq.x,bq.y/255.);vBp=position;', fd: 'varying vec2 vBq;varying vec3 vBp;uniform float kW,kS;vec3 kT;', c: `
float m=floor(vBq.x+.5),fw=length(fwidth(vBp)),fi=smoothstep(.003,.0009,fw);vec3 p=vBp,c=vec3(.019,.0195,.021);kT=vec3(1.);xR=.56;xS=.045;float g=ns(p.xz*520.+p.y*310.);
if(m<.5){xB=g*.00022;xR+=.12*g;}
else if(m<1.5){c=vec3(.13,.132,.136);xS=.42;xR=.27+.1*ns(vec2(p.x*900.,p.y*40.+p.z*40.));}
else if(m<2.5){c=vec3(.16,.083,.018);xS=.55;kT=vec3(1.,.66,.26);xR=.2+.16*ns(p.xz*150.);c*=.75+.5*ns(p.xz*70.);}
else if(m<3.5){float r=abs(fract(p.x/.0058)-.5)*2.;c=vec3(.016)*mix(.75,mix(.45,1.15,smoothstep(.15,.5,r)),fi+.3);xB=smoothstep(.1,.45,r)*.0011;xR=.72;}
else if(m<5.5){
 // rukavice: pružný úplet, kožené zesílení přes klouby a na palci, švy mezi záprstními kostmi, pásek na zápěstí
 float bk=smoothstep(.016,.026,p.y),w=.5+.5*sin(p.x*1900.+sin(p.z*1500.)*.9);c=vec3(.036,.032,.0295)*(.86+.28*w*fi)*(.85+.3*ns(p.xz*90.));xB=w*.00035*fi+ns(p.xz*130.)*.0012;xR=.86;xS=.03;
 float kn=smoothstep(.0015,-.0015,abs(p.z-.004+.25*abs(p.x))-.0135)*bk,th=smoothstep(-.036,-.039,p.x)*step(-.05,p.z);float l=max(kn,th);c=mix(c,vec3(.021,.019,.018)*(.8+.4*g),l);xB=mix(xB,ns(p.xz*260.)*.0005+.0012,l);xR=mix(xR,.58,l);xS=mix(xS,.045,l);
 float ed=(smoothstep(.0022,.0008,abs(abs(p.z-.004+.25*abs(p.x))-.0165)))*bk;float sx=min(abs(p.x+.0215),min(abs(p.x-.0005),abs(p.x-.0215))),dz=step(-.05,p.z)*step(p.z,-.018)*bk,sm=smoothstep(.0026,.0006,sx)*dz;xB+=sm*.0016;float st=step(.35,fract(p.z/.0042))*fi;c=mix(c,vec3(.085,.077,.068),max(smoothstep(.0012,.0004,abs(sx-.0024))*dz*st*.8,ed*step(.35,fract(p.x/.0042))*.75*max(fi,.4)));c*=1.-.45*sm;
 if(p.z<-.071&&p.z>-.095){c=vec3(.017)*(.85+.3*g);xR=.7;float q=p.x-.008;if(abs(p.z+.083)<.0065&&abs(q)<.011&&p.y>.03){c=vec3(.055);xB+=.0008;}}
 if(m>4.5&&kW<.5){c=vec3(.36,.205,.142)*(.92+.16*ns(p.xy*240.));xR=.55;xS=.035;xB=ns(p.xy*600.)*.0002;}
}else if(m<6.5){float z=-p.z,a=atan(p.x,p.y);
 if(kS<.5){c=vec3(.37,.215,.15)*(.9+.2*ns(vec2(a*6.,z*60.)));c.r*=1.+.08*ns(vec2(a*3.,z*20.));xR=.56;xS=.035;xB=ns(vec2(a*40.,z*900.))*.00015;}
 else if(kS<1.5){float rb=.5+.5*sin(a*56.),u=z*310.,k=.5+.5*sin(u+abs(fract(a*12.)-.5)*5.);c=vec3(.105,.108,.112)*(.8+.4*ns(vec2(a*50.,z*900.)));if(z<.045){rb=mix(.5,rb,smoothstep(.0032,.0012,fw));c*=.72+.4*rb;xB=rb*.0009;}else{c*=.9+.2*k*fi;xB=k*.0004*fi;}xR=.93;xS=.02;}
 else{c=vec3(.027,.033,.043)*(.88+.24*ns(vec2(a*9.,z*50.)));float rs=max(smoothstep(.42,.5,abs(fract(a*9.)-.5)),smoothstep(.42,.5,abs(fract(z/.0048)-.5)));c*=1.+.14*rs*fi;xB=rs*.0001*fi+ns(vec2(a*6.,z*120.))*.0009;xR=.62;xS=.045;
  if(z<.012)c*=.7;if(abs(z-.0155)<.0009)c=mix(c,vec3(.09),step(.4,fract(a*13.))*fi);{float k=smoothstep(.0055+fw*.5,.0055-fw*.5,abs(z-.078));c=mix(c,vec3(.24,.245,.25),k);xR=mix(xR,.4,k);xS=mix(xS,.14,k);xB*=1.-k;}}
}else if(m<7.5){float sd=step(.762,p.y)*step(p.y,.915),u=p.x+p.z*.9,h=step(abs(fract(u/.0135)-.5),.29)*step(abs(fract(p.y/.02)-.5),.36)*sd;c=vec3(.023,.0235,.025);xB=-h*.0007;c*=mix(1.,.3,h*smoothstep(.006,.002,fw)+.4*sd*smoothstep(.002,.006,fw));xR=.6+.1*g;}
else if(m<8.5){c=vec3(.013);xR=.36;xS=.045;}
else{c=vec3(.03,.031,.033);xS=.16;xR=.36+.08*g;}
diffuseColor.rgb=c;xE=c*lampL(.8)*1.2;`, l: 'reflectedLight.directSpecular*=kT*mix(1.,vBq.y,.7);reflectedLight.indirectSpecular*=kT*vBq.y;reflectedLight.indirectDiffuse*=vBq.y*vBq.y;reflectedLight.directDiffuse*=.35+.65*vBq.y;'};
const AXIS = new T.Vector3(0, .957, -.291).normalize(), HEAD = new T.Vector3(0, .93, .31), a = new T.Vector3(), b = new T.Vector3(), BACK = new T.Vector3(0, 0, -1);

export class Cockpit {
  constructor(w, bike) {
    this.w = w; this.bk = bike; this.wear = {kW: {value: 1}, kS: {value: -1}}; const mat = w.patch(w.std({}), {...LOOK, u2: this.wear}), mesh = g => { const m = new T.Mesh(g, mat); m.receiveShadow = true; m.frustumCulled = false; return m; };
    this.g = new T.Group(); this.k = new T.Group(); this.g.add(this.k); const H = half(), L = lever(), F = fist(), R = pair(); this.S = [1, -1].map(s => { const g = new T.Group(), h = new T.Group(), l = mesh(L), f = mesh(R), arm = mesh(new T.BufferGeometry()); g.scale.x = s; h.position.set(...G0); h.rotation.order = 'YXZ'; h.rotation.y = SW; l.position.set(-.072, -.002, .044); h.add(l); const hand = new T.Group(); hand.add(mesh(F), f); h.add(hand); g.add(mesh(H), h); this.k.add(g); this.g.add(arm); return {s, g, h, l, f, hand, arm}; });
    const cv = this.cv = document.createElement('canvas'); cv.width = 256; cv.height = 176; this.t = new T.CanvasTexture(cv); this.t.colorSpace = T.SRGBColorSpace; this.t.anisotropy = 4;
    const d = new T.Group(); d.position.set(0, Y + .036, Z - .002); d.rotation.x = -.66; const scr = new T.Mesh(new T.PlaneGeometry(.08, .055).rotateX(-Math.PI / 2).rotateY(Math.PI), new T.MeshBasicMaterial({map: this.t})); scr.position.y = .0106;
    d.add(mesh(mergeGeometries([slab(.104, .074, .018, .009, .0025, P), slab(.085, .06, .0012, .004, .0004, CA).translate(0, .0086, 0), slab(.05, .05, .026, .008, .003, EL).translate(0, -.02, .004), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => rod([x * .0465, .008, z * .0315], [x * .0465, .0098, z * .0315], .0024, .0024, AL, 8))])), scr);
    this.k.add(mesh(middle()), d); this.n = ''; this.T = 0; this.br = this.y = this.vy = this.s = this.go = this.km = this.q = 0; this.left = 2; this.rough = .25;
  }
  // oblečení podle teploty: bunda, mikina, nebo holé ruce a rukavice bez prstů
  dress() { const t = this.w.temp?.() ?? (this.w.U.zima.value.x > .4 ? 2 : 15), k = t < 8 ? 2 : t < 19 ? 1 : 0; if (k == this.wear.kS.value) return; this.wear.kS.value = k; this.wear.kW.value = k ? 1 : 0; const g = sleeve(k); this.S[0].arm.geometry.dispose(); for (const s of this.S) s.arm.geometry = g; }
  update(on, v, st, t) {
    this.g.visible = on; const B = this.bk, w = this.w; if (!on) return; const dt = clamp(t - this.T, 0, .1), sp = Math.abs(v), ease = (x, y, r) => x + (y - x) * (1 - Math.exp(-dt * r)); this.T = t; this.km += sp * dt / 1000;
    if ((this.q -= dt) <= 0) { this.q = .4; this.dress(); const r = w.gs.nearest(w.x, w.y, r => r[1] > 1 && !r[9]), k = r[0] < 9 ? r[1].r[8] : 1; this.rough = k == 2 ? 1 : k == 4 ? .8 : .28; }
    // nerovnosti: po kouskách dráhy kopne do pružiny, na dlažbě hustě, na asfaltu jen občas spára
    const calm = w.calm; if (!calm && dt) { if ((this.left -= sp * dt) < 0) { const r = Math.random(); this.left = this.rough > .5 ? .12 + .2 * r : .5 + 2.5 * r * r; this.vy += (Math.random() - .35) * .22 * this.rough * Math.min(1, sp / 4) * (r > .85 ? 1.7 : 1); } for (let i = 0; i < 4; i++) { this.vy -= (1100 * this.y + 17 * this.vy) * dt / 4; this.y += this.vy * dt / 4; } } else this.y = this.vy = 0;
    const jar = calm ? 0 : B.jar || 0; this.br = ease(this.br, B.go < -.12 && v > .05 ? 1 : 0, 11); this.s = ease(this.s, st * (.07 + .3 / (1 + sp * .7)) + (calm ? 0 : Math.sin(t * 2.3) * Math.sin(t * .9 + 1) * .03 * Math.min(1, sp) / (1 + sp * .5)), 14);
    const k = this.k, tall = w.cam.aspect < .8; k.quaternion.setFromAxisAngle(AXIS, -this.s); k.position.copy(HEAD).sub(a.copy(HEAD).applyQuaternion(k.quaternion)); k.position.y += clamp(this.y, -.02, .02) - jar * .018 - this.br * .004 - (tall ? .15 : 0); if (tall) k.position.z += .25; k.updateMatrix(); B.my.fk.quaternion.copy(k.quaternion);
    for (const S of this.S) {
      // při brzdění dva prsty přitáhnou páku a zápěstí klesne, při nárazu se ruka v zápěstí poddá
      const q = this.br * (S.s > 0 ? 1 : .8); S.l.rotation.y = .2 * q; S.f.scale.z = 1 - .2 * q; S.hand.rotation.x = .05 - .1 * q + clamp(this.y * 9, -.1, .1) + jar * .06 - S.s * this.s * .12; S.hand.updateMatrix(); S.h.updateMatrix(); S.g.updateMatrix();
      a.copy(wrist).applyMatrix4(S.hand.matrix).applyMatrix4(S.h.matrix).applyMatrix4(S.g.matrix).applyMatrix4(k.matrix); b.set(S.s * (.375 + .012 * q), 1.115 - .012 * q - jar * .03 - this.y * .5, -.27 + .025 * q).sub(a).normalize(); S.arm.position.copy(a); S.arm.quaternion.setFromUnitVectors(BACK, b);
    }
    const n = Math.round(sp * 3.6), id = n + '|' + this.km.toFixed(1); if (id == this.n) return; this.n = id; const c = this.cv.getContext('2d'), f = (s, W = 600) => c.font = `${W} ${s}px "Inter",system-ui,sans-serif`; c.fillStyle = '#05080a'; c.fillRect(0, 0, 256, 176); c.fillStyle = '#f2f6f6'; c.textBaseline = 'alphabetic'; c.textAlign = 'right'; f(128, 700); c.fillText(n, 148, 116, 138); f(36); c.fillText('km/h', 246, 114, 88); c.fillStyle = '#c3cdce'; f(31, 500); c.fillText(this.km.toFixed(1).replace('.', ',') + ' km', 246, 52, 92);   // ujeto od nasednutí
    for (let i = 0; i < 12; i++) { c.fillStyle = i < n / 2.8 ? '#e9efef' : '#263036'; c.fillRect(14 + i * 19.2, 136, 15, 15); } this.t.needsUpdate = true;
  }
}
