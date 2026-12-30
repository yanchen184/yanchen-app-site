"""用向量畫的手勢與漫畫符號。座標是骨架單位，手腕在 (0, 0)、手指朝上（y 為負），以畫面右邊的手為準。
每隻手由幾塊疊起來：blob 是手掌輪廓，finger 是一節圓頭的手指，line 是摺線，join 是連成一塊、只描外框的幾個部分。後畫的蓋住先畫的。"""
import cv2
import numpy as np

INK, OVER = 7, 6                                  # 墨線粗細跟袖子一樣；放大 OVER 倍畫完再縮小
BLACK = 12
SHADE = np.array([1, .87, .80])                   # 陰影是膚色乘上這個比例

HANDS = {
    'ok': [
        ('join', [
            ('finger', [(24, -44), (34, -78), (42, -102)], 10),
            ('finger', [(9, -50), (14, -92), (18, -121)], 11),
            ('finger', [(-6, -50), (-8, -92), (-9, -124)], 11.5),
            ('blob', [(-27, 14), (-27, -12), (-23, -40), (-17, -62), (0, -70), (24, -64), (35, -46), (34, -22), (27, 14)]),
            ('finger', [(-10, -54), (-20, -80), (-36, -93), (-53, -88), (-62, -72)], 10.5),
            ('finger', [(-8, -14), (-32, -22), (-52, -38), (-63, -60)], 11),
        ]),
        ('line', [(-73, -64), (-62, -68), (-51, -71)], 6),
        ('line', [(-20, -36), (-8, -30), (0, -14)], 4.5),
    ],
    'pump': [
        ('blob', [(-26, 14), (-29, -10), (-37, -30), (-38, -62), (-26, -78), (0, -82), (26, -78), (38, -62), (37, -30), (29, -10), (26, 14)]),
        ('finger', [(27, -68), (27, -48)], 10.5),
        ('finger', [(-26, -68), (-26, -48)], 10.5),
        ('finger', [(10, -73), (10, -47)], 11.5),
        ('finger', [(-8, -74), (-8, -47)], 11.5),
        ('finger', [(-32, -22), (-16, -32), (14, -36)], 11.5),
        ('line', [(22, -10), (13, -16), (0, -18)], 4.5),
    ],
    'hook': [
        ('join', [
            ('finger', [(16, -14), (36, -34), (30, -52)], 11),
            ('finger', [(-24, -52), (-25, -66)], 11),
            ('finger', [(-9, -54), (-9, -74)], 11.5),
            ('finger', [(7, -54), (8, -76)], 11.5),
            ('finger', [(23, -52), (25, -70)], 11.5),
            ('blob', [(-26, 14), (-29, -14), (-35, -40), (-34, -58), (0, -62), (35, -58), (36, -40), (30, -14), (26, 14)]),
        ]),
        ('line', [(-17, -76), (-16, -64), (-15, -54)], 6),
        ('line', [(-1, -84), (0, -68), (0, -54)], 6),
        ('line', [(16, -82), (16, -66), (15, -54)], 6),
        ('line', [(20, -22), (27, -32), (26, -44)], 5),
    ],
    'cover': [
        ('join', [
            ('finger', [(16, -14), (38, -40), (48, -64)], 11),
            ('finger', [(-23, -54), (-28, -92)], 11),
            ('finger', [(-8, -56), (-10, -110)], 11.5),
            ('finger', [(8, -56), (9, -116)], 11.5),
            ('finger', [(24, -54), (27, -106)], 11.5),
            ('blob', [(-26, 14), (-29, -14), (-34, -40), (-34, -56), (0, -60), (35, -56), (36, -40), (30, -14), (26, 14)]),
        ]),
        ('line', [(-19, -101), (-17, -78), (-15, -56)], 6),
        ('line', [(-1, -116), (0, -88), (0, -56)], 6),
        ('line', [(18, -112), (17, -84), (16, -56)], 6),
    ],
}

WRIST = [(-26, 14), (-29, -14)]
# 短袖角色的其他手掌：沒有袖口蓋住手腕，全部用同一個手腕寬度畫
BARE = {
    'fist': [
        ('blob', [*WRIST, (-35, -30), (-33, -50), (-16, -60), (8, -60), (28, -50), (35, -30), (29, -12), (26, 14)]),
        ('finger', [(22, -16), (27, -32), (17, -44)], 9),
        ('line', [(-14, -57), (-12, -50), (-13, -42)], 5),
        ('line', [(3, -58), (4, -52), (2, -45)], 5),
    ],
    'open': [
        ('join', [
            ('finger', [(-14, -12), (-34, -32), (-46, -52)], 10.5),
            ('finger', [(-21, -50), (-28, -80)], 10),
            ('finger', [(-7, -52), (-10, -92)], 11),
            ('finger', [(9, -52), (11, -91)], 11),
            ('finger', [(23, -50), (30, -78)], 10),
            ('blob', [*WRIST, (-33, -36), (-32, -52), (0, -58), (33, -52), (35, -36), (30, -12), (26, 14)]),
        ]),
    ],
    'wave': [
        ('join', [
            ('finger', [(-14, -14), (-42, -38), (-62, -62)], 11.5),
            ('finger', [(-21, -52), (-37, -104)], 11),
            ('finger', [(-7, -54), (-12, -118)], 12),
            ('finger', [(9, -54), (16, -116)], 12),
            ('finger', [(24, -52), (42, -98)], 11),
            ('blob', [*WRIST, (-34, -38), (-33, -56), (0, -62), (35, -56), (37, -38), (30, -12), (26, 14)]),
        ]),
        ('line', [(-20, -22), (-6, -30), (0, -44)], 4),
    ],
    'point': [
        ('join', [
            ('finger', [(-23, -46), (-24, -90), (-25, -128)], 12.5),
            ('blob', [*WRIST, (-36, -32), (-36, -58), (-16, -74), (10, -76), (30, -70), (39, -52), (37, -28), (29, -10), (26, 14)]),
        ]),
        ('finger', [(0, -68), (0, -46)], 11),
        ('finger', [(17, -67), (17, -46)], 10.5),
        ('finger', [(32, -60), (31, -42)], 9),
        ('finger', [(-22, -22), (-6, -32), (18, -35)], 11),
    ],
    'thumb': [
        ('join', [
            ('finger', [(-12, -18), (-40, -36), (-76, -52)], 12.5),
            ('blob', [*WRIST, (-35, -34), (-36, -60), (-24, -76), (0, -80), (26, -76), (38, -58), (37, -30), (29, -10), (26, 14)]),
        ]),
        ('finger', [(27, -66), (27, -44)], 10),
        ('finger', [(10, -71), (10, -45)], 11),
        ('finger', [(-8, -71), (-8, -45)], 11),
        ('finger', [(-25, -66), (-25, -46)], 10),
    ],
    'clap': [
        ('blob', [*WRIST, (-31, -40), (-28, -68), (-17, -98), (-2, -116), (12, -110), (24, -80), (33, -48), (31, -14), (26, 14)]),
        ('line', [(-5, -106), (-11, -84), (-13, -62)], 5),
        ('line', [(7, -103), (4, -82), (1, -60)], 5),
        ('line', [(30, -46), (19, -58), (15, -74)], 5),
    ],
}

YELLOW, BLUE = (247, 196, 45), (150, 200, 232)
# 符號：筆畫、筆畫半徑、顏色
PROPS = {
    'ask': ([[(-25, -34), (-20, -52), (0, -60), (21, -52), (27, -34), (18, -17), (3, -6), (0, 12)], [(0, 39), (0, 40)]], 9, YELLOW),
    'gasp': ([[(-19, -42), (-16, 6)], [(21, -46), (15, 4)], [(-16, 37), (-16, 38)], [(14, 36), (14, 37)]], 8.5, YELLOW),
    'zzz': ([[(-21, -24), (21, -24)], [(21, -24), (-21, 24)], [(-21, 24), (21, 24)]], 7, BLUE),
}


def curve(points, n=160):
    p = np.array(points, float)
    at = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    t = np.linspace(0, at[-1], n)
    out = np.stack([np.interp(t, at, p[:, i]) for i in (0, 1)], 1)
    if len(p) > 2:
        out = np.stack([cv2.GaussianBlur(out[:, i].reshape(1, -1), (0, 0), n / 14, borderType=cv2.BORDER_REPLICATE)[0] for i in (0, 1)], 1)
    return out


class Canvas:
    def __init__(self, box, px):
        self.box, self.k = box, px * OVER
        self.size = tuple(round((box[i + 2] - box[i]) * px) for i in (0, 1))
        self.rgb = np.zeros((self.size[1] * OVER, self.size[0] * OVER, 3), np.float32)
        self.a = np.zeros(self.rgb.shape[:2], np.float32)

    def at(self, points):
        return np.round((np.asarray(points, float) - self.box[:2]) * self.k * 16).astype(np.int32)

    def tube(self, points, radius):
        m = np.zeros(self.a.shape, np.uint8)
        for (x, y), r in zip(self.at(points), np.broadcast_to(radius, len(points))):
            cv2.circle(m, (int(x), int(y)), round(r * self.k * 16), 255, -1, cv2.LINE_AA, 4)
        return m.astype(np.float32) / 255

    def fill(self, points):
        return cv2.fillPoly(np.zeros(self.a.shape, np.uint8), [self.at(points)], 255, cv2.LINE_AA, 4).astype(np.float32) / 255

    def shape(self, kind, points, *rest):
        """一塊手掌或手指：描線的範圍、裡面膚色的範圍"""
        half = rest[-1]
        if kind == 'finger':
            path = curve(points)
            return self.tube(path, rest[0] + half), self.tube(path, rest[0] - half)
        rim = curve(points, 260)                                            # 手腕那一邊不描線，伸進袖口
        body, line = self.fill(rim), self.tube(rim, half)
        return np.maximum(body, line), body * (1 - line)

    def paint(self, mask, color):
        x, y, w, h = cv2.boundingRect((mask > 0).astype(np.uint8))
        at = np.s_[y:y + h, x:x + w]                                        # 只算蓋到的範圍
        m = mask[at]
        self.rgb[at] = self.rgb[at] * (1 - m[..., None]) + np.array(color, np.float32) * m[..., None]
        self.a[at] = np.maximum(self.a[at], m)

    def done(self):
        a = cv2.resize(self.a, self.size, interpolation=cv2.INTER_AREA)
        rgb = cv2.resize(self.rgb * self.a[..., None], self.size, interpolation=cv2.INTER_AREA) / np.maximum(a, 1e-3)[..., None]
        return np.dstack([rgb, a * 255]).clip(0, 255).round().astype(np.uint8)


def gesture(name, tone, px, bare=False):
    """畫一隻手。bare 是沒有袖口的手，手腕不加陰影。回傳 RGBA（每單位 px 個像素）與範圍 (x0, y0, x1, y1)"""
    box, tone = (-96, -148, 72, 22) if bare else (-84, -146, 72, 22), np.array(tone, np.float32)
    c, half = Canvas(box, px), INK / 2
    for kind, *spec in {**HANDS, **BARE}[name]:
        if kind == 'line':
            path = curve(spec[0], 60)
            c.paint(c.tube(path, spec[1] / 2 * (1 - .55 * np.linspace(0, 1, 60))), (BLACK,) * 3)
            continue
        ink, skin = zip(*(c.shape(*s, half) for s in (spec[0] if kind == 'join' else [(kind, *spec)])))
        c.paint(np.maximum.reduce(ink), (BLACK,) * 3)
        inner = np.maximum.reduce(skin)
        c.paint(inner, tone)
        if bare:
            continue
        low = cv2.GaussianBlur(c.fill([(-24, 2), (26, 2), (28, -20), (8, -12), (-10, -12)]), (0, 0), 5 * c.k)
        c.paint(low * .6 * inner, tone * SHADE)
    return c.done(), box


def prop(name, px):
    """畫一個符號，中心在 (0, 0)"""
    strokes, r, color = PROPS[name]
    box = (-46, -76, 46, 60)
    c = Canvas(box, px)
    paths = [curve(s) for s in strokes]
    for wide, ink in ((r + INK, (BLACK,) * 3), (r, color)):
        for path in paths:
            c.paint(c.tube(path, wide), ink)
    return c.done(), box


if __name__ == '__main__':
    import sys
    from PIL import Image
    arts = [gesture(k, (255, 245, 230), 3, k in BARE)[0] for k in {**HANDS, **BARE}] + [prop(k, 3)[0] for k in PROPS]
    out, x = Image.new('RGBA', (sum(a.shape[1] for a in arts), max(a.shape[0] for a in arts)), (120, 150, 180, 255)), 0
    for a in arts:
        out.alpha_composite(Image.fromarray(a), (x, 0))
        x += a.shape[1]
    out.save(sys.argv[1])
