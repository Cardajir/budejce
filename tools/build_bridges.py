"""Mosty: obrysy a typy z OSM (/tmp/osm/bridges.json), výšky mostovek a terénu pod nimi z ČÚZK (/tmp/cuzk).

Výstup web/data/bridges.json: mostovky (osa, výšky, šířka, vozovka, pilíře), jemný terén kolem mostů a hladiny vody."""
import collections, json, math, os
import numpy as np, shapely as S
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge, substring
from scipy.ndimage import distance_transform_edt, gaussian_filter
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../web/data/')
LON0, LAT0 = 14.4741, 48.97475; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111200.
C = json.load(open(OUT + 'city.json')); X0, X1, Y0, Y1 = C['bounds']; CELL, NX, NY, BASE = C['cell'], C['nx'], C['ny'], C['baseAlt']
DMR = np.load('/tmp/cuzk/dmr5g.npy', mmap_mode='r'); DMP = np.load('/tmp/cuzk/dmp.npy', mmap_mode='r')
HT = np.fromfile(OUT + 'terrain.bin', np.int16).reshape(NY, NX) / 100.
NET = json.load(open(OUT + 'net.json')); M = 4; TOL = .5   # díly jemného terénu na jednu buňku, dovolená odchylka hrubé sítě v metrech

def raw(A, x, y):
    i = np.clip(np.asarray(x) - X0, 0, A.shape[1] - 1).astype(int); j = np.clip(np.asarray(y) - Y0, 0, A.shape[0] - 1).astype(int); return A[j, i] - BASE
def coarse(x, y):
    fx = np.clip((np.asarray(x, float) - X0) / CELL, 0, NX - 1.001); fy = np.clip((np.asarray(y, float) - Y0) / CELL, 0, NY - 1.001); i = fx.astype(int); j = fy.astype(int); u = fx - i; v = fy - j
    a, b, c, d = HT[j, i], HT[j, i + 1], HT[j + 1, i], HT[j + 1, i + 1]; return np.where(u + v <= 1, a + (b - a) * u + (c - a) * v, d + (c - d) * (1 - u) + (b - d) * (1 - v))

E = json.load(open('/tmp/osm/bridges.json'))['elements']
xy = lambda e: [((p['lon'] - LON0) * KX, (p['lat'] - LAT0) * KY) for p in e['geometry']]
RANK = ['rail', 'motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'service', 'pedestrian', 'track', 'cycleway', 'footway', 'path', 'steps']
WID = dict(rail=4.6, motorway=11, trunk=11, primary=9, secondary=8.5, tertiary=8, unclassified=6.5, residential=6.5, living_street=6, service=4.6, pedestrian=6, track=4, cycleway=3.2, footway=2.6, path=2.2, steps=2.2)
FOOT = {'pedestrian', 'track', 'cycleway', 'footway', 'path', 'steps'}
area = box(X0 + 30, Y0 + 30, X1 - 30, Y1 - 30); ways, decks = [], []
for e in E:
    t = e.get('tags', {})
    if 'geometry' not in e: continue
    if t.get('man_made') == 'bridge':
        p = Polygon(xy(e)).buffer(0)
        if not p.is_empty and p.geom_type == 'Polygon' and area.contains(p.centroid): decks.append((p, t))
        continue
    k = (t.get('highway') or t.get('railway') or '').replace('_link', '')
    if k in WID and t.get('bridge') not in ('boardwalk', 'low_water_crossing', None): ways.append((LineString(xy(e)), k, t))
tree = S.STRtree([p for p, _ in decks]); own = collections.defaultdict(list)
for w in ways:
    q = [i for i in tree.query(w[0]) if decks[i][0].buffer(1.5).intersection(w[0]).length > .55 * min(w[0].length, 400)]
    if q: own[max(q, key=lambda i: decks[i][0].buffer(1.5).intersection(w[0]).length)].append(w)
    elif area.contains(w[0]) and w[0].length > 3:   # most bez obrysu v mapě
        n = f = float(w[2].get('width', 0) or 0) if str(w[2].get('width', '')).replace('.', '').isdigit() else 0
        lanes = w[2].get('lanes'); n = n or (int(lanes) * 3.2 + 2.4 if lanes and lanes.isdigit() and w[1] not in FOOT else WID[w[1]]); decks.append((w[0].buffer(n / 2, cap_style='flat', join_style='mitre'), w[2])); own[len(decks) - 1].append(w)

near = S.STRtree([LineString(np.array(r[0]).reshape(-1, 2)) for r in NET['roads']]); cells = set(); D = []
for i, (P, t) in enumerate(decks):
    W = own.get(i, [])
    if W:
        k = min((w[1] for w in W), key=RANK.index); same = [w for w in W if w[1] == k]; l = linemerge([w[0] for w in same]) if len(same) > 1 else same[0][0]; l = max(l.geoms, key=lambda g: g.length) if l.geom_type != 'LineString' else l
        c = np.asarray(l.coords); a = c[0] + (c[0] - c[1]) / math.dist(c[0], c[1]) * 40; b = c[-1] + (c[-1] - c[-2]) / math.dist(c[-1], c[-2]) * 40; l = LineString(np.vstack([a, c, b])); q = l.intersection(P.buffer(.2)); q = max(q.geoms, key=lambda g: g.length) if hasattr(q, 'geoms') else q
        if q.length < 2: continue
        l = q
    else:
        k = 'path'; r = list(P.minimum_rotated_rectangle.exterior.coords); mid = lambda a, b: ((r[a][0] + r[b][0]) / 2, (r[a][1] + r[b][1]) / 2); l = LineString([mid(0, 3), mid(1, 2)]) if math.dist(r[0], r[1]) > math.dist(r[1], r[2]) else LineString([mid(0, 1), mid(2, 3)])
        if P.area > 900: continue
    L = l.length; n = max(2, min(60, int(L / 3) + 2)); s = np.linspace(0, L, n); pt = np.array([l.interpolate(v).coords[0] for v in s]); dr = np.gradient(pt, axis=0); dr /= np.hypot(*dr.T)[:, None]; nr = np.c_[-dr[:, 1], dr[:, 0]]
    # příčný rozsah podle obrysu
    ex = []
    for p, m in zip(pt[1:-1] if n > 2 else pt, nr[1:-1] if n > 2 else nr):
        q = LineString([p - m * 45, p + m * 45]).intersection(P)
        for g in getattr(q, 'geoms', [q]):
            if g.length > .5 and g.distance(Point(p)) < 1: c = np.asarray(g.coords); o = (c - p) @ m; ex.append((o.min(), o.max()))
    if not ex: continue
    oL, oR = np.median(ex, axis=0)
    if oR - oL < 1.2: oL, oR = -1., 1.
    # šikmé konce: kde na levém a pravém okraji most začíná a končí
    big = P.buffer(.3); nrm = lambda o, v: (pt[0] + dr[0] * v if v < 0 else pt[-1] + dr[-1] * (v - L) if v > L else np.array(l.interpolate(v).coords[0])) + (nr[0] if v < 0 else nr[-1] if v > L else nr[min(n - 1, int(v / L * (n - 1) + .5))]) * o
    ends = []
    for o in (oL + .5, oR - .5):
        v = [q for q in np.arange(-25, L + 25, .5) if big.contains(Point(nrm(o, q)))]; ends += [v[0], v[-1]] if v else [0, L]
    ends = [float(np.clip(ends[0], -20, L * .45)), float(np.clip(ends[1], L * .55, L + 20)), float(np.clip(ends[2], -20, L * .45)), float(np.clip(ends[3], L * .55, L + 20))]
    # výška mostovky: konce z terénu, mezi nimi měřený povrch bez stromů, aut a děr nad vodou
    g0 = float(np.median([raw(DMP, *(nrm(o, min(ends[0], ends[2]) - 2.5))) for o in np.linspace(oL * .5, oR * .5, 5)])); g1 = float(np.median([raw(DMP, *(nrm(o, max(ends[1], ends[3]) + 2.5))) for o in np.linspace(oL * .5, oR * .5, 5)]))
    r0 = float(np.median([raw(DMR, *(nrm(o, min(ends[0], ends[2]) - 2.5))) for o in np.linspace(oL * .5, oR * .5, 5)])); r1 = float(np.median([raw(DMR, *(nrm(o, max(ends[1], ends[3]) + 2.5))) for o in np.linspace(oL * .5, oR * .5, 5)]))
    if abs(g0 - r0) > .6: g0 = r0
    if abs(g1 - r1) > .6: g1 = r1
    of = np.linspace(oL * .6, oR * .6, 7); H = np.array([np.median([raw(DMP, *(p + m * o)) for o in of]) for p, m in zip(pt, nr)]); G = np.array([np.median([raw(DMR, *(p + m * o)) for o in of]) for p, m in zip(pt, nr)])
    X = np.r_[s, -2.5, L + 2.5]; Y = np.r_[H, g0, g1]; w = np.r_[np.ones(n), 4, 4]; lin = lambda v: g0 + (g1 - g0) * v / L
    # železnice a nadjezdy bývají výš než terén u konců: rozhodne většina měření uvnitř
    ok = np.abs(H - np.median(H)) < .8; high = np.median(H) - (g0 + g1) / 2 > 1 and ok.mean() > .55 and k not in FOOT
    if high: w[-2:] = .0
    good = np.r_[(np.abs(H - lin(s)) < 2.2) & (H - lin(s) > -.7) if not high else ok, True, True]; w = w * good
    A = lambda v: np.c_[np.ones_like(v), v / L, (v / L) * (1 - v / L) * 4]; reg = np.diag([0, 0, .6 * max(1, 6 - good.sum())])
    for _ in range(4):
        B = A(X); c = np.linalg.solve(B.T @ (B * w[:, None]) + reg + np.eye(3) * 1e-6, B.T @ (Y * w)); e_ = np.abs(B @ c - Y); w = w * np.where(e_ > .7, .15, 1)
    if good.sum() < 5 and k in FOOT: c[2] = max(c[2], L * .008)
    c[2] = np.clip(c[2], -.3, L * .03 + .1); h = A(s) @ c; clear = float(np.max(h - G))
    # vozovka na mostě
    cw = []
    if k not in FOOT:
        for g, kk, tt in W:
            if kk in FOOT: continue
            m = g.interpolate(.5, normalized=True); v = l.project(m); q = np.array(l.interpolate(v).coords[0]); o = float((np.array(m.coords[0]) - q) @ nr[min(n - 1, int(v / L * (n - 1) + .5))]); la = tt.get('lanes', ''); hw = 1.7 if kk == 'rail' else (int(la) * 3.1 + .7) / 2 if la.isdigit() and int(la) > 1 else (WID[kk] - 1) / 2; cw += [o - hw, o + hw]
        cw = [max(oL + .35, min(cw)), min(oR - .35, max(cw))]
        if cw[1] - cw[0] < 2.4: cw = [oL + .35, oR - .35]
    # pilíře: rovnoměrně, ale ne do jízdních pruhů pod mostem
    piers = []; LL = max(ends[1], ends[3]) - min(ends[0], ends[2]); st = t.get('bridge:structure')
    if clear > 2 and LL > 27 and st not in ('suspension', 'simple-suspension', 'arch'):
        nb = max(1, round(LL / 24) - 1); poly = P.buffer(1); un = []
        for j in near.query(poly):
            r = NET['roads'][j]
            if r[9] or not near.geometries[j].intersects(poly): continue
            q = near.geometries[j].intersection(poly); un.append((q, 4.5 if r[1] < 8 else 2.5))
        for z in range(nb):
            v0 = (z + 1) / (nb + 1) * L; best = None
            for dv in sorted(np.arange(-8, 8.1, 1), key=abs):
                ln = LineString([nrm(oL + 1, v0 + dv), nrm(oR - 1, v0 + dv)])
                if all(ln.distance(q) > m for q, m in un): best = v0 + dv; break
            if best is not None: piers.append(round(float(best), 1))
    D.append(dict(n=t.get('name') or (W[0][2].get('name') if W else None) or '', k='rail' if k == 'rail' else 'foot' if k in FOOT else 'road', t=st or '', y=t.get('start_date', '')[:4], p=np.round(pt, 1).ravel().tolist(), h=np.round(h * 100).astype(int).tolist(), o=[round(float(oL), 2), round(float(oR), 2)], e=[round(v, 1) for v in ends], c=[round(float(v), 2) for v in cw], s=piers, q=round(clear, 1), w=(W[0][2].get('surface', '') if W else '')))
    if clear > .8 or P.area > 250:
        z = P.buffer(32); a, b, c_, d = z.bounds
        for ii in range(int((a - X0) // CELL), int((c_ - X0) // CELL) + 1):
            for jj in range(int((b - Y0) // CELL), int((d - Y0) // CELL) + 1):
                if 0 <= ii < NX - 1 and 0 <= jj < NY - 1 and z.intersects(box(X0 + ii * CELL, Y0 + jj * CELL, X0 + (ii + 1) * CELL, Y0 + (jj + 1) * CELL)): cells.add((ii, jj))
print('mostů', len(D), collections.Counter((d['k'], d['t']) for d in D))

# --- jemný terén kolem mostů a všude, kde hrubá síť stírá břehy, náspy a svahy: síť po 25/M m, na okraji oblasti navazuje na hrubou
st = CELL / M; F = {}; SM = {}; nb_ = len(cells); cc = int(CELL); yc = np.arange(DMR.shape[0]) + .5 + Y0; xc = np.arange(DMR.shape[1]) + .5 + X0
for jj in range(NY - 1):   # odchylka hrubé sítě od výškopisu, ve 3 % plochy buňky větší než TOL
    ys = np.s_[jj * cc:(jj + 1) * cc]; q = np.abs(np.asarray(DMR[ys], float) - BASE - coarse(xc, yc[ys][:, None])); k = q.shape[1] // cc
    for ii in np.nonzero(np.percentile(q[:, :k * cc].reshape(q.shape[0], k, cc).transpose(1, 0, 2).reshape(k, -1), 97, axis=1) > TOL)[0]: cells.add((int(ii), jj))
print('buněk u mostů', nb_, 'celkem', len(cells))
def fine(ii, jj):
    a, b = int(ii * CELL) - 8, int(jj * CELL) - 8; q = np.asarray(DMR[max(0, b):b + int(CELL) + 17, max(0, a):a + int(CELL) + 17], float) - BASE; g = gaussian_filter(q, 1.); k = np.arange(M + 1) * st; J = np.clip(np.round(k + 8 - .5 + min(0, b)).astype(int), 0, g.shape[0] - 1); I = np.clip(np.round(k + 8 - .5 + min(0, a)).astype(int), 0, g.shape[1] - 1); return g[np.ix_(J, I)]
for c in cells: F[c] = fine(*c)
drop = True
while drop:   # buňky, kde hrubá síť stačí, se nezjemňují
    drop = [(i, j) for (i, j), g in F.items() if np.abs(g - coarse(X0 + i * CELL + np.arange(M + 1) * st, (Y0 + j * CELL + np.arange(M + 1) * st)[:, None])).max() < .35 and sum((i + a, j + b) in F for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) < 4]
    for c in drop: del F[c]
sh = collections.defaultdict(list)   # společné body sousedních buněk mají jednu výšku, jinak by v terénu zely štěrbiny
for (i, j), g in F.items():
    for v in range(M + 1):
        for u in range(M + 1): sh[i * M + u, j * M + v].append(g[v, u])
for (i, j), g in F.items():
    for v in range(M + 1):
        for u in range(M + 1): g[v, u] = np.mean(sh[i * M + u, j * M + v])
for (i, j), g in F.items():
    q = coarse(X0 + i * CELL + np.arange(M + 1) * st, (Y0 + j * CELL + np.arange(M + 1) * st)[:, None])
    for a, b, ix in ((-1, 0, np.s_[:, 0]), (1, 0, np.s_[:, M]), (0, -1, np.s_[0, :]), (0, 1, np.s_[M, :])):
        if (i + a, j + b) not in F: g[ix] = q[ix]
    for a, b, ix in ((-1, -1, (0, 0)), (1, -1, (0, M)), (-1, 1, (M, 0)), (1, 1, (M, M))):
        if any((i + u, j + v) not in F for u, v in ((a, 0), (0, b), (a, b))): g[ix] = q[ix]
print('jemných buněk', len(F))

# --- hladiny vody
B = C['bins']['water']; f = open(OUT + 'water.bin', 'rb').read(); arr = lambda k: np.frombuffer(f, dict(i4='<i4', u2='<u2')[B[k][1]], B[k][2], B[k][0]); im = Image.new('L', (DMR.shape[1], DMR.shape[0])); dw = ImageDraw.Draw(im); rp = arr('rp').reshape(-1, 2) / 100.; o = 0; rings = []
for l in arr('rl'): rings.append(rp[o:o + l]); o += l
for r in sorted(rings, key=lambda r: -abs(np.sum(r[:, 0] * np.roll(r[:, 1], 1) - r[:, 1] * np.roll(r[:, 0], 1)))):
    a = np.sum(r[:, 0] * np.roll(r[:, 1], -1) - r[:, 1] * np.roll(r[:, 0], -1)); dw.polygon([(x - X0 - .5, y - Y0 - .5) for x, y in r], fill=255 if a > 0 else 0)
wm = np.asarray(im) > 0; WL = np.full((NY, NX), np.nan)
for j in range(NY):
    for i in range(NX):
        a, b = int(i * CELL), int(j * CELL); s_ = np.s_[max(0, b - 14):b + 15, max(0, a - 14):a + 15]; m = wm[s_]
        if m.sum() > 8: WL[j, i] = np.percentile(DMR[s_][m], 25) - BASE
bad = np.isnan(WL); print('uzlů s vodou', (~bad).sum()); ix = distance_transform_edt(bad, return_indices=True)[1]; WL = WL[tuple(ix)]
WL = np.round(WL * 100).astype(int); WL[distance_transform_edt(bad) > 3.1] = 0
open(OUT + 'level.bin', 'wb').write(WL.astype('<i2').tobytes())
# paty domů podle výsledného terénu
bb = C['bins']['buildings']; fb = bytearray(open(OUT + 'buildings.bin', 'rb').read()); ga = lambda k, t: np.frombuffer(fb, t, bb[k][2], bb[k][0]); c_, nr_, rl_, rp_ = ga('c', '<i4').reshape(-1, 2) / 100., ga('nr', bb['nr'][1].replace('u1', 'u1')), ga('rl', '<' + bb['rl'][1] if bb['rl'][1] != 'u1' else 'u1'), ga('rp', '<i2').reshape(-1, 2) / 100.
def land(x, y):
    h = coarse(x, y); i = np.clip(((x - X0) / CELL).astype(int), 0, NX - 2); j = np.clip(((y - Y0) / CELL).astype(int), 0, NY - 2)
    for n in range(len(x)):
        g = F.get((int(i[n]), int(j[n])))
        if g is None: continue
        u = (x[n] - X0) / st - i[n] * M; v = (y[n] - Y0) / st - j[n] * M; a = min(M - 1, int(u)); b = min(M - 1, int(v)); s = u - a; t = v - b; h[n] = g[b, a] + (g[b, a + 1] - g[b, a]) * s + (g[b + 1, a] - g[b, a]) * t if s + t <= 1 else g[b + 1, a + 1] + (g[b + 1, a] - g[b + 1, a + 1]) * (1 - s) + (g[b, a + 1] - g[b + 1, a + 1]) * (1 - t)
    return h
rs_ = np.r_[0, np.cumsum(nr_.astype(int))]; ps_ = np.r_[0, np.cumsum(rl_.astype(int))]; zz = np.array([land(*(rp_[ps_[rs_[k]]:ps_[rs_[k] + 1]] + c_[k]).T).min() - .2 for k in range(len(c_))]); old = ga('z', '<i2') / 100.
print('paty domů, změna v metrech, percentily', np.round(np.percentile(zz - old, [0, 1, 10, 50, 90, 99, 100]), 2)); o_ = bb['z'][0]; fb[o_:o_ + len(zz) * 2] = np.round(zz * 100).astype('<i2').tobytes(); open(OUT + 'buildings.bin', 'wb').write(fb)
bank = np.concatenate(rings); lv = WL[np.clip(((bank[:, 1] - Y0) / CELL + .5).astype(int), 0, NY - 1), np.clip(((bank[:, 0] - X0) / CELL + .5).astype(int), 0, NX - 1)] / 100.; print('břeh nad hladinou, percentily', np.round(np.percentile(coarse(*bank.T) - lv, [2, 10, 25, 50, 75, 90, 98]), 2))
json.dump(dict(decks=D, m=M, nf=len(F)), open(OUT + 'bridges.json', 'w'), ensure_ascii=False, separators=(',', ':'))
K_ = sorted(F, key=lambda q: (q[1], q[0])); open(OUT + 'fine.bin', 'wb').write(np.array(K_, '<i2').tobytes() + np.round(np.array([F[q] for q in K_]) * 100).astype('<i2').tobytes())   # čísla buněk, pak jejich výšky
print(os.path.getsize(OUT + 'bridges.json') // 1024, 'kB')
for d in D:
    if d['n'] or d['q'] > 7: print(d['n'], d['k'], d['t'], d['o'], d['e'], 'c', d['c'], 'pil', d['s'], 'q', d['q'], 'h', d['h'][0], d['h'][len(d['h']) // 2], d['h'][-1])
