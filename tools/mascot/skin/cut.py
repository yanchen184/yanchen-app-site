"""新角色圖 → 骨架用的圖層。用法：python cut.py <角色資料夾> <輸出資料夾>

適用 klein.py 畫出來的圖：粗墨線、平塗、跟範本同姿勢同比例，而且頭髮、皮膚、圍脖、衣服的顏色分得開。
每個像素先依顏色分類，再依範本的切線分給部件；被遮住的地方用同部件的顏色補滿。
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import pose  # noqa: E402
from cloth import skirt_point  # noqa: E402

Y, X = np.mgrid[:1280, :1280]
MID = 669
CUFF = {'L': ((455, 851), (535, 870)), 'R': ((800, 870), (882, 851))}
INNER = {'L': [(570, 575), (620, 569), (666, 562), (690, 556), (714, 551), (738, 546), (762, 540), (786, 530), (798, 526), (808, 527), (822, 538), (870, 539)],
         'R': [(570, 767), (620, 772), (666, 779), (690, 784), (714, 789), (738, 794), (762, 799), (786, 808), (798, 812), (808, 808), (822, 797), (870, 798)]}
FLAP = (586, 616, 724, 830)                 # 胸前垂下那段圍巾的範圍
SAMPLE = {'hair': (560, 180, 780, 220), 'neckwear': (600, 560, 730, 600), 'top': (560, 700, 600, 730), 'bottom': (540, 885, 610, 925)}
EYES = ((536, 352, 634, 452), (700, 352, 790, 452))
MOUTH = (630, 462, 706, 500)
NOSE = (650, 432, 672, 450)
NECK = (610, 480, 726, 570)


def ellipse(n: int) -> np.ndarray:
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))


def grow(m: np.ndarray, n: int) -> np.ndarray:
    return cv2.dilate(m.astype(np.uint8), ellipse(2 * n + 1)) > 0


def shrink(m: np.ndarray, n: int) -> np.ndarray:
    return cv2.erode(m.astype(np.uint8), ellipse(2 * n + 1)) > 0


def close(m: np.ndarray, n: int) -> np.ndarray:
    return cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, ellipse(n)) > 0


def box(b: tuple) -> np.ndarray:
    return (X >= b[0]) & (Y >= b[1]) & (X < b[2]) & (Y < b[3])


def biggest(m: np.ndarray, keep: int = 1) -> np.ndarray:
    _, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    order = 1 + np.argsort(-st[1:, 4])[:keep]
    return np.isin(lab, order)


def fill_from(img: np.ndarray, known: np.ndarray, where: np.ndarray, sigma: float = 14) -> np.ndarray:
    """where 裡的顏色由 known 擴散過去"""
    k, c, out, done = known.astype(np.float32), img.astype(np.float32), img.astype(np.float32).copy(), ~where
    for s in (sigma, sigma * 4, sigma * 14):
        w = cv2.GaussianBlur(k, (0, 0), s)
        v = cv2.GaussianBlur(c * k[..., None], (0, 0), s) / np.maximum(w, 1e-6)[..., None]
        m = ~done & (w > 1e-3)
        out[m] = v[m]
        done |= m
    return out.round().clip(0, 255).astype(np.uint8)


def layer(rgb: np.ndarray, mask: np.ndarray) -> np.ndarray:
    a = cv2.GaussianBlur(mask.astype(np.uint8) * 255, (0, 0), 0.8)
    out = np.dstack([rgb, a])
    out[a < 12] = 0
    return out


def sizable(m: np.ndarray, area: int) -> np.ndarray:
    _, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    return np.isin(lab, 1 + np.nonzero(st[1:, 4] >= area)[0])


def tuck(im: np.ndarray, room: np.ndarray, n: int = 16) -> np.ndarray:
    """把邊緣往上延伸 n 像素，只延伸到 room 範圍"""
    out = im.copy()
    for d in range(1, n + 1):
        up = np.roll(im, -d, 0)
        m = (out[..., 3] < 128) & (up[..., 3] > 200) & room
        out[m] = up[m]
    return out


def edge_ink(mask: np.ndarray, width: int) -> np.ndarray:
    return mask & ~shrink(mask, width)


def seam(ink: np.ndarray, line: list, reach: int) -> np.ndarray:
    """衣身側邊的墨線：在切線 line（(y, x) 的折線）左右 reach 像素內找，找不到就用切線。回傳每一列的 x。"""
    base = np.interp(np.arange(1280), *zip(*line)).astype(np.float32)
    found = base.copy()
    for y in range(600, 868):
        c = int(base[y])
        xs = np.nonzero(ink[y, c - reach:c + reach + 1])[0]
        if len(xs) >= 3:
            found[y] = c - reach + np.median(xs)
    return base + cv2.GaussianBlur(cv2.medianBlur((found - base).reshape(-1, 1), 5), (1, 15), 0)[:, 0]


def recolor(im: np.ndarray, tone: np.ndarray, sleeve_only: bool = False) -> np.ndarray:
    """另畫的袖子換成跟衣服同一個底色。袖子上偏紅的雜線一起蓋掉，有手的圖保留最大的那塊膚色"""
    out, rgb = im.copy(), im[..., :3].astype(int)
    main = np.median(rgb[(im[..., 3] > 250) & (rgb.max(-1) > 120)], 0)
    m = np.abs(rgb - main).max(-1) < 60
    out[m, :3] = np.clip(rgb[m] * (tone / main), 0, 255).astype(np.uint8)
    if tone[0] > tone[2]:
        solid = im[..., 3] > 250
        warm = (rgb[..., 2] > rgb[..., 0] + 25) & solid
        if not sleeve_only:
            warm &= ~biggest(close(warm, 15))
        out[grow(warm, 2) & solid, :3] = tone
    return out


def skirt(img: np.ndarray, body: np.ndarray, cloth: np.ndarray, ink: np.ndarray, spec: dict, tone: np.ndarray) -> tuple[np.ndarray, int]:
    """裙子圖層與裙襬下緣的 y。形狀用骨架的裙片公式框出來，跟執行時的網格對得上"""
    c, t = np.linspace(0, 1, 200), np.linspace(0, 1.025, 80)
    edge = lambda k: np.vstack([skirt_point(spec, np.full(80, k), t)])
    outline = np.vstack([edge(0.), skirt_point(spec, c, np.full(200, 1.025)), edge(1.)[::-1]])
    shape = cv2.fillPoly(np.zeros(img.shape[:2], np.uint8), [outline.round().astype(np.int32)], 1) > 0
    seen = close(sizable(body & cloth & ~ink & (Y > spec['y'] - 10), 400), 25) & shape
    seen = (grow(seen, 9) & (seen | ink)) & shape
    rgb = np.where(seen[..., None], img, tone).astype(np.uint8)
    side = np.minimum(np.abs(X - np.interp(Y, edge(0.)[:, 1], edge(0.)[:, 0])), np.abs(X - np.interp(Y, edge(1.)[:, 1], edge(1.)[:, 0]))) < 24
    rgb[side & (Y < spec['y'] + 60)] = tone                                  # 拳頭靠在這裡
    for k in (0., 1.):
        cv2.polylines(rgb, [(edge(k) * 16).round().astype(np.int32)], False, (12, 12, 12), 9, cv2.LINE_AA, 4)
    hem = skirt_point(spec, c, np.full(200, 1.0))
    cv2.polylines(rgb, [(hem * 16).round().astype(np.int32)], False, (12, 12, 12), 8, cv2.LINE_AA, 4)
    row = int(spec['y']) + 8
    up = shape[row][None] & (Y >= 800) & (Y < row)
    rgb = np.where(up[..., None], rgb[row][None], rgb)
    below = body & ~cloth & (Y > hem[:, 1].min() + 4)
    return layer(rgb, shape & (Y >= row) | up), int(np.nonzero((below & (X > 560) & (X < 620)).sum(1) > 40)[0].min()) + 8


def cut(folder: Path, out: Path) -> dict:
    skin = json.loads((folder / 'skin.json').read_text(encoding='utf8'))
    img = cv2.resize(cv2.imread(str(folder / 'char.png')), (1280, 1280), interpolation=cv2.INTER_AREA)
    tpl = {p.stem: cv2.imread(str(p), cv2.IMREAD_UNCHANGED)[..., 3] > 128 for p in (HERE / 'template/parts').glob('*.png')}
    n = img.astype(int)
    ink = n.max(-1) < 48
    # 去背：從四個角灌進去，碰到墨線停
    pale = np.pad((n.min(-1) > 228).astype(np.uint8), 1, constant_values=1)
    _, lab = cv2.connectedComponents(pale, connectivity=4)
    body = biggest(~(lab == lab[0, 0])[1:-1, 1:-1])
    tone = {k: np.median(img[b[1]:b[3], b[0]:b[2]].reshape(-1, 3), 0) for k, b in SAMPLE.items()}
    tone['skin'] = np.median(img[452:462, 600:720].reshape(-1, 3), 0)
    near = lambda k: np.abs(n - tone[k]).sum(-1)
    parts: dict[str, np.ndarray] = {}

    # ---- 圍脖 ----
    zone = body & ~ink & (Y > 470) & (Y < 830)
    scarf = zone & (near('neckwear') < np.minimum.reduce([near('hair'), near('top'), near('skin')]))
    scarf = biggest(cv2.morphologyEx(scarf.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0, 40)
    scarf = close(scarf & ~(Y < 485) | (scarf & (Y >= 485)), 13)
    scarf_full = body & (scarf | (grow(scarf, 8) & ink))
    # ---- 頭髮 ----
    hair = body & ~ink & (Y < skin.get('hair_bottom', 540)) & (near('hair') < np.minimum(near('skin'), near('neckwear'))) & (n[..., 2] < n[..., 0] + 60)
    hair |= body & ~ink & (Y < 330) & ((n[..., 1] < 190) | (n.min(-1) > 244)) if tone['hair'][1] < 150 else False          # 亮部比髮色淺很多，也算頭髮
    hair = sizable(hair, 300)
    hair_full = body & (hair | (grow(hair, 8) & ink)) & ~(scarf & ~grow(hair, 3))
    hair_full = close(hair_full, 5) & body
    parts['hair_front'] = layer(img, hair_full)
    span = lambda m: (np.cumsum(m, 1) > 0) & (np.cumsum(m[:, ::-1], 1)[:, ::-1] > 0)
    skull = span(hair_full) & (Y > 200) & (Y < 498)
    back = fill_from(img, hair & ~grow(ink, 4), skull & ~hair_full)
    back = (back * 0.86).astype(np.uint8) * (~hair_full)[..., None] + img * hair_full[..., None]
    if 'nape' in skin:                                                # 短髮：後腦在這個高度收圓並描邊，轉頭時露得出來
        skull = cv2.morphologyEx((skull & (Y < skin['nape'])).astype(np.uint8), cv2.MORPH_OPEN, ellipse(51)) > 0
        back[edge_ink(skull | hair_full, 7) & ~hair_full] = (12, 10, 10)
    parts['hair_back'] = layer(back.astype(np.uint8), (skull | hair_full) & (Y > int(np.nonzero(hair_full.sum(1) > 120)[0].min())))
    # ---- 臉 ----
    dark = body & (n.sum(-1) < 420) & ~grow(hair_full, 4) & (Y > 340) & (Y < 505)
    eye_zone = np.logical_or.reduce([box(e) for e in EYES])
    iris = biggest(cv2.morphologyEx((dark & eye_zone).astype(np.uint8), cv2.MORPH_OPEN, ellipse(19)) > 0, 2)
    iris = grow(iris, 2) & dark
    lash = sizable(dark & eye_zone & ~grow(iris, 1) & (Y < 420), 120)
    mouth = biggest(dark & box(MOUTH))
    seen = tpl['face'] & body & ~hair_full & ~scarf_full & ~grow(iris | lash | mouth, 5) & (n.min(-1) > 120)
    keep = cv2.GaussianBlur((shrink(seen, 5) & (Y > 425) & (Y < 492)).astype(np.float32), (0, 0), 4)[..., None]
    keep = np.maximum(keep, box(NOSE)[..., None])
    flesh = (img * keep + tone['skin'] * (1 - keep)).round().astype(np.uint8)
    flesh[edge_ink(tpl['face'], 7) & (Y > 330)] = (12, 10, 10)
    parts['face'] = layer(flesh, tpl['face'])
    parts['neck'] = layer(np.broadcast_to((tone['skin'] * 0.93).astype(np.uint8), img.shape), box(NECK))
    white = tpl['eyewhite']
    parts['eyewhite'] = layer(np.full_like(img, 252), white)
    for k, m in (('iris', iris), ('lash', lash), ('mouth', mouth)):
        parts[k] = layer(np.where(grow(m, 1)[..., None], np.minimum(img, 40), img).astype(np.uint8), grow(m, 1))
    parts['mouth_open'] = cv2.imread(str(HERE / 'template/parts/mouth_open.png'), cv2.IMREAD_UNCHANGED)
    # ---- 衣身與手臂 ----
    line, reach = (skin['seam'], 8) if 'seam' in skin else (INNER, 18)
    sL, sR = seam(ink, line['L'], reach)[:, None], seam(ink, line['R'], reach)[:, None]
    below = {k: Y > a[1] + (X - a[0]) * (b[1] - a[1]) / (b[0] - a[0]) for k, (a, b) in CUFF.items()}
    cloth_seen = body & ~scarf_full & ~hair_full & ~grow(scarf_full, 5) & (near('top') < 60)
    cloth = body & (Y > 520) & (Y < 872)
    navy = body & ~ink & (near('bottom') < 60) & (Y > 840) & (Y < 1000)
    navy = close(biggest(cv2.morphologyEx(navy.astype(np.uint8), cv2.MORPH_OPEN, ellipse(9)) > 0, 2), 25)
    legs_top = int(np.nonzero(navy.sum(1) > 150)[0].min())
    hips = np.nonzero(navy.any(0))[0] if 'skirt' not in skin else np.arange(skin['skirt']['x0'], skin['skirt']['x1'])
    tuck_in = np.where(Y < 638, 14, 0)                            # 肩膀處往手臂底下多留一點，舉手時不露縫
    torso = cloth & (X > sL - 4 - tuck_in) & (X < sR + 4 + tuck_in) & (Y < legs_top + 3) | (tpl['torso'] & (Y < 640))
    if skin.get('trim_hem'):                                            # 衣襬下緣沾到的褲子或裙子顏色
        torso &= ~grow(sizable(body & ~ink & (near('bottom') < 90) & (Y > 840), 60), 2)
        torso = cv2.morphologyEx(torso.astype(np.uint8), cv2.MORPH_OPEN, ellipse(19)) > 0         # 去掉衣襬兩角的線頭
    shade = fill_from(img, cloth_seen & ~grow(ink, 3), torso & grow(scarf_full, 6))
    shade[torso & (Y > 645) & ((np.abs(X - sL) < 4) | (np.abs(X - sR) < 4))] = (12, 10, 10)
    parts['torso'] = layer(shade, torso)
    for k, s, lim in (('L', 1, sL), ('R', -1, sR)):
        outside = X < lim + 3 if k == 'L' else X > lim - 3
        arm = cloth & outside & ~below[k] | (tpl[f'arm_{k}'] & scarf_full & outside)
        arm = biggest(arm & ~(scarf_full & (Y < 570)))
        rgb = fill_from(img, cloth_seen & ~grow(ink, 3), arm & grow(scarf_full, 6))
        rgb[arm & (Y > 645) & (np.abs(X - lim) < 4)] = (12, 10, 10)
        parts[f'arm_{k}'] = layer(rgb, arm)
        free = (X < hips.min() - 2) if k == 'L' else (X > hips.max() + 2)
        palm = biggest(body & below[k] & (Y < 940) & free & (near('skin') < 150))
        parts[f'hand_{k}_fist'] = tuck(layer(img, close(palm | grow(palm, 9) & ink & below[k] & free, 7)), ~below[k])
    # ---- 圍脖分兩塊 ----
    flap = scarf_full & box(FLAP)
    parts['scarf_front'] = layer(img, flap)
    parts['scarf_loop'] = layer(img, scarf_full & ~(flap & (Y > FLAP[1] + 7)))
    # ---- 裙子：左右緣照 skin.json 的角度補墨線，手遮到的地方補布色 ----
    if 'skirt' in skin:
        parts['skirt'], legs_top = skirt(img, body, near('bottom') < 90, ink, skin['skirt'], tone['bottom'])
        lower = biggest(body & (Y > legs_top) & (Y < 1150) & (X > 520) & (X < 810), 2)
        dots = lower & ink & ~sizable(ink, 90)                          # 腿上的零星墨點
        img = np.where(grow(dots, 3)[..., None], tone['skin'], img).astype(np.uint8)
    # ---- 褲子與鞋：上緣往衣服裡延伸 ----
    shoe_y = skin.get('shoe_top', 1116)
    shorts = grow(navy, 9) & body & ((navy | ink))
    shorts &= (X > hips.min() - 10) & (X < hips.max() + 10)
    lower = lower if 'skirt' in skin else biggest(shorts | body & (Y > int(np.nonzero(navy.any(1))[0].max()) - 6) & (Y < 1150), 2) & (Y >= legs_top)
    row = legs_top + (18 if skin.get('trim_hem') else 8)
    up = lower[row][None] & (Y >= 815) & (Y < row)
    pants = np.where(up[..., None], img[row][None], img).astype(np.uint8)
    parts['pants'] = layer(pants, lower & (Y >= row) | up)
    parts['shoes'] = layer(img, biggest(body & (Y >= shoe_y), 2))
    # ---- 露在頭髮外面的耳朵 ----
    ears = sizable(body & ~ink & ~hair_full & ~scarf_full & ~grow(tpl['face'], 2) & (near('skin') < 120) & (Y > 390) & (Y < 500), 200)
    if ears.any():
        parts['ears'] = layer(img, close(ears | grow(ears, 9) & body & ~hair & ~scarf & (n.sum(-1) < 520), 5))
    # ---- 另畫的手 ----
    parts['wave_arm'], parts['wave_hand'] = pose.wave(str(folder / 'pose'))
    parts['wave_arm'] = recolor(parts['wave_arm'], tone['top'], sleeve_only=True)
    open_hand = pose.open_hand(str(folder / 'pose'), below['R'])
    open_hand = tuck(open_hand, ~below['R'])
    parts['hand_R_open'] = open_hand
    parts['hand_L_open'] = cv2.warpAffine(open_hand[:, ::-1], np.float32([[1, 0, 57], [0, 1, 0]]), (1280, 1280))
    out.mkdir(parents=True, exist_ok=True)
    for k, v in parts.items():
        cv2.imwrite(str(out / f'{k}.png'), v)
    covered = np.zeros((1280, 1280), bool)
    for v in parts.values():
        covered |= v[..., 3] > 128
    return {'parts': len(parts), '沒分到部件的像素%': round(100 * (body & ~covered).sum() / body.sum(), 2), 'pixels': {k: int((v[..., 3] > 128).sum()) for k, v in parts.items()}}


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8')
    print(cut(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()))
