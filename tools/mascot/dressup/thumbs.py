"""換裝頁的零件縮圖與 og 圖。每一類縮圖排成一條橫圖，順序跟 src/data/dressup.json 相同。

    python thumbs.py"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent / 'check'))
from shoot import CATALOG, REPO, ids, preset, shoot  # noqa: E402

OUT = REPO / 'public/images/dressup/thumbs'
SIDE, TALL = 176, (200, 300)
CROP = {'hair': [361, -70, 600, 600], 'eyes': [511, 290, 300, 300], 'brows': [511, 250, 300, 300], 'mouth': [541, 370, 240, 240], 'top': [431, 490, 460, 460],
        'bottom': [431, 800, 460, 460], 'shoe': [481, 940, 360, 360], 'hat': [381, -110, 560, 560], 'glasses': [461, 230, 400, 400], 'scarf': [391, 400, 540, 540]}
BARE = {'hair': 'crisp', 'eyes': 'round', 'brows': 'soft', 'mouth': 'smile', 'top': 'plain', 'bottom': 'pants', 'shoe': 'canvas', 'hat': 'none', 'glasses': 'none', 'scarf': 'none'}
TONES = {**CATALOG['colors'], 'hair': '#8a5a3c', 'eye': '#4a3020', 'cloth': '#fdf6e6', 'shorts': '#46618f', 'shoe': '#e7483c'}


def save(images: list, name: str) -> None:
    Image.fromarray(np.hstack(images)[..., [2, 1, 0, 3]]).save(OUT / f'{name}.webp', quality=82, method=6)


def og() -> None:
    """分享連結時的圖：四套造型各做一個動作"""
    cast = [('sailor', 'wave', 45), ('rainy', 'walk', 2), ('beat', 'jump', 14), ('winter', 'cheer', 40)]
    page = Image.new('RGB', (1200, 630), '#F5D547')
    pen = ImageDraw.Draw(page)
    pen.rectangle((40, 40, 1160, 590), '#FAFAF7', '#0A0A0A', 6)
    pen.text((84, 72), '自己搭一個角色', '#0A0A0A', ImageFont.truetype('msjhbd.ttc' if sys.platform == 'win32' else 'PingFang.ttc', 68))
    pen.text((86, 168), '換髮型、五官、衣服和顏色，看它動起來', '#0A0A0A', ImageFont.truetype('msjh.ttc' if sys.platform == 'win32' else 'PingFang.ttc', 30))
    for i, [image] in enumerate(shoot([[preset(n), [[act, at]]] for n, act, at in cast], (380, 455))):
        art = Image.fromarray(image[..., [2, 1, 0, 3]])
        page.paste(art, (44 + i * 243, 134), art)
    page.save(OUT.parent / 'og.jpg', quality=88)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for kind, view in CROP.items():
        extra = {'bottom': 'mini'} if kind == 'shoe' else {}
        save([g[0] for g in shoot([[{**BARE, **extra, kind: k, 'colors': TONES}, [['idle', 0]]] for k in ids(kind)], (SIDE, SIDE), view)], kind)
    save([g[0] for g in shoot([[preset(p['id']), [['idle', 0]]] for p in CATALOG['presets']], TALL, [211, -80, 900, 1350])], 'presets')
    og()
    print(sum(f.stat().st_size for f in OUT.glob('*.webp')) // 1024, 'KB')
