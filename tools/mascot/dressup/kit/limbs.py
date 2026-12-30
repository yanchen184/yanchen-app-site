"""draw.py 角色的手臂、腿。手臂與腿都是一條攤平的長條：橫座標 s 是沿中心線的長度，縱座標 d 是離中心線的距離，
執行時 rig.js 沿著彎曲的中心線擺，粗細不隨角度改變。體型的差別只在這裡的寬度。"""
import numpy as np
from scipy.interpolate import PchipInterpolator

from cloth import BLACK, Smooth
from limb import CUFF, INK, LIMB

ROUND = 28                    # 肩頭的圓心在 s=ROUND
END = LIMB['length'] + 4
FAR = (.96, .94, .925)      # 遠側的手腳都乘上這個倍率，只比近側暗一點點
FAR_CLOTH = .84              # 遠側褲管
THIGH, SHIN = 118, 126        # 正面與側面的腿差幾個單位，畫圖用平均，執行時照實際長度拉
SOCK = THIGH + SHIN - 50      # 襪子上緣


def tone(color: tuple, k: float) -> tuple:
    return tuple(np.clip(np.array(color, float) * k, 0, 255))


def band(s: np.ndarray, out: np.ndarray, inn: np.ndarray) -> np.ndarray:
    return np.vstack([np.stack([s, out], 1), np.stack([s, -inn], 1)[::-1]])


def line(pad: Smooth, points: list, a: float, b: float, color: tuple = BLACK, inside: bool = True) -> None:
    p = np.array(points, float)
    if len(p) > 2:
        at = np.linspace(0, 1, len(p))
        p = PchipInterpolator(at, p)(np.linspace(0, 1, 40))
    pad.stroke(p, (a, b), color, inside)


def arm_width(a: dict) -> PchipInterpolator:
    """露出來的手臂：手肘略收、前臂鼓起、手腕收到跟手掌同寬"""
    w, k = a['wrist'], a['arm']
    return PchipInterpolator([0, 90, 150, 195, 245, 275, END + 20], [k, k, k * .95, k * 1.02, w + (k - w) * .45, w, w])


def sleeve_width(a: dict) -> PchipInterpolator:
    h, hem = a['sleeve'], a['hem']
    if a['kind'] == 'long':
        return PchipInterpolator([0, ROUND, 90, 150, 215, hem - 22, hem, END], [h, h, h - 1, h - 5, h - 5, a['wrist'] + 7, a['wrist'] + 6, a['wrist'] + 6])
    if a['kind'] == 'knit':
        return PchipInterpolator([0, ROUND, 90, 150, 215, CUFF - 6, CUFF + 3, hem, END], [h, h, h - 1, h - 4, h + 1, h - 1, h - 7, h - 8, h - 8])
    return PchipInterpolator([0, ROUND, hem, END], [h, h, h + 2, h + 2])


def arm_box(a: dict) -> tuple:
    r = a['sleeve'] + 12
    return (ROUND - a['sleeve'] - 8, -r, END, r)


def arm(d: dict, px: float) -> tuple[np.ndarray, tuple]:
    """整條手臂：袖子、袖口、露出來的前臂。靠身體的肩頭不描線，跟衣身連成一片"""
    a, cloth, skin = d['arm'], d['cloth'], d['skin']
    pad, width, sleeve, hem = Smooth(arm_box(a), px), arm_width(a), sleeve_width(a), a['hem']
    dark = tone(cloth, d.get('shadow', .86))
    s = np.linspace(hem - 12, END, 120)
    pad.fill(band(s, width(s), width(s)), skin)
    pad.fill(np.array([(hem, -80), (hem + 13, -80), (hem + 9, 0), (hem + 13, 80), (hem, 80)]), tone(skin, .86), True, 1.5)
    for way in (1, -1):
        edge = np.stack([s, way * (width(s) - INK / 2)], 1)
        pad.stroke(edge, (INK, INK), BLACK)
    # 袖子
    t = np.linspace(np.pi / 2, 3 * np.pi / 2, 60)
    cap = np.stack([ROUND + a['sleeve'] * np.cos(t), a['sleeve'] * np.sin(t)], 1)
    s = np.linspace(ROUND, hem, 80)
    u = np.linspace(1, -1, 40)
    mouth = np.stack([hem + 3 - 5 * u ** 2, u * (sleeve(hem) - 1)], 1)                      # 袖口中間略低
    top, low = np.stack([s, sleeve(s)], 1), np.stack([s, -sleeve(s)], 1)
    edge = s < hem - 6
    ring = np.vstack([cap[::-1], top, mouth, low[::-1]])
    cover = Smooth(arm_box(a), px)
    cover.fill(ring, cloth)
    cover.fill(np.vstack([np.stack([s, -sleeve(s) * np.interp(s, [ROUND, 70], [1, .42])], 1), [(hem + 6, -90), (ROUND, -90)]]), dark, True, 1.2)
    if a.get('bands'):                                                             # 袖子上的橫條：從哪裡到哪裡、間隔、粗細
        start, stop, gap, wide = a['bands']
        for y in range(start, stop, gap):
            cover.stroke(np.stack([y - 4 * u ** 2, u * 80], 1), (wide, wide), d['main'], True)
    if a.get('trim'):                                                              # 短袖袖口的滾邊
        cover.stroke(mouth - (12, 0), (a['trim'],) * 2, d['main'], True)
    if a['kind'] == 'tee':
        cover.stroke(mouth - (12, 0), (2.6, 2.6), tone(cloth, .6), True)
    if a['kind'] == 'long':
        cover.stroke(mouth - (18, 0), (4, 4), BLACK, True)
    if a['kind'] == 'knit':                                                        # 羅紋袖口
        cover.stroke(np.stack([CUFF + 2 * (1 - u ** 2), u * (h_cuff := float(sleeve(CUFF)))], 1), (4.4, 4.4), BLACK, True)
        for y in np.linspace(-h_cuff + 9, h_cuff - 9, 6):
            cover.stroke(np.array([(CUFF + 7, y), (hem - 7, y)]), (2.6, 2.6), tone(cloth, .5), True)
        for y, n in ((.6, 17), (.05, 13), (-.5, 16)):
            line(cover, [(CUFF - 2, y * h_cuff), (CUFF - n * .6, y * h_cuff + 2), (CUFF - n, y * h_cuff - 1)], 3.6, 1.2)
    t = np.linspace(.62 * np.pi, np.pi / 2, 24)
    shoulder = np.stack([ROUND + (a['sleeve'] - INK / 2) * np.cos(t), (a['sleeve'] - INK / 2) * np.sin(t)], 1)
    cover.stroke(np.vstack([shoulder, top[edge][1:] - (0, INK / 2)]), (INK, INK), BLACK)
    cover.stroke(low[edge][14:] + (0, INK / 2), (INK, INK), BLACK)
    rim = u * (sleeve(hem) - INK / 2)
    cover.stroke(np.stack([hem + .5 - 5 * u ** 2, rim], 1), (INK, INK), BLACK)
    pad.rgb = pad.rgb * (1 - cover.a[..., None]) + cover.rgb * cover.a[..., None]
    pad.a = np.maximum(pad.a, cover.a)
    return pad.done(), pad.box


def arm_folds(d: dict, px: float, kind: str) -> np.ndarray:
    """皺褶圖層，跟整條手臂同樣大小"""
    a, pad = d['arm'], Smooth(arm_box(d['arm']), px)
    h, r, long = a['sleeve'], a['sleeve'] - INK / 2, a['hem'] > 175
    if kind == 'cap':                                                              # 手臂放低時補上肩頭內側的描線
        t = np.linspace(1.22 * np.pi, .6 * np.pi, 60)
        pad.stroke(np.stack([ROUND + r * np.cos(t), r * np.sin(t)], 1), (4, INK), BLACK)
    if kind == 'rest':
        pad.stroke(np.array([(56, h - 4), (68, h - 12), (80, h - 17)]), (4, 1.3), BLACK)
    if kind == 'lift':                                                             # 肩線從領口平順接到袖子上緣
        pad.fill(np.array([(ROUND - h - 4, h * .3), (ROUND - h - 4, h - 2), (ROUND + 6, h), (ROUND + 6, h * .3)]), d['cloth'])
        pad.stroke(np.array([(ROUND - h, r - 2), (ROUND + 8, r)]), (INK, INK), BLACK)
    if kind == 'lift':                                                             # 抬起來：腋下露在外面的下緣與放射的折線
        pad.stroke(np.array([(ROUND - 2, -r), (ROUND + 34, -r)]), (INK, INK), BLACK)
        for p in ([(38, -h + 4), (54, -h * .72), (68, -h * .42)], [(44, -h + 4), (64, -h * .84), (86, -h * .74)]):
            pad.stroke(np.array(p), (4.6, 1.3), BLACK)
    if kind in ('in', 'out', 'deep'):
        k, w = (1 if kind == 'out' else -1), h - 9
        if long:
            for p in ([(149, w), (156, w * .5), (158, w * .05)], [(141, w), (128, w * .7), (115, w * .45)], [(160, w), (174, w * .68), (188, w * .42)]):
                pad.stroke(np.array(p) * (1, k), (5, 1.3), BLACK)
        elif a['hem'] < 145:
            line(pad, [(150, (a['arm'] - 6) * k), (153, a['arm'] * .5 * k), (151, a['arm'] * .15 * k)], 3.4, 1.4, tone(d['skin'], .5), False)
    return pad.done()


def leg_width(g: dict, side: bool) -> tuple[PchipInterpolator, PchipInterpolator]:
    """前緣（或外側）、後緣（或內側）的半寬"""
    at = [0, 60, THIGH - 6, THIGH + 14, THIGH + 48, THIGH + 88, THIGH + SHIN - 18, THIGH + SHIN + 30]
    t, k, c, n = g['thigh'], g['knee'], g['calf'], g['ankle']
    if side:
        return PchipInterpolator(at, [t, t, k + 2, k - 1, c - 5, n + 1, n, n]), PchipInterpolator(at, [t, t - 1, k - 1, k, c + 5, n + 4, n, n])
    return PchipInterpolator(at, [t, t, k, k, c + 2, n + 4, n, n]), PchipInterpolator(at, [t, t - 1, k, k - 1, c, n + 2, n, n])


def leg_end(side: bool) -> float:
    """伸進鞋口，踝以下跟著腳掌的方向"""
    return THIGH + SHIN + (60 if side else 40)


def leg_box(g: dict, side: bool) -> tuple:
    r = max(g['thigh'], g['calf']) + 12
    return (40, -r, leg_end(side), r)


def leg(d: dict, px: float, side: bool) -> tuple[np.ndarray, tuple]:
    """從褲管裡到鞋子裡的整條腿：大腿、膝蓋、小腿、白襪。側面的正 d 是膝蓋那一側"""
    g, end, pad = d['leg'], leg_end(side), Smooth(leg_box(d['leg'], side), px)
    skin, sock = d['skin'], (252, 252, 250)
    front, back = leg_width(g, side)
    s = np.linspace(40, end, 200)
    ring = band(s, front(s), back(s))
    pad.fill(ring, skin)
    pad.fill(np.vstack([np.stack([s, -back(s) * np.interp(s, [60, THIGH, THIGH + 45, SOCK], [.5, .7, .45, .7])], 1), [(SOCK, -90), (40, -90)]]), tone(skin, .87), True, 1.2)
    if side:                                                                       # 膝蓋
        line(pad, [(THIGH - 12, g['knee'] * .46), (THIGH + 1, g['knee'] * .3), (THIGH + 13, g['knee'] * .5)], 3, 1.4, tone(skin, .55))
    else:
        line(pad, [(THIGH + 10, -g['knee'] * .42), (THIGH + 15, 0), (THIGH + 10, g['knee'] * .42)], 3, 2, tone(skin, .55))
    over = 3 + .5 * (s - SOCK) / 60
    on = s >= SOCK
    pad.fill(band(s[on], (front(s) + over)[on], (back(s) + over)[on]), sock)
    pad.fill(np.array([(SOCK, -90), (SOCK, -g['ankle'] * .4), (end, -g['ankle'] * .4), (end, -90)]), tone(sock, .88), True, 1)
    for way, w in ((1, front), (-1, back)):
        pad.stroke(np.stack([s, way * (w(s) + np.where(on, over, 0) - INK / 2)], 1), (INK, INK), BLACK)
    y = np.linspace(-back(SOCK), front(SOCK), 30)
    pad.stroke(np.stack([SOCK + 3 * (1 - (y / y.max()) ** 2), y], 1), (5, 5), BLACK)
    y = y * (.78 if d.get('short_seam') else 1)                                    # 襪子的車線停在描線以內
    pad.stroke(np.stack([SOCK + 11 + 3 * (1 - (y / y.max()) ** 2), y], 1), (2.2, 2.2), tone(sock, .7), True)
    return pad.done(), pad.box


def side_shorts(d: dict, px: float, end: float, far: bool = False) -> tuple[np.ndarray, tuple]:
    """側面的一條褲管。上端是繞著髖關節的半圓，大腿抬到哪個角度都是圓的"""
    r, color = d['leg']['shorts'], tone(d['shorts'], FAR_CLOTH if far else 1)
    pad, low = Smooth((-r - 8, -r - 20, end + 12, r + 20), px), max(d['leg']['thigh'] + 7, r - 7)      # low 是褲口的半寬，收一點兩條褲管才分得開
    t = np.linspace(-np.pi / 2, -3 * np.pi / 2, 60)
    u = np.linspace(-1, 1, 40)
    hem = np.stack([end + 4 - 7 * u ** 2, u * low], 1)
    ring = np.vstack([np.stack([r * np.cos(t), r * np.sin(t)], 1), hem[::-1]])
    pad.fill(ring, color)
    pad.fill(np.array([(-r, -r - 10), (-r, -r * .7), (20, -r * .55), (end + 10, -r * .35), (end + 10, -r - 20)]), tone(color, .8), True, 1.5)
    pad.stroke(hem - (12, 0), (3, 3), tone(color, 1.75), True)
    for p in ([(26, r - 5), (34, r * .62), (48, r * .42)], [(52, -r + 3), (60, -r * .66), (74, -r * .5)]):
        line(pad, p, 4, 1.3)
    pad.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    return pad.done(), pad.box
