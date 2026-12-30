"""動作逐格圖：每套造型跑每個動作，30fps 一格不漏。

    python check/frames.py <輸出資料夾> [造型 …]"""
import json
import sys
from pathlib import Path

from shoot import CATALOG, preset, sheet, shoot

VIEW, SIZE, ACROSS = [161, -370, 1000, 1660], (200, 332), 15
MOVES = {'walk': 60, 'jump': 90, 'bow': 90, 'wave': 90}          # 動作 → 格數，走路 60 格是兩輪
MIXES = json.loads((Path(__file__).parent / 'mixes.json').read_text(encoding='utf8'))


def style(name: str) -> dict:
    """預設造型的名字，或 mixes.json 裡的混搭：以某套預設為底換掉幾樣"""
    if name not in MIXES:
        return preset(name)
    base, change = preset(MIXES[name]['base']), MIXES[name]
    return {**base, **{k: v for k, v in change.items() if k not in ('base', 'colors')}, 'colors': {**base['colors'], **change.get('colors', {})}}


if __name__ == '__main__':
    out, names = Path(sys.argv[1]), sys.argv[2:] or [*(p['id'] for p in CATALOG['presets']), *MIXES]
    jobs = [(n, m) for n in names for m in MOVES]
    got = shoot([[style(n), [[m, f] for f in range(MOVES[m])]] for n, m in jobs], SIZE, VIEW)
    for (n, m), images in zip(jobs, got):
        rows = [images[i:i + ACROSS] for i in range(0, len(images), ACROSS)]
        sheet(rows, [''] * len(rows), [], out / f'{n}-{m}.jpg', 88)
    print(len(jobs), '組', sum(map(len, got)), '格')
