"""Přejezdy, protihlukové stěny a odstavené vozy -> web/data/rails.json. Pouštět po build_station.py a build_rail.py.

Přejezdy (závory, světla, výstražné kříže) a stěny jsou z OSM (/tmp/osm/rail.json, road.json, furn.json).
Odstavené vozy jsou odhad: skutečné jsou jen koleje, na kterých stojí. Nic nestojí na koleji, po které jezdí vlaky z řádu."""
import collections, json, math, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.environ.get('DATA') or os.path.join(HERE, '../web/data/'); OUT = sys.argv[1] if len(sys.argv) > 1 else DATA + 'rails.json'
LON0, LAT0 = 14.4741, 48.97475; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111200.
xy = lambda p: ((p['lon'] - LON0) * KX, (p['lat'] - LAT0) * KY); r1 = lambda v: round(v, 1); r2 = lambda v: round(v, 2); dist = math.dist
load = lambda n: json.load(open(f'/tmp/osm/{n}.json'))['elements']
E = load('rail'); R = [w for w in E if w['type'] == 'way' and w.get('tags', {}).get('railway') == 'rail']; ROAD = [w for w in load('road') if w['type'] == 'way' and 'highway' in w.get('tags', {}) and w.get('geometry')]
IN = lambda p: -4700 < p[0] < 4300 and -4200 < p[1] < 4200

# ---------- přejezdy: uzly téže silnice blízko sebe jsou jeden přejezd přes víc kolejí
by = collections.defaultdict(list); rd = collections.defaultdict(list)
for w in R:
    for i, n in enumerate(w['nodes']): by[n].append((w, i))
for w in ROAD:
    if 'nodes' in w:
        for i, n in enumerate(w['nodes']): rd[n].append((w, i))
def tang(w, i): g = w['geometry']; a, b = xy(g[max(0, i - 1)]), xy(g[min(len(g) - 1, i + 1)]); L = dist(a, b) or 1; return (b[0] - a[0]) / L, (b[1] - a[1]) / L
def road_at(n, p):
    c = [(w, i) for w, i in rd.get(n, ())]
    if not c:  # starší výřez silnic nemusí mít stejné uzly
        for w in ROAD:
            for i, q in enumerate(w['geometry']):
                if abs(q['lat'] - LAT0 - p[1] / KY) < 8e-6 and dist(xy(q), p) < .6: c.append((w, i))
    return max(c, key=lambda q: 'name' in q[0]['tags'], default=None)
HALF = dict(primary=3.7, secondary=3.6, tertiary=3.4, unclassified=3, residential=3, service=2.6, track=2, footway=1.3, path=1.2, cycleway=1.5, pedestrian=2)
N = []
for e in E:
    t = e.get('tags', {})
    if e['type'] != 'node' or t.get('railway') != 'level_crossing' or e['id'] not in by or not IN(p := xy(e)): continue
    q = road_at(e['id'], p)
    if q: N.append((p, tang(*q), tang(*by[e['id']][0]), t, q[0]['tags']))
used = set(); X = []
for i, a in enumerate(N):
    if i in used: continue
    g = [i]; used.add(i); k = 0
    while k < len(g):
        for j, b in enumerate(N):
            if j not in used and dist(N[g[k]][0], b[0]) < 13 and abs(a[1][0] * b[1][0] + a[1][1] * b[1][1]) > .8: used.add(j); g.append(j)
        k += 1
    d = a[1]; u = [(N[j][0][0] - a[0][0]) * d[0] + (N[j][0][1] - a[0][1]) * d[1] for j in g]; m = (min(u) + max(u)) / 2; T = {k: v for j in g[::-1] for k, v in N[j][3].items() if not (k == 'crossing:barrier' and v == 'no' and any(N[l][3].get(k, 'no') != 'no' for l in g))}
    b = T.get('crossing:barrier', 'no'); lt = T.get('crossing:light') == 'yes'; ref = T.get('ref'); hw = a[4]['highway'].replace('_link', '')
    kind = 2 if b in ('double_half', 'full') else 1 if b in ('half', 'yes') else 0
    if not kind and not lt and not ref: continue   # manipulační přejezdy bez značek
    s = max(.45, abs(d[0] * a[2][1] - d[1] * a[2][0])); o = (max(u) - min(u)) / 2 + 4.1 / s
    X.append([r1(a[0][0] + d[0] * m), r1(a[0][1] + d[1] * m), r2(math.atan2(d[1], d[0])), r1(o), HALF.get(hw, 2.6), kind, int(lt), int('note' in T and 'mimo provoz' in T['note'])])
print('přejezdů', len(X), collections.Counter((q[5], q[6]) for q in X))

# ---------- protihlukové stěny: 0 beton, 1 zelený beton, 2 sklo, 3 dřevo
W = []; hide = []
for e in load('furn'):
    t = e.get('tags', {})
    if e['type'] != 'way' or t.get('wall') != 'noise_barrier' or not e.get('geometry'): continue
    p = [xy(q) for q in e['geometry']]
    if not IN(p[0]): continue
    h = re.match(r'\d+(\.\d+)?', t.get('height', '')); k = {'glass': 2, 'wood': 3}.get(t.get('material'), 1 if t.get('colour') == 'green' else 0)
    W.append([k, r1(min(6, float(h[0]))) if h else 3, int(t.get('layer', '0') not in ('0', '')), [r1(v) for q in p for v in q]])
print('stěn', len(W), 'km', round(sum(dist(q[3][i:i + 2], q[3][i + 2:i + 4]) for q in W for i in range(0, len(q[3]) - 2, 2)) / 1000, 1), 's výškou v mapě', sum(q[1] != 3 for q in W))

# ---------- odstavené vozy
SEG = collections.defaultdict(list)
def cells(a, b):
    n = int(dist(a, b) / 6) + 1; return {(int((a[0] + (b[0] - a[0]) * i / n) // 12), int((a[1] + (b[1] - a[1]) * i / n) // 12)) for i in range(n + 1)}
for w in R:
    p = [xy(q) for q in w['geometry']]
    for a, b in zip(p, p[1:]):
        for c in cells(a, b): SEG[c].append((a, b, w['id']))
PATH = collections.defaultdict(list)
for q in json.load(open(DATA + 'trains.json'))['paths']:
    p = list(zip(q[::2], q[1::2]))
    for a, b in zip(p, p[1:]):
        for c in cells(a, b): PATH[c].append((a, b, 0))
def seg_near(G, p, r):
    i, j = int(p[0] // 12), int(p[1] // 12); m = []
    for x in (-1, 0, 1):
        for y in (-1, 0, 1):
            for a, b, w in G.get((i + x, j + y), ()):
                dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1; q = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L / L)); d = dist(p, (a[0] + dx * q, a[1] + dy * q))
                if d < r: m.append((d, w, dx / L, dy / L))
    return m
LX = [xy(e) for e in E if e['type'] == 'node' and e.get('tags', {}).get('railway') == 'level_crossing']
BG = collections.defaultdict(list)
for e in load('bld'):
    g = e.get('geometry') or [q for m in e.get('members', []) if m.get('role') == 'outer' for q in m.get('geometry') or []]
    p = [xy(q) for q in g]
    if len(p) > 3:
        for i in range(int(min(q[0] for q in p) // 40), int(max(q[0] for q in p) // 40) + 1):
            for j in range(int(min(q[1] for q in p) // 40), int(max(q[1] for q in p) // 40) + 1): BG[i, j].append(p)
def built(p):
    for g in BG.get((int(p[0] // 40), int(p[1] // 40)), ()):
        c = False
        for a, b in zip(g, g[1:]):
            if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]: c = not c
        if c: return True
    return False
def ok(p, d, w):
    if seg_near(PATH, p, 4.1) or any(dist(p, q) < 16 for q in LX): return False
    for v, k, x, y in seg_near(SEG, p, 3.9):
        if v > .25 or abs(x * d[0] + y * d[1]) < .985: return False
    n = (-d[1], d[0]); return not any(built((p[0] + n[0] * s, p[1] + n[1] * s)) for s in (-2.4, 0, 2.4))
rn = random.Random(130); LEN = [14.0, 15.2, 23.2, 19.7, 13.5]   # 0 otevřený Eas, 1 kotlový, 2 krytý s posuvnými stěnami, 3 plošinový s kontejnery, 4 výsypný
free = []; km = 0
for w in R:
    t = w['tags']
    if t.get('service') not in ('yard', 'siding', 'spur') or t.get('bridge') not in (None, 'no') or t.get('tunnel') not in (None, 'no'): continue
    p = [xy(q) for q in w['geometry']]; S = [0.]
    for a, b in zip(p, p[1:]): S.append(S[-1] + dist(a, b))
    def at(s, p=p, S=S):
        i = 0
        while i < len(S) - 2 and S[i + 1] < s: i += 1
        f = (s - S[i]) / ((S[i + 1] - S[i]) or 1); a, b = p[i], p[i + 1]; L = dist(a, b) or 1; return (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f), ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
    u = None; s = 8.
    while s <= S[-1] - 6:
        c, d = at(s); g = IN(c) and ok(c, d, w['id'])
        if g and u is None: u = s
        if u is not None and (not g or s + 2 > S[-1] - 6):
            if s - u > 34: free.append((s - u, u, s, at, t.get('service'), t.get('electrified') == 'contact_line', w['id'])); km += s - u
            u = None
        s += 2
free = [q for q in free if q[0] > 60 or rn.random() < .4]; rn.shuffle(free); V = []; U = []; print('volných úseků', len(free), 'km', r1(km / 1000))
def put(at, s, L, bg, *z): a, b = at(s + L / 2 - bg)[0], at(s + L / 2 + bg)[0]; return [r1((a[0] + b[0]) / 2), r1((a[1] + b[1]) / 2), round(math.atan2(b[1] - a[1], b[0] - a[0]), 3), *z]
for L, a, b, at, sv, el, wid in free:
    if len(V) > 210: break
    if rn.random() > (.45 if sv == 'yard' else .2): continue
    mid = at((a + b) / 2)[0]
    # na trakčních kolejích u nádraží stojí i osobní jednotky a stroje
    if el and L > 60 and len([q for q in U if not q[1]]) < 5 and dist(mid, (1000, -100)) < 1500:
        s = a + 3 + rn.random() * max(0, L - 60); q = at(s)[0]; e = at(s + 53.6)[0]; U.append([[r1(v) for v in (*q, *at(s + 26.8)[0], *e)], 0]); continue
    s = a + 2 + rn.random() * L * .3; kind = rn.choice([0, 0, 1, 1, 2, 3, 4]); mix = rn.random() < .25; n = rn.randint(3, 14)
    if L > 90 and rn.random() < .35 and len([q for q in U if q[1]]) < 4: U.append([[r1(v) for v in (*at(s)[0], *at(s + 8.4)[0], *at(s + 16.8)[0])], 1]); s += 17.2
    c = rn.randint(0, 5)
    while n and s + 24 < b:
        k = rn.choice([0, 1, 2, 3, 4]) if mix else kind; l = LEN[k]; V.append(put(at, s, l, l * .33, k, c if rn.random() < .7 else rn.randint(0, 5))); s += l + .05; n -= 1
print('vozů', len(V), collections.Counter(q[3] for q in V), 'jednotek a strojů', len(U)); json.dump(dict(x=X, n=W, v=V, u=U), open(OUT, 'w'), separators=(',', ':')); print(os.path.getsize(OUT), 'B')
