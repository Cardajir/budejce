#!/usr/bin/env python3
"""Záhony a keřové skupiny -> web/data/beds.json. Pouštět po build_plots.py (čte hotová data, nic nestahuje).

Všechno je odhad: pásy u stěn paneláků a cihlových bytových domů, záhony po stranách vchodových chodníků, skupiny keřů u cest v parcích
a pásy na okraji parkovišť. Záhon leží jen na zeleni ze snímku a mimo domy, cesty, chodníky, koleje, hřiště, stromy, mobiliář a zahrady.
b: [druh, x, y, směr v setinách, délka, šířka], decimetry, x a y jako rozdíly od předchozího. Argumenty: složka dat, výstup."""
import glob, json, math, os, re, sys
import numpy as np, shapely as S
from PIL import Image
from shapely.geometry import LineString, Point, Polygon

HERE = os.path.dirname(os.path.abspath(__file__)); DATA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../web/data'); OUT = sys.argv[2] if len(sys.argv) > 2 else DATA + '/beds.json'
A = np.array; J = lambda n: json.load(open(f'{DATA}/{n}.json')); M, DT, YD, PV, PA, PL, JN, NET, HL = map(J, ('city', 'detail', 'yard', 'paving', 'paths', 'plots', 'junctions', 'net', 'halls'))
X0, X1, Y0, Y1 = M['bounds']; TY = dict(i4='<i4', i2='<i2', u2='<u2', u1='u1', u4='<u4', f4='<f4', i1='i1'); rng = np.random.default_rng(11)
def bins(n, B): raw = open(f'{DATA}/{n}.bin', 'rb').read(); return {k: np.frombuffer(raw, TY[t], c, o) for k, (o, t, c) in B.items()}
dec = lambda a: np.cumsum(A(a, float).reshape(-1, 2), axis=0) / 10
b = bins('buildings', M['bins']['buildings']); d = bins('detail', DT['bins']); st, we = d['st'] & 15, d['we']; P, ring, first, r, o = [], [], [], 0, 0
for i in range(len(st)):
    q = b['rp'][o * 2:(o + int(b['rl'][r])) * 2].reshape(-1, 2) / 100. + b['c'][i * 2:i * 2 + 2] / 100.; ring.append(q); first.append(o); P.append(Polygon(q).buffer(0))
    for _ in range(b['nr'][i]): o += int(b['rl'][r]); r += 1
P = A(P, object); BT = S.STRtree(P); flats = np.nonzero((st == 2) | (st == 9) & (d['lv'] >= 3))[0]   # paneláky a cihlové bytové domy

# kde záhon být nesmí
def half(r):   # stejné jako streetHalf ve web/lanes.js
    c, n = r[1], r[5]; e = math.hypot(r[0][0], r[0][1])
    if c < 5: return (max(2.4, n * 1.55 + .5) if r[3] else max(3.5, n * 1.55 + .5)) + (1.8 if c < 2 and r[4] >= 80 else 0)
    if c == 6: return 4.4 if e < 2300 else 3.2
    return {5: 3, 7: 2.6, 8: 1.8 if r[3] else 2.2, 9: 4.4}[c]
hard = [LineString(A(r[0]).reshape(-1, 2)).buffer(half(r) + .6) for r in NET['roads'] if len(r[0]) > 3] + [Polygon(dec(p[0])).buffer(.5) for p in JN['patch'] if len(p[0]) > 7] + [LineString(dec(k[1:])).buffer(2.6 if k[0] == 1 else .6) for k in JN['kerb'] if len(k) > 4]
hard += [LineString(dec(w[2:])).buffer(w[1] / 20 + .35) for w in PA['way'] if len(w) > 5]; lots = [Polygon(dec(p[1])).buffer(0) for p in PV['lot']]; hard += [q.buffer(.3) for q in lots] + [Polygon(dec(p[1])).buffer(.3) for p in PA['area'] + PL['d'] if len(p[1]) > 7]
hard += [LineString(dec(l)).buffer(.6) for l in PV['low'] if len(l) > 3] + [Point(x / 10, y / 10).buffer(math.hypot(L, w) / 20 + 1) for x, y, a, L, w, *_ in YD['pitch']]
R = bins('roads', M['bins']['roads']); o = 0
for n in R['n']:   # cesty a koleje podle mapy, i ty mimo síť ulic
    q = R['p'][o * 2:(o + int(n)) * 2].reshape(-1, 2) / 100.; o += int(n)
    if n > 1: hard.append(LineString(q).buffer(1.6))
W = bins('water', M['bins']['water']); o = 0
for n in W['rl']:
    q = W['rp'][o * 2:(o + int(n)) * 2].reshape(-1, 2) / 100.; o += int(n)
    if n > 3: hard.append(Polygon(q).buffer(2))
for k, m in (('bins', 1.5), ('play', 3.2), ('e_play', 3.2), ('table', 1.6), ('pong', 2.6), ('art', 1.5), ('board', 1.2), ('guide', .8), ('e_frame', 2), ('e_dry', 3), ('e_can', .8), ('e_tramp', 2), ('e_glass', 2.2), ('e_pool', 2.2), ('e_wood', 1.5)): hard += [Point(q[0] / 10, q[1] / 10).buffer(m, 3) for q in YD.get(k, [])]
hard += [LineString(A(q[2]).reshape(-1, 2)).buffer(.8) for q in DT['barriers'] if len(q[2]) > 3] + [LineString(dec(q[3])).buffer(.8) for q in PL['l'] if len(q[3]) > 3] + [Point(q[0], q[1]).buffer(1.3, 3) for v in DT['furn'].values() for q in v] + [Point(q[0], q[1]).buffer(13) for q in HL['fuel']] + [Point(16, -22).buffer(75)]
for f in glob.glob(HERE + '/../web/lm/*.js') + [HERE + '/../web/landmarks.js']:   # známé domy mají jiný půdorys než mapa
    for x, y, ux, uy, u0, u1, d0, d1 in (map(float, m) for m in re.findall(r'A: \[([-\d.]+), ([-\d.]+)\], u: \[([-\d.]+), ([-\d.]+)\].{0,30}?box: \[([-\d.]+), ([-\d.]+), ([-\d.]+), ([-\d.]+)\]', open(f).read())):
        q = [(x + ux * u - v * uy * s, y + uy * u + v * ux * s) for s in (1, -1) for u, v in ((u0 - 4, d0 - 4), (u1 + 4, d0 - 4), (u1 + 4, d1 + 5), (u0 - 4, d1 + 5))]; hard += [Polygon(q[:4]).buffer(0), Polygon(q[4:]).buffer(0)]
hard = A([q for q in hard if not q.is_empty], object); HD = S.STRtree(hard)
t2 = bins('trees', M['bins']['trees'])['p'].reshape(-1, 2) / 10.; TT = S.STRtree(S.points(t2)); mask = np.asarray(Image.open(DATA + '/water.png').convert('RGB'))
def green(p): i = ((Y1 - p[:, 1]) / (Y1 - Y0) * mask.shape[0]).astype(int).clip(0, mask.shape[0] - 1); j = ((p[:, 0] - X0) / (X1 - X0) * mask.shape[1]).astype(int).clip(0, mask.shape[1] - 1); return (mask[i, j, 1] < 100).mean() > .8 and (mask[i, j, 0] < 60).all()
out, seen, cell = [], [], {}
def bed(k, x, y, a, L, w, wall=.35):
    """záhon, když se na místo vejde; jinak zkusí kratší"""
    for f in (1, .7, .45):
        l = L * f
        if l < 2: return False
        c, s = math.cos(a), math.sin(a); q = A([[x + c * u - s * v, y + s * u + c * v] for u, v in ((-l / 2, -w / 2), (l / 2, -w / 2), (l / 2, w / 2), (-l / 2, w / 2), (0, 0), (-l / 4, 0), (l / 4, 0))]); g = Polygon(q[:4])
        if not (X0 + 40 < x < X1 - 40 and Y0 + 40 < y < Y1 - 40) or not green(q) or len(HD.query(g, predicate='intersects')) or len(BT.query(g, predicate='dwithin', distance=wall)) or len(TT.query(g, predicate='dwithin', distance=.5)): continue
        near = [z for i in (-1, 0, 1) for j in (-1, 0, 1) for z in cell.get((int(x // 20) + i, int(y // 20) + j), [])]
        if any(z.distance(g) < .6 for z in near): continue
        cell.setdefault((int(x // 20), int(y // 20)), []).append(g); out.append([k, x, y, a, l, w]); return True
    return False
# druhy: 0 bobkovišeň, 1 jalovec, 2 skalník, 3 zlatice, 4 tavolník, 5 dřišťál, 6 svída, 7 trvalky a růže
way = [LineString(dec(w[2:])) for w in PA['way'] if len(w) > 5]; WT = S.STRtree(way); FL = S.STRtree(P[flats]); n = [0]
for l, w in zip(way, PA['way']):   # vchod: chodník končí u bytového domu
    for e, z in ((0, 3), (-1, -4)):
        p = A(l.coords[e]); q = A(l.interpolate(3 if e == 0 else l.length - 3).coords[0]); v = q - p; L = np.hypot(*v); i = FL.query_nearest(Point(p), max_distance=3.5)
        if L < 1.5 or not len(i): continue
        v /= L; m = A([-v[1], v[0]]); k = rng.choice([7, 2, 1, 5, 0], p=[.45, .2, .1, .1, .15]); D = rng.uniform(1.1, 1.5)
        for s in (1, -1):
            if rng.random() < .8: c = p + v * 2.6 + m * s * (w[1] / 20 + .45 + D / 2); bed(k, *c, math.atan2(v[1], v[0]), 3.4, D)
n.append(len(out))
for i in flats:   # pás u stěny; celý dům má podobné druhy
    q = ring[i]; e = np.roll(q, -1, 0) - q; L = np.hypot(*e.T); mix = rng.choice([0, 1, 2, 3, 4, 5, 6], 3, replace=False); cut = rng.random()
    for j in np.nonzero(L > 6)[0]:
        if we[first[i] + j] & 1: continue
        T = e[j] / L[j]; N = A([T[1], -T[0]]); u = rng.uniform(.8, 4)
        while u < L[j] - 2.5:
            l = min(rng.uniform(4, 11), L[j] - u - .6); D = rng.uniform(1.3, 2.1)
            if rng.random() > .25 + .45 * cut: bed(7 if rng.random() < .12 else rng.choice(mix), *(q[j] + T * (u + l / 2) + N * (D / 2 + .55)), math.atan2(T[1], T[0]), l, D)
            u += l + rng.uniform(1.5, 7)
n.append(len(out))
for q in lots:   # pás na okraji parkoviště
    if q.is_empty or q.area < 150: continue
    k = rng.choice([1, 2, 4, 5, 0], p=[.25, .3, .2, .15, .1]); c = A(q.simplify(.4).exterior.coords)
    for a, z in zip(c, c[1:]):
        e = z - a; L = np.hypot(*e)
        if L < 6: continue
        T = e / L; N = A([T[1], -T[0]]); N = -N if q.contains(Point(*((a + z) / 2 + N * .3))) else N; u = 1
        while u < L - 4:
            l = min(rng.uniform(5, 12), L - u - .8)
            if rng.random() < .55: bed(k, *(a + T * (u + l / 2) + N * 1.5), math.atan2(T[1], T[0]), l, 1.4)
            u += l + rng.uniform(1, 6)
n.append(len(out))
for l, w in zip(way, PA['way']):   # u cest v parku: aspoň deset stromů do 35 m
    if l.length < 14: continue
    u = rng.uniform(4, 22)
    while u < l.length - 3:
        p = A(l.interpolate(u).coords[0]); v = A(l.interpolate(u + 1).coords[0]) - A(l.interpolate(u - 1).coords[0]); L = np.hypot(*v)
        if L > .5 and len(TT.query(Point(p), predicate='dwithin', distance=35)) >= 10:
            v /= L; m = A([-v[1], v[0]]) * rng.choice([-1, 1]); D = rng.uniform(1.8, 3.4); k = rng.choice([0, 1, 2, 3, 4, 5, 6, 7], p=[.1, .08, .12, .18, .2, .07, .19, .06])
            for s in (1, -1):
                if bed(k, *(p + s * m * (w[1] / 20 + .9 + D / 2)), math.atan2(v[1], v[0]) + rng.uniform(-.12, .12), rng.uniform(3.5, 8), D, 1.2): break
        u += rng.uniform(18, 48)
n.append(len(out)); print('u vchodů, u stěn, u parkovišť, v parcích:', np.diff(n).tolist(), 'plocha m2', round(sum(q[4] * q[5] for q in out)))
o = A([[q[0], round(q[1] * 10), round(q[2] * 10), round(((q[3] + math.pi) % (2 * math.pi) - math.pi) * 100), round(q[4] * 10), round(q[5] * 10)] for q in out], int); o = o[np.lexsort((o[:, 2], o[:, 1] // 600))]; o[:, 1:3] = np.diff(o[:, 1:3], axis=0, prepend=0)
json.dump({'b': o.ravel().tolist()}, open(OUT, 'w'), separators=(',', ':')); print(os.path.getsize(OUT) // 1000, 'kB')
