"""Velké nebytové budovy (obchody, haly, sklady, školy, nemocnice, čerpací stanice) pro web/halls.js.

Vstup: web/data/buildings.bin + city.json, detail.bin (build_detail.py), net.json, /tmp/osm (fetch_osm.sh), /tmp/ov (fetch_overture.py).
Výstup: web/data/halls.json. Druh, jméno a místo jsou z mapy. Odhad: která strana je vchod, kde jsou rampy a stožár s cedulí."""
import collections, json, math, os, re, sys
import numpy as np
import shapely as S, pyarrow.parquet as pq
from shapely.geometry import LineString, Point, Polygon

HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '../web/data/'); OUT = sys.argv[1] if len(sys.argv) > 1 else D
LON0, LAT0 = 14.4741, 48.97475; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111200.
xy = lambda p: ((p['lon'] - LON0) * KX, (p['lat'] - LAT0) * KY)
load = lambda n: json.load(open(f'/tmp/osm/{n}.json'))['elements']
SHOP, MALL, HALL, STORE, SCHOOL, CLINIC, CARS, FUEL, OFFICE, PARK = range(10)   # stejné pořadí má K v halls.js

def main():
    c = json.load(open(D + 'city.json')); dj = json.load(open(D + 'detail.json')); T = dict(i4='<i4', i2='<i2', u2='<u2', u1='u1', u4='<u4')
    rd = lambda f, m: {k: np.frombuffer(open(D + f, 'rb').read(), T[t], n, o) for k, (o, t, n) in m.items()}
    b = rd('buildings.bin', c['bins']['buildings']); de = rd('detail.bin', dj['bins'])
    N = len(b['st']); C = b['c'].reshape(-1, 2) / 100.; RP = b['rp'].reshape(-1, 2) / 100.; P, first, ring = [], [], []; r = o = 0
    for i in range(N):
        rs = []; first.append(o)
        for _ in range(b['nr'][i]): n = int(b['rl'][r]); rs.append(RP[o:o + n] + C[i]); o += n; r += 1
        ring.append(rs[0]); P.append(S.make_valid(Polygon(rs[0], rs[1:])))
    P = np.array(P, object); tree = S.STRtree(P); area = S.area(P); H = b['eave'] / 100. - b['base'] / 100.; cen = S.points(C)
    tag = [{} for _ in range(N)]; best = np.zeros(N); els = [(e['tags'], S.make_valid(Polygon([xy(p) for p in e['geometry']]))) for e in load('bld') if 'geometry' in e and len(e['geometry']) > 3 and 'building' in e.get('tags', {})]
    A, B = tree.query([g for _, g in els], predicate='intersects'); ov = S.area(S.intersection(np.array([els[i][1] for i in A], object), P[B]))
    for i, j, a in zip(A, B, ov):
        if a > best[j] and a > .4 * area[j]: best[j] = a; tag[j] = els[i][0]
    # účel pozemku a jeho jméno
    loc = lambda g: S.transform(S.force_2d(S.from_wkb(g)), lambda a: np.c_[(a[:, 0] - LON0) * KX, (a[:, 1] - LAT0) * KY]); use = [None] * N; un = [None] * N
    lu = [(x['class'], (x['names'] or {}).get('primary'), loc(x['geometry'])) for x in pq.read_table('/tmp/ov/land_use.parquet').to_pylist() if x['class'] in ('industrial', 'retail', 'commercial', 'school', 'kindergarten', 'university', 'hospital', 'works')]; lu.sort(key=lambda q: -q[2].area)
    for k, n, g in lu:
        if g.geom_type.endswith('Polygon'):
            for i in tree.query(g, predicate='intersects'):
                if g.contains(cen[i]): use[i] = k; un[i] = n or un[i] if k == use[i] else n
    dist = np.hypot(*C.T); out = []; names = {}; nid = lambda n: names.setdefault(n, len(names)) if n and len(n) <= 34 and not n.lower().startswith('výměn') else -1
    PK = [S.make_valid(Polygon([xy(p) for p in e['geometry']])) for e in load('furn') if e.get('tags', {}).get('amenity') == 'parking' and e['tags'].get('parking') not in ('underground', 'multi-storey') and len(e.get('geometry') or []) > 3]; pt = S.STRtree(PK)
    HW = [6.5, 6, 5.6, 5, 4.6, 3.2, 3.4, 2.8, 2.2, 4.6]; net = json.load(open(D + 'net.json'))['roads']; RL = [LineString(np.array(q[0]).reshape(-1, 2)) for q in net]; RH = np.array([HW[q[1]] for q in net]); RC = np.array([q[1] for q in net]); rt = S.STRtree(RL)
    def gap(x, y, cl=9):   # volné místo mezi bodem a krajem nejbližší vozovky
        p = Point(x, y); k = [j for j in rt.query(p.buffer(40)) if RC[j] <= cl]; return min((RL[j].distance(p) - RH[j], j) for j in k) if k else (40, -1)
    on = lambda t, G, p: any(G[j].intersects(p) for j in t.query(p))
    def runs(i):   # rovné úseky obvodu: [první hrana, délka, střed, normála ven, nezakrytá]
        q = ring[i]; n = len(q); v = np.roll(q, -1, 0) - q; L = np.hypot(*v.T); u = v / np.maximum(L, .01)[:, None]; brk = [k for k in range(n) if u[k] @ u[k - 1] < .995] or [0]; R = []
        for a, k in enumerate(brk):
            e = [(k + j) % n for j in range((brk[(a + 1) % len(brk)] - k) % n or n)]; A, B = q[e[0]], q[(e[-1] + 1) % n]; l = math.dist(A, B)
            if l > 2: d = (B - A) / l; R.append((k, l, (A + B) / 2, np.array([d[1], -d[0]]), sum(L[j] for j in e if not de['we'][first[i] + j] & 1) / l, d))
        return R
    def view(i, r):   # kolik parkoviště a ulice je z průčelí vidět
        s = 0
        for f in (-.25, 0, .25):
            for d, w in ((5, .6), (12, 1), (22, 1), (35, .8)):
                p = Point(*(r[2] + r[5] * f * r[1] + r[3] * d))
                if on(tree, P, p): break
                s += w * (1 if on(pt, PK, p) else .55 if gap(p.x, p.y)[0] < .5 else .1)
        return s * min(r[1], 45) ** .6 * r[4]
    # stříška stanice bývá v mapě jen jako dům bez údajů, který stojí nad stojany
    fuels = [(xy(e), e['tags'].get('brand') or e['tags'].get('name') or '', i) for i, e in enumerate(load('furn')) if e['type'] == 'node' and e.get('tags', {}).get('amenity') == 'fuel']
    can = [i for i, _ in dj['canopies']] + sorted({int(i) for f in fuels for i in tree.query(Point(f[0]), predicate='dwithin', distance=6) if not tag[i] and 4.4 < H[i] < 7.5 and 50 < area[i] < 1000}); cs = set(can)
    for i in range(N):
        if i in cs: continue
        t = tag[i]; k = t.get('building'); u = t.get('building:ruian:type'); st = de['st'][i] & 15; flat = b['st'][i] & 16; sh = t.get('shop'); am = t.get('amenity'); nm = t.get('brand') or t.get('name') or ''; a = area[i]; l = use[i]; K = None; lv = int(de['lv'][i]); h = float(H[i])
        if st in (1, 6, 7, 8) and not ('IGY' in nm or nm == 'Viva' or 'Parkovací' in nm) or a < 60 or h < 2.3 or k in ('roof', 'carport', 'hotel', 'dormitory') and nm != 'K3' or nm == 'OD Prior': continue
        if am == 'fuel' or nm == 'Viva' or a < 420 and h < 7 and am != 'car_wash' and k not in ('residential', 'house') and any(math.dist(C[i], f[0]) < 32 and f[1] for f in fuels): K = FUEL
        elif a < 260: continue
        elif 'Parkovací' in nm or k in ('parking', 'garage') and h > 8 or am == 'parking' and h > 8: K = PARK
        elif sh in ('car', 'car_repair') or re.search(r'\bauto (fut|šev)|autoservis|toyota|honda|porsche|iveco', nm.lower()): K = CARS
        elif sh == 'mall' or 'IGY' in nm or 'Mercury' in nm: K = MALL
        elif nm == 'Nákupní centrum Géčko' or sh and a > 350 or k in ('retail', 'supermarket') and a > 350 or u == '11' and a > 600 and st == 10: K = SHOP if h < 13 else MALL
        elif l == 'hospital' or am in ('hospital', 'clinic') or k == 'hospital': K = CLINIC if h > 4.5 else HALL
        elif k in ('school', 'kindergarten', 'university') or l in ('school', 'kindergarten') and k not in ('residential', 'house', 'apartments') or l == 'university': K = SCHOOL if st != 11 else None
        elif u == '14' and k == 'commercial' or nm == 'K3': K = OFFICE
        elif k in ('industrial', 'hangar', 'warehouse') or u in ('1', '13', '14') or st == 3 and a > 300 or l in ('industrial', 'retail', 'commercial', 'works') and a > 500 and k not in ('residential', 'house', 'apartments'):
            K = OFFICE if k in ('office', 'civic') and lv > 2 or lv > 3 and h > 10 and a < 2500 else STORE if k == 'warehouse' or u == '14' or re.search('Dachser|DPD|PPL', nm) else HALL
        if K in (SHOP, MALL) and dist[i] < 700 and not flat or re.search('mlýn|elektrárna|loděnice|EDUCA', nm): continue
        if K is None or st == 11 and K in (OFFICE, SCHOOL, CLINIC): continue
        R = [r for r in runs(i) if r[4] > .4]
        if not R: continue
        V = [view(i, r) for r in R]; f = R[int(np.argmax(V))]; back = [r for r in R if r is not f and r[1] > 9 and (r[3] @ f[3] < .3) and not on(tree, P, Point(*(r[2] + r[3] * 9)))]; g = max(back, key=lambda r: r[1])[0] if back and K in (SHOP, MALL, HALL, STORE) else -1
        if K == STORE and g < 0 and f[1] > 14: g = f[0]
        fl = lv if 2.6 < h / max(lv, 1) < 4.6 else max(1, round(h / (3.1 if K in (OFFICE, CLINIC) else 3.5)))
        if K in (SHOP, HALL, STORE, CARS, FUEL): fl = 1 if h < 7.5 or K in (SHOP, STORE) else min(fl, 3)
        out.append([i, K, nid(nm), f[0], g, fl])
    # stožár s cedulí: mezi vchodem a ulicí, mimo vozovku, parkoviště, vodu a domy
    from PIL import Image
    wat = np.asarray(Image.open(D + 'water.png').convert('RGB'))[..., 0]; X0, X1, Y0, Y1 = c['bounds']; wet = lambda x, y: wat[int((Y1 - y) / (Y1 - Y0) * wat.shape[0]), int((x - X0) / (X1 - X0) * wat.shape[1])] > 100
    foot = [LineString([xy(p) for p in e['geometry']]) for e in load('road') if e['type'] == 'way' and len(e.get('geometry') or []) > 1 and e['tags'].get('highway') in ('footway', 'path', 'cycleway', 'pedestrian', 'steps', 'service')]; ft = S.STRtree(foot); masts = []
    def mast(x0, y0, n, h, reach):
        best = None
        if n < 0: return
        for r in range(8, reach, 3):
            for a in np.arange(0, 2 * math.pi, 3 / r):
                x, y = x0 + r * math.cos(a), y0 + r * math.sin(a); d, j = gap(x, y, 7)
                if not 1.8 < d < 14 or gap(x, y)[0] < 1.6 or wet(x, y): continue
                p = Point(x, y)
                if best and r + d * 2 >= best[0] or tree.query(p, predicate='dwithin', distance=3).size or on(pt, PK, p.buffer(1)) or ft.query(p, predicate='dwithin', distance=2.2).size or any(math.dist((x, y), m[:2]) < (320 if m[3] == n else 14) for m in masts): continue
                q = RL[j]; s = q.project(p); A, B = q.interpolate(max(0, s - 1)), q.interpolate(s + 1); best = (r + d * 2, [round(x, 1), round(y, 1), round(math.atan2(B.y - A.y, B.x - A.x), 2), n, h])
        if best: masts.append(best[1])
    # čerpací stanice: skutečné místo; stříška z mapy, jinak odhad otočený podle ulice
    fu = []
    for (x, y), n, _ in fuels:
        if not (X0 < x < X1 and Y0 < y < Y1): continue
        best = [(math.dist(C[i], (x, y)), i) for i in can if P[i].distance(Point(x, y)) < 6 and area[i] > 90 and i not in {q[6] for q in fu}]; j = min(best)[1] if best else -1
        def rect(x, y, a, L, W): d = np.array([math.cos(a), math.sin(a)]); m = np.array([-d[1], d[0]]); return Polygon([np.array([x, y]) + d * L / 2 * s + m * W / 2 * t for s, t in ((1, 1), (-1, 1), (-1, -1), (1, -1))])
        if j >= 0:
            q = P[j].minimum_rotated_rectangle; e = np.asarray(q.exterior.coords); v = e[1] - e[0]; w = e[2] - e[1]
            if np.hypot(*v) < np.hypot(*w): v, w = w, v
            cx, cy = q.centroid.coords[0]; a, L, W = math.atan2(v[1], v[0]), float(np.hypot(*v)), float(np.hypot(*w)); h = float(H[j])
        elif n:
            _, k = gap(x, y, 7); q = RL[k]; s = q.project(Point(x, y)); A, B = q.interpolate(max(0, s - 2)), q.interpolate(s + 2); a0 = math.atan2(B.y - A.y, B.x - A.x); opt = None
            for L, W in ((18, 9), (13, 7.5), (9, 6)):
                for a in (a0, a0 + math.pi / 2):
                    for dx in range(-6, 7, 2):
                        for dy in range(-6, 7, 2):
                            r = rect(x + dx, y + dy, a, L, W)
                            if tree.query(r, predicate='dwithin', distance=.8).size or any(RL[z].distance(r) < RH[z] + .3 for z in rt.query(r.buffer(9)) if RC[z] < 8): continue
                            o = math.hypot(dx, dy) + (a != a0); opt = min(opt, (o, x + dx, y + dy, a, L, W)) if opt else (o, x + dx, y + dy, a, L, W)
                if opt: break
            if not opt: print('bez místa', n, round(x), round(y), [(int(z), tag[z].get('building'), tag[z].get('amenity'), int(area[z]), round(float(H[z]), 1), round(P[z].distance(Point(x, y)))) for z in tree.query(Point(x, y), predicate='dwithin', distance=14)]); continue
            _, cx, cy, a, L, W = opt; h = 4.9
        else: continue
        # stojany na ostrůvcích napříč stříškou, jen kde kolem nich zbude místo
        d = np.array([math.cos(a), math.sin(a)]); m = np.array([-d[1], d[0]]); k = max(1, round(L / 7.5)); isl = []
        for u in np.arange(-L / 2 + 1.6, L / 2 - 1.5, .4):
            p = np.array([cx, cy]) + d * u
            if len(isl) < k and (not isl or u - isl[-1] > 6) and gap(*p, 7)[0] > 1.4 and all(RL[g].distance(LineString([p - m * W * .25, p + m * W * .25])) > 1.9 for g in rt.query(Point(*p).buffer(8))): isl.append(round(float(u), 1))
        fu.append([round(float(cx), 1), round(float(cy), 1), round(a, 3), round(L, 1), round(W, 1), round(h, 1), j, nid(n), isl]); mast(cx, cy, nid(n), 7, 45)
    print('stanic', len(fu), 'ostrůvků', [len(q[8]) for q in fu])
    for i, K, n, f, g, _ in sorted(out, key=lambda q: -area[q[0]]):
        if n >= 0 and K in (SHOP, MALL, CARS) and len(names) and area[i] > 700: r = [r for r in runs(i) if r[0] == f][0]; mast(*(r[2] + r[3] * 14), n, 12 if area[i] > 5000 else 8, 70)
    print(len(out), collections.Counter(q[1] for q in out), 'jmen', len(names), 'stožárů', len(masts))
    json.dump(dict(names=list(names), b=[v for q in out for v in q], fuel=fu, mast=masts), open(os.path.join(OUT, 'halls.json'), 'w'), ensure_ascii=False, separators=(',', ':'), default=int)
if __name__ == '__main__': main()
