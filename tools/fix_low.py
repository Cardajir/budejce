"""Odstraní odhadnuté obrubníky (low v paving.json), které vznikly ve spárách mezi úseky ulic a ležely napříč vozovkou.
Spouštět po build_paving.py, opakované spuštění nic nezmění. Argumenty: vstup [výstup]."""
import collections, json, math, os, sys
import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import substring, unary_union
from shapely.strtree import STRtree
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/data/'); src = sys.argv[1] if len(sys.argv) > 1 else D + 'paving.json'; dst = sys.argv[2] if len(sys.argv) > 2 else src
R = json.load(open(D + 'net.json'))['roads']; P = json.load(open(src))
def half(r):   # stejné jako streetHalf ve web/lanes.js
    c, n = r[1], r[5]; d = math.hypot(r[0][0], r[0][1])
    if c < 5: return max(2.4 if r[3] else 3.5, n * 1.55 + .5) + (1.8 if c < 2 and r[4] >= 80 else 0)
    return 4.4 if c == 6 and d < 2300 else {5: 3, 6: 3.2, 7: 2.6}[c]
G, use = [], collections.defaultdict(list); key = lambda p: (round(p[0] * 5), round(p[1] * 5))
for r in R:
    if r[1] > 7 or r[9]: continue
    p = [tuple(r[0][i:i + 2]) for i in range(0, len(r[0]), 2)]; l = LineString(p); h = half(r) - .5
    if l.length > 1: G.append(substring(l, .3, l.length - .3).buffer(h, cap_style='flat'))
    for i, q in enumerate(p): use[key(q)] += [(q, h)] * (1 if i in (0, len(p) - 1) else 2)
G += [Point(u[0][0]).buffer(min(h for _, h in u)) for u in use.values() if len(u) > 1]; T = STRtree(G); out = []; n = m = 0.
for a in P['low']:
    c = np.cumsum(np.array(a).reshape(-1, 2), axis=0) / 10; l = LineString(c); shut = math.dist(c[0], c[-1]) < .3 and len(c) > 2
    k = [G[i] for i in T.query(l, predicate='intersects')] if not shut or len(c) < 4 or Polygon(c).buffer(0).area < 3 else []   # úzký klín ve spáře ano, skutečně velký ostrůvek ne
    if not k: out.append(a); continue
    g = l.difference(unary_union(k)); n += 1; m += l.length - g.length
    for q in getattr(g, 'geoms', [g]):
        if q.length > 1.5: z = np.round(np.asarray(q.coords) * 10).astype(int); out.append(np.vstack([z[:1], np.diff(z, axis=0)]).ravel().tolist())
print('obrubníků', len(P['low']), '->', len(out), 'zkráceno', int(n), 'odstraněno m', round(m)); P['low'] = out; json.dump(P, open(dst, 'w'), separators=(',', ':'))
