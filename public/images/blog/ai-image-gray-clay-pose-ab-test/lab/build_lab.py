"""把全部生成圖排成縮圖拼版，並寫出瀏覽頁的 data.json。用法：python build_lab.py <輸出資料夾>"""
import json, sys
from pathlib import Path
from PIL import Image
out = Path(sys.argv[1]); (out / 'all').mkdir(parents=True, exist_ok=True)
data = {}
for model, res, folder in (('sd15', 'res_sd15.json', 'out'), ('klein', 'res_klein.json', 'out_klein')):
    if not Path(res).exists(): continue
    rows = json.load(open(res)); data[model] = {}
    for how in dict.fromkeys(r['how'] for r in rows):
        for g in ('g1', 'g2', 'g3'):
            v = sorted((r for r in rows if r['how'] == how and r['pose'] == g), key=lambda r: r['err'])
            sheet = Image.new('RGB', (10 * 150, 2 * 225))
            for i, r in enumerate(v):
                sheet.paste(Image.open(f"{folder}/{g}__{how}__{r['seed']}.png").convert('RGB').resize((150, 225), Image.LANCZOS), (i % 10 * 150, i // 10 * 225))
            sheet.save(out / f'all/{model}-{g}-{how}.webp', quality=70)
            data[model].setdefault(how, {})[g] = [[r['seed'], r['err'], r['color']] for r in v]
for g in ('g1', 'g2', 'g3'):
    for k in ('ref', 'clay', 'skel'): Image.open(f'src/{g}_{k}.png').convert('RGB').resize((300, 450), Image.LANCZOS).save(out / f'all/{g}-{k}.webp', quality=80)
json.dump(data, open(out / 'data.json', 'w'), separators=(',', ':'))
print(sum(len(p) for m in data.values() for h in m.values() for p in h.values()), 'images')
