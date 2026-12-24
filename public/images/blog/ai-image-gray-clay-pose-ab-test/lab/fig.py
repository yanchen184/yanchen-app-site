"""每種做法挑「誤差排在正中間」的那張，不挑最好看的。用法：python fig.py <結果.json> <圖片資料夾> <輸出.jpg> <方式=標題> ..."""
import json, sys
from PIL import Image, ImageDraw, ImageFont
rows = json.load(open(sys.argv[1])); folder, out = sys.argv[2], sys.argv[3]
cols = [a.split('=') for a in sys.argv[4:]]
W, H, P, T = 260, 390, 10, 44
F = ImageFont.truetype('C:/Windows/Fonts/msjhbd.ttc', 22); S = ImageFont.truetype('C:/Windows/Fonts/msjhbd.ttc', 20)
im = Image.new('RGB', (P + (W + P) * (len(cols) + 1), T + (H + P) * 3), '#f6f3ea'); d = ImageDraw.Draw(im)
for c, title in enumerate(['參考圖'] + [t for _, t in cols]): d.text((P + c * (W + P), 8), title, font=F, fill='#111')
for r, g in enumerate(('g1', 'g2', 'g3')):
    y = T + r * (H + P); im.paste(Image.open(f'src/{g}_ref.png').convert('RGB').resize((W, H)), (P, y))
    for c, (how, _) in enumerate(cols, 1):
        v = sorted((x for x in rows if x['how'] == how and x['pose'] == g), key=lambda x: x['err']); m = v[(len(v) - 1) // 2]
        x = P + c * (W + P); im.paste(Image.open(f"{folder}/{g}__{how}__{m['seed']}.png").convert('RGB').resize((W, H)), (x, y))
        d.rectangle((x, y + H - 32, x + 118, y + H), fill='#111'); d.text((x + 8, y + H - 30), f"偏 {m['err']:.1f}%", font=S, fill='#ffe14d')
im.save(out, quality=86)
