#!/usr/bin/env python3
"""Drobnosti dvorů, hřišť a zahrad -> web/data/yard.json. Vstup /tmp/osm (fetch_osm.sh) a hotová data domů, ulic a zeleně.

Skutečné je místo toho, co je v mapě: stanoviště odpadu, hřiště, sportoviště, sochy, tabule, rozcestníky a vedení na sloupech.
Odhad (klíče začínají e_): keře u paneláků, klepadla a sušáky, popelnice u rodinných domů a věci na zahradách.
Čísla jsou v decimetrech, úhly v setinách radiánu. Pouštět po build_cover.py."""
import json
import math
import re
from collections import defaultdict

import numpy as np
import shapely as S
from PIL import Image
from shapely.geometry import LineString, Point, Polygon

from build_detail import BRICKS, D, HOUSE, PANEL, load, xy

WIDTH = dict(motorway=9, trunk=8, primary=7.5, secondary=6.5, tertiary=5, unclassified=4, residential=4, living_street=3.6, service=2.6, track=1.8, pedestrian=2, footway=1.4, cycleway=1.7, path=1.1, steps=1.3)
rng = np.random.default_rng(7)
A = np.array


def main():
    c = json.load(open(D + 'city.json'))
    raw = open(D + 'buildings.bin', 'rb').read()
    b = {k: np.frombuffer(raw, '<' + t, n, o).astype(np.int64) for k, (o, t, n) in c['bins']['buildings'].items() if k in ('c', 'nr', 'rl', 'rp', 'base', 'eave')}
    raw = open(D + 'detail.bin', 'rb').read()
    d = {k: np.frombuffer(raw, '<' + t, n, o).astype(np.int64) for k, (o, t, n) in json.load(open(D + 'detail.json'))['bins'].items()}
    st, lv, we = d['st'] & 15, d['lv'], d['we']
    C, RP = b['c'].reshape(-1, 2) / 100, b['rp'].reshape(-1, 2) / 100
    P, ring, first = [], [], []
    r = o = 0
    for i in range(len(st)):
        rs = []
        first.append(o)
        for _ in range(b['nr'][i]):
            n = b['rl'][r]
            rs.append(RP[o:o + n] + C[i])
            o += n
            r += 1
        ring.append(rs[0])
        P.append(S.make_valid(Polygon(rs[0])))
    P = np.array(P, object)

    # co musí zůstat volné: domy, cesty, parkoviště, ploty
    roads, rw = [], []
    for e in load('road'):
        h = e.get('tags', {}).get('highway', '').replace('_link', '')
        if h in WIDTH and len(e.get('geometry') or []) > 1 and 'tunnel' not in e['tags']:
            roads.append(LineString([xy(p) for p in e['geometry']]))
            rw.append(WIDTH[h])
    rw = A(rw)
    roads = np.array(roads, object)
    furn = load('furn')
    park = [Polygon([xy(p) for p in e['geometry']]) for e in furn if e.get('tags', {}).get('amenity') == 'parking' and len(e.get('geometry') or []) > 3]
    bars = [LineString([xy(p) for p in e['geometry']]) for e in furn if e['type'] == 'way' and e.get('tags', {}).get('barrier') in ('fence', 'wall', 'hedge', 'retaining_wall') and len(e.get('geometry') or []) > 1]
    bt, rt = S.STRtree(P), S.STRtree(roads)
    jn = json.load(open(D + 'junctions.json'))   # plochy křižovatek a ostrůvky, jak se kreslí
    jn = [Polygon(np.cumsum(A(r).reshape(-1, 2), 0) / 10).buffer(0) for r in [p[0] for p in jn['patch']] + jn['isl'] if len(r) > 7]
    hardt = S.STRtree(np.r_[S.buffer(roads, rw), np.array(park, object), np.array(jn, object)])
    lt = S.STRtree(bars)
    o, t, n = c['bins']['trees']['p']   # kmeny stromů a mobiliář z mapy
    tr = np.frombuffer(open(D + 'trees.bin', 'rb').read(), '<' + t, n, o).reshape(-1, 2) / 100
    fu = [q[:2] for v in json.load(open(D + 'detail.json'))['furn'].values() for q in v]
    pt = S.STRtree(S.points(np.r_[tr, A(fu)]))
    mask = np.asarray(Image.open(D + 'water.png').convert('RGB'))
    x0, x1, y0, y1 = c['bounds']

    def px(p):
        p = np.atleast_2d(p)
        i = ((y1 - p[:, 1]) / (y1 - y0) * mask.shape[0]).astype(int).clip(0, mask.shape[0] - 1)
        j = ((p[:, 0] - x0) / (x1 - x0) * mask.shape[1]).astype(int).clip(0, mask.shape[1] - 1)
        return mask[i, j]

    def free(p, r, paved=False, fence=True):
        """které body mají kolem sebe r metrů volna"""
        p = np.atleast_2d(p)
        ok = (p[:, 0] > x0 + 30) & (p[:, 0] < x1 - 30) & (p[:, 1] > y0 + 30) & (p[:, 1] < y1 - 30) & (px(p)[:, 0] < 60)
        q = S.points(p)
        for t, use in ((bt, True), (hardt, not paved), (lt, fence)):
            if use:
                ok[np.unique(t.query(q, predicate='dwithin', distance=r)[0])] = False
        ok[np.unique(pt.query(q, predicate='dwithin', distance=r + .45)[0])] = False
        return ok

    def green(p):
        return px(p)[:, 1] < 100

    def along(p):
        """směr nejbližší cesty, vzdálenost k ní a směr k ní"""
        q = Point(p)
        g = roads[rt.nearest(q)]
        s = g.project(q)
        a, e, f = g.interpolate(max(0, s - .5)), g.interpolate(min(g.length, s + .5)), g.interpolate(s)
        v = A([f.x - p[0], f.y - p[1]])
        n = np.hypot(*v)
        return math.atan2(e.y - a.y, e.x - a.x), n, v / max(n, .01)

    out = defaultdict(list)
    n10 = lambda *v: [round(float(x) * 10) for x in v]
    ang = lambda a: round(((a + math.pi) % (2 * math.pi) - math.pi) * 100)

    # ---- odpad: barva víka 0 směsný, 1 papír, 2 plast, 3 sklo, 4 kartony a kov, 5 textil
    stands = []
    for e in load('waste'):
        t = e['tags']
        p = A(xy(e.get('center') or e))
        if t.get('recycling_type') == 'centre' or t.get('location') == 'underground' or abs(p).max() > 4300:
            continue
        s = ' '.join(k[10:] for k in t if k.startswith('recycling:') and t[k] != 'no')
        if t['amenity'] == 'recycling':
            k = [i for i, w in ((1, r'paper|cardboard'), (2, 'plastic'), (3, 'glass'), (4, r'carton|cans|metal'), (5, 'clothes')) if re.search(w, s)] or [1, 2, 3]
        else:
            k = [0]
        stands.append((p, k))
    used = np.zeros((0, 2))
    for p, k in stands:
        a, dist, v = along(p)
        t = A([math.cos(a), math.sin(a)])
        best = None
        for back in (0, .8, 1.6, 2.4, 3.4):
            slots = A([p - v * back + t * 1.55 * (i - (len(k) - 1) / 2) for i in range(len(k))])
            ok = free(slots, .55, fence=False)
            if len(used):
                ok &= np.hypot(*(slots[:, None] - used[None]).transpose(2, 0, 1)).min(1) > 1.45
            if best is None or ok.sum() > best[0].sum():
                best = ok, slots
            if ok.all():
                break
        ok, slots = best
        face = math.atan2(v[1], v[0])   # čelem k cestě
        for q, i, good in zip(slots, k, ok):
            if good:
                out['bins'].append([*n10(*q), ang(face), i])
                used = np.r_[used, [q]]
    print('kontejnerů', len(out['bins']), 'na', len(stands), 'stanovištích')

    # ---- hřiště: druh 0 houpačka, 1 věž se skluzavkou, 2 pružinové houpadlo, 3 pískoviště, 4 prolézačka, 5 kolotoč, 6 převažovací houpačka, 7 hrazda a cvičební stroj
    KIND = dict(swing=0, basketswing=0, slide=1, structure=1, springy=2, sandpit=3, climbingframe=4, climbingwall=4, roundabout=5, basketrotator=5, seesaw=6, horizontal_bar=7)
    SIZE = {0: 2.4, 1: 2.4, 2: .9, 3: 1.9, 4: 1.8, 5: 1.4, 6: 1.8, 7: 1.4}
    yard = load('yard')
    geo = lambda e: Polygon([xy(p) for p in e['geometry']]).buffer(0) if len(e.get('geometry') or []) > 3 else Point(xy(e['geometry'][0] if e.get('geometry') else e))
    equip = np.zeros((0, 2))
    for e in yard:
        k = KIND.get(e['tags'].get('playground'))
        if k is not None and e['type'] != 'relation':
            q = geo(e).centroid
            out['play'].append([*n10(q.x, q.y), ang(along((q.x, q.y))[0]), k])
            equip = np.r_[equip, [[q.x, q.y]]]
    real = len(equip)
    for e in yard:
        t = e['tags']
        if t.get('leisure') not in ('playground', 'fitness_station') or t.get('playground') or e['type'] == 'relation':
            continue
        g = geo(e)
        z = g if g.area > 20 else g.centroid.buffer(7)
        if len(equip) and S.distance(z, S.points(equip)).min() < 3:
            continue
        a = along((z.centroid.x, z.centroid.y))[0]
        want = [7, 7, 7] if t['leisure'] == 'fitness_station' else [1, 0, 3, 2, 2, 4, 6, 5][:max(4, min(8, int(z.area / 45)))]
        mine = []
        for k in want:
            x, y, X, Y = z.bounds
            q = A([rng.uniform(x, X, 60), rng.uniform(y, Y, 60)]).T
            ok = S.contains_xy(z.buffer(-SIZE[k] * .6), *q.T) & free(q, SIZE[k] * .7, fence=False)
            for p in q[ok]:
                if all(math.dist(p, m[0]) > m[1] + SIZE[k] + .8 for m in mine):
                    mine.append((p, SIZE[k]))
                    out['e_play'].append([*n10(*p), ang(a + rng.integers(4) * math.pi / 2), k])
                    equip = np.r_[equip, [p]]
                    break
    print('herních prvků z mapy', real, 'odhadnutých', len(out['e_play']))
    for e in yard:
        if e['tags'].get('leisure') == 'picnic_table' and e['type'] == 'node':
            p = xy(e)
            out['table'].append([*n10(*p), ang(along(p)[0])])

    # ---- sportoviště: střed, směr delší strany, délka, šířka, sport (0 fotbal, 1 tenis, 2 koš, 3 víceúčelové, 4 volejbal), povrch (0 tráva, 1 antuka, 2 guma, 3 asfalt, 4 písek)
    SURF = dict(grass=0, artificial_turf=0, clay=1, compacted=1, tartan=2, asphalt=3, concrete=3, sand=4)
    for e in yard:
        t = e['tags']
        s = t.get('sport', '')
        if t.get('leisure') != 'pitch' or e['type'] == 'relation':
            continue
        g = geo(e)
        if s == 'table_tennis':
            out['pong'].append([*n10(g.centroid.x, g.centroid.y), ang(along((g.centroid.x, g.centroid.y))[0])])
            continue
        k = 1 if 'tennis' in s else 4 if 'volleyball' in s and ';' not in s else 2 if s == 'basketball' else 0 if s == 'soccer' else 3 if s and ('multi' in s or ';' in s) else None
        if k is None or g.area < 90:
            continue
        q = A(g.minimum_rotated_rectangle.exterior.coords)
        if g.area < .8 * Polygon(q).area:
            continue
        u, v = q[1] - q[0], q[2] - q[1]
        if np.hypot(*u) < np.hypot(*v):
            u, v = v, u
        L, w, mid = np.hypot(*u), np.hypot(*v), q[:4].mean(0)
        f = SURF.get(t.get('surface'), {0: 0, 1: 1, 2: 3, 3: 2, 4: 4}[k])
        a = math.atan2(u[1], u[0])
        n = 1
        if k == 1 and L * w > 1000:   # několik kurtů v jedné ploše
            n = max(1, round(L / 17)) if w > 28 else 1
            m = max(1, round(w / 36))
            for i in range(n):
                for j in range(m):
                    z = mid + u / L * (i + .5 - n / 2) * L / n + v / w * (j + .5 - m / 2) * w / m
                    out['pitch'].append([*n10(*z), ang(a + math.pi / 2), *n10(w / m, L / n), k, f])
        else:
            out['pitch'].append([*n10(*mid), ang(a), *n10(L, w), k, f])
    print('sportovišť', len(out['pitch']))

    # ---- sochy, tabule, rozcestníky, vedení na sloupech
    for e in load('sights'):
        t = e['tags']
        p = xy(e)
        k = 'art' if t.get('artwork_type') in ('statue', 'sculpture', 'stone') else dict(board='board', map='board', guidepost='guide').get(t.get('information'))
        if k and free(p, .5, paved=True, fence=False)[0] and math.hypot(p[0] - 16, p[1] + 22) > 70:
            v = along(p)[2]
            out[k].append([*n10(*p), ang(math.atan2(v[1], v[0])), int(t.get('artwork_type') == 'statue')])
    for e in load('wires'):
        out['line'].append([v for p in e['geometry'] for v in n10(*xy(p))])

    # ---- odhad: keře a nářadí kolem bytových domů, popelnice a zahrady rodinných domů
    bush, frame, dry, gbin, gard = [], [], [], [], []
    for i in range(len(st)):
        h = (b['eave'][i] - b['base'][i]) / 100
        q = ring[i]
        nx = np.roll(q, -1, 0) - q
        L = np.hypot(*nx.T)
        flag = we[first[i]:first[i] + len(q)]
        N = np.c_[nx[:, 1], -nx[:, 0]] / np.maximum(L, .01)[:, None]
        T = nx / np.maximum(L, .01)[:, None]
        if st[i] == PANEL or st[i] == BRICKS and lv[i] >= 3:
            for j in np.nonzero((L > 6) & (flag & 1 == 0))[0]:
                run = 0
                for s in np.arange(1, L[j] - 1, 1.15):
                    if run <= 0:
                        run = rng.integers(3, 9) * rng.choice([-1, 1])
                    on = run > 0
                    run += -1 if on else 1
                    if run == 0 or not on:
                        run = run or rng.integers(3, 8)
                        if not on:
                            continue
                    if rng.random() < .55:
                        bush.append([*(q[j] + T[j] * s + N[j] * rng.uniform(1.1, 1.5)), rng.uniform(.7, 1.15)])
                if L[j] > 12 and not flag[j] & 2:
                    z = q[j] + T[j] * L[j] * rng.uniform(.25, .75) + N[j] * rng.uniform(7, 12)
                    a = math.atan2(T[j, 1], T[j, 0])
                    (frame if rng.random() < .45 else dry).append([*z, a])
        elif st[i] == HOUSE and 45 < P[i].area < 400 and h > 2:
            f = [j for j in np.nonzero(flag & 2)[0] if L[j] > 4]
            if not f:
                continue
            j = max(f, key=lambda j: L[j])
            side = rng.choice([.4, -.4])
            z = q[j] + T[j] * (L[j] * .5 + side * L[j]) + N[j] * .75
            a = math.atan2(N[j, 1], N[j, 0])
            if rng.random() < .55:
                gbin.append([*z, a, 0])
                if rng.random() < .6:
                    gbin.append([*(z + T[j] * .72 * -np.sign(side)), a, rng.choice([1, 2])])
            for _ in range(5):   # zahrada za domem a vedle něj
                z = P[i].centroid
                w = A([z.x, z.y]) - N[j] * rng.uniform(5, 17) + T[j] * rng.uniform(-9, 9)
                k = rng.choice(6, p=[.7, .06, .07, .07, .04, .06])   # 0 keř, 1 trampolína, 2 skleník, 3 sušák, 4 bazén, 5 dřevník
                gard.append([*w, a, k])
    bush, frame, dry, gbin, gard = map(A, (bush, frame, dry, gbin, gard))
    bush = bush[free(bush[:, :2], .6) & green(bush[:, :2])]
    frame = frame[free(frame[:, :2], 1.5) & green(frame[:, :2])]
    dry = dry[free(dry[:, :2], 2.6) & green(dry[:, :2])]
    gbin = gbin[free(gbin[:, :2], .32)]
    R = A([.8, 2.1, 1.9, 1.5, 2.2, 1.2])[gard[:, 3].astype(int)]
    keep = np.zeros(len(gard), bool)
    for v in np.unique(R):
        keep[R == v] = free(gard[R == v, :2], v) & green(gard[R == v, :2])
    gard, R = gard[keep], R[keep]
    # věci na zahradě si nesmějí překážet
    g = S.STRtree(S.points(gard[:, :2]))
    x, y = g.query(S.points(gard[:, :2]), predicate='dwithin', distance=5)
    drop = {max(i, j) for i, j in zip(x, y) if i != j and math.dist(gard[i, :2], gard[j, :2]) < R[i] + R[j]}
    gard = A([v for i, v in enumerate(gard) if i not in drop])
    bush = np.r_[bush, np.c_[gard[gard[:, 3] == 0, :2], rng.uniform(.8, 1.5, (gard[:, 3] == 0).sum())]]
    bush = np.rint(bush * 10).astype(int)   # rozdíly sousedů, soubor je pak poloviční
    bush = bush[np.lexsort((bush[:, 1] // 60, bush[:, 0] // 600))]
    out['e_bush'] = np.diff(bush, axis=0, prepend=0).ravel().tolist()
    out['e_frame'] = [[*n10(*q[:2]), ang(q[2])] for q in frame]
    out['e_dry'] = [[*n10(*q[:2]), ang(q[2])] for q in np.r_[dry, gard[gard[:, 3] == 3][:, :3]]]
    out['e_can'] = [[*n10(*q[:2]), ang(q[2]), int(q[3])] for q in gbin]
    for k, n in ((1, 'e_tramp'), (2, 'e_glass'), (4, 'e_pool'), (5, 'e_wood')):
        out[n] = [[*n10(*q[:2]), ang(q[2])] for q in gard[gard[:, 3] == k]]
    print({k: len(v) // (3 if k == 'e_bush' else 1) for k, v in out.items()})
    json.dump(out, open(D + 'yard.json', 'w'), separators=(',', ':'))


main()
