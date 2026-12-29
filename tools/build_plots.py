#!/usr/bin/env python3
"""Zahrady rodinných domů -> web/data/plots.json: ploty, živé ploty, branky, vjezdy a cestičky ke dveřím. Pouštět po build_paving.py a build_yard.py.

Všechno je odhad: hranice pozemků jsou středy mezi domy, druh plotu a místo vjezdu určuje náhoda se semínkem. Skutečné ploty z OSM mají přednost.
Decimetry, body lomených čar jako rozdíly: l ploty [druh jako v detail.json, výška, podoba v setinách, body], p sloupky [x, y, směr v setinách, výška, zděný 1],
d zpevněné plochy jako lot v paving.json, c auta ve vjezdech jako row. Argumenty: složka dat, výstup, případně výřez x0 x1 y0 y1."""
import json, math, os, sys
import numpy as np, shapely as S
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge, nearest_points, unary_union

HERE = os.path.dirname(os.path.abspath(__file__)); DATA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../web/data/'); OUT = sys.argv[2] if len(sys.argv) > 2 else DATA + '/plots.json'
M = json.load(open(DATA + '/city.json')); X0, X1, Y0, Y1 = M['bounds']; A = np.array
BX = [float(v) for v in sys.argv[3:7]] if len(sys.argv) > 6 else [X0 + 60, X1 - 60, Y0 + 60, Y1 - 60]
LON0, LAT0 = 14.4741, 48.97475; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111200.
R = json.load(open(DATA + '/net.json'))['roads']; J = json.load(open(DATA + '/junctions.json')); DT = json.load(open(DATA + '/detail.json')); YD = json.load(open(DATA + '/yard.json')); PV = json.load(open(DATA + '/paving.json'))
dec = lambda a: np.cumsum(A(a, float).reshape(-1, 2), axis=0) / 10
def half(r):   # stejné jako streetHalf ve web/lanes.js
    c, n = r[1], r[5]; d = math.hypot(r[0][0], r[0][1])
    if c < 5: return (max(2.4, n * 1.55 + .5) if r[3] else max(3.5, n * 1.55 + .5)) + (1.8 if c < 2 and r[4] >= 80 else 0)
    if c == 6: return 4.4 if d < 2300 else 3.2
    return {5: 3, 7: 2.6, 8: 1.8 if r[3] else 2.2, 9: 4.4}[c]
TY = dict(i4='<i4', i2='<i2', u2='<u2', u1='u1', u4='<u4', f4='<f4', i1='i1')
def bins(n, B): raw = open(f'{DATA}/{n}.bin', 'rb').read(); return {k: np.frombuffer(raw, TY[t], c, o) for k, (o, t, c) in B.items()}
b = bins('buildings', M['bins']['buildings']); d = bins('detail', DT['bins'])
near = lambda x, y, m=60: BX[0] - m < x < BX[1] + m and BX[2] - m < y < BX[3] + m
P, own, front, r, o = [], [], {}, 0, 0
for i in range(len(b['nr'])):
    n = int(b['rl'][r]); q = b['rp'][o * 2:(o + n) * 2].reshape(-1, 2) / 100. + b['c'][i * 2:i * 2 + 2] / 100.
    if near(*q[0]) and n > 2:
        g = Polygon(q).buffer(0)
        if g.area > 4:
            f = [(math.dist(q[j], q[(j + 1) % n]), j) for j in range(n) if d['we'][o + j] & 2]
            if f: j = max(f)[1]; front[len(P)] = (q[j] + q[(j + 1) % n]) / 2
            P.append(g); own.append(i)
    for _ in range(b['nr'][i]): o += int(b['rl'][r]); r += 1
own = A(own); st = (d['st'] & 15)[own]; H = (b['eave'].astype(int) - b['base'].astype(int))[own] / 100; AR = A([p.area for p in P]); PA = np.array(P, object); BT = S.STRtree(PA)
house = (st == 0) & (AR > 45) & (AR < 330) & (H > 2.2) & (H < 11)
print('staveb', len(P), 'rodinných domů', int(house.sum()))

# ulice s chodníkem, cesty, parkoviště, hřiště a voda: tam zahrady nejsou
line = lambda r: LineString(A(r[0]).reshape(-1, 2)); V = [r for r in R if len(r[0]) > 3 and near(r[0][0], r[0][1], 400)]
car = unary_union([line(r).buffer(half(r), cap_style='flat') for r in V if r[1] < 9 and not r[9]] + [Polygon(dec(p[0])).buffer(0) for p in J['patch'] if near(p[0][0] / 10, p[0][1] / 10, 200)])
kb = [(LineString(dec(k[1:])), k[0]) for k in J['kerb'] if len(k) > 4 and near(k[1] / 10, k[2] / 10, 300)]
street = unary_union([car.buffer(.5)] + [l.buffer(2.35) for l, k in kb if k == 1])
tile = [q for a in np.arange(BX[0] - 60, BX[1] + 60, 60) for c in np.arange(BX[2] - 60, BX[3] + 60, 60) for q in [S.clip_by_rect(street, a, c, a + 60, c + 60)] if not q.is_empty]; SI = S.STRtree(tile)   # po čtvercích, ať se nepočítá s celým městem
hard = tile + [Polygon(dec(p[1])).buffer(.8) for p in PV['lot'] if near(p[1][0] / 10, p[1][1] / 10)]
for e in json.load(open('/tmp/osm/road.json'))['elements']:
    g = [((p['lon'] - LON0) * KX, (p['lat'] - LAT0) * KY) for p in e.get('geometry') or []]; h = e.get('tags', {}).get('highway')
    if len(g) > 1 and near(*g[0], 200) and h in ('footway', 'path', 'cycleway', 'pedestrian', 'steps', 'track', 'service'): hard.append(LineString(g).buffer(2.3 if h in ('service', 'track') else 1.5))
for e in json.load(open('/tmp/osm/rail.json'))['elements']:
    g = [((p['lon'] - LON0) * KX, (p['lat'] - LAT0) * KY) for p in e.get('geometry') or []]
    if len(g) > 1 and near(*g[0], 600): hard.append(LineString(g).buffer(4.5))
for x, y, a, L, w, *_ in YD['pitch']:
    if near(x / 10, y / 10): hard.append(Point(x / 10, y / 10).buffer(math.hypot(L, w) / 20))
w = bins('water', M['bins']['water']); o = 0
for n in w['rl']:
    q = w['rp'][o * 2:(o + int(n)) * 2].reshape(-1, 2) / 100.; o += int(n)
    if n > 3 and (abs(q[:, 0] - (BX[0] + BX[1]) / 2) < (BX[1] - BX[0]) / 2 + 60).any(): hard.append(Polygon(q).buffer(3))
hard = np.array(hard, object); HD = S.STRtree(hard)
bars = [LineString(A(p).reshape(-1, 2)) for _, _, p in DT['barriers'] if len(p) > 3 and near(p[0], p[1])]; QT = S.STRtree(bars)
t = bins('trees', M['bins']['trees'])['p'].reshape(-1, 2) / 10.; TT = S.STRtree(S.points(t))
stuff = [Point(q[0] / 10, q[1] / 10).buffer(rr) for k, rr in (('e_glass', 1.9), ('e_pool', 2), ('e_tramp', 1.8), ('e_wood', 1.3), ('e_dry', 1.5)) for q in YD.get(k, []) if near(q[0] / 10, q[1] / 10)]; ST = S.STRtree(stuff)

# pozemek domu: co je k němu blíž než k ostatním, nejvýš 22 m od stěn
pt, who = [], []
for i, p in enumerate(P):
    q = S.get_coordinates(S.segmentize(p.exterior, 1.5))[:-1]; pt.append(q); who += [i] * len(q)
pt, k = np.unique(np.round(np.vstack(pt) + np.random.default_rng(3).uniform(-.01, .01, (len(who), 2)), 3), axis=0, return_index=True); who = A(who)[k]
cells = S.get_parts(S.voronoi_polygons(S.multipoints(pt))); C = [[] for _ in P]
ci, pi = S.STRtree(cells).query(S.points(pt), predicate='intersects')
for a, c in zip(ci, pi): C[who[a]].append(cells[c])
join = lambda g: linemerge(g) if g.geom_type == 'MultiLineString' else g
segs = lambda g: [] if g.is_empty else [g] if g.geom_type == 'LineString' else [s for q in getattr(g, 'geoms', []) for s in segs(q)]
polys = lambda g: [] if g.is_empty else [g] if g.geom_type == 'Polygon' else [s for q in getattr(g, 'geoms', []) for s in polys(q)]
plot = {}
for i in np.nonzero(house)[0]:
    c = P[i].centroid
    if not near(c.x, c.y, 0): continue
    z = P[i].buffer(22); g = unary_union(C[i]).intersection(z); h = HD.query(z)
    if len(h): g = g.difference(unary_union(hard[h]))
    g = [q for q in polys(g) if q.intersects(P[i])]
    if g: g = max(g, key=lambda q: q.area); plot[int(i)] = g if g.area > P[i].area * 1.35 else None
plot = {i: g for i, g in plot.items() if g}; print('pozemků', len(plot))

out = dict(l=[], p=[], d=[], c=[]); n10 = lambda q: [round(float(v) * 10) for v in q]
def ring(q): q = np.round(A(q) * 10).astype(int); return np.vstack([q[:1], np.diff(q, axis=0)]).ravel().tolist()
def fence(g, kind, h, s, gap=.35, bar=1.6):
    """plot po čáře g mimo domy, skutečné ploty a věci na zahradách"""
    cut = [PA[j].buffer(gap) for j in BT.query(g, predicate='dwithin', distance=gap)] + [bars[j].buffer(bar) for j in QT.query(g, predicate='dwithin', distance=bar)] + [stuff[j] for j in ST.query(g, predicate='intersects')]
    for q in segs(join(g.difference(unary_union(cut)) if cut else g)):
        if q.length > 1.2: out['l'].append([kind, round(h * 10), s, ring(q.coords)])
blocked = lambda g, i: len(BT.query(g, predicate='intersects')) or len(TT.query(g, predicate='dwithin', distance=.5)) or len(QT.query(g, predicate='intersects')) or len(ST.query(g, predicate='intersects'))
for i, g in plot.items():
    R_ = np.random.default_rng(int(own[i]) + 5); f = segs(join(g.exterior.intersection(unary_union([tile[j] for j in SI.query(g, predicate='dwithin', distance=1)]).buffer(.12)))); f = [q.simplify(.25) for q in f if q.length > 2.5]
    if not f: continue
    # podoba: dřevěný, drátěný, kovový, živý plot, zídka
    k = R_.choice(5, p=[.2, .17, .24, .27, .12]); h = [1.1, 1.25, 1.2, 1.35, .9][k] + R_.uniform(-.1, .2); kind = [0, 0, 0, 2, 1][k]; s = [int(R_.integers(5, 43)), 60, 90, 0, 0][k]
    f.sort(key=lambda q: -q.length); main = f[0]; holes, L = [], main.length; mid = main.project(Point(front.get(i, (P[i].centroid.x, P[i].centroid.y))))
    def at(u):   # bod na plotě, směr plotu a směr do zahrady
        p, a, e = main.interpolate(u), main.interpolate(max(0, u - .4)), main.interpolate(min(L, u + .4)); v = A([e.x - a.x, e.y - a.y]); v /= np.hypot(*v) or 1; n = A([-v[1], v[0]]); p = A([p.x, p.y])
        return p, v, n if g.contains(Point(*(p + n * .4))) else -n
    # vjezd vedle domu nebo ke garáži
    if L > 9:
        U = sorted(np.arange(2, L - 2, .5), key=lambda u: -abs(u - mid))
        for u in U:
            p, v, n = at(u); W = 1.35; strip = lambda a, z, w=W: Polygon([p + v * w + n * a, p + v * w + n * z, p - v * w + n * z, p - v * w + n * a])
            if blocked(strip(-.5, 5.6), i) or not g.buffer(.3).contains(strip(.1, 5.6, .9)): continue
            z = 5.6
            while z < 15 and not blocked(strip(z, z + .5), i) and g.contains(strip(z, z + .5)): z += .5
            holes.append((u, 1.6)); out['d'].append([int(R_.choice([1, 1, 4, 0])), ring(strip(-.35, z).exterior.coords[:-1])])
            for w in (1.7, -1.7): out['p'].append([*n10(p + v * w), round(math.atan2(v[1], v[0]) * 100), round(h * 10 + 2), int(k in (2, 4))])
            q = p + v * 1.55, p - v * 1.55; out['l'].append([0, round(min(h, 1.3) * 10), 90 if k in (2, 3, 4) else s, ring(q)])
            if R_.random() < .55: a = math.atan2(n[1], n[0]) - math.pi / 2; c = p + n * (z - 2.8) - A([math.cos(a), math.sin(a)]) * 1.25 - n * 2.5; out['c'].append([*n10(c), round(a * 1800 / math.pi), 1, 25, 50])
            break
    # branka a cestička ke dveřím
    if L > 5:
        for u in sorted(np.arange(1, L - 1, .4), key=lambda u: abs(u - mid)):
            if any(abs(u - a) < w + 1.1 for a, w in holes): continue
            p, v, n = at(u); e = A(nearest_points(P[i], Point(*p))[0].coords[0]) if i not in front else front[i]; D = np.hypot(*(e - p))
            if not 1.2 < D < 16: break
            t = (e - p) / D; w = A([-t[1], t[0]]) * .6; q = Polygon([p + w - t * .3, p + w + t * (D - .3), p - w + t * (D - .3), p - w - t * .3])
            if (t * n).sum() < .5 or q.intersection(P[i]).area > .4 or len(TT.query(q, predicate='dwithin', distance=.4)) or len(QT.query(q, predicate='intersects')): continue
            holes.append((u, .65)); out['d'].append([1, ring(q.exterior.coords[:-1])])
            for a in (.72, -.72): out['p'].append([*n10(p + v * a), round(math.atan2(v[1], v[0]) * 100), round(h * 10 + 1), int(k in (2, 4))])
            out['l'].append([0, round(min(h, 1.2) * 10), 90 if k in (2, 3, 4) else s, ring((p + v * .6, p - v * .6))]); break
    pos = 0
    for u, w in sorted(holes):
        if u - w - pos > .5: fence(S.ops.substring(main, pos, u - w), kind, h, s)
        pos = u + w
    if L - pos > .5: fence(S.ops.substring(main, pos, L), kind, h, s)
    for q in f[1:]: fence(q, kind, h, s)
# ploty mezi sousedy: drát, dřevo nebo živý plot
ids = list(plot); G = np.array([plot[i] for i in ids], object); GT = S.STRtree(G); a, c = GT.query(G, predicate='dwithin', distance=.05); n = 0
for i, j in zip(a, c):
    if i >= j: continue
    e = join(G[i].exterior.intersection(G[j].exterior.buffer(.04))); R_ = np.random.default_rng(int(own[ids[i]]) * 7 + int(own[ids[j]]))
    if R_.random() < .06: continue
    k = R_.choice(3, p=[.58, .26, .16])
    for q in segs(e):
        q = q.simplify(2.2)
        if q.length > 3: fence(q, [0, 2, 0][k], [1.4, 1.5, 1.5][k], [60, 0, 25][k], .15, 1.2); n += q.length
print({k: len(v) for k, v in out.items()}, 'mezi sousedy m', round(n)); json.dump(out, open(OUT, 'w'), separators=(',', ':')); print(os.path.getsize(OUT))
