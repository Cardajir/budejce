"""Podrobnosti pro pohled z ulice: styl a podlaží domů z OSM/RÚIAN, volné a uliční stěny, obchody, ploty, mobiliář.

Vstup: web/data/buildings.bin + city.json (z build_data.py), web/data/net.json (z build_net.py), /tmp/osm (fetch_osm.sh).
Výstup: web/data/detail.bin, web/data/detail.json."""
import collections, json, math, os, re
import numpy as np
import shapely as S
from shapely.geometry import LineString, Point, Polygon

HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '../web/data/')
LON0, LAT0 = 14.4741, 48.97475; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111200.
xy = lambda p: ((p['lon'] - LON0) * KX, (p['lat'] - LAT0) * KY)
load = lambda n: json.load(open(f'/tmp/osm/{n}.json'))['elements']
HOUSE, OLD, PANEL, HALL, SHED, MODERN, CHURCH, TOWER, TENEMENT, BRICKS, RETAIL, GLASS = range(12)
NAMED = dict(white='f2f0ea', yellow='e8cf86', red='a8483a', brown='8a6248', grey='a5a5a2', gray='a5a5a2', lightgrey='c9c9c6', silver='b9bdc0', beige='e4d6b6', orange='d99a5a', blue='8fb0cc', aqua='9cc7cc', green='9fb38f', lime='c3cf8a', black='33343a', pink='e2b7ae')

def colour(s):
    s = (s or '').strip().lower(); s = NAMED.get(s, s.lstrip('#'))
    return int(s, 16) + (1 << 24) if re.fullmatch('[0-9a-f]{6}', s) else 0

DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

def hours(v):
    """Otevírací doba z OSM: 8 dnů (po až ne, svátek), každý den dvojice minut. None, když zápis neumíme přečíst."""
    if not v: return None
    v = v.strip().replace('–', '-').rstrip(';')
    if v == '24/7': return [[[0, 1440]]] * 8
    out = [[] for _ in range(7)] + [None]
    for rule in re.split(r'\s*;\s*', v):
        m = re.match(r'^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?\s*,?\s*)*)\s*(.*)$', rule)
        if not m: return None
        days, t = m[1], m[2].strip(); D = set()
        for a, b in re.findall(r'(Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:-(Mo|Tu|We|Th|Fr|Sa|Su))?', days):
            if a == 'PH': D.add(7); continue
            i = DAYS.index(a); D.add(i)
            while b and i != DAYS.index(b): i = (i + 1) % 7; D.add(i)
        if not days: D = set(range(7))
        if t in ('off', 'closed'): iv = []
        else:
            iv = []
            for q in re.split(r'\s*,\s*', t):
                h = re.fullmatch(r'(\d{1,2}):(\d\d)\s*-\s*(\d{1,2}):(\d\d)', q)
                if not h: return None
                a, b = int(h[1]) * 60 + int(h[2]), int(h[3]) * 60 + int(h[4]); iv.append([a, b if b > a else b + 1440])
        for d in D: out[d] = iv
    return out

def main():
    c = json.load(open(D + 'city.json')); raw = open(D + 'buildings.bin', 'rb').read(); T = dict(i4='<i4', i2='<i2', u2='<u2', u1='u1', u4='<u4')
    b = {k: np.frombuffer(raw, T[t], n, o) for k, (o, t, n) in c['bins']['buildings'].items()}
    N = len(b['st']); C = b['c'].reshape(-1, 2) / 100.; RP = b['rp'].reshape(-1, 2) / 100.
    P, first, rings = [], [], []; r = o = 0
    for i in range(N):
        rs = []; first.append(o)
        for _ in range(b['nr'][i]): n = int(b['rl'][r]); rs.append(RP[o:o + n] + C[i]); o += n; r += 1
        rings.append(rs); P.append(S.make_valid(Polygon(rs[0], rs[1:])))
    P = np.array(P, object); tree = S.STRtree(P); area = S.area(P); H = b['eave'] / 100. - b['base'] / 100.
    # údaje z OSM se přiřadí podle největšího překryvu
    tag = [{} for _ in range(N)]; best = np.zeros(N); els = []
    for e in load('bld'):
        if 'geometry' in e and len(e['geometry']) > 3 and 'building' in e.get('tags', {}): els.append((e['tags'], S.make_valid(Polygon([xy(p) for p in e['geometry']]))))
    A, B = tree.query([g for _, g in els], predicate='intersects'); ov = S.area(S.intersection(np.array([els[i][1] for i in A], object), P[B]))
    for i, j, a in zip(A, B, ov):
        if a > best[j] and a > .4 * area[j]: best[j] = a; tag[j] = els[i][0]
    print('budov', N, 's údaji z OSM', sum(bool(t) for t in tag))
    st = (b['st'] & 15).copy(); flat = (b['st'] & 16) > 0; lv = b['fl'].copy(); fc = b['fc'].copy()
    dist = np.hypot(*C.T); R = lambda t: t.get('building:ruian:type')
    # sousedé: domy, které se dotýkají, tvoří uliční řadu
    A, B = tree.query(S.buffer(P, .4), predicate='intersects'); touch = collections.Counter(int(a) for a, z in zip(A, B) if a != z and area[z] > 60)
    for i, t in enumerate(tag):
        if st[i] in (CHURCH, TOWER): continue
        l = int(re.match(r'\d+', t.get('building:levels', '0') or '0')[0]) if re.match(r'\d+', t.get('building:levels', '')) else 0
        fl = int(re.match(r'\d+', t.get('building:flats', '')[:4])[0]) if re.match(r'\d+', t.get('building:flats', '')) else 0
        k, h, u = t.get('building'), H[i], R(t); old = st[i] == OLD
        if l and .55 < h / (l * 3.2) < 2.1: lv[i] = l
        elif h > 3.5 and st[i] in (HOUSE, OLD, PANEL, MODERN): lv[i] = max(1, round((h - .4) / (3.6 if old else 3.0)))
        if u == '19' or k in ('garage', 'garages', 'shed') or area[i] < 40 and h < 4.5: st[i] = SHED if area[i] < 400 else HALL; lv[i] = 1; continue
        shop = k in ('retail', 'supermarket') or u == '11' or t.get('shop') in ('supermarket', 'mall', 'doityourself', 'furniture', 'car')
        if old and not shop: st[i] = OLD; continue
        if shop and area[i] > 350: st[i] = RETAIL; continue
        if k in ('industrial', 'warehouse', 'hangar') or u in ('1', '13', '14'): st[i] = HALL if h < 12 or flat[i] else MODERN; continue
        flats = u == '6' or k == 'apartments' or fl >= 4
        if flats or u in ('3', '7', '12') or k in ('residential', 'house', 'detached', 'hotel'):
            if lv[i] >= 5 and flat[i] or lv[i] >= 7: st[i] = PANEL
            elif not flats and lv[i] <= 2: st[i] = HOUSE
            elif dist[i] < 1900 and touch[i] and lv[i] >= 2 and not flat[i]: st[i] = TENEMENT
            elif lv[i] >= 3: st[i] = BRICKS
            else: st[i] = HOUSE
            continue
        if u in ('5', '10', '15', '16') or k in ('civic', 'commercial', 'office', 'school', 'university', 'hospital', 'kindergarten', 'transportation'):
            st[i] = GLASS if (k in ('office', 'commercial') or u == '15') and lv[i] >= 4 and flat[i] else TENEMENT if dist[i] < 1300 and not flat[i] and lv[i] >= 2 else MODERN
    for i, t in enumerate(tag):
        if not fc[i]: fc[i] = colour(t.get('building:colour'))
    print('styly', dict(collections.Counter(st.tolist())))

    # stěny: 1 zakrytá sousedem, 2 hlavní uliční průčelí
    net = json.load(open(D + 'net.json')); roads = []; 
    for q in net['roads']:
        if q[1] <= 9: roads.append(LineString(np.array(q[0]).reshape(-1, 2)))
    rt = S.STRtree(roads); M, OUT, OWN, ED, LEN = [], [], [], [], []
    for i in range(N):
        k = first[i]
        for ring in rings[i]:
            n = len(ring); nx = np.roll(ring, -1, 0); d = nx - ring; L = np.hypot(*d.T); m = (ring + nx) / 2; nr = np.c_[d[:, 1], -d[:, 0]] / np.maximum(L, 1e-6)[:, None]
            M.append(m); OUT.append(nr); OWN += [i] * n; LEN += L.tolist(); ED += range(k, k + n); k += n
    M = np.vstack(M); OUT = np.vstack(OUT); OWN = np.array(OWN); LEN = np.array(LEN); E = np.zeros(len(RP), np.uint8)
    top = b['z'] / 100. + b['eave'] / 100.; hid = np.zeros(len(M), bool)
    a, z = tree.query(S.points(M + OUT * .45), predicate='within'); ok = (OWN[a] != z) & (top[z] > top[OWN[a]] - 1.2); hid[a[ok]] = True
    q = S.points(M + OUT * 1.0); near = rt.nearest(q); RG = np.array(roads, object)[near]; dr = S.distance(q, RG); foot = S.get_coordinates(S.line_interpolate_point(RG, S.line_locate_point(RG, q))); v = foot - M; face = (v * OUT).sum(1) / np.maximum(np.hypot(*v.T), .1)
    score = np.where(hid | (LEN < 3), -1, face * np.minimum(LEN, 14) / (4 + dr)); E[np.array(ED)[hid]] |= 1; front = {}
    for j in np.argsort(-score):
        i = OWN[j]
        if score[j] <= 0 or i in front and (face[j] < .8 or dr[j] > 14): continue
        front.setdefault(i, []).append(j); E[ED[j]] |= 2
    print('stěn', len(M), 'zakrytých', int(hid.sum()), 'uličních', int((E & 2 > 0).sum()))

    # obchody a podniky na nejbližší uliční stěně
    names, shops = {}, []; WL = S.linestrings(np.stack([M - np.c_[-OUT[:, 1], OUT[:, 0]] * LEN[:, None] / 2, M + np.c_[-OUT[:, 1], OUT[:, 0]] * LEN[:, None] / 2], 1)); good = np.where(~hid & (LEN > 2.5))[0]; wt = S.STRtree(WL[good])
    furn = load('furn'); KIND = dict(restaurant=1, pub=1, bar=1, cafe=2, fast_food=2, pharmacy=3, bank=4)
    for e in furn + [dict(type='node', tags=t, lon=None, p=C[i]) for i, t in enumerate(tag) if t.get('name') and (t.get('shop') or t.get('amenity') in KIND)]:
        t = e.get('tags', {}); k = KIND.get(t.get('amenity')) or (0 if t.get('shop') not in (None, 'vacant') else None); n = t.get('brand') or t.get('name')
        if k is None or not n or len(n) > 34: continue
        p = np.array(e['p'] if e.get('lon', 0) is None else xy(e) if e['type'] == 'node' else xy(e.get('center') or e['geometry'][0]) if 'center' in e or 'geometry' in e else (1e9, 0))
        if abs(p[0]) > 5000: continue
        c_ = wt.query(Point(p), predicate='dwithin', distance=26)
        if not len(c_): continue
        c_ = good[c_]; s = S.distance(WL[c_], Point(p)) + np.where(E[np.array(ED)[c_]] & 2, 0, 9); j = c_[s.argmin()]; t0 = float(np.dot(p - M[j], [-OUT[j, 1], OUT[j, 0]]) + LEN[j] / 2)
        shops.append([int(OWN[j]), int(ED[j] - first[OWN[j]]), round(min(max(t0, 1.6), max(1.6, LEN[j] - 1.6)), 1), names.setdefault(n, len(names)), k, hours(t.get('opening_hours'))])
    seen = {}; shops = [seen.setdefault((s[0], s[1], round(s[2] / 4)), s) for s in shops if (s[0], s[1], round(s[2] / 4)) not in seen]
    print('obchodů a podniků', len(shops), 's otevírací dobou', sum(s[5] is not None for s in shops))
    f = collections.defaultdict(list); lines = []
    road = load('road')
    for e in furn:
        t = e.get('tags', {}); k = t.get('amenity') or t.get('man_made') or ''
        if e['type'] == 'node' and k in ('bench', 'waste_basket', 'post_box', 'bicycle_parking', 'street_cabinet', 'flagpole', 'planter'):
            p = xy(e); h = t.get('direction', ''); f[k].append([round(p[0], 1), round(p[1], 1), int(float(h)) if re.fullmatch(r'\d+(\.\d+)?', h) else -1])
        w = t.get('barrier')
        if e['type'] == 'way' and w in ('fence', 'wall', 'hedge', 'retaining_wall') and 'geometry' in e:
            g = LineString([xy(p) for p in e['geometry']]).simplify(.15); ht = re.match(r'\d+(\.\d+)?', t.get('height', ''))
            if w == 'fence' and t.get('fence_type') == 'railing': lines.append([4, round(min(float(ht[0]), 1.4), 1) if ht else 1.1, np.round(np.array(g.coords), 1).ravel().tolist()]); continue
            lines.append([('fence', 'wall', 'hedge', 'retaining_wall').index(w), round(min(float(ht[0]), 3.5), 1) if ht else [1.5, 1.7, 1.3, .7][('fence', 'wall', 'hedge', 'retaining_wall').index(w)], np.round(np.array(g.coords), 1).ravel().tolist()])
    print({k: len(v) for k, v in f.items()}, 'plotů', len(lines))
    # dlážděné plochy a náměstí do zeleného kanálu masky vody
    from PIL import Image, ImageDraw
    w = Image.open(D + 'water.png').split()[0]; m = Image.new('L', w.size); dr = ImageDraw.Draw(m); X0, X1, Y0, Y1 = json.load(open(D + 'city.json'))['bounds']; n = 0
    sq = [[(-29, 40), (39, 29), (80, 22), (59, -82), (-21, -70), (-46, -66)]]   # náměstí Přemysla Otakara II. nemá v OSM plochu, obrys tvoří okolní ulice
    for e in load('road'):
        t = e.get('tags', {}); g = e.get('geometry') or []
        if t.get('highway') == 'pedestrian' and len(g) > 4 and g[0] == g[-1] and t.get('surface') in ('sett', 'paving_stones', 'cobblestone', 'unhewn_cobblestone'): sq.append([xy(p) for p in g])
    for p in sq: dr.polygon([((x - X0) / (X1 - X0) * w.width, (Y1 - y) / (Y1 - Y0) * w.height) for x, y in p], fill=255); n += 1
    Image.merge('RGB', (w, m, Image.new('L', w.size))).save(D + 'water.png', optimize=True); print('dlážděných ploch', n)
    # přístřešky (nástupiště, čerpací stanice): střecha na sloupech místo plného domu
    can = []
    for i, t in enumerate(tag):
        if t.get('building') not in ('roof', 'carport', 'canopy') or H[i] < 2.2 or area[i] < 12: continue
        c = list(P[i].minimum_rotated_rectangle.exterior.coords); a, b_, d = c[0], c[1], c[3]
        if math.dist(a, b_) < math.dist(a, d): b_, d = d, b_
        L, W = math.dist(a, b_), math.dist(a, d); n = max(2, round(L / 8)); q = []
        for u in range(n):
            for v in ([.5] if W < 7 else [.12, .88]):
                s = (u + .5) / n; x, y = a[0] + (b_[0] - a[0]) * s + (d[0] - a[0]) * v, a[1] + (b_[1] - a[1]) * s + (d[1] - a[1]) * v
                if P[i].contains(Point(x, y)): q += [round(float(x), 1), round(float(y), 1)]
        can.append([i, q])
    print('přístřešků', len(can)); out = b''; bins = {}
    for k, a in dict(fc=fc.astype('<u4'), st=(st | (b['st'] & 240)).astype('u1'), lv=lv.astype('u1'), we=E).items():
        bins[k] = [len(out), {'<u4': 'u4', '|u1': 'u1'}[a.dtype.str], len(a)]; out += a.tobytes()
    open(D + 'detail.bin', 'wb').write(out); json.dump(dict(bins=bins, names=list(names), shops=shops, furn=f, barriers=lines, canopies=can), open(D + 'detail.json', 'w'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__': main()
