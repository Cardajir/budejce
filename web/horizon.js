// Krajina za městem: skutečné kopce až po Kleť, Šumavu a Novohradské hory. Síť navazuje na okraj města
// a směrem ven řídne; výšky a barvy připravuje tools/build_horizon.py. Načítá se až po spuštění modelu.
import * as T from 'three';
const NA = 448, NR = 80, SM = 9, FAR = 45500, NEAR = 13500, SPLIT = 38;   // NA, NR a SM musí souhlasit s build_horizon.py

export async function horizon({bounds: [X0, X1, Y0, Y1], patch, std, tex, ortho, world, first}) {
  const pic = n => fetch(`orto/obzor_${n}.webp`).then(r => { if (!r.ok) throw Error('obzor ' + r.status); return r.blob(); }).then(b => createImageBitmap(b, {imageOrientation: 'flipY'}));
  const [H, a, b] = await Promise.all([fetch('data/horizon.bin').then(r => { if (!r.ok) throw Error('obzor ' + r.status); return r.arrayBuffer(); }).then(b => new Int16Array(b)), pic('a'), pic('b')]);
  const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2, hx = (X1 - X0) / 2, hy = (Y1 - Y0) / 2, P = new Float32Array(NA * NR * 3);
  for (let r = 0; r < NR; r++) for (let i = 0; i < NA; i++) {
    const t = i / NA * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), k = SM ** (r / (NR - 1)) / Math.max(Math.abs(c) / hx, Math.abs(s) / hy), o = (r * NA + i) * 3;
    P[o] = cx + c * k; P[o + 1] = H[r * NA + i] / 10; P[o + 2] = -(cy + s * k);
  }
  const all = new T.BufferGeometry(), pos = new T.BufferAttribute(P, 3), ring = (r0, r1) => { const ix = []; for (let r = r0; r < r1; r++) for (let i = 0; i < NA; i++) { const j = (i + 1) % NA, p = r * NA + i, q = r * NA + j; ix.push(p, p + NA, q, q, p + NA, q + NA); } return ix; };
  all.setAttribute('position', pos); all.setIndex(ring(0, NR - 1)); all.computeVertexNormals();
  [[a, NEAR, 0, SPLIT], [b, FAR, SPLIT, NR - 1]].forEach(([im, R, r0, r1], n) => {
    const g = new T.BufferGeometry(); g.setAttribute('position', pos); g.setAttribute('normal', all.attributes.normal); g.setIndex(ring(r0, r1));
    // stejný vzorec barev jako ve městě, jen jiný výřez snímku
    const u = {oMap: {value: tex(im, true, false)}, oUV: {value: new T.Vector4((X1 - X0) / (2 * R), (Y1 - Y0) / (2 * R), (X0 + R) / (2 * R), (Y0 + R) / (2 * R))}};
    const m = new T.Mesh(g, patch(std({}), {k: 'far', u, c: `vec3 c=orto(vW);float g=smoothstep(-.005,.03,c.g-c.b),l=dot(c,vec3(.3,.55,.15)),w=smoothstep(.11,.05,l);
      c*=.85+.3*ns(vW.xz*.011);xR=.95;float s=snow*mix(.92,.3,w)*smoothstep(.0,.2,snow*1.3-ns(vW.xz*.004)*.3);diffuseColor.rgb=mix(c*mix(1.,.75,wet),vec3(.86,.89,.93),s);`}));
    m.matrixAutoUpdate = false; world.add(m);
  });
  first?.removeFromParent();
}
