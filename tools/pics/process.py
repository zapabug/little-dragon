"""Turn the generated PNGs into small transparent WebPs for the app.

White background connected to the image border becomes transparent (flood fill
from border seeds), the edge is softened, the picture is trimmed, centred on a
square and resized. Usage: process.py SRC_DIR DEST_DIR [SIZE]
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops

src, dest = Path(sys.argv[1]), Path(sys.argv[2])
size = int(sys.argv[3]) if len(sys.argv) > 3 else 320
dest.mkdir(parents=True, exist_ok=True)
MARK = (255, 0, 254)

def latest(name):
    files = sorted(src.glob(f"{name}_0*.png"))
    return files[-1] if files else None

names = sorted({p.name.rsplit('_0', 1)[0] for p in src.glob('*_0*.png')})
for name in names:
    p = latest(name)
    im = Image.open(p).convert('RGB')
    w, h = im.size
    filled = im.copy()
    seeds = [(x, y) for x in (0, w // 2, w - 1) for y in (0, h // 2, h - 1) if (x, y) != (w // 2, h // 2)]
    seeds += [(x, 0) for x in range(0, w, 32)] + [(x, h - 1) for x in range(0, w, 32)]
    seeds += [(0, y) for y in range(0, h, 32)] + [(w - 1, y) for y in range(0, h, 32)]
    for s in seeds:
        r, g, b = filled.getpixel(s)
        if min(r, g, b) >= 225 and (r, g, b) != MARK:
            ImageDraw.floodfill(filled, s, MARK, thresh=30)
    bg = Image.eval(ImageChops.difference(filled, Image.new('RGB', im.size, MARK)).convert('L'), lambda v: 255 if v < 2 else 0)
    alpha = Image.eval(bg, lambda v: 255 - v).filter(ImageFilter.GaussianBlur(1.2))
    rgba = im.copy()
    rgba.putalpha(alpha)
    box = alpha.point(lambda v: 255 if v > 24 else 0).getbbox() or (0, 0, w, h)
    rgba = rgba.crop(box)
    cw, ch = rgba.size
    side = int(max(cw, ch) * 1.06)
    canvas = Image.new('RGBA', (side, side), (255, 255, 255, 0))
    canvas.paste(rgba, ((side - cw) // 2, (side - ch) // 2))
    canvas = canvas.resize((size, size), Image.LANCZOS)
    out = dest / f"{name}.webp"
    canvas.save(out, 'WEBP', quality=82, method=6)
    clear = sum(1 for v in alpha.get_flattened_data() if v < 8) / (w * h)
    print(f"{name}\t{p.name}\t{out.stat().st_size // 1024} KB\tbackground cleared {clear:.0%}")
