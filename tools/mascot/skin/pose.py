"""另畫的姿勢圖 → 舉手的手臂、手掌，以及垂手張開的手。由 parts.py 呼叫。
座標都是 1280 畫布。姿勢圖是 (220, 0) 起的 896x960 裁切；張開手是 (770, 790) 起的 160x160 放大到 768。"""
import json, os.path as osp, numpy as np, cv2

Y, X = np.mgrid[:1280, :1280]
# ---- MANUAL：關節與切線 ----
S, E, W = (795, 590), (938, 535), (963, 392)               # 姿勢圖上的肩、肘、腕
ARM_SCALE, HAND_SCALE = .93, .78                           # 上臂＋前臂縮到與垂手等長；手掌縮到與拳頭相稱
TOP = [(796, 503), (815, 486), (832, 471), (848, 462), (858, 454), (861, 440), (868, 425), (880, 411), (893, 404), (907, 405)]   # 袖子上緣的墨線
INNER = [(590, 764), (625, 768), (652, 782)]               # 袖子靠身體這側的界線 (y, x)
RIM = [(926, 372), (942, 388), (962, 402), (984, 410), (1006, 414)]    # 袖口上緣
IDLE = {'R': {'arm': (795, 590), 'fore': (836, 726), 'hand': (841, 860)}, 'L': {'arm': (542, 590), 'fore': (501, 726), 'hand': (496, 860)}}


def keyed(img, box, size):
    """去掉純色底，放回 1280 畫布"""
    bg = np.median(img[:60, -60:].reshape(-1, 3), 0); d = np.abs(img.astype(int) - bg).max(-1)
    m = (d < 26).astype(np.uint8); _, lab = cv2.connectedComponents(m, connectivity=4); n = np.bincount(lab.ravel()); out = (m > 0) & (n[lab] > 12)
    fg = cv2.morphologyEx((~out).astype(np.uint8) * 255, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    rgb = img.copy(); edge = cv2.dilate(out.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; rgb[edge] = np.minimum(rgb[edge], 30)   # 邊緣沾到底色的地方改回墨色
    a = cv2.GaussianBlur(cv2.erode(fg, np.ones((3, 3), np.uint8)), (0, 0), .8)
    x, y = box; h = img.shape[0] * size[0] // img.shape[1]; o = np.zeros((1280, 1280, 4), np.uint8)
    o[y:y + h, x:x + size[0]] = cv2.resize(np.dstack([rgb, a]), (size[0], h), interpolation=cv2.INTER_AREA); return o


def about(im, c, k):
    m = np.float32([[k, 0, c[0] * (1 - k)], [0, k, c[1] * (1 - k)]]); a = im[..., 3:].astype(np.float32) / 255
    w = cv2.warpAffine(np.dstack([im[..., :3] * a, a]), m, (1280, 1280), flags=cv2.INTER_AREA if k < .6 else cv2.INTER_CUBIC)
    al = w[..., 3:].clip(0, 1); return np.dstack([np.divide(w[..., :3], np.maximum(al, 1e-3)).clip(0, 255), al * 255]).round().astype(np.uint8)


def biggest(im):
    n, lab, st, _ = cv2.connectedComponentsWithStats((im[..., 3] > 20).astype(np.uint8)); im = im.copy(); im[lab != 1 + st[1:, 4].argmax()] = 0; return im


def wave_parts(path):
    im = keyed(cv2.imread(str(path)), (220, 0), (896, 960))
    rim = np.interp(np.arange(1280), *zip(*RIM))[None]; box = (X > 900) & (X < 1090)
    top = Y < np.where(X < 926, 372 - (926 - X) * 2, rim)                        # 袖口上緣以上是手
    hand = im.copy(); hand[~(top & box) | ((X < 921) & (Y > 330))] = 0; hand = biggest(hand)
    # 手腕往袖子裡延伸，轉手腕時不露縫
    src = hand.copy()
    for k in range(1, 26):
        q = np.roll(src, (k, -int(k * .17)), (0, 1)); m = (hand[..., 3] < 200) & (q[..., 3] > 200) & ~top & (Y < rim + 26) & (X > 940 - k * .17) & (X < 990 - k * .17); hand[m] = q[m]
    curve = np.interp(np.arange(1280), *zip(*TOP))[None]
    arm = im.copy(); arm[(top & box) | (Y > 662) | ((X < 907) & (Y < curve)) | ((X < 799) & (Y > 650))] = 0
    tone = np.median(im[515:570, 815:850, :3].reshape(-1, 3), 0)
    under = (X < 810) & (Y > curve) & (Y < 600); arm[under, :3] = tone; arm[under, 3] = 255                     # 圍巾底下補布
    arm[(X < 785) & (Y >= 600) & (Y < 652) & (arm[..., 0] > 190), :3] = tone
    # 袖子上的零碎斑點補回布色，長的皺褶線留著
    odd = ((np.abs(arm[..., :3].astype(int) - tone).max(-1) > 22) & (arm[..., 3] > 250)).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(odd)
    small = np.isin(lab, [i for i in range(1, n) if st[i, 4] < 130 and max(st[i, 2], st[i, 3]) < 22]) & ((Y > 455) | ((X < 922) & (Y > 418)))
    m = cv2.dilate(small.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; arm[m, :3] = tone
    arm[(X > 842) & (X < 874) & (Y > curve + 7) & (Y < 524), :3] = tone                                          # 肘彎內側的皺褶：手肘一彎就擠成雜線，不留
    inner = np.interp(np.arange(1280), *zip(*INNER))[:, None]; arm[..., 3] = (arm[..., 3] * np.clip((X - inner) / 6., 0, 1)).astype(np.uint8); arm = biggest(arm)
    ink = lambda pts, w: cv2.polylines(arm, [np.int32([(x * 16, y * 16) for x, y in pts])], False, (12, 10, 10, 255), w, cv2.LINE_AA, 4)
    # 肩頭：以肩關節為圓心的圓弧，舉到頂時在圍巾底下，手臂放低時接成圓肩
    R = S[1] - TOP[0][1]; ang = np.radians(np.arange(176, 272, 4)); arc = np.stack([S[0] + R * np.cos(ang), S[1] + R * np.sin(ang)], 1)
    fan = np.zeros((1280, 1280), np.uint8); cv2.fillPoly(fan, [np.int32(np.vstack([arc, [S]]))], 255); arm[(fan > 0), :3] = tone; arm[fan > 0, 3] = 255
    ink(arc, 8); ink(TOP, 8); ink([(928, 375)] + RIM[1:-1] + [(996, 413)], 5)
    return arm, hand


def wave(d):
    arm, hand = wave_parts(osp.join(d, 'wave.png'))
    return about(arm, S, ARM_SCALE), about(about(hand, W, HAND_SCALE), S, ARM_SCALE)


def joints():
    k = lambda p: tuple(round(S[i] + (p[i] - S[i]) * ARM_SCALE, 1) for i in (0, 1))
    j = {'wup_R': S, 'wfore_R': k(E), 'whand_R': k(W)}
    for s, v in IDLE.items(): j.update({f'{b}_{s}': p for b, p in v.items()})
    return j


def open_hand(d, below):
    im = keyed(cv2.imread(osp.join(d, 'open.png')), (770, 790), (160, 160)); im[~below | (X < 808)] = 0; return biggest(im)
