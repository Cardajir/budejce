"""Vlaky: roční řád z CIS JŘ (portal.cisjr.cz/pub/draha/celostatni/szdc, zprávy CZPTTCIS) a koleje z OSM (/tmp/osm/rail.json).

Stáhne roční soubor, vybere vlaky projíždějící Budějovicemi, odečte zrušené dny a každému najde cestu po kolejích.
Výstup: web/data/trains.json"""
import collections, datetime, glob, heapq, io, json, math, os, re, subprocess, zipfile
import xml.etree.ElementTree as ET

YEAR = 2027; START = datetime.date(2026, 12, 13); URL = f'https://portal.cisjr.cz/pub/draha/celostatni/szdc/{YEAR}/'; TMP = '/tmp/gvd/'
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../web/data/trains.json')
LON0, LAT0 = 14.4741, 48.97475; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111200.
xy = lambda p: ((p['lon'] - LON0) * KX, (p['lat'] - LAT0) * KY)
CB = 'České Budějovice'; HALT = {'České Budějovice severní zastávka': 'N', 'České Budějovice jižní zastávka': 'S', 'Nové Hodějovice': 'H'}
CAT = {'84': 'Os', '122': 'Sp', '157': 'R', '69': 'Ex', '63': 'IC', '50': 'EC', '70': 'EN', '94': 'SC'}; RU = {'1154': 'České dráhy', '3288': 'GW Train Regio'}

def get(name):
    f = TMP + name; os.makedirs(TMP, exist_ok=True)
    if not os.path.exists(f): subprocess.run(['curl', '-sf', '-m', '300', '-o', f, URL + name], check=True)
    return f

def cancels(cores):
    """Zrušené dny vlaků v měsíčních složkách: jádro označení vlaku → množina dnů."""
    out = collections.defaultdict(set); idx = subprocess.run(['curl', '-s', '-m', '60', URL], capture_output=True, text=True).stdout
    for month in sorted(set(re.findall(r'/(\d{4}-\d\d)/', idx))):
        l = subprocess.run(['curl', '-s', '-m', '60', URL + month + '/'], capture_output=True, text=True).stdout
        for f in set(re.findall(r'/(cancel_[^"/]+\.xml\.zip)"', l)):
            c = re.search(r'PA_0054_([^_]+)_', f)[1]
            if c in cores:
                b = subprocess.run(['curl', '-s', '-m', '60', URL + month + '/' + f], capture_output=True).stdout
                try: t = zipfile.ZipFile(io.BytesIO(b)).read(zipfile.ZipFile(io.BytesIO(b)).namelist()[0])
                except zipfile.BadZipFile:
                    import gzip; t = gzip.decompress(b)
                out[c] |= days(ET.fromstring(t))
    return out

def days(root):
    s = root.find('.//PlannedCalendar/ValidityPeriod/StartDateTime'); b = root.find('.//PlannedCalendar/BitmapDays')
    if s is None or b is None: return set()
    d = (datetime.date.fromisoformat(s.text[:10]) - START).days; return {d + i for i, v in enumerate(b.text.strip()) if v == '1'}

def trains():
    z = zipfile.ZipFile(get(f'JR{YEAR}.ZIP')); T = []
    for n in z.namelist():
        b = z.read(n)
        if (CB + '<').encode() not in b: continue
        r = ET.fromstring(b); L = r.findall('.//CZPTTLocation'); nm = [l.findtext('Location/PrimaryLocationName') for l in L]; i = nm.index(CB); st = L[i]
        def tm(l, q):
            for t in l.findall('.//Timing'):
                if t.get('TimingQualifierCode') == q: return int(t.findtext('Time')[:2]) * 3600 + int(t.findtext('Time')[3:5]) * 60 + int(t.findtext('Time')[6:8]) + 86400 * int(t.findtext('Offset') or 0)
        stops = lambda l: any((a.text or '').strip() == '0001' for a in l.findall('.//TrainActivityType')); P = []
        for l, q in zip(L, nm):
            if q == CB or q in HALT: P.append([HALT.get(q, 'B'), tm(l, 'ALA') if tm(l, 'ALA') is not None else tm(l, 'ALD'), tm(l, 'ALD') if tm(l, 'ALD') is not None else tm(l, 'ALA'), int(stops(l) or q == CB)])
        name = next((p.findtext('Value') for p in r.iter('NetworkSpecificParameter') if p.findtext('Name') == 'CZTrainName'), '')
        core = next(c.findtext('Core') for c in r.iter('PlannedTransportIdentifiers') if c.findtext('ObjectType') == 'PA')
        pub = [q for l, q in zip(L, nm) if stops(l)] or nm  # bez soupravových jízd do depa
        T.append(dict(core=core, num=st.findtext('OperationalTrainNumber'), cat=CAT.get(st.findtext('CommercialTrafficType'), 'Vlak'), name=name, a=pub[0], b=pub[-1], ru=RU.get(st.findtext('ResponsibleRU'), ''), track=next((s.text for s in st.iter('LocationSubsidiaryCode')), '1'), P=P, days=days(r)))
    return T

def tracks():
    """Orientovaný graf kolejí. Výhybkou se dá projet jen přímo nebo do odbočky, ne ostrým obratem."""
    e = json.load(open('/tmp/osm/rail.json'))['elements']; P = {}; adj = collections.defaultdict(list); ref = collections.defaultdict(list)
    for w in e:
        t = w.get('tags', {})
        if w['type'] != 'way' or t.get('railway') != 'rail': continue
        for n, g in zip(w['nodes'], w['geometry']): P[n] = xy(g)
        c = 1. if t.get('usage') in ('main', 'branch') and not t.get('service') else 1.5
        for a, b in zip(w['nodes'], w['nodes'][1:]): L = math.dist(P[a], P[b]); adj[a].append((b, L, c)); adj[b].append((a, L, c))
        if 'railway:track_ref' in t: ref[t['railway:track_ref']].append(w['nodes'])
    return P, adj, ref

def route(P, adj, start, goal):
    """Nejkratší cesta z uzlu start (první krok podle směru) do cíle bez obratu."""
    H = []; best = {}; prev = {}
    for b, L, c in adj[start]: heapq.heappush(H, (L * c, start, b, None))
    while H:
        d, a, b, p = heapq.heappop(H)
        if (a, b) in best: continue
        best[a, b] = d; prev[a, b] = p
        if goal(b):
            o = [b]; q = (a, b)
            while q: o.append(q[0]); q = prev[q]
            return o[::-1], d
        u = (P[b][0] - P[a][0], P[b][1] - P[a][1]); lu = math.hypot(*u) or 1
        for n, L, c in adj[b]:
            v = (P[n][0] - P[b][0], P[n][1] - P[b][1]); lv = math.hypot(*v) or 1
            if n != a and (u[0] * v[0] + u[1] * v[1]) / lu / lv > .8: heapq.heappush(H, (d + L * c, b, n, (a, b)))
    return None, 1e9

def main():
    T = trains(); C = cancels({t['core'] for t in T}); print('vlaků', len(T), 'se zrušenými dny', {k: len(v) for k, v in C.items()})
    P, adj, ref = tracks(); mid = (1067, -51); near = lambda p, r=9: (lambda n: math.dist(P[n], p) < r)
    def anchor(track):
        ns = [n for w in ref.get(track, []) for n in w if P[n][1] < 330 and P[n][0] > 900]
        if not ns: return None
        return min(ns, key=lambda n: abs(P[n][1] - mid[1]))
    # cíle na okrajích mapy; na dvoukolejné trati se jezdí vpravo
    ends = [n for n in P if len(adj[n]) == 1]; far = lambda f: [n for n in P if f(P[n])]
    N_out, N_in = [(394, 2196)], [(389, 2195)]; paths = {}; cache = {}
    def leg(track, side, out):
        """Cesta od středu nástupiště ven na danou stranu; příjezd je tatáž úloha obráceně."""
        k = (track, side, out)
        if k in cache: return cache[k]
        a = anchor(track) or anchor('7'); via = {'N': (394, 2196) if out else (389, 2195), 'S': (92, -1726), 'H': (1807, -2547)}[side]; vn = min(P, key=lambda n: math.dist(P[n], via))
        r1, d = route(P, adj, a, lambda n: n == vn)
        if not r1: r1, d = route(P, adj, a, near(via, 14))
        if not r1: print('bez cesty', k); cache[k] = None; return None
        # pokračování za zastávku k okraji mapy
        g = {'N': lambda n: P[n][1] > 4250, 'S': lambda n: P[n][1] < -4000 or P[n][0] < -3500, 'H': lambda n: P[n][1] < -3900 or P[n][0] > 3500}[side]; H = []; best = {}; prev = {}
        u0 = (r1[-2], r1[-1]); H = [(0., *u0, None)]; end = None; last = u0
        while H:
            d, x, y, p = heapq.heappop(H)
            if (x, y) in best: continue
            best[x, y] = d; prev[x, y] = p; last = (x, y) if d > best.get(last, 0) else last
            if g(y): end = (x, y); break
            u = (P[y][0] - P[x][0], P[y][1] - P[x][1]); lu = math.hypot(*u) or 1
            for n, L, c in adj[y]:
                v = (P[n][0] - P[y][0], P[n][1] - P[y][1]); lv = math.hypot(*v) or 1
                if n != x and (u[0] * v[0] + u[1] * v[1]) / lu / lv > .8: heapq.heappush(H, (d + L * c * (1 if c == 1 else 3), y, n, (x, y)))
        q = end or last; o = []
        while q and q != u0: o.append(q[1]); q = prev[q]
        pts = [P[n] for n in r1 + o[::-1]]; L = [0.]
        for p, q in zip(pts, pts[1:]): L.append(L[-1] + math.dist(p, q))
        h = L[len(r1) - 1]; cache[k] = (pts, h, L[-1]); print(k, 'zastávka', round(h), 'm, okraj', round(L[-1]), 'm', tuple(round(v) for v in pts[-1])); return cache[k]
    out = []; PT = []; pix = {}; cal = {}; stat = {}
    def stub(track, side):
        # kusá kolej: jen rovně podél nástupiště, vlak dál nejede
        a = anchor(track); s = 1 if side == 'N' else -1; o = [P[a]]; x, y = None, a
        while sum(math.dist(p, q) for p, q in zip(o, o[1:])) < 220:
            c = [(n, (P[n][1] - P[y][1]) * s / (L or 1)) for n, L, _ in adj[y] if n != x]
            if not c or max(v for _, v in c) < .3 if x is None else not c: break
            n = max(c, key=lambda v: v[1])[0]; x, y = y, n; o.append(P[n])
        L = sum(math.dist(p, q) for p, q in zip(o, o[1:])); print('kusá', track, side, round(L)); return o, L, L
    def path(track, sa, sb):
        k = (track, sa, sb)
        if k not in pix:
            A, B = leg(track, sa, False) or stub(track, sa), leg(track, sb, True) or stub(track, sb); pts = A[0][::-1] + B[0][1:]; L = [0.]
            for p, q in zip(pts, pts[1:]): L.append(L[-1] + math.dist(p, q))
            # střed soupravy stojí uprostřed nástupišť
            best = min((math.dist((a[0] + (b[0] - a[0]) * f / 20, a[1] + (b[1] - a[1]) * f / 20), (1086, -104)), l + math.dist(a, b) * f / 20) for a, b, l in zip(pts, pts[1:], L) for f in range(21))[1]
            if A[2] < 100: best = 72  # u zarážky stojí celá souprava ještě na koleji
            if B[2] < 100: best = L[-1] - 72
            pix[k] = len(PT); PT.append([round(v, 1) for p in pts for v in p]); stat[k] = (best, A[2] - A[1], A[2] + B[1])
        return pix[k], *stat[k]
    def add(t, sa, sb, P, arr, dep):
        n, d0, da, db = path(t['track'], sa, sb); at = []
        for s, ta, td, stop in P: at.append([round(d0 if s == 'B' else da if s == sa else db), ta, td, stop])
        D = t['days'] - C.get(t['core'], set()); bits = ''.join(str(int(q in D)) for q in range(364)); hx = ''.join(f'{int(bits[q:q + 4][::-1], 2):x}' for q in range(0, 364, 4))
        out.append([t['num'], t['cat'], t['name'], t['a'], t['b'], t['ru'], t['track'], cal.setdefault(hx, len(cal)), n, at, [p[0] for p in P].index('B'), int(arr), int(dep)])
    other = lambda s: 'S' if s == 'N' else 'N'
    for t in T:
        i = [p[0] for p in t['P']].index('B'); sa = next((p[0] for p in t['P'][:i][::-1]), None); sb = next((p[0] for p in t['P'][i + 1:]), None)
        if not sa and not sb: print('vynechán', t['num'], t['a'], t['b']); continue
        # vlak, který v Budějovicích mění směr jízdy, se kreslí jako příjezd a odjezd
        if sa and sb and (sa == sb or 'N' not in (sa, sb)):
            P = t['P']; B = P[i]; add(t, sa, 'N' if sa != 'N' else 'S', [p for p in P[:i] if p[0] == sa] + [['B', B[1], B[1] + 60, 1]], True, False); add(t, 'N' if sb != 'N' else 'S', sb, [['B', B[2] - 60, B[2], 1]] + [p for p in P[i + 1:] if p[0] == sb], False, True); continue
        add(t, sa or other(sb), sb or other(sa), [p for j, p in enumerate(t['P']) if p[0] in ('B', sa if j < i else sb)], bool(sa), bool(sb))
    wire = []
    for w in json.load(open('/tmp/osm/rail.json'))['elements']:
        t = w.get('tags', {})
        if w['type'] == 'way' and t.get('railway') == 'rail' and t.get('electrified') == 'contact_line': wire.append([int(t.get('usage') in ('main', 'branch') and not t.get('service')), [round(v, 1) for g in w['geometry'] for v in xy(g)]])
    json.dump(dict(source='CIS JŘ, roční jízdní řád vlaků 2027', start=START.isoformat(), cal=list(cal), wire=wire, paths=PT, trains=out), open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('uloženo', len(out), 'vlaků,', len(PT), 'tras', os.path.getsize(OUT) >> 10, 'kB'); w = (datetime.date(2026, 12, 28) - START).days; print('v pondělí 28. 12.', sum(int(list(cal)[t[7]][w >> 2], 16) >> (w & 3) & 1 for t in out))

if __name__ == '__main__': main()
