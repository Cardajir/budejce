"""Lampy i s druhem světla -> web/data/lampy.bin (int32: x, y v decimetrech, podíl LED 0 až 255). Pouštět po build_data.py a build_street.py.

Vstup: lamps.bin, street.json (zmapované lampy, zůstávají všechny) a /tmp/osm/road.json, /tmp/osm/bld.json (fetch_osm.sh).
Skutečné: místa zmapovaných lamp a to, které cesty jsou v mapě osvětlené (lit) a které ne. Odhad: rozestupy lamp a barva světla."""
import json, math, os, sys, zlib
import numpy as np
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/data/')
O = sys.argv[2] if len(sys.argv) > 2 else D
KX, KY = 111320 * math.cos(math.radians(48.97475)), 111200.
geo = lambda e: np.array([((q['lon'] - 14.4741) * KX, (q['lat'] - 48.97475) * KY) for q in e['geometry']])
h = lambda s: zlib.crc32(str(s).encode()) % 1000 / 1000
X0, X1, Y0, Y1 = json.load(open(D + '/city.json'))['bounds']


class Grid:   # body v síti po 25 m, nejbližší do vzdálenosti r
    def __init__(s): s.g = {}
    def add(s, x, y, v=None): s.g.setdefault((int(x // 25), int(y // 25)), []).append((x, y, v))
    def near(s, x, y, r):
        k = int(r // 25) + 1; i, j = int(x // 25), int(y // 25); b = (r, None)
        for a in range(i - k, i + k + 1):
            for c in range(j - k, j + k + 1):
                for q in s.g.get((a, c), ()):
                    d = math.hypot(q[0] - x, q[1] - y)
                    if d < b[0]: b = (d, q[2])
        return b


def walk(P, t0, st):   # body po st metrech: x, y, směr
    d = np.hypot(*np.diff(P, axis=0).T); s = np.r_[0, np.cumsum(d)]; t = t0
    while t < s[-1]:
        i = min(int(np.searchsorted(s, t, 'right')) - 1, len(d) - 1); u = (P[i + 1] - P[i]) / max(d[i], 1e-6); yield *(P[i] + u * (t - s[i])), u; t += st


W = [e for e in json.load(open('/tmp/osm/road.json'))['elements'] if e['type'] == 'way' and 'highway' in e['tags'] and len(e.get('geometry', [])) > 1]
CAR = {'primary', 'secondary', 'tertiary', 'trunk', 'residential', 'living_street', 'unclassified', 'pedestrian', 'primary_link', 'secondary_link', 'tertiary_link', 'trunk_link'}
house = Grid()
for e in json.load(open('/tmp/osm/bld.json'))['elements']:
    if e.get('geometry'):
        for x, y in geo(e)[::2]: house.add(x, y)
road, dark, lit = Grid(), Grid(), Grid()
for e in W:
    t = e['tags']; c = t['highway']; P = geo(e)
    for x, y, u in walk(P, 0, 8):
        if c in CAR: road.add(x, y, (t.get('name') or f'{x // 400},{y // 400}', c))
        (lit if t.get('lit') in ('yes', 'automatic') else dark if t.get('lit') == 'no' or c in ('motorway', 'motorway_link') else Grid()).add(x, y)
old = np.fromfile(D + '/lamps.bin', 'i4').reshape(-1, 2) / 10; known = {tuple(q[:2]) for q in json.load(open(D + '/street.json'))['lamp']}
have, out, free = Grid(), [], []   # free: místa po vynechaných lampách, pořadí ostatních se nemění (řídí se jím výzdoba)


def put(x, y):
    have.add(x, y)
    if free: out[free.pop()] = (x, y)
    else: out.append((x, y))


drop, foots, gone = 0, Grid(), []
for x, y in old:
    if (round(x * 10), round(y * 10)) not in known and dark.near(x, y, 12)[0] < 12 and lit.near(x, y, 24)[0] >= 24: drop += 1; gone.append(len(out)); out.append((9e4, 9e4)); continue   # cesta je v mapě neosvětlená
    put(x, y)
free = gone; n0 = len(out); cnt = {}
for e in W:
    if e['tags']['highway'] in ('footway', 'path', 'cycleway', 'pedestrian'):
        for x, y, u in walk(geo(e), 0, 2): foots.add(x, y, e['id'])
for r in (0, 1):   # nejdřív cesty, které mapa uvádí jako osvětlené, pak pěšiny u domů
    for e in W:
        t = e['tags']; c = t['highway']; l = t.get('lit')
        if c in ('proposed', 'construction', 'corridor', 'motorway', 'motorway_link', 'track') or l == 'no' or t.get('footway') in ('crossing', 'sidewalk') or t.get('indoor') or t.get('tunnel'): continue
        if (l in ('yes', 'automatic')) != (r == 0): continue
        if r and c not in ('footway', 'path', 'residential', 'living_street', 'pedestrian'): continue
        P = geo(e); L = np.hypot(*np.diff(P, axis=0).T).sum(); foot = c in ('footway', 'path', 'cycleway', 'steps', 'pedestrian')
        if L < 12: continue
        for i, (x, y, u) in enumerate(walk(P, min(12, L / 2), 5)):
            o = (1.5 if t.get('bridge') else 1.7) if foot else 4.2; ok = False
            for s in (1, -1) if zlib.crc32(str(e['id']).encode()) & 1 else (-1, 1):   # ne doprostřed souběžné stezky
                X, Y = x - u[1] * s * o, y + u[0] * s * o
                if foots.near(X, Y, 1.4)[0] >= 1.4: ok = True; break
            if not ok: continue
            if not (X0 < X < X1 and Y0 < Y < Y1) or math.hypot(X - 16, Y + 22) < 95 or 330 < X < 930 and abs(Y) < 60: continue   # náměstí a Lannova mají svoje lampy s výzdobou
            if have.near(X, Y, 30)[0] < (27 if r == 0 else 30): continue
            if r and house.near(X, Y, 25)[0] >= 25: continue
            if foot and house.near(X, Y, 3)[0] < 3: continue
            put(X, Y); cnt[c] = cnt.get(c, 0) + 1


def kind(x, y):   # celá ulice svítí stejně, u pěšin rozhoduje okrsek; v historickém jádru jsou teplé lucerny
    if math.hypot(x - 16, y + 22) < 300: return 0
    n, c = road.near(x, y, 16)[1] or (f'{x // 260},{y // 260}', 'path')
    if c == 'pedestrian': return 110
    a = h(n); big = c.split('_')[0] in ('primary', 'secondary', 'trunk')
    return 255 if a < (.5 if big else .28) else 120 if a < (.62 if big else .5) else 0


out = [q for q in out if q[0] < 9e4]
K = [kind(x, y) for x, y in out]
np.array([(round(x * 10), round(y * 10), k) for (x, y), k in zip(out, K)], 'i4').tofile(O + '/lampy.bin')
print('lamp', len(old), 'vynecháno', drop, 'přidáno', sum(cnt.values()), cnt, 'LED', sum(k == 255 for k in K), 'teplé', sum(k in (110, 120) for k in K))
