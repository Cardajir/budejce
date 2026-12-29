"""Druh podniku z OpenStreetMap k obchodům v detail.json (spouštět po build_detail.py).
Zapíše web/data/shops.json: n = počet obchodů, k = písmeno druhu pro každý obchod v pořadí detail.json (a = 0).
Použití: build_shops.py [složka dat] [složka OSM] [výstup]"""
import collections, json, math, os, sys
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '../web/data')
Q = sys.argv[2] if len(sys.argv) > 2 else '/tmp/osm'; OUT = sys.argv[3] if len(sys.argv) > 3 else D + '/shops.json'
KINDS = ['obchod', 'restaurace', 'kavárna', 'lékárna', 'banka', 'pekárna', 'oděvy', 'knihy', 'bufet', 'kadeřnictví', 'elektro', 'potraviny', 'šperky a optika']
MAP = {'restaurant pub bar': 1, 'cafe coffee tea ice_cream': 2, 'pharmacy chemist herbalist medical_supply cosmetics perfumery health_food nutrition_supplements': 3, 'bank travel_agency money_lender estate_agent bookmaker copyshop pawnbroker insurance funeral_directors': 4,
       'bakery pastry chocolate confectionery': 5, 'clothes shoes fashion_accessories boutique leather bag tailor second_hand charity baby_goods sports outdoor fabric household_linen sewing': 6, 'books stationery newsagent antiques art games music': 7,
       'fast_food': 8, 'hairdresser beauty massage tattoo': 9, 'electronics computer mobile_phone electrical radiotechnics photo lighting vacuum_cleaner repair hifi': 10,
       'supermarket convenience butcher deli greengrocer wine alcohol beverages cheese dairy seafood tobacco general': 11, 'jewelry optician watches': 12}
KM = {w: k for s, k in MAP.items() for w in s.split()}
xy = lambda g: ((g['lon'] - 14.4741) * 111320 * math.cos(math.radians(48.97475)), (g['lat'] - 48.97475) * 111200)
P = collections.defaultdict(list)
for f in ('furn', 'bld'):
    for e in json.load(open(f'{Q}/{f}.json'))['elements']:
        t = e.get('tags') or {}; n = t.get('brand') or t.get('name'); a = t.get('amenity'); s = t.get('shop')
        k = KM.get(a) if a in KM else KM.get(s, 0) if s not in (None, 'vacant') else None
        if not n or k is None: continue
        g = e if 'lat' in e else e.get('center') or (e.get('geometry') or [None])[0]
        if g: P[n].append((xy(g), k))
d = json.load(open(D + '/detail.json')); m = json.load(open(D + '/city.json'))['bins']['buildings']['c'] if os.path.exists(D + '/city.json') else None
import array
raw = open(D + '/buildings.bin', 'rb').read(); C = array.array('i'); assert m[1].endswith('i4'), m; C.frombytes(raw[m[0]:m[0] + 4 * m[2]])
out = []; miss = 0
for i, e, t, n, k, h in d['shops']:
    c = P.get(d['names'][n]); x, y = C[i * 2] / 100, C[i * 2 + 1] / 100
    if not c: miss += 1; out.append(k); continue
    out.append(min(c, key=lambda q: math.hypot(q[0][0] - x, q[0][1] - y))[1])
json.dump(dict(n=len(out), k=''.join(chr(97 + k) for k in out)), open(OUT, 'w'), separators=(',', ':'))
print('obchodů', len(out), 'bez druhu', miss, {KINDS[k]: v for k, v in sorted(collections.Counter(out).items())})
