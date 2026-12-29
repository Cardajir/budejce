"""Chodníky a pěšiny mimo ulice: z OSM (/tmp/osm/road.json), domy z city.json, hotové ulice z net.json a junctions.json.

Výstup web/data/paths.json (decimetry, body jako rozdíly): way [povrch, šířka, čára…], area plochy pro pěší [povrch, obrys, díry…].
Povrch: 0 asfalt, 1 dlažba, 2 kostky, 3 betonové desky, 4 mlat a štěrk, 6 schody, 7 vyšlapaná pěšina.
Poloha a uvedený povrch jsou skutečné. Odhad: povrch, kde ho mapa neuvádí, a šířka (změřená na leteckém snímku, jinak podle druhu)."""
import json, math, os, sys
import numpy as np, shapely as S
from PIL import Image
from shapely.geometry import LineString, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely.strtree import STRtree

HERE = os.path.dirname(os.path.abspath(__file__)); WEB = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../web'); OUT = sys.argv[2] if len(sys.argv) > 2 else WEB + '/data'; DATA = WEB + '/data'
KX = 111320 * math.cos(math.radians(48.97475)); KY = 111200.
R = json.load(open(DATA + '/net.json'))['roads']; J = json.load(open(DATA + '/junctions.json')); M = json.load(open(DATA + '/city.json')); X0, X1, Y0, Y1 = M['bounds']
pos = lambda p: ((p['lon'] - 14.4741) * KX, (p['lat'] - 48.97475) * KY); dec = lambda a: np.cumsum(np.array(a).reshape(-1, 2), axis=0) / 10
def half(r):   # stejné jako streetHalf ve web/lanes.js
    c, n = r[1], r[5]; d = math.hypot(r[0][0], r[0][1])
    if c < 5: return (max(2.4, n * 1.55 + .5) if r[3] else max(3.5, n * 1.55 + .5)) + (1.8 if c < 2 and r[4] >= 80 else 0)
    if c == 6: return 4.4 if d < 2300 else 3.2
    return {5: 3, 7: 2.6, 8: 1.8 if r[3] else 2.2, 9: 4.4}[c]
# co už je nakreslené: vozovky, křižovatky a chodník za obrubníkem
drawn = [LineString(np.array(r[0]).reshape(-1, 2)).buffer(half(r) - .3, cap_style='flat') for r in R if not r[9]] + [Polygon(dec(p[0]), [dec(q) for q in p[1:]]).buffer(0) for p in J['patch']]
for k in J['kerb']:
    if k[0] == 1: drawn.append(LineString(dec(k[1:])).buffer(1.9, cap_style='flat'))
def bins(n):
    raw = open(f'{DATA}/{n}.bin', 'rb').read(); return {k: np.frombuffer(raw, dict(i4='<i4', i2='<i2', u2='<u2', u1='u1')[t], c, o) for k, (o, t, c) in M['bins'][n].items() if t in ('i4', 'i2', 'u2', 'u1')}
b = bins('buildings'); ring = pt = 0
for i in range(len(b['nr'])):
    n = int(b['rl'][ring]); p = b['rp'][pt * 2:(pt + n) * 2].reshape(-1, 2).astype(float) + b['c'][i * 2:i * 2 + 2]; drawn.append(Polygon(p / 100).buffer(.05))
    for k in range(b['nr'][i]): pt += int(b['rl'][ring]); ring += 1
TR = STRtree(drawn)

# šířka z leteckého snímku: souvislý světlý a nezelený pás kolem osy
class Photo(dict):
    def __missing__(s, k): im = Image.open(f'{WEB}/orto/c_{k[0]}_{k[1]}.webp').convert('RGB'); s[k] = np.asarray(im); return s[k]
IM = Photo(); TW, TH = (X1 - X0) / 8, (Y1 - Y0) / 8
def paved(x, y):
    i, j = int((x - X0) // TW), int((y - Y0) // TH)
    if not (0 <= i < 8 and 0 <= j < 8): return False
    a = IM[i, j]; h, w = a.shape[:2]; r, g, b = (a[min(h - 1, int((Y0 + (j + 1) * TH - y) / TH * h)), min(w - 1, int((x - X0 - i * TW) / TW * w))] / 255.) ** 2.2
    return b > .74 * g and .3 * r + .55 * g + .15 * b > .15
def measure(l):
    W = []
    for s in np.arange(3, l.length - 3, 5):
        p, q = l.interpolate(s), l.interpolate(s + .5); d = math.hypot(q.x - p.x, q.y - p.y) or 1; nx, ny = -(q.y - p.y) / d, (q.x - p.x) / d; run = {}
        c = next((c for c in (0, .6, -.6, 1.2, -1.2) if paved(p.x + nx * c, p.y + ny * c)), None)
        if c is None: continue
        w = .4
        for sg in (1, -1):
            o = .4
            while o < 5 and paved(p.x + nx * (c + sg * o), p.y + ny * (c + sg * o)): o += .4; w += .4
        W.append(w)
    return float(np.median(W)) if len(W) > 2 else None

SURF = {'asphalt': 0, 'paved': 0, 'paving_stones': 1, 'concrete': 3, 'concrete:plates': 3, 'sett': 2, 'cobblestone': 2, 'unhewn_cobblestone': 2, 'stone': 2, 'compacted': 4, 'gravel': 4, 'fine_gravel': 4, 'pebblestone': 4, 'unpaved': 4, 'ground': 7, 'dirt': 7, 'earth': 7, 'grass': 7, 'mud': 7}
way, area, seen = [], [], 0
flat = lambda p: [int(v) for v in np.diff(np.round(np.array(p) * 10), axis=0, prepend=0).ravel()]
for e in json.load(open('/tmp/osm/road.json'))['elements']:
    t = e.get('tags', {}); h = t.get('highway'); g = e.get('geometry')
    if e['type'] != 'way' or not g or h not in ('footway', 'path', 'cycleway', 'steps', 'track', 'pedestrian') or t.get('footway') in ('crossing', 'traffic_island') or t.get('bridge', 'no') != 'no' or t.get('tunnel', 'no') != 'no' or t.get('indoor') or t.get('surface') in ('metal', 'wood') or t.get('layer', '0')[0] == '-': continue
    P = [pos(p) for p in g]
    if t.get('area') == 'yes' or h == 'pedestrian' and P[0] == P[-1] and len(P) > 4 and t.get('area') != 'no' and t.get('junction') is None:
        if len(P) < 4: continue
        A = Polygon(P).buffer(0); A = A.difference(unary_union([drawn[i] for i in TR.query(A)])).buffer(-.2).buffer(.2)
        for q in getattr(A, 'geoms', [A]):
            c = q.centroid if q.area > 8 else None
            if c is None or not (X0 + 30 < c.x < X1 - 30 and Y0 + 30 < c.y < Y1 - 30) or math.hypot(c.x, c.y) < 120: continue
            q = orient(q.simplify(.1)); area.append([SURF.get(t.get('surface'), 1)] + [flat(r.coords) for r in [q.exterior, *q.interiors]])
        continue
    if h == 'pedestrian': continue
    l = LineString(P).simplify(.15); sf = 6 if h == 'steps' else SURF.get(t.get('surface'), {'footway': 0, 'cycleway': 0, 'path': 7, 'track': 4}[h] if h != 'steps' else 6)
    try: w = float(t['width'].split()[0])
    except Exception: w = None
    if w is None or not .8 <= w <= 7:
        w = {'footway': 2, 'cycleway': 2.6, 'path': 1.1, 'steps': 2, 'track': 2.6}[h]; m = measure(l) if sf < 5 else None
        if m: seen += 1; w = min(4.6, max(1.6, m)) if h != 'track' else w
    near = TR.query(l); d = l.difference(unary_union([drawn[i] for i in near])) if len(near) else l
    for q in getattr(d, 'geoms', [d]):
        if q.geom_type != 'LineString' or q.length < 1.2: continue
        q = S.intersection(q, S.box(X0 + 5, Y0 + 5, X1 - 5, Y1 - 5))
        for q in getattr(q, 'geoms', [q]):
            if q.geom_type != 'LineString' or q.is_empty: continue
            # dlouhé cesty po kusech, aby patřily do svého čtverce
            c = [np.array(p) for p in q.coords]; k = [c[0]]; n = 0
            for a, z in zip(c, c[1:]):
                D = float(np.hypot(*(z - a))); m = max(1, math.ceil(D / 90))
                for i in range(1, m + 1):
                    k.append(a + (z - a) * i / m); n += D / m
                    if n > 90: way.append([sf, round(w * 10)] + flat(k)); k = [k[-1]]; n = 0
            if len(k) > 1: way.append([sf, round(w * 10)] + flat(k))
json.dump({'way': way, 'area': area}, open(OUT + '/paths.json', 'w'), separators=(',', ':'))
W = np.array([q[:2] for q in way]); print('úseků', len(way), 'ploch', len(area), 'změřená šířka', seen, 'povrchy', np.bincount(W[:, 0]), 'šířky', np.percentile(W[:, 1], [10, 25, 50, 75, 90]), os.path.getsize(OUT + '/paths.json'))
