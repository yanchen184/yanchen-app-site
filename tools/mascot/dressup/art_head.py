"""頭部與脖子的零件：臉、眼睛、眉毛、嘴巴、頭飾、眼鏡、領巾。

每個函式收一個調色盤 p（欄位名 → RGB），回傳 {部件名: 圖層}。build.py 用標記色與全黑各畫一次，相減得到換色的權重。"""
import numpy as np

from art_wear import ribbon, star
from cloth import BLACK
from draw import HEAD, MID, Layer, curve, flip, shade
from limb import INK

EYE = 79, 408                             # 眼睛中心離中線多遠、高度
WHITE, PINK, MAROON = (255, 255, 255), (238, 122, 126), (128, 34, 44)
SKULL = [(0, 226), (62, 232), (105, 252), (130, 290), (137, 335), (136, 372)]       # 頭髮下面的頭形，換哪種瀏海都不會露出背景
CHEEK = [(134, 372), (136, 412), (128, 452), (106, 486), (70, 507), (32, 516), (0, 518)]
TURN = np.linspace(0, 2 * np.pi, 120)


def oval(x: float, y: float, rx: float, ry: float) -> np.ndarray:
    return np.stack([x + rx * np.cos(TURN), y + ry * np.sin(TURN)], 1)


def layer(px: float) -> Layer:
    return Layer(HEAD, px)


def face(p: dict, px: float) -> dict:
    skin, c = p['skin'], layer(px)
    half = np.vstack([np.array(SKULL, float), curve(CHEEK)])
    c.fill(np.vstack([half, (half * (-1, 1))[::-1]]) + (MID, 0), skin)
    for way in (-1, 1):                                                       # 腮紅
        x, y = MID + way * 105, 460
        c.fill(oval(x, y, 27, 17), p['blush'], True, 6)
        for k in (-9, 0, 9):
            c.stroke(np.array([(x + k + 1.5, y - 3), (x + k - 1.5, y + 3)]), (2.4, 2), shade(skin, .74), True)
    low = curve(CHEEK)
    c.stroke(np.vstack([low, (low * (-1, 1))[::-1]]) + (MID, 0), (INK, INK), BLACK)
    c.line([(-2, 440), (1, 446)], 4.4, 3.4, shade(skin, .55))                 # 鼻子
    return {'face': c}


def ears(p: dict, px: float) -> dict:
    c = layer(px)
    ear = curve([(136, 402), (156, 390), (180, 394), (190, 416), (182, 446), (164, 466), (142, 468), (124, 440)]) + (MID, 0)
    fold = curve([(154, 414), (167, 412), (169, 426), (159, 437), (152, 446)]) + (MID, 0)
    for turn in (lambda q: q, flip):
        c.shape(turn(ear), p['skin'])
        c.stroke(turn(fold), (4, 2), shade(p['skin'], .55))
    return {'ears': c}


# ---- 眼睛。每種畫一隻右眼（畫面右邊），原點在眼睛中心，x 往外是正的；左眼鏡射，反光不鏡射 ----

SHUT = [(-27, 8), (-15, -8), (0, -14), (15, -8), (27, 8)]                    # 閉起來的笑眼
EYE_ART = {
    'round': {'ball': oval(0, 2, 22, 32), 'lid': [(-25, -25), (-14, -34), (1, -37), (16, -33), (26, -22)]},
    'sparkle': {'ball': oval(0, 2, 26, 36), 'lid': [(-28, -27), (-15, -38), (1, -42), (18, -36), (30, -22)], 'wide': (9, 6), 'glow': True, 'shine': [(-8, -13, 8.5), (9, 13, 4.5)]},
    'lashes': {'ball': oval(0, 3, 23, 32), 'lid': [(-25, -25), (-13, -34), (2, -36), (18, -29), (30, -12)], 'wide': (6, 9.5), 'shine': [(-7, -11, 6)], 'hairs': [[(20, -28), (30, -34), (38, -44)], [(27, -19), (37, -22), (46, -30)], [(30, -10), (40, -9), (49, -14)]]},
    'droopy': {'ball': oval(0, 5, 22, 27), 'lid': [(-26, -24), (-10, -29), (8, -25), (24, -11), (33, 4)], 'wide': (6, 8), 'shine': [(-7, -6, 5.5)]},
    'cat': {'ball': np.vstack([curve([(-27, 14), (-20, -12), (-2, -27), (18, -27), (28, -16)]), curve([(28, -16), (25, 8), (10, 27), (-10, 28), (-27, 14)])]), 'lid': [(-31, 14), (-22, -14), (-2, -31), (20, -32), (44, -42)], 'wide': (5.5, 10), 'shine': [(-3, -9, 5.5)]},
    'sleepy': {'ball': np.vstack([[(-24, -5), (24, -5)], curve([(24, -5), (22, 14), (12, 28), (0, 32), (-12, 28), (-22, 14), (-24, -5)])]), 'lid': [(-31, -4), (-12, -8), (8, -8), (31, -2)], 'wide': (9, 9), 'crease': [(-20, -22), (0, -26), (20, -20)]},
    'dot': {'ball': oval(0, 4, 12, 14)},
    'smiley': {'lid': [(-29, 10), (-16, -10), (0, -17), (16, -10), (29, 10)], 'wide': (8.5, 8.5)},
}


def eyes(kind: str, p: dict, px: float) -> dict:
    a, out = EYE_ART[kind], {}
    for side, way in (('L', -1), ('R', 1)):
        at = lambda q, way=way: np.asarray(q, float) * (way, 1) + (MID + way * EYE[0], EYE[1])
        if 'ball' in a:
            c = out.setdefault('iris', layer(px))
            c.fill(at(a['ball']), p['eye'])
            if a.get('glow'):                                                 # 下半圈透光
                c.fill(at(np.vstack([curve([(-21, 14), (0, 24), (21, 14)]), curve([(21, 14), (13, 32), (0, 37), (-13, 32), (-21, 14)])])), tuple(np.array(p['eye'], float) * .55 + p['lift']), True, 1.5)
            c.stroke(np.vstack([at(a['ball']), at(a['ball'][:1])]), (4, 4), BLACK, True)
            if kind not in ('dot',):
                c.fill(at(oval(0, 0, 11, 17)), BLACK, True)
            for x, y, r in a.get('shine', []):
                c.fill(oval(MID + way * EYE[0] + x, EYE[1] + y, r, r), WHITE)
        c = layer(px)
        if 'lid' in a:
            c.stroke(at(curve(a['lid'])), a.get('wide', (7.5, 5.5)), BLACK)
            for hair in a.get('hairs', []):
                c.stroke(at(curve(hair)), (6, 2), BLACK)
            if 'crease' in a:
                c.stroke(at(curve(a['crease'])), (3, 3), BLACK)
            out[f'lash_{side}'] = c
        c = out[f'shut_{side}'] = layer(px)
        c.stroke(at(curve(SHUT)), (8, 8), BLACK)
        for hair in a.get('hairs', [])[1:]:                                   # 有睫毛的，笑起來也有
            c.stroke(at(np.array(curve(hair)) + (-3, 22)), (5, 2), BLACK)
    return out


BROW_ART = {
    'soft': ([(43, 347), (66, 336), (92, 337), (115, 350)], (8.5, 5)), 'thin': ([(38, 346), (62, 328), (92, 326), (118, 344)], (3.2, 4.6)),
    'flat': ([(44, 343), (78, 340), (112, 343)], (13, 12)), 'worried': ([(40, 330), (62, 333), (88, 342), (112, 356)], (9, 5)),
    'raised': ([(42, 347), (66, 339), (92, 339), (116, 347)], (8.5, 5.5)),
}


def brows(kind: str, p: dict, px: float) -> dict:
    c = layer(px)
    for way in (-1, 1):
        if kind == 'dots':
            c.fill(oval(MID + way * 74, 338, 13, 8.5), BLACK)
            continue
        line, wide = BROW_ART[kind]
        if kind == 'raised' and way > 0:                                      # 一邊挑高
            line = [(42, 332), (66, 314), (94, 312), (118, 332)]
        c.stroke(curve(line) * (way, 1) + (MID, 0), wide, BLACK)
    return {'brow': c}


def tongue(c: Layer, ring: np.ndarray, x: float, y: float, rx: float, ry: float) -> None:
    c.fill(ring, MAROON)
    c.fill(oval(MID + x, y, rx, ry), PINK, True)
    c.stroke(np.vstack([ring, ring[:1]]), (5, 5), BLACK)


def bowl(wide: float, top: float, deep: float, dip: float = 3) -> np.ndarray:
    """張開的嘴：上緣微彎，下緣圓弧"""
    return np.vstack([curve([(-wide, top), (0, top + dip), (wide, top)]), curve([(wide, top), (wide * .72, top + deep * .72), (0, top + deep), (-wide * .72, top + deep * .72), (-wide, top)])]) + (MID, 0)


def mouths(kind: str, p: dict, px: float) -> dict:
    """mouth 是閉著（平常）的嘴，mouth_open 是講話、大笑時張開的嘴，上緣在 y=476"""
    c, wide = layer(px), layer(px)
    omega = np.vstack([curve([(-27, 472), (-21, 483), (-10, 485), (0, 474)]), curve([(0, 474), (10, 485), (21, 483), (27, 472)])])
    line = {'smile': [(-25, 473), (-13, 482), (0, 485), (13, 482), (25, 473)], 'flat': [(-15, 480), (0, 480), (15, 480)], 'pout': [(-15, 486), (-8, 479), (0, 477), (8, 479), (15, 486)], 'tongue': [(-24, 474), (-12, 482), (0, 484), (12, 482), (24, 474)],
            'smirk': [(-18, 484), (-2, 486), (14, 481), (27, 468)]}
    if kind == 'cat':
        c.stroke(omega + (MID, 0), (6, 6), BLACK)
        ring = np.vstack([omega, curve([(17, 482), (12, 500), (0, 507), (-12, 500), (-17, 482)])]) + (MID, 0)
        mask = np.vstack([curve([(-15, 484), (-8, 484), (0, 474), (8, 484), (15, 484)]), curve([(15, 484), (11, 500), (0, 507), (-11, 500), (-15, 484)])]) + (MID, 0)
        tongue(wide, mask, 0, 505, 10, 9)
        wide.stroke(ring[:len(omega)], (6, 6), BLACK)
        return {'mouth': c, 'mouth_open': wide}
    if kind == 'grin':
        for art, ring in ((c, bowl(27, 470, 25)), (wide, bowl(26, 474, 33))):
            y = ring[:, 1].min()
            tongue(art, ring, 0, ring[:, 1].max() + 1, 15, 11)
            art.fill(np.vstack([curve([(-30, y - 4), (0, y - 2), (30, y - 4)]), curve([(30, y + 6), (0, y + 11), (-30, y + 6)])]) + (MID, 0), WHITE, True)
            art.stroke(np.vstack([ring, ring[:1]]), (5, 5), BLACK)
        return {'mouth': c, 'mouth_open': wide}
    c.stroke(curve(line[kind]) + (MID, 0), (6, 6), BLACK)
    if kind == 'tongue':
        lick = np.vstack([curve([(0, 485), (1, 497), (9, 503), (17, 497), (17, 482)]), curve([(17, 482), (9, 484), (0, 485)])]) + (MID, 0)
        c = layer(px)
        c.shape(lick, PINK, 5)
        c.stroke(np.array([(9, 487), (9, 495)]) + (MID, 0), (2.6, 1.6), shade(PINK, .7), True)
        c.stroke(curve(line[kind]) + (MID, 0), (6, 6), BLACK)
    if kind == 'pout':
        tongue(wide, oval(MID, 489, 12, 13), 0, 501, 8, 7)
    elif kind == 'smirk':
        ring = np.vstack([curve([(-16, 480), (4, 480), (26, 470)]), curve([(26, 470), (24, 488), (8, 500), (-8, 494), (-16, 480)])]) + (MID, 0)
        tongue(wide, ring, 6, 500, 11, 9)
    else:
        size = {'flat': 15}.get(kind, 20)
        tongue(wide, bowl(size, 475, 28), 0, 503, size * .6, 9)
    return {'mouth': c, 'mouth_open': wide}


# ---- 頭飾。hat 在頭髮前面，hat_back 在頭髮後面；cut 是帽子蓋住的頭髮裁到哪裡（[離中線, y]，從左到右），帽子底下的頭髮不會穿出來 ----

DOME = [(-238, 246), (-236, 196), (-208, 132), (-160, 84), (-90, 52), (0, 42), (90, 52), (160, 84), (208, 132), (236, 196), (238, 246)]
RIM = [(-240, 226), (-150, 196), (0, 186), (150, 196), (240, 226)]


def pompom(c: Layer, x: float, y: float, r: float, color: tuple) -> None:
    a = np.linspace(0, 2 * np.pi, 200)
    k = r * (1 + .09 * np.abs(np.sin(a * 6)))
    c.shape(np.stack([x + k * np.cos(a), y + k * np.sin(a)], 1), color)
    for i in range(5):
        t = i * 1.26 + .4
        c.stroke(np.array([(x + .3 * r * np.cos(t), y + .3 * r * np.sin(t)), (x + .62 * r * np.cos(t), y + .62 * r * np.sin(t))]), (3.4, 1.6), shade(color, .6), True)


def beanie(p: dict, px: float) -> dict:
    c, tone = layer(px), p['hat']
    pompom(c, MID, 26, 40, p['hat2'])
    dome = curve(DOME) + (MID, 0)
    c.fill(np.vstack([dome, curve([(238, 246), (0, 206), (-238, 246)]) + (MID, 0)]), tone)
    for x in (-150, -76, 0, 76, 150):                                          # 織紋
        c.stroke(curve([(x * .35, 58), (x * .82, 120), (x, 200)]) + (MID, 0), (2, 4.4), shade(tone, .62), True)
    c.fill(np.vstack([curve([(150, 78), (196, 150), (200, 240)]), [(250, 240), (250, 78)]]) + (MID, 0), shade(tone, .84), True, 2)
    c.stroke(dome, (INK, INK), BLACK)
    band = np.vstack([curve([(-243, 232), (-160, 200), (0, 186), (160, 200), (243, 232)]), curve([(243, 232), (250, 262), (242, 292)]), curve([(242, 292), (160, 262), (0, 248), (-160, 262), (-242, 292)]), curve([(-242, 292), (-250, 262), (-243, 232)])]) + (MID, 0)
    c.shape(band, tone)
    for x in range(-220, 221, 22):
        y = 186 + 46 * (x / 243) ** 2
        c.stroke(np.array([(x, y + 13), (x * 1.005, y + 50)]) + (MID, 0), (3, 3), shade(tone, .58), True)
    return {'hat': c}


def cap(p: dict, px: float) -> dict:
    c, tone, brim = layer(px), p['hat'], p['hat2']
    dome = curve([(-238, 268), (-238, 206), (-212, 138), (-162, 86), (-90, 54), (0, 44), (90, 54), (162, 86), (212, 138), (238, 206), (238, 268)]) + (MID, 0)
    c.fill(dome, tone)
    c.fill(np.vstack([curve([(150, 80), (198, 160), (204, 270)]), [(250, 270), (250, 80)]]) + (MID, 0), shade(tone, .84), True, 2)
    for way in (-1, 1):
        c.stroke(curve([(way * 8, 50), (way * 84, 118), (way * 112, 226)]) + (MID, 0), (4, 4), BLACK, True)
    c.stroke(np.vstack([dome, dome[:1]]), (INK, INK), BLACK)
    c.shape(oval(MID, 44, 15, 9), tone)
    c.shape(star(MID, 146, 34), brim, 5)
    visor = np.vstack([curve([(-196, 246), (-110, 218), (0, 208), (110, 218), (196, 246)]), curve([(196, 246), (188, 282), (120, 300), (0, 306), (-120, 300), (-188, 282), (-196, 246)])]) + (MID, 0)
    c.shape(visor, brim)
    c.stroke(curve([(-168, 276), (-90, 288), (0, 292), (90, 288), (168, 276)]) + (MID, 0), (3, 3), shade(brim, .6), True)
    return {'hat': c}


def straw(p: dict, px: float) -> dict:
    c, back, tone = layer(px), layer(px), p['hat']
    back.shape(np.vstack([curve([(-276, 236), (-150, 200), (0, 190), (150, 200), (276, 236)]), curve([(276, 236), (180, 300), (0, 316), (-180, 300), (-276, 236)])]) + (MID, 0), shade(tone, .7))
    dome = curve([(-200, 232), (-200, 150), (-176, 92), (-120, 58), (0, 46), (120, 58), (176, 92), (200, 150), (200, 232)]) + (MID, 0)
    c.fill(np.vstack([dome, curve([(200, 232), (0, 196), (-200, 232)]) + (MID, 0)]), tone)
    for y in (84, 112, 140):
        c.stroke(curve([(-230, y + 22), (0, y - 6), (230, y + 22)]) + (MID, 0), (2.8, 2.8), shade(tone, .72), True)
    c.fill(np.vstack([curve([(-230, 178), (0, 150), (230, 178)]), curve([(230, 240), (0, 206), (-230, 240)])]) + (MID, 0), p['hat2'], True)
    c.stroke(curve([(-230, 178), (0, 150), (230, 178)]) + (MID, 0), (5, 5), BLACK, True)
    c.stroke(dome, (INK, INK), BLACK)
    brim = np.vstack([curve([(-280, 240), (-196, 214), (-90, 200), (0, 196), (90, 200), (196, 214), (280, 240)]), curve([(280, 240), (274, 256), (180, 254), (90, 246), (0, 244), (-90, 246), (-180, 254), (-274, 256), (-280, 240)])]) + (MID, 0)
    c.shape(brim, tone)
    for x in range(-250, 251, 28):
        y = 198 + 38 * (x / 280) ** 2
        c.stroke(np.array([(x, y + 14), (x + 10, y + 30)]) + (MID, 0), (2.8, 1.6), shade(tone, .66), True)
    return {'hat': c, 'hat_back': back}


def beret(p: dict, px: float) -> dict:
    c, tone = layer(px), p['hat']
    c.stroke(curve([(34, 40), (40, 22), (54, 10)]) + (MID, 0), (18, 14), BLACK)
    c.stroke(curve([(34, 44), (40, 22), (53, 11)]) + (MID, 0), (7, 5), tone)
    ring = np.vstack([curve([(-226, 240), (-252, 200), (-242, 142), (-190, 92), (-100, 52), (20, 34), (130, 46), (214, 92), (266, 158), (272, 216), (232, 250)]), curve([(232, 250), (130, 214), (0, 200), (-130, 212), (-226, 240)])]) + (MID, 0)
    c.shape(ring, tone)
    c.fill(np.vstack([curve([(170, 60), (226, 140), (214, 250)]), [(300, 250), (300, 60)]]) + (MID, 0), shade(tone, .82), True, 3)
    c.stroke(curve([(-196, 206), (-120, 180), (-60, 172)]) + (MID, 0), (4.6, 1.4), BLACK, True)
    c.stroke(curve([(232, 206), (180, 178), (120, 168)]) + (MID, 0), (4.6, 1.4), BLACK, True)
    c.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    band = np.vstack([curve([(-228, 236), (-130, 206), (0, 194), (130, 206), (230, 238)]), curve([(230, 238), (234, 250), (230, 264)]), curve([(230, 264), (130, 230), (0, 218), (-130, 230), (-228, 262)]), curve([(-228, 262), (-233, 249), (-228, 236)])]) + (MID, 0)
    c.shape(band, shade(tone, .74))
    return {'hat': c}


def cat_ears(p: dict, px: float) -> dict:
    back, tone = layer(px), p['hat']
    for way in (-1, 1):
        ear = np.vstack([curve([(44, 128), (78, 56), (128, -8)]), curve([(128, -8), (178, 66), (204, 190)]), [(120, 200)]]) * (way, 1) + (MID, 0)
        back.shape(ear, tone)
        back.shape(np.vstack([curve([(88, 110), (104, 66), (130, 26)]), curve([(130, 26), (158, 74), (170, 150)])]) * (way, 1) + (MID, 0), p['hat2'], 4)
    return {'hat_back': back}


def phones(p: dict, px: float) -> dict:
    c, tone = layer(px), p['hat']
    arc = curve([(-222, 330), (-232, 236), (-208, 172), (-150, 120), (-70, 92), (0, 87), (70, 92), (150, 120), (208, 172), (232, 236), (222, 330)]) + (MID, 0)
    c.stroke(arc, (30, 30), BLACK)
    c.stroke(arc, (17, 17), tone)
    c.stroke(curve([(-140, 121), (-68, 95), (0, 88)]) + (MID, 0), (4, 4), WHITE, True)
    for way in (-1, 1):
        cup = lambda k: np.stack([MID + way * 218 + 34 * k * np.sign(np.cos(TURN)) * np.abs(np.cos(TURN)) ** .75, 372 + 58 * k * np.sign(np.sin(TURN)) * np.abs(np.sin(TURN)) ** .75], 1)
        c.shape(cup(1), p['hat2'])
        c.shape(cup(.56), tone, 4.4)
    return {'hat': c}


def flower(p: dict, px: float) -> dict:
    c, (x, y) = layer(px), (MID + 128, 200)
    for turn in (2.5, .5):                                                     # 葉子
        a = np.array([np.cos(turn), np.sin(turn)])
        n = np.array([-a[1], a[0]])
        c.shape(np.vstack([curve([a * 26, a * 50 + n * 16, a * 78]), curve([a * 78, a * 50 - n * 16, a * 26])]) + (x, y), (112, 168, 92), 5)
    petals = []
    for i in range(5):
        t = i * 2 * np.pi / 5 - np.pi / 2
        a, n = np.array([np.cos(t), np.sin(t)]), np.array([-np.sin(t), np.cos(t)])
        petals.append(curve([a * 6 - n * 4, a * 26 - n * 21, a * 50 - n * 15, a * 54, a * 50 + n * 15, a * 26 + n * 21, a * 6 + n * 4]) + (x, y))
    for q in petals:
        c.shape(q, p['hat'], 6)
    for q in petals:
        c.fill(q * .9 + np.array([x, y]) * .1, p['hat'])
    for i in range(5):
        t = i * 2 * np.pi / 5 - np.pi / 2
        c.stroke(np.array([(x + 18 * np.cos(t), y + 18 * np.sin(t)), (x + 34 * np.cos(t), y + 34 * np.sin(t))]), (3.4, 1.6), shade(p['hat'], .62), True)
    c.shape(oval(x, y, 14, 14), p['hat2'], 5)
    return {'hat': c}


def big_ribbon(p: dict, px: float) -> dict:
    c = layer(px)
    ribbon(c, MID, 96, 1.75, p['hat'], False)
    return {'hat': c}


HAT_ART = {'beanie': beanie, 'cap': cap, 'straw': straw, 'beret': beret, 'ears': cat_ears, 'phones': phones, 'flower': flower, 'ribbon': big_ribbon}
HAT_CUT = {'beanie': RIM, 'cap': [(-236, 238), (-150, 214), (0, 204), (150, 214), (236, 238)], 'straw': [(-276, 226), (-196, 212), (0, 200), (196, 212), (276, 226)], 'beret': [(-228, 238), (-130, 212), (0, 202), (130, 212), (230, 240)]}


# ---- 眼鏡 ----

def glasses(kind: str, p: dict, px: float) -> dict:
    """鏡框跟眼睛同樣的深度，鏡腳藏進側邊的頭髮"""
    front, arms, tone, (x, y) = layer(px), layer(px), p['glasses'], (EYE[0], EYE[1] + 3)
    if kind == 'heart':
        t = np.linspace(0, 2 * np.pi, 200)
        lens = np.stack([3.6 * 16 * np.sin(t) ** 3, -3.35 * (13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)) - 4], 1)
        tint, clear, glare = (255, 176, 196), .5, WHITE
    else:
        rx, ry, power = (56, 41, .5) if kind == 'shades' else (54, 40, .42)
        lens = np.stack([rx * np.sign(np.cos(TURN)) * np.abs(np.cos(TURN)) ** power, ry * np.sign(np.sin(TURN)) * np.abs(np.sin(TURN)) ** power], 1)
        tint, clear, glare = ((34, 38, 48), .9, (120, 128, 146)) if kind == 'shades' else (WHITE, .16, WHITE)
    rings, wide = [lens * (way, 1) + (MID + way * x, y) for way in (-1, 1)], np.abs(lens[:, 0]).max()
    for ring in rings:
        front.fill(ring, tint)
    front.a *= clear
    for way in (-1, 1):
        for k, thick in ((0, 6), (13, 3)):
            front.stroke(np.array([(MID + way * x - 34 + k, y + 4), (MID + way * x - 18 + k, y - 20)]), (thick, thick), glare)
    gap, edge = x - wide, shade(tone, .42)
    bridge = curve([(-gap, y - 12), (0, y - 19), (gap, y - 12)]) + (MID, 0)
    for thick, ink in ((12, edge), (6.4, tone)):
        for ring in rings:
            front.stroke(np.vstack([ring, ring[1:2]]), (thick, thick), ink)
        front.stroke(bridge, (thick, thick), ink)
        for way in (-1, 1):
            arms.stroke(np.array([(MID + way * (x + wide - 2), y - 12), (MID + way * 168, y - 14)]), (thick, thick), ink)
    return {'glasses': front, 'temples': arms}


# ---- 領巾、領結，綁在胸口 ----
NECK = (520, 480, 802, 740)


def bandana(p: dict, px: float) -> dict:
    c, tone = Layer(NECK, px), p['scarf']
    flap = np.vstack([curve([(-82, 552), (0, 590), (82, 552)]), curve([(82, 552), (44, 628), (0, 672)]), curve([(0, 672), (-44, 628), (-82, 552)])]) + (MID, 0)
    c.fill(flap, tone)
    for x, y in ((-46, 594), (-16, 606), (18, 604), (48, 592), (-28, 626), (2, 630), (30, 624), (0, 654)):
        c.fill(oval(MID + x, y, 5, 5), p['dots'], True)
    c.stroke(np.vstack([flap, flap[:1]]), (INK, INK), BLACK)
    roll = np.vstack([curve([(-80, 528), (-52, 556), (0, 570), (52, 556), (80, 528)]), curve([(80, 528), (90, 540), (88, 556)]), curve([(88, 556), (54, 586), (0, 600), (-54, 586), (-88, 556)]), curve([(-88, 556), (-90, 540), (-80, 528)])]) + (MID, 0)
    c.shape(roll, tone)
    c.stroke(curve([(-64, 562), (-30, 580), (4, 584)]) + (MID, 0), (4, 1.4), BLACK, True)
    c.stroke(curve([(66, 560), (44, 572), (26, 577)]) + (MID, 0), (4, 1.4), BLACK, True)
    return {'gaiter': c}


def bowtie(p: dict, px: float) -> dict:
    c = Layer(NECK, px)
    ribbon(c, MID, 604, .86, p['scarf'], False)
    return {'gaiter': c}


NECK_ART = {'bandana': bandana, 'bowtie': bowtie}
