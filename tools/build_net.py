"""Z OSM (/tmp/osm) a jízdních řádů (tools/mhd.json) připraví dopravní síť: ulice, nástupiště a trasy linek MHD.

Každá zastávka má v OSM nástupiště zvlášť pro každý směr. Trasa se hledá po orientovaných úsecích ulic,
vozidlo smí zastavit jen u nástupiště po své pravé ruce a neotáčí se uprostřed ulice."""
import collections, json, math, os, re
import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__)); OSM = '/tmp/osm/'; OUT = os.path.join(HERE, '../web/data/')
LON0, LAT0 = 14.4741, 48.97475; KX = 111320 * math.cos(math.radians(LAT0)); KY = 111200.
X0, X1, Y0, Y1 = -5000., 4600., -4400., 4400.
B36 = '0123456789abcdefghijklmnopqrstuvwxyz'
CLASS = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'service', 'pedestrian']
FACT = dict(motorway=1., trunk=.9, primary=.9, secondary=.9, tertiary=.95, residential=1.2, unclassified=1.1, living_street=1.6, service=1.6, pedestrian=3.)

def load(n): return json.load(open(OSM + n + '.json'))['elements']
def xy(p): return ((p['lon'] - LON0) * KX, (p['lat'] - LAT0) * KY)
def norm(s): return re.sub(r'[^a-zá-ž0-9]', '', s.lower().replace('české budějovice', '').replace('nám.', 'náměstí').replace('obch.', 'obchodní').replace('rozc.', 'rozcestí').replace('–', '-'))
def inside(p, m=0): return X0 + m < p[0] < X1 - m and Y0 + m < p[1] < Y1 - m

def cls(t):
    h = t.get('highway', '').replace('_link', '')
    return h if h in FACT else None

def oneway(t):
    o = t.get('oneway')
    if o == '-1': return -1
    if o in ('yes', 'true', '1') or t.get('junction') in ('roundabout', 'circular') or t.get('highway') == 'motorway' and o != 'no': return 1
    return 0

def graph(ways, routed):
    """Orientované úseky: a, b (indexy uzlů), cena, délka, protisměr."""
    ids, P, E = {}, [], []
    for w in ways:
        t = w['tags']; c = cls(t)
        if not c or t.get('area') == 'yes' or 'geometry' not in w: continue
        bus = t.get('bus') in ('yes', 'designated') or t.get('psv') in ('yes', 'designated') or w['id'] in routed
        shut = [t.get(k) for k in ('motor_vehicle', 'vehicle', 'access')]
        if not bus and (any(x in ('no', 'private') for x in shut) or c == 'pedestrian'): continue
        o = oneway(t); contra = t.get('oneway:bus') == 'no' or t.get('oneway:psv') == 'no' or 'opposite_lane' in (t.get('busway'), t.get('busway:left'))
        f = FACT[c] * (.45 if w['id'] in routed else 1.)
        g = [xy(p) for p in w['geometry']]
        for n, p in zip(w['nodes'], g):
            if n not in ids: ids[n] = len(P); P.append(p)
        for (n, p), (m, q) in zip(zip(w['nodes'], g), zip(w['nodes'][1:], g[1:])):
            L = math.dist(p, q)
            if L < .01: continue
            for d in (1, -1):
                wrong = o == -d and not contra
                E.append((ids[n], ids[m], L * f * (14 if wrong else 1) + (80 if wrong else 0), L, wrong, w['id']) if d == 1 else (ids[m], ids[n], L * f * (14 if wrong else 1) + (80 if wrong else 0), L, wrong, w['id']))
    return ids, np.array(P), E

def turns(P, E):
    """Graf úsek → navazující úsek. Otočení na místě je dovolené jen na slepém konci."""
    out = collections.defaultdict(list)
    for i, e in enumerate(E): out[e[0]].append(i)
    I, J, C = [], [], []
    for i, e in enumerate(E):
        nx = out[e[1]]; u = P[e[1]] - P[e[0]]; u = u / (np.hypot(*u) or 1)
        dead = all(E[j][1] == e[0] for j in nx)
        for j in nx:
            f = E[j]; v = P[f[1]] - P[f[0]]; v = v / (np.hypot(*v) or 1); dot = float(u @ v)
            back = f[1] == e[0]
            I.append(i); J.append(j); C.append(f[2] + (25 if back and dead else 900 if back else 0) + (60 if dot < -.7 and not back else 8 * max(0, .7 - dot)) + .001)
    return csr_matrix((C, (I, J)), shape=(len(E),) * 2)

def main():
    road = load('road'); ways = [w for w in road if w['type'] == 'way']; rel = load('routes'); st = load('stops')
    rel = [r for r in rel if 'Dopravní podnik' in r['tags'].get('operator', '')]
    routed = {m['ref'] for r in rel for m in r['members'] if m['type'] == 'way' and not m['role'].startswith(('platform', 'stop'))}
    ids, P, E = graph(ways, routed); G = turns(P, E); print('úseků', len(E), 'odbočení', G.nnz)
    lane_off = {}   # odsazení pravého jízdního pruhu od osy ulice
    for w in ways:
        t = w['tags']; c = cls(t); o = oneway(t); n = int(num(t.get('lanes'), 1 if o and c not in ('motorway', 'trunk') else 2))
        lane_off[w['id']] = (n - 1) / 2 * 3.1 if o else 1.3 if c in ('service', 'pedestrian', 'living_street') else max(.5, n // 2 - .5) * 3.1
    A = P[[e[0] for e in E]]; B = P[[e[1] for e in E]]; D = B - A; LL = np.hypot(*D.T)
    # vzorky po 5 m pro rychlé hledání úseků kolem nástupiště
    smp, own = [], []
    for i in range(len(E)):
        n = int(LL[i] // 5) + 1
        for k in range(n + 1): smp.append(A[i] + D[i] * k / n); own.append(i)
    kt = cKDTree(np.array(smp)); own = np.array(own)

    plat = []  # název, x, y, tagy, osm id
    used = {m['ref'] for r in rel for m in r['members'] if m['role'].startswith('platform')}
    for s in st:
        t = s['tags']
        if t.get('public_transport') == 'stop_position' or t.get('public_transport') == 'station': continue
        n = t.get('name') or t.get('official_name')
        if not n: continue
        p = xy(s if s['type'] == 'node' else s['center'])
        plat.append(dict(n=n, p=p, t=t, id=s['id'], used=s['id'] in used))
    pos = [(t.get('name', ''), np.array(xy(s)), s['id']) for s in st for t in [s['tags']] if t.get('public_transport') == 'stop_position']
    # zastávka bez nástupiště: použije se místo zastavení na vozovce
    have = {norm(q['n']) for q in plat}
    for n, p, i in pos:
        if n and norm(n) not in have: plat.append(dict(n=n, p=tuple(p), t={}, id=i, used=True))
    byname = collections.defaultdict(list)
    for k, q in enumerate(plat):
        p = np.array(q['p']); best = {}
        near = [sp for n, sp, _ in pos if norm(n) == norm(q['n']) and np.hypot(*(sp - p)) < 45]
        for i in {own[z] for z in kt.query_ball_point(p, 28)}:
            if E[i][4]: continue
            f = float(np.clip((p - A[i]) @ D[i] / LL[i] ** 2, 0, 1)); c = A[i] + D[i] * f; d = p - c; dist = float(np.hypot(*d))
            side = (D[i][0] * d[1] - D[i][1] * d[0]) / LL[i]   # kladné = vlevo od směru jízdy
            if dist > 1.6 and side > -.3 * dist: continue
            sc = dist + (0 if E[i][5] in routed else 14) + min([8.] + [float(np.hypot(*(s - c))) * .15 for s in near])
            best[i] = (sc, f)
        q['e'] = sorted(((v[0], int(i), v[1]) for i, v in best.items()))[:3]
        if q['e']: byname[norm(q['n'])].append(k)
    print('nástupišť', len(plat), 'bez ulice:', [q['n'] for q in plat if not q['e'] and inside(q['p'])][:12])

    mh = json.load(open(os.path.join(HERE, 'mhd.json'))); keys = sorted(byname)
    def find(n):
        k = norm(n)
        if k in byname: return byname[k]
        z = [q for q in keys if len(k) > 5 and (q.endswith(k) or k.endswith(q) and len(q) > 5)]
        return byname[z[0]] if z else []
    # nástupiště, která u dané linky uvádí i trasa v OSM
    lineplat = collections.defaultdict(set); spos = {i: (n, tuple(p)) for n, p, i in pos}
    stopways = collections.defaultdict(set)
    for w in ways:
        for n in w['nodes']:
            if n in spos: stopways[n].add(w['id'])
    for r in rel:
        for m in r['members']:
            if m['role'].startswith('platform'): lineplat[r['tags'].get('ref')].add(m['ref'])
            elif m['role'].startswith('stop') and m['ref'] in spos:
                n, c = spos[m['ref']]; z = [(math.dist(q['p'], c), q['id']) for q in plat if norm(q['n']) == norm(n) and any(abs(E[e][5]) in stopways[m['ref']] for _, e, _ in q['e'])]
                if z and min(z)[0] < 45: lineplat[r['tags'].get('ref')].add(min(z)[1]); q = next(q for q in plat if q['id'] == min(z)[1]); q['used'] = True
    cache = {}
    def tree(e):
        if e not in cache:
            d, p = dijkstra(G, indices=e, return_predecessors=True, limit=16000); cache[e] = (d.astype(np.float32), p.astype(np.int32))
        return cache[e]
    out = []; miss = set(); chosen = {}; hit = tot = 0; report = []; speed = []
    pats = sorted(mh['patterns'], key=lambda p: p['stops'])
    for pt in pats:
        cand = []
        for n in pt['stops']:
            c = [k for k in find(n) if inside(plat[k]['p'], 40)]
            if not find(n): miss.add(n)
            cand.append(c)
        ix = [i for i, c in enumerate(cand) if c]
        if len(ix) < 2: continue
        S = [[(k, sc, e, f) for k in cand[i] for sc, e, f in plat[k]['e']] for i in ix]
        own_ = lineplat.get(pt['line'], set())
        pen = lambda s: s[1] * 3 + (0 if not own_ or plat[s[0]]['id'] in own_ else 150) + (0 if plat[s[0]]['used'] else 120)
        cost = [[(pen(s), -1) for s in S[0]]]
        for a, b in zip(S, S[1:]):
            T = [tree(s[2])[0] for s in a]; row = []
            for s in b:
                best = (1e18, -1)
                for i, q in enumerate(a):
                    if q[2] == s[2] and s[3] > q[3]: d = (s[3] - q[3]) * LL[s[2]]
                    else: d = T[i][s[2]] + (1 - q[3]) * LL[q[2]] - (1 - s[3]) * LL[s[2]]
                    if q[2] == s[2] and s[3] <= q[3]: d = 1e9
                    best = min(best, (cost[-1][i][0] + d, i))
                row.append((best[0] + pen(s), best[1]))
            cost.append(row)
        j = min(range(len(cost[-1])), key=lambda i: cost[-1][i][0])
        if not math.isfinite(cost[-1][j][0]) or cost[-1][j][0] > 1e8: report.append(('nespojitá', pt['line'], pt['stops'][0], pt['stops'][-1])); continue
        sel = [j]
        for k in range(len(cost) - 1, 0, -1): sel.append(cost[k][sel[-1]][1])
        sel = [S[k][i] for k, i in enumerate(sel[::-1])]
        co = [A[sel[0][2]] + D[sel[0][2]] * sel[0][3]]; wd = [lane_off[E[sel[0][2]][5]]]; dist = [0.]; L = 0.
        for a, b in zip(sel, sel[1:]):
            r = []
            if not (a[2] == b[2] and b[3] > a[3]):
                p = tree(a[2])[1]; n = b[2]
                while n != a[2]: r.append(n); n = p[n]
                r = [a[2]] + r[::-1]
            for e in r[:-1]:
                L += math.dist(co[-1], B[e]); co.append(B[e]); wd.append(lane_off[E[e][5]])
            wd[-1:] = [(wd[-1] + lane_off[E[b[2]][5]]) / 2] if len(wd) > 1 else wd[-1:]
            q = A[b[2]] + D[b[2]] * b[3]; L += math.dist(co[-1], q); co.append(q); wd.append(lane_off[E[b[2]][5]]); dist.append(L)
        for (k, *_), i in zip(sel, ix):
            chosen.setdefault((norm(pt['stops'][i])), set()).add(k)
            same = [m for m in own_ if any(plat[z]['id'] == m for z in cand[i])]
            if same: tot += 1; hit += plat[k]['id'] in same
        o = pt['off'][0]; speed += [(round((b - a) / max(1, o[j] - o[i]) * .06), pt['line'], pt['stops'][i], pt['stops'][j]) for a, b, i, j in zip(dist, dist[1:], ix, ix[1:])]
        out.append(dict(line=pt['line'], kind=pt['kind'], to=pt['stops'][-1], path=np.round(co, 1).ravel().tolist(), side=''.join(B36[min(35, round(v / .2))] for v in wd), stops=[[pt['stops'][i], round(d, 1), s[0]] for i, d, s in zip(ix, dist, sel)],
                        off=[[o[i] for i in ix] for o in pt['off']], trips=pt['trips']))
    print('tras', len(out), 'z', len(pats), report[:8]); print('bez polohy', sorted(miss)); print('nejrychlejší', sorted(speed, reverse=True)[:14])
    print(f'nástupiště shodné s trasou linky v OSM: {hit} z {tot}')
    # jen skutečně používaná nástupiště, přečíslovat
    use = sorted({s[2] for l in out for s in l['stops']}); re_ = {k: i for i, k in enumerate(use)}
    lines_at = collections.defaultdict(set)
    for l in out:
        for s in l['stops']: s[2] = re_[s[2]]; lines_at[s[2]].add(l['line'])
    PL = []
    for k in use:
        q = plat[k]; _, e, f = q['e'][0]; c = A[e] + D[e] * f; t = q['t']; h = math.atan2(D[e][1], D[e][0])
        PL.append([q['n'], round(q['p'][0], 1), round(q['p'][1], 1), round(h, 3), round(float(np.hypot(*(np.array(q['p']) - c))), 1), int(t.get('shelter') == 'yes') + 2 * int(t.get('departures_board') == 'realtime') + 4 * int(t.get('bench') == 'yes'), t.get('local_ref', '')])
    two = collections.Counter(norm(p[0]) for p in PL); print('nástupišť v provozu', len(PL), 'názvů', len(two), 'jen jedno nástupiště:', sum(v == 1 for v in two.values()))
    json.dump(dict(plat=plat, chosen={k: sorted(v) for k, v in chosen.items()}), open('/tmp/osm/dbg.json', 'w'), default=float)
    json.dump(dict(source=mh['source'], start=mh['start'], services=mh['services'], platforms=PL, lines=out), open(OUT + 'mhd.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    return ways, road, ids, P

SURF = dict(asphalt=0, paving_stones=1, sett=2, cobblestone=2, unhewn_cobblestone=2, concrete=3, gravel=4, fine_gravel=4, compacted=4, unpaved=4, ground=4, dirt=4)
# Sčítání dopravy 2020 (ŘSD), vozidel za 24 hodin; ostatní ulice mají odhad podle třídy silnice.
COUNTED = {'Na Dlouhé louce': 37899, 'Strakonická': 35784, 'Nádražní': 30650}
GUESS = dict(motorway=12500, trunk=22000, primary=20000, secondary=11000, tertiary=4500, unclassified=900, residential=450, living_street=150, service=60, pedestrian=0)

def num(v, d):
    m = re.match(r'\d+(\.\d+)?', v or ''); return float(m[0]) if m else d

def network(ways, road):
    lname, R, N = {}, [], {}
    line = collections.defaultdict(list)
    for w in ways:
        t = w['tags']; h = t.get('highway'); c = cls(t)
        if not c and h not in ('footway', 'path', 'cycleway', 'steps') or 'geometry' not in w or t.get('area') == 'yes': continue
        g = [xy(p) for p in w['geometry']]
        if not any(inside(p) for p in g): continue
        n = t.get('name'); k = -1
        if n and c: lname[n] = t.get('long_name') or lname.get(n) or n; k = N.setdefault(n, len(N)); line[n].append((g, c))
        if not c or t.get('tunnel') == 'yes' and h not in ('trunk', 'primary', 'secondary', 'tertiary', 'residential'): continue
        shut = any(t.get(q) in ('no', 'private') for q in ('access', 'vehicle', 'motor_vehicle'))
        sp = num(t.get('maxspeed'), dict(motorway=110, living_street=20, service=20, pedestrian=10).get(c, 50)); link = h.endswith('_link')
        sw = t.get('sidewalk') or ('both' if t.get('sidewalk:both') in ('yes', 'separate') else '')
        lanes = int(num(t.get('lanes'), 1 if link or c in ('service', 'living_street') or oneway(t) and c not in ('motorway', 'trunk') else 2))
        R.append([np.round(g, 1).ravel().tolist(), CLASS.index(c), k, oneway(t), int(sp), lanes, int(t.get('trolley_wire') == 'yes'), {'both': 3, 'left': 1, 'right': 2, 'separate': 3}.get(sw, 0),
                  SURF.get((t.get('surface') or 'asphalt').split(':')[0], 0), int(num(t.get('layer'), 1 if t.get('bridge') else 0)), int(shut), int(COUNTED.get(n, GUESS[c]) / (2 if oneway(t) and c in ('motorway', 'trunk', 'primary', 'secondary') else 1) * (.35 if link else 1))])
    names = [lname[n].replace('Ⅳ', 'IV') for n in N]
    # popisky: navázat úseky stejného jména a na rovné části dát jméno zhruba po 300 m
    L = []
    for n, gs in line.items():
        rank = min(CLASS.index(c) for _, c in gs); todo = [g for g, _ in gs]; chains = []
        key = lambda p: (round(p[0]), round(p[1]))
        while todo:
            ch = list(todo.pop()); grew = True
            while grew:
                grew = False
                for i, g in enumerate(todo):
                    for a in (g, g[::-1]):
                        if key(a[0]) == key(ch[-1]): ch += a[1:]
                        elif key(a[-1]) == key(ch[0]): ch = list(a[:-1]) + ch
                        else: continue
                        todo.pop(i); grew = True; break
                    if grew: break
            chains.append(np.array(ch))
        ln = [float(np.hypot(*np.diff(c, axis=0).T).sum()) for c in chains]; need = 5. + len(n) * 3.1; put = []
        for c, T in sorted(zip(chains, ln), key=lambda z: -z[1]):
            if T < 9 or (put and T < need): continue
            s = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]; at = lambda d: np.array([np.interp(d, s, c[:, 0]), np.interp(d, s, c[:, 1])])
            m = max(1, round(T / 320)); w = min(need, T)
            for i in range(m):
                best = None
                for d in np.linspace(w / 2, max(w / 2, T - w / 2), 1 + int(T // 12)):
                    if m > 1 and not (T * i / m - 1 <= d <= T * (i + 1) / m + 1): continue
                    a, b = at(max(0, d - w / 2)), at(min(T, d + w / 2)); q = np.hypot(*(b - a)) / w
                    v = q - abs(d - T * (i + .5) / m) / T * .2
                    if best is None or v > best[0]: best = (v, (a + b) / 2 * .4 + at(d) * .6, math.atan2(*(b - a)[::-1]))
                if best and inside(best[1], 20) and all(math.dist(best[1], q) > 120 for q in put):
                    put.append(best[1]); L.append([N[n], round(best[1][0], 1), round(best[1][1], 1), round(best[2], 3), rank])
    # řízené křižovatky, přechody, přednosti
    sig, cr, gw = [], [], []
    for e in road:
        if e['type'] != 'node': continue
        p = xy(e); h = e['tags'].get('highway'); q = [round(p[0], 1), round(p[1], 1)]
        if not inside(p): continue
        if h == 'traffic_signals' or h == 'crossing' and e['tags'].get('crossing') == 'traffic_signals': sig.append(q + [int(h == 'traffic_signals')])
        if h == 'crossing' and e['tags'].get('crossing') != 'unmarked' and e['tags'].get('crossing:markings') != 'no': cr.append(q)
        if h in ('give_way', 'stop'): gw.append(q)
    json.dump(dict(names=names, classes=CLASS, roads=R, labels=L, signals=sig, crossings=cr, giveway=gw), open(OUT + 'net.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print('ulic se jménem', len(names), 'popisků', len(L), 'bez popisku', len(names) - len({l[0] for l in L}), 'úseků', len(R), 'semaforů', len(sig), 'přechodů', len(cr), 'troleje', sum(r[6] for r in R))

if __name__ == '__main__':
    ways, road, _, _ = main(); network(ways, road)
    c = json.load(open(OUT + 'city.json')); c.pop('mhd', None); c.pop('stops', None)
    json.dump(c, open(OUT + 'city.json', 'w'), ensure_ascii=False, separators=(',', ':'))
