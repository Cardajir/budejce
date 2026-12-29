// Robot na kole: projede všechny ulice a cesty a vypíše místa, kde se jezdec nebo chodec zasekne.
// node tools/check_ride.cjs [díl] [dílů] [okruh v metrech]   Potřebuje playwright a three@0.186.0 (složka v proměnné THREE).
const {chromium} = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../web'), three = process.env.THREE || 'node_modules/three';
const mt = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png'}, [part = 0, parts = 1, R = 2500] = process.argv.slice(2).map(Number);
const srv = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname); try { const f = path.join(root, u == '/' ? 'index.html' : u), b = fs.readFileSync(f); r.writeHead(200, {'content-type': mt[path.extname(f)] || 'application/octet-stream'}); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0, async () => {
  const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), p = await b.newPage({viewport: {width: 300, height: 200}}); p.on('pageerror', e => console.log('CHYBA', e.message));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.186.0/**', r => r.fulfill({path: r.request().url().replace('https://cdn.jsdelivr.net/npm/three@0.186.0', three), contentType: 'text/javascript'})); await p.route('https://fonts.g*/**', r => r.abort());
  await p.goto(`http://localhost:${srv.address().port}/?test&nopost`); await p.waitForFunction('window.city', null, {timeout: 240000});
  const o = await p.evaluate(([part, parts, R]) => {
    const c = city, w = c.walk; c.ren.setAnimationLoop(null); w.enter(0, 0); c.tr.cars.length = 0; w.live = () => []; const bad = []; let km = 0, roads = 0, spots = 0; const traps = [];
    c.NET.roads.forEach((r, i) => {
      if (i % parts != part) return; const q = r[0]; if (Math.hypot(q[0], q[1]) > R) return; roads++; let last = -99, s = 0; w.x = q[0]; w.y = q[1]; w.h = w.zat(w.x, w.y, Math.atan2(q[3] - q[1], q[2] - q[0]));
      for (let k = 2; k < q.length; k += 2) { const ax = q[k - 2], ay = q[k - 1], dx = q[k] - ax, dy = q[k + 1] - ay, L = Math.hypot(dx, dy), n = Math.ceil(L / .8);
        for (let j = 1; j <= n; j++) { s += L / n; const X = ax + dx * j / n, Y = ay + dy * j / n, ox = w.x, oy = w.y, d = Math.hypot(X - ox, Y - oy) || 1, m = Math.min(d, .9), ok = w.move(ox + (X - ox) / d * m, oy + (Y - oy) / d * m, .45); w.h = w.gz(w.x, w.y); if (Math.hypot(w.x - X, w.y - Y) > 3.2) { if (s - last > 25) { const why = !ok ? 'voda' : w.solid(ox + (X - ox) / d * m, oy + (Y - oy) / d * m, .45)[2] ? 'dům' : 'auto'; bad.push([Math.round(X), Math.round(Y), r[1], c.NET.names[r[2]] || '', why, r[9] || 0, i]); } last = s; w.x = X; w.y = Y; } } }
      km += s / 1000;
      // pasti: vedle cesty se nesmí dát zapadnout tak, že z místa nevede žádný směr ven
      for (let k = 2; k < q.length; k += 2) for (const o of [-6, -3.5, 3.5, 6]) { const ax = q[k - 2], ay = q[k - 1], dx = q[k] - ax, dy = q[k + 1] - ay, L = Math.hypot(dx, dy) || 1, X = (ax + q[k]) / 2 - dy / L * o, Y = (ay + q[k + 1]) / 2 + dx / L * o; w.x = X; w.y = Y; w.h = w.zat(X, Y, Math.atan2(dy, dx)); if (!w.move(X, Y, .45)) continue; const x0 = w.x, y0 = w.y; let best = 0; if (Math.hypot(x0 - X, y0 - Y) > 2.5) continue; for (let a = 0; a < 16 && best < 3; a++) { w.x = x0; w.y = y0; w.h = w.zat(X, Y, Math.atan2(dy, dx)); for (let j = 0; j < 14; j++) w.move(w.x + Math.cos(a * .3927) * .3, w.y + Math.sin(a * .3927) * .3, .45); best = Math.max(best, Math.hypot(w.x - x0, w.y - y0)); } spots++; if (best < 2) traps.push([Math.round(x0), Math.round(y0), +best.toFixed(1), c.NET.names[r[2]] || '']); }
    }); return {km: +km.toFixed(1), roads, spots, traps, bad};
  }, [part, parts, R || 2500]);
  console.log(JSON.stringify(o)); await b.close(); srv.close();
});
