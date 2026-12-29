"""Parkoviště a nízké obrubníky: z OSM (/tmp/osm/furn.json) a hotových net.json, junctions.json, buildings (city.json).

Výstup web/data/paving.json (decimetry, body lomených čar jako rozdíly):
lot parkoviště z mapy [povrch, obrys, díry…], low obrubníky bez chodníku kolem vedlejších ulic a parkovišť (odhad),
row řady stání [x, y, směr řady, počet, šířka, délka] (rozmístění odhad, stání vede od řady doleva), tac přechody s hmatovou úpravou z mapy (1 ano, 0 ne, -1 neuvedeno), stop označníky zastávek s hmatovou úpravou."""
import json, math, os, sys
import numpy as np, shapely as S
from shapely.geometry import LineString, Point, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely.strtree import STRtree

HERE = os.path.dirname(os.path.abspath(__file__)); DATA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../web/data/'); OUT = sys.argv[2] if len(sys.argv) > 2 else DATA
LON0, LAT0 = 14.4741, 48.97475; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111200.
R = json.load(open(DATA + '/net.json'))['roads']; J = json.load(open(DATA + '/junctions.json')); X0, X1, Y0, Y1 = json.load(open(DATA + '/city.json'))['bounds']
pos = lambda p: ((p['lon'] - LON0) * KX, (p['lat'] - LAT0) * KY); dec = lambda a: np.cumsum(np.array(a).reshape(-1, 2), axis=0) / 10
def half(r):   # stejné jako streetHalf ve web/lanes.js
    c, n = r[1], r[5]; d = math.hypot(r[0][0], r[0][1])
    if c < 5: return (max(2.4, n * 1.55 + .5) if r[3] else max(3.5, n * 1.55 + .5)) + (1.8 if c < 2 and r[4] >= 80 else 0)
    if c == 6: return 4.4 if d < 2300 else 3.2
    return {5: 3, 7: 2.6, 8: 1.8 if r[3] else 2.2, 9: 4.4}[c]
L = [LineString(np.array(r[0]).reshape(-1, 2)) for r in R]; H = [half(r) for r in R]; drive = [i for i, r in enumerate(R) if r[1] < 9 and not r[9]]; TR = STRtree([L[i] for i in drive])
C = unary_union([L[i].buffer(H[i], cap_style='flat', join_style='mitre', mitre_limit=2) for i in drive] + [Polygon(dec(p[0]), [dec(q) for q in p[1:]]).buffer(0) for p in J['patch']])
KB = [LineString(dec(k[1:])) for k in J['kerb']]; walk = unary_union([l.buffer(2.3, cap_style='flat') for l, k in zip(KB, J['kerb']) if k[0] == 1])


# domy a stromy: na nich se nestojí
M = json.load(open(DATA + '/city.json')); TY = dict(i4='<i4', i2='<i2', u2='<u2', u1='u1', u4='<u4', f4='<f4', i1='i1')
def bins(n): raw = open(f'{DATA}/{n}.bin', 'rb').read(); return {k: np.frombuffer(raw, TY[t], c, o) for k, (o, t, c) in M['bins'][n].items()}
b = bins('buildings'); hs, ring, pt = [], 0, 0
for i in range(len(b['nr'])):
    n = int(b['rl'][ring]); p = b['rp'][pt * 2:(pt + n) * 2].reshape(-1, 2).astype(float) + b['c'][i * 2:i * 2 + 2]; hs.append(Polygon(p / 100).buffer(.3)); 
    for k in range(b['nr'][i]): pt += int(b['rl'][ring]); ring += 1
HT = STRtree(hs); tr = bins('trees')['p'].reshape(-1, 2) / 10; TT = STRtree([Point(p) for p in tr])
print('domů', len(hs), 'stromů', len(tr))

# --- parkoviště
SURF = {'paving_stones': 1, 'concrete:plates': 1, 'sett': 2, 'cobblestone': 2, 'unhewn_cobblestone': 2, 'gravel': 4, 'fine_gravel': 4, 'ground': 4, 'dirt': 4, 'unpaved': 4, 'compacted': 4, 'grass': 5, 'grass_paver': 5}
lots, row, stalls = [], [], []
for e in json.load(open('/tmp/osm/furn.json'))['elements']:
    t = e.get('tags', {})
    if t.get('amenity') != 'parking' or t.get('parking', 'surface') not in ('surface', 'street_side') or len(e.get('geometry') or []) < 4 or t.get('covered') == 'yes' or t.get('location') == 'underground': continue
    P = Polygon([pos(p) for p in e['geometry']]).buffer(0); c = P.centroid
    if P.area < 20 or not (X0 + 50 < c.x < X1 - 50 and Y0 + 50 < c.y < Y1 - 50): continue
    P = P.difference(unary_union([hs[j] for j in HT.query(P)])).difference(walk).buffer(-.15).buffer(.15)
    for g in getattr(P, 'geoms', [P]):
        if g.area > 20: lots.append((g.simplify(.08), SURF.get(t.get('surface'), 0), t.get('parking') == 'street_side' or t.get('orientation')))
U = unary_union([l[0] for l in lots]); LT = STRtree([l[0] for l in lots])
def cell(p, u, w, d):   # obdélník stání: w podél řady, d do hloubky vlevo
    v = np.array([-u[1], u[0]]); return Polygon([p + u * .04, p + u * (w - .04), p + u * (w - .04) + v * d, p + v * d + u * .04])
for P, sf, side in lots:
    Q = P.buffer(.35); near = [drive[j] for j in TR.query(P.buffer(8)) if L[drive[j]].distance(P) < 6]; road = unary_union([L[i].buffer(H[i] - .1, cap_style='flat') for i in near]); done = []
    lines = [(L[i], H[i]) for i in near]
    m = P.minimum_rotated_rectangle; c = np.array(m.exterior.coords) if m.geom_type == 'Polygon' else None
    if c is not None:   # okraje: řady podél nejdelších stran
        for k in range(4): lines.append((LineString([c[k], c[k + 1]]), 0))
    for l, h in lines:
        q = np.array(l.simplify(.2).coords)
        for A, B in zip(q, q[1:]):
            D = float(np.hypot(*(B - A)))
            if D < 5: continue
            for s in (1, -1):
                a, z = (A, B) if s > 0 else (B, A); u = (z - a) / D; v = np.array([-u[1], u[0]]); best = []
                for w, d in ((2.5, 4.9), (6., 2.1)):
                    if w > 5 and best: break
                    for off in ((h + .15, h + .7, h + 1.3) if h else (.05,)):
                        r = [];
                        for k in range(int(D // w)):
                            p = a + u * (k * w + (D % w) / 2) + v * off; x = cell(p, u, w, d)
                            if not Q.contains(x) or x.intersection(road).area > .25 or any(math.hypot(*(o[1] - p)) < 9 and x.intersection(o[0]).area > .15 for o in done): continue
                            if len(TT.query(x.buffer(.2), predicate='intersects')): continue
                            if not h and near and x.distance(road) > 5.5: continue   # k okraji se musí dát dojet
                            r.append((x, p, k, u, w, d))
                        if len(r) > len(best): best = r
                if len(best) > 1: done += [(b[0], b[1]) for b in best]; stalls += best
print('parkovišť', len(lots), 'stání', len(stalls))
g = None
for x, p, k, u, w, d in stalls:
    if g and g[2] + g[3] == k and abs(g[4] - w) < .1 and math.hypot(*(g[0] + g[1] * w * g[3] - p)) < .1: g[3] += 1; continue
    g = [p, u, k, 1, w, d]; row.append(g)
row = [[round(p[0] * 10), round(p[1] * 10), round(math.degrees(math.atan2(u[1], u[0])) * 10), n, round(w * 10), round(d * 10)] for p, u, k, n, w, d in row if n > 1]

# --- nízké obrubníky: okraj vozovky a parkovišť, kde ještě žádný není
A = C.union(unary_union([l[0].buffer(.05) for l in lots if l[1] < 3])); have = unary_union([l.buffer(.5) for l in KB]); low = []
soft = unary_union([L[i].buffer(H[i] + .3, cap_style='flat') for i in drive if R[i][8] > 2])
flat = unary_union([L[i].buffer(4.6, cap_style='flat') for i, r in enumerate(R) if r[1] == 9]); cut = unary_union([have, soft, flat])
for poly in getattr(A, 'geoms', [A]):
    poly = orient(poly)   # vozovka je vždy vlevo
    for q in [poly.exterior, *poly.interiors]:
        l = LineString(q.simplify(.05).coords)
        if Point(l.coords[0]).distance(Point(0, 0)) > 3200: continue   # za městem jsou krajnice, ne obrubníky
        l = l.difference(cut)
        for g in getattr(l, 'geoms', [l]):
            if g.is_empty or g.geom_type != 'LineString' or g.length < 1.5: continue
            low.append(g)
# domy: obrubník neprochází zdí
out = []
for l in low:
    k = [hs[j] for j in HT.query(l, predicate='intersects')]
    if k: l = l.difference(unary_union(k))
    for g in getattr(l, 'geoms', [l]):
        if g.geom_type != 'LineString' or g.length < 1.5: continue
        out.append(LineString(S.segmentize(g, 9).coords))
def near_street(l): p = l.interpolate(.5, normalized=True); return any(R[drive[j]][1] in (5, 6, 7, 8) for j in TR.query(p.buffer(7))) or len(LT.query(p.buffer(1)))
low = [l for l in out if near_street(l)]
def enc(l): c = np.round(np.asarray(l.coords) * 10).astype(int); d = np.vstack([c[:1], np.diff(c, axis=0)]); return d.ravel().tolist()
tac = {}
for e in json.load(open('/tmp/osm/road_n.json'))['elements']:
    t = e['tags']
    if t.get('highway') == 'crossing': p = pos(e); tac[round(p[0] * 10), round(p[1] * 10)] = {'yes': 1, 'incorrect': 1, 'no': 0}.get(t.get('tactile_paving'), -1)
tp = [e for e in json.load(open('/tmp/osm/stops.json'))['elements'] if e.get('tags', {}).get('tactile_paving') == 'yes']; tp = [pos(e) if 'lat' in e else np.mean([pos(p) for p in e['geometry']], axis=0) for e in tp if 'lat' in e or 'geometry' in e]
stop = [[round(p[1] * 10), round(p[2] * 10)] for p in json.load(open(DATA + '/mhd.json'))['platforms'] if any(math.hypot(p[1] - x, p[2] - y) < 12 for x, y in tp)]
D = dict(stop=stop, lot=[[s] + [enc(orient(p).exterior)] + [enc(r) for r in orient(p).interiors if Polygon(r).area > 2] for p, s, _ in lots], row=row, low=[enc(l) for l in low], tac=[tac.get((z[0], z[1]), -1) for z in J['zeb']])
print({k: (len(v), len(json.dumps(v, separators=(',', ':'))) // 1000) for k, v in D.items()}, 'km', sum(l.length for l in low) / 1000, 'hmat', {k: D['tac'].count(k) for k in (1, 0, -1)})
json.dump(D, open(OUT + '/paving.json', 'w'), separators=(',', ':'))
