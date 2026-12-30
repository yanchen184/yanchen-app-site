"""usage: make_images.py <rerun/01 folder> <article image folder>"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
src, out = Path(sys.argv[1]), Path(sys.argv[2])
F = lambda s: ImageFont.truetype("C:/Windows/Fonts/msjhbd.ttc", s)
ORANGE, BLUE, INK, PAPER = (255, 140, 40), (60, 130, 255), (20, 20, 20), (255, 253, 247)

def on_color(model, k, color=ORANGE):
    c = Image.open(src / f"outputs/{model}/{k}.png").convert("RGBA")
    b = Image.new("RGBA", c.size, color + (255,)); b.alpha_composite(c); return b.convert("RGB")

def orig(k):
    f = next(f for f in (src / "inputs").glob(k + ".*")); return ImageOps.exif_transpose(Image.open(f)).convert("RGB")

def sheet(rows, heads, name, w=480, gap=16, bar=56):
    cells = [[im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) for im in r] for r in rows]
    W = gap + (w + gap) * len(heads); H = bar + sum(max(c.height for c in r) + gap for r in cells)
    s = Image.new("RGB", (W, H), PAPER); d = ImageDraw.Draw(s)
    for i, h in enumerate(heads): d.text((gap + i * (w + gap) + 4, 10), h, font=F(28), fill=INK)
    y = bar
    for r in cells:
        for i, c in enumerate(r): s.paste(c, (gap + i * (w + gap), y))
        y += max(c.height for c in r) + gap
    s.save(out / name, quality=90); print(name, s.size, (out / name).stat().st_size // 1024, "KB")

tea, cat = "a1-bubbletea", "a4-cat"
crop_tea = (0, 0, 1800, 2100)
sheet([[orig(tea).crop(crop_tea), on_color("ben3", tea).crop(crop_tea)], [orig(cat), on_color("ben3", cat)]], ["原圖", "BEN3 去背後換橘底"], "before-after.jpg", w=600)
box = (150, 670, 450, 990)
sheet([[orig("a2-bicycle").crop(box), on_color("birefnet", "a2-bicycle").crop(box), on_color("ben3", "a2-bicycle").crop(box)]], ["原圖", "BiRefNet", "BEN3"], "bicycle-wheel.jpg")
box = (1020, 420, 1320, 720)
sheet([[orig("a6-furball").crop(box), on_color("birefnet", "a6-furball", BLUE).crop(box), on_color("ben3", "a6-furball", BLUE).crop(box)]], ["原圖", "BiRefNet", "BEN3"], "furball-fail.jpg")
