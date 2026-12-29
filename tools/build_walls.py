"""Chodník od obrubníku až ke zdi domu a snížené obrubníky u vjezdů -> web/data/walls.json. Pouštět po build_plots.py.

Vstup: junctions.json (obrubníky), buildings.bin, detail.json a plots.json (ploty, vjezdy), net.json, letecký snímek ve web/orto.
Výstup v decimetrech: w {číslo obrubníku: [dráha, šířka, dráha, šířka, …]} lomená čára šířky, dvě hodnoty na stejné dráze jsou skok; d [x, y, půl šířky] vjezdy; m {číslo obrubníku: povrch 1 dlažba, 2 kostky, 3 desky} podle OSM.
Vzdálenost ke zdi je z mapy. Odhad: že je místo mezi chodníkem a zdí zpevněné (podle barvy snímku), a vjezdy (jsou odhadem už v plots.json)."""
import json, math, os, sys
import numpy as np, shapely as S
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); WEB = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../web'); DATA = WEB + '/data'; OUT = sys.argv[2] if len(sys.argv) > 2 else DATA
ld = lambda n: json.load(open(f'{DATA}/{n}.json')); J = ld('junctions'); M = ld('city'); P = ld('plots'); X0, X1, Y0, Y1 = M['bounds']; dec = lambda a: np.cumsum(np.array(a).reshape(-1, 2), axis=0) / 10
def bins(n):
    raw = open(f'{DATA}/{n}.bin', 'rb').read(); return {k: np.frombuffer(raw, dict(i4='<i4', i2='<i2', u2='<u2', u1='u1')[t], c, o) for k, (o, t, c) in M['bins'][n].items() if t in ('i4', 'i2', 'u2', 'u1')}
b = bins('buildings'); ring = pt = 0; H = []
for i in range(len(b['nr'])):
    n = int(b['rl'][ring]); H.append(S.Polygon((b['rp'][pt * 2:(pt + n) * 2].reshape(-1, 2).astype(float) + b['c'][i * 2:i * 2 + 2]) / 100).buffer(0))
    for k in range(b['nr'][i]): pt += int(b['rl'][ring]); ring += 1
F = [S.LineString(np.array(q[2]).reshape(-1, 2)) for q in ld('detail')['barriers'] if len(q[2]) > 3] + [S.LineString(dec(q[3])) for q in P['l'] if len(q[3]) > 3]
kerb = [S.LineString(dec(l[1:])) for l in J['kerb']]; axis = [S.LineString(np.array(r[0]).reshape(-1, 2)) for r in ld('net')['roads'] if not r[9] and r[1] < 9]
TH, TF, TK = S.STRtree(H), S.STRtree(F), S.STRtree(kerb + axis)

DX, DY = (X1 - X0) / 8, (Y1 - Y0) / 8; IM = {}
def green(x, y):   # podíl zeleně na snímku v bodech
    o = np.ones(len(x)); I = ((x - X0) // DX).astype(int); K = ((y - Y0) // DY).astype(int)
    for i, j in set(zip(I.tolist(), K.tolist())):
        if not (0 <= i < 8 and 0 <= j < 8): continue
        if (i, j) not in IM: IM[i, j] = np.asarray(Image.open(f'{WEB}/orto/c_{i}_{j}.webp').convert('RGB'))
        a = IM[i, j]; h, w = a.shape[:2]; m = (I == i) & (K == j)
        c = (a[np.clip((Y0 + (j + 1) * DY - y[m]) / DY * h, 0, h - 1).astype(int), np.clip((x[m] - X0 - i * DX) / DX * w, 0, w - 1).astype(int)] / 255.) ** 2.2
        o[m] = (c[:, 1] - np.maximum(c[:, 2], c[:, 0] * .94)) / (c @ [.3, .55, .15] + .004) > .045
    return o

# paprsky od obrubníku ke zdi; směr musí být stejný jako posun v Streets.kerb (web/ground.js)
STEP, FAR = .5, 7; O, V, KID, SS = [], [], [], []
for k, l in enumerate(J['kerb']):
    if l[0] != 1: continue
    p = dec(l[1:]); d = np.diff(p, axis=0); L = np.hypot(*d.T); d = d / np.maximum(L, 1e-6)[:, None]; n = len(p); shut = np.hypot(*(p[0] - p[-1])) < .15; N = []
    for i in range(n):
        a = d[i - 1 if i else (n - 2 if shut else 0)]; c = d[i if i < n - 1 else (0 if shut else n - 2)]; x, y = a[1] + c[1], -a[0] - c[0]; q = math.hypot(x, y) or 1; x /= q; y /= q; f = 1 / max(.6, x * a[1] - y * a[0]); N.append((x * f, y * f))
    N = np.array(N); acc = np.concatenate([[0], np.cumsum(L)]); s = np.append(np.arange(0, acc[-1], STEP), acc[-1]); i = np.clip(np.searchsorted(acc, s, 'right') - 1, 0, n - 2); t = ((s - acc[i]) / np.maximum(L[i], 1e-6))[:, None]
    O.append(p[i] * (1 - t) + p[i + 1] * t); V.append(N[i] * (1 - t) + N[i + 1] * t); KID.append(np.full(len(s), k)); SS.append(s)
O, V, KID, SS = map(np.concatenate, (O, V, KID, SS)); print('paprsků', len(O))
ray = lambda a, c, m=slice(None): S.linestrings(np.stack([O[m] + V[m] * np.reshape(a, (-1, 1)), O[m] + V[m] * np.reshape(c, (-1, 1))], 1))
R = ray(.3, FAR); D = np.full(len(O), 99.); q, h = TH.query(R, 'intersects'); np.minimum.at(D, q, S.distance(S.intersection(R[q], np.array(H, object)[h]), S.points(O[q])) / np.hypot(*V[q].T))
ok = (D > 2.1) & (D < FAR); I = np.flatnonzero(ok)
ok[I[np.unique(TF.query(ray(np.full(len(I), 1.2), np.maximum(1.3, D[I] - .5), I), 'intersects')[0])]] = 0; I = np.flatnonzero(ok)
ok[I[np.unique(TK.query(ray(np.full(len(I), .4), D[I], I), 'intersects')[0])]] = 0; I = np.flatnonzero(ok)
g = np.mean([green(*(O[I] + V[I] * (1.9 + (D[I, None] - 2.1) * f)).T) for f in (0, .2, .4, .6, .8, 1)], 0); ok[I[(D[I] > 2.7) & (g > .34)]] = 0
D = np.where(ok, D + .06, 0); W = {}; km = nb = 0
for k in np.unique(KID):
    m = KID == k; s, w = SS[m], D[m]; n = len(w)
    e = np.flatnonzero(np.diff(np.concatenate([[0], w > 0, [0]]))); runs = e.reshape(-1, 2).tolist(); c = []
    for a, z in runs:   # krátká mezera mezi domy ve stejné čáře se vydláždí také
        if c and s[a] - s[c[-1][1] - 1] < 4 and abs(w[a] - w[c[-1][1] - 1]) < .8: w[c[-1][1]:a] = np.interp(s[c[-1][1]:a], [s[c[-1][1] - 1], s[a]], [w[c[-1][1] - 1], w[a]]); c[-1][1] = z
        else: c.append([a, z])
    o = []
    for a, z in c:
        if s[z - 1] - s[a] < 1.5: continue
        pts = [a]
        def rdp(i, j):
            if j - i < 2: return
            r = np.abs(w[i:j + 1] - np.interp(s[i:j + 1], [s[i], s[j]], [w[i], w[j]])); x = int(r.argmax())
            if r[x] > .07: rdp(i, i + x); pts.append(i + x); rdp(i + x, j)
        rdp(a, z - 1); pts.append(z - 1); km += s[z - 1] - s[a]; nb += len(pts)
        o += [round(s[a] * 10), 21] + [round(float(v) * 10) for i in pts for v in (s[i], w[i])] + [round(s[z - 1] * 10), 21]
    if o: W[int(k)] = o

# povrch podle OSM: chodník v mapě zvlášť, který vede tímto pásem (1 dlažba, 2 kostky, 3 desky; asfalt je v paths.json i tam, kde ho mapa neuvádí)
way = ld('paths')['way']; WL = [S.LineString(dec(l[2:])) for l in way]; mat = {}; q, h = TK.query(np.array(WL, object), 'dwithin', distance=5)
for i, k in zip(q, h):
    if k >= len(J['kerb']) or J['kerb'][k][0] != 1 or way[i][0] not in (1, 2, 3): continue
    z = S.intersection(WL[i], S.buffer(kerb[k], -5, cap_style='flat', single_sided=True)).length
    if z > 8: mat.setdefault(int(k), [0, 0, 0, 0])[way[i][0]] += z
mat = {k: int(np.argmax(v)) for k, v in mat.items() if max(v) > min(60, .15 * kerb[k].length)}

# vjezdy k domům: kde se zpevněná plocha zahrady blíží k chodníku
TD = S.STRtree(np.array(kerb, object)); d = []
for l in P['d']:
    p = S.Polygon(dec(l[1:])).buffer(0)
    if p.area < 9: continue
    r = p.minimum_rotated_rectangle.exterior.coords; e = [math.dist(r[i], r[i + 1]) for i in (0, 1)]
    if min(e) < 2.2: continue
    j = TD.query_nearest(p, max_distance=3.2)
    if not len(j) or J['kerb'][j[0]][0] != 1: continue

    near = S.intersection(p, kerb[j[0]].buffer(p.distance(kerb[j[0]]) + 1)).centroid; c = S.get_point(S.shortest_line(kerb[j[0]], near), 0); d.append([round(c.x * 10), round(c.y * 10), round(min(min(e), 5) * 5)])
json.dump({'w': W, 'd': d, 'm': mat}, open(OUT + '/walls.json', 'w'), separators=(',', ':'))
print('obrubníků', len(W), 'ke zdi km', km / 1000, 'bodů', nb, 'vjezdů', len(d), 'povrchů', np.bincount(list(mat.values())), 'B', os.path.getsize(OUT + '/walls.json'))
