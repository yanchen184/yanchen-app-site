"""零件總表：髮型配每一種五官、帽子、眼鏡、圍巾，衣服與鞋子各戴一次。

    python check/overview.py <輸出資料夾> [表名 …]"""
import sys
from pathlib import Path

from shoot import FACE, ids, preset, sheet, shoot

BASE = {**preset('sunny'), 'scarf': 'none'}
BODY = [311, 0, 700, 1300]
HAIRS = ids('hair')
TINTS = {'hair': '#6b4a35', 'eye': '#3f6f8f', 'hat': '#d9634b', 'hat2': '#f7e3b0'}
STILL = [['idle', 0]]
LIDS = {'張開': 1, '半閉': .5, '快閉上': .2, '閉上': 0}
MOODS = {'開心': ['idle', 10, 1, 'happy'], '驚訝': ['idle', 10, 1, 'surprised'], '講話 1': ['idle', 16, 1, 'talk'], '講話 2': ['idle', 24, 1, 'talk'], '害羞': ['shy', 45], '嚇一跳': ['gasp', 20], '打瞌睡': ['doze', 60], '想一想': ['think', 45]}


def look(**parts: str) -> dict:
    colors = parts.pop('colors', {})
    return {**BASE, **parts, 'colors': {**BASE['colors'], **TINTS, **colors}}


def cross(kind: str) -> tuple:
    """每種髮型一列，每種零件一欄"""
    kinds = ids(kind)
    looks = [[look(hair=h, **{kind: k}), STILL] for h in HAIRS for k in kinds]
    got = shoot(looks, (230, 245), FACE)
    return [[got[r * len(kinds) + i][0] for i in range(len(kinds))] for r in range(len(HAIRS))], HAIRS, kinds


def moods(kind: str) -> tuple:
    """每種零件一列，每個眨眼階段與表情一欄"""
    kinds = ids(kind)
    looks = [[look(hair='sweep', **{kind: k}), jobs, extra] for k in kinds
             for jobs, extra in [*((STILL, {'blink': v}) for v in LIDS.values()), *(([m], {}) for m in MOODS.values())]]
    got, n = shoot(looks, (230, 245), FACE), len(LIDS) + len(MOODS)
    return [[got[r * n + i][0] for i in range(n)] for r in range(len(kinds))], kinds, [*LIDS, *MOODS]


def worn(kind: str, other: str) -> tuple:
    kinds, others = ids(kind), ids(other)
    looks = [[look(hair='crisp', **{kind: k, other: o}), STILL] for o in others for k in kinds]
    got = shoot(looks, (210, 390), BODY)
    return [[got[r * len(kinds) + i][0] for i in range(len(kinds))] for r in range(len(others))], others, kinds


SHEETS = {**{k: lambda k=k: cross(k) for k in ('eyes', 'brows', 'mouth', 'hat', 'glasses', 'scarf')},
          **{f'moods-{k}': lambda k=k: moods(k) for k in ('eyes', 'brows', 'mouth')},
          'top-bottom': lambda: worn('top', 'bottom'), 'shoe-bottom': lambda: worn('shoe', 'bottom'), 'scarf-top': lambda: worn('scarf', 'top')}

if __name__ == '__main__':
    out = Path(sys.argv[1])
    for name in sys.argv[2:] or SHEETS:
        rows, names, columns = SHEETS[name]()
        sheet(rows, names, columns, out / f'{name}.png')
        print(name, len(rows), 'x', len(columns))
