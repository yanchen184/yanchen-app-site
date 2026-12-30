"""向量畫布與基本圖層：頭髮、脖子、衣身外形與皺褶、短褲。座標是骨架座標，身體中線 x=661。"""
import numpy as np

from cloth import Smooth
from limb import INK

SIZE, MID, LEGS = 1280, 661, 665          # 畫布、頭與上身的中線、兩腿的中線
BLACK = (12, 12, 12)
HEM, WAIST, CROTCH = 866, 812, 908        # 衣襬、褲頭（藏在衣服裡）、褲襠
EYE = (79, 408)                           # 眼睛中心離中線多遠、高度
Runs = list[list[tuple[float, float]]]


def curve(points: list, n: int = 60) -> np.ndarray:
    """通過每個點的平滑曲線（Catmull-Rom）"""
    p = np.asarray(points, float)
    if len(p) < 3:
        return p
    q, t = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]), np.linspace(0, 1, n, endpoint=False)[:, None]
    seg = [.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(q, q[1:], q[2:], q[3:])]
    return np.vstack([*seg, p[-1:]])


def outline(runs: Runs, center: float = MID) -> np.ndarray:
    return np.vstack([curve(r) for r in runs]) + (center, 0)


def flip(points: np.ndarray, center: float = MID) -> np.ndarray:
    return np.asarray(points, float) * (-1, 1) + (2 * center, 0)


def shade(color: tuple, k: float) -> tuple:
    """陰影色：淺色偏冷一點，深色只變暗"""
    return tuple(np.clip(np.array(color, float) * (k, k, min(1, k + .03) if k < 1 else k), 0, 255))


class Layer(Smooth):
    """一張圖層，座標是骨架座標"""

    def __init__(self, box: tuple, px: float = 1) -> None:
        super().__init__(box, px)

    def shape(self, points: np.ndarray, color: tuple, ink: float = INK) -> None:
        self.fill(points, color)
        self.stroke(np.vstack([points, points[:1]]), (ink, ink), BLACK)

    def line(self, points: list, a: float = 4.5, b: float = 1.4, color: tuple = BLACK, center: float = MID) -> None:
        self.stroke(curve(points) + (center, 0), (a, b), color, True)

    def image(self) -> np.ndarray:
        out, (x0, y0, x1, y1) = np.zeros((SIZE, SIZE, 4), np.uint8), self.box
        out[max(y0, 0):y1, x0:x1] = self.done()[max(-y0, 0):]
        return out


HEAD = (376, -40, 946, 600)


def hair(style: dict, tone: tuple, px: float) -> dict[str, Layer]:
    crown, fringe = outline(style['crown']), outline(style['fringe'])
    front, back = Layer(HEAD, px), Layer(HEAD, px)
    front.fill(np.vstack([crown, fringe]), tone)
    for patch in style['shine']:
        front.fill(outline([[*patch, patch[0]]]), tuple(np.array(tone, float) + 44), True)
    for points, a, b in style['lines']:
        front.line(points, a, b)
    front.stroke(np.vstack([crown, fringe]), (INK, INK), BLACK)
    # 後腦：外緣跟前髮一樣，下面收成圓弧，轉頭時露得出來
    y, w = np.array(style['back'], float).T
    low = curve([*zip(w, y), (0, y[-1] + 8), *zip(-w[::-1], y[::-1])]) + (MID, 0)
    ring = np.vstack([crown, low])
    back.fill(ring, shade(tone, .82))
    back.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    return {'hair_front': front, 'hair_back': back}


def throat(d: dict) -> np.ndarray:
    w, c = d['build']['neck'], Layer((540, 420, 790, 640))
    side = np.array([(w, 430), (w, 536), (w + 3, 560), (w + 12, 625)], float)
    ring = np.vstack([side, (side * (-1, 1))[::-1]]) + (MID, 0)
    c.fill(ring, d['skin'])
    c.fill(np.vstack([[(MID - 90, 420), (MID - 90, 536)], curve([(-60, 538), (0, 546), (60, 538)]) + (MID, 0), [(MID + 90, 536), (MID + 90, 420)]]), shade(d['skin'], .84), True)
    for way in (1, -1):
        c.stroke(curve(side) * (way, 1) + (MID, 0), (INK, INK), BLACK)
    return c.image()


def trunk(b: dict) -> np.ndarray:
    """衣身的外形：領口外側 → 肩膀圓弧（藏進袖子）→ 身側 → 衣襬。只有右半邊"""
    top, wide = b['collar'], b['chest'] + 1
    x = np.linspace(top, wide, 40)
    arc = b['slope'] + (630 - b['slope']) * (1 - np.sqrt(np.clip(1 - ((x - top) / (wide - top)) ** 2, 0, 1)))
    side = curve([(b['chest'], 640), (b['waist'], 760), (b['hem'], HEM - 6)])
    return np.vstack([np.stack([x, arc], 1), side])


BODY = (460, 500, 862, 900)


def folds(c: Layer, b: dict, dark: tuple) -> None:
    """衣服兩側與下擺的陰影、皺褶"""
    w, h = b['waist'], b['hem']
    c.fill(np.vstack([curve([(b['chest'] + 6, 640), (w - 18, 710), (w - 27, 780), (h - 44, 840), (h - 78, HEM + 20)]), [(h + 30, HEM + 20)]]) + (MID, 0), dark, True, 1)
    for points in ([(w - 4, 742), (w - 26, 756), (w - 44, 778)], [(-w + 4, 752), (-w + 24, 768), (-w + 38, 792)], [(h - 6, 820), (h - 32, 812), (h - 52, 818)], [(-h + 6, 812), (-h + 26, 806), (-h + 44, 812)]):
        c.line(points, 4.2, 1.2)


def shorts(d: dict) -> np.ndarray:
    """正面的短褲。兩條褲管從褲襠往下分開，腿在後面另外畫"""
    b, tone, c = d['build'], d['shorts'], Layer((440, 800, 890, 1010))
    top, out, end = b['hem'] - 12, b['shorts'], b['short_end']
    leg = [[(top - 6, WAIST), (top, 860), (out - 3, 930), (out, end - 8)], [(out, end - 8), (out * .55, end + 3), (9, end - 1)], [(9, end - 1), (6, 940), (0, CROTCH)]]
    half = outline(leg, 0)
    ring = np.vstack([half, (half * (-1, 1))[::-1]]) + (LEGS, 0)
    c.fill(ring, tone)
    for way in (-1, 1):
        inner = np.array([(4, 900), (36, 940), (44, end + 10), (4, end + 10)], float) * (way, 1) + (LEGS, 0)
        c.fill(inner, shade(tone, .8), True, 1.5)
        c.line([(way * 8, 902), (way * 30, 908), (way * 50, 904)], 4.4, 1.2, center=LEGS)
        c.line([(way * (out - 4), 922), (way * (out - 18), 928), (way * (out - 28), 940)], 4, 1.2, center=LEGS)
        c.stroke(curve([(way * out, end - 17), (way * out * .55, end - 7), (way * 8, end - 11)]) + (LEGS, 0), (2.4, 2.4), shade(tone, .55), True)
    c.line([(0, 866), (0, CROTCH)], 4.4, 4.4, center=LEGS)
    c.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    return c.image()
