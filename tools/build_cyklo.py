"""Cyklopruhy, piktogramy a přejezdy pro cyklisty na vozovce: z OSM (/tmp/osm/road.json, road_n.json) a ulic v net.json, po build_junctions.py.

Výstup web/cyklo428.js: line čáry [druh, ...] v decimetrech jako v junctions.json (1 plná, 10 přerušovaná ochranného pruhu, 11 přejezd),
pic piktogramy [x, y, směr, druh] (0 kolo v pruhu, 1 kolo se šipkami), mid osy pruhů (neparkuje se v nich), nob semafory bez tlačítka.
Kreslí se jen to, co mapa uvádí jako pruh (lane) nebo piktogram (pictogram); pouhé shared_lane bez značení se vynechává."""
import json, math, os, collections
import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import substring, unary_union
from shapely.strtree import STRtree
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '../web/data/')
LON0, LAT0 = 14.4741, 48.97475; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111200.
rd = lambda n: json.load(open(f'/tmp/osm/{n}.json'))['elements']; xy = lambda e: [((p['lon'] - LON0) * KX, (p['lat'] - LAT0) * KY) for p in e['geometry']]
R = json.load(open(D + 'net.json'))['roads']; J = json.load(open(D + 'junctions.json'))
def half(r):   # stejné jako streetHalf ve web/lanes.js
    c, n = r[1], r[5]; d = math.hypot(r[0][0], r[0][1])
    if c < 5: return max(2.4 if r[3] else 3.5, n * 1.55 + .5) + (1.8 if c < 2 and r[4] >= 80 else 0)
    return 4.4 if c == 6 and d < 2300 else {5: 3, 6: 3.2, 7: 2.6, 8: 1.8 if r[3] else 2.2, 9: 4.4}[c]
def dec(a): return np.cumsum(np.array(a).reshape(-1, 2), axis=0) / 10
def enc(l): c = np.round(np.asarray(l.coords) * 10).astype(int); return np.vstack([c[:1], np.diff(c, axis=0)]).ravel().tolist()
L = [LineString(np.array(r[0]).reshape(-1, 2)) for r in R]; T = STRtree(L)
patch = [Polygon(dec(p[0])).buffer(0) for p in J['patch']]; zone = [LineString([(x / 10 - w / 20 * s, y / 10 + w / 20 * c), (x / 10 + w / 20 * s, y / 10 - w / 20 * c)]).buffer(2.7, cap_style='flat') for x, y, a, w, _ in J['zeb'] for c, s in [(math.cos(math.radians(a)), math.sin(math.radians(a)))]]
PT = STRtree(patch); ZT = STRtree(zone)
def cut(l):   # čára mimo křižovatky a přechody
    o = [patch[i] for i in PT.query(l)] + [zone[i] for i in ZT.query(l)]; g = l.difference(unary_union(o)) if o else l
    return [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'LineString' and q.length > 2]
def flat(l, o): q = l.offset_curve(o, join_style='mitre'); return q if q.geom_type == 'LineString' else max(q.geoms, key=lambda g: g.length)
line, pic, mid, miss = [], [], [], 0
def part(l, kind, h, back):
    """l osa ulice ve směru jízdy kola (kolo vpravo), h půl šířky"""
    global miss
    w = 1.15 if kind != 'pic' else 1.
    for c in cut(flat(l, -(h - w / 2 - .05))):
        if kind != 'pic':
            line.append([10 if kind == 'advisory' else 1] + enc(flat(c, w / 2).simplify(.05))); mid.append(enc(c.simplify(.1)))
        if back is None: continue
        s = 4. if c.length > 9 else c.length / 2
        while s < c.length - 2:
            p, q = c.interpolate(s), c.interpolate(s + .5); v = [round(p.x * 10), round(p.y * 10), round(math.degrees(math.atan2(q.y - p.y, q.x - p.x))), int(kind == 'pic')]; s += 45
            if not any(math.dist(v[:2], w[:2]) < 250 and math.cos(math.radians(v[2] - w[2])) > .5 for w in pic): pic.append(v)   # krátké úseky mapy by je nahustily
ST = collections.Counter()
for e in rd('road'):
    t = e.get('tags', {})
    if e['type'] != 'way' or 'geometry' not in e or t.get('highway') in ('cycleway', 'footway', 'path', 'pedestrian', 'service') : continue
    for side in ('right', 'left'):
        v = next((t[k] for k in ('cycleway:' + side, 'cycleway:both', 'cycleway') if k in t), None); k = next((t[k] for k in (f'cycleway:{side}:lane', 'cycleway:both:lane', 'cycleway:lane') if k in t), None)
        kind = k if v == 'lane' and k == 'advisory' else 'exclusive' if v == 'lane' else 'pic' if v == 'shared_lane' and k == 'pictogram' else None
        if not kind or len(e['geometry']) < 2 or t.get('oneway') == 'yes' and side == 'left' and 'cycleway:left' not in t: continue
        l = LineString(xy(e)); m = l.interpolate(.5, normalized=True); c = [i for i in T.query(m.buffer(3)) if R[i][1] < 9 and L[i].distance(m) < 1.5]
        if not c: miss += 1; continue
        h = half(R[min(c, key=lambda i: L[i].distance(m))]); known = side == 'right' or t.get('oneway') != 'yes' or t.get('cycleway:left:oneway') == '-1'
        part(l if side == 'right' else l.reverse(), kind, h, True if known else None); ST[t.get('name'), kind] += 1
# přejezdy pro cyklisty: dvě řady čtverců podél cesty přes vozovku, kde mapa uvádí značení
road = [(i, L[i].buffer(half(r), cap_style='flat')) for i, r in enumerate(R) if r[1] < 8]; RT = STRtree([q[1] for q in road]); nc = 0
for e in rd('road'):
    t = e.get('tags', {})
    if e['type'] != 'way' or t.get('cycleway') != 'crossing' or 'geometry' not in e or t.get('crossing:markings', 'no') == 'no': continue
    l = LineString(xy(e)); c = [road[i][1] for i in RT.query(l)]; g = l.intersection(unary_union(c)) if c else LineString()
    for q in getattr(g, 'geoms', [g]):
        if q.geom_type != 'LineString' or q.length < 2.5 or any(Point(z[0] / 10, z[1] / 10).distance(q) < 1.5 and z[4] == 2 for z in J['zeb']): continue
        near = [z for z in J['zeb'] if Point(z[0] / 10, z[1] / 10).distance(q) < 3.2]
        if near: continue   # vedle přechodu není místo, dva obrazce přes sebe by lhaly
        nc += 1
        for o in (-1, 1): line.append([11] + enc(flat(q, o * .95)))
nob = [[round((e['lon'] - LON0) * KX), round((e['lat'] - LAT0) * KY)] for e in rd('road_n') if e['tags'].get('button_operated') == 'no']
print(ST, 'bez ulice', miss, 'čar', len(line), 'piktogramů', len(pic), 'přejezdů', nc, 'bez tlačítka', len(nob))
open(os.path.join(HERE, '../web/cyklo428.js'), 'w').write('''// Cyklopruhy, piktogramy a přejezdy pro cyklisty z OSM; vyrábí tools/build_cyklo.py, neupravovat ručně.
export const CYKLO = ''' + json.dumps(dict(line=line, pic=pic, mid=mid, nob=nob), separators=(',', ':')) + ''';
// osy pruhů po čtvercích 50 m: v pruhu pro cyklisty nikdo neparkuje
let M = null; const key = (x, y) => Math.floor(x / 50) * 4096 + Math.floor(y / 50);
export const inCyklo = (x, y, r = 2) => {
  if (!M) { M = new Map(); for (const l of CYKLO.mid) { let a = 0, b = 0; for (let i = 0; i < l.length; i += 2) { const A = a + l[i] / 10, B = b + l[i + 1] / 10, n = i ? Math.ceil(Math.hypot(A - a, B - b)) : 1; for (let j = 1; j <= n; j++) { const u = a + (A - a) * j / n, v = b + (B - b) * j / n, k = key(u, v); (M.get(k) || M.set(k, []).get(k)).push([u, v]); } a = A; b = B; } } }
  for (const i of [-3, 3]) for (const j of [-3, 3]) for (const q of M.get(key(x + i, y + j)) || []) if (Math.hypot(q[0] - x, q[1] - y) < r) return true; return false;
};
''')
