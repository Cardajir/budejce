"""Kolejiště: nástupiště, návěstidla, zarážedla a výhybky z OSM (/tmp/osm/rail.json, stejný soubor jako build_rail.py),
k nim odhad stožárů a bran trakčního vedení. Trať, elektrizace, poloha a druh návěstidel jsou z mapy, rozmístění stožárů a brány odhad.
Výstup: web/data/station.json"""
import collections, json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../web/data/station.json')
LON0, LAT0 = 14.4741, 48.97475; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111200.
xy = lambda p: ((p['lon'] - LON0) * KX, (p['lat'] - LAT0) * KY); r1 = lambda v: round(v, 1); r2 = lambda v: round(v, 2)
E = json.load(open('/tmp/osm/rail.json'))['elements']; dist = math.dist
IN = lambda p: -4900 < p[0] < 4500 and -4300 < p[1] < 4300

# ---------- koleje: graf a rychlé hledání nejbližší osy
P = {}; adj = collections.defaultdict(dict); segs = []; G = collections.defaultdict(list); wire = collections.defaultdict(set)
for w in E:
    t = w.get('tags', {})
    if w['type'] != 'way' or t.get('railway') != 'rail': continue
    e = t.get('electrified') == 'contact_line'; main = t.get('usage') in ('main', 'branch') and not t.get('service')
    for n, g in zip(w['nodes'], w['geometry']): P[n] = xy(g)
    for a, b in zip(w['nodes'], w['nodes'][1:]):
        adj[a][b] = adj[b][a] = (e, main); k = len(segs); segs.append((P[a], P[b], e, w['id'], t.get('layer', '0'), t.get('bridge') not in (None, 'no')))
        L = dist(P[a], P[b]); c = set()
        for i in range(int(L / 8) + 2): q = min(1, i * 8 / (L or 1)); c.add((int((P[a][0] + (P[b][0] - P[a][0]) * q) // 20), int((P[a][1] + (P[b][1] - P[a][1]) * q) // 20)))
        for q in c: G[q].append(k)
def near(p, r=22):
    """Osy kolejí do r metrů: (vzdálenost, bod, úsek)."""
    o = {}; R = int(r // 20) + 1; cx, cy = int(p[0] // 20), int(p[1] // 20)
    for i in range(cx - R, cx + R + 1):
        for j in range(cy - R, cy + R + 1):
            for k in G.get((i, j), ()):
                if k in o: continue
                a, b = segs[k][:2]; dx, dy = b[0] - a[0], b[1] - a[1]; q = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / ((dx * dx + dy * dy) or 1))); z = (a[0] + dx * q, a[1] + dy * q); o[k] = (dist(p, z), z, k)
    return sorted(v for v in o.values() if v[0] < r)
free = lambda p, m=2.35: not (n := near(p, m)) or n[0][0] >= m

# ---------- nástupiště: řezy napříč po pěti metrech
def slices(poly):
    # osa: dvojice protějších bodů obrysu, hlavní směr z nejvzdálenějších bodů
    A, B = max(((a, b) for a in poly for b in poly), key=lambda q: dist(*q)); L = dist(A, B); d = ((B[0] - A[0]) / L, (B[1] - A[1]) / L); mid = lambda p, n: (p[0] - n[1] * 40, p[1] + n[0] * 40)
    def cut(c, n):
        o = []  # průsečíky přímky kolmé ke směru n
        for a, b in zip(poly, poly[1:]):
            u, v = ((q[0] - c[0]) * n[0] + (q[1] - c[1]) * n[1] for q in (a, b))
            if (u > 0) != (v > 0): f = u / (u - v); x, y = a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f; o.append((-(x - c[0]) * n[1] + (y - c[1]) * n[0], x, y))
        o.sort(); iv = [(o[i], o[i + 1]) for i in range(0, len(o) - 1, 2)]; return max(iv, key=lambda q: q[1][0] - q[0][0], default=None)
    S = []; n = int(L / 4)
    for i in range(n + 1):
        s = .3 + (L - .6) * i / n; q = cut((A[0] + d[0] * s, A[1] + d[1] * s), d)
        if q: S.append(((q[1][1], q[1][2]), (q[0][1], q[0][2])))
    # zakřivená nástupiště: řez znovu kolmo k ose
    o = []
    for i, (l, r) in enumerate(S):
        a, b = S[max(0, i - 2)], S[min(len(S) - 1, i + 2)]; m = lambda q: ((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2); a, b = m(a), m(b); L = dist(a, b) or 1; e = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); q = cut(m((l, r)), e)
        o.append(((q[1][1], q[1][2]), (q[0][1], q[0][2])) if q and q[1][0] - q[0][0] < 1.6 * dist(l, r) else (l, r))
    return o
tref = {w['id']: w['tags']['railway:track_ref'] for w in E if w['type'] == 'way' and 'railway:track_ref' in w.get('tags', {})}
plat = []
for w in E:
    t = w.get('tags', {})
    if w['type'] != 'way' or t.get('railway') != 'platform': continue
    S = []; no = [collections.Counter(), collections.Counter()]
    for l, r in slices([xy(g) for g in w['geometry']]):
        W = dist(l, r)
        if W < 1: continue
        u = ((r[0] - l[0]) / W, (r[1] - l[1]) / W); e = [0, 0]; z = None; q = [list(l), list(r)]
        for i in (0, 1):  # hrana u koleje je 1,68 m od osy
            for d, c, k in near(q[i], 3.4):
                s = 1 if i else -1; a = ((c[0] - q[i][0]) * u[0] + (c[1] - q[i][1]) * u[1]) * s
                if a < .3: continue
                f = a - 1.68; q[i] = [q[i][0] + u[0] * f * s, q[i][1] + u[1] * f * s]; e[i] = 1; z = z or c; no[i][tref.get(segs[k][3], '')] += 1; break
        z = z or (near(q[0], 60) or [(0, l)])[0][1]; S.append([r2(v) for v in (*q[0], *q[1])] + [e[0] | e[1] << 1, r1(z[0]), r1(z[1])])
    x = S[len(S) // 2][0]; plat.append([t.get('local_ref') or t.get('ref') or '', 'jižní zastávka' if y < -1500 and x < 500 else 'Nové Hodějovice' if y < -1500 else 'severní zastávka' if y > 1500 else '', int(t.get('shelter') == 'yes'), S, [max((v, k) for k, v in c.items() if k)[1] if any(c) else '' for c in no]] if (y := S[len(S) // 2][1]) is not None else 0)
def onplat(p, m=.4):
    for q in plat:
        S = q[3]
        for a, b in zip(S, S[1:]):
            c = [a[0:2], a[2:4], b[2:4], b[0:2]]; s = [(c[i][0] - c[i - 1][0]) * (p[1] - c[i - 1][1]) - (c[i][1] - c[i - 1][1]) * (p[0] - c[i - 1][0]) for i in range(4)]
            if all(v > -m * 4 for v in s) or all(v < m * 4 for v in s): return True
    return False

# ---------- návěstidla: vpravo (nebo podle mapy vlevo) od své koleje, čelem proti vlaku
at = {}
for a in adj:
    for b in adj[a]: at.setdefault((r1(P[a][0]), r1(P[a][1])), a)
way = collections.defaultdict(list)
for w in E:
    if w['type'] == 'way' and w.get('tags', {}).get('railway') == 'rail':
        for i, n in enumerate(w['nodes']): way[n].append((w, i))
sig = []
for w in E:
    t = w.get('tags', {})
    if w['type'] != 'node' or t.get('railway') != 'signal' or not way.get(w['id']) or not IN(p := xy(w)): continue
    q, i = way[w['id']][0]; N = q['nodes']; a, b = P[N[max(0, i - 1)]], P[N[min(len(N) - 1, i + 1)]]; h = math.atan2(b[1] - a[1], b[0] - a[0]); f = t.get('railway:signal:direction', 'forward'); s = 1 if t.get('railway:signal:position') == 'left' else -1
    if f == 'backward': h += math.pi; s = -s   # h je směr jízdy vlaku, kterému návěst platí
    note = t.get('note', ''); al = ' '.join(f'{k}={v}' for k, v in t.items()); dw = 'dwarf' in al.replace('normal/dwarf', ''); ref = t.get('ref', '').replace(' ', ''); sh = 'shunting:form' in al or note.startswith('Se') or ref.startswith(('Se', 'OSe')) or 'humping' in al or not ref
    for o in (2.36, 2.2, 2.6, 3.2):
        z = None
        for k in (s, -s):
            c = (p[0] - math.sin(h) * o * k, p[1] + math.cos(h) * o * k)
            if free(c, 2.05): z = c; break
        if z: break
    if z: sig.append([r1(z[0]), r1(z[1]), r2(math.remainder(h, 2 * math.pi)), (2 if sh else 0) + dw, ref])
# ---------- zarážedla na konci kusých kolejí a výhybky (uzel se třemi větvemi)
buf = []; sw = []
for n, A in adj.items():
    p = P[n]
    if not IN(p): continue
    if len(A) == 3:
        d = {b: math.atan2(P[b][1] - p[1], P[b][0] - p[0]) for b in A}; v = [(abs(math.remainder(d[a] - d[b], 2 * math.pi)), a, b) for a in A for b in A if a < b]; _, a, b = min(v); h = math.atan2(math.sin(d[a]) + math.sin(d[b]), math.cos(d[a]) + math.cos(d[b]))
        for s in (1, -1):
            c = (p[0] - math.sin(h) * 1.75 * s, p[1] + math.cos(h) * 1.75 * s)
            if free(c, 1.62): sw.append([r1(c[0]), r1(c[1]), r2(h), s]); break
for w in E:
    if w['type'] == 'node' and w.get('tags', {}).get('railway') == 'buffer_stop' and len(adj.get(w['id'], ())) == 1 and IN(p := xy(w)):
        b = P[next(iter(adj[w['id']]))]; buf.append([r1(p[0]), r1(p[1]), r2(math.atan2(p[1] - b[1], p[0] - b[0]))])

# ---------- trakční vedení: řetězce kolejí, na nich závěsy po 55 m; kde je víc kolejí, brána přes všechny
E2 = {a: [b for b in A if A[b][0]] for a, A in adj.items()}; used = set(); chain = []
def follow(a, b):
    o = [a, b]; used.add(frozenset((a, b)))
    while True:
        x, y = o[-2], o[-1]; u = (P[y][0] - P[x][0], P[y][1] - P[x][1]); lu = math.hypot(*u) or 1; best = None
        for n in E2.get(y, ()):
            if frozenset((y, n)) in used: continue
            v = (P[n][0] - P[y][0], P[n][1] - P[y][1]); c = (u[0] * v[0] + u[1] * v[1]) / lu / (math.hypot(*v) or 1)
            if c > .9 and (not best or c > best[0]): best = (c, n)
        if not best: return o
        used.add(frozenset((y, best[1]))); o.append(best[1])
for m in (True, False):
    for a in list(E2):
        for b in E2[a]:
            if frozenset((a, b)) in used or adj[a][b][1] != m: continue
            f = follow(a, b); g = follow(b, a)[2:] if True else []; chain.append([P[n] for n in g[::-1] + f])
clen = lambda c: sum(dist(p, q) for p, q in zip(c, c[1:])); chain = sorted((c for c in chain if clen(c) > 12), key=clen, reverse=True)
CG = collections.defaultdict(list)
for ci, c in enumerate(chain):
    s = 0
    for a, b in zip(c, c[1:]):
        L = dist(a, b)
        for i in range(int(L / 8) + 2): q = min(1, i * 8 / (L or 1)); k = (int((a[0] + (b[0] - a[0]) * q) // 20), int((a[1] + (b[1] - a[1]) * q) // 20)); CG[k].append((ci, a, b, s)) if (ci, a, b, s) not in CG[k] else 0
        s += L
def hits(p, n, R):
    """Kde kolmice (bod p, směr n) do R metrů protne trakční koleje: (vzdálenost, řetězec, staničení)."""
    o = {}
    for i in range(int(-R // 8), int(R // 8) + 2):
        k = (int((p[0] + n[0] * i * 8) // 20), int((p[1] + n[1] * i * 8) // 20))
        for ci, a, b, s in CG.get(k, ()):
            d = (b[0] - a[0], b[1] - a[1]); D = n[0] * d[1] - n[1] * d[0]
            if abs(D) < 1e-6: continue
            w = (a[0] - p[0], a[1] - p[1]); u = (w[0] * d[1] - w[1] * d[0]) / D; v = (w[0] * n[1] - w[1] * n[0]) / D; L = math.hypot(*d)
            if -1e-6 <= v <= 1 + 1e-6 and abs(u) <= R and abs(D) / (L or 1) > .8: o[ci, round(u, 1)] = (u, ci, s + v * L)
    return sorted(o.values())
sup = collections.defaultdict(list); mast = []; gate = []; SP = 55
def spot(p, n, s, a, b):
    for i in range(int((b - a) / .25) + 1):
        o = a + i * .25; c = (p[0] + n[0] * o * s, p[1] + n[1] * o * s)
        if free(c, 2.4) and (not onplat(c, .3) or o > 3.4): return o
def cross(a, b):
    k = lambda p, q, r: (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    return any(k(a, b, g[:2]) * k(a, b, g[2:4]) < 0 and k(g[:2], g[2:4], a) * k(g[:2], g[2:4], b) < 0 for g in gate)
def pt(c, s):
    for a, b in zip(c, c[1:]):
        L = dist(a, b)
        if s <= L: return (a[0] + (b[0] - a[0]) * s / (L or 1), a[1] + (b[1] - a[1]) * s / (L or 1)), ((b[0] - a[0]) / (L or 1), (b[1] - a[1]) / (L or 1))
        s -= L
    return c[-1], ((c[-1][0] - c[-2][0]) / (dist(c[-1], c[-2]) or 1), (c[-1][1] - c[-2][1]) / (dist(c[-1], c[-2]) or 1))
for ci, c in enumerate(chain):
    L = clen(c); s = min(12, L / 3)
    while s < L:
        o = [q for q in sup[ci] if s - 22 < q < s + SP * .75]
        if o: s = max(o) + SP; continue
        p, d = pt(c, s); n = (-d[1], d[0]); H = hits(p, n, 90) or [(0., ci, s)]
        # souvislá skupina kolejí kolem té naší
        i = min(range(len(H)), key=lambda i: abs(H[i][0])); a = b = i
        while a and H[a][0] - H[a - 1][0] < 16: a -= 1
        while b + 1 < len(H) and H[b + 1][0] - H[b][0] < 16: b += 1
        K = H[a:b + 1]; l = spot(p, n, -1, -K[0][0] + 2.6, -K[0][0] + 8); r = spot(p, n, 1, K[-1][0] + 2.6, K[-1][0] + 8); h = math.atan2(d[1], d[0]); f = lambda o: (r1(p[0] + n[0] * o), r1(p[1] + n[1] * o))
        single = len(K) == 1
        if single:
            z = min(((v, k) for v, k in ((r, 1), (l, -1)) if v is not None), default=None)
            if z: mast.append([*f(z[0] * z[1]), r2(h + (math.pi / 2 if z[1] < 0 else -math.pi / 2)), r1(z[0])])
        elif len(K) == 2 and K[1][0] - K[0][0] > 3.6 and l is not None and r is not None and K[1][0] - K[0][0] < 6:
            # dvoukolejná trať: dva samostatné stožáry
            mast.append([*f(-l), r2(h - math.pi / 2 + math.pi), r1(l + K[0][0])]); mast.append([*f(r), r2(h - math.pi / 2), r1(r - K[1][0])])
        elif l is not None and r is not None and not cross(f(-l), f(r)): gate.append([*f(-l), *f(r), [r1(q[0] + l) for q in K]])
        elif (l is None or r is None) and l != r:
            z = r if r is not None else l; k = 1 if r is not None else -1; e = f(z * k); far = K[0][0] if k > 0 else K[-1][0]; gate.append([*e, *f(far - k * 1.2), [r1(abs(q[0] - z * k)) for q in K]])
        for q in K: sup[q[1]].append(q[2])
        s += SP
# troleje: lomená čára přes závěsy, nejdál každých 20 m bod kvůli výšce terénu; u = 1 v místě závěsu
wires = []
for ci, c in enumerate(chain):
    L = clen(c); S = [0.] + sorted(set(round(v, 1) for v in sup[ci] if 3 < v < L - 3)) + [L]; o = []
    for i, v in enumerate(S):
        if i and v - S[i - 1] < 4 and i < len(S) - 1: continue
        o.append(v)
    # v oblouku závěs navíc všude, kde by se přímá trolej vzdálila od osy koleje
    def add(u, v):
        A, B = pt(c, u)[0], pt(c, v)[0]; W = dist(A, B) or 1; m = max(((abs((p[0] - A[0]) * (B[1] - A[1]) - (p[1] - A[1]) * (B[0] - A[0])) / W, u + (v - u) * i / 12) for i in range(1, 12) for p in [pt(c, u + (v - u) * i / 12)[0]]))
        return add(u, m[1]) + [m[1]] + add(m[1], v) if m[0] > .3 and v - u > 16 else []
    o = [w for u, v in zip(o, o[1:]) for w in [u, *add(u, v)]] + [o[-1]]; q = []
    for v in o: p, d = pt(c, v); q += [r1(p[0]), r1(p[1])]
    wires.append(q)
lx = [[r1(v) for v in xy(w)] for w in E if w['type'] == 'node' and w.get('tags', {}).get('railway') == 'level_crossing' and IN(xy(w))]
json.dump(dict(plat=plat, lx=lx, sig=sig, buf=buf, sw=sw, mast=mast, gate=gate, wire=wires), open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print('nástupišť', len(plat), 'návěstidel', len(sig), 'zarážedel', len(buf), 'výhybek', len(sw), 'stožárů', len(mast), 'bran', len(gate), 'drátů', len(wires), 'řetězců', os.path.getsize(OUT) // 1024, 'kB')
