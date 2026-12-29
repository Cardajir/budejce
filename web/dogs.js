// Psi na vodítku vedle chodců a kočárky (ilustrační, stejně jako chodci). Jedna instancovaná síť, nohy hýbe shader podle fáze chůze pána.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const part = (g, leg = 0, kind = 0) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { a[i * 2] = leg; a[i * 2 + 1] = kind; } g.setAttribute('lg', new T.BufferAttribute(a, 2)); return g; };
const ball = (x, y, z, a, b, c) => new T.SphereGeometry(1, 10, 7).scale(a, b, c).translate(x, y, z), rod = (p, q, r, s, n = 6) => { const A = new T.Vector3(...p), B = new T.Vector3(...q), d = B.clone().sub(A); return new T.CylinderGeometry(s, r, d.length(), n).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())).translate(...A.add(B).multiplyScalar(.5).toArray()); };

// čumák míří k +z, vodítko vede dozadu doleva (k +x) k ruce pána
function dog() {
  const g = [part(ball(0, .42, -.04, .105, .115, .27)), part(ball(0, .43, .16, .115, .14, .15)), part(rod([0, .47, .22], [0, .62, .34], .075, .06)), part(ball(0, .66, .37, .068, .07, .09)), part(rod([0, .64, .42], [0, .625, .53], .042, .032)), part(ball(0, .635, .54, .018, .015, .015), 0, 1), part(rod([0, .48, -.28], [0, .66, -.44], .03, .012, 5), 3)];
  for (const s of [1, -1]) { g.push(part(new T.ConeGeometry(.032, .09, 5).scale(1, 1, .6).translate(s * .045, .74, .34)), part(ball(s * .035, .685, .438, .01, .01, .01), 0, 1)); for (const [z, k] of [[.18, s], [-.23, -s]]) g.push(part(rod([s * .065, .4, z], [s * .065, .2, z + (z < 0 ? -.03 : .01)], .042, .026), k), part(rod([s * .065, .21, z + (z < 0 ? -.03 : .01)], [s * .065, .015, z], .024, .02), k), part(ball(s * .065, .018, z + .02, .026, .02, .038), k)); }
  g.push(part(new T.TorusGeometry(.073, .012, 4, 10).rotateX(1.1).translate(0, .53, .27), 0, 2), part(rod([0, .54, .24], [.42, .86, -.62], .005, .005, 4), 0, 2)); return mergeGeometries(g);
}

export class Dogs {
  constructor(patch, std, cap) {
    const g = dog(); this.an = new T.InstancedBufferAttribute(new Float32Array(cap * 2), 2); this.an.setUsage(T.DynamicDrawUsage); g.setAttribute('an', this.an);
    this.mesh = new T.InstancedMesh(g, patch(std({}), {k: 'dog', b: 1, vd: 'attribute vec2 lg,an;varying vec3 vL;flat varying vec2 vD;', v: 'vL=position;vD=vec2(lg.y,an.y);{float w=sin(an.x*6.283)*.55;if(abs(lg.x)==1.){float h=max(0.,.42-position.y);transformed.z+=w*lg.x*h;transformed.y+=max(0.,cos(an.x*6.283)*lg.x)*.05*smoothstep(.25,0.,position.y);}else if(lg.x>2.)transformed.x+=sin(an.x*19.)*.25*(-.28-position.z);}', fd: 'varying vec3 vL;flat varying vec2 vD;',
      c: 'float s=vD.y,n=ns(vL.xz*60.+vL.y*40.);vec3 a=s<.2?vec3(.025):s<.4?vec3(.3,.17,.07):s<.6?vec3(.5,.42,.31):s<.8?vec3(.12,.075,.045):vec3(.55),b=s<.2?vec3(.25,.12,.045):s<.6?a*1.25:s<.8?vec3(.5):vec3(.05);vec3 c=mix(a,b,smoothstep(.45,.6,s<.8?1.-vL.y*2.+n*.2:ns(vL.zy*9.+s*50.)));c*=.75+.45*n;if(vD.x>.5)c=vD.x<1.5?vec3(.012):vec3(.28,.03,.03);xB=n*.004*step(vD.x,.5);xR=vD.x>.5?.4:.85;diffuseColor.rgb=c;xE=c*lampL(.4)*1.2;'}), cap);
    this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.count = 0; this.M = new T.Matrix4(); this.Q = new T.Quaternion(); this.U = new T.Vector3(0, 1, 0); this.P = new T.Vector3(); this.S = new T.Vector3();
  }
  begin() { this.n = 0; }
  // w: chodec (x, y, směr h, fáze ph); pes jde kousek před ním po jeho pravé ruce
  put(w, z) {
    if (this.n >= this.an.count) return; const s = .72 + .38 * (w.o * 7 % 1), a = w.h, X = w.x + Math.cos(a) * .72 * s + Math.sin(a) * .42 * s + Math.cos(a) * .15, Y = w.y + Math.sin(a) * .72 * s - Math.cos(a) * .42 * s + Math.sin(a) * .15;
    this.M.compose(this.P.set(X, z, -Y), this.Q.setFromAxisAngle(this.U, a + Math.PI / 2), this.S.setScalar(s)); this.mesh.setMatrixAt(this.n, this.M); this.an.setXY(this.n, w.ph * 1.9 / s, w.o * 13 % 1); this.n++;
  }
  end() { this.mesh.count = this.n; this.mesh.visible = this.n > 0; if (this.n) this.mesh.instanceMatrix.needsUpdate = this.an.needsUpdate = true; }
}

// Kočárek před rodičem: podvozek, korba a boudička, barva podle semínka. Počátek je u nohou rodiče, rukojeť sahá k jeho rukám (POSE.push).
function pram() {
  const g = [], t = (p, q, r = .012, k = 1) => g.push(part(rod(p, q, r, r, 5), 0, k)); for (const s of [1, -1]) { t([s * .23, .2, .72], [s * .23, .62, 1.12]); t([s * .23, .13, 1.32], [s * .23, .99, .47], .014); for (const [z, r] of [[.7, .15], [1.34, .11]]) g.push(part(new T.TorusGeometry(r - .02, .022, 5, 14).rotateY(Math.PI / 2).translate(s * .27, r, z), 0, 1), part(new T.CylinderGeometry(r - .03, r - .03, .012, 12).rotateZ(Math.PI / 2).translate(s * .27, r, z), 0, 2)); }
  t([-.23, 1, .47], [.23, 1, .47], .019); t([-.27, .15, .7], [.27, .15, .7]); t([-.27, .11, 1.34], [.27, .11, 1.34]);
  const tub = new T.BoxGeometry(.38, .24, .78, 4, 3, 6), a = tub.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) / .19, y = a.getY(i) / .12, z = a.getZ(i) / .39, k = 1 - .14 * (y < 0 ? y * y : 0) - .1 * x * x * z * z; a.setXYZ(i, a.getX(i) * k, a.getY(i) + .09 * z * z, a.getZ(i) * k); } tub.computeVertexNormals(); g.push(part(tub.translate(0, .68, 1.04)));
  g.push(part(new T.SphereGeometry(.21, 12, 7, 0, 6.2832, 0, 1.6).scale(.96, 1.25, 1.1).translate(0, .8, .87)), part(ball(0, .83, 1.2, .16, .045, .24), 0, 3), part(new T.BoxGeometry(.34, .13, .36).translate(0, .29, 1), 0, 1)); return mergeGeometries(g);
}
export class Prams {
  constructor(patch, std, cap) {
    const g = pram(); this.an = new T.InstancedBufferAttribute(new Float32Array(cap), 1); this.an.setUsage(T.DynamicDrawUsage); g.setAttribute('an', this.an);
    this.mesh = new T.InstancedMesh(g, patch(std({side: T.DoubleSide}), {k: 'pram', vd: 'attribute vec2 lg;attribute float an;flat varying vec2 vD;', v: 'vD=vec2(lg.y,an);', fd: 'flat varying vec2 vD;', c: 'float s=vD.y,k=vD.x;vec3 c=k>2.5?vec3(.45,.43,.4):k>1.5?vec3(.3):k>.5?vec3(.02):s<.3?vec3(.03,.032,.036):s<.5?vec3(.16,.165,.17):s<.65?vec3(.03,.05,.1):s<.8?vec3(.3,.26,.2):s<.9?vec3(.16,.03,.04):vec3(.07,.12,.1);diffuseColor.rgb=c*(.85+.25*ns(vW.xz*30.+vW.y*40.));xR=k==1.?.5:.85;xE=diffuseColor.rgb*lampL(.6)*1.2;'}), cap);
    this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.count = 0; this.M = new T.Matrix4(); this.X = new T.Vector3(); this.Y = new T.Vector3(); this.Z = new T.Vector3();
  }
  begin() { this.n = 0; }
  // z je výška pod rodičem, at(x, y) pod koly; kočárek se naklání podle svahu
  put(w, z, at) { if (this.n >= this.an.count) return; const c = Math.cos(w.h), s = Math.sin(w.h), q = Math.max(-.3, Math.min(.3, at(w.x + c * 1.2, w.y + s * 1.2) - z)) / 1.2; this.Z.set(c, q, -s).normalize(); this.X.set(-s, 0, -c); this.Y.crossVectors(this.Z, this.X).normalize(); this.M.makeBasis(this.X, this.Y, this.Z).setPosition(w.x, z, -w.y); this.mesh.setMatrixAt(this.n, this.M); this.an.setX(this.n++, w.o * 7 % 1); }
  end() { this.mesh.count = this.n; this.mesh.visible = this.n > 0; if (this.n) this.mesh.instanceMatrix.needsUpdate = this.an.needsUpdate = true; }
}
