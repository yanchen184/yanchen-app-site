"""用真實結果拼封面：每格是一項檢查，黃色兩列是有寫規則的做法。從 repo 根目錄執行。"""
import json, pathlib
from PIL import Image, ImageDraw

HERE = pathlib.Path(__file__).parent
S = json.loads((HERE / "results/summary.json").read_text(encoding="utf-8"))
INK, KEY = "#0A0A0A", (255, 0, 255)
im = Image.new("RGB", (1600, 900), "#FAFAF7")
d = ImageDraw.Draw(im)
x0, y0, cw, ch, g = 560, 110, 34, 62, 6
bw, bh = 25 * (cw + g) - g, 9 * (ch + g) - g
d.rectangle([x0 - 12, y0 - 12, x0 + bw + 34, y0 + bh + 40], fill=INK)
d.rectangle([x0 - 26, y0 - 26, x0 + bw + 20, y0 + bh + 26], fill="white", outline=INK, width=6)
for r, a in enumerate(["base", "docs", "spec", "ask", "plan", "verify", "subagent", "review", "dirty"]):
    q = S["coupon-sonnet-docs"]["base"] if a == "docs" else S["coupon-sonnet-nodocs"][a]
    for c in range(25):
        ok = 6 - q["failed"].get(f"{c + 1:02d}", 0)
        col = "#FAC32A" if a in ("docs", "spec") else "#257DE0" if ok == 6 else "#CCE3FD" if ok else "#D8432F"
        x, y = x0 + c * (cw + g), y0 + r * (ch + g)
        d.rounded_rectangle([x, y, x + cw, y + ch], 5, fill=col, outline=INK, width=2)
c = Image.open("public/images/mascot/character-sheet-raw.png").convert("RGB").crop((868, 538, 1300, 920))
k = c.copy()
for p in [(0, 0), (431, 0), (0, 381), (431, 381), (200, 2), (2, 180), (420, 200)]:
    ImageDraw.floodfill(k, p, KEY, thresh=26)
mask = Image.new("L", c.size, 255)
mask.putdata([0 if px == KEY else 255 for px in k.getdata()])
size = (int(c.width * 1.8), int(c.height * 1.8))
im.paste(c.resize(size, Image.LANCZOS), (6, 900 - size[1] + 4), mask.resize(size, Image.LANCZOS))
im.save(HERE.parent / "cover.png")
