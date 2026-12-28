"""抽格圖：每個動作一列，每 0.5 秒一格。用法：python sheet.py <輸出.png> <標題=影格根目錄> …  [--clips a,b] [--every 15]"""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont
a = sys.argv[1:]; opt = lambda k, d: a[a.index(k) + 1] if k in a else d
clips = opt('--clips', 'idle,wave,walk,point,jump').split(','); ev = int(opt('--every', 15)); W = int(opt('--w', 216)); H = W * 5 // 4
src = [x.split('=') for x in a[1:] if '=' in x]; F = ImageFont.truetype('C:/Windows/Fonts/msjhbd.ttc', 20); rows = []
for c in clips:
    for t, d in src:
        fs = [f for f in sorted(glob.glob(f'{d}/{c}/*.png')) if int(os.path.basename(f)[:4]) % ev == 0]; rows.append((f'{t} {c}', fs))
n = max(len(r[1]) for r in rows); S = Image.new('RGB', (W * n, (H + 26) * len(rows)), '#e9ecd6'); g = ImageDraw.Draw(S)
for y, (t, fs) in enumerate(rows):
    g.text((8, y * (H + 26)), t, font=F, fill='#14110e')
    for x, f in enumerate(fs): m = Image.open(f).resize((W, H), Image.LANCZOS); S.paste(m, (x * W, y * (H + 26) + 26), m)
S.save(a[0]); print(S.size)
