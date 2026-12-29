"""Stromy: z leteckého snímku, výškopisu ČÚZK a OSM určí druh (z větší části odhad), šířku koruny a které stromy na snímku nejsou.
Vstup trees.bin a buildings.bin z build_data.py, výstup trees2.bin: počet stromů n, počet přidaných m, druh (n), poloměr koruny v 0,1 m (n),
přidané mladé stromy z mapy: poloha v dm (2 m), výška * 6 (m), druh (m), poloměr (m). Pořadí v souboru: poloha, druh, poloměr, výška, druh, poloměr. Druh 255 = nekreslit."""
import json, math, os, sys
import numpy as np, shapely as S, pyarrow.parquet as pq
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, maximum_filter, distance_transform_edt
from scipy.spatial import cKDTree
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/') if len(sys.argv) < 2 else sys.argv[1]
OUT = W + 'data/trees2.bin' if len(sys.argv) < 3 else sys.argv[2]
LON0, LAT0 = 14.4741, 48.97475; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111200.
X0, X1, Y0, Y1 = -5000., 4600., -4400., 4400.; GX, GY = int(X1 - X0), int(Y1 - Y0); rng = np.random.default_rng(11)
OAK, LINDEN, CHEST, BIRCH, POPLAR, WILLOW, SPRUCE, PINE = range(8)
C = json.load(open(W + 'data/city.json'))['bins']
def read(n):
    r = open(W + f'data/{n}.bin', 'rb').read(); return {k: np.frombuffer(r, '<' + t, c, o) for k, (o, t, c) in C[n].items()}
T = read('trees'); P = T['p'].reshape(-1, 2) / 10.; h = T['h'] / 6.; n = len(P)
# domy a voda do rastru po metru
def mask(polys):
    m = Image.new('1', (GX, GY)); d = ImageDraw.Draw(m)
    for q in polys: d.polygon([(float(x) - X0, float(y) - Y0) for x, y in q], fill=1)
    return np.asarray(m)
B = read('buildings'); st = np.r_[0, np.cumsum(B['rl'].astype(int))]; first = np.r_[0, np.cumsum(B['nr'].astype(int))]; R = B['rp'].reshape(-1, 2) / 100.; O = B['c'].reshape(-1, 2) / 100.
house = mask([R[st[first[i]]:st[first[i] + 1]] + O[i] for i in range(len(O))])
A = read('water'); wr = np.r_[0, np.cumsum(A['rl'].astype(int))]; river = distance_transform_edt(~mask([A['rp'].reshape(-1, 2)[wr[i]:wr[i + 1]] / 100. for i in range(len(wr) - 1)]))
walld = distance_transform_edt(~house)
Z = np.clip(np.load('/tmp/cuzk/dmp.npy') - np.load('/tmp/cuzk/dmr5g.npy'), 0, 60).astype(np.float32); Z[house] = 0
at = lambda a, x, y: a[np.clip((y - Y0).astype(int), 0, GY - 1), np.clip((x - X0).astype(int), 0, GX - 1)]
# stromy, které výběr z výškopisu vynechal (pěší ulice, parky, nábřeží): do 3 km od náměstí všechny, mimo vozovky a koleje
sm = gaussian_filter(Z, .8); J, I = np.nonzero((maximum_filter(sm, size=5) == sm) & (Z > 3.2) & (Z < 38)); Q = np.c_[X0 + I + .5, Y0 + J + .5]; hq = Z[J, I]
A = read('roads'); wr = np.r_[0, np.cumsum(A['n'].astype(int))]; m = Image.new('1', (GX, GY)); d = ImageDraw.Draw(m); WR = [10, 9, 9, 8, 8, 6, 6, 4, 4, 0, 0, 0, 0, 0, 0, 0, 7, 5]
for i, c in enumerate(A['c']):
    if WR[c]: d.line([(x - X0, y - Y0) for x, y in A['p'].reshape(-1, 2)[wr[i]:wr[i + 1]] / 100.], fill=1, width=WR[c])
ok = (np.hypot(*Q.T) < 3000) & ~at(np.asarray(m), *Q.T) & (at(walld, *Q.T) > 1.8) & (at(river, *Q.T) > .5) & (cKDTree(P).query(Q)[0] > 2.6) & ((np.hypot(Q[:, 0] - 16, Q[:, 1] + 22) > 66) | (hq > 5))
n0 = n; P = np.r_[P, Q[ok]]; h = np.r_[h, hq[ok]]; fresh = np.r_[np.zeros(n0, bool), np.ones(ok.sum(), bool)]; n = len(P); T['k'] = np.r_[T['k'], np.zeros(ok.sum(), np.uint8)]; print('dalších kandidátů', ok.sum())
# poloměr koruny: v šestnácti směrech ke stěně, k zemi nebo k sedlu mezi stromy
zs = gaussian_filter(Z, .6); rad = np.zeros((16, n))
for k in range(16):
    a = k * math.pi / 8; low = h.copy(); live = np.ones(n, bool)
    for d in np.arange(1, 11, .5):
        z = at(zs, P[:, 0] + math.cos(a) * d, P[:, 1] + math.sin(a) * d); live &= (z > .4 * h) & (z < low + .8); low = np.minimum(low, z); rad[k][live] = d
r = np.sort(rad, 0)[5:12].mean(0) + .5
drop2 = np.mean([at(zs, P[:, 0] + math.cos(k * math.pi / 4) * 2, P[:, 1] + math.sin(k * math.pi / 4) * 2) for k in range(8)], 0) / np.maximum(at(zs, P[:, 0], P[:, 1]), 1)   # špičatost
# snímek: podíl zeleně a barva koruny
green = np.zeros(n); col = np.zeros((n, 3)); tw, th = (X1 - X0) / 16, (Y1 - Y0) / 16; I = ((P[:, 0] - X0) / tw).astype(int); J = ((P[:, 1] - Y0) / th).astype(int)
def half(i, j):
    m = Image.open(W + f'orto/c_{i // 2}_{j // 2}.webp'); a, b = m.width // 2, m.height // 2; return m.crop((i % 2 * a, (1 - j % 2) * b, i % 2 * a + a, (1 - j % 2) * b + b))
yy, xx = np.mgrid[-14:15, -14:15]; disc = np.hypot(yy, xx)
for i in range(16):
    for j in range(16):
        q = np.nonzero((I == i) & (J == j))[0]
        if not len(q): continue
        f = W + f'orto/f_{i}_{j}.webp'; big = not os.path.exists(f)   # za městem jen hrubší snímek 2 × 2 díly
        im = np.pad(np.asarray((Image.open(f) if not big else half(i, j)).convert('RGB')).astype(np.float32), ((14, 14), (14, 14), (0, 0)), 'edge'); s = (im.shape[1] - 28) / tw
        for t in q:
            u, v = int((P[t, 0] - X0 - i * tw) * s) + 14, int((Y0 + (j + 1) * th - P[t, 1]) * s) + 14
            w = im[v - 14:v + 15, u - 14:u + 15][disc < min(14, max(4, r[t] * .75 * s))]; g = (w[:, 1] > w[:, 0] * 1.0 + 1) & (w[:, 1] > w[:, 2] * 1.03); green[t] = g.mean(); col[t] = w[g].mean(0) if g.any() else w.mean(0)
# skutečné druhy z mapy
loc = lambda a: np.c_[(a[:, 0] - LON0) * KX, (a[:, 1] - LAT0) * KY]
GEN = {'tilia': LINDEN, 'aesculus': CHEST, 'betula': BIRCH, 'populus': POPLAR, 'salix': WILLOW, 'picea': SPRUCE, 'abies': SPRUCE, 'larix': SPRUCE, 'pinus': PINE, 'quercus': OAK, 'acer': OAK, 'ulmus': OAK, 'ginkgo': OAK, 'fraxinus': OAK, 'platanus': OAK}
nodes, rows, woods = [], [], []
for x in pq.read_table('/tmp/ov/land.parquet').to_pylist():
    if x['class'] not in ('tree', 'tree_row', 'wood', 'forest'): continue
    t = dict(x['source_tags'] or []); g = S.transform(S.force_2d(S.from_wkb(x['geometry'])), loc); w = (t.get('genus') or t.get('species') or t.get('name:botanical') or '').lower().split(' ')[0]
    rec = (g, GEN.get(w, -1), {'broadleaved': 0, 'needleleaved': 1}.get(t.get('leaf_type'), -1)); (nodes if x['class'] == 'tree' else rows if x['class'] == 'tree_row' else woods).append(rec)
wd, rv = at(walld, *P.T), at(river, *P.T); k = np.zeros(n, int); u = rng.random(n); forest = T['k'] == 1; pt = S.STRtree(S.points(P))
# jehličnany: z mapy, jinak odhad podle namodralé barvy, špičaté a úzké koruny
blue = (col[:, 2] / col[:, 1] - .86) / .045; score = np.where(h < 6.5, blue * 1.2 - 2, 0) + (h >= 6.5) * (col[:, 2] / col[:, 1] - .86) / .045 - (h >= 6.5) * (drop2 - .82) / .12 - (h >= 6.5) * (r / h - .42) / .15 + (u - .5) * 1.2
con = np.where(forest, score > np.quantile(score[forest], .45), score > np.quantile(score[~forest], .87)); known = np.zeros(n, bool); kind = np.full(n, -1); row = np.full(n, -1)
def tag(q, g, l):
    if g >= 0: kind[q] = g; l = int(g >= SPRUCE)
    if l >= 0: con[q] = l; known[q] = True
for g, a, l in woods:
    q = pt.query(g, predicate='contains')
    if l == 1: con[q] = u[q] < .93
    elif l == 0: con[q] = u[q] < .04
for i, (g, a, l) in enumerate(rows): q = pt.query(g, predicate='dwithin', distance=3); tag(q, a, l); row[q] = i
NP = np.array([S.get_coordinates(g)[0] for g, _, _ in nodes]); dist, near = cKDTree(P).query(NP)
for (g, a, l), d, i in zip(nodes, dist, near):
    if d < 3.5: tag(np.array([i]), a, l); known[i] = True
# druh listnáče je odhad: stromořadí a skupiny mají stejný druh, topoly jsou vysoké a štíhlé, vrby široké u vody
cell = lambda s: np.floor(P / s).astype(int) @ [7919, 104729]
hs = lambda v: np.modf(np.abs(np.sin(v * 12.9898 + 4.1) * 43758.5453))[0]
g = np.where(row >= 0, hs(row + .5), np.where(u < .6, hs(cell(55)), rng.random(n))); w = np.select([(h > 21) & (r / h < .2) | (h > 26) & (rv < 60), (rv < 14) & (r / h > .36) & (h > 6)], [POPLAR, np.where(u < .6, WILLOW, OAK)], np.where(row >= 0, np.where(g < .55, LINDEN, np.where(g < .78, OAK, CHEST)), np.where(g < .3, LINDEN, np.where(g < .72, OAK, np.where(g < .82, CHEST, BIRCH)))))
w = np.where((w == CHEST) & (h < 8) | (w == BIRCH) & ((h < 5) | (h > 22) | (r / h > .4)), OAK, w)
kind = np.where(kind >= 0, kind, np.where(con, np.where((u < .22) & (h > 7), PINE, SPRUCE), w))
# pryč: na snímku tam není zeleň, a vrcholky téže koruny vedle vyššího stromu
gone = ~known & ((green < .3) | (wd < 4) & (green < .55) | fresh & ((green < .7) | (r < 1.1)))
far = np.hypot(*P.T); r = np.clip(r, .16 * h, .62 * h + 1); r = np.clip(np.where(kind >= SPRUCE, np.minimum(r, .3 * h + .6), np.where(kind == BIRCH, np.minimum(r, .3 * h + .3), r)), .9, 9.5)
order = np.argsort(-h); kt = cKDTree(P); dup = np.zeros(n, bool)
for i in order:
    if gone[i] or dup[i] or forest[i]: continue
    for j in kt.query_ball_point(P[i], r[i] * .72):
        if j != i and h[j] <= h[i] and not gone[j] and not (known[j] and row[j] < 0) and not forest[j]:
            m = (P[i] + P[j]) / 2; saddle = at(zs, m[None, 0], m[None, 1])[0]
            if saddle > h[j] * .8: dup[j] = True; r[i] = min(9.5, max(r[i], np.hypot(*(P[j] - P[i])) * .6 + r[j] * .55))
r = np.where(wd < r * .8, np.maximum(wd / .8, 1.2), r); kind[gone | dup] = 255
# mladé stromy z mapy, které ve výškopisu ještě nejsou
free = np.ones(len(NP), bool)
for q, (x, y) in enumerate(NP): free[q] = dist[q] > 4 and X0 + 9 < x < X1 - 9 and Y0 + 9 < y < Y1 - 9 and at(walld, np.array([x]), np.array([y]))[0] > 2.5 and at(river, np.array([x]), np.array([y]))[0] > 1
E_ = NP[free]; ek = np.array([a if a >= 0 else SPRUCE if l == 1 else LINDEN if v < .5 else OAK for (g, a, l), f, v in zip(nodes, free, hs(np.arange(len(NP)))) if f], np.uint8)
eh = np.clip(np.maximum(at(zs, *E_.T) * (at(zs, *E_.T) < 9), 3.4 + 1.6 * rng.random(len(E_))), 0, 9); er = eh * .24 + .3
q = np.nonzero(fresh & (kind < 255))[0]; E_ = np.r_[E_, P[q]]; ek = np.r_[ek, kind[q].astype(np.uint8)]; eh = np.r_[eh, h[q]]; er = np.r_[er, r[q]]
with open(OUT, 'wb') as f:
    for a in (np.array([n0, len(E_)], '<u4'), np.round(E_ * 10).astype('<i4'), kind[:n0].astype(np.uint8), np.round(r[:n0] * 10).astype(np.uint8), np.round(eh * 6).astype(np.uint8), ek, np.round(er * 10).astype(np.uint8)): f.write(a.tobytes())
print('stromů', n0, 'na snímku chybí', gone[:n0].sum(), 'tatáž koruna', dup[:n0].sum(), 'přidáno', len(E_), 'z výškopisu', len(q), 'druhy', np.bincount(kind[kind < 9]))
