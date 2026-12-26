// Převod postav Microsoft Rocketbox (MIT) do úsporných souborů pro web/people.
// node tools/build_people.cjs <složka s low/ a anims/> <node_modules s three, meshoptimizer> <výstup>
// Zdroj: npm balíčky projektu https://github.com/ch-bas/rocketbox-threejs (low/*.low.glb, anims/*.glb)
const {chromium} = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [SRC, NM, OUT] = process.argv.slice(2).map(p => path.resolve(p));
// kdy se postava hodí: w do chladna, s do tepla, a vždy
const WHO = {Female_Adult_04: 'w', Female_Adult_05: 'w', Female_Adult_07: 'w', Female_Adult_09: 'w', Female_Adult_14: 'w', Female_Adult_15: 'w', Female_Adult_11: 'w', Business_Female_02: 'w', Male_Adult_02: 'w', Male_Adult_03: 'w', Male_Adult_05: 'w', Male_Adult_07: 'w', Male_Adult_10: 'w', Male_Adult_12: 'w', Male_Adult_04: 'w', Male_Child_01: 'a', Business_Male_01: 'w',
  Female_Adult_01: 's', Female_Adult_08: 's', Female_Adult_13: 's', Female_Adult_17: 's', Female_Adult_02: 's', Male_Adult_01: 's', Male_Adult_09: 's', Male_Adult_11: 's', Male_Adult_16: 's', Male_Adult_08: 's'};
const html = '<script type="importmap">{"imports":{"three":"/nm/three/build/three.module.js","three/addons/":"/nm/three/examples/jsm/","mo":"/nm/meshoptimizer/meshopt_simplifier.js"}}</script>';
const srv = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (u == '/') { r.writeHead(200, {'content-type': 'text/html'}); return r.end(html); } const f = u.startsWith('/nm/') ? path.join(NM, u.slice(4)) : path.join(SRC, u); try { const b = fs.readFileSync(f); r.writeHead(200, {'content-type': /js$/.test(f) ? 'text/javascript' : 'application/octet-stream'}); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8398);

const page = async who => {
  const T = await import('three'), {GLTFLoader} = await import('three/addons/loaders/GLTFLoader.js'), {MeshoptDecoder} = await import('three/addons/libs/meshopt_decoder.module.js'), {MeshoptSimplifier: MS} = await import('mo'); await MS.ready;
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
  const B = ['Bip01', 'Bip01_Pelvis', 'Bip01_Spine', 'Bip01_Spine1', 'Bip01_Spine2', 'Bip01_Neck', 'Bip01_Head', ...['L', 'R'].flatMap(s => ['Clavicle', 'UpperArm', 'Forearm', 'Hand', 'Thigh', 'Calf', 'Foot', 'Toe0'].map(n => `Bip01_${s}_${n}`))];
  const CL = [['walk', 24], ['idle_look_around', 32], ['phone_text', 32, 3, 10], ['phone_talk', 32, 8, 10], ['talk', 56, 4, 12], ['listen', 24, 3, 9]], b64 = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  const out = {bones: B, clips: {}, anim: {}, who: {}, files: {}}, src = {};
  const tr = (clip, n, p) => clip.tracks.find(t => t.name == n + '.' + p), at = (t, s) => { const r = t.createInterpolant(); return Array.from(r.evaluate(s)); };
  for (const g of ['female', 'male']) {
    const a = src[g] = await L.loadAsync(`/anims/rocketbox-anims-${g}.glb`), nodes = {}; a.scene.updateMatrixWorld(true); a.scene.traverse(o => nodes[o.name] = o); const Q = [], P = []; out.clips[g] = [];
    for (const [name, n, t0 = 0, dur] of CL) { const c = a.animations.find(q => q.name == name), D = dur || c.duration; out.clips[g].push([name, n, +D.toFixed(4)]); for (let f = 0; f < n; f++) for (const b of B) { const s = t0 + D * f / n, q = tr(c, b, 'quaternion'), p = tr(c, b, 'position'); Q.push(...(q ? at(q, s) : nodes[b].quaternion.toArray())); if (b == 'Bip01' || b == 'Bip01_Pelvis') P.push(...(p ? at(p, s) : nodes[b].position.toArray())); } }
    out.anim[g] = {q: b64(Int16Array.from(Q, v => Math.round(v * 32767))), p: b64(Float32Array.from(P))};
  }
  for (const id of who) {
    const G = await L.loadAsync(`/low/${id}.low.glb`), sc = G.scene, g = /Female/.test(id) ? 'female' : 'male'; sc.updateMatrixWorld(true); const node = {}; sc.traverse(o => node[o.name] = o);
    // rest: kostra v základní poloze, prsty uvolněné podle klidové animace
    const idle = src[g].animations.find(q => q.name == 'idle'); sc.traverse(o => { if (/Finger/.test(o.name)) { const t = tr(idle, o.name, 'quaternion'); if (t) o.quaternion.fromArray(at(t, 0)); } }); sc.updateMatrixWorld(true);
    const par = B.map(b => { const q = node[b].parent; return B.indexOf(q.name); }), rest = B.map(b => { const o = node[b]; return [...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray()].map(v => +v.toFixed(5)); });
    const root = node.Bip01.parent.matrixWorld.toArray().map(v => +v.toFixed(5));
    const kept = o => { while (o && !B.includes(o.name)) o = o.parent; return o ? B.indexOf(o.name) : 0; };
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c2 = cv.getContext('2d'), R = {body: [0, 0, 512, 512], head: [512, 0, 512, 320], opacity: [512, 320, 512, 192]}, prims = []; let H = 0;
    sc.traverse(m => {
      if (!m.isMesh) return; const k = m.material.name.split('_').pop(), r = R[k]; if (!r) { console.log('vynecháno', m.material.name); return; } if (m.material.map) { c2.clearRect(...r); c2.drawImage(m.material.map.image, ...r); }
      const ge = m.geometry, n = ge.attributes.position.count, p = new Float32Array(n * 3), nr = new Float32Array(n * 3), uv = new Float32Array(n * 2), J = new Uint8Array(n * 4), W = new Uint8Array(n * 4), v = new T.Vector3(), e = new T.Vector3(), X = new T.Matrix4(), Y = new T.Matrix4(); m.skeleton.update();
      for (let i = 0; i < n; i++) {
        const w = new Map(); X.elements.fill(0); for (let q = 0; q < 4; q++) { const wt = ge.attributes.skinWeight.getComponent(i, q); if (!wt) continue; const j = ge.attributes.skinIndex.getComponent(i, q); Y.fromArray(m.skeleton.boneMatrices, j * 16); for (let z = 0; z < 16; z++) X.elements[z] += Y.elements[z] * wt; const b = kept(m.skeleton.bones[j]); w.set(b, (w.get(b) || 0) + wt); }
        X.multiply(m.bindMatrix); v.fromBufferAttribute(ge.attributes.position, i).applyMatrix4(X).toArray(p, i * 3); e.fromBufferAttribute(ge.attributes.normal, i).transformDirection(X).toArray(nr, i * 3); H = Math.max(H, v.y);
        const s = [...w].sort((a, b) => b[1] - a[1]).slice(0, 3), t = s.reduce((a, b) => a + b[1], 0); s.forEach(([b, wt], q) => { J[i * 4 + q] = b; W[i * 4 + q] = Math.round(wt / t * 255); });
        const U = ge.attributes.uv.getX(i), V = ge.attributes.uv.getY(i), f = x => x < 0 || x > 1 ? x - Math.floor(x) : x; uv[i * 2] = (r[0] + 1 + f(U) * (r[2] - 2)) / 1024; uv[i * 2 + 1] = (r[1] + 1 + f(V) * (r[3] - 2)) / 512;
      }
      prims.push({k, p, nr, uv, J, W, ix: new Uint32Array(ge.index.array)});
    });
    const bins = [], info = [];
    for (const target of [{body: 1500, head: 900, opacity: 420}, {body: 420, head: 170, opacity: 110}]) {
      const P = [], N = [], U = [], J = [], W = [], I = [];
      for (const q of prims) { const at = new Float32Array(q.p.length / 3 * 5); for (let i = 0; i < q.p.length / 3; i++) { at.set(q.nr.subarray(i * 3, i * 3 + 3), i * 5); at.set(q.uv.subarray(i * 2, i * 2 + 2), i * 5 + 3); }
        let ix = q.ix; const tg = Math.min(ix.length, target[q.k] * 3); if (ix.length > tg) { ix = MS.simplifyWithAttributes(q.ix, q.p, 3, at, 5, [.25, .25, .25, 1, 1], null, tg, .2, q.k == 'opacity' ? [] : [])[0]; if (ix.length > tg * 1.25) ix = MS.simplifySloppy(q.ix, q.p, 3, null, tg, .3)[0]; }
        const map = new Map(); for (const i of ix) { let j = map.get(i); if (j == null) { map.set(i, j = P.length / 3); for (let z = 0; z < 3; z++) { P.push(Math.round(q.p[i * 3 + z] * 1e4)); N.push(Math.round(q.nr[i * 3 + z] * 127)); } N.push(q.k == 'body' ? 0 : q.k == 'head' ? 1 : 2); U.push(Math.round(q.uv[i * 2] * 65535), Math.round(q.uv[i * 2 + 1] * 65535)); J.push(...q.J.subarray(i * 4, i * 4 + 4)); W.push(...q.W.subarray(i * 4, i * 4 + 4)); } I.push(j); } }
      while (I.length % 2) I.push(I.at(-1)); const n = P.length / 3; if (n % 2) { P.push(0, 0, 0); N.push(0, 127, 0, 0); U.push(0, 0); J.push(0, 0, 0, 0); W.push(255, 0, 0, 0); } const nn = P.length / 3; bins.push(new Int16Array(P), new Int8Array(N), new Uint16Array(U), new Uint8Array(J), new Uint8Array(W), new Uint16Array(I)); info.push([nn, I.length]);
    }
    const len = bins.reduce((a, b) => a + b.byteLength, 0), buf = new Uint8Array(len); let o = 0; for (const b of bins) { buf.set(new Uint8Array(b.buffer), o); o += b.byteLength; }
    out.who[id] = {g, h: +H.toFixed(3), lod: info, rest, root}; out.par ??= par; if (par.join() != out.par.join()) throw new Error('jiná kostra ' + id); out.files[id] = [b64(buf), cv.toDataURL('image/webp', .82).split(',')[1]];
  }
  return out;
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log(m.text())); await p.goto('http://localhost:8398/'); const r = await p.evaluate(page, Object.keys(WHO)); fs.mkdirSync(OUT, {recursive: true}); let sum = 0;
  for (const [id, [bin, tex]] of Object.entries(r.files)) { const A = Buffer.from(bin, 'base64'), C = Buffer.from(tex, 'base64'); fs.writeFileSync(`${OUT}/${id}.bin`, A); fs.writeFileSync(`${OUT}/${id}.webp`, C); r.who[id].t = WHO[id]; sum += A.length + C.length; console.log(id, r.who[id].h, JSON.stringify(r.who[id].lod), A.length, C.length); }
  delete r.files; const j = JSON.stringify(r); fs.writeFileSync(`${OUT}/people.json`, j); fs.copyFileSync(`${SRC}/anims/LICENSE-ROCKETBOX.md`, `${OUT}/LICENSE-ROCKETBOX.md`); console.log('json', j.length, 'celkem', sum, 'par', r.par.join()); await b.close(); srv.close();
})().catch(e => { console.log(e.message); process.exit(1); });
