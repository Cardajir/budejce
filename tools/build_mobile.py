"""Poloviční snímky pro telefon: web/orto/*.webp a data/water.png do web/orto/m. Spustit po každé změně snímků."""
import glob,os
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../web/');os.makedirs(W+'orto/m',exist_ok=True)
for f in glob.glob(W+'orto/*.webp'):
    n=os.path.basename(f);i=Image.open(f)
    i.resize({'obzor_a.webp':(1024,1024),'obzor_b.webp':(768,768),'obzor_s.webp':(1280,444)}.get(n,(i.width//2,i.height//2)),Image.LANCZOS).save(W+'orto/m/'+n,quality=78 if n=='all.webp' else 72,method=5)
i=Image.open(W+'data/water.png');i.resize((i.width//2,i.height//2),Image.BOX).save(W+'orto/m/water.png',optimize=True)
