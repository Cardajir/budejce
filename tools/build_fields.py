#!/usr/bin/env python3
"""Pole kolem města -> web/data/pole.png: 0 jinak, jinak 1 + směr řádků (0 až 31, po 5,6°) + 32 × druh
(0 ozim, 1 řepka, 2 jařina a kukuřice, 3 zahrádky). Hodnota se čte bez vyhlazení.

Obrysy polí jsou z OSM (Overture, landuse=farmland), pruh u kraje pole zůstává prázdný jako mez. Směr řádků je podle
delší strany pole a druh plodiny podle barvy na leteckém snímku a náhody, obojí odhad. Pouštět po build_cover.py."""
import json
import sys
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely as S
from PIL import Image, ImageDraw
from scipy import ndimage as N

W = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'web'
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else W / 'data/pole.png'
OV = Path('/tmp/ov')


def main():
    city = json.loads((W / 'data/city.json').read_text())
    x0, x1, y0, y1 = city['bounds']
    wat, _, _ = Image.open(W / 'data/water.png').convert('RGB').split()
    w, h = wat.size
    m = (x1 - x0) / w
    mx, my = 111320 * np.cos(np.radians(48.97475)), 111194
    ph = Image.open(W / 'orto/all.webp').convert('RGB').resize((w // 2, h // 2), Image.BOX)
    ph = np.asarray(ph) / 255.

    def px(c):
        c = np.asarray(c)
        return list(map(tuple, np.c_[(c[:, 0] - x0) / m, (y1 - c[:, 1]) / m]))

    other, farm, alot = [], [], []
    for f in ('land_use', 'land'):
        for r in pq.read_table(OV / f'{f}.parquet').to_pylist():
            if r['class'] not in ('farmland', 'grass', 'meadow', 'forest', 'wood', 'scrub', 'allotments', 'residential', 'industrial', 'commercial', 'retail', 'garages', 'park', 'garden', 'pitch', 'cemetery', 'construction', 'wetland', 'orchard', 'farmyard', 'school', 'plant_nursery'):
                continue
            g = S.transform(S.make_valid(S.from_wkb(r['geometry'])), lambda c: np.c_[(c[:, 0] - 14.4741) * mx, (c[:, 1] - 48.97475) * my])
            for p in S.get_parts(g):
                if p.geom_type == 'Polygon' and p.intersects(S.box(x0, y0, x1, y1)):
                    (farm if r['class'] == 'farmland' else alot if r['class'] == 'allotments' else other).append(p)
    im = Image.new('L', (w, h))
    dr = ImageDraw.Draw(im)
    tree = S.STRtree(other)
    lum = ph @ [.3, .55, .15]
    n = [0] * 4
    for p in sorted(farm, key=lambda q: -q.area):
        for q in S.get_parts(p.buffer(-3).simplify(.8)):   # mez a cesta podél pole
            if q.geom_type != 'Polygon' or q.area < 900:
                continue
            c = np.asarray(q.minimum_rotated_rectangle.exterior.coords)
            e = max((c[1] - c[0], c[2] - c[1]), key=lambda v: np.hypot(*v))
            d = round(np.arctan2(e[1], e[0]) % np.pi / np.pi * 32) % 32
            t = Image.new('L', (w // 2, h // 2))
            ImageDraw.Draw(t).polygon([(a / 2, b / 2) for a, b in px(q.exterior.coords)], fill=1)
            k = np.asarray(t) > 0
            if not k.any():
                continue
            r_, g_, b_ = np.median(ph[k], 0)
            rnd = (int(abs(q.centroid.x) * 7 + abs(q.centroid.y) * 13) * 2654435761 % 2**32) / 2**32
            brown = r_ > g_ * 1.01 or np.median(lum[k]) > .42
            kind = 2 if brown and rnd < .6 else 0 if brown else 1 if rnd < .3 else 0
            n[kind] += q.area / 1e4
            t = Image.new('1', (w, h))
            u = ImageDraw.Draw(t)
            u.polygon(px(q.exterior.coords), fill=1)
            for i in q.interiors:
                u.polygon(px(i.coords), fill=0)
            im.paste(1 + d + 32 * kind, mask=t)
    # zahrádkářské kolonie: kde by mohly být záhony
    for p in alot:
        c = np.asarray(p.minimum_rotated_rectangle.exterior.coords)
        e = c[1] - c[0]
        dr.polygon(px(p.exterior.coords), fill=1 + 96 + round(np.arctan2(e[1], e[0]) % np.pi / np.pi * 32) % 32)
    # menší plochy uvnitř polí nejsou pole
    for p in other:
        if len(tree.query(p)) and p.area < 40000:
            dr.polygon(px(p.exterior.coords), fill=0)
    a = np.asarray(im).copy()
    a[np.asarray(wat) > 0] = 0
    # domy a ulice s krajnicí
    hard = Image.new('L', (w, h))
    dr = ImageDraw.Draw(hard)
    B = (W / 'data/roads.bin').read_bytes()
    r = {k: np.frombuffer(B, np.dtype(t), c, o).astype(np.int64) for k, (o, t, c) in city['bins']['roads'].items()}
    o = 0
    for ln, c in zip(r['n'], r['c']):
        dr.line(px(r['p'][o * 2:(o + ln) * 2].reshape(-1, 2) / 100), fill=1, width=5 if c < 8 else 3)
        o += ln
    B = (W / 'data/buildings.bin').read_bytes()
    b = {k: np.frombuffer(B, np.dtype(t), c, o).astype(np.int64) for k, (o, t, c) in city['bins']['buildings'].items() if k in ('c', 'nr', 'rl', 'rp')}
    ri = rp = 0
    for i in range(len(b['nr'])):
        for k in range(b['nr'][i]):
            ln = b['rl'][ri]
            if not k:
                dr.polygon(px((b['c'][i * 2:i * 2 + 2] + b['rp'][rp * 2:(rp + ln) * 2].reshape(-1, 2)) / 100), fill=1, outline=1)
            ri += 1
            rp += ln
    a[N.binary_dilation(np.asarray(hard) > 0, iterations=2)] = 0
    # stromy: pod korunou a těsně kolem mez, ne pole
    for f in ('trees',):
        if f in city['bins']:
            o, t, c = city['bins'][f]['p']
            q = np.frombuffer((W / 'data/trees.bin').read_bytes(), np.dtype(t), c, o).reshape(-1, 2) / 10.
            k = np.zeros((h, w), bool)
            i, j = ((q[:, 0] - x0) / m).astype(int), ((y1 - q[:, 1]) / m).astype(int)
            s = (i >= 0) & (i < w) & (j >= 0) & (j < h)
            k[j[s], i[s]] = 1
            a[N.binary_dilation(k, iterations=1)] = 0
    # osamělé zbytky pryč
    lab, c = N.label(a > 0)
    a[N.sum(a > 0, lab, range(c + 1))[lab] < 150] = 0
    Image.fromarray(a[::2, ::2]).save(OUT, optimize=True)
    print('pole', round((a > 0).mean() * w * h * m * m / 1e4), 'ha, druhy', [round(v) for v in n], OUT.stat().st_size)


main()
