"""Křižovatky a vodorovné značení: z ulic v net.json a podrobností OSM (/tmp/osm/road_a.json, road_n.json, area.json).

Výstup web/data/junctions.json (souřadnice v decimetrech, body lomených čar jako rozdíly):
patch plochy křižovatek se zaoblenými nárožími, kerb obrubníky (1 s chodníkem, 2 bez), line čáry [druh, ...],
arr šipky, zeb přechody, isl ostrůvky, bar čáry zastavení [x, y, směr, druh], lane pruhy obousměrných ulic s lichým počtem."""
import collections, json, math, os
import numpy as np, shapely as S
from shapely.geometry import LineString, Point, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import substring, unary_union
from shapely.strtree import STRtree

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../web/data/')
LON0, LAT0 = 14.4741, 48.97475; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111200.
NET = json.load(open(OUT + 'net.json')); R = NET['roads']; X0, X1, Y0, Y1 = json.load(open(OUT + 'city.json'))['bounds']; LANE = 3.1
rd = lambda n: json.load(open(f'/tmp/osm/{n}.json'))['elements']
xy = lambda e: [((p['lon'] - LON0) * KX, (p['lat'] - LAT0) * KY) for p in e['geometry']]

def half(r):   # stejné jako streetHalf ve web/ground.js
    c, n = r[1], r[5]; d = math.hypot(r[0][0], r[0][1])
    if c < 5: return (max(2.4, n * 1.55 + .5) if r[3] else max(3.5, n * 1.55 + .5)) + (1.8 if c < 2 and r[4] >= 80 else 0)
    if c == 6: return 4.4 if d < 2300 else 3.2
    return {5: 3, 7: 2.6, 8: 1.8 if r[3] else 2.2, 9: 4.4}[c]
def walks(r):   # na které straně je chodník: 1 vlevo, 2 vpravo
    c = r[1]; d = math.hypot(r[0][0], r[0][1]); return 0 if c > 7 or c < 2 else r[7] or (3 if c == 6 and d < 2600 or c < 5 and d < 2200 else 0)
L = [LineString(np.array(r[0]).reshape(-1, 2)) for r in R]
key = lambda p: (round(p[0] * 10), round(p[1] * 10))

# --- pruhy a šipky z mapy
W = [e for e in rd('road_a') if 'geometry' in e and len(e['geometry']) > 1]; WL = [LineString(xy(e)) for e in W]; wt = STRtree(WL); tags = {}
for i, r in enumerate(R):
    if r[1] > 5: continue
    pts = [L[i].interpolate(f, normalized=True) for f in (.2, .5, .8)]
    c = [j for j in wt.query(pts[1].buffer(1)) if all(WL[j].distance(p) < .6 for p in pts)]
    if c: j = min(c, key=lambda j: sum(WL[j].distance(p) for p in pts)); a, b = WL[j].project(pts[0]), WL[j].project(pts[2]); tags[i] = (W[j]['tags'], a <= b)
print('hlavních ulic', sum(r[1] < 5 for r in R), 's podrobnostmi', len(tags))

# --- graf: úseky mezi společnými body
use = collections.Counter()
drive = [i for i, r in enumerate(R) if r[1] < 9]
for i in drive:
    p = list(L[i].coords)
    for k, q in enumerate(p): use[key(q)] += 1 if 0 < k < len(p) - 1 else 2
E, N = [], collections.defaultdict(list)   # úsek: (ulice, čára, uzel a, uzel b)
for i in drive:
    p = list(L[i].coords); a = 0
    for k in range(1, len(p)):
        if k == len(p) - 1 or use[key(p[k])] > 1:
            l = LineString(p[a:k + 1])
            if l.length > .3: e = len(E); E.append((i, l, key(p[a]), key(p[k]))); N[key(p[a])].append((e, 0)); N[key(p[k])].append((e, 1))
            a = k
H = [half(r) for r in R]
sig = [e for e in rd('road_n') if e['tags'].get('highway') == 'traffic_signals']; pos = lambda e: ((e['lon'] - LON0) * KX, (e['lat'] - LAT0) * KY); SP = STRtree([Point(pos(e)) for e in sig])

def arm(e, end, D=26):   # čára od uzlu ven, přes průběžné uzly dál, aby zaoblení mělo kde skončit
    l = E[e][1]; l = LineString(list(l.coords)[::-1]) if end else l; c = list(l.coords); g = E[e][3 if not end else 2]; me = e
    while LineString(c).length < D and len(N[g]) == 2:
        o = [q for q in N[g] if q[0] != me]
        if not o or R[E[o[0][0]][0]][1] > R[E[e][0]][1] + 2: break
        me, z = o[0]; m = list(E[me][1].coords); c += (m[::-1] if z else m)[1:]; g = E[me][3 if not z else 2]
    return substring(LineString(c), 0, D)
rho = {}; fil = []; patch = []; major = set(); mouth = []
for n, A in N.items():
    if len(A) < 3: continue
    Q = []
    for e, end in A:
        i = E[e][0]; l = arm(e, end); c = l.interpolate(min(7, l.length)); o = l.coords[0]; Q.append(dict(e=e, end=end, i=i, l=l, h=H[i], c=R[i][1], a=math.atan2(c.y - o[1], c.x - o[0]), w=(walks(R[i]) if not end else (walks(R[i]) & 1) * 2 | walks(R[i]) >> 1), up=R[i][9] > 0, rho=1.))
    Q.sort(key=lambda q: q['a']); o = Point(Q[0]['l'].coords[0]); main = [q for q in Q if q['c'] < 5]
    if len(main) > 2 or len(main) > 1 and len(Q) > 2 and len(SP.query(o.buffer(22))): major.add(n)
    for k, a in enumerate(Q):
        b = Q[(k + 1) % len(Q)]; ph = (b['a'] - a['a']) % (2 * math.pi)
        for u, v in ((a, b), (b, a)): u['rho'] = max(u['rho'], min(12, v['h'] / max(.5, abs(math.sin(ph)))) if .3 < ph < math.pi - .3 else 1)
        if ph < .2 or ph > 2.8 or a['up'] or b['up']: continue
        m, M = sorted((a['c'], b['c'])); rad = 2.2 if M == 8 else 8 if M < 5 else 6 if m < 5 else 5
        if ph < .9: rad = min(rad, 2.5)
        elif ph > 2.1: rad *= 1.6
        P = unary_union([a['l'].buffer(a['h'], cap_style='flat'), b['l'].buffer(b['h'], cap_style='flat')]); F = P.buffer(rad, quad_segs=6).buffer(-rad, quad_segs=6).difference(P.buffer(.01))
        for f in getattr(F, 'geoms', [F]):
            if f.area < .15 or f.distance(o) > 16 + rad: continue
            f = f.buffer(.04, join_style='mitre'); w = 1 if (a['w'] & 1) and (b['w'] & 2) else 0; fil.append((f, w, m)); a.setdefault('f', []).append(f); b.setdefault('f', []).append(f)
            for q in (a, b):
                if M < 8 or q['c'] == 8: q['rho'] = max(q['rho'], max(q['l'].project(Point(p)) for p in f.exterior.coords))
    for q in Q: rho[q['e'], q['end']] = q['rho']
    if sum(q['c'] < 8 for q in Q) > 2 or any(q.get('f') for q in Q):
        big = sorted(q['h'] for q in Q)[-2]; V = [q for q in Q if q['c'] < 8 or q.get('f')]; patch.append(unary_union([o.buffer(big, quad_segs=4)] + [substring(q['l'], 0, min(q['l'].length, q['rho'] + .5)).buffer(q['h'], cap_style='flat') for q in V if not q['up']] + [f for q in V for f in q.get('f', [])]))
    # ústí vedlejší ulice do hlavní: přerušovaná čára v prodloužení okraje
    if main and n not in major:
        for k, q in enumerate(Q):
            if 4 < q['c'] < 7 and not q['up']:
                h = max(m['h'] for m in main); s = math.hypot(q['l'].coords[-1][0] - o.x, q['l'].coords[-1][1] - o.y); d = min(h + .1, q['l'].length); p = q['l'].interpolate(d); T = max(main, key=lambda m: abs(math.sin(m['a'] - q['a']))); w = q['h'] / max(.5, abs(math.sin(T['a'] - q['a']))); mouth.append([(p.x - math.cos(T['a']) * w, p.y - math.sin(T['a']) * w), (p.x + math.cos(T['a']) * w, p.y + math.sin(T['a']) * w)])
print('uzlů', len(N), 'křižovatek', len(patch), 'velkých', len(major), 'nároží', len(fil))
# změna počtu pruhů: vozovka se zúží plynule, ne skokem
for n, A in N.items():
    Z = [(e, end, arm(e, end, 16), H[E[e][0]], R[E[e][0]]) for e, end in A if R[E[e][0]][1] < 7 and not R[E[e][0]][9]]
    for a in Z:
        for b in Z:
            if a is b or b[3] - a[3] < .3 or a[4][1] != b[4][1] and max(a[4][1], b[4][1]) > 4: continue
            u, v = (np.subtract(q[2].coords[1], q[2].coords[0]) for q in (a, b))
            if np.dot(u, v) / np.linalg.norm(u) / np.linalg.norm(v) > -.92 or a[2].length < 5: continue
            c = [np.array(a[2].interpolate(s * a[2].length).coords[0]) for s in np.linspace(0, 1, 6)]; d = np.gradient(np.array(c), axis=0); d /= np.hypot(*d.T)[:, None]; h = np.linspace(b[3], a[3] - .05, 6)
            p = Polygon([q + (-e[1] * w, e[0] * w) for q, e, w in zip(c, d, h)] + [q - (-e[1] * w, e[0] * w) for q, e, w in list(zip(c, d, h))[::-1]])
            if p.is_valid: w = walks(a[4]); fil.append((p, int(w > 0), a[4][1])); patch.append(p)
U = unary_union(patch); PA = [p for p in getattr(U, 'geoms', [U])]

# --- obrubníky: okraj spojené vozovky
low = [i for i in drive if not R[i][9]]; strips = [L[i].buffer(H[i], cap_style='flat', join_style='mitre', mitre_limit=2) for i in low]
C = unary_union(strips + patch + [f[0] for f in fil]); near = [i for i in low if R[i][1] < 8]; NT = STRtree([L[i] for i in near]); FT = STRtree([f[0].buffer(.12) for f in fil]); kerb = []; km = 0
for poly in getattr(C, 'geoms', [C]):
    poly = orient(poly.simplify(.03)); poly = S.segmentize(poly, 9)
    for ring in [poly.exterior, *poly.interiors]:
        c = np.asarray(ring.coords); m = (c[1:] + c[:-1]) / 2; fl = []
        for q in m:
            P = Point(q); f = 0; best = None
            for j in NT.query(P.buffer(7.5)):
                i = near[j]; d = L[i].distance(P)
                if abs(d - H[i]) < .12 and (best is None or R[i][1] < R[best][1]): best = i
            if best is not None:
                l = L[best]; s = l.project(P); a, b = l.interpolate(max(0, s - .5)), l.interpolate(min(l.length, s + .5)); left = (b.x - a.x) * (q[1] - a.y) - (b.y - a.y) * (q[0] - a.x) > 0; w = walks(R[best])
                if s < .02 or s > l.length - .02: f = 0
                elif w & (1 if left else 2): f = 1
                elif R[best][1] < 5 and math.hypot(*q) < 3400 and R[best][3] and left: f = 2
            else:
                for j in FT.query(P):
                    if fil[j][0].distance(P) < .1: f = max(f, 1 if fil[j][1] else 2 if fil[j][2] < 5 and math.hypot(*q) < 3000 else 0)
            fl.append(f)
        n = len(fl); st = next((k for k in range(n) if fl[k] != fl[k - 1]), 0); run = None
        for k in range(n):
            z = (st + k) % n
            if fl[z] and run and run[0] == fl[z]: run[1].append(c[z + 1])
            else:
                if run: kerb.append(run)
                run = [fl[z], [c[z], c[z + 1]]] if fl[z] else None
        if run: kerb.append(run)
kerb = [(f, LineString(p).simplify(.04)) for f, p in kerb if LineString(p).length > 1.2]; print('obrubníků', len(kerb), 'km', sum(l.length for _, l in kerb) / 1000)

# --- přechody
ED = STRtree([e[1] for e in E]); zeb, cut, isl = [], collections.defaultdict(list), []
def snap(p, cmax=7, tol=1.5):
    P = Point(p); c = [(E[j][1].distance(P), R[E[j][0]][1], j) for j in ED.query(P.buffer(tol))]; c = [q for q in c if q[1] <= cmax and q[0] < tol]
    if not c: return None
    j = min(c, key=lambda q: (q[1], q[0]))[2]; l = E[j][1]; s = l.project(P); a, b = l.interpolate(max(0, s - .5)), l.interpolate(min(l.length, s + .5)); return j, s, math.atan2(b.y - a.y, b.x - a.x)
for e in rd('road_n'):
    t = e['tags']
    if t.get('highway') != 'crossing': continue
    mk = t.get('crossing:markings'); ty = 0 if mk == 'no' or t.get('crossing') == 'unmarked' or not mk and t.get('crossing') not in ('uncontrolled', 'traffic_signals', 'marked') else 2 if mk == 'dashes' else 1
    q = snap(pos(e))
    if not ty or not q: continue
    j, s, h = q; i = E[j][0]
    if R[i][9]: continue
    if any(math.dist(z[:2], (pos(e)[0] * 10, pos(e)[1] * 10)) < 45 and abs(math.sin(math.radians(z[2]) - h)) > .25 for z in zeb): continue   # dva přechody přes sebe
    w = 2 * H[i]; I = t.get('crossing:island') == 'yes' and not R[i][3] and H[i] > 4.5 and R[i][1] < 5; p = pos(e); zeb.append([round(p[0] * 10), round(p[1] * 10), round(math.degrees(h)), round(w * 10), ty]); cut[j].append((s - 2.6, s + 2.6))
    if I:
        for g in (-1, 1): a = np.array([math.cos(h), math.sin(h)]); isl.append(LineString([np.array(p) + a * g * 3.3, np.array(p) + a * g * 6]).buffer(.75, quad_segs=4))
# --- ostrůvky z mapy
for e in rd('area'):
    if e['tags'].get('area:highway') == 'traffic_island' and 'geometry' in e and len(e['geometry']) > 3:
        p = Polygon(xy(e)).buffer(0)
        if p.area > 1 and p.geom_type == 'Polygon': isl.append(p.buffer(-.3).buffer(.3, quad_segs=3))
isl = [p for p in isl if not p.is_empty and p.geom_type == 'Polygon']

# --- čáry zastavení
bar, busy = [], set()
for e in rd('road_n'):
    k = {'traffic_signals': 1, 'stop': 2, 'give_way': 3}.get(e['tags'].get('highway'))
    if not k: continue
    q = snap(pos(e), 8, 1.2)
    if not q: continue
    j, s, h = q; i, l, a, b = E[j]; d = e['tags'].get('direction') or e['tags'].get('traffic_signals:direction')
    for end in (1, 0):
        if R[i][3] == 1 and not end or R[i][3] == -1 and end or d == 'forward' and not end or d == 'backward' and end: continue
        node = b if end else a; rest = l.length - s if end else s
        if len(N[node]) < 3 and rest < 3 or rest > 40: continue   # uzel křižovatky bez směru patří všem příjezdům
        lim = l.length - rho.get((j, end), 0) - .4 if len(N[node]) > 2 else l.length; at = min(s if end else l.length - s, max(lim, 1))
        for u, v in cut[j]:   # před přechodem
            u, v = (u, v) if end else (l.length - v, l.length - u)
            if u - 6 < at < v + 1: at = u - .6
        if at < 1 or (j, end) in busy: continue
        busy.add((j, end)); p = l.interpolate(at if end else l.length - at); p2 = l.interpolate((at if end else l.length - at) + (-.6 if end else .6)); hh = math.atan2(p.y - p2.y, p.x - p2.x); bar.append([j, end, at, k, p, hh])
print('přechodů', len(zeb), 'ostrůvků', len(isl), 'zastavení', len(bar), collections.Counter(b[3] for b in bar))

# --- pruhy
def lanes(i):
    r = R[i]; n = r[5]; t, fw = tags.get(i, ({}, True)); num = lambda k: int(t[k]) if t.get(k, '').isdigit() else None
    if r[3]: return (n, 0) if r[3] > 0 else (0, n)
    a, b = num('lanes:forward'), num('lanes:backward')
    if a is None and t.get('turn:lanes:forward'): a = t['turn:lanes:forward'].count('|') + 1
    if b is None and t.get('turn:lanes:backward'): b = t['turn:lanes:backward'].count('|') + 1
    if a and not b: b = n - a
    if b and not a: a = n - b
    if not a or not b or a + b != n: a = b = n // 2; a += n % 2
    return (a, b) if fw else (b, a)
line, arr, odd = [], [], {}; code = {'left': 1, 'slight_left': 1, 'sharp_left': 1, 'through': 2, 'right': 4, 'slight_right': 4, 'sharp_right': 4}
def side(l, o): q = l.offset_curve(-o, join_style='mitre') if abs(o) > .02 else l; return max(q.geoms, key=lambda g: g.length) if q.geom_type != 'LineString' else q   # vpravo kladně
for j, (i, l, a, b) in enumerate(E):
    r = R[i]; F, B = lanes(i); n = F + B
    if not r[3] and F != B and r[1] < 5: odd[i] = [F, B]
    if r[1] > 4 or r[8] > 0 or tags.get(i, ({}, 1))[0].get('lane_markings') == 'no' or n < 2 and r[4] < 70: continue
    big = [a in major, b in major]; t0 = rho.get((j, 0), 0) + .3 if big[0] else 0; t1 = l.length - (rho.get((j, 1), 0) + .3 if big[1] else 0)
    for q in bar:
        if q[0] == j and q[3] < 3: t1, t0 = (min(t1, q[2]), t0) if q[1] else (t1, max(t0, l.length - q[2]))
    if t1 - t0 < 3: continue
    gaps = sorted((max(t0, u), min(t1, v)) for u, v in cut[j] if v > t0 and u < t1); free, s = [], t0
    for u, v in gaps: free.append((s, u)); s = max(s, v)
    free.append((s, t1)); near0, near1 = big[0] or any(q[0] == j and not q[1] for q in bar), big[1] or any(q[0] == j and q[1] for q in bar); w0 = n * LANE / 2
    def put(o, kind, solid):   # solid: u kterého konce je čára plná
        for u, v in free:
            c = [u, v]
            if solid[0] and u < t0 + 24: c.insert(1, min(v, t0 + 24))
            if solid[1] and v > t1 - 24: c.insert(-1, max(c[-2], t1 - 24))
            for x, y in zip(c, c[1:]):
                if y - x < .8: continue
                k = 1 if solid[0] and y <= t0 + 24.1 or solid[1] and x >= t1 - 24.1 else kind; q = side(substring(l, x, y), o)
                if q.length > .5: line.append((k, q.simplify(.05)))
    if r[3]:
        for k in range(1, n): put(-w0 + k * LANE, 0, (False, near1) if r[3] > 0 else (near0, False))
    else:
        c = -w0 + B * LANE
        if n >= 4: put(c - .12, 1, (1, 1)); put(c + .12, 1, (1, 1))
        else: put(c, 0 if r[4] <= 60 or l.length > 60 else 1, (near0, near1))
        for k in range(1, B): put(-w0 + k * LANE, 0, (near0, False))
        for k in range(1, F): put(c + k * LANE, 0, (False, near1))
    if r[1] < 2 or r[4] >= 70:
        for o in (-1, 1): put(o * (w0 + .12), 2, (0, 0))
    t, fw = tags.get(i, ({}, True))
    for end, key_, L0, Bk in ((1, 'forward', F, B), (0, 'backward', B, F)):
        tl = t.get('turn:lanes:' + (key_ if fw else {'forward': 'backward', 'backward': 'forward'}[key_])) or (t.get('turn:lanes') if r[3] and (r[3] > 0) == bool(end) else None)
        if not tl or (b if end else a) not in major and l.length < 14: continue
        K = tl.split('|')
        if len(K) != L0: continue
        for back in (7, 27, 52):
            at = (t1 if end else l.length - t0) - back
            if at < 3: break
            s = at if end else l.length - at; p, p2 = l.interpolate(s), l.interpolate(s + (-.8 if end else .8)); h = math.atan2(p.y - p2.y, p.x - p2.x)
            for k, z in enumerate(K):
                v = sum({code.get(x, 0) for x in z.split(';')})
                if v: o = -w0 + (Bk + k + .5) * LANE; arr.append([round((p.x + math.sin(h) * o) * 10), round((p.y - math.cos(h) * o) * 10), round(math.degrees(h)), v])
sb = []
for j, end, at, k, p, h in bar:
    i = E[j][0]; r = R[i]; F, B = lanes(i); n = F + B; w = H[i]
    if r[3]: lo, hi = -w + .3, w - .3
    elif r[1] < 5: lo, hi = -n * LANE / 2 + (B if end else F) * LANE + .1, w - .3
    else: lo, hi = .15, w - .4
    sb.append([round(p.x * 10), round(p.y * 10), round(math.degrees(h)), k])
    if k < 3 and r[1] < 8 and r[8] == 0: line.append((3, LineString([(p.x + math.sin(h) * o, p.y - math.cos(h) * o) for o in (lo, hi)])))
line += [(4, LineString(m)) for m in mouth]
def enc(l):
    c = np.round(np.asarray(l.coords if hasattr(l, 'coords') else l) * 10).astype(int); d = np.vstack([c[:1], np.diff(c, axis=0)]); return d.ravel().tolist()
poly = lambda p: [enc(orient(p).simplify(.04).exterior)] + [enc(r) for r in orient(p).simplify(.04).interiors if Polygon(r).area > .5]
D = dict(patch=[poly(p) for p in PA], kerb=[[f] + enc(l) for f, l in kerb], line=[[k] + enc(l) for k, l in line], arr=arr, zeb=zeb, isl=[enc(p.simplify(.05).exterior) for p in isl], bar=sb, lane={str(k): v for k, v in odd.items()})
json.dump(D, open(OUT + 'junctions.json', 'w'), separators=(',', ':')); print({k: (len(v), len(json.dumps(v, separators=(',', ':'))) // 1000) for k, v in D.items()}, collections.Counter(k for k, _ in line))
