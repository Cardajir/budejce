#!/usr/bin/env python3
"""Kde určitě roste tráva -> zelený kanál web/data/water.png (0 jistá tráva, 127 rozhodne snímek, 255 dlažba náměstí).

Letecký snímek plete stíny stromů a suchou trávu se zpevněnou plochou, v parcích pak vznikaly šedé fleky. Tady se tráva
vyčistí podle využití ploch z mapy a podle velikosti fleku. Pouštět po build_detail.py, pak znovu build_mobile.py."""
import json
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely as S
from PIL import Image, ImageDraw
from scipy import ndimage as N

W = Path(__file__).resolve().parent.parent / 'web'
OV = Path('/tmp/ov')
GREEN = {'grass', 'garden', 'park', 'village_green', 'cemetery', 'flowerbed', 'dog_park', 'meadow', 'allotments', 'forest', 'wood', 'scrub', 'grassland', 'golf_course'}
PAVED = {'pedestrian', 'plaza', 'parking', 'industrial', 'retail', 'commercial', 'garages', 'construction', 'brownfield', 'railway', 'farmyard', 'beach', 'track', 'playground', 'pitch'}


def main():
    city = json.loads((W / 'data/city.json').read_text())
    x0, x1, y0, y1 = city['bounds']
    water, sq, _ = Image.open(W / 'data/water.png').convert('RGB').split()
    w, h = water.size
    m = (x1 - x0) / w
    im = Image.new('RGB', (w, h))
    n = 8
    for j in range(n):
        for i in range(n):
            f = W / f'orto/c_{i}_{j}.webp'
            a, b, c, d = round(i * w / n), round((n - 1 - j) * h / n), round((i + 1) * w / n), round((n - j) * h / n)
            im.paste(Image.open(f).convert('RGB').resize((c - a, d - b), Image.BOX), (a, b))
    a = (np.asarray(im) / 255) ** 2.2
    lum = a @ [.3, .55, .15] + .004
    gr = (a[..., 1] - np.maximum(a[..., 2], a[..., 0] * .94)) / lum

    def px(c):
        c = np.asarray(c)
        return list(map(tuple, np.c_[(c[:, 0] - x0) / m, (y1 - c[:, 1]) / m]))

    # využití ploch z mapy, menší plocha přepíše větší
    rows = [(r, r['class']) for f in ('land_use', 'land') for r in pq.read_table(OV / f'{f}.parquet').to_pylist()]
    rows += [(r, 'parking') for r in pq.read_table(OV / 'infrastructure.parquet').to_pylist() if r['class'] == 'parking']
    mx, my = 111320 * np.cos(np.radians(48.97475)), 111194
    ps = []
    for r, cl in rows:
        k = 1 if cl in GREEN else 2 if cl in PAVED else 0
        g = S.make_valid(S.from_wkb(r['geometry']))
        if k:
            g = S.transform(g, lambda c: np.c_[(c[:, 0] - 14.4741) * mx, (c[:, 1] - 48.97475) * my])
            ps += [(p.area, k, p) for p in S.get_parts(g) if p.geom_type == 'Polygon']
    use = Image.new('L', (w, h))
    dr = ImageDraw.Draw(use)
    for _, k, p in sorted(ps, key=lambda q: -q[0]):
        dr.polygon(px(p.exterior.coords), fill=k)
    use = np.asarray(use)

    # domy a ulice: k nim smí zpevněná plocha přiléhat
    hard = Image.new('L', (w, h))
    dr = ImageDraw.Draw(hard)
    raw = (W / 'data/buildings.bin').read_bytes()
    b = {k: np.frombuffer(raw, np.dtype(t), c, o).astype(np.int64) for k, (o, t, c) in city['bins']['buildings'].items() if k in ('c', 'nr', 'rl', 'rp')}
    ri = rp = 0
    for i in range(len(b['nr'])):
        for k in range(b['nr'][i]):
            ln = b['rl'][ri]
            if not k:
                dr.polygon(px((b['c'][i * 2:i * 2 + 2] + b['rp'][rp * 2:(rp + ln) * 2].reshape(-1, 2)) / 100), fill=1)
            ri += 1
            rp += ln
    raw = (W / 'data/roads.bin').read_bytes()
    r = {k: np.frombuffer(raw, np.dtype(t), c, o).astype(np.int64) for k, (o, t, c) in city['bins']['roads'].items()}
    o = 0
    for ln, c in zip(r['n'], r['c']):
        if c < 9:
            dr.line(px(r['p'][o * 2:(o + ln) * 2].reshape(-1, 2) / 100), fill=1, width=3)
        o += ln
    hard = np.asarray(hard) > 0

    park, paved = use == 1, use == 2
    dark = lum < .045   # stín
    green = gr > .06
    near = N.uniform_filter(green.astype(np.float32), 9)
    green |= dark & (near > .4) & ~hard
    green |= (lum < .065) & (a[..., 0] < a[..., 1] * .69) & ~hard & (use != 2)   # tráva ve stínu paneláku: proti asfaltu jí chybí červená
    green |= park & ~((gr < -.03) & (lum > .2)) & ~hard
    # osamělé fleky v trávě: čím dál od domu a ulice, tím větší smí zmizet
    lab, k = N.label(~green)
    idx = np.arange(k + 1)
    area = np.bincount(lab.ravel(), minlength=k + 1) * m * m
    touch = N.maximum(N.binary_dilation(hard, iterations=1) | (paved & ~green), lab, idx)
    inpark = N.mean(park, lab, idx)
    kill = ((area < 900) & (touch == 0)) | ((area < 6000) & (inpark > .6) & (touch == 0)) | (area < 60)
    kill[0] = False
    green |= kill[lab] & ~hard
    # polovina rozlišení, jen tři hodnoty a bez drobků, aby byl soubor malý; jemný okraj dodá snímek
    s = np.asarray(Image.fromarray((green | (hard & (near > .3))).astype(np.uint8) * 255).resize((w // 2, h // 2), Image.BOX))
    s = N.median_filter(s, 5)
    q = np.where(s > 170, 0, np.where(s > 85, 64, 127)).astype(np.uint8)
    v = np.asarray(Image.fromarray(q).resize((w, h), Image.NEAREST))
    v = np.where(np.asarray(sq) > 200, 255, v).astype(np.uint8)
    Image.merge('RGB', (water, Image.fromarray(v), Image.new('L', (w, h)))).save(W / 'data/water.png', optimize=True)
    print('tráva', green.mean().round(3), 'doplněno', (kill[lab] & ~hard).mean().round(3))


main()
