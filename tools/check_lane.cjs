// Robot v jízdní dráze: jede středem i pravým pruhem všech ulic a cest a vypíše, co v dráze stojí, kde se výška skokem mění a kde kolo propadne pod most.
// node tools/check_lane.cjs [díl] [dílů] [okruh v metrech] [z|v: jen západ nebo východ]   Potřebuje playwright a three@0.186.0 (složka v proměnné THREE). OUT=soubor uloží podrobnosti.
const {chromium} = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../web'), three = process.env.THREE || 'node_modules/three', side = process.argv[5] || '';
const mt = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png'}, [part = 0, parts = 1, R = 2500] = process.argv.slice(2, 5).map(Number);
const srv = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname); try { const f = path.join(root, u == '/' ? 'index.html' : u), b = fs.readFileSync(f); r.writeHead(200, {'content-type': mt[path.extname(f)] || 'application/octet-stream'}); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0, async () => {
  const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), p = await b.newPage({viewport: {width: 300, height: 200}}); p.on('pageerror', e => console.log('CHYBA', e.message)); p.setDefaultTimeout(0);
  await p.route('https://cdn.jsdelivr.net/npm/three@0.186.0/**', r => r.fulfill({path: r.request().url().replace('https://cdn.jsdelivr.net/npm/three@0.186.0', three), contentType: 'text/javascript'})); await p.route('https://fonts.g*/**', r => r.abort());
  await p.goto(`http://localhost:${srv.address().port}/?test&nopost`); await p.waitForFunction('window.city', null, {timeout: 240000}); await p.evaluate(async () => { await city.far; for (let i = 0; i < 600 && !(city.walk.yard && city.walk.props); i++) await new Promise(r => setTimeout(r, 200)); });
  const o = await p.evaluate(([part, parts, R, side]) => {
    const c = city, w = c.walk, G = w.gs; c.ren.setAnimationLoop(null); w.enter(0, 0); c.tr.cars.length = 0; w.live = () => []; const bad = [], n = {}; let km = 0, roads = 0;
    const hit = (l, x, y, r) => { for (const [a, b, h, L, W] of l) { const C = Math.cos(h), S = Math.sin(h), u = (x - a) * C + (y - b) * S, v = -(x - a) * S + (y - b) * C; if (Math.abs(u) < L + r && Math.abs(v) < W + r) return [a, b, h, L, W].map(q => +q.toFixed(1)); } };
    const TR = new Map(), tk = (x, y) => Math.floor(x / 20) * 4096 + Math.floor(y / 20); for (const e of c.nearT?.cells || []) { const a = e.hi?.instanceMatrix?.array; if (a) for (let k = 0; k < a.length; k += 16) if (a[k + 15] && a[k + 13] > -900) { const X = a[k + 12], Y = -a[k + 14], g = tk(X, Y); (TR.get(g) || TR.set(g, []).get(g)).push([X, Y, Math.min(.42, Math.hypot(a[k], a[k + 1], a[k + 2]) * .03)]); } } for (const [, , s] of c.nearT?.hid || []) { const g = tk(s[12], -s[14]); (TR.get(g) || TR.set(g, []).get(g)).push([s[12], -s[14], .2]); }
    const lane = (i, r, q, o, rev) => {
      const P = []; for (let k = 2; k < q.length; k += 2) { const ax = q[k - 2], ay = q[k - 1], dx = q[k] - ax, dy = q[k + 1] - ay, L = Math.hypot(dx, dy); if (L < .01) continue; const m = Math.ceil(L / .8); for (let j = k == 2 ? 0 : 1; j <= m; j++) P.push([ax + dx * j / m + dy / L * o, ay + dy * j / m - dx / L * o, Math.atan2(dy, dx), L / m]); }
      let s = 0; const last = {}, put = (why, X, Y, d) => { if (s - (last[why] ?? -99) > 15) { bad.push([why, +X.toFixed(1), +Y.toFixed(1), r[1], c.NET.names[r[2]] || '', i, o ? rev ? 'zpět' : 'pruh' : 'střed', d ?? '', r[9] || 0]); n[why] = (n[why] || 0) + 1; } last[why] = s; };
      // konec cesty v domě nebo u jeho zdi je vjezd do garáže nebo do dvora, ne překážka
      let i0 = 0, i1 = P.length - 1; const in_ = q => w.solid(q[0], q[1], .05)[2]; while (i0 < i1 && in_(P[i0])) i0++; while (i1 > i0 && in_(P[i1])) i1--; if (!o && i0) i0 += 4; if (!o && r[1] > 7 && w.solid(...P[i1], .6)[2]) i1 -= 4; if (!o && r[1] > 7 && w.solid(...P[0], .6)[2]) i0 = Math.max(i0, 4);
      const B = w.bounds; P.splice(i1 + 1); P.splice(0, i0); for (let k = P.length; k--;) if (P[k][0] < B[0] + 32 || P[k][0] > B[1] - 32 || P[k][1] < B[2] + 32 || P[k][1] > B[3] - 32) P.splice(k, 1);
      if (!P.length) return; w.x = P[0][0]; w.y = P[0][1]; w.h = w.zat(w.x, w.y, P[0][2]);
      for (const [X, Y, h, l] of P) {
        let U = X, V = Y; if (o) for (const k of [0, .25, .5, .75, 1]) { U = X - Math.sin(h) * o * k; V = Y + Math.cos(h) * o * k; if (!w.solid(U, V, .45)[2] && w.nudge(U, V, .45)[0] == U) break; }   // jezdec se úzkému místu vyhne ke středu
        s += l; if (Math.hypot(X - w.x, Y - w.y) > 9) { w.x = X; w.y = Y; w.h = w.zat(X, Y, h); } const ox = w.x, oy = w.y, D = Math.hypot(U - ox, V - oy) || 1, m = Math.min(D, .9), ok = w.step((U - ox) / D * m, (V - oy) / D * m, .45), g = w.gz(w.x, w.y), st = Math.hypot(w.x - ox, w.y - oy);
        if (st > .01 && Math.abs(g - w.h) > .3 + st * .35) put('schod', w.x, w.y, +(g - w.h).toFixed(2)); w.h = g; const t = w.zat(X, Y, h), gg = w.gz(X, Y); if (Math.abs(t - gg) > 1) put('jiná úroveň', X, Y, +(gg - t).toFixed(1));
        if (Math.hypot(w.x - U, w.y - V) > 3.2) { put('zaseknutí', X, Y, !ok ? 'krok neprošel' : ''); w.x = U; w.y = V; w.h = t; }
        const a = w.solid(X, Y, .3); if (a[2] && Math.hypot(a[0] - X, a[1] - Y) > .1) put(o ? 'dům v pruhu' : 'dům', X, Y, +Math.hypot(a[0] - X, a[1] - Y).toFixed(2));
        for (const [k, f] of [['známý dům', w.marks], ['dvůr', w.yard], ['předmět', w.props]]) { const z = f && hit(f.near(X, Y), X, Y, .3); if (z) put(k, X, Y, z.join()); } { const z = hit(w.cars(X, Y).map(q => [q[0], q[1], q[2], q.box.l / 2 - .15, .88]), X, Y, .3); if (z) put(o ? 'auto v pruhu' : 'auto', X, Y, z.join()); }
        for (const [a, b] of w.poles(X, Y)) if (Math.hypot(a - X, b - Y) < .5) put('sloup', a, b);
        for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (const [a, b, d] of TR.get(tk(X + u * 20, Y + v * 20)) || []) if (Math.hypot(a - X, b - Y) < d + .35) put('strom', a, b);
        { const z = w.span(X, Y, .3); if (!z) put('pod mostem', X, Y); else if (Math.hypot(z[0] - X, z[1] - Y) > .1) put('zábradlí', X, Y, +Math.hypot(z[0] - X, z[1] - Y).toFixed(2)); } if (w.wet(X, Y)) put('voda', X, Y);
      } km += s / 1000;
    };
    c.NET.roads.forEach((r, i) => {
      if (i % parts != part) return; const q = r[0], X = q[q.length >> 2 << 1], Y = q[(q.length >> 2 << 1) + 1]; if (Math.hypot(X, Y) > R || side == 'z' && X >= 0 || side == 'v' && X < 0) return; roads++; lane(i, r, q, 0);
      if (r[1] > 1 && r[1] < 8 && !r[9]) { const e = G.nearest(X, Y, z => z == r)[1]; if (!e) return; const o = e.w * .5; if (r[3] >= 0) lane(i, r, q, o); if (r[3] > 0) return; const z = []; for (let k = q.length - 2; k >= 0; k -= 2) z.push(q[k], q[k + 1]); lane(i, r, z, o, 1); }
    }); return {km: +km.toFixed(1), roads, trees: [...TR.values()].reduce((a, q) => a + q.length, 0), yard: !!w.yard, props: !!w.props, n, bad};
  }, [part, parts, R || 2500, side]);
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(o)); console.log(JSON.stringify({...o, bad: o.bad.length})); await b.close(); srv.close();
});
