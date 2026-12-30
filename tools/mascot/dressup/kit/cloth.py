"""長髮與裙子的圖：用向量畫背後的長髮與胸前兩束，把裙子從角色圖切出來。執行時的擺動在 public/mascot/cloth.js。

skin.json 的欄位：
  long_hair.back   [[y, 半寬], …]，背後那片頭髮的輪廓，最後一格是髮尾
  long_hair.lock   [[x, y, 半寬], …]，胸前一束的中心線（畫面左邊，右邊鏡射）
  tails            雙馬尾：root 是左邊髮圈的位置（右邊鏡射），shape 是 [[離髮圈的長度, 半寬], …]，out 是髮根與髮尾往外張的角度（度），tie 是髮圈半徑，color 是髮圈顏色 [R, G, B]
  skirt            腰的左右 x0、x1 與高度 y，左右緣的角度 left、right，裙片長度 edge（兩側）、mid（中間）"""
import cv2
import numpy as np
from scipy.interpolate import PchipInterpolator

from limb import INK

BLACK = (12, 12, 12)
MIDDLE = 661                    # 頭的中線
OVER = 4                        # 放大畫完再縮小


def smooth(points: np.ndarray, n: int = 240) -> np.ndarray:
    """通過這些點的平滑曲線"""
    p = np.asarray(points, float)
    at = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    return PchipInterpolator(at, p)(np.linspace(0, at[-1], n))


class Pad:
    """box 範圍的畫布，座標用骨架單位"""

    def __init__(self, box: tuple, px: float) -> None:
        self.box, self.k = box, px * OVER
        self.size = (round((box[2] - box[0]) * px), round((box[3] - box[1]) * px))
        self.rgb = np.zeros((self.size[1] * OVER, self.size[0] * OVER, 3), np.float32)
        self.a = np.zeros(self.rgb.shape[:2], np.float32)

    def at(self, points: np.ndarray) -> np.ndarray:
        return np.round((np.asarray(points, float) - self.box[:2]) * self.k * 16).astype(np.int32)

    def fill(self, points: np.ndarray, color: tuple, inside: bool = False, soft: float = 0) -> None:
        self.lay(cv2.fillPoly(np.zeros(self.a.shape, np.uint8), [self.at(points)], 255, cv2.LINE_AA, 4), color, inside, soft * self.k)

    def stroke(self, points: np.ndarray, wide: tuple, color: tuple, inside: bool = False) -> None:
        """wide 是起筆與收筆的粗細"""
        p = np.asarray(points, float)
        n = int(np.hypot(*np.diff(p, axis=0).T).sum() * self.k / 2) + 2                  # 每兩個像素點一下，細線才連得起來
        u = np.linspace(0, len(p) - 1, n)
        m, p = np.zeros(self.a.shape, np.uint8), np.stack([np.interp(u, np.arange(len(p)), p[:, i]) for i in (0, 1)], 1)
        at = self.at(p)
        for i, q in enumerate(at):
            r = wide[0] + (wide[1] - wide[0]) * i / max(len(p) - 1, 1)
            cv2.circle(m, (int(q[0]), int(q[1])), round(r / 2 * self.k * 16), 255, -1, cv2.LINE_AA, 4)
        self.lay(m, color, inside)

    def lay(self, mask: np.ndarray, color: tuple, inside: bool, blur: float = 0) -> None:
        """把一塊顏色疊上去，只算蓋到的範圍"""
        x, y, w, h = cv2.boundingRect(mask)
        if not w:
            return
        r = int(blur * 5) + 2 if blur else 0
        at = np.s_[max(y - r, 0):y + h + r, max(x - r, 0):x + w + r]
        m, under = mask[at].astype(np.float32) / 255, self.a[at]
        if blur:
            m = cv2.GaussianBlur(m, (0, 0), blur)
        if inside:
            m = m * under
        a = m + under * (1 - m)
        self.rgb[at] = (np.array(color, np.float32) * m[..., None] + self.rgb[at] * (under * (1 - m))[..., None]) / np.maximum(a, 1e-4)[..., None]
        self.a[at] = a

    def done(self) -> np.ndarray:
        a = cv2.resize(self.a, self.size, interpolation=cv2.INTER_AREA)
        rgb = cv2.resize(self.rgb * self.a[..., None], self.size, interpolation=cv2.INTER_AREA) / np.maximum(a, 1e-3)[..., None]
        return np.dstack([rgb.clip(0, 255), a * 255]).round().astype(np.uint8)


class Smooth(Pad):
    """照長度重新取點再描線：曲線的點疏密不一時，線一樣連續"""

    def stroke(self, points: np.ndarray, wide: tuple, color: tuple, inside: bool = False) -> None:
        p = np.asarray(points, float)
        at = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
        t = np.unique(np.concatenate([np.linspace(0, at[-1], max(2, int(at[-1] / 2))), at]))
        super().stroke(np.stack([np.interp(t, at, p[:, i]) for i in (0, 1)], 1), wide, color, inside)


def back_hair(spec: list, tone: np.ndarray, px: float) -> tuple[np.ndarray, tuple]:
    """背後那一片：兩側微微外開，髮尾是一撮一撮的尖角。回傳 RGBA 與範圍"""
    y, w = np.array(spec, float).T
    end, tip = y[-1], 46
    side = smooth(np.stack([-w, y], 1))
    wide = PchipInterpolator(y, w)
    teeth = [(-1, 0), (-.80, .85), (-.66, .10), (-.42, 1.0), (-.24, .16), (.02, .92), (.22, .12), (.45, 1.0), (.64, .10), (.82, .85), (1, 0)]
    hem = []
    for (a, ya), (b, yb) in zip(teeth, teeth[1:]):
        t = np.linspace(0, 1, 24)
        bulge = np.sin(np.pi * t) * (7 if yb > ya else -7) * (1 if b > a else -1)
        hem += list(np.stack([(a + (b - a) * t) * w[-1] + bulge * .6, end + (ya + (yb - ya) * t) * tip + np.abs(bulge)], 1))
    outline = np.vstack([side, hem, (side * [-1, 1])[::-1]]) + [MIDDLE, 0]
    box = (MIDDLE - w.max() - 14, y[0] - 4, MIDDLE + w.max() + 14, end + tip + 18)
    pad = Pad(box, px)
    pad.fill(outline, tone)
    at = lambda u, y0, y1, sag: np.stack([MIDDLE + wide(np.clip(np.linspace(y0, y1, 160), y[0], end)) * u + sag * np.sin(np.linspace(0, np.pi, 160)), np.linspace(y0, y1, 160)], 1)
    pad.fill(np.vstack([at(-.55, y[0], end, 0), at(.55, y[0], end, 0)[::-1]]), tone * .88, True, 9)
    for u, a, b, sag in ((-.66, .30, 1.0, 5), (-.24, .45, 1.0, -4), (.22, .40, 1.0, 5), (.64, .28, 1.0, -5), (-.84, .55, .92, 3), (.84, .50, .90, -3), (-.45, .62, .95, 3), (.44, .66, .97, -3)):
        pad.stroke(at(u, end + (y[0] - end) * (1 - a), end + (b - 1) * 260 + 8, sag)[::-1], (3.4, 1.0), BLACK, True)
    pad.stroke(outline, (INK, INK), BLACK)
    return pad.done(), box


def lock(spec: list, tone: np.ndarray, px: float) -> tuple[np.ndarray, tuple]:
    """胸前左邊的一束：上端藏在側髮底下，往下收成兩個尖"""
    x, y, w = np.array(spec, float).T
    c, r = smooth(np.stack([x, y], 1)), smooth(np.stack([w, y], 1))[:, 0]
    left, right = c - np.stack([r, r * 0], 1), c + np.stack([r, r * 0], 1)
    cx, end, k = c[-1, 0], c[-1, 1], r[-1]
    t = np.linspace(0, 1, 30)[:, None]
    curve = lambda a, m, b: (1 - t) ** 2 * np.array(a) + 2 * t * (1 - t) * np.array(m) + t ** 2 * np.array(b)
    tips = np.vstack([curve(left[-1], (cx - k * .95, end + 26), (cx - k * .15, end + 50)), curve((cx - k * .15, end + 50), (cx + k * .05, end + 30), (cx + k * .12, end + 12)),
                      curve((cx + k * .12, end + 12), (cx + k * .35, end + 26), (cx + k * .62, end + 32)), curve((cx + k * .62, end + 32), (cx + k * .98, end + 14), right[-1])])
    outline = np.vstack([left, tips, right[::-1]])
    box = (outline[:, 0].min() - 8, y[0] - 4, outline[:, 0].max() + 8, end + 58)
    pad = Pad(box, px)
    pad.fill(outline, tone)
    pad.fill(np.vstack([c + np.stack([r * .35, r * 0], 1), right[::-1]]), tone * .86, True, 2.5)
    pad.stroke((c + np.stack([r * .12, r * 0], 1))[60:][::-1], (3.2, 1.0), BLACK, True)
    pad.stroke((c - np.stack([r * .42, r * 0], 1))[130:225], (1.0, 2.2), BLACK, True)
    pad.stroke(outline, (INK, INK), BLACK)
    return pad.done(), box


def tail(spec: list, tone: np.ndarray, px: float) -> tuple[np.ndarray, tuple]:
    """一束馬尾，直的：橫座標是離中心線的距離，縱座標是離髮圈的長度。spec 是 [[長度, 半寬], …]"""
    return lock([[0, s, w] for s, w in spec], tone, px)


def tie(radius: float, color: tuple, px: float) -> tuple[np.ndarray, tuple]:
    """髮圈，中心在 (0, 0)"""
    t = np.linspace(0, 2 * np.pi, 160)
    ring = np.stack([(radius + 1.6 * np.cos(7 * t)) * np.cos(t), (radius + 1.6 * np.cos(7 * t)) * np.sin(t)], 1)
    box = (-radius - 8, -radius - 8, radius + 8, radius + 8)
    pad = Pad(box, px)
    pad.fill(ring, color)
    for a in (.5, 1.7, 2.9, 4.1, 5.3):
        way = np.array([np.cos(a), np.sin(a)])
        pad.stroke(np.stack([way * radius * .95, way * radius * .45]), (2.6, 1), BLACK, True)
    pad.stroke(ring, (INK, INK), BLACK)
    return pad.done(), box


def skirt_point(s: dict, c: np.ndarray, t: np.ndarray) -> np.ndarray:
    """跟 cloth.js 的 skirtPoint 相同的公式，靜止姿勢"""
    x, length, a = s['x0'] + (s['x1'] - s['x0']) * c, s['edge'] + (s['mid'] - s['edge']) * (1 - (2 * c - 1) ** 2), s['left'] + (s['right'] - s['left']) * c
    down = np.maximum(t, 0)
    return np.stack([x + np.sin(a) * length * down, s['y'] + np.where(t < 0, t, np.cos(a) * t) * length], -1)
