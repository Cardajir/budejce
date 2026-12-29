# Povrchy asfaltu, trávy a omítky z fotografií Poly Haven (CC0): vyrovná velké skvrny, aby opakování nebylo vidět, a sjednotí jas,
# se kterým počítají shadery (asfalt .11, tráva .17, omítka .62 v lineárním světle).
# Povrch zdí zblízka (wall.webp) je celý spočítaný, bez předlohy: čtyři čtverce 512 bodů pod sebou, web/wall.js je složí do kanálů jedné textury.
# python3 tools/build_tex.py, jen zdi: python3 tools/build_tex.py wall
import io, sys, pathlib, urllib.request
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

# výška povrchu 0 až 255 kolem poloviny: štuk, škrábaná omítka, břízolit, dřevo; všechno navazuje přes okraj a nemá velké skvrny
def walls(N=512):
    from scipy.spatial import cKDTree
    R = np.random.default_rng(7); f = np.fft.fftfreq(N); X, Y = np.meshgrid(np.arange(N), np.arange(N)); Q = np.c_[X.ravel(), Y.ravel()].astype('f8')
    def band(sx, sy, k=1.): g = np.exp(-2 * np.pi ** 2 * ((f[None] * sx) ** 2 + (f[:, None] * sy) ** 2)); a = np.fft.ifft2(np.fft.fft2(R.standard_normal((N, N))) * g).real; return a / a.std() * k
    def fin(a, con, r=26): a = a - low(a, r); a = a / a.std() * con; return np.clip(.5 + np.tanh(a / .42) * .42, 0, 1)
    def cells(n): d, i = cKDTree(R.random((n, 2)) * N, boxsize=N).query(Q, 2); return d.reshape(N, N, 2), i.reshape(N, N, 2)
    # štuk: jemné zrno, tahy hladítka a řídké dírky
    d, i = cells(420); r = R.uniform(.8, 2.6, 420)[i[..., 0]] * (R.random(420) < .5)[i[..., 0]]
    a = fin(band(.75, .75, .5) + band(2.2, 2.2, .5) + band(6, 4.5, .45) - .5 * np.clip(band(16, 1.1) - 1.6, 0, 1) - 3.2 * np.clip(r - d[..., 0], 0, 1.4), .13)
    # škrábaná: zrna vedle sebe a krátké rýhy po vytažených kamíncích
    d, i = cells(15000); h = R.random(15000)[i[..., 0]]; b = (d[..., 1] - d[..., 0]) * .55 + h * 1.1
    m = 1500; c, t, l = R.random((m, 2)) * N, R.normal(np.pi / 2, .55, m), R.uniform(4, 13, m); g = np.zeros((N, N))
    for (x, y), u, w in zip(c, t, l):
        for s in np.arange(-w / 2, w / 2, .5):
            px, py = x + np.cos(u) * s, y + np.sin(u) * s; k = 1 - abs(2 * s / w) ** 3
            for q in (0, 1):
                for e in (0, 1): X1, Y1 = int(np.floor(px)) + q, int(np.floor(py)) + e; g[Y1 % N, X1 % N] = max(g[Y1 % N, X1 % N], k * (1 - abs(px - X1)) * (1 - abs(py - Y1)))
    b = fin(low(b, .45) - 2.2 * g, .16)
    # břízolit: ostrá drť různé velikosti, mezi ní hluboké spáry
    d, i = cells(9000); h = R.random(9000) ** 2; c = np.minimum(d[..., 1] - d[..., 0], 2.2) * .7 + h[i[..., 0]] * 2.4 + band(.6, .6, .22); c = fin(low(c, .4), .2)
    # dřevo: letokruhy podél svislé osy, pórky a suky
    w = band(16, 90, 7.); x = X + w; e = np.sin(2 * np.pi * x / N * 26 + band(9, 120, 1.4)); e = np.sign(e) * abs(e) ** .6
    d = fin(e * .55 + band(.7, 22, .75) + band(1.6, 60, .5) - 1.3 * (band(.55, 9) > 2.1), .16)
    Image.fromarray((np.vstack([a, b, c, d]) * 255).round().astype('uint8')).convert('RGB').save(OUT / 'wall.webp', quality=62, method=6); print('wall.webp')

if 'wall' in sys.argv: walls(); sys.exit()
walls()
make('asphalt_04', 'asphalt.webp', .11, .75, 1.5, (1, 1, 1.01), 0, 80)
make('grass_ground', 'grass.webp', .17, .7, 1.25, (1, 1, 1), .6, 78)
make('painted_plaster_wall', 'plaster.webp', .62, .7, 1.3, (1, 1, 1), 0, 80)
