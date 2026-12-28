#!/usr/bin/env python3
"""Barva a materiál střech z leteckého snímku ČÚZK -> web/data/roofs.bin (4 bajty na dům: r, g, b, materiál).

Snímek je na střechu zblízka moc hrubý, proto z něj zůstává jen barva; tašky, plech a lepenku kreslí shader v buildings.js.
Materiál (odhad podle barvy, sklonu a velikosti): 0 tašky, 1 falcovaný plech, 2 šindel nebo eternit,
3 lepenka, 4 světlá fólie, 5 kačírek nebo beton. Pouštět po build_detail.py a fetch_cuzk.py."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

W = Path(__file__).resolve().parent.parent / 'web'
NT = 8
HAZE = np.array([26, 30, 36])   # opar na leteckém snímku


def load(name, meta):
    raw = (W / 'data' / f'{name}.bin').read_bytes()
    return {k: np.frombuffer(raw, np.dtype(t), n, o).astype(np.int64) for k, (o, t, n) in meta.items()}


def main():
    city = json.loads((W / 'data/city.json').read_text())
    x0, x1, y0, y1 = city['bounds']
    b = load('buildings', city['bins']['buildings'])
    d = load('detail', json.loads((W / 'data/detail.json').read_text())['bins'])
    n = len(d['st'])
    tw, th = (x1 - x0) / NT, (y1 - y0) / NT
    size = Image.open(W / 'orto/c_0_0.webp').size
    px, py = size[0] / tw, size[1] / th
    im = np.zeros((size[1] * NT, size[0] * NT, 3), np.uint8)   # řádek 0 je sever
    for j in range(NT):
        for i in range(NT):
            p = W / f'orto/c_{i}_{j}.webp'
            if not p.exists():
                continue
            r = NT - 1 - j
            im[r * size[1]:(r + 1) * size[1], i * size[0]:(i + 1) * size[0]] = np.asarray(Image.open(p).convert('RGB').resize(size))
    out = np.zeros((n, 4), np.uint8)
    ri = rp = vi = 0
    for i in range(n):
        lens = b['rl'][ri:ri + b['nr'][i]]
        cx, cy = b['c'][i * 2] / 100, b['c'][i * 2 + 1] / 100
        rings, o = [], rp
        for ln in lens:
            q = b['rp'][o * 2:(o + ln) * 2].reshape(-1, 2) / 100
            rings.append(np.c_[(cx + q[:, 0] - x0) * px, (y1 - cy - q[:, 1]) * py])
            o += ln
        ri += len(lens)
        rp = o
        top = b['rv'][vi * 3:(vi + b['nv'][i]) * 3].reshape(-1, 3)[:, 2]
        vi += b['nv'][i]
        lo, hi = np.floor(rings[0].min(0)).astype(int), np.ceil(rings[0].max(0)).astype(int) + 1
        lo, hi = np.maximum(lo, 0), np.minimum(hi, [im.shape[1], im.shape[0]])
        if (hi - lo < 1).any():
            continue
        m = Image.new('L', tuple(int(v) for v in hi - lo))
        g = ImageDraw.Draw(m)
        for k, r in enumerate(rings):
            g.polygon([tuple(v) for v in r - lo], fill=0 if k else 1)
        m = np.asarray(m, bool)
        # okraj ukazuje ulici nebo zeď (snímek není srovnaný podle střech)
        for step in range(3 if min(hi - lo) > 24 else 1 if min(hi - lo) > 9 else 0):
            e = m.copy()
            e[1:] &= m[:-1]; e[:-1] &= m[1:]; e[:, 1:] &= m[:, :-1]; e[:, :-1] &= m[:, 1:]
            if e.sum() < 12:
                break
            m = e
        c = im[lo[1]:hi[1], lo[0]:hi[0]][m].astype(float)
        if len(c) < 3:
            continue
        green = c[:, 1] > np.maximum(c[:, 0], c[:, 2]) * 1.06   # stromy nad střechou
        if (~green).sum() > max(6, len(c) * .15):
            c = c[~green]
        l = c @ [.3, .55, .15]
        c = c[(l >= np.quantile(l, .4)) & (l <= np.quantile(l, .88))]   # osvětlená strana, bez světlíků a komínů
        r, gg, bb = np.median(c, 0)
        flat, area = d['st'][i] & 16 or top.max(initial=0) < 60, (hi - lo).prod() / px / py
        red, lum, spread = r - bb, r * .3 + gg * .55 + bb * .15, max(r, gg, bb) - min(r, gg, bb)
        if flat:
            kind = 4 if lum > 176 else 1 if red > 45 and area < 900 else 5 if i % 3 == 0 and lum > 120 else 3
        else:
            kind = 0 if red > 17 else 1 if gg > r + 4 or lum > 150 or area > 1500 else 2
        v = np.maximum(np.array([r, gg, bb]) - HAZE, 4) * .98
        if kind == 0:   # cihlová: na snímku je vybledlá do růžova
            y = v @ [.3, .55, .15]
            v = y + (v - y) * 1.32
            v[2] = min(v[2], v[1] * .78)
        out[i] = [*np.clip(v, 4, 235), kind]
    out.tofile(W / 'data/roofs.bin')
    k = out[:, 3]
    print(n, 'domů', np.bincount(k, minlength=6), 'průměrná barva', [out[k == j, :3].mean(0).round().tolist() for j in range(6) if (k == j).any()])


if __name__ == '__main__':
    sys.exit(main())
