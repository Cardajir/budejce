"""Kryté pěší průchody (podloubí, průchody domem) z OSM (/tmp/osm/road.json) jako pole pro web/pruchody427.js.

Řetězí navazující úseky a na obou koncích přidá 3 m rovně, aby čára začínala před zdí. Čísla jsou decimetry, první bod celý, další jako rozdíly."""
import json, math, os, re
KX = 111320 * math.cos(math.radians(48.97475)); KY = 111200.; L = []
for e in json.load(open('/tmp/osm/road.json'))['elements']:
    t = e.get('tags', {})
    if e['type'] != 'way' or t.get('highway') not in ('footway', 'path', 'cycleway', 'pedestrian', 'steps') or not (t.get('covered') in ('yes', 'arcade', 'colonnade') or t.get('tunnel') == 'building_passage'): continue
    if t.get('indoor') == 'yes' or t.get('area') == 'yes' or t.get('level', '0') != '0' or t.get('layer', '0') != '0' or t.get('access') in ('private', 'no'): continue
    L.append([(round((p['lon'] - 14.4741) * KX, 2), round((p['lat'] - 48.97475) * KY, 2)) for p in e['geometry']])
go = True
while go:
    go = False
    for i, a in enumerate(L):
        for j, b in enumerate(L):
            if i == j: continue
            for c, d in ((a, b), (a[::-1], b), (a, b[::-1])):
                if c[-1] == d[0]:
                    u, v = (c[-1][0] - c[-2][0], c[-1][1] - c[-2][1]), (d[1][0] - d[0][0], d[1][1] - d[0][1])
                    if u[0] * v[0] + u[1] * v[1] > .7 * math.hypot(*u) * math.hypot(*v): L = [q for k, q in enumerate(L) if k not in (i, j)] + [c + d[1:]]; go = True; break
            if go: break
        if go: break
def out(p, q, m=3.):
    d = math.dist(p, q) or 1; return p[0] + (p[0] - q[0]) / d * m, p[1] + (p[1] - q[1]) / d * m
o = []
for p in sorted(L):
    far = lambda a, s: next((b for b in s if math.dist(a, b) > .8), s[-1]); p = [out(p[0], far(p[0], p[1:]))] + p + [out(p[-1], far(p[-1], p[::-1][1:]))]
    x = y = 0; r = []
    for a, b in p: a, b = round(a * 10), round(b * 10); r += [a - x, b - y]; x, y = a, b
    o.append(r)
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/pruchody427.js')
open(f, 'w').write('// Kryté průchody pro pěší z mapy OSM: podloubí a průchody domem (tools/build_pruchody.py). Decimetry, první bod celý, další jako rozdíly.\n// Místo je skutečné, tvar otvoru ve zdi je odhad.\nexport const KRYTE = ' + json.dumps(o, separators=(',', ':')).replace('],[', '],\n [') + """.map(p => { let x = 0, y = 0; const o = []; for (let i = 0; i < p.length; i += 2) o.push((x += p[i]) / 10, (y += p[i + 1]) / 10); return Object.assign([o, 9], {arc: 1}); });\n""")
print(len(o))
