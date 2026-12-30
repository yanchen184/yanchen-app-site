"""把部落格 2D 骨架擴充成全身版：正面兩腿各自綁骨、側面腿、一條貫穿所有動作的袖子（limb.py）加上各動作的手掌。
用法：python build2d.py <基本骨架資料夾> <姿勢圖資料夾> <輸出資料夾> [skin.json]"""
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
from arms import BENT, bent_arm  # noqa: E402
import art_wear  # noqa: E402
import cloth  # noqa: E402
import gesture  # noqa: E402
import limbs  # noqa: E402
import shoe  # noqa: E402
import wardrobe  # noqa: E402
from limb import ARM_HALF, CUFF, FOLDS, FRONT, HAND_SCALE, HANDS, JOINT, LIMB, drawn, flank, folds, local, palm, short_sleeve, sleeve  # noqa: E402

SRC, POSES, OUT = (Path(a) for a in sys.argv[1:4])
# 側面腿：top 是從姿勢圖的哪一列開始用，再往下由 round_hip 收成圓弧；hem 是 [畫出來的褲口 y, 要拉到的 y]，widen 是褲管加寬倍率；front 是正面兩腿的左右邊界，
# pelvis 是側面時褲頭的下緣，crotch 是褲襠的 y（短褲才需要：兩腿張開時補在中間），split 是兩條褲管分開處的 x
SKIN = json.loads(Path(sys.argv[4]).read_text(encoding='utf8')) if len(sys.argv) > 4 else {}
LEG = {'top': 186, 'hem': None, 'widen': 1.26, 'front': [518, 822], 'pelvis': 864, 'crotch': None, 'split': 669, **SKIN.get('side_leg', {})}
DRAWN = SKIN.get('draw')      # draw.py 畫的角色：手臂、短褲、露出來的腿由 limbs.py 畫
SHOE = SKIN.get('low_shoe')   # 側面鞋另外畫；姿勢圖的腿只用褲管
PX = 1.5                      # 圖集每個骨架單位的像素數
MID = 669                     # 兩腿中線
LEG_K = 0.58                  # 補畫圖縮到骨架單位的比例
LEG_TOP = 1242 - (950 - 180) * LEG_K      # 側面腿的圖，上緣在骨架的 y
HIP, HIP_LINE = 872, 9        # 髖關節的 y；大腿上端描邊的粗細（補畫圖的像素）
FAR_DARK, FAR_SKIN = .72, (.92, .81, .73)      # 遠側腿壓暗的倍率：衣服與鞋襪、皮膚（偏暖）
SHOE_DARK = 1 if DRAWN else .88      # 遠側的鞋
NEAR, FAR = (661, 669) if DRAWN else (628, 702)          # 側面兩腿的 x
HIGH = 4                      # 手舉過頭時，袖子從這裡開始畫在頭髮前面
CHIN = 530                    # 圍巾在這個高度以上完全跟著頭
TUCK = SKIN.get('tuck', 13)   # 圍巾上緣往上抬，蓋住下巴的邊線
OPEN_NECK = 'neck' in SKIN    # 沒有圍巾，脖子與肩膀露出來
SHORT = SKIN.get('short_sleeve')      # 短袖袖口的位置（離肩膀的長度）；有值時手臂露出來，手掌全部用畫的
if OPEN_NECK:
    FOLDS = (*FOLDS, 'cap')
BUILD = DRAWN['build'] if DRAWN else {}
TROUSERS = DRAWN.get('trousers') if DRAWN else None                  # 長褲：正面多一節小腿骨，側面沿膝蓋彎
PALM = DRAWN['arm']['wrist'] / ARM_HALF if DRAWN else HAND_SCALE      # 手掌大小跟著手腕
CORE = ('rest', 'in', 'out', *(('cap',) if OPEN_NECK else ()))      # 走跑時的手臂用到的皺褶

rig = json.loads((SRC / 'rig.json').read_text(encoding='utf8'))
old = Image.open(SRC / 'atlas.webp').convert('RGBA')
old_h = old.height
chest = next(m for m in rig['meshes'] if m['name'] == 'torso')
cu, cv = (int(np.mean(chest['uv'][i::2]) * s) for i, s in ((0, old.width), (1, old.height)))
CREAM = np.array(DRAWN['cloth'], float) if DRAWN else np.median(np.array(old)[cv - 60:cv + 60, cu - 60:cu + 60, :3].reshape(-1, 3), 0)     # 衣服的底色，取身體正中央


def keyed(path):
    """去掉純色底；邊緣沾到底色的像素改回墨色。"""
    a = np.array(Image.open(path).convert('RGB')).astype(int)
    bg = np.median(a[:40, -40:].reshape(-1, 3), 0)
    fg = np.abs(a - bg).max(-1) > 40
    solid = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
    inner = np.array(solid.filter(ImageFilter.MinFilter(5))) > 127
    a[~inner] = np.minimum(a[~inner], 26)
    alpha = np.array(solid.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8)))
    return np.dstack([a, alpha]).astype(np.uint8)


def side_leg():
    """側面腿：切掉上緣反摺，褲管加寬。"""
    a = keyed(POSES / 'leg.png')
    a[:LEG['top']] = 0
    if LEG['hem']:
        top, (hem, goal), end = 186, LEG['hem'], 820
        rows = np.arange(top, end)
        back = np.interp(rows, [top, goal, end], [top + 20, hem, end])
        a[top:end] = a[back.round().astype(int)]
    if SHOE:
        a = trouser(a)
    return round_hip(a)[180:960, 215:625]


def trouser(a):
    """只留褲管，拉長到 low_shoe.hem，褲口重新描邊"""
    goal, src, sag = round(180 + (SHOE['hem'] - LEG_TOP) / LEG_K), 660, 14
    a[186:goal] = a[np.interp(np.arange(186, goal), [186, goal], [186, src]).round().astype(int)]
    x = np.flatnonzero(a[goal - 1, :, 3] > 127)
    u = np.clip((np.arange(a.shape[1]) - x.mean()) / (len(x) / 2), -1, 1)
    a[goal:goal + sag + 2] = a[goal - 1]
    out = np.arange(a.shape[0])[:, None] - (goal + sag * (1 - u ** 2))
    ink = (np.clip(out + 12.5, 0, 1) * (np.arange(a.shape[0]) > goal - 40)[:, None])[..., None]
    return np.dstack([a[..., :3] * (1 - ink) + 12 * ink, a[..., 3] * np.clip(.5 - out, 0, 1)]).astype(np.uint8)


def round_hip(a):
    """大腿上端改成繞著髖關節的半圓並描邊，大腿轉到哪個角度，露出來的都是圓弧。寬度會再乘 widen，所以在圖上是直的橢圓。"""
    row = round(180 + (HIP - LEG_TOP) / LEG_K)
    x = np.flatnonzero(a[row, :, 3] > 127)
    mid, half = (x[0] + x[-1]) / 2, (x[-1] - x[0]) / 2
    Y, X = np.mgrid[:a.shape[0], :a.shape[1]]
    out = np.hypot(X - mid, (Y - row) / LEG['widen']) - half        # 離圓弧多遠，外面是正的
    ink, edge = (np.clip(k, 0, 1) * (Y < row) for k in (out + HIP_LINE + .5, .5 - out))
    rgb = a[..., :3] * (1 - ink[..., None]) + 16 * ink[..., None]
    alpha = np.where(Y < row, a[..., 3] * edge, a[..., 3])
    return np.dstack([rgb, alpha]).astype(np.uint8)


def gusset():
    """褲襠：墊在兩條褲管後面的一塊布，下緣是描了邊的拱形，腿張開時補在中間"""
    m, art = next(m for m in rig['meshes'] if m['name'] == 'pants'), np.array(old)
    x, y = (round(m['uv'][i] * s - m['xy'][i] * PX) for i, s in ((0, old.width), (1, old.height)))
    split = art[y + round(870 * PX):y + round(1100 * PX), x + round((LEG['split'] - 1) * PX):x + round((LEG['split'] + 1) * PX), 3].min(1)
    top = 870 + np.flatnonzero(split < 128)[0] / PX
    cloth_at = art[y + round(870 * PX):y + round(895 * PX), x + round((LEG['split'] - 60) * PX):x + round((LEG['split'] - 25) * PX), :3].reshape(-1, 3)
    box = (LEG['split'] - 48, 846, LEG['split'] + 48, top + 60)
    reach = 30 if DRAWN else 44
    pad, xs = cloth.Pad(box, PX), np.linspace(-reach, reach, 60)
    arch = np.stack([LEG['split'] + xs, top - 4 + .022 * xs ** 2], 1)
    pad.fill(np.concatenate([arch, [(LEG['split'] + reach, 850), (LEG['split'] - reach, 850)]]), np.median(cloth_at, 0))
    pad.stroke(arch, (7, 7), cloth.BLACK)
    return pad.done(), box


def put(sheet, art, at, scale, dark=1.0):
    im = Image.fromarray(art)
    im = im.resize((round(im.width * scale * PX), round(im.height * scale * PX)), Image.LANCZOS)
    if dark < 1:
        v = np.array(im)
        red, blue = v[..., 0].astype(float), v[..., 2].astype(float)
        skin = (np.clip((red - blue - 6) / 12, 0, 1) * np.clip((red - 190) / 30, 0, 1))[..., None]
        v[..., :3] = (v[..., :3] * (dark * (1 - skin) + np.array(FAR_SKIN) * skin)).astype(np.uint8)
        im = Image.fromarray(v)
    sheet.paste(im, at)
    return im.size


leg = None if DRAWN else side_leg()
wave = next((m for m in rig['meshes'] if m['name'] == ('face' if SHORT else 'wave_hand')))
wu, wv = (int(np.mean(wave['uv'][i::2]) * s) for i, s in ((0, old.width), (1, old.height)))
skin = np.array(old)[wv - 60:wv + 60, wu - 60:wu + 60]
TONE = np.array(DRAWN['skin'], float) if DRAWN else np.median(skin[(skin[..., 3] > 200) & (skin[..., :3].min(-1) > 190)][:, :3], 0)          # 膚色，取張開的手掌
SHAPED = {k: h for k, h in HANDS.items() if 'rim' in h or not SHORT}                      # 從姿勢圖或描好的線來的手掌
arts = {} if SHORT else {'point': (keyed(POSES / 'point.png'), (0, 0))}
for k in (BENT.keys() & SHAPED.keys()) - {k for k, h in HANDS.items() if 'rim' in h}:
    art, box = bent_arm(POSES / f'{k}.png', k)
    arts[k] = (art, box[:2])
palms = {k: drawn(k, TONE) if 'rim' in h else palm(*arts[k], k, TONE) for k, h in SHAPED.items()}
sleeve_art, sleeve_box = limbs.arm(DRAWN, PX) if DRAWN else short_sleeve(CREAM, TONE, PX, SHORT) if SHORT else sleeve(CREAM, PX, OPEN_NECK)
mx, my = (float(np.median(np.array(chest['uv'][i::2]) * s - np.array(chest['xy'][i::2]) * PX)) for i, s in ((0, old.width), (1, old_h)))
if not DRAWN:
    old = Image.fromarray(flank(np.array(old), lambda x, y: (round(x * PX + mx), round(y * PX + my)), PX, 668, 574 if OPEN_NECK else 604))
trim = {'scarf_tail': lambda x, y: (y > 584) & (x > 534 - np.maximum(y - 606, 0) * .42)}                                          # 貼圖裡補色的方角，尾端甩開時會露出來
if not SKIN:                                                                                                                    # 圍巾上緣露出來的內層
    trim['scarf_loop'] = lambda x, y: (x > 649) & (x < 702) & (y < np.interp(x, [649, 657, 674, 692, 702], [515, 517.5, 522, 520.5, 519]))
for name, cut in trim.items():
    m = next((m for m in rig['meshes'] if m['name'] == name), None)
    if m:
        xy, at = (np.array(m[k]).reshape(-1, 2) for k in ('xy', 'uv'))
        off = np.median(at * (old.width, old_h) - xy * PX, 0)
        (x0, y0), (x1, y1) = xy.min(0), xy.max(0)
        gy, gx = np.mgrid[round(y0 * PX + off[1]):round(y1 * PX + off[1]), round(x0 * PX + off[0]):round(x1 * PX + off[0])]
        art = np.array(old)
        art[gy, gx, 3] = np.where(cut((gx - off[0]) / PX, (gy - off[1]) / PX), 0, art[gy, gx, 3])
        old = Image.fromarray(art)
if not SKIN:                                                       # 後面頭髮的內部填成髮色，轉頭低頭時露出來才不會有灰塊
    m = next(m for m in rig['meshes'] if m['name'] == 'hair_back')
    uv, art = np.array(m['uv']).reshape(-1, 2) * (old.width, old_h), np.array(old)
    (x0, y0), (x1, y1) = uv.min(0).astype(int), uv.max(0).astype(int)
    part = art[y0:y1, x0:x1]
    rgb = part[..., :3].astype(int)
    flat = (np.ptp(rgb, -1) < 5) & (np.abs(rgb.mean(-1) - 234) < 5) & (part[..., 3] > 128)
    white = (part[..., 3] > 200) & (rgb.min(-1) > 243)
    part[flat, :3] = np.median(rgb[white], 0)
    old = Image.fromarray(art)
HAIR, SKIRT = SKIN.get('long_hair'), SKIN.get('skirt')
tress = {}                                                         # 長髮的圖：背後一整片、胸前兩束
if HAIR:
    m = next(m for m in rig['meshes'] if m['name'] == 'hair_front')
    uv = np.array(m['uv']).reshape(-1, 2) * (old.width, old_h)
    part = np.array(old)[slice(*uv[:, 1].astype(int)[[uv[:, 1].argmin(), uv[:, 1].argmax()]]), slice(*uv[:, 0].astype(int)[[uv[:, 0].argmin(), uv[:, 0].argmax()]])]
    hue = np.median(part[(part[..., 3] > 200) & (part[..., :3].max(-1) > 60)][:, :3], 0)
    tress['hair_long'] = cloth.back_hair(HAIR['back'], hue * .86, PX)
    tress['lock_L'] = cloth.lock(HAIR['lock'], hue, PX)
    art, (x0, y0, x1, y1) = tress['lock_L']
    tress['lock_R'] = (art[:, ::-1], (2 * cloth.MIDDLE - x1, y0, 2 * cloth.MIDDLE - x0, y1))
TAILS = SKIN.get('tails')
if TAILS:                                                          # 雙馬尾：左右共用一張圖
    m = next(m for m in rig['meshes'] if m['name'] == 'hair_front')
    uv = np.array(m['uv']).reshape(-1, 2) * (old.width, old_h)
    (u0, v0), (u1, v1) = uv.min(0).astype(int), uv.max(0).astype(int)
    part = np.array(old)[v0:v1, u0:u1]
    hue = np.median(part[(part[..., 3] > 200) & (part[..., :3].max(-1) > 60)][:, :3], 0)
    tress['tail'] = cloth.tail(TAILS['shape'], hue, PX)
    tress['tie'] = cloth.tie(TAILS['tie'], TAILS['color'], PX)
TALL = max(1160 + max(0, len(FOLDS) - 5) * 60, (sleeve_art.shape[0] + 4) * (len(FOLDS) + 1) + 16)      # 手臂與手掌占的高度
SHOE_ROW = TALL + (270 if SHORT else 0)                            # 短袖多一列手掌
ROWS = SHOE_ROW + (320 if SHOE else 0)
if DRAWN:                                                          # 正面與側面的腿、側面的褲管
    short_end = BUILD['short_end'] - HIP
    tress |= {'leg_front': limbs.leg(DRAWN, PX, False), 'leg_side': limbs.leg(DRAWN, PX, True),
              **({'leg_cloth': wardrobe.side_trousers(DRAWN, PX), 'leg_cloth_dim': wardrobe.side_trousers(DRAWN, PX, True)} if TROUSERS else
                 {'short': limbs.side_shorts(DRAWN, PX, short_end), 'short_dim': limbs.side_shorts(DRAWN, PX, short_end, True)})}
tress_at, u, v, tall = {}, 8, 0, 0                                  # 一列排不下就換行
for k, (art, _) in tress.items():
    if u + art.shape[1] > old.width:
        u, v, tall = 8, v + tall, 0
    tress_at[k] = (u, old_h + ROWS + v)
    u, tall = u + art.shape[1] + 8, max(tall, art.shape[0] + 8)
sheet = Image.new('RGBA', (old.width, old_h + ROWS + v + tall))
sheet.paste(old, (0, 0))
Y0 = old_h + 8
if not DRAWN:
    put(sheet, leg, (8, Y0), LEG_K)
    put(sheet, leg, (380, Y0), LEG_K, FAR_DARK)
SLEEVE_AT = (760, Y0)
if SHOE:
    shoe_art, shoe_box = {'boot': wardrobe.side_boot, 'canvas': shoe.sneaker, **art_wear.SIDE_SHOES}[SHOE['kind']](SHOE, PX)
    put(sheet, shoe_art, (8, old_h + SHOE_ROW), 1 / PX)
    put(sheet, shoe_art, (380, old_h + SHOE_ROW), 1 / PX, SHOE_DARK)
if SKIN.get('gusset'):
    gusset_art, gusset_box = gusset()
    put(sheet, gusset_art, (760, old_h + SHOE_ROW), 1 / PX)
sheet.paste(Image.fromarray(sleeve_art), SLEEVE_AT)
LAYER = sleeve_art.shape[0] + 4                                                    # 皺褶圖層疊在袖子底圖下方，間隔相同
for i, kind in enumerate(FOLDS, 1):
    sheet.paste(Image.fromarray(limbs.arm_folds(DRAWN, PX, kind) if DRAWN else folds(CREAM, PX, kind, OPEN_NECK, SHORT)), (SLEEVE_AT[0], SLEEVE_AT[1] + LAYER * i))
palm_at, u = {}, 8
for k, (art, _) in palms.items():
    palm_at[k] = (u, old_h + 700)
    u += put(sheet, art, palm_at[k], 1.0)[0] + 8
extra_at = {}
gestures = {k: gesture.gesture(k, TONE, PX, bool(SHORT)) for k in (*gesture.HANDS, *(gesture.BARE if SHORT else ()))}
props = {k: gesture.prop(k, PX) for k in gesture.PROPS}
SIDE = SLEEVE_AT[0] + sleeve_art.shape[1] + 8
for row, u, group in ((400, SIDE, {k: v for k, v in gestures.items() if k in gesture.HANDS}), (700, SIDE, props), (TALL, 8, {k: v for k, v in gestures.items() if k in gesture.BARE})):
    for k, (art, _) in group.items():
        extra_at[k] = (u, old_h + row)
        sheet.paste(Image.fromarray(art), extra_at[k])
        u += art.shape[1] + 8
for k, (art, _) in tress.items():
    sheet.paste(Image.fromarray(art), tress_at[k])


def backing(name, box, at, tone, bright=0):
    """用某個部件的代表色畫一塊橢圓，墊在後面擋住背景"""
    m = next(m for m in rig['meshes'] if m['name'] == name)
    mu, mv = (np.array(m['uv'][i::2]) * s for i, s in ((0, old.width), (1, old_h)))
    art = np.array(old)[int(mv.min()):int(mv.max()), int(mu.min()):int(mu.max())]
    color = np.median(art[(art[..., 3] > 200) & (art[..., :3].max(-1) > bright)][:, :3], 0) * tone
    w, h = (round((box[i + 2] - box[i]) * PX) for i in (0, 1))
    y, x = np.mgrid[:h, :w]
    oval = np.clip((1 - np.hypot((x - w / 2) / (w / 2 - 3), (y - h / 2) / (h / 2 - 3))) * 40, 0, 1)
    sheet.paste(Image.fromarray(np.dstack([*(np.full((h, w), c) for c in color), oval * 255]).astype(np.uint8)), at)


# 頭歪或側轉時，下巴旁邊會露出後面：圍巾內圈的暗面，有脖子的角色再墊一塊後面的頭髮
NECK = any(m['name'] == 'neck' for m in rig['meshes'])
BACK_X = SLEEVE_AT[0] + sleeve_art.shape[1] + 8
COLLAR, COLLAR_AT = (526, 478, 796, 566), (BACK_X, Y0)
NAPE, NAPE_AT = (538, 452, 786, 580), (BACK_X, Y0 + 150)
if not OPEN_NECK:
    backing('scarf_loop', COLLAR, COLLAR_AT, .8, 150)
if NECK:
    backing('hair_back', NAPE, NAPE_AT, 1, 60)
alpha = np.array(sheet)[..., 3]

ARM_BONES = {f'{n}_{s}' for n in ('arm', 'fore', 'hand', 'wup', 'wfore', 'whand') for s in 'LR'}       # 手臂不用骨頭，由 limb 擺
kept = [b for b in rig['bones'] if b['name'] not in ARM_BONES]
bones = [{**b, 'parent': -1 if b['parent'] < 0 else [q['name'] for q in kept].index(rig['bones'][b['parent']]['name'])} for b in kept]


def bone(name, parent, x, y):
    bones.append({'name': name, 'parent': next(i for i, b in enumerate(bones) if b['name'] == parent), 'x': x, 'y': y})


for s, x in (('L', 665 - BUILD['stance']), ('R', 665 + BUILD['stance'])) if DRAWN else (('L', 592), ('R', 748)):
    bone(f'thigh_{s}', 'hips', x, 880)
    bone(f'calf_{s}', f'thigh_{s}', x, 1000)
    bone(f'foot_{s}', f'calf_{s}', x, 1122)
for s, x in (('N', NEAR), ('F', FAR)):
    bone(f'sthigh_{s}', 'hips', x, HIP)
    bone(f'sshin_{s}', f'sthigh_{s}', x, 988)
    bone(f'sfoot_{s}', f'sshin_{s}', x, 1118)
if HAIR:                                                           # 背後那片上端跟頭、下端跟身體；胸前兩束各兩節
    bone('long1', 'chest', cloth.MIDDLE, HAIR['root'])
    (lx, ly, _), (kx, ky, _) = HAIR['lock'][1], HAIR['lock'][len(HAIR['lock']) // 2]
    for s, way in (('L', 1), ('R', -1)):
        bone(f'lock{s}1', 'head', cloth.MIDDLE + way * (lx - cloth.MIDDLE), ly)
        bone(f'lock{s}2', f'lock{s}1', cloth.MIDDLE + way * (kx - cloth.MIDDLE), ky)
ix = {b['name']: i for i, b in enumerate(bones)}


def chain(y, stops):
    """沿著 y 的骨頭鏈：stops 是 (骨頭, 交界 y, 半寬)，回傳兩根骨頭與第一根的權重。"""
    for k in range(len(stops) - 1):
        cut, r = stops[k][1], stops[k][2]
        if y < cut + r or k == len(stops) - 2:
            t = np.clip((cut + r - y) / (2 * r), 0, 1)
            return ix[stops[k][0]], ix[stops[k + 1][0]], float(t * t * (3 - 2 * t))


def grid(name, box, uv0, weight, step=15, warp=None, only=None, layers=(0,), **extra):
    """在 box 範圍鋪格子，只留有圖的格子。uv0 是 box 左上角在圖集的像素位置，step 是格子邊長或 (寬, 高)。layers 是疊在下方幾個像素處的同尺寸圖層，任一層有圖就留。"""
    x0, y0, x1, y1 = box
    dx, dy = step if isinstance(step, tuple) else (step, step)
    xs = np.linspace(x0, x1, max(2, round((x1 - x0) / dx) + 1))
    ys = np.linspace(y0, y1, max(2, round((y1 - y0) / dy) + 1))
    px = lambda x, y: (uv0[0] + (x - x0) * PX, uv0[1] + (y - y0) * PX)
    ids, xy, uv, bi, w, tris = {}, [], [], [], [], []

    def vert(i, j):
        if (i, j) not in ids:
            ids[i, j] = len(w)
            x, y = xs[i], ys[j]
            u, v = px(x, y)
            uv.extend([u / sheet.width, v / sheet.height])
            a, b, k = weight(x, y)
            q = warp(x, y) if warp else (x, y)
            xy.extend([round(float(q[0]), 2), round(float(q[1]), 2)])
            bi.extend([a, b])
            w.append(round(k, 4))
        return ids[i, j]

    for j in range(len(ys) - 1):
        for i in range(len(xs) - 1):
            a, b = px(xs[i], ys[j]), px(xs[i + 1], ys[j + 1])
            if max(alpha[int(a[1]) + k:int(b[1]) + 1 + k, int(a[0]):int(b[0]) + 1].max(initial=0) for k in layers) < 8:
                continue
            if only is not None and not only[int((ys[j] + ys[j + 1]) / 2), int((xs[i] + xs[i + 1]) / 2)]:
                continue
            p, q, r, s = vert(i, j), vert(i + 1, j), vert(i, j + 1), vert(i + 1, j + 1)
            tris.extend([p, q, r, q, s, r])
    return {'name': name, 'part': 'body', 'zone': 'body', 'soft': 0, 'xy': xy, 'uv': [round(v, 6) for v in uv], 'z': [0] * len(w), 'bones': bi, 'w': w, 'tris': tris, **extra}


def scaled(box, art, k):
    return (box[0], box[1], box[0] + art.shape[1] * k, box[1] + art.shape[0] * k)


def sheet_at(name, x, y):
    """部件上 (x, y) 這一點在圖集的像素位置"""
    m = next(m for m in rig['meshes'] if m['name'] == name)
    return tuple(round(m['uv'][i] * s + (v - m['xy'][i]) * PX) for i, s, v in ((0, old.width, x), (1, old_h, y)))


def within(name, box):
    """box 收到部件自己的範圍裡，不取到圖集上隔壁的圖"""
    if not DRAWN:
        return box
    xy = np.array(next(m for m in rig['meshes'] if m['name'] == name)['xy']).reshape(-1, 2)
    return (*np.maximum(box[:2], xy.min(0)).tolist(), *np.minimum(box[2:], xy.max(0)).tolist())


def cut_from(name, part, box, *args, **extra):
    box = within(part, box)
    return grid(name, box, sheet_at(part, *box[:2]), *args, **extra)


def halves(m):
    """鏡腳拆成左右兩支，側轉時遠側那支由 rig.js 收起來"""
    tris, x = np.array(m['tris']).reshape(-1, 3), np.array(m['xy'][::2])
    left = x[tris].mean(1) < MID
    return [{**m, 'name': f'temple_{s}', 'temple': s, 'tris': tris[on].ravel().tolist()} for s, on in (('L', left), ('R', ~left))]


X0, X1 = LEG['front']
new = {}
for s, (a, b) in {'L': (X0, LEG['split']), 'R': (LEG['split'], X1)}.items():
    st = [('hips', 905, 26), (f'thigh_{s}', 1100 if DRAWN and not TROUSERS else 1000, 34), (f'calf_{s}', 1122, 9), (f'foot_{s}', 0, 0)]
    new[f'leg_{s}'] = cut_from(f'leg_{s}', 'pants', (a, 815, b, max(1150, TROUSERS['end'] + 8) if TROUSERS else 1150), lambda x, y, st=st: chain(y, st), hide='side')
    c = (504, MID) if s == 'L' else (MID, 835)
    if DRAWN:
        c = (440, 665) if s == 'L' else (665, 890)
    new[f'shoe_{s}'] = cut_from(f'shoe_{s}', 'shoes', (c[0], 1062, c[1], 1242), lambda x, y, s=s: (ix[f'foot_{s}'], ix[f'foot_{s}'], 1.0), step=30, hide='side')
new['pelvis'] = cut_from('pelvis', 'pants', (X0, 815, X1, LEG['pelvis']), lambda x, y: (ix['hips'], ix['hips'], 1.0), step=30, show='side',
                     warp=lambda x, y: (MID + (x - MID) * (.7 if DRAWN else .80), y))
if SKIN.get('gusset'):
    new['gusset'] = grid('gusset', gusset_box, (760, old_h + SHOE_ROW), lambda x, y: (ix['hips'], ix['hips'], 1.0), step=20, hide='side')
if SHOE:
    rig['sole'] = {'heel': SHOE['heel'], 'toe': round(SHOE['toe'] * .62), 'tip': SHOE['toe']}
if LEG['crotch']:
    new['crotch'] = grid('crotch', (MID - 70, 815, MID + 70, LEG['crotch']), sheet_at('pants', MID - 70, 815), lambda x, y: (ix['hips'], ix['hips'], 1.0), step=20, hide='side')
if HAIR:
    new['hair_long'] = grid('hair_long', tress['hair_long'][1], tress_at['hair_long'], lambda x, y: chain(y, [('head', HAIR['root'] + 80, 110), ('long1', 0, 0)]),
                            step=26, hang={'x': cloth.MIDDLE, 'root': HAIR['root'], 'tip': tress['hair_long'][1][3], 'back': True}, zone='head', flow=[('long', HAIR['root'], tress['hair_long'][1][3])])
    new['hair_long']['z'] = np.interp(new['hair_long']['xy'][1::2], [HAIR['root'] - 120, HAIR['root'] + 120], [40, -70]).round(1).tolist()      # 上端在頭裡面，往下到背後
    for s, way in (('L', 1), ('R', -1)):
        k = f'lock_{s}'
        new[k] = grid(k, tress[k][1], tress_at[k], lambda x, y, s=s: chain(y, [('head', ly, 45), (f'lock{s}1', ky, 50), (f'lock{s}2', 0, 0)]),
                      step=20, hang={'x': cloth.MIDDLE + way * (lx - cloth.MIDDLE), 'root': ly, 'tip': tress[k][1][3], 'back': False}, zone='head', cast=[0, 8, .22], flow=[('lock', ly, tress[k][1][3])])
        new[k].update(part='head', z=[HAIR.get('lock_z', 120)] * len(new[k]['z']))
if SKIRT:
    # 網格是 (c, t)：c 橫跨裙子，t 從腰往下。執行時由 cloth.js 依兩腿張開的角度擺放
    cs, ts = np.linspace(-.022, 1.022, 25), np.array([-.28, -.12, 0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1, 1.03])
    ct = np.array([(c, t) for t in ts for c in cs])
    ox, oy = sheet_at('skirt', 0, 0)
    uv = (cloth.skirt_point(SKIRT, ct[:, 0], ct[:, 1]) * PX + (ox, oy)) / (sheet.width, sheet.height)
    quads = [(j * 25 + i, j * 25 + i + 1, j * 25 + i + 25, j * 25 + i + 26) for j in range(len(ts) - 1) for i in range(24)]
    new['skirt'] = {'name': 'skirt', 'part': 'body', 'zone': 'body', 'soft': 0, 'skirt': True, 'xy': ct.round(4).ravel().tolist(), 'uv': uv.round(6).ravel().tolist(), 'z': [0] * len(ct),
                    'bones': [], 'w': [], 'tris': [v for p, q, a, b in quads for v in (p, q, a, q, b, a)], 'cast': [0, 10, .28]}
    del new['pelvis']
    rig['skirt'] = SKIRT
BY_HEAD = lambda x, y: (ix['head'], ix['chest'], 1.0)
if not OPEN_NECK:
    new['collar'] = grid('collar', COLLAR, COLLAR_AT, BY_HEAD, step=45)
    new['collar']['z'] = [105] * len(new['collar']['z'])
if TAILS:                                                          # 馬尾的網格存 (離髮圈的長度, 離中心線的距離)，執行時沿繩子擺；髮圈跟著頭
    (rx, ry), front = TAILS['root'], next(m for m in rig['meshes'] if m['name'] == 'hair_front')
    near = np.hypot(*(np.array(front['xy']).reshape(-1, 2) - (rx, ry)).T).argmin()
    for s, way in (('L', 1), ('R', -1)):
        x = cloth.MIDDLE + way * (rx - cloth.MIDDLE)
        box = tress['tie'][1]
        new[f'tie_{s}'] = grid(f'tie_{s}', (x + box[0], ry + box[1], x + box[2], ry + box[3]), tress_at['tie'], lambda x, y: (ix['head'], ix['head'], 1.0), step=12)
        new[f'tie_{s}'].update(part='head', zone='head', z=[round(front['z'][near] * .6, 1)] * len(new[f'tie_{s}']['z']))
        m = grid(f'tail_{s}', tress['tail'][1], tress_at['tail'], lambda x, y: (0, 0, 1.0), step=(9, 12))
        new[f'tail_{s}'] = {**m, 'zone': 'head', 'cord': s, 'bones': [], 'w': [], 'xy': (np.array(m['xy']).reshape(-1, 2)[:, ::-1] * (1, way)).round(2).ravel().tolist()}
    rig['tails'] = {'length': tress['tail'][1][3], 'out': TAILS['out']}
if NECK:
    new['nape'] = grid('nape', NAPE, NAPE_AT, BY_HEAD, step=45)
    new['nape']['z'] = [105] * len(new['nape']['z'])
if DRAWN:                                                          # 腿：xy 存 (離髖關節的長度, 離中心線的距離)，執行時沿著髖、膝、踝擺
    def strip(name, key, chain_of, lengths, way=1, **extra):
        m = grid(name, tress[key][1], tress_at[key], lambda x, y: (0, 0, 1.0), step=(7, 9), **extra)
        xy = np.array(m['xy']).reshape(-1, 2)
        s = np.where(xy[:, 0] > limbs.THIGH, lengths[0] + (xy[:, 0] - limbs.THIGH) * lengths[1] / limbs.SHIN, xy[:, 0] * lengths[0] / limbs.THIGH) if key.startswith('leg') else xy[:, 0]
        return {**m, 'bones': [], 'w': [], 'leg': {'bones': [ix[b] for b in chain_of], 'length': lengths, 'wide': max(DRAWN['leg']['knee'], DRAWN['leg']['calf'])}, 'xy': np.stack([s, xy[:, 1] * way], 1).round(2).ravel().tolist()}

    for s, way in (('L', -1), ('R', 1)):
        new[f'shank_{s}'] = strip(f'shank_{s}', 'leg_front', [f'thigh_{s}', f'calf_{s}', f'foot_{s}'], [120, 122], way, hide='side')
    for s, u, dim in (('N', 8, ''), ('F', 380, '_dim')):
        of = [f'sthigh_{s}', f'sshin_{s}', f'sfoot_{s}']
        new[f'shin_{s}'] = strip(f'shin_{s}', 'leg_side', of, [116, 130], show='side', dim=s == 'F')
        new[f'side_{s}'] = strip(f'side_{s}', f'leg_cloth{dim}' if TROUSERS else f'short{dim}', of, [116, 130], show='side')
        new[f'side_{s}']['leg'].update({'stiff': True, 'wide': wardrobe.wide(DRAWN)} if TROUSERS else {'level': short_end})
        cx = {'N': NEAR, 'F': FAR}[s]
        new[f'sneaker_{s}'] = grid(f'sneaker_{s}', (cx + shoe_box[0], shoe.ANKLE + shoe_box[1], cx + shoe_box[2], shoe.ANKLE + shoe_box[3]), (u, old_h + SHOE_ROW),
                                   lambda x, y, s=s: (ix[f'sfoot_{s}'], ix[f'sfoot_{s}'], 1.0), step=30, show='side', dim=s == 'F')
for s, cx, u in () if DRAWN else (('N', NEAR, 8), ('F', FAR, 380)):
    ox, oy = cx - (330 - 215) * LEG_K, LEG_TOP
    st = [(f'sthigh_{s}', 988, 40), (f'sshin_{s}', 1112, 8), (f'sfoot_{s}', 0, 0)]
    wide = lambda x, y, cx=cx: (cx + (x - cx) * np.interp(y, *(([960, 1130], [LEG['widen'], 1.1]) if SHOE else ([1080, 1112], [LEG['widen'], 1.0]))), y)
    if SHOE:
        st = [*st[:1], (f'sshin_{s}', 0, 0)]
        new[f'sneaker_{s}'] = grid(f'sneaker_{s}', (cx + shoe_box[0], shoe.ANKLE + shoe_box[1], cx + shoe_box[2], shoe.ANKLE + shoe_box[3]), (u, old_h + SHOE_ROW),
                                   lambda x, y, s=s: (ix[f'sfoot_{s}'], ix[f'sfoot_{s}'], 1.0), step=30, show='side')
    new[f'side_{s}'] = grid(f'side_{s}', scaled((ox, oy), leg, LEG_K), (u, Y0), lambda x, y, st=st: chain(y, st), show='side', warp=wide)


def limb_mesh(name, side, art_box, at, to_local, step, **extra):
    """手臂的網格：xy 存 (s, d)，執行時沿手臂中心線擺放"""
    m = grid(name, art_box, at, lambda x, y: (0, 0, 1.0), step=step, **extra)
    q = to_local(np.array(m['xy']).reshape(-1, 2))
    return {**m, 'part': 'body', 'limb': side, 'side': side, 'bones': [], 'w': [], 'xy': q.round(2).ravel().tolist()}


def like(name, src, **extra):
    """跟 src 同一份網格的部件，rig.js 載入時展開。shift 是貼圖座標的位移，start、end 只留橫座標在範圍內的三角形"""
    return {'name': name, 'copy': src, **extra}


def dressed(side, name, z, folds_on, **extra):
    """一段袖子加上疊在上面的皺褶"""
    return [like(name, 'arm_R', limb=side, side=side, z0=z, **extra),
            *(like(f'{name}_{k}', 'arm_R', limb=side, side=side, z0=z, fold=k, shift=[0, round(LAYER * (FOLDS.index(k) + 1) / sheet.height, 6)], **{**extra, 'cast': None}) for k in folds_on)]


def chin_depth():
    """下巴離頭部轉軸的深度，低頭時圍巾上緣跟著移動同樣的距離"""
    m = next(m for m in rig['meshes'] if m['name'] == 'face')
    xy, z = np.array(m['xy']).reshape(-1, 2), np.array(m['z'], float)
    found = []
    for x in (610, 661, 712):
        for y in range(512, 470, -2):
            hit = [(tri, k) for tri in np.array(m['tris']).reshape(-1, 3) if (k := np.linalg.solve(np.vstack([xy[tri].T, [1, 1, 1]]), [x, y, 1])).min() >= -1e-6]
            if hit:
                found.append(z[hit[0][0]] @ hit[0][1])
                break
    print('下巴深度', [round(v) for v in found])
    return round(float(np.mean(found)), 1)


arms_far, arms_back, arms_high, arms_front, arms_over = [], [], [], [], []
depth = {s: float(np.median(next(m for m in rig['meshes'] if m['name'] == f'arm_{s}')['z'])) for s in 'LR'}
whole = limb_mesh('arm_R', 'R', sleeve_box, SLEEVE_AT, lambda p: p, (4.5, 10), z0=depth['R'], zone='arm', soft=.4, role='sleeve', cast=None if OPEN_NECK else [-7, 5, .2], hide='side',
                  layers=[LAYER * i for i in range(len(FOLDS) + 1)] if DRAWN else (0,))
if DRAWN:                                                          # 依離肩膀的長度排，手肘彎到底時前臂疊在袖子上面
    tris = np.array(whole['tris']).reshape(-1, 3)
    whole['tris'] = tris[np.argsort(np.array(whole['xy'][::2])[tris].mean(1), kind='stable')].ravel().tolist()
arms_back += [whole, *dressed('R', 'arm_R', depth['R'], FOLDS, role='sleeve', hide='side')[1:], *dressed('L', 'arm_L', depth['L'], FOLDS, role='sleeve', cast=None if OPEN_NECK else [7, 5, .2], hide='side')]
for side in 'LR':
    z, far = depth[side], {'hide': {'L': 'left', 'R': 'right'}[side]}      # 側面時，遠側手臂的前臂留在身體後面
    for v in () if SHORT else ('fist', 'open'):
        src = next(m for m in rig['meshes'] if m['name'] == f'hand_R_{v}')
        q = local(np.array(src['xy']).reshape(-1, 2), (847, 869), (.17, .985))
        arms_front.append({**src, 'name': f'hand_{side}_{v}', 'limb': side, 'hand': True, 'z0': z, 'z': [0] * len(q), 'side': side, **far, 'bones': [], 'w': [], 'xy': q.round(2).ravel().tolist()})
    q = local(np.array(wave['xy']).reshape(-1, 2), (951, 406), (.17, -.985), HAND_SCALE)
    if not SHORT:
        arms_front.append({**{k: v for k, v in wave.items() if k != 'show'}, 'name': f'hand_{side}_wave', 'limb': side, 'hand': True, 'z0': z, 'side': side, 'variant': 'wave', 'bones': [], 'w': [], 'xy': q.round(2).ravel().tolist()})
    for k, (art, o) in palms.items():
        h = HANDS[k]
        arms_front.append(limb_mesh(f'hand_{side}_{k}', side, scaled(o, art, 1), palm_at[k], lambda p, h=h: local(p, h['wrist'], h['axis'], PALM), 14, hand=True, z0=z, zone='hand', variant=k))
    for k, (_, box) in gestures.items():
        arms_front.append(limb_mesh(f'hand_{side}_{k}', side, box, extra_at[k], lambda p: np.stack([-p[:, 1], -p[:, 0]], 1) * PALM, 14, hand=True, z0=z, zone='hand', variant=k))
    if HAIR:
        arms_over += dressed(side, f'arm_{side}_over', z, FOLDS, role='over', cast=None, show=f'over_{side}')
    arms_front += dressed(side, f'arm_{side}_front', z, ('rest', 'in', 'out', 'deep'), role='front', start=FRONT, cast=None, **far)
    if HAIR:                                                       # 長髮垂手時前臂前層不畫，袖口還是要蓋住手腕
        arms_front.append(like(f'arm_{side}_wrist', 'arm_R', limb=side, side=side, z0=z, role='cuff', start=CUFF - 4, cast=None, **far))
    arms_high += dressed(side, f'arm_{side}_high', z, ('rest', 'lift', 'in', 'out'), role='high', start=HIGH, cast=None, show=f'high_{side}')      # 手舉過頭：上臂畫在頭髮前面
    if not OPEN_NECK:
        arms_high.append(like(f'scarf_{side}_high', 'scarf_loop', cast=None, show=f'high_{side}', **({'start': MID} if side == 'R' else {'end': MID})))      # 那一側的圍巾再蓋住袖子根部
if DRAWN:
    arms_front.sort(key=lambda m: m['side'] == 'L')
# 托著另一隻手的手肘：手掌疊在那隻袖子上面，自己的袖口再蓋住手腕
arms_front += [like('hand_L_hold', 'hand_L_think', variant='hold'), like('arm_L_cuff', 'arm_R', limb='L', side='L', z0=depth['L'], role='cuff', start=CUFF - 4, cast=None, variant='hold')]
# 漫畫符號：xy 以自己的中心為原點，actor.js 給位置
signs = [grid(k, box, extra_at[k], lambda x, y: (0, 0, 1.0), step=30, prop=k) for k, (_, box) in props.items()]
signs += [like(f'zzz{i}', 'zzz', prop=f'zzz{i}') for i in (2, 3)]
# 走路時遠側的手臂在身體與腿後面，近側的在垂下的圍巾前面
arms_far = [like('hand_R_far', 'hand_R_fist', hide=None, show='side'), *dressed('R', 'arm_R_far', depth['R'], CORE, role='sleeve', cast=None, hide=None, show='side')]
if DRAWN:                                                          # 遠側的手腳執行時乘上同一個倍率
    arms_far = [{**m, 'dim': True} for m in arms_far]
    rig.update(far=limbs.FAR, hips={'N': NEAR, 'F': FAR, 'turn': 24})
arms_near = dressed('L', 'arm_L_near', depth['L'], CORE, role='sleeve', cast=None if OPEN_NECK else [7, 5, .2], hide=None, show='side')

# 軟的地方：越靠近末端晃得越多。anchor 是不動的 y，tip 是晃最多的 y
FLOW = {'hair_back': [('hair', 330, 538), ('ahoge', 150, 37)], 'hair_front': [('hair', 330, 464)], 'torso': [('hem', 740, 868)]}
meshes = [new[k] for k in ('tail_L', 'tail_R', 'tie_L', 'tie_R', 'hair_long') if k in new]
for m in rig['meshes']:
    n = m['name']
    if n == 'skirt':
        meshes.append(new['skirt'])
        continue
    if n == 'scarf_loop' and HAIR:                                 # 胸前的頭髮壓在圍巾下面；手臂彎起來時，整條手臂再畫到頭髮前面
        meshes += [new['lock_L'], new['lock_R'], *arms_over]
    if OPEN_NECK and n in ('neckline', 'gaiter', 'ears', 'face') and arms_back:            # 沒有圍巾：手臂直接接在衣身上面、頭的下面
        meshes += arms_back + arms_near + [new[k] for k in ('lock_L', 'lock_R') if k in new] + arms_over
        arms_back = []
    if n == 'pants' or n.startswith(('hand_', 'arm_', 'wave_')):
        continue
    if n == 'shoes':
        meshes += arms_far
        meshes += [new[k] for k in ('shin_F', 'sneaker_F', 'side_F', 'pelvis', 'shin_N', 'sneaker_N', 'side_N', 'shank_L', 'shank_R', 'gusset', 'shoe_L', 'shoe_R', 'leg_L', 'leg_R', 'crotch') if k in new]
        continue
    if n == ('neck' if NECK else 'torso'):
        meshes += [new[k] for k in ('nape', 'collar') if k in new]
    if n == 'scarf_front':
        meshes += arms_back
    m = {**m, 'bones': [ix[rig['bones'][b]['name']] for b in m['bones']]}
    if n == 'scarf_loop':                                   # 上緣跟著下巴，下緣留在胸口，中間拉伸
        rows = np.array(m['xy'][1::2])
        low = np.interp(m['xy'][::2], [540, 600], [566, rows.max()])      # 左邊接著垂下的尾端，只有上面那圈跟著動
        k = np.clip((low - rows) / (low - CHIN), 0, 1)
        m = {**m, 'bones': [ix['head'], ix['chest']] * len(rows), 'w': (k * k * (3 - 2 * k)).round(4).tolist(), 'xy': np.stack([m['xy'][::2], rows - TUCK * k], 1).round(2).ravel().tolist()}
    if n in FLOW:
        m['flow'] = FLOW[n]
    meshes.append(m)
    if n == 'scarf_front':
        meshes += arms_near
meshes += arms_high + arms_front + signs
# 基本骨架的貼圖座標換算到加高後的圖集
fresh = {id(m) for m in new.values()} | {id(m) for m in signs} | {id(whole)} | {id(m) for m in arms_front if SHORT or m['name'].split('_')[-1] not in ('fist', 'open', 'wave')}
meshes = [m if id(m) in fresh or 'copy' in m else {**m, 'uv': [v * old_h / sheet.height if i % 2 else v for i, v in enumerate(m['uv'])]} for m in meshes]

meshes = [k for m in meshes for k in (halves(m) if m['name'] == 'temples' else [m])]
rig.update(bones=bones, meshes=meshes, limb={**LIMB, **({'shoulder': SKIN['neck'].get('joint', JOINT)} if OPEN_NECK else {}), **({'bare': DRAWN['arm']['arm'] if DRAWN else ARM_HALF} if SHORT else {}), **({'rest': BUILD['rest']} if 'rest' in BUILD else {}), **({'collar': [BUILD['collar'], BUILD['slope'] + 3], 'pit': [BUILD['chest'] - 3, 640], 'cap': [limbs.ROUND, DRAWN['arm']['sleeve']]} if DRAWN else {})}, chin=chin_depth(), **({'neck': SKIN['neck']} if OPEN_NECK else {}), view=[30, -253, 1263, 1579])
OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'rig.json').write_text(json.dumps(rig, separators=(',', ':')), encoding='utf8')
small = sheet.resize((round(sheet.width * 0.4), round(sheet.height * 0.4)), Image.LANCZOS)     # 網站角落用
with ThreadPoolExecutor(2) as pool:
    exact = SKIN.get('lossless')
    list(pool.map(lambda job: job[0].save(OUT / job[1], **({'lossless': True, 'quality': 0, 'method': 0} if exact else {'quality': job[2], 'method': job[3]})), ((sheet, 'atlas.webp', 92, 4), (small, 'atlas-small.webp', 86, 6))))
print(len(meshes), 'meshes', len(bones), 'bones', sheet.size, sum((OUT / f).stat().st_size for f in ('rig.json', 'atlas.webp')) // 1024, 'KB')
