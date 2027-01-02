// Robot na kole: projede všechny ulice a cesty a vypíše místa, kde se jezdec nebo chodec zasekne.
// node tools/check_ride.cjs [díl] [dílů] [okruh v metrech] [x od] [cesty]   S pátým údajem „cesty“ jezdí po stezkách, pěších cestách, lávkách a ve dvorech místo ulic. Potřebuje playwright a three@0.186.0 (složka v proměnné THREE).
const {chromium} = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../web'), three = process.env.THREE || 'node_modules/three';
const mt = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png'}, [part = 0, parts = 1, R = 2500, west = -1e9] = process.argv.slice(2, 6).map(Number), PATHS = process.argv[6] == 'cesty';
const srv = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname); try { const f = path.join(root, u == '/' ? 'index.html' : u), b = fs.readFileSync(f); r.writeHead(200, {'content-type': mt[path.extname(f)] || 'application/octet-stream'}); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0, async () => {
  const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), p = await b.newPage({viewport: {width: 300, height: 200}}); p.on('pageerror', e => console.log('CHYBA', e.message));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.186.0/**', r => r.fulfill({path: r.request().url().replace('https://cdn.jsdelivr.net/npm/three@0.186.0', three), contentType: 'text/javascript'})); await p.route('https://fonts.g*/**', r => r.abort());
  await p.goto(`http://localhost:${srv.address().port}/?test&nopost`); await p.waitForFunction('window.city', null, {timeout: 240000});
  if (PATHS) { console.log(JSON.stringify(await p.evaluate(paths, [part, parts, R || 2500, west, ways()]))); await b.close(); return srv.close(); }
  const o = await p.evaluate(([part, parts, R, west]) => {
    const c = city, w = c.walk; c.ren.setAnimationLoop(null); w.enter(0, 0); c.tr.cars.length = 0; w.live = () => []; const bad = []; let km = 0, roads = 0, spots = 0; const traps = [];
    c.NET.roads.forEach((r, i) => {
      if (i % parts != part) return; const q = r[0]; if (Math.hypot(q[0], q[1]) > R || q[0] < west) return; roads++; let last = -99, s = 0; w.x = q[0]; w.y = q[1]; w.h = w.zat(w.x, w.y, Math.atan2(q[3] - q[1], q[2] - q[0]));
      for (let k = 2; k < q.length; k += 2) { const ax = q[k - 2], ay = q[k - 1], dx = q[k] - ax, dy = q[k + 1] - ay, L = Math.hypot(dx, dy), n = Math.ceil(L / .8);
        for (let j = 1; j <= n; j++) { s += L / n; const X = ax + dx * j / n, Y = ay + dy * j / n, ox = w.x, oy = w.y, d = Math.hypot(X - ox, Y - oy) || 1, m = Math.min(d, .9), ok = w.move(ox + (X - ox) / d * m, oy + (Y - oy) / d * m, .45); w.h = w.gz(w.x, w.y); if (Math.hypot(w.x - X, w.y - Y) > 3.2) { if (s - last > 25) { const why = !ok ? 'voda' : w.solid(ox + (X - ox) / d * m, oy + (Y - oy) / d * m, .45)[2] ? 'dům' : 'auto'; bad.push([Math.round(X), Math.round(Y), r[1], c.NET.names[r[2]] || '', why, r[9] || 0, i]); } last = s; w.x = X; w.y = Y; } } }
      km += s / 1000;
      // pasti: vedle cesty se nesmí dát zapadnout tak, že z místa nevede žádný směr ven
      for (let k = 2; k < q.length; k += 2) for (const o of [-6, -3.5, 3.5, 6]) { const ax = q[k - 2], ay = q[k - 1], dx = q[k] - ax, dy = q[k + 1] - ay, L = Math.hypot(dx, dy) || 1, X = (ax + q[k]) / 2 - dy / L * o, Y = (ay + q[k + 1]) / 2 + dx / L * o; w.x = X; w.y = Y; w.h = w.zat(X, Y, Math.atan2(dy, dx)); if (!w.move(X, Y, .45)) continue; const x0 = w.x, y0 = w.y; let best = 0; if (Math.hypot(x0 - X, y0 - Y) > 2.5) continue; for (let a = 0; a < 16 && best < 3; a++) { w.x = x0; w.y = y0; w.h = w.zat(X, Y, Math.atan2(dy, dx)); for (let j = 0; j < 14; j++) w.move(w.x + Math.cos(a * .3927) * .3, w.y + Math.sin(a * .3927) * .3, .45); best = Math.max(best, Math.hypot(w.x - x0, w.y - y0)); } spots++; if (best < 2) traps.push([Math.round(x0), Math.round(y0), +best.toFixed(1), c.NET.names[r[2]] || '']); }
    }); return {km: +km.toFixed(1), roads, spots, traps, bad};
  }, [part, parts, R || 2500, west]);
  console.log(JSON.stringify(o)); await b.close(); srv.close();
});

// Cesty mimo ulice: [druh, most, body] z roads.bin (pěší zóna, chodník, cyklostezka, pěšina, schody, polní cesta) a nakreslené cesty z paths.json (druh 100 + povrch)
function ways() {
  const D = path.join(root, 'data'), T = JSON.parse(fs.readFileSync(D + '/city.json')).bins.roads, f = fs.readFileSync(D + '/roads.bin'), A = k => { const [o, t, n] = T[k], C = {u1: Uint8Array, u2: Uint16Array, i4: Int32Array}[t]; return new C(f.buffer.slice(f.byteOffset + o, f.byteOffset + o + n * C.BYTES_PER_ELEMENT)); }, n = A('n'), p = A('p'), c = A('c'), b = A('b'), W = [];
  for (let q = 0, o = 0; q < n.length; o += n[q++]) if (c[q] > 8 && c[q] < 15) W.push([c[q], b[q], Array.from(p.subarray(o * 2, (o + n[q]) * 2), v => v / 100)]);
  for (const w of JSON.parse(fs.readFileSync(D + '/paths.json')).way) { let x = 0, y = 0; const l = []; for (let i = 2; i < w.length; i += 2) l.push((x += w[i]) / 10, (y += w[i + 1]) / 10); W.push([100 + w[0], 0, l]); }
  return W;
}
// Jízda po cestách stejným krokem jako kolo (Walk.step). Vypíše zaseknutí s příčinou, skoky výšky a propady pod most.
function paths([part, parts, R, west, W]) {
  const c = city, w = c.walk, D = w.decks; c.ren.setAnimationLoop(null); w.enter(0, 0); c.tr.cars.length = 0; w.live = () => []; let km = 0, n = 0, edge = 0; const bad = [], jump = [], fall = [];
  const G = new Map(), key = (x, y) => Math.floor(x / 20) * 4096 + Math.floor(y / 20); for (const q of c.nearT?.cells || []) { const a = q.hi.instanceMatrix.array; for (let i = 0; i < q.hi.count; i++) { const s = a.slice(i * 16, i * 16 + 16), k = key(s[12], -s[14]); (G.get(k) || G.set(k, []).get(k)).push([0, 0, s]); } } w.trunks = () => { const o = [], i = Math.floor(w.x / 20), j = Math.floor(w.y / 20); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) o.push(...G.get((i + a) * 4096 + j + b) || []); return o; };
  const gone = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) > .12, why = (X, Y) => { const d = Math.hypot(X - w.x, Y - w.y) || 1, x = w.x + (X - w.x) / d * .4, y = w.y + (Y - w.y) / d * .4, o = [], s = w.solid(x, y, .45); if (s[2]) o.push('dům'); const t = w.span(x, y, .45); if (!t) o.push('pod mostem'); else if (gone(t, [x, y])) o.push('zábradlí'); if (gone(w.nudge(x, y, .45), [x, y])) for (const [k, l] of [['auto', w.cars(x, y).map(q => [q[0], q[1], q[2], q.box.l / 2 - .15, .88])], ['známý dům', w.marks.near(x, y)], ['dvůr', w.yard?.near(x, y) || []], ['drobnost', w.props?.near(x, y) || []]]) { const N = w.near; w.near = () => l; if (gone(w.nudge(x, y, .45), [x, y])) o.push(k); w.near = N; } if (w.wet(x, y)) o.push('voda'); if (Math.abs(w.gz(x, y) - w.gz(w.x, w.y)) > 1.1) o.push('sráz'); for (const [a, b, r] of w.poles(x, y)) if (Math.hypot(a - x, b - y) < r + .32) { o.push('strom'); break; } return o.join('+') || '?'; };
  const put = (l, x, y, ...r) => { if (!l.some(q => Math.hypot(q[0] - x, q[1] - y) < 8)) l.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10, ...r]); };
  W.forEach(([k, br, q], i) => {
    if (i % parts != part || Math.hypot(q[0], q[1]) > R || q[0] < west) return; n++; const st = k == 13 || k == 106; let last = -99, s = 0; w.x = q[0]; w.y = q[1]; w.h = w.zat(w.x, w.y, Math.atan2(q[3] - q[1], q[2] - q[0]));
    for (let j = 2; j < q.length; j += 2) { const ax = q[j - 2], ay = q[j - 1], dx = q[j] - ax, dy = q[j + 1] - ay, L = Math.hypot(dx, dy), m = Math.ceil(L / .25);
      for (let e = 1; e <= m; e++) { s += L / m; const X = ax + dx * e / m, Y = ay + dy * e / m, d = Math.hypot(X - w.x, Y - w.y); if (d < .01) continue; if (X < w.bounds[0] + 34 || X > w.bounds[1] - 34 || Y < w.bounds[2] + 34 || Y > w.bounds[3] - 34) { w.x = X; w.y = Y; w.h = w.gz(X, Y); continue; } const t = Math.min(d, .35), x0 = w.x, y0 = w.y; w.step((X - x0) / d * t, (Y - y0) / d * t, .45); const h = w.gz(w.x, w.y), g = Math.hypot(w.x - x0, w.y - y0); if (!st && Math.abs(h - w.h) > Math.max(.4, g * 1.1)) c.rail.plat(w.x, w.y) != c.rail.plat(x0, y0) ? edge++ : put(jump, w.x, w.y, +(h - w.h).toFixed(2), k, i); w.h = h;
        if (br) { const B = D.on(w.x, w.y, -.3); if (B && B.k != 'rail') { const a = D.loc(B, w.x, w.y); if (Math.abs(dx * a[2] + dy * a[3]) / L > .72 && D.top(B, a[0]) - h > .8) put(fall, w.x, w.y, +(h - D.top(B, a[0])).toFixed(1), k, i, B.id); } }
        if (Math.hypot(w.x - X, w.y - Y) > 3.2) { if (s - last > 25) put(bad, X, Y, k, why(X, Y), i, +w.x.toFixed(1), +w.y.toFixed(1)); last = s; w.x = X; w.y = Y; w.h = w.gz(X, Y); } } }
    km += s / 1000; });
  return {km: +km.toFixed(1), cest: n, zasek: bad, hrany_nastupist: edge, skok: jump, propad: fall};
}
