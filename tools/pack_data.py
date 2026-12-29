"""Zabalí velká data pro web: web/data/x.bin -> x.bin.gz a velké x.json -> x.json.gz. Spouštět po každé změně dat jako poslední krok
(po build_*.py i build_mobile.py). Balíček, který neušetří aspoň osminu, se smaže a web si vezme původní soubor.
Binární data se před gzipem rozloží po blocích (rozdíly sousedů, bajty zvlášť), zpět je skládá web/unpack.js."""
import gzip, pathlib, struct, sys, zlib
import numpy as np
D = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent / 'web/data')
O = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else D
# JSON, který web čte zabalený: stejný seznam je v main.js (PACKED)
JS = 'junctions net mhd detail plots paving paths yard'.split()
# bajtů ve slově, rozdíl proti kolikátému slovu zpět, druhý rozdíl (řádek mřížky výšek)
OPS = [(1, 0, 0), (1, 1, 0), (1, 2, 0), (1, 3, 0), (1, 4, 0), (2, 0, 0), (2, 1, 0), (2, 2, 0), (2, 3, 0), (2, 4, 0), (2, 6, 0), (4, 0, 0), (4, 1, 0), (4, 2, 0)]
BS = 1 << 16
def enc(b, w, s, W):
    n = len(b) // w; a = np.frombuffer(b[:n * w], f'<u{w}').copy()
    for e in (W, s):
        if e: d = a.copy(); d[e:] = a[e:] - a[:-e]; a = d
    return a.view('u1').reshape(n, w).T.tobytes() + b[n * w:]
def filt(b, extra):
    H, P = [], []
    for i in range(0, len(b), BS):
        c = b[i:i + BS]; k = min(OPS + extra, key=lambda o: len(zlib.compress(enc(c, *o), 6))); H.append(struct.pack('<BBH', *k)); P.append(enc(c, *k))
    return b'BF1\0' + struct.pack('<II', len(b), BS) + b''.join(H) + b''.join(P)
for f in sorted([*D.glob('*.bin'), *(D / f'{n}.json' for n in JS)]):
    b = f.read_bytes(); z = gzip.compress(b, 9, mtime=0); g = O / (f.name + '.gz')
    if f.suffix == '.bin': z = min(z, gzip.compress(filt(b, [(2, 1, 385)] if f.stem == 'terrain' else []), 9, mtime=0), key=len)   # 385 je šířka mřížky (nx v city.json)
    if len(z) < len(b) * .87: g.write_bytes(z); print(f'{f.name}: {len(b)} -> {len(z)}')
    else: g.unlink(missing_ok=True); print(f'{f.name}: nechán, {len(b)}')
