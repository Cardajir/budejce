// Směrové tabule, reklamní plochy, polepy sloupů, zrcadla, majáčky na ostrůvcích, řadiče semaforů a zábradlí u křižovatek.
// Z mapy jsou ostrůvky, semafory a REAL, cesty k cílům na tabulích počítá Dijkstra po skutečné síti. Ostatní místa a všechny podoby jsou odhad.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {freeTex} from './mem.js';
import {tiled, box, cyl, CABINET} from './street.js';

const rnd = (x, y, k = 0) => { const s = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return s - Math.floor(s); };
// cíle: jméno a místo, kudy se k nim z města vyjíždí
const DEST = [['Praha', 3098, 4456], ['Strakonice', -2674, 4484], ['Třeboň', 4815, 3909], ['Č. Krumlov', -1941, -4408], ['Centrum', 344, -7], ['Nádraží', 979, 23]];
// reklamní plochy zapsané v mapě: místo, druh (0 billboard, 1 obrazovka), směr líce (azimut)
const REAL = [[80.8, 1565.5, 0, 90], [-688, 2202.4, 0], [652.6, -56.2, 1], [356.7, -257.5, 1, 330], [-829.7, 301.1, 1, 70]];

// jeden obrázek 512 × 512: nahoře 4 plakáty na billboard, dole názvy cílů, šipky a 4 výlepy; R = [x, y, šířka, výška]
const R = {ad: i => [i % 2 * 256, (i >> 1) * 128, 256, 128], name: i => [0, 256 + i * 36, 224, 36], arr: i => [224 + i * 40, 256, 40, 40], blue: [232, 304, 8, 8], white: [252, 304, 8, 8], bill: i => [352 + i % 2 * 76, 256 + (i >> 1) * 108, 74, 106], c4: [224, 330, 100, 100]};
function atlas(k) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512 * k; const c = cv.getContext('2d'); c.scale(k, k); const W = '#ecece8', B = '#0c3f8e', txt = (t, x, y, z, f, al = 'center', mw) => { c.fillStyle = f; c.font = `800 ${z}px Overpass,system-ui,sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y, mw); }, rect = (f, ...q) => { c.fillStyle = f; c.fillRect(...q); }, poly = (f, p) => { c.fillStyle = f; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); };
  rect(W, 0, 0, 512, 512); let g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#5d9cc4'); g.addColorStop(.55, '#bcd6de'); g.addColorStop(.56, '#2e7d95'); g.addColorStop(.8, '#4ba3ac'); g.addColorStop(.82, '#d9c294'); rect(g, 0, 0, 256, 128); txt('DOVOLENÁ', 92, 36, 32, W); txt('U MOŘE', 92, 66, 22, W); c.fillStyle = '#e9b93c'; c.beginPath(); c.arc(222, 34, 15, 0, 7); c.fill();
  rect('#7c1f22', 256, 0, 256, 128); txt('OKNA', 334, 42, 42, W); txt('A DVEŘE', 334, 82, 26, '#e0c79a'); rect('#d8d5cc', 416, 18, 74, 92); for (const x of [422, 456]) rect('#6d93a6', x, 24, 28, 80);
  rect('#d7d4c9', 0, 128, 256, 128); txt('VOLNÁ PLOCHA', 128, 178, 30, '#3a3d40'); txt('K PRONÁJMU', 128, 212, 20, '#8a2b22');
  g = c.createLinearGradient(256, 0, 512, 0); g.addColorStop(0, '#20382b'); g.addColorStop(1, '#6b8a48'); rect(g, 256, 128, 256, 128); txt('KVĚTINY', 350, 174, 36, W); txt('ZAHRADA', 350, 212, 24, '#d6d98e'); for (let i = 0; i < 26; i++) { c.fillStyle = ['#c9503f', '#d9a53a', '#c6789a'][i % 3]; c.beginPath(); c.arc(446 + rnd(i, 1) * 56, 146 + rnd(i, 2) * 96, 6 + rnd(i, 3) * 5, 0, 7); c.fill(); }
  rect(B, 0, 256, 352, 256); DEST.forEach(([n], i) => txt(n, 6, 256 + i * 36 + 19, 31, W, 'left', 212));
  // šipky vlevo, rovně, vpravo
  for (const i of [0, 1, 2]) { c.save(); c.translate(244 + i * 40, 276); c.rotate((i - 1) * Math.PI / 2); poly(W, [[0, -16], [12, 0], [4, 0], [4, 15], [-4, 15], [-4, 0], [-12, 0]]); c.restore(); }
  rect(W, 248, 300, 16, 16); c.fillStyle = W; c.beginPath(); c.arc(274, 380, 50, 0, 7); c.fill(); c.fillStyle = '#1450a0'; c.beginPath(); c.arc(274, 380, 47, 0, 7); c.fill(); c.save(); c.translate(274, 380); c.rotate(Math.PI * .75); poly(W, [[0, -36], [24, -8], [8, -8], [8, 32], [-8, 32], [-8, -8], [-24, -8]]); c.restore();
  [['KONCERT', '#1d1b22', '#d8a63c'], ['TRHY', '#c9b98d', '#5a2018'], ['DIVADLO', '#6d1a24', '#e6dfd0'], ['HLEDÁ SE', '#dedcd4', '#26282a']].forEach(([t, b, f], i) => { const [x, y, w, h] = R.bill(i); rect(b, x, y, w, h); txt(t, x + w / 2, y + 20, 17, f, 'center', w - 8); c.globalAlpha = .75; c.fillStyle = f; c.beginPath(); c.arc(x + w / 2, y + 55, 17, 0, 7); c.fill(); for (let j = 0; j < 3; j++) c.fillRect(x + 12, y + 82 + j * 7, w - 24 - j * 10, 3); c.globalAlpha = 1; });
  const t = freeTex(new T.CanvasTexture(cv)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const uvs = (g, [x, y, w, h]) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x + .5 + u.getX(i) * (w - 1)) / 512, 1 - (y + .5 + (1 - u.getY(i)) * (h - 1)) / 512); return g; };
// plocha w × h na výšce y, posunutá o z do strany (vpravo pro řidiče) a o x dozadu; líc míří k -x
const face = (r, w, h, y, z = 0, x = 0) => uvs(new T.PlaneGeometry(w, h).rotateY(-Math.PI / 2).translate(x, y, z), r);

export async function signage({G, D, tr, gs, zat, lift, up, patch, std, cells, vm, solid, take, block, lane, poles, lampL, k, rest}) {
  const map = atlas(k < 1 ? 1 : 1.5), GR = 0x7f8689, W = 0xd8d8d2, K = 0x1a1c1e, n = {}, free = (x, y, r = .25) => !tr.jn?.(x, y) && !lane(x, y, r) && !solid(x, y, .22)[2];
  const pm = patch(std({map, side: T.DoubleSide}), {k: 'rek', c: 'if(!gl_FrontFacing)diffuseColor.rgb=vec3(.3,.31,.32);diffuseColor.rgb*=.86;xR=.5;xE=diffuseColor.rgb*(lampL(3.)*1.3+night*.05);'}), M = d => d * (k < 1 ? .7 : 1), add = (l, g, m = vm, d = 220, s = true, set = up) => l.length && G.add(tiled(l, g, m, cells, M(d), set, s, 320));
  const lay = (l, h) => { const c = Math.cos(l), s = Math.sin(l); return (x, y, u, o) => [x + c * u + s * o, y + s * u - c * o, h ?? l]; };   // u po směru, o vpravo
  const edge = e => e.hw + (e.one ? (e.lanes - 1) * 1.55 : -e.half - e.sh);   // od osy levého pruhu k pravému kraji vozovky

  // ---------- směrové tabule před světelnými křižovatkami: kudy vede z křižovatky nejrychlejší cesta k cíli
  const N = tr.out.length, next = []; for (const [, x, y] of DEST) {
    let b = 0, m = 1e9; for (let i = 0; i < N; i++) { const e = tr.into[i][0]; if (!e || e.c > 4) continue; const q = e.p[e.p.length - 1], d = Math.hypot(q[0] - x, q[1] - y); if (d < m) { m = d; b = i; } }
    const D = new Float64Array(N).fill(1e9), nx = new Array(N), heap = [[0, b]], push = v => { let i = heap.push(v) - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= v[0]) break; heap[i] = heap[p]; i = p; } heap[i] = v; }, pop = () => { const o = heap[0], v = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= v[0]) break; heap[i] = heap[c]; i = c; } heap[i] = v; } return o; };
    D[b] = 0; while (heap.length) { const [d, i] = pop(); if (d > D[i]) continue; for (const e of tr.into[i]) { if (e.c > 6) continue; const v = d + e.L / e.v * (e.c > 4 ? 1.8 : 1) + (e.X ? 9 : 0); if (v < D[e.from]) { D[e.from] = v; nx[e.from] = e; push([v, e.from]); } } }
    next.push(nx); await rest();
  }
  const dirs = [], legs = [], boards = new Map(); for (const e of tr.E) {
    if (!e.X || e.stop == null || e.c > 4 || e.c == 4 && e.lanes < 2 && Math.hypot(e.mx, e.my) < 700 || dirs.some(q => q.e.X == e.X && Math.cos(q.e.h1 - e.h1) > .8)) continue; const by = [[], [], []];
    next.forEach((nx, i) => { let at = e.to, L = 0, f = null; while (L < 45 && nx[at]) { f = nx[at]; L += f.L; if (f == e.rev) { f = null; break; } at = f.to; } if (!f) return; const a = Math.atan2(Math.sin(f.h0 - e.h1), Math.cos(f.h0 - e.h1)); if (Math.abs(a) > 2.4) return; const s = Math.abs(a) < .6 ? 1 : a > 0 ? 0 : 2; if (by[s].length < 2) by[s].push(i); });
    if (by.filter(l => l.length).length < 2) continue;
    // místo 30 až 90 m před čárou, i přes navazující úseky téže ulice
    let q = null, f = e, s = e.stop - 30, used = 30; for (let j = 0; j < 40 && !q; j++) { if (s < 4) { const p = tr.into[f.from].find(p => p != f.rev && p.c < 6 && Math.cos(p.h1 - f.h0) > .9); if (!p || p.X) break; f = p; s += p.L; if (s < 4) continue; } const p = tr.pos(f, s, 0), a = p[2], P = tr.proj(f, p[0], p[1]), w = edge(f), at = lay(a); for (const o of [w + 1.45, w + 2.2]) { const z = [-.75, 0, .75].map(u => at(p[0], p[1], 0, o + u)); if (z.every(v => free(v[0], v[1], .3)) && take(z[1][0], z[1][1], 1)) { q = z[1]; break; } } s -= 6; used += 6; if (used > 95) break; }
    if (!q) continue; const rows = [1, 0, 2].flatMap(s => by[s].map(i => [s, i])).slice(0, 4), H = rows.length * .36 + .16, y0 = 2.35, id = JSON.stringify(rows); dirs.push({e, q}); legs.push(q); for (const u of [-.75, .75]) block(...lay(q[2])(q[0], q[1], 0, u).slice(0, 2), q[2], .06, .06);
    if (!boards.has(id)) boards.set(id, {l: [], g: mergeGeometries([face(R.white, 2.1, H, y0 + H / 2, 0, -.05), face(R.blue, 2.04, H - .06, y0 + H / 2, 0, -.058), ...rows.flatMap(([s, i], j) => { const y = y0 + H - .26 - j * .36; return [face(R.arr(s), .3, .3, y, s == 2 ? .82 : -.82, -.066), face(R.name(i), 1.56, .25, y, s == 2 ? -.2 : .2, -.066)]; })])}); boards.get(id).l.push(q);
  }
  for (const {l, g} of boards.values()) add(l, g, pm, 330); add(legs, mergeGeometries([-.75, .75].flatMap(z => [cyl(.04, 3.9, 0, 1.95, z, GR, 7), box(.16, .1, .16, 0, .03, z, 0x77746c)])), vm, 260); n.dir = legs.length; await rest();

  // ---------- billboardy: u výpadovek stranou od vozovky na volném místě
  const bb = [[], [], [], []], bl = [], scr = [], ads = [], spot = (x, y, a) => { const at = lay(a); return [-2.5, -1.2, 0, 1.2, 2.5].every(o => { const q = at(x, y, 0, o); return free(q[0], q[1], .7); }); };
  const along = (x, y) => { let m = 1e9, h = 0; for (const e of tr.near(x, y)) { const q = tr.proj(e, x, y); if (e.c < 6 && q[0] < m) { m = q[0]; h = q[2]; } } return h; }, post = (x, y, a) => { bb[Math.floor(rnd(x, y) * 4)].push([x, y, a]); bl.push([x, y, a]); for (const o of [-1.5, 1.5]) block(...lay(a)(x, y, 0, o).slice(0, 2), a, .12, .12); };
  for (const [x, y, t, az] of REAL) { const [X, Y, hit] = solid(x, y, .4), a = az != null ? -Math.PI / 2 - az * Math.PI / 180 : hit ? Math.atan2(y - Y, x - X) : along(x, y); if (t) { if (!lane(X, Y, .5)) scr.push([X, Y, a]); } else if (!lane(X, Y, .5)) post(X, Y, a); }
  for (const e of tr.E) { const d = Math.hypot(e.mx, e.my); if (e.c > 3 || e.c < 1 || e.L < 45 || d < 1100 || d > 4200) continue; for (let s = 25; s < e.L - 15; s += 45) { const p = tr.pos(e, s, 0); if (rnd(p[0], p[1]) > .28 || bl.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 480)) continue; const w = edge(e), q = lay(p[2])(p[0], p[1], 0, w + 6.2), a = p[2] + .28; if (gs.nearest(q[0], q[1], r => r[1] > 7)[0] > 3.6 && spot(q[0], q[1], a) && take(q[0], q[1], 2.6)) post(q[0], q[1], a); } }
  bb.forEach((l, i) => add(l, mergeGeometries([face(R.white, 5.3, 2.6, 3.7, 0, -.08), face(R.ad(i), 5.1, 2.4, 3.7, 0, -.09)]), pm, 420)); add(bl, mergeGeometries([...[-1.5, 1.5].flatMap(z => [box(.14, 5, .12, .06, 2.5, z, 0x4c5355), box(.5, .16, .4, .06, .04, z, 0x8b887f)]), ...[2.7, 3.7, 4.7].map(y => box(.05, .08, 5.1, -.02, y, 0, 0x4c5355)), box(.08, 2.66, .05, -.05, 3.7, -2.66, 0x5a6062), box(.08, 2.66, .05, -.05, 3.7, 2.66, 0x5a6062)]), vm, 360);
  add(scr, mergeGeometries([cyl(.13, 3.2, .1, 1.6, 0, 0x3a3e40, 10), box(.22, 1.9, 3, .06, 4, 0, K), box(.24, .05, 3.06, .05, 4.96, 0, 0x55595c)]), vm, 360); add(scr, face(R.ad(0), 2.84, 1.76, 4, 0, -.06), patch(std({map}), {k: 'obr', c: 'xR=.25;xE=diffuseColor.rgb*mix(.55,1.1,night);'}), 360, false); n.bill = bl.length; n.scr = scr.length; await rest();

  // ---------- výlepy a samolepky na sloupech v širším centru; ohnutý papír po obvodu
  const st = [[], [], [], []], wrap = (r, w, h, y, i) => { const a = w / r; return uvs(new T.CylinderGeometry(r, r, h, 6, 1, true, -a / 2, a).translate(0, y, 0), R.bill(i)); };
  for (const [l, r] of [[lampL[2] || [], 0], [lampL[8] || [], 0], [poles, 2]]) for (const q of l) { const z = rnd(q[0], q[1], 5); if (z > .34 || Math.hypot(q[0], q[1]) > 1500) continue; st[r + (z < .15 ? 0 : 1)].push([q[0], q[1], rnd(q[1], q[0]) * 6.3]); }
  [.112, .112, .134, .134].forEach((r, i) => add(st[i], mergeGeometries(i % 2 ? [wrap(r, .2, .29, 1.6, 0), wrap(r + .001, .15, .21, 1.33, 3).rotateY(1.9)] : [wrap(r, .3, .42, 1.55, 2), wrap(r + .001, .15, .21, 1.86, 1).rotateY(-.5), wrap(r + .001, .15, .21, 1.5, 3).rotateY(2.6)]), pm, 65, false)); n.stick = st.reduce((s, l) => s + l.length, 0);

  // ---------- vypouklá zrcadla proti vyústění úzkých ulic, kde nárožní dům zakrývá výhled
  const mir = []; for (const e of tr.E) { if (e.yield == null || e.c < 6 || e.c > 8 || e.L < 20 || mir.length > 60 || rnd(e.mx, e.my) > .6) continue; const h = e.h1, p = e.p[e.p.length - 1], f = tr.out[e.to].find(f => f != e.rev && f.c < 8 && Math.abs(Math.sin(f.h0 - h)) > .85); if (!f || tr.out[e.to].some(g => Math.cos(g.h0 - h) > .7)) continue; const at = lay(h); let c = 0; for (const s of [1, -1]) for (const o of [e.hw + 2, e.hw + 4]) if (solid(...at(p[0], p[1], -f.hw - 3, s * o).slice(0, 2), .5)[2]) { c++; break; } if (!c) continue; for (const u of [f.hw + .55, f.hw + .9]) { const q = at(p[0], p[1], u, .6); if (free(q[0], q[1], .3) && take(q[0], q[1], .3)) { mir.push(q); break; } } }
  add(mir, mergeGeometries([cyl(.032, 3, 0, 1.5, 0, 0x8d9396, 7), box(.1, .05, .05, -.05, 2.6, 0, GR), new T.CylinderGeometry(.44, .44, .05, 20).rotateZ(Math.PI / 2).translate(-.12, 2.6, 0), new T.CylinderGeometry(.44, .46, .16, 20, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).translate(-.16, 2.6, 0)].map((g, i) => i < 2 ? g : tint(g, 0xb3211c))), vm, 170);
  add(mir, new T.CircleGeometry(.38, 20).rotateY(-Math.PI / 2).translate(-.148, 2.6, 0), patch(std({color: 0x8fa0aa, roughness: .08, metalness: .6}), {k: 'zrc', vd: 'varying vec2 vQ;', v: 'vQ=position.zy-vec2(0.,2.6);', fd: 'varying vec2 vQ;', c: 'float r=length(vQ)/.38,y=vQ.y/.38+r*r*.12*sign(vQ.y),d=1.-night*.92;vec3 c=mix(vec3(.17,.17,.165),vec3(.42,.52,.62),smoothstep(-.02,.06,y));c=mix(c,vec3(.33,.3,.26),step(abs(y-.12),.16+.1*sin(vQ.x*23.))*step(.16,abs(vQ.x)/.38));c=mix(c,vec3(.24),step(abs(vQ.x),.05-.12*y)*step(y,0.));diffuseColor.rgb=c*(1.-.35*r*r);xR=.12;xE=diffuseColor.rgb*lampL(2.6);'}), 170, false); n.mirror = mir.length; await rest();

  // ---------- majáčky s přikázaným směrem na čele ostrůvků (ostrůvky jsou z mapy), nikdy blíž než 1,4 m od osy pruhu
  const isl = []; for (const l of tr.isl || []) { const P = []; let x = 0, y = 0, cx = 0, cy = 0; for (let i = 0; i < l.length; i += 2) { P.push([(x += l[i]) / 10, (y += l[i + 1]) / 10]); cx += x / 10; cy += y / 10; } cx /= P.length; cy /= P.length;
    let m = 9, E = null, h = 0; for (const e of tr.near(cx, cy)) { if (e.c > 5) continue; const q = tr.proj(e, cx, cy); if (q[0] < m) { m = q[0]; E = e; h = q[2]; } } if (!E) continue; const c = Math.cos(h), s = Math.sin(h), U = P.map(p => (p[0] - cx) * c + (p[1] - cy) * s);
    for (const [g, u] of [[0, Math.min(...U) + .45], [Math.PI, Math.max(...U) - .45]]) { if (g && E.one) continue; const px = cx + c * u, py = cy + s * u; let ok = true; for (const e of tr.near(px, py)) if (e.c < 9) { const q = tr.proj(e, px, py); if (q[0] < e.hw + .3) for (let i = 0; i < e.lanes; i++) { const o = tr.pos(e, q[1], i); if (Math.hypot(o[0] - px, o[1] - py) < 1.4) ok = false; } } if (!ok || isl.some(q => Math.hypot(q[0] - px, q[1] - py) < 6 || Math.hypot(q[0] - px, q[1] - py) < 16 && Math.cos(q[2] - h - g) > .5) || !take(px, py, .25)) continue; isl.push([px, py, h + g]); } }
  const ups = (M, [x, y, a]) => M.makeRotationY(a).setPosition(x, zat(x, y) + .28, -y); add(isl, mergeGeometries([cyl(.16, .1, 0, .05, 0, 0x55585a, 12), cyl(.12, .84, 0, .5, 0, 0xc99a08, 12), ...[.3, .66].map(y => cyl(.123, .1, 0, y, 0, W, 12)), cyl(.03, .8, 0, 1.25, 0, 0x8d9396, 7)]), vm, 260, true, ups); add(isl, uvs(new T.CircleGeometry(.29, 24).rotateY(-Math.PI / 2).translate(-.04, 1.42, 0), R.c4), pm, 260, false, ups); n.isl = isl.length;

  // ---------- řadič semaforů u každé křižovatky: skříň s přístroji a elektroměrem
  const cab = []; for (const X of tr.X) { let ok = false; for (const q of tr.hp || []) { if (ok || q[3].X != X || q[5]) continue; for (const [u, o] of [[-2.2, 1.6], [-3.5, 2.2], [1.5, 2.2], [-5, 1.2]]) { const p = lay(q[2])(q[0], q[1], u, o), e = lay(q[2])(q[0], q[1], u + 1.1, o); if (free(p[0], p[1], .6) && free(e[0], e[1], .4) && !solid(p[0], p[1], .5)[2] && take(p[0], p[1], .8)) { cab.push([p[0], p[1], q[2] + Math.PI]); block(p[0], p[1], q[2], .5, .24); ok = true; break; } } } }
  add(cab, mergeGeometries([...CABINET.map(g => g.clone().scale(1, 1.12, 1)), box(.46, 1.02, .3, -.82, .51, 0, 0xb2b4ac), box(.4, .3, .01, -.82, .78, .152, 0x8f928c), box(.12, .1, .012, -.82, .82, .156, 0x2b3236), box(.22, .3, .006, .26, .84, .173, 0xd9d3c0), box(.12, .16, .006, -.3, .62, .173, 0x8c2f2a)]), vm, 200); n.cab = cab.length;

  // ---------- trubkové zábradlí mezi chodníkem a vozovkou před stopčárou větších křižovatek
  const rail = []; for (const e of tr.E) { if (!e.X || e.stop == null || e.c > 4 || e.L < 14 || Math.hypot(e.mx, e.my) > 2600 || rnd(e.my, e.mx) > .5) continue; for (let i = 0; i < 4; i++) { const s = e.stop - 3.2 - i * 2; if (s < 3) break; const p = tr.pos(e, s, 0), w = edge(e) + .42, at = lay(p[2]), q = at(p[0], p[1], 0, w), z = [-1, 0, 1].map(u => at(p[0], p[1], u, w)); if (!z.every(v => free(v[0], v[1], .3)) || solid(...at(p[0], p[1], 0, w + 1.5).slice(0, 2), .4)[2] || !take(q[0], q[1], .9)) break; rail.push(q); block(q[0], q[1], q[2], 1, .04); } }
  add(rail, mergeGeometries([...[-.97, .97].map(x => cyl(.024, 1.1, x, .55, 0, GR, 7)), ...[1.08, .62, .2].map(y => tint(new T.CylinderGeometry(.02, .02, 1.96, 6).rotateZ(Math.PI / 2).translate(0, y, 0), GR))]), vm, 150); n.rail = rail.length;
  return n;
}
function tint(g, c) { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, q = new T.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) q.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; }
