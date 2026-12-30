"""換裝頁自己的衣服、裙子、鞋子。座標與寫法跟 kit/draw.py、kit/wardrobe.py 相同。"""
import numpy as np

from cloth import BLACK, Smooth, skirt_point
from draw import BODY, HEM, LEGS, MID, Layer, curve, folds, outline, shade, trunk
from limb import INK
from limbs import tone
from shoe import GROUND, SOLE, THIN
from wardrobe import skirt_shape

WHITE = (252, 252, 250)


def star(x: float, y: float, r: float, inner: float = .48) -> np.ndarray:
    a = np.linspace(-np.pi / 2, 1.5 * np.pi, 11)
    k = np.where(np.arange(11) % 2, inner, 1) * r
    return np.stack([x + k * np.cos(a), y + k * np.sin(a)], 1)


def garment(d: dict, deco: object, dip: float = 578, rib: bool = True, over: object = None) -> Layer:
    """T 恤的衣身。deco 是陰影底下的花樣，over 是陰影上面的"""
    b, cloth = d['build'], d['cloth']
    scoop = [(b['collar'], b['slope']), (b['neck'] + 9, 548), (b['neck'] * .74, dip - 12), (b['neck'] * .38, dip - 2)]
    neck = curve([*scoop, (0, dip), *[(-x, y) for x, y in scoop[::-1]]])[:241] if rib else curve([(b['collar'], b['slope']), (b['neck'] + 6, 544), (0, dip)])
    right = np.vstack([neck[::-1], trunk(b)])
    low = curve([(b['hem'], HEM - 6), (b['hem'] * .5, HEM + 2), (0, HEM + 4)])
    ring = np.vstack([right, low, (np.vstack([right, low]) * (-1, 1))[::-1]]) + (MID, 0)
    c = Layer(BODY)
    c.fill(ring, cloth)
    deco(c)
    folds(c, b, shade(cloth, d.get('shadow', .86))) if d.get('folds', True) else None
    if rib:
        edge = [(b['collar'] - 6, b['slope'] - 2), (b['neck'] + 6, 566), (b['neck'] * .8, 580), (b['neck'] * .4, 590)]
        c.stroke(curve([*[(-x, y) for x, y in edge], (0, 592), *edge[::-1]]) + (MID, 0), (3.8, 3.8), BLACK, True)
    if over:
        over(c)
    c.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    return c


def star_tee(d: dict) -> dict:
    def deco(c: Layer) -> None:
        c.shape(star(MID, 700, 46), d['main'], 5)
    return {'torso': garment(d, deco).image()}


def breton(d: dict) -> dict:
    b = d['build']

    def stripes(c: Layer) -> None:
        for y in range(636, 850, 26):
            c.stroke(curve([(-190, y), (0, y + 5), (190, y)]) + (MID, 0), (10, 10), d['main'], True)
        for points in ([(b['waist'] - 4, 742), (b['waist'] - 26, 756), (b['waist'] - 44, 778)], [(4 - b['waist'], 752), (24 - b['waist'], 768), (38 - b['waist'], 792)]):
            c.line(points, 4.2, 1.2)
    return {'torso': garment(d, lambda c: None, 570, over=stripes).image()}


def shirt(d: dict) -> dict:
    n, slope, cloth = d['build']['neck'], d['build']['slope'], d['cloth']

    def deco(c: Layer) -> None:
        for x in (-13, 13):
            c.stroke(np.array([(x, 580), (x, HEM + 6)]) + (MID, 0), (3.4, 3.4), shade(cloth, .42), True)
        c.stroke(np.array([(46, 664), (88, 664), (88, 700), (67, 711), (46, 700), (46, 664)], float) + (MID, 0), (3.6, 3.6), BLACK, True)
    body = garment(d, deco, 596, False)
    for y in (640, 694, 748, 802):
        t = np.linspace(0, 2 * np.pi, 40)
        body.shape(np.stack([MID + 6.5 * np.cos(t), y + 6.5 * np.sin(t)], 1), d['main'], 3)
    front, back = Layer(BODY), Layer(BODY)
    back.shape(np.vstack([curve([(-n - 13, 530), (0, 516), (n + 13, 530)]), curve([(n + 8, 566), (0, 580), (-n - 8, 566)])]) + (MID, 0), shade(cloth, .72))
    for way in (-1, 1):
        ring = outline([[(2, 596), (22, 576), (n + 2, 528)], [(n + 2, 528), (n + 16, 532), (n + 25, 548)], [(n + 25, 548), (n + 16, 588), (n - 4, 626)], [(n - 4, 626), (24, 616), (2, 596)]], 0) * (way, 1) + (MID, 0)
        front.shape(ring, cloth)
    return {'torso': body.image(), 'collar_back': back.image(), 'neckline': front.image()}


def sailor(d: dict) -> dict:
    n, collar, bow = d['build']['neck'], d['main'], d['inner']
    body, front, back = garment(d, lambda c: None, 618, False), Layer(BODY), Layer(BODY)
    back.shape(np.vstack([curve([(-n - 24, 538), (0, 518), (n + 24, 538)]), curve([(n + 14, 572), (0, 584), (-n - 14, 572)])]) + (MID, 0), shade(collar, .72))
    for way in (-1, 1):
        half = [[(0, 676), (18, 618), (n + 2, 534)], [(n + 2, 534), (n + 20, 536), (n + 40, 558)], [(n + 40, 558), (n + 46, 590), (n + 44, 622)], [(n + 44, 622), (n - 2, 648), (0, 676)]]
        ring = outline(half, 0) * (way, 1) + (MID, 0)
        front.fill(ring, collar)
        front.stroke(curve([(n + 32, 562), (n + 36, 590), (n + 34, 616)]) * (way, 1) + (MID, 0), (4, 4), WHITE, True)
        front.stroke(curve([(n + 34, 616), (n - 6, 640), (8, 660)]) * (way, 1) + (MID, 0), (4, 4), WHITE, True)
        front.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    ribbon(front, MID, 680, 1, bow)
    return {'torso': body.image(), 'collar_back': back.image(), 'neckline': front.image()}


def ribbon(c: Layer, x: float, y: float, k: float, color: tuple, tails: bool = True, ink: float = INK) -> None:
    """蝴蝶結：兩片、兩條尾巴、中間一個結"""
    put = lambda p, way: np.asarray(p, float) * (way * k, k) + (x, y)
    for way in (-1, 1):
        if tails:
            c.shape(put(np.vstack([curve([(4, 4), (16, 30), (24, 58)]), curve([(24, 58), (14, 56), (6, 60)]), curve([(6, 60), (0, 34), (-4, 8)])]), way), shade(color, .86), ink)
    for way in (-1, 1):
        c.shape(put(np.vstack([curve([(6, -8), (28, -26), (50, -24)]), curve([(50, -24), (56, 0), (50, 22)]), curve([(50, 22), (28, 22), (6, 8)])]), way), color, ink)
        c.stroke(put(curve([(14, 0), (26, -3), (36, -8)]), way), (4 * k, 1.4 * k), BLACK, True)
    t = np.linspace(0, 2 * np.pi, 60)
    c.shape(np.stack([x + 11 * k * np.cos(t), y + 13 * k * np.sin(t)], 1), color, ink)


def bib(d: dict) -> dict:
    b, main = d['build'], d['main']

    def deco(c: Layer) -> None:
        for way in (-1, 1):
            c.fill(np.array([(33, 545), (54, 540), (66, 680), (44, 680)], float) * (way, 1) + (MID, 0), main, True)
            for x0, x1 in ((33, 44), (54, 66)):
                c.stroke(np.array([(x0, 545), (x1, 680)], float) * (way, 1) + (MID, 0), (5, 5), BLACK, True)
        half = [[(0, 664), (40, 663), (66, 660)], [(66, 660), (74, 720), (b['waist'] + 20, 776)], [(b['waist'] + 20, 776), (b['hem'] + 20, 820), (b['hem'] + 20, HEM + 20)]]
        right = np.vstack([curve(r) for r in half])
        ring = np.vstack([right, (right * (-1, 1))[::-1]]) + (MID, 0)
        c.fill(ring, main, True)
        c.fill(np.vstack([curve([(b['waist'] - 6, 770), (b['waist'] - 26, 812), (b['hem'] - 76, HEM + 20)]), [(b['hem'] + 30, HEM + 20), (b['hem'] + 30, 770)]]) + (MID, 0), shade(main, .84), True, 1)
        c.stroke(ring, (INK - 1, INK - 1), BLACK, True)
        pocket = curve([(-36, 712), (0, 715), (36, 712)])
        c.stroke(np.vstack([pocket, curve([(36, 712), (34, 744), (0, 762), (-34, 744), (-36, 712)])]) + (MID, 0), (4, 4), BLACK, True)
        t = np.linspace(0, 2 * np.pi, 40)
        for way in (-1, 1):
            c.shape(np.stack([MID + way * 53 + 9 * np.cos(t), 682 + 9 * np.sin(t)], 1), (250, 214, 120), 3.6)
    return {'torso': garment({**d, 'folds': False}, deco).image()}


def flare(d: dict) -> np.ndarray:
    """圓裙：幾道從腰往下散開的摺線，裙襬一圈滾邊"""
    spec, color, trim, c = skirt_shape(d['build']), d['shorts'], d['main'], Layer((400, 800, 930, 1060))
    at = lambda u, t: skirt_point(spec, np.asarray(u, float), np.asarray(t, float))
    t, u, down = np.linspace(-.3, 1, 60), np.linspace(0, 1, 80), np.linspace(0, 1, 30)
    ring = np.vstack([at(0 * t, t), at(u, 0 * u + 1), at(0 * t + 1, t)[::-1]])
    c.fill(ring, color)
    c.fill(np.vstack([at(.7 + .06 * down, down), at(0 * down + 1.05, down)[::-1]]), shade(color, .86), True, 1.5)
    c.fill(np.vstack([at(u, 0 * u + .8), at(u[::-1], 0 * u + 1.05)]), trim, True)
    c.stroke(at(u, 0 * u + .8), (4.4, 4.4), BLACK, True)
    for a, top in ((.14, .42), (.32, .5), (.5, .36), (.68, .52), (.86, .42)):
        s = np.linspace(top, .79, 20)
        c.stroke(at(0 * s + a, s), (1.4, 4.6), BLACK, True)
        s = np.linspace(.81, 1, 10)
        c.stroke(at(0 * s + a, s), (3.4, 3.4), BLACK, True)
    c.stroke(np.vstack([ring, ring[:1]]), (INK, INK), BLACK)
    return c.image()


# ---- 鞋子：front 是正面一雙，side 是側面一隻 ----

def pair(d: dict, draw: object) -> np.ndarray:
    c = Layer((420, 1060, 910, 1250))
    for way in (-1, 1):
        draw(c, lambda p, way=way: np.asarray(p, float) * (way, 1) + (LEGS + way * d['build']['stance'], 0), d['shoe'])
    return c.image()


def tread(c: Layer, at: object, color: tuple, top: float = 1216) -> None:
    c.shape(at(outline([[(-54, top), (4, top + 4), (64, top)], [(64, top), (66, 1228), (60, 1239)], [(60, 1239), (4, 1241), (-50, 1239)], [(-50, 1239), (-56, 1229), (-54, top)]], 0)), color)


def side_sole(pad: Smooth, heel: float, toe: float, color: tuple, tall: float = SOLE) -> None:
    low, top = GROUND - INK / 2, GROUND - tall
    sole = np.array([(heel, top), (toe + 1, top), (toe + 2, top + 7), (toe - 3, low - 4), (toe - 14, low), (heel + 8, low), (heel + 1, low - 4), (heel, top)], float)
    pad.fill(sole, color)
    pad.stroke(np.concatenate([sole, sole[1:2]]), (INK, INK), BLACK)


def canvas_front(c: Layer, at: object, s: dict) -> None:
    upper = [[(-29, 1150), (-34, 1168), (-46, 1188), (-52, 1206), (-51, 1220)], [(-51, 1220), (2, 1224), (61, 1220)], [(61, 1220), (59, 1203), (48, 1184), (35, 1167), (29, 1150)], [(29, 1150), (0, 1157), (-29, 1150)]]
    c.fill(at(outline(upper, 0)), s['color'])
    c.fill(at([(-60, 1150), (-28, 1150), (-38, 1230), (-60, 1230)]), shade(s['color'], .86), True, 1)
    c.stroke(at(curve([(-40, 1221), (-32, 1202), (4, 1191), (39, 1201), (47, 1221)])), (4.6, 4.6), BLACK, True)
    for side in (-20, 22):
        c.stroke(at(curve([(side * .8, 1152), (side, 1172), (side * .92, 1190)])), (3.6, 3.6), BLACK, True)
    for i, y in enumerate((1163, 1174, 1185)):
        bar = at(curve([(-20 - i, y - 2), (1, y + 3), (22 + i, y - 2)]))
        c.stroke(bar, (9.5, 9.5), BLACK, True)
        c.stroke(bar, (4.8, 4.8), WHITE, True)
    c.stroke(at(np.vstack([outline(upper, 0), [upper[0][0]]])), (INK, INK), BLACK)
    tread(c, at, s['sole'], 1217)


def high_front(c: Layer, at: object, s: dict) -> None:
    upper = [[(-34, 1108), (-35, 1140), (-39, 1168), (-49, 1192), (-52, 1220)], [(-52, 1220), (2, 1224), (61, 1220)], [(61, 1220), (58, 1192), (46, 1168), (38, 1140), (35, 1108)], [(35, 1108), (0, 1115), (-34, 1108)]]
    c.fill(at(outline(upper, 0)), s['color'])
    c.fill(at(curve([(-15, 1112), (-18, 1150), (-16, 1184), (4, 1188), (20, 1184), (20, 1150), (17, 1112)])), shade(s['color'], .88), True)
    cap = curve([(-46, 1222), (-38, 1198), (4, 1184), (46, 1197), (56, 1222)])
    c.fill(at(np.vstack([cap, [(56, 1236), (-46, 1236)]])), WHITE, True)
    c.stroke(at(cap), (4.6, 4.6), BLACK, True)
    for i, y in enumerate((1126, 1143, 1160, 1176)):
        bar = at(curve([(-19, y - 3), (1, y + 3), (21, y - 3)]))
        c.stroke(bar, (10, 10), BLACK, True)
        c.stroke(bar, (5, 5), s['accent'], True)
    c.stroke(at(np.vstack([outline(upper, 0), [upper[0][0]]])), (INK, INK), BLACK)
    tread(c, at, s['sole'])


def high_side(spec: dict, px: float) -> tuple[np.ndarray, tuple]:
    heel, toe, color, top = spec['heel'], spec['toe'], spec['color'], GROUND - SOLE
    box = (heel - 12, -46, toe + 12, GROUND + 2)
    pad = Smooth(box, px)
    upper = np.vstack([curve([(heel + 4, top + 4), (heel + 2, 74), (heel + 6, 36), (heel + 11, 4), (-37, -34)]), curve([(-37, -34), (0, -28), (36, -36)]), curve([(36, -36), (37, -8), (44, 18), (62, 38), (toe - 20, 54), (toe - 5, 72), (toe, 90), (toe, top + 4)])])
    pad.fill(upper, color)
    pad.fill(np.array([(heel - 4, 40), (heel + 18, 44), (heel + 22, top + 8), (heel - 4, top + 8)]), shade(color, .82), True, 1)
    cap = curve([(toe - 40, 46), (toe - 52, 66), (toe - 52, top + 4)])
    pad.fill(np.vstack([cap, [(toe + 8, top + 6), (toe + 8, 40)]]), WHITE, True)
    pad.stroke(cap, (THIN, THIN), BLACK, True)
    pad.stroke(curve([(14, -30), (13, -2), (22, 28), (toe - 54, 66)]), (THIN, THIN), BLACK, True)
    t = np.linspace(0, 2 * np.pi, 50)
    pad.fill(np.stack([-14 + 15 * np.cos(t), 14 + 15 * np.sin(t)], 1), WHITE, True)
    pad.stroke(np.stack([-14 + 15 * np.cos(t), 14 + 15 * np.sin(t)], 1), (4, 4), BLACK, True)
    for x, y in ((33, -20), (36, -3), (43, 14), (56, 30)):
        bar = curve([(x + 7, y - 2), (x - 8, y + 5), (x - 17, y + 12)])
        pad.stroke(bar, (9.5, 9.5), BLACK)
        pad.stroke(bar, (4.6, 4.6), spec['accent'])
    pad.stroke(np.vstack([upper, upper[:1]]), (INK, INK), BLACK)
    side_sole(pad, heel, toe, spec['sole'])
    return pad.done(), box


def rain_front(c: Layer, at: object, s: dict) -> None:
    upper = [[(-41, 1078), (-40, 1120), (-41, 1160), (-50, 1190), (-53, 1220)], [(-53, 1220), (2, 1224), (62, 1220)], [(62, 1220), (60, 1190), (46, 1160), (42, 1120), (42, 1078)], [(42, 1078), (0, 1085), (-41, 1078)]]
    c.fill(at(outline(upper, 0)), s['color'])
    c.fill(at([(-60, 1070), (-24, 1070), (-27, 1160), (-34, 1186), (-38, 1230), (-60, 1230)]), shade(s['color'], .84), True, 1)
    c.fill(at(curve([(22, 1196), (38, 1194), (48, 1206), (36, 1204), (22, 1196)])), WHITE, True)
    c.stroke(at(curve([(-20, 1172), (2, 1178), (24, 1170)])), (4, 1.4), BLACK, True)
    band = np.vstack([curve([(-46, 1074), (0, 1082), (47, 1074)]), curve([(47, 1096), (0, 1104), (-46, 1096)])])
    c.shape(at(band), s['accent'])
    c.stroke(at(np.vstack([outline(upper, 0)[60:], [upper[0][0]]])[:-1]), (INK, INK), BLACK, True)
    c.stroke(at(curve(upper[0])[14:]), (INK, INK), BLACK)
    c.stroke(at(curve(upper[2])[:-14]), (INK, INK), BLACK)
    tread(c, at, s['sole'])


def rain_side(spec: dict, px: float) -> tuple[np.ndarray, tuple]:
    heel, toe, color, top = spec['heel'], spec['toe'], spec['color'], GROUND - SOLE
    box = (heel - 12, -70, toe + 12, GROUND + 2)
    pad = Smooth(box, px)
    upper = np.vstack([curve([(heel + 5, top + 4), (heel + 3, 78), (heel + 8, 44), (heel + 9, 0), (-42, -58)]), curve([(-42, -58), (0, -53), (42, -60)]), curve([(42, -60), (40, -10), (46, 22), (64, 44), (toe - 20, 56), (toe - 4, 74), (toe, 92), (toe, top + 4)])])
    pad.fill(upper, color)
    pad.fill(np.array([(heel - 4, -70), (heel + 26, -70), (heel + 26, 50), (heel + 34, top + 8), (heel - 4, top + 8)]), shade(color, .84), True, 1.5)
    pad.fill(curve([(toe - 34, 62), (toe - 18, 66), (toe - 8, 80), (toe - 20, 76), (toe - 34, 62)]), WHITE, True)
    pad.stroke(curve([(40, 12), (22, 18), (6, 14)]), (4.4, 1.4), BLACK, True)
    pad.stroke(np.vstack([upper, upper[:1]]), (INK, INK), BLACK)
    band = np.vstack([curve([(-47, -62), (0, -56), (47, -64)]), curve([(46, -42), (0, -34), (-46, -40)])])
    pad.fill(band, spec['accent'])
    pad.stroke(np.vstack([band, band[:1]]), (INK, INK), BLACK)
    side_sole(pad, heel, toe, spec['sole'])
    return pad.done(), box


def mary_front(c: Layer, at: object, s: dict) -> None:
    c.fill(at([(-26, 1140), (26, 1140), (29, 1206), (-28, 1206)]), WHITE)
    c.fill(at([(-26, 1140), (-12, 1140), (-13, 1206), (-28, 1206)]), shade(WHITE, .88), True)
    for x0, x1 in ((-26, -28), (26, 29)):
        c.stroke(at([(x0, 1140), (x1, 1200)]), (INK, INK), BLACK)
    upper = [[(-40, 1172), (-49, 1190), (-53, 1206), (-51, 1220)], [(-51, 1220), (2, 1224), (60, 1220)], [(60, 1220), (60, 1204), (54, 1188), (44, 1172)], [(44, 1172), (38, 1196), (2, 1204), (-34, 1196), (-40, 1172)]]
    c.shape(at(outline(upper, 0)), s['color'])
    c.fill(at(curve([(26, 1206), (40, 1202), (50, 1210), (38, 1211), (26, 1206)])), WHITE, True)
    strap = np.vstack([curve([(-41, 1170), (0, 1180), (45, 1168)]), curve([(47, 1181), (0, 1193), (-44, 1183)])])
    c.shape(at(strap), s['color'], 5)
    t = np.linspace(0, 2 * np.pi, 40)
    c.shape(at(np.stack([38 + 6 * np.cos(t), 1177 + 6 * np.sin(t)], 1)), s['accent'], 3)
    tread(c, at, s['sole'], 1220)


def mary_side(spec: dict, px: float) -> tuple[np.ndarray, tuple]:
    heel, toe, color, top = spec['heel'], spec['toe'], spec['color'], GROUND - 17
    box = (heel - 12, 0, toe + 12, GROUND + 2)
    pad = Smooth(box, px)
    upper = np.vstack([curve([(heel + 3, top + 4), (heel, 88), (heel + 2, 66), (heel + 8, 50)]), curve([(heel + 8, 50), (-24, 66), (0, 78), (30, 76), (46, 66)]), curve([(46, 66), (toe - 24, 68), (toe - 8, 78), (toe, 92), (toe, top + 4)])])
    pad.fill(np.array([(-19, 56), (17, 56), (17, 90), (-19, 90)], float), WHITE)
    pad.fill(upper, color)
    pad.fill(np.array([(heel - 4, 40), (heel + 22, 40), (heel + 26, top + 8), (heel - 4, top + 8)]), shade(color, .8), True, 1)
    pad.fill(curve([(toe - 32, 76), (toe - 18, 78), (toe - 8, 88), (toe - 20, 86), (toe - 32, 76)]), WHITE, True)
    pad.stroke(np.vstack([upper, upper[:1]]), (INK, INK), BLACK)
    strap = np.vstack([curve([(-12, 76), (2, 58), (24, 40)]), curve([(35, 50), (20, 64), (8, 84)])])
    pad.fill(strap, color)
    pad.stroke(np.vstack([strap, strap[:1]]), (5, 5), BLACK)
    t = np.linspace(0, 2 * np.pi, 40)
    ball = np.stack([4 + 6 * np.cos(t), 70 + 6 * np.sin(t)], 1)
    pad.fill(ball, spec['accent'])
    pad.stroke(ball, (3, 3), BLACK)
    side_sole(pad, heel, toe, spec['sole'], 17)
    return pad.done(), box


FRONT_TOPS = {'star': star_tee, 'breton': breton, 'shirt': shirt, 'sailor': sailor, 'bib': bib}
FRONT_SHOES = {'canvas': canvas_front, 'high': high_front, 'rain': rain_front, 'mary': mary_front}
SIDE_SHOES = {'high': high_side, 'rain': rain_side, 'mary': mary_side}
