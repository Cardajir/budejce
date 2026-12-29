"""Toky, jezy, mola a nábřeží z Overture Maps (/tmp/ov) a hladiny u jezů z výškopisu ČÚZK (/tmp/cuzk) -> web/data/river.json."""
import json, math, os
import numpy as np, pyarrow.parquet as pq, shapely as S
OUT = os.path.join(os.path.dirname(__file__), '../web/data/'); KX = 111320 * math.cos(math.radians(48.97475)); X0, X1, Y0, Y1 = -5000, 4600, -4400, 4400; AREA = S.box(X0, Y0, X1, Y1)
T = lambda n: pq.read_table('/tmp/ov/' + n + '.parquet').to_pylist()
geo = lambda x: S.transform(S.force_2d(S.from_wkb(x['geometry'])), lambda a: np.c_[(a[:, 0] - 14.4741) * KX, (a[:, 1] - 48.97475) * 111200])
name = lambda x: (x['names'] or {}).get('primary') if x.get('names') else None
xy = lambda g: np.round(S.get_coordinates(g), 1).ravel().tolist()
R = np.load('/tmp/cuzk/dmr5g.npy', mmap_mode='r'); BASE = json.load(open(OUT + 'city.json'))['baseAlt']
flow = []; W = T('water')
for x in W:
    g = geo(x)
    if x['class'] not in ('river', 'canal') or g.geom_type != 'LineString': continue
    n = name(x); L = g.length; g = S.intersection(S.simplify(g, 1.5), AREA)
    blind = n is None and x['class'] == 'river' and abs(S.get_coordinates(g)[0][0] + 200) < 5 if not g.is_empty else 0   # Slepé rameno neproudí
    for p in getattr(g, 'geoms', [g]):
        if p.length > 5: flow.append([.03 if blind else dict(Vltava=.4, Malše=.45).get(n, .3), xy(p)])
F = [S.LineString(np.reshape(p, (-1, 2))) for _, p in flow]
def lvl(l, s):   # hladina kolem staničení: měření u mostů a splávků ruší medián
    v = []
    for d in np.arange(-6, 6.1, 2):
        c = S.get_coordinates(l.interpolate(np.clip(s + d, 0, l.length)))[0]; i, j = int(c[0] - X0), int(c[1] - Y0)
        if 0 <= i < R.shape[1] and 0 <= j < R.shape[0]: v.append(float(R[j, i]) - BASE)
    return float(np.median(v))
weir, pier, quay = [], [], []
for x in T('infrastructure'):
    g = geo(x); c = x['class']
    if c not in ('weir', 'pier', 'quay') or not AREA.contains(g): continue
    if c == 'pier': pier.append([int(g.geom_type == 'Polygon'), xy(g)]); continue
    if c == 'quay': quay.append(xy(g)); continue
    m = g.centroid; q = min(F, key=lambda l: l.distance(m))
    if q.distance(m) > 25: continue
    s = q.project(m); a, b = (S.get_coordinates(q.interpolate(np.clip(s + d, 0, q.length)))[0] for d in (-12, 12)); d = (b - a) / np.hypot(*(b - a)); up, dn = lvl(q, s - 22), lvl(q, s + 32)
    if g.geom_type == 'Point': g = S.LineString([(m.x - d[1] * w, m.y + d[0] * w) for w in (-4.5, 4.5)])
    else:   # směr po proudu kolmo na jez
        p = S.get_coordinates(g); e = p[-1] - p[0]; k = np.array([-e[1], e[0]]) / np.hypot(*e); d = k if k @ d > 0 else -k
    print(name(x), 'nad', round(up, 2), 'pod', round(dn, 2), 'délka', round(g.length))
    if up - dn < .35: continue
    weir.append([name(x) or '', round(up, 2), round(dn, 2), round(float(d[0]), 3), round(float(d[1]), 3), xy(S.simplify(g, .5))])
# hladina podél toku: měření v řece ruší mosty, stromy a vlny, proto klouzavý nižší percentil, který po proudu smí jen klesat
def fall(v):
    B = []
    for q in v:
        B.append([q, 1])
        while len(B) > 1 and B[-1][0] > B[-2][0]: a, n = B.pop(); b, m = B.pop(); B.append([(a * n + b * m) / (n + m), n + m])
    return [q for q, n in B for _ in range(n)]
for f in flow:
    l = S.LineString(np.reshape(f[1], (-1, 2))); L = l.length; st = np.linspace(0, L, max(2, int(L / 8) + 1)); c = S.get_coordinates(S.line_interpolate_point(l, st)); i = np.clip((c[:, 0] - X0).astype(int), 0, R.shape[1] - 1); j = np.clip((c[:, 1] - Y0).astype(int), 0, R.shape[0] - 1)
    z = R[j, i].astype(float) - BASE; w = 9; q = np.array([np.percentile(z[max(0, k - w):k + w + 1], 30) for k in range(len(z))])
    for x in weir:   # skok nechat na jezu
        m = np.reshape(x[5], (-1, 2)).mean(0); s = l.project(S.Point(m))
        if l.distance(S.Point(m)) < 25: q[(st > s - 90) & (st <= s)] = x[1]; q[(st > s) & (st < s + 90)] = x[2]
    q = np.array(fall(q)); g = S.segmentize(l, 60); p = S.get_coordinates(g); f[1] = xy(g); f.append(np.round(np.interp([l.project(S.Point(a)) for a in p], st, q), 2).tolist()); print(f[0], round(L), f[2][:1], f[2][-1:])
json.dump(dict(flow=flow, weir=weir, pier=pier, quay=quay), open(OUT + 'river.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(len(flow), len(weir), len(pier), len(quay), os.path.getsize(OUT + 'river.json'))
