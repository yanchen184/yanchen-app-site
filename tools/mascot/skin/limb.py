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
FRONT = 172                                       # 從這裡開始的前臂要畫在圍巾前面

# 手掌：poly 是姿勢圖上圈住手掌的範圍（外緣寬鬆、手腕處貼著袖口），wrist 是手腕中心，axis 是手掌朝向
HANDS = {
    'point': {'wrist': (1021, 503), 'axis': (1, -.30), 'poly': [(1012, 484), (1026, 462), (1070, 440), (1160, 405), (1185, 425), (1170, 460), (1125, 495), (1128, 540), (1100, 565), (1055, 575), (1050, 546), (1030, 544), (1012, 538)]},
    'thumb': {'wrist': (858, 552), 'axis': (.75, -.66), 'poly': [(829, 516), (832, 480), (834, 425), (880, 425), (880, 478), (930, 478), (930, 570), (902, 584), (882, 579), (866, 572), (852, 555), (838, 536)]},
    'think': {'wrist': (642, 552), 'axis': (-.72, -.69), 'poly': [(662, 536), (646, 505), (612, 478), (580, 450), (560, 460), (560, 545), (585, 566), (606, 560), (631, 566)]},
    'clap': {'wrist': (661, 606), 'axis': (-.05, -1), 'poly': [(620, 495), (690, 495), (688, 585), (679, 606), (663, 624), (645, 630), (632, 604), (618, 580)]},
}
HAND_SCALE = 1.0


def edges(s):
    """外側、內側的半寬：到袖口前略鼓，袖口收一點"""
    puff = np.exp(-((s - 208) / 34) ** 2)
    neck = 1 / (1 + np.exp(-(s - CUFF + 4) / 3.0))
    wob = 0.5 * np.sin(s / 17) + 0.4 * np.sin(s / 7.3 + 1)
    return (HALF + puff + wob) * (1 - neck) + 43 * neck, (HALF - wob) * (1 - neck) + 43 * neck


def sleeve(cloth, px, over=3):
    """畫出攤平的袖子。cloth 是衣服底色 (R,G,B)。回傳 RGBA 與範圍 (s0, d0, s1, d1)"""
    box = (-CAP - 3, -52, LIMB['length'] + 4, 52)
    k = px * over
    w, h = round((box[2] - box[0]) * k), round((box[3] - box[1]) * k)
    s, d = np.meshgrid(box[0] + (np.arange(w) + .5) / k, box[1] + (np.arange(h) + .5) / k)
    out, inn = edges(s)
    end = LIMB['length']
    cap = np.clip(1 - (np.minimum(s, 0) / CAP) ** 2, 0, 1) ** .5
    shape = (d < out * cap) & (d > -inn * cap) & (s > -CAP) & (s < end)
    img = np.empty((h, w, 3), np.float32)
    img[:] = cloth
    light = np.clip(1 + (255 / np.max(cloth) - 1) * .8, 1, 1.05)
    shade = np.clip((-d - 14) / 26, 0, 1) * .07 * np.clip((s - 40) / 60, 0, 1)
    img *= (1 - shade)[..., None]
    img = np.where((s > CUFF)[..., None], np.minimum(np.array(cloth, np.float32) * light, 255), img)

    ink = np.zeros((h, w), bool)
    taper = lambda a, b: np.clip((s - a) / (b - a), 0, 1)
    ink |= (d > out - INK * taper(-26, 4)) & (s > -26)
    ink |= (d < -inn + INK * taper(24, 54)) & (s > 24)
    ink |= s > end - INK * .8
    bow = CUFF + 2.5 * (d / 43) ** 2
    ink |= np.abs(s - bow) < 2.3
    for i, at in enumerate((-27, -13.5, 0, 13.5, 27)):
        ink |= (np.abs(d - at - .05 * (s - CUFF)) < 1.3) & (s > CUFF + 4 + i % 2 * 3) & (s < end - 5 - i % 3 * 3)
    # 布的皺摺：粗到細的短弧線
    for (s0, d0), (s1, d1), sag, wide in (((244, 16), (222, 6), 4, 2.0), ((243, -14), (226, -20), -3, 1.6), ((132, -36), (163, -18), 4, 2.0), ((92, 36), (112, 21), -3, 1.8)):
        t = np.linspace(0, 1, 60)
        line = np.stack([s0 + (s1 - s0) * t, d0 + (d1 - d0) * t + sag * 4 * t * (1 - t)], 1)
        for (x, y), q in zip(line, t):
            ink |= (s - x) ** 2 + (d - y) ** 2 < (wide * (1 - .8 * q)) ** 2
    img[ink] = 12
    a = cv2.resize(shape.astype(np.float32), (w // over, h // over), interpolation=cv2.INTER_AREA)
    rgb = cv2.resize(img * shape[..., None], (w // over, h // over), interpolation=cv2.INTER_AREA) / np.maximum(a, 1e-3)[..., None]
    return np.dstack([rgb.clip(0, 255), a * 255]).round().astype(np.uint8), box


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
