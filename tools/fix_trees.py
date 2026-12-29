#!/usr/bin/env python3
"""Stromy, které z výškopisu vyšly do vozovky nebo se větvemi opírají o chodník, posune od ulice; co se nevejde, zúží nebo vynechá.
Přepíše polohy v trees.bin a trees2.bin. Pouštět po build_trees.py, opakování už nic nezmění. Argumenty: složka dat, výstupní složka."""
import json, math, os, sys
import numpy as np, shapely as S
from shapely.geometry import LineString
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/data/'); O = sys.argv[2] if len(sys.argv) > 2 else D
M = json.load(open(D + '/city.json'))['bins']; raw = bytearray(open(D + '/trees.bin', 'rb').read()); r2 = bytearray(open(D + '/trees2.bin', 'rb').read())
o, t, c = M['trees']['p']; p1 = np.frombuffer(raw, '<' + t, c, o).reshape(-1, 2); n, k = np.frombuffer(r2, '<u4', 2); p2 = np.frombuffer(r2, '<i4', k * 2, 8).reshape(-1, 2); at = 8 + k * 8
sp = np.frombuffer(r2, 'u1', n, at); rd = np.frombuffer(r2, 'u1', n, at + n); se = np.frombuffer(r2, 'u1', k, at + 2 * n + k); re = np.frombuffer(r2, 'u1', k, at + 2 * n + 2 * k)
P = np.r_[p1, p2] / 10.; K = np.r_[sp, se]; W = np.r_[rd, re] / 10.
def half(r):   # stejné jako streetHalf ve web/lanes.js
    c, n = r[1], r[5]
    if c < 5: return (max(2.4, n * 1.55 + .5) if r[3] else max(3.5, n * 1.55 + .5)) + (1.8 if c < 2 and r[4] >= 80 else 0)
    return {5: 3, 6: 4.4 if math.hypot(*r[0][:2]) < 2300 else 3.2, 7: 2.6}[c]
R = [r for r in json.load(open(D + '/net.json'))['roads'] if r[1] < 8 and len(r[0]) > 3 and not r[9]]; L = np.array([LineString(np.array(r[0]).reshape(-1, 2)) for r in R], object); H = np.array([half(r) for r in R]); T = S.STRtree(S.buffer(L, H))
B = M['buildings']; b = open(D + '/buildings.bin', 'rb').read(); g = lambda q: np.frombuffer(b, '<' + B[q][1], B[q][2], B[q][0]).astype(int); C, RP, RL, NR = g('c').reshape(-1, 2), g('rp').reshape(-1, 2), g('rl'), g('nr'); at0 = np.r_[0, np.cumsum(RL)]; fr = np.r_[0, np.cumsum(NR)]
HT = S.STRtree([S.Polygon((RP[at0[fr[i]]:at0[fr[i] + 1]] + C[i]) / 100.) for i in range(len(NR))])
def edge(p):
    """vzdálenost od kraje nejbližší vozovky a směr od ní"""
    q = S.Point(p); j = T.query(q, predicate='dwithin', distance=7)
    if not len(j): return 99, None
    d = S.distance(L[j], q) - H[j]; i = j[d.argmin()]; f = L[i].interpolate(L[i].project(q)); v = p - np.array([f.x, f.y]); return d.min(), v / max(np.hypot(*v), .01)
wall = lambda p: HT.query_nearest(S.Point(p), return_distance=True)[1][0]
con = (K == 6) | (K == 7); a, _ = T.query(S.points(P), predicate='dwithin', distance=4.6); num = dict(posun=0, pryc=0, uzsi=0)
for i in np.unique(a):
    if K[i] > 7: continue
    p = P[i]; d, v = edge(p); need = 2.3 + min(W[i], 2.5) if con[i] else .6
    if v is None or d >= need - .05: continue
    w0 = wall(p); ok = None
    for s in np.arange(min(need - d + (.2 if not con[i] else 0), 6 if d < .6 else 3.4), 0, -.3):
        z = p + v * s; dz, _ = edge(z); wz = wall(z)
        if (wz > (1.6 if con[i] else 1.2) or wz >= w0) and wz > .4 and dz > max(d + .1, .55): ok = z, dz; break
    if ok is not None:
        q = np.round(ok[0] * 10); d = ok[1]; num['posun'] += 1
        if i < n: p1[i] = q
        else: p2[i - n] = q
    elif d < .4:
        num['pryc'] += 1
        if i < n: sp[i] = 255
        else: se[i - n] = 255
        continue
    if con[i] and W[i] > d - 1.1:   # větve nesmějí přes celý chodník
        num['uzsi'] += 1; q = int(np.clip(d - 1.1, .9, W[i]) * 10)
        if i < n: rd[i] = q
        else: re[i - n] = q
print(num); open(O + '/trees.bin', 'wb').write(raw); open(O + '/trees2.bin', 'wb').write(r2)
