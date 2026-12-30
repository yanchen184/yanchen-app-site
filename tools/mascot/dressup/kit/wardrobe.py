"""服裝：毛衣、連帽衣、長褲、百褶裙、短靴。欄位跟 draw.py 相同，尺寸都從 build 與 leg 推算，換體型直接重畫。"""
import numpy as np

from cloth import BLACK, Smooth, skirt_point
from draw import BODY, HEM, LEGS, MID, WAIST, CROTCH, Layer, curve, outline, shade, trunk
from limb import INK
from limbs import FAR_CLOTH, THIGH, line, tone
from shoe import GROUND, SOLE, THIN

RIB = 844                     # 下襬羅紋的上緣
HIP = 872                     # 側面髖關節的 y


def knit(d: dict) -> dict[str, np.ndarray]:
    """圓領毛衣。d['weave'] 加針織的小短線；d['hood'] 是連帽衣：帽子、抽繩、口袋"""
    b, cloth = d['build'], d['cloth']
    dark, c = shade(cloth, d.get('shadow', .86)), Layer(BODY)
    side = trunk(b)
    side = np.vstack([side[side[:, 1] < 780], curve([(b['waist'] + 3, 782), (b['hem'], 824), (b['hem'] - 1, 838), (b['hem'] - 7, RIB + 3)], 20), [(b['hem'] - 7, HEM + 2)]])
    dip = 578
    scoop = [(b['collar'], b['slope']), (b['neck'] + 9, 548), (b['neck'] * .74, dip - 12), (b['neck'] * .38, dip - 2)]
    neck = curve([*scoop, (0, dip), *[(-x, y) for x, y in scoop[::-1]]])[:241]
    right = np.vstack([neck[::-1], side])
    low = curve([(b['hem'] - 7, HEM + 2), (b['hem'] * .5, HEM + 6), (0, HEM + 7)])
    ring = np.vstack([right, low, (np.vstack([right, low]) * (-1, 1))[::-1]]) + (MID, 0)
    c.fill(ring, cloth)
    w, h = b['waist'], b['hem']
    c.fill(np.vstack([curve([(b['chest'] + 6, 640), (w - 18, 710), (w - 27, 780), (h - 40, RIB), (h - 60, HEM + 20)]), [(h + 30, HEM + 20)]]) + (MID, 0), dark, True, 1)
    seam = curve([(-h, RIB - 1), (0, RIB + 4), (h, RIB - 1)]) + (MID, 0)
    c.stroke(seam, (4.6, 4.6), BLACK, True)
    for x in np.arange(-h + 8, h - 6, 11):
        c.stroke(np.array([(x, RIB + 9), (x * .985, HEM - 3)]) + (MID, 0), (2.6, 2.6), shade(cloth, .5), True)
    for x, y, tall in ((-.72, 822, 14), (-.3, 828, 12), (.12, 826, 13), (.55, 824, 14), (.8, 818, 14)):          # 布料在羅紋上面堆出的短褶
        c.line([(x * h, RIB), (x * h + 2, y + 4), (x * h - 1, y - tall + 10)], 3.4, 1.1)
    c.line([(w - 3, 716), (w - 24, 734), (w - 34, 758)], 4, 1.2)
    c.line([(-w + 3, 724), (-w + 22, 742), (-w + 32, 764)], 4, 1.2)
    if d.get('weave'):
        for i, (x, y) in enumerate(((-62, 640), (-30, 668), (34, 652), (66, 690), (-70, 716), (-8, 712), (40, 742), (-44, 768), (12, 786), (72, 794), (-78, 806))):
            c.line([(x, y), (x + 3, y + 6), (x + 1, y + 13)], 3, 1.4, shade(cloth, .62))
            c.line([(x + 9, y + 1), (x + 6, y + 7), (x + 8, y + 13)], 3, 1.4, shade(cloth, .62))
    parts = {}
    if d.get('hood'):
        k = b['chest'] / 104
        bag = curve([(56 * k, 760), (62 * k, 764), (82 * k, 800), (88 * k, RIB - 2)])
        c.stroke(np.vstack([bag[::-1], bag * (-1, 1)]) + (MID, 0), (4.2, 4.2), BLACK, True)
    else:
        rib = [(b['collar'] - 4, b['slope'] - 2), (b['neck'] + 9, 568), (b['neck'] * .86, 584), (b['neck'] * .42, 594)]
        lower = curve([*[(-x, y) for x, y in rib], (0, 596), *rib[::-1]])
        c.stroke(lower + (MID, 0), (4.6, 4.6), BLACK, True)
        for i in range(14, len(lower) - 14, 26):
            q, n = lower[i], np.array([-lower[i][0] * .12, -14])
            c.stroke(np.stack([q + n * .25, q + n]) + (MID, 0), (2.4, 2.4), shade(cloth, .5), True)
    c.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    parts['torso'] = c.image()
    if d.get('hood'):
        parts |= hood(d)
    return parts


def hood(d: dict) -> dict[str, np.ndarray]:
    """帽子垂在背後，前緣繞過脖子在胸口交會"""
    n, cloth = d['build']['neck'], d['cloth']
    back, front = Layer(BODY), Layer(BODY)
    back.shape(np.vstack([curve([(-n - 34, 552), (-n - 24, 522), (0, 510), (n + 24, 522), (n + 34, 552)]), curve([(n + 12, 580), (0, 590), (-n - 12, 580)])]) + (MID, 0), shade(cloth, .7))
    outer = curve([(-n - 34, 540), (-n - 30, 566), (-n * .7, 596), (0, 612), (n * .7, 596), (n + 30, 566), (n + 34, 540)])
    inner = curve([(n + 6, 530), (n * .78, 562), (n * .36, 576), (0, 580), (-n * .36, 576), (-n * .78, 562), (-n - 6, 530)])
    top = curve([(-n - 6, 530), (-n - 22, 526), (-n - 34, 540)])
    ring = np.vstack([outer, (top * (-1, 1))[::-1], inner, top]) + (MID, 0)
    front.fill(ring, cloth)
    front.fill(np.vstack([curve([(-n - 34, 560), (-n * .6, 590), (0, 603), (n * .6, 590), (n + 34, 560)]), [(n + 40, 620), (-n - 40, 620)]]) + (MID, 0), shade(cloth, d.get('shadow', .86)), True)
    for way in (-1, 1):                                                        # 抽繩
        cord = curve([(way * 15, 600), (way * 19, 624), (way * 17, 654)]) + (MID, 0)
        front.stroke(cord, (8.5, 8.5), BLACK)
        front.stroke(cord, (4, 4), d['main'])
    front.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    return {'collar_back': back.image(), 'neckline': front.image()}


def wide(d: dict) -> float:
    """褲管在膝蓋以下的半寬"""
    return max(d['leg']['knee'], d['leg']['calf']) + d['trousers'].get('loose', 11)


def trousers(d: dict) -> np.ndarray:
    """正面的長褲。trousers.end 是褲口的 y，cuff 是反摺的高度（0 是沒有反摺），反摺用 main 的顏色"""
    b, color, spec, w = d['build'], d['shorts'], d['trousers'], wide(d)
    end, cuff, c = spec['end'], spec.get('cuff', 0), Layer((440, 800, 890, 1180))
    top, out, inn = b['hem'] - 12, b['stance'] + w, b['stance'] - w
    leg = [[(top - 6, WAIST), (top, 860), (max(top + 1, out - 1), 935), (out, 1030), (out, end - 3)], [(out, end - 3), (b['stance'], end + 3), (inn, end - 3)], [(inn, end - 3), (inn, 1030), (max(5, inn - 8), 946), (0, CROTCH)]]
    half = outline(leg, 0)
    ring = np.vstack([half, (half * (-1, 1))[::-1]]) + (LEGS, 0)
    c.fill(ring, color)
    for way in (-1, 1):
        inner = np.array([(4, 900), (inn + 14, 960), (inn + 14, end + 12), (-2, end + 12)], float) * (way, 1) + (LEGS, 0)
        c.fill(inner, shade(color, .8), True, 1.5)
        c.line([(way * 8, 902), (way * 28, 910), (way * 46, 906)], 4.4, 1.2, center=LEGS)
        c.line([(way * (out - 4), 992), (way * (out - 20), 1000), (way * (out - 32), 1016)], 4, 1.2, center=LEGS)
        if not cuff:
            c.line([(way * (inn + 5), end - 34), (way * (inn + 18), end - 28), (way * (inn + 26), end - 16)], 4, 1.2, center=LEGS)
    c.line([(0, 866), (0, CROTCH)], 4.4, 4.4, center=LEGS)
    c.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    if spec.get('stripe'):                                                     # 外側的直條
        for way in (-1, 1):
            c.stroke(curve([(way * (top - 13), 850), (way * (max(top + 1, out - 1) - 13), 935), (way * (out - 13), 1030), (way * (out - 13), end + 2)]) + (LEGS, 0), (13, 13), d['main'], True)
        c.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    if cuff:
        for way in (-1, 1):
            t = np.linspace(-1, 1, 30)
            band = np.vstack([np.stack([b['stance'] + t * (w + 4), end - cuff + 4 * (1 - t ** 2)], 1), np.stack([b['stance'] + t[::-1] * (w + 5), end + 5 * (1 - t ** 2)], 1)]) * (way, 1) + (LEGS, 0)
            c.fill(band, d['main'])
            c.fill(np.array([(inn - 8, end - cuff - 4), (inn + 14, end - cuff - 4), (inn + 14, end + 12), (inn - 8, end + 12)]) * (way, 1) + (LEGS, 0), shade(d['main'], .82), True, 1)
            c.stroke(np.vstack([band, band[:1]]), (INK, INK), BLACK)
    return c.image()


def side_trousers(d: dict, px: float, far: bool = False) -> tuple[np.ndarray, tuple]:
    """側面的一條長褲管，攤平的長條，執行時沿髖、膝、踝彎曲"""
    from scipy.interpolate import PchipInterpolator
    r, w, spec, k = d['leg']['shorts'], wide(d), d['trousers'], FAR_CLOTH if far else 1
    color, end, cuff = tone(d['shorts'], k), spec['end'] - HIP, spec.get('cuff', 0)
    pad = Smooth((-r - 8, -r - 20, end + 12, r + 20), px)
    at = [0, 50, THIGH - 10, THIGH + 40, end]
    front, back = PchipInterpolator(at, [r, r - 1, max(w, r - 7), w, w]), PchipInterpolator(at, [r, r - 1, max(w, r - 8), w, w])
    s, t, u = np.linspace(0, end, 160), np.linspace(np.pi / 2, 3 * np.pi / 2, 60), np.linspace(1, -1, 40)
    hem = np.stack([end + 4 - 7 * u ** 2, u * w], 1)
    ring = np.vstack([np.stack([r * np.cos(t), r * np.sin(t)], 1)[::-1], np.stack([s, front(s)], 1), hem, np.stack([s, -back(s)], 1)[::-1]])
    pad.fill(ring, color)
    pad.fill(np.vstack([np.stack([s, -back(s) * np.interp(s, [0, THIGH, end], [.7, .5, .45])], 1), [(end + 10, -90), (-r, -90), (-r, -r * .7)]]), tone(color, .8), True, 1.5)
    for p in ([(THIGH - 6, w - 3), (THIGH + 4, w * .5), (THIGH + 2, w * .1)], [(THIGH - 4, -w + 4), (THIGH + 8, -w * .6), (THIGH + 24, -w * .45)], [(30, r - 6), (38, r * .6), (52, r * .4)]):
        line(pad, p, 4, 1.3)
    pad.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    if spec.get('stripe'):
        pad.stroke(np.array([(-r + 8, 0), (end + 2, 0)]), (15, 15), tone(d['main'], k), True)
        pad.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    if cuff:
        trim = tone(d['main'], k)
        band = np.vstack([np.stack([end - cuff + 4 * (1 - u ** 2), u * (w + 4)], 1), np.stack([end + 6 - 7 * u ** 2, u * (w + 5)], 1)[::-1]])
        pad.fill(band, trim)
        pad.fill(np.array([(end - cuff - 6, -90), (end - cuff - 6, -w * .45), (end + 12, -w * .45), (end + 12, -90)]), tone(trim, .82), True, 1)
        pad.stroke(np.vstack([band, band[:1]]), (INK, INK), BLACK)
    return pad.done(), pad.box


def skirt_shape(b: dict) -> dict:
    """裙子的尺寸，cloth.js 的 drape 用"""
    half = b['hem'] + 1
    return {'x0': LEGS - half, 'x1': LEGS + half, 'y': 862, 'left': -.47, 'right': .47, 'edge': 133, 'mid': 149}


def skirt(d: dict) -> np.ndarray:
    """百褶裙，照 skirt_point 的公式畫，網格才貼得準"""
    spec, color, c = skirt_shape(d['build']), d['shorts'], Layer((400, 800, 930, 1060))
    at = lambda u, t: skirt_point(spec, np.asarray(u, float), np.asarray(t, float))
    t, u = np.linspace(-.3, 1, 60), np.linspace(0, 1, 80)
    ring = np.vstack([at(0 * t, t), at(u, 0 * u + 1), at(0 * t + 1, t)[::-1]])
    c.fill(ring, color)
    edges = np.linspace(0, 1, 9)
    down = np.linspace(.02, 1, 30)
    for a, z in zip(edges, edges[1:]):                                           # 每一褶的右側壓在下一褶下面
        c.fill(np.vstack([at(0 * down + z - (z - a) * .34, down), at(0 * down + z, down)[::-1]]), shade(color, .84), True, 1)
    for a in edges[1:-1]:
        c.stroke(at(0 * down + a, down), (4.4, 4.4), BLACK, True)
    c.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    return c.image()


def boots(d: dict) -> np.ndarray:
    """正面的綁帶短靴"""
    s, b, c = d['shoe'], d['build'], Layer((420, 1100, 910, 1250))
    upper = [[(-35, 1116), (-36, 1140), (-40, 1166), (-50, 1190), (-53, 1220)], [(-53, 1220), (2, 1224), (62, 1220)], [(62, 1220), (60, 1192), (47, 1166), (39, 1140), (36, 1116)], [(36, 1116), (0, 1122), (-35, 1116)]]
    sole = [[(-55, 1215), (4, 1219), (65, 1215)], [(65, 1215), (66, 1228), (60, 1239)], [(60, 1239), (4, 1241), (-51, 1239)], [(-51, 1239), (-57, 1229), (-55, 1215)]]
    for way in (-1, 1):
        x = LEGS + way * b['stance']
        at = lambda p: np.asarray(p, float) * (way, 1) + (x, 0)
        c.fill(at(outline(upper, 0)), s['color'])
        c.fill(at([(-60, 1110), (-22, 1110), (-26, 1160), (-34, 1186), (-38, 1230), (-60, 1230)]), shade(s['color'], .82), True, 1)
        c.stroke(at(curve([(-42, 1220), (-36, 1198), (4, 1185), (42, 1197), (50, 1220)])), (4.6, 4.6), BLACK, True)
        c.fill(at(curve([(-17, 1118), (-19, 1150), (-16, 1186), (4, 1189), (21, 1185), (21, 1150), (18, 1118)])), shade(s['color'], .9), True)
        for side in (-19, 21):
            c.stroke(at(curve([(side * .92, 1118), (side, 1150), (side * .9, 1186)])), (3.8, 3.8), BLACK, True)
        for i, y in enumerate((1136, 1150, 1164, 1177)):
            bar = at(curve([(-20, y - 3), (1, y + 3), (22, y - 3)]))
            c.stroke(bar, (9.5, 9.5), BLACK, True)
            c.stroke(bar, (4.6, 4.6), s['accent'], True)
        c.stroke(at(curve([(-40, 1127), (0, 1132), (40, 1127)])), (3.8, 3.8), BLACK, True)
        c.stroke(at(np.vstack([outline(upper, 0), [upper[0][0]]])), (INK, INK), BLACK)
        c.shape(at(outline(sole, 0)), s['sole'])
    return c.image()


def side_boot(spec: dict, px: float) -> tuple[np.ndarray, tuple]:
    """側面的短靴。座標跟 shoe.sneaker 相同：(0, 0) 是踝，鞋頭朝右"""
    heel, toe, color = spec['heel'], spec['toe'], spec['color']
    low, top = GROUND - INK / 2, GROUND - SOLE
    box = (heel - 12, -40, toe + 12, GROUND + 2)
    pad = Smooth(box, px)
    upper = np.vstack([curve([(heel + 5, top + 4), (heel + 2, 74), (heel + 5, 40), (heel + 11, 8), (-37, -28)]), curve([(-37, -28), (0, -23), (37, -30)]), curve([(37, -30), (38, -4), (46, 20), (64, 38), (toe - 22, 50), (toe - 5, 68), (toe, 88), (toe, top + 4)])])
    pad.fill(upper, color)
    pad.fill(np.array([(heel - 4, -40), (heel + 24, -40), (heel + 22, 50), (heel + 32, top + 8), (heel - 4, top + 8)]), tone(color, .82), True, 1.5)
    pad.stroke(curve([(-46, -14), (0, -9), (44, -16)]), (THIN, THIN), BLACK, True)
    pad.stroke(curve([(heel + 4, 46), (heel + 24, 52), (heel + 31, 76), (heel + 28, top + 4)]), (THIN, THIN), BLACK, True)
    pad.stroke(curve([(toe - 38, 40), (toe - 50, 60), (toe - 52, 84), (toe - 48, top + 4)]), (THIN, THIN), BLACK, True)
    pad.stroke(curve([(15, -20), (14, 4), (24, 34), (44, 58), (toe - 52, 74)]), (THIN, THIN), BLACK, True)
    for x, y in ((36, -5), (40, 10), (49, 25), (62, 37)):
        bar = curve([(x + 7, y - 2), (x - 8, y + 5), (x - 17, y + 12)])
        pad.stroke(bar, (9.5, 9.5), BLACK)
        pad.stroke(bar, (4.4, 4.4), spec['accent'])
    pad.stroke(np.vstack([upper, upper[:1]]), (INK, INK), BLACK)
    sole = np.array([(heel, top), (toe + 2, top), (toe + 3, top + 8), (toe - 4, low - 3), (toe - 14, low), (heel + 8, low), (heel, low - 4), (heel - 1, top)], float)
    pad.fill(sole, spec['sole'])
    pad.stroke(np.concatenate([sole, sole[1:2]]), (INK, INK), BLACK)
    pad.stroke(np.array([(heel + 46, top + 10), (heel + 46, low)]), (4, 4), BLACK, True)
    return pad.done(), box
