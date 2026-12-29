"""Uliční vybavení se skutečnou polohou -> web/data/street.json. Vstup: /tmp/ov/infrastructure.parquet (fetch_overture.py) a /tmp/osm/stops.json (fetch_osm.sh).

Souřadnice v decimetrech od náměstí. hyd nadzemní hydranty, park parkovací automaty, tick automaty na jízdenky, bol sloupky, ev nabíječky,
bin zastávky s košem, lamp zmapované lampy s druhem sloupu (1 zahnutý, 2 rovný)."""
import json
import math
import os

import pyarrow.parquet as pq
import shapely

LON0, LAT0 = 14.4741, 48.97475
KX, KY = 111320 * math.cos(math.radians(LAT0)), 111200.
BOX = -5000, 5000, -4400, 4400
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/data/street.json')
dm = lambda lon, lat: [round((lon - LON0) * KX * 10), round((lat - LAT0) * KY * 10)]
inside = lambda q: BOX[0] < q[0] / 10 < BOX[1] and BOX[2] < q[1] / 10 < BOX[3]


def main():
    out = {k: [] for k in ('hyd', 'park', 'tick', 'bol', 'ev', 'bin', 'lamp')}
    for r in pq.read_table('/tmp/ov/infrastructure.parquet', columns=['class', 'geometry', 'source_tags']).to_pylist():
        t, c = dict(r['source_tags'] or []), r['class']
        if c not in ('fire_hydrant', 'vending_machine', 'bollard', 'charging_station', 'street_lamp'):
            continue
        g = shapely.from_wkb(r['geometry']).centroid
        q = dm(g.x, g.y)
        if not inside(q):
            continue
        if c == 'fire_hydrant' and t.get('fire_hydrant:type') == 'pillar' and t.get('fire_hydrant:position') != 'lane':
            out['hyd'].append(q + [1 if t.get('colour') == 'blue' else 0])
        elif c == 'vending_machine' and t.get('indoor') != 'yes' and t.get('covered') != 'yes':
            k = {'parking_tickets': 'park', 'public_transport_tickets': 'tick'}.get(t.get('vending'))
            if k:
                out[k].append(q)
        elif c == 'bollard':
            out['bol'].append(q)
        elif c == 'charging_station' and t.get('bicycle') != 'yes':
            out['ev'].append(q)
        elif c == 'street_lamp':
            out['lamp'].append(q + [{'bent_mast': 1, 'straight_mast': 2}.get(t.get('lamp_mount'), 0)])
    for e in json.load(open('/tmp/osm/stops.json'))['elements']:
        if e['tags'].get('bin') == 'yes' and e['tags'].get('highway') == 'bus_stop':
            p = e if e['type'] == 'node' else e['center']
            q = dm(p['lon'], p['lat'])
            if inside(q):
                out['bin'].append(q)
    json.dump(out, open(OUT, 'w'), separators=(',', ':'))
    print({k: len(v) for k, v in out.items()}, os.path.getsize(OUT))


main()
