"""Zabalí velká binární data pro web: web/data/x.bin -> web/data/x.bin.gz. Spouštět po každé změně dat jako poslední krok
(po build_*.py i build_mobile.py). Balíček, který neušetří aspoň osminu, se smaže a web si vezme původní soubor."""
import gzip, pathlib, sys
D = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent / 'web/data')
O = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else D
for f in sorted(D.glob('*.bin')):
    b = f.read_bytes(); z = gzip.compress(b, 9, mtime=0); g = O / (f.name + '.gz')
    if len(z) < len(b) * .87: g.write_bytes(z); print(f'{f.name}: {len(b)} -> {len(z)}')
    else: g.unlink(missing_ok=True); print(f'{f.name}: nechán, {len(b)}')
