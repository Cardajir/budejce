# Povrchy asfaltu, trávy a omítky z fotografií Poly Haven (CC0): vyrovná velké skvrny, aby opakování nebylo vidět, a sjednotí jas,
# se kterým počítají shadery (asfalt .11, tráva .17, omítka .62 v lineárním světle).
# python3 tools/build_tex.py
import io, pathlib, urllib.request
import numpy as np
from PIL import Image
OUT = pathlib.Path(__file__).parent.parent / 'web/tex'
LUM = np.array([.3, .55, .15], 'f4')

def load(name):
    with urllib.request.urlopen(f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{name}/{name}_diff_1k.jpg') as r: im = Image.open(io.BytesIO(r.read()))
    a = np.asarray(im.convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype('f4') / 255
    return np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)

def srgb(a):
    a = np.clip(a, 0, 1); return (np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055) * 255).round().astype('uint8')

def low(a, r):  # rozmazání přes okraj, textura musí dál navazovat
    f = np.fft.fftfreq(a.shape[0]); g = np.exp(-2 * (np.pi * r) ** 2 * (f[:, None] ** 2 + f[None] ** 2)); return np.fft.ifft2(np.fft.fft2(a) * g).real

# flat: kolik velkých skvrn zmizí, con: kontrast, keep: kolik zůstane z původní barvy
def make(name, out, mean, flat, con, tint, keep, q):
    a = load(name); l = a @ LUM; n = l / (low(l, 60) * flat + l.mean() * (1 - flat)); n = np.clip(1 + (n / n.mean() - 1) * con, .15, 2.6)
    c = a / np.maximum(l, 1e-3)[..., None] * keep + 1 - keep; Image.fromarray(srgb(n[..., None] * mean * c * np.array(tint))).save(OUT / out, quality=q, method=6); print(out)

make('asphalt_04', 'asphalt.webp', .11, .75, 1.5, (1, 1, 1.01), 0, 80)
make('grass_ground', 'grass.webp', .17, .7, 1.25, (1, 1, 1), .6, 78)
make('painted_plaster_wall', 'plaster.webp', .62, .7, 1.3, (1, 1, 1), 0, 80)
