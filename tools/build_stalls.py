"""Stání podél ulic na sídlištích, která v mapě chybí: doplní web/data/paving.json (po build_paving.py, opakované spuštění nic nepřidá).

Odhad z leteckého snímku: vedle vozovky bez chodníku, kde je místo travnatého pásu zpevněná plocha nebo auta, leží řada kolmých stání."""
import json, math, os, sys
import numpy as np, shapely as S
from shapely.geometry import LineString, Point, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely.strtree import STRtree
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); WEB = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../web'); OUT = sys.argv[2] if len(sys.argv) > 2 else WEB + '/data'; DATA = WEB + '/data'
KX = 111320 * math.cos(math.radians(48.97475)); KY = 111200.
R = json.load(open(DATA + '/net.json'))['roads']; J = json.load(open(DATA + '/junctions.json')); M = json.load(open(DATA + '/city.json')); D = json.load(open(DATA + '/paving.json')); X0, X1, Y0, Y1 = M['bounds']
pos = lambda p: ((p['lon'] - 14.4741) * KX, (p['lat'] - 48.97475) * KY); dec = lambda a: np.cumsum(np.array(a).reshape(-1, 2), axis=0) / 10
enc = lambda c: (lambda c: np.vstack([c[:1], np.diff(c, axis=0)]).ravel().tolist())(np.round(np.asarray(c) * 10).astype(int))
def half(r):   # stejné jako streetHalf ve web/lanes.js
    c, n = r[1], r[5]; d = math.hypot(r[0][0], r[0][1])
    if c < 5: return (max(2.4, n * 1.55 + .5) if r[3] else max(3.5, n * 1.55 + .5)) + (1.8 if c < 2 and r[4] >= 80 else 0)
    if c == 6: return 4.4 if d < 2300 else 3.2
    return {5: 3, 7: 2.6, 8: 1.8 if r[3] else 2.2, 9: 4.4}[c]
def bins(n):
    raw = open(f'{DATA}/{n}.bin', 'rb').read(); T = dict(i4='<i4', i2='<i2', u2='<u2', u1='u1'); return {k: np.frombuffer(raw, T[t], c, o) for k, (o, t, c) in M['bins'][n].items() if t in T}
b = bins('buildings'); hs, ring, pt = [], 0, 0
for i in range(len(b['nr'])):
    n = int(b['rl'][ring]); p = b['rp'][pt * 2:(pt + n) * 2].reshape(-1, 2).astype(float) + b['c'][i * 2:i * 2 + 2]; hs.append(Polygon(p / 100).buffer(0))
    for k in range(b['nr'][i]): pt += int(b['rl'][ring]); ring += 1
def levels(t): v = (t.get('building:levels') or '0').split('.')[0]; return int(v) if v.isdigit() else 0
tall = [Polygon([pos(p) for p in e['geometry']]).buffer(0) for e in json.load(open('/tmp/osm/bld.json'))['elements'] if len(e.get('geometry') or []) > 3 and levels(e.get('tags', {})) > 4 and e['tags'].get('building') in ('apartments', 'residential', 'yes', 'dormitory')]
TALL = STRtree(tall); L = [LineString(np.array(r[0]).reshape(-1, 2)) for r in R]; H = [half(r) for r in R]
road = [L[i].buffer(H[i] - .05, cap_style='flat') for i, r in enumerate(R) if r[1] < 10 and not r[9]] + [Polygon(dec(p[0]), [dec(q) for q in p[1:]]).buffer(0) for p in J['patch']]; RT = STRtree(road)
lots = [Polygon(dec(p[1]), [dec(q) for q in p[2:]]).buffer(0) for p in D['lot']]
walk = [LineString(dec(k[1:])).buffer(2.3, cap_style='flat') for k in J['kerb'] if k[0] == 1]
foot = json.load(open(OUT + '/paths.json' if os.path.exists(OUT + '/paths.json') else DATA + '/paths.json'))['way']; foot = [LineString(dec(w[2:])).buffer(w[1] / 20 - .3) for w in foot if w[0] != 7]
tree = [Point(p) for p in bins('trees')['p'].reshape(-1, 2) / 10]
yard = json.load(open(DATA + '/yard.json')); yard = [Point(q[0] / 10, q[1] / 10).buffer(1) for k in ('bins', 'play', 'e_play', 'table', 'pong', 'art', 'board') for q in yard.get(k, [])]
BAD = STRtree(hs + lots + walk + yard); FT = STRtree(foot); TT = STRtree(tree); bad = hs + lots + walk + yard

class Photo(dict):
    def __missing__(s, k): s[k] = np.asarray(Image.open(f'{WEB}/orto/c_{k[0]}_{k[1]}.webp').convert('RGB')); return s[k]
IM = Photo(); TW, TH = (X1 - X0) / 8, (Y1 - Y0) / 8
def hard(p):   # tráva má málo modré, ve stínu málo červené
    x, y = p; i, j = int((x - X0) // TW), int((y - Y0) // TH)
    if not (0 <= i < 8 and 0 <= j < 8): return False
    a = IM[i, j]; h, w = a.shape[:2]; r, g, b = (a[min(h - 1, int((Y0 + (j + 1) * TH - y) / TH * h)), min(w - 1, int((x - X0 - i * TW) / TW * w))] / 255.) ** 2.2
    return r > .74 * g and (b > .76 * g or r > 1.15 * g)
rows, new, done = [], [], []
for i, r in enumerate(R):
    if r[1] not in (6, 7, 8) or r[9] or r[6]: continue
    if not len(TALL.query(L[i], predicate='dwithin', distance=45)): continue
    q = np.array(L[i].simplify(.2).coords)
    for A, B in zip(q, q[1:]):
        d = float(np.hypot(*(B - A)))
        if d < 9: continue
        for s in (1, -1):
            a, z = (A, B) if s > 0 else (B, A); u = (z - a) / d; v = np.array([-u[1], u[0]]); run = []
            def flush():
                if len(run) > 3:
                    p0, n = run[0], len(run); c = Polygon([p0 - u * .1 - v * .5, p0 + u * (n * 2.5 + .1) - v * .5, p0 + u * (n * 2.5 + .1) + v * 5, p0 - u * .1 + v * 5])
                    rows.append([round(p0[0] * 10), round(p0[1] * 10), round(math.degrees(math.atan2(u[1], u[0])) * 10), n, 25, 49, 1]); new.append(c)   # poslední 1 = z leteckého snímku
                run.clear()
            for k in range(int(d // 2.5)):
                p = a + u * (k * 2.5 + (d % 2.5) / 2) + v * (H[i] + .1); x = Polygon([p + u * .05, p + u * 2.45, p + u * 2.45 + v * 4.9, p + u * .05 + v * 4.9])
                ok = np.mean([hard(p + u * f + v * g) for f in (.5, 1.25, 2) for g in (1, 2, 3, 4)]) > .72
                ok = ok and len(TALL.query(x, predicate='dwithin', distance=60)) and not any(bad[j].intersection(x).area > .1 for j in BAD.query(x)) and not any(road[j].intersection(x).area > .3 for j in RT.query(x)) and not any(foot[j].intersection(x).area > 1.2 for j in FT.query(x)) and not len(TT.query(x, predicate='dwithin', distance=.5)) and not any(o.intersection(x).area > .1 for o in done)
                if ok: run.append(p); done.append(x)
                else: flush()
            flush()
print('nových řad', len(rows), 'stání', sum(r[3] for r in rows))
if new:
    U = unary_union(new).buffer(.05); lo = []; near = unary_union([road[j] for j in np.unique(np.concatenate([RT.query(c.buffer(2)) for c in new]))]).buffer(.5); NT = STRtree(new)
    for l in D['low']:
        g = LineString(dec(l)); j = NT.query(g)
        if len(j): g = g.difference(unary_union([new[k].buffer(.4) for k in j]))
        elif True: lo.append(l); continue
        lo += [enc(q.coords) for q in getattr(g, 'geoms', [g]) if q.geom_type == 'LineString' and q.length > 1.5]
    for P in getattr(U, 'geoms', [U]):
        P = orient(P); D['lot'].append([0] + [enc(c.coords) for c in [P.exterior, *P.interiors]])
        for c in [P.exterior, *P.interiors]:
            g = LineString(c.coords).difference(near); g = S.line_merge(g)
            lo += [enc(S.segmentize(q, 9).coords) for q in getattr(g, 'geoms', [g]) if q.geom_type == 'LineString' and q.length > 1.5]
    D['low'] = lo; D['row'] += rows
json.dump(D, open(OUT + '/paving.json', 'w'), separators=(',', ':')); print(os.path.getsize(OUT + '/paving.json'))
import collections; print(collections.Counter((x // 5000 * 5000, y // 5000 * 5000) for x, y, *_ in rows).most_common(12))
