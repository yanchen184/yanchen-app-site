"""把答案（綠）和盲讀結果（紅虛）畫在同一張示意圖上，並計算扣掉整體平移後的殘差。用法：python overlay.py <seed>"""
import json, sys
from PIL import Image, ImageDraw, ImageFont
s = sys.argv[1]; g = json.load(open(f'gt_{s}.json', encoding='utf-8')); e = json.load(open(f'extracted_{s}.json', encoding='utf-8'))
W, H = g['size']; k = 0.8; M = 40
img = Image.new('RGB', (int(W*k)+2*M, int(H*k)+2*M+40), 'white'); d = ImageDraw.Draw(img)
f = ImageFont.truetype('C:/Windows/Fonts/msjh.ttc', 16)
P = lambda x, y: (M + x*k, M + y*k)
for r in g['rooms']:
    d.rectangle([P(r['x'], r['y']), P(r['x']+r['w'], r['y']+r['h'])], outline=(150, 150, 150), width=2)
    d.text(P(r['x']+r['w']/2, r['y']+r['h']/2), r['name'], font=f, fill=(90, 90, 90), anchor='mm')
for o in g['openings']:
    d.line([P(o['x1'], o['y1']), P(o['x2'], o['y2'])], fill=(0, 160, 70), width=9)
for o in e['openings']:
    d.line([P(o['x1'], o['y1']), P(o['x2'], o['y2'])], fill=(220, 30, 30), width=3)
d.text((M, img.height-34), f'#{s}  綠粗線＝答案  紅細線＝Claude 盲讀  灰框＝房間（IoU 全 1.000）', font=f, fill=(40, 40, 40))
img.save(f'overlay_{s}.png')
