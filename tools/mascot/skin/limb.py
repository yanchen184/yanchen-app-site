"""一條袖子貫穿所有動作：貼圖攤平成 (s, d)，s 是沿手臂中心線的長度，d 是離中心線的距離（正的是外側）。
執行時 rig.js 沿彎曲的中心線擺回去，長度與寬度不會隨角度改變。換動作只換手掌。座標以畫面右邊的手為準，左手鏡射。"""
import cv2
import numpy as np

LIMB = {
    'shoulder': [760, 581], 'mirror': 668.5,
    'length': 291, 'elbow': 150, 'arc': 32,       # 手肘在 s=150，前後各 32 是彎曲區
    'rest': [0.349, -0.175],                      # 垂手時上臂角度（0 朝下、正的往外抬）、手肘彎曲角度
}
HALF, CUFF, CAP, INK = 45, 247, 42, 7             # 半寬、袖口起點、肩膀往內延伸、墨線粗細
FRONT = 172                                       # 從這裡開始的前臂要畫在頭髮與圍巾前面
FOLDS = ('rest', 'lift', 'in', 'out', 'deep')     # 皺褶圖層：垂手、抬起、往身體內側折、往外側折、折到底。rig.js 依角度淡入

# 手掌：fist 是把伸出的食指收起來（top 是新的指節外緣，base 以下保留原圖）；poly 是姿勢圖上圈住手掌的範圍（外緣寬鬆、手腕處貼著袖口），wrist 是手腕中心，axis 是手掌朝向
HANDS = {
    'point': {'wrist': (1021, 503), 'axis': (1, -.30), 'poly': [(1012, 484), (1026, 462), (1070, 440), (1160, 405), (1185, 425), (1170, 460), (1125, 495), (1128, 540), (1100, 565), (1055, 575), (1050, 546), (1030, 544), (1012, 538)]},
    'thumb': {'wrist': (858, 552), 'axis': (.75, -.66), 'poly': [(829, 516), (832, 480), (834, 425), (880, 425), (880, 478), (930, 478), (930, 570), (902, 584), (882, 579), (866, 572), (852, 555), (838, 536)]},
    'think': {'wrist': (642, 552), 'axis': (-.72, -.69), 'poly': [(662, 536), (646, 505), (612, 478), (580, 450), (560, 460), (560, 545), (585, 566), (606, 560), (631, 566)],
              'fist': {'top': [(573, 499), (577, 490), (588, 483), (602, 479), (616, 480), (628, 486), (640, 498)], 'base': [(634, 502), (616, 499), (604, 493), (580, 493)]}},
    'clap': {'wrist': (661, 606), 'axis': (-.05, -1), 'poly': [(620, 495), (690, 495), (688, 585), (679, 606), (663, 624), (645, 630), (632, 604), (618, 580)]},
}
HAND_SCALE = 1.0


def edges(s):
    """外側、內側的半寬：肩膀寬、手肘收、前臂鼓起、進袖口前收緊"""
    bell = lambda at, wide: np.exp(-((s - at) / wide) ** 2)
    neck = 1 / (1 + np.exp(-(s - CUFF + 5) / 3.2))
    flare = 40 + 3 * np.clip((s - CUFF) / 40, 0, 1)
    wob = .7 * np.sin(s / 17) + .5 * np.sin(s / 7.3 + 1)
    out = HALF + 2 * bell(30, 40) - 2.5 * bell(142, 26) + 4 * bell(212, 26) + wob
    inn = HALF - 1.5 * bell(142, 30) + 3 * bell(216, 24) - wob
    return out * (1 - neck) + flare * neck, inn * (1 - neck) + flare * neck


def shadow(cloth):
    """布的陰影色：淺色布偏暖，有顏色的布同色變深"""
    c = np.array(cloth, np.float32)
    pale = (c.max() - c.min()) / c.max() < .25
    return c * (np.array([.93, .83, .75]) if pale else np.array([.80, .77, .86]))


class Sheet:
    """攤平的袖子畫布，放大 over 倍畫完再縮小"""

    def __init__(self, px, over=3):
        self.box, self.over, self.k = (-CAP - 3, -56, LIMB['length'] + 4, 56), over, px * over
        self.w, self.h = round((self.box[2] - self.box[0]) * self.k), round((self.box[3] - self.box[1]) * self.k)
        self.s, self.d = np.meshgrid(self.box[0] + (np.arange(self.w) + .5) / self.k, self.box[1] + (np.arange(self.h) + .5) / self.k)
        self.out, self.inn = edges(self.s)
        cap = np.clip(1 - (np.minimum(self.s, 0) / CAP) ** 2, 0, 1) ** .5
        end = LIMB['length'] - 5 * np.clip((np.abs(self.d) - 34) / 9, 0, 1) ** 2          # 袖口的角修圓
        self.shape = (self.d < self.out * cap) & (self.d > -self.inn * cap) & (self.s > -CAP) & (self.s < end)
        self.end = end
        self.rgb = np.zeros((self.h, self.w, 3), np.float32)
        self.a = np.zeros((self.h, self.w), np.float32)

    def tint(self, mask, color, soft=0):
        """疊一層顏色；mask 是 0～1"""
        m = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), soft * self.k) if soft else mask.astype(np.float32)
        a = m + self.a * (1 - m)
        self.rgb = (np.array(color, np.float32) * m[..., None] + self.rgb * (self.a * (1 - m))[..., None]) / np.maximum(a, 1e-4)[..., None]
        self.a = a

    def region(self, points):
        m = np.zeros((self.h, self.w), np.uint8)
        cv2.fillPoly(m, [np.round([((x - self.box[0]) * self.k, (y - self.box[1]) * self.k) for x, y in points]).astype(np.int32)], 1)
        return m

    def stroke(self, a, b, sag, wide, color, blunt=.15):
        """一筆：從 a 粗粗下筆，到 b 收尖；sag 是弧度"""
        m, t = np.zeros((self.h, self.w), np.uint8), np.linspace(0, 1, 90)
        n = np.array([a[1] - b[1], b[0] - a[0]], float)
        n /= np.hypot(*n) or 1
        for q in t:
            x, y = np.array(a) + (np.array(b) - a) * q + n * sag * 4 * q * (1 - q)
            r = wide * (blunt + (1 - blunt) * (1 - q) ** .8) * min(1, .55 + q * 6)
            cv2.circle(m, (round((x - self.box[0]) * self.k * 16), round((y - self.box[1]) * self.k * 16)), round(r * self.k * 16), 1, -1, shift=4)
        self.tint(m, color)

    def done(self):
        self.a = self.a * self.shape
        size = (self.w // self.over, self.h // self.over)
        a = cv2.resize(self.a, size, interpolation=cv2.INTER_AREA)
        rgb = cv2.resize(self.rgb * self.a[..., None], size, interpolation=cv2.INTER_AREA) / np.maximum(a, 1e-3)[..., None]
        return np.dstack([rgb.clip(0, 255), a * 255]).round().astype(np.uint8)


BLACK = (12, 12, 12)


def sleeve(cloth, px):
    """袖子底圖：外形、下緣陰影、袖口。cloth 是衣服底色 (R,G,B)。回傳 RGBA 與範圍 (s0, d0, s1, d1)"""
    c, dark = Sheet(px), shadow(cloth)
    s, d, line = c.s, c.d, dark * .5
    c.tint(np.ones_like(s), cloth)
    wave = 4 * np.sin(s / 21) + 2.5 * np.sin(s / 9 + 2)
    c.tint(np.clip((-d - 20 + wave) / 5, 0, 1) * np.clip((s - 34) / 40, 0, 1) * np.clip((CUFF - s) / 14, 0, 1) * .55, dark, 1.2)
    c.tint(np.clip((s - 226) / 20, 0, 1) * (s < CUFF) * .35, dark, 1)
    light = np.minimum(np.array(cloth, np.float32) * 1.03, 255)
    bow = CUFF + 3 * (d / 43) ** 2
    c.tint(s > bow, light)
    c.tint((s > bow) * np.clip((-d - 6) / 10, 0, 1) * .6, dark)
    for i, at in enumerate((-31, -20, -8, 4, 15, 27)):                                  # 羅紋
        c.stroke((CUFF + 4 + i % 2 * 2, at), (LIMB['length'] - 7 - i * 5 % 7, at * 1.07 + 1), .8, 1.5, line if i % 3 == 1 else BLACK, .4)
    for a, b, sag, wide in (((245, 24), (216, 13), 3.5, 2.1), ((245, 6), (227, 2), -1.5, 1.4), ((245, -13), (212, -21), -3.5, 2.0), ((245, 34), (232, 30), 1, 1.4)):
        c.stroke(a, b, sag, wide, BLACK)
    for x, y in ((64, 24), (71, 23), (79, 23), (188, 22), (195, 23)):                   # 毛線的短針腳
        c.stroke((x, y), (x + 4, y - .5), 0, .9, line, .6)
    taper = lambda a, b: np.clip((s - a) / (b - a), 0, 1)
    press = INK * (1 + .13 * np.sin(s / 31 + .6))                                        # 手繪線的輕重
    c.tint((d > c.out - press * taper(-26, 4)) & (s > -26), BLACK)
    c.tint((d < -c.inn + press * taper(30, 58)) & (s > 30), BLACK)
    c.tint(s > c.end - INK * .8, BLACK)
    c.tint(np.abs(s - bow) < 2.4, BLACK)
    c.a *= 1 - np.clip((-14 - s) / 16, 0, 1) * np.clip((-d - 4) / 22, 0, 1)                # 疊在胸口的部分漸淡，接縫才看不到
    return c.done(), c.box


def folds(cloth, px, kind):
    """皺褶圖層，底是透明的，跟袖子底圖同樣大小"""
    c, dark = Sheet(px), shadow(cloth)
    line, core = dark * .5, (c.d < c.out - INK) & (c.d > -c.inn + INK)                   # 陰影不蓋到輪廓線
    if kind == 'rest':
        c.stroke((56, 43), (84, 27), -3, 1.9, BLACK)
        c.stroke((126, -43), (160, -21), 5, 2.2, BLACK)
        c.stroke((141, -43), (158, -33), 2, 1.3, line)
        c.stroke((158, 43), (180, 25), -4, 1.9, BLACK)
    if kind == 'lift':                                                                   # 腋下往外放射，肩頭一道折
        c.tint(core * c.region([(20, -56), (34, -20), (58, -14), (86, -30), (112, -56)]) * .75, dark, 2.5)
        for a, b, sag, wide in (((33, -43), (72, -15), 3, 2.6), ((37, -43), (92, -31), 2, 2.0), ((29, -42), (45, -8), 2, 2.0)):
            c.stroke(a, b, sag, wide, BLACK)
        c.stroke((26, -40), (27, -14), 1, 1.2, line)
        c.tint((c.d < -c.inn + INK * np.clip((c.s - 2) / 10, 0, 1)) & (c.s > 2), BLACK)      # 露在身體外面的下緣
        c.stroke((40, 43), (58, 24), -3, 2.0, BLACK)
        c.stroke((52, 43), (62, 34), -1, 1.2, line)
    if kind == 'deep':                                                                   # 從肘彎往外放射
        c.tint(core * c.region([(112, -56), (126, -14), (150, 4), (176, -14), (196, -56)]) * .8, dark, 2)
        for a, b, sag, wide in (((151, -34), (146, 14), 3, 2.7), ((160, -32), (172, 8), -3, 2.2)):
            c.stroke(a, b, sag, wide, BLACK)
        c.stroke((132, 33), (147, 36), 1.5, 1.7, BLACK)
        c.stroke((158, 35), (170, 32), 1, 1.3, line)
    if kind in ('in', 'out'):                                                            # 手肘：內側擠出折線，外側撐緊
        k = 1 if kind == 'out' else -1
        c.tint(core * c.region([(118, 56 * k), (138, 20 * k), (154, 2 * k), (170, 20 * k), (190, 56 * k)]) * .7, dark, 2.5)
        for a, b, sag, wide in (((149, 46 * k), (160, 2 * k), 3 * k, 3.0), ((141, 45 * k), (113, 20 * k), -4 * k, 2.4), ((160, 45 * k), (190, 17 * k), 4 * k, 2.3), ((146, 30 * k), (134, 8 * k), 2 * k, 1.6)):
            c.stroke(a, b, sag, wide, BLACK)
        c.stroke((136, 38 * k), (122, 31 * k), 0, 1.2, line)
        c.stroke((134, -31 * k), (152, -35 * k), 1.5 * k, 1.8, BLACK)
        c.stroke((160, -34 * k), (170, -31 * k), .5 * k, 1.4, line)
    return c.done()


def curl(art, origin, fist, tone, over=4):
    """把伸出的食指收成指節：top 以上清掉，top 到 base 之間填膚色，再沿 top 補墨線"""
    t = np.linspace(0, 1, 60)
    knots = np.array(fist['top'], float) - origin
    at = np.linspace(0, 1, len(knots))
    top = np.stack([cv2.GaussianBlur(np.interp(t, at, knots[:, i]).reshape(1, -1), (0, 0), 3, borderType=cv2.BORDER_REPLICATE)[0] for i in (0, 1)], 1)
    base = np.array(fist['base'], float) - origin
    h, w = art.shape[:2]
    pts = lambda p: [np.round(np.asarray(p) * over * 16).astype(np.int32)]
    shrink = lambda m: cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255
    big = lambda: np.zeros((h * over, w * over), np.uint8)
    above = shrink(cv2.fillPoly(big(), pts([*top, (top[-1][0], -60), (-60, -60), (-60, top[0][1])]), 255, shift=4))
    fill = shrink(cv2.fillPoly(big(), pts([*top, *base]), 255, shift=4))
    ink = shrink(cv2.polylines(big(), pts(top), False, 255, 7 * over, cv2.LINE_AA, 4))
    out = art.astype(np.float32)
    out[..., 3:] *= 1 - above
    out = out * (1 - fill) + np.array([*tone, 255], np.float32) * fill
    out = out * (1 - ink) + np.array([12, 12, 12, 255], np.float32) * ink
    return out.clip(0, 255).astype(np.uint8)


def palm(art, origin, name, tone):
    """從姿勢圖切出手掌，膚色對齊 tone。origin 是 art 左上角在姿勢圖的座標"""
    h = HANDS[name]
    m = np.zeros(art.shape[:2], np.uint8)
    cv2.fillPoly(m, [np.array(h['poly'], np.int32) - np.array(origin, np.int32)], 255)
    out = art.copy()
    out[..., 3] = np.minimum(out[..., 3], cv2.GaussianBlur(m, (0, 0), .6))
    lit = (out[..., 3] > 200) & (out[..., :3].min(-1) > 190)
    ratio = np.array(tone) / np.median(out[lit][:, :3], 0)
    v = out[..., :3].astype(np.float32)
    fade = np.clip((v.min(-1) - 120) / 70, 0, 1)[..., None]
    out[..., :3] = (v * (1 + (ratio - 1) * fade)).clip(0, 255).astype(np.uint8)
    if 'fist' in h:
        out = curl(out, origin, h['fist'], tone)
    ys, xs = np.nonzero(out[..., 3] > 4)
    x0, y0, x1, y1 = xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3
    x0, y0 = max(x0, 0), max(y0, 0)
    return out[y0:y1, x0:x1], (origin[0] + x0, origin[1] + y0)


def local(points, wrist, axis, scale=1.0):
    """姿勢圖座標 → 手掌的 (s, d)"""
    a = np.array(axis, float) / np.hypot(*axis)
    p = (np.asarray(points, float) - wrist) * scale
    return np.stack([p @ a, p @ np.array([a[1], -a[0]])], 1)


def flank(art, to_px, px, center):
    """衣身兩側到腋下：手臂抬起來才看得到的地方。照下方的側邊往上延伸，外面的布去掉，邊緣補墨線。
    to_px(x, y) 是骨架座標 → art 的像素"""
    out = art.copy()
    ink = INK * px
    side = lambda y, k: (lambda row: row.max() if k > 0 else row.min())(np.nonzero(art[y, slice(*sorted((to_px(center, 0)[0], to_px(center + k * 160, 0)[0]))), 3] > 128)[0]) + min(to_px(center, 0)[0], to_px(center + k * 160, 0)[0])
    top, armpit, low, base = (to_px(0, y)[1] for y in (560, 604, 672, 716))
    for k in (1, -1):
        a, b = side(low, k), side(base, k)
        real = np.convolve(np.pad([side(y, k) for y in range(low, base + 1)], 4, 'edge'), np.ones(9) / 9, 'valid')
        for y in range(top, base):
            edge = a + (a - b) * (low - y) / (base - low) if y < low else real[y - low]
            x = np.arange(*sorted((to_px(center + k * 60, 0)[0], to_px(center + k * 170, 0)[0])))
            inside = (edge - x) * k
            out[y, x, 3] = np.minimum(out[y, x, 3], np.clip(inside + .5, 0, 1) * 255)
            if y > armpit:
                q = (np.clip(ink - inside, 0, 1) * np.clip((y - armpit) / 12, 0, 1) * np.clip((base - y) / 24, 0, 1))[:, None]
                out[y, x, :3] = out[y, x, :3] * (1 - q) + 12 * q
                out[y, x, 3] = np.maximum(out[y, x, 3], np.clip(inside + .5, 0, 1) * (inside < ink + 2) * 255)
    return out
