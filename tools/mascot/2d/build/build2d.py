"""把部落格 2D 骨架擴充成全身版：正面兩腿各自綁骨、側面腿、指向／思考／比讚／拍手的手臂、左手也能舉。
用法（在 repo 根目錄）：python tools/mascot/2d/build/build2d.py <輸出資料夾>"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).parent
SRC = Path('public/images/blog/single-image-2d-rig-see-through-webgl/lab')
OUT = Path(sys.argv[1])
PX = 1.5                      # 圖集每個骨架單位的像素數
MID = 669                     # 兩腿中線
SHOULDER = (795, 590)
ARM_K, LEG_K = 0.76, 0.58     # 補畫圖縮到骨架單位的比例
NEAR, FAR = 628, 702          # 側面兩腿的 x

rig = json.loads((SRC / 'rig.json').read_text(encoding='utf8'))
old = Image.open(SRC / 'atlas.webp').convert('RGBA')
old_h = old.height
CREAM = np.median(np.array(old)[200:260, 1500:1580, :3].reshape(-1, 3), 0)     # 毛衣的底色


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
    a = keyed(HERE / 'leg.png')
    a[:186] = 0
    return a[180:960, 215:625]


def point_arm():
    """指向手臂：只留袖子和手，圍巾蓋到的地方補布色。"""
    a = keyed(HERE / 'arm.png')
    y, x = np.mgrid[:a.shape[0], :a.shape[1]]
    x = x + 120
    tone = np.median(a[540:580, 930:960, :3].reshape(-1, 3), 0)
    top = np.interp(x[0], [770, 806, 832, 850, 870], [532, 528, 512, 514, 515])
    low = np.interp(x[0], [770, 803, 870], [690, 694, 760])
    keep = (x > 778) & (y > np.where(x < 870, top, 0)) & (y < low) & ~((x < 900) & (y < 500)) & (y < 720)
    cover = keep & (x < 846) & (y > 540) & (y < 655)
    sleeve = (x < 1132) & (a[..., :3].min(-1) > 150)
    a[sleeve, :3] = np.clip(a[sleeve, :3] * (CREAM / tone), 0, 255).astype(np.uint8)
    a[cover, :3] = CREAM
    a[cover, 3] = 255
    a[~keep] = 0
    fade = np.clip((x - 780) / 16, 0, 1)
    a[..., 3] = (a[..., 3] * fade).astype(np.uint8)
    return a[405:705, 655:1180]


# 彎起來的手臂：外框是姿勢圖上的粗略多邊形，實際邊緣停在墨線。shift 是放進骨架時的平移，front 是要畫在圍巾前面的範圍（姿勢圖座標）
BENT = {
    'think': {'shift': (120, 0), 'joints': [(690, 580), (758, 668), (652, 556)],
              'poly': [(700, 540), (738, 566), (772, 590), (800, 630), (790, 690), (742, 712), (700, 706), (660, 660), (626, 606), (614, 580), (592, 562), (568, 530), (562, 496), (574, 456), (592, 456), (618, 486), (644, 500), (668, 532)],
              'clean': [(761, 588), (782, 588), (782, 642), (766, 642)],
              'front': [(560, 440), (672, 520), (700, 545), (690, 620), (650, 650), (600, 600), (560, 560)]},
    'thumb': {'shift': (120, 0), 'joints': [(675, 590), (768, 640), (842, 566)],
              'poly': [(676, 572), (764, 558), (812, 505), (826, 486), (832, 426), (866, 422), (880, 474), (922, 482), (928, 566), (894, 584), (874, 624), (820, 688), (762, 704), (690, 684), (672, 678), (650, 676), (650, 572)]},
    'clap': {'shift': (48, 0), 'joints': [(716, 576), (764, 684), (664, 634)],
             'poly': [(690, 566), (716, 546), (734, 566), (762, 580), (800, 624), (816, 680), (800, 726), (758, 734), (706, 722), (664, 676), (640, 640), (640, 620), (626, 600), (622, 520), (642, 502), (672, 506), (688, 530), (690, 568)],
             'inside': [(650, 600), (655, 545)],
             'front': [(610, 490), (690, 500), (692, 580), (722, 602), (712, 640), (680, 690), (610, 660)]},
}
IMG_Y, IMG_X = np.mgrid[:960, :1344]


def area(poly):
    m = np.zeros((960, 1344), np.uint8)
    cv2.fillPoly(m, [np.array(poly, np.int32)], 1)
    return m > 0


def bent_arm(name):
    """從姿勢圖取出彎起來的手臂。多邊形外緣到墨線之間的底色、圍巾、衣服都去掉。"""
    a = np.array(Image.open(HERE / f'{name}.png').convert('RGB'))
    inside = area(BENT[name]['poly'])
    pale = (a.max(-1) > 105) & inside
    _, lab = cv2.connectedComponents(pale.astype(np.uint8), connectivity=4)
    rim = inside & ~cv2.erode(inside.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    keep_from = [lab[int(y), int(x)] for x, y in BENT[name]['joints'][1:] + BENT[name].get('inside', [])]
    drop = np.isin(lab, [i for i in np.unique(lab[rim]) if i and i not in keep_from])
    if 'clean' in BENT[name]:                                  # 袖子上的零碎線條補回布色
        a[area(BENT[name]['clean'])] = np.median(a[600:660, 700:750].reshape(-1, 3), 0)
    solid = cv2.morphologyEx((inside & ~drop).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(solid)
    solid = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8) * 255
    alpha = cv2.GaussianBlur(cv2.erode(solid, np.ones((3, 3), np.uint8)), (0, 0), 0.8)
    ys, xs = np.nonzero(alpha)
    box = (xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5)
    return np.dstack([a, alpha])[box[1]:box[3], box[0]:box[2]], box


def put(sheet, art, at, scale, dark=1.0):
    im = Image.fromarray(art)
    im = im.resize((round(im.width * scale * PX), round(im.height * scale * PX)), Image.LANCZOS)
    if dark < 1:
        v = np.array(im)
        v[..., :3] = (v[..., :3] * dark).astype(np.uint8)
        im = Image.fromarray(v)
    sheet.paste(im, at)
    return im.size


leg, arm = side_leg(), point_arm()
bent = {k: bent_arm(k) for k in BENT}
sheet = Image.new('RGBA', (old.width, old_h + 1160))
sheet.paste(old, (0, 0))
Y0 = old_h + 8
put(sheet, leg, (8, Y0), LEG_K)
put(sheet, leg, (380, Y0), LEG_K, 0.72)
put(sheet, arm, (760, Y0), ARM_K)
bent_at, u = {}, 8
for k, (art, _) in bent.items():
    bent_at[k] = (u, old_h + 700)
    u += put(sheet, art, bent_at[k], 1.0)[0] + 8
alpha = np.array(sheet)[..., 3]

bones = [dict(b) for b in rig['bones']]


def bone(name, parent, x, y):
    bones.append({'name': name, 'parent': next(i for i, b in enumerate(bones) if b['name'] == parent), 'x': x, 'y': y})


for s, x in (('L', 592), ('R', 748)):
    bone(f'thigh_{s}', 'hips', x, 880)
    bone(f'calf_{s}', f'thigh_{s}', x, 1000)
    bone(f'foot_{s}', f'calf_{s}', x, 1122)
for s, x in (('N', NEAR), ('F', FAR)):
    bone(f'sthigh_{s}', 'hips', x, 872)
    bone(f'sshin_{s}', f'sthigh_{s}', x, 988)
    bone(f'sfoot_{s}', f'sshin_{s}', x, 1118)
at = lambda x, y: (SHOULDER[0] + (x - SHOULDER[0]) * ARM_K, SHOULDER[1] + (y - SHOULDER[1]) * ARM_K)
bone('pup_R', 'chest', *SHOULDER)
bone('pfore_R', 'pup_R', *at(955, 560))
bone('phand_R', 'pfore_R', *at(1125, 520))
W = {'wup_R': 'wup_L', 'wfore_R': 'wfore_L', 'whand_R': 'whand_L'}
MX = (542 + 795) / 2
for r, l in W.items():
    b = next(b for b in bones if b['name'] == r)
    bone(l, 'chest' if r == 'wup_R' else {'wfore_R': 'wup_L', 'whand_R': 'wfore_L'}[r], 2 * MX - b['x'], b['y'])
BENT_BONES = {'think': 'think', 'thumb': 'thumb', 'clap': 'clap_R'}
for k, tag in BENT_BONES.items():
    for part, parent, (x, y) in zip(('up', 'fore', 'hand'), ('chest', f'{tag}_up', f'{tag}_fore'), BENT[k]['joints']):
        bone(f'{tag}_{part}', parent, x + BENT[k]['shift'][0], y + BENT[k]['shift'][1])
        if k == 'clap':                                        # 左手＝右手鏡射
            bone(f'clap_L_{part}', parent.replace('_R_', '_L_'), 2 * MID - x - BENT[k]['shift'][0], y + BENT[k]['shift'][1])
ix = {b['name']: i for i, b in enumerate(bones)}


def bend(tag, r=26, wrist=10):
    """彎曲手臂的權重：手肘以角平分線分界，手腕以前臂方向分界。"""
    s, e, h = (np.array([bones[ix[f'{tag}_{p}']][c] for c in 'xy'], float) for p in ('up', 'fore', 'hand'))
    unit = lambda v: v / np.hypot(*v)
    fold, along = unit(unit(e - s) + unit(h - e)), unit(h - e)
    soft = lambda d, k: float((lambda t: t * t * (3 - 2 * t))(np.clip(d / (2 * k) + 0.5, 0, 1)))

    def weight(x, y):
        p = np.array([x, y], float)
        past = (p - h) @ along
        if past > -wrist:
            return ix[f'{tag}_fore'], ix[f'{tag}_hand'], 1 - soft(past, wrist)
        return ix[f'{tag}_up'], ix[f'{tag}_fore'], 1 - soft((p - e) @ fold, r)
    return weight


def chain(y, stops):
    """沿著 y 的骨頭鏈：stops 是 (骨頭, 交界 y, 半寬)，回傳兩根骨頭與第一根的權重。"""
    for k in range(len(stops) - 1):
        cut, r = stops[k][1], stops[k][2]
        if y < cut + r or k == len(stops) - 2:
            t = np.clip((cut + r - y) / (2 * r), 0, 1)
            return ix[stops[k][0]], ix[stops[k + 1][0]], float(t * t * (3 - 2 * t))


def grid(name, box, uv0, weight, step=15, warp=None, only=None, **extra):
    """在 box 範圍鋪格子，只留有圖的格子。uv0 是 box 左上角在圖集的像素位置。"""
    x0, y0, x1, y1 = box
    xs = np.linspace(x0, x1, max(2, round((x1 - x0) / step) + 1))
    ys = np.linspace(y0, y1, max(2, round((y1 - y0) / step) + 1))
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
            if alpha[int(a[1]):int(b[1]) + 1, int(a[0]):int(b[0]) + 1].max(initial=0) < 8:
                continue
            if only is not None and not only[int((ys[j] + ys[j + 1]) / 2), int((xs[i] + xs[i + 1]) / 2)]:
                continue
            p, q, r, s = vert(i, j), vert(i + 1, j), vert(i, j + 1), vert(i + 1, j + 1)
            tris.extend([p, q, r, q, s, r])
    return {'name': name, 'part': 'body', 'zone': 'body', 'soft': 0, 'xy': xy, 'uv': [round(v, 6) for v in uv], 'z': [0] * len(w), 'bones': bi, 'w': w, 'tris': tris, **extra}


def scaled(box, art, k):
    return (box[0], box[1], box[0] + art.shape[1] * k, box[1] + art.shape[0] * k)


new = {}
for s, (a, b) in {'L': (518, MID), 'R': (MID, 822)}.items():
    st = [('hips', 905, 26), (f'thigh_{s}', 1000, 34), (f'calf_{s}', 1122, 9), (f'foot_{s}', 0, 0)]
    new[f'leg_{s}'] = grid(f'leg_{s}', (a, 815, b, 1150), (834 + (a - 518) * PX, 5), lambda x, y, st=st: chain(y, st), hide='side')
    c = (504, MID) if s == 'L' else (MID, 835)
    new[f'shoe_{s}'] = grid(f'shoe_{s}', (c[0], 1113, c[1], 1242), (696 + (c[0] - 504) * PX, 1241), lambda x, y, s=s: (ix[f'foot_{s}'], ix[f'foot_{s}'], 1.0), step=30, hide='side')
new['pelvis'] = grid('pelvis', (518, 815, 822, 885), (834, 5), lambda x, y: (ix['hips'], ix['hips'], 1.0), step=30, show='side',
                     warp=lambda x, y: (MID + (x - MID) * 0.80, y))
for s, cx, u in (('N', NEAR, 8), ('F', FAR, 380)):
    ox, oy = cx - (330 - 215) * LEG_K, 1242 - (950 - 180) * LEG_K
    st = [(f'sthigh_{s}', 988, 40), (f'sshin_{s}', 1112, 8), (f'sfoot_{s}', 0, 0)]
    wide = lambda x, y, cx=cx: (cx + (x - cx) * (1.26 if y < 1080 else 1.0 if y > 1112 else 1.26 - 0.26 * (y - 1080) / 32), y)
    new[f'side_{s}'] = grid(f'side_{s}', scaled((ox, oy), leg, LEG_K), (u, Y0), lambda x, y, st=st: chain(y, st), show='side', warp=wide)
ax, ay = at(655 + 120, 405)
el, wr = at(955, 0)[0], at(1128, 0)[0]
new['point_arm'] = grid('point_arm', scaled((ax, ay), arm, ARM_K), (760, Y0),
                        lambda x, y: chain(x, [('pup_R', el, 34), ('pfore_R', wr, 7), ('phand_R', 0, 0)]), show='pointR', cast=[-7, 5, 0.2])
for k, tag in BENT_BONES.items():
    _, b = bent[k]
    dx, dy = BENT[k]['shift']
    front = None
    if 'front' in BENT[k]:
        front = cv2.warpAffine(area(BENT[k]['front']).astype(np.uint8), np.float32([[1, 0, dx], [0, 1, dy]]), (1344, 960)) > 0
    for suffix, only in (('', None), ('_front', front)):
        if suffix and front is None:
            continue
        m = grid(f'{k}_arm{suffix}', (b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy), bent_at[k], bend(tag), step=12, only=only, show=k, **({} if suffix else {'cast': [-5, 6, 0.2]}))
        new[m['name']] = m
        if k == 'clap':
            new[f'clap_arm_L{suffix}'] = {**m, 'name': f'clap_arm_L{suffix}', 'xy': [round(2 * MID - v, 2) if i % 2 == 0 else v for i, v in enumerate(m['xy'])],
                                          'bones': [ix[bones[i]['name'].replace('_R_', '_L_')] for i in m['bones']], **({} if suffix else {'cast': [5, 6, 0.2]})}

# 軟的地方：越靠近末端晃得越多。anchor 是不動的 y，tip 是晃最多的 y
FLOW = {'hair_back': [('hair', 330, 538), ('ahoge', 150, 37)], 'hair_front': [('hair', 330, 464)], 'torso': [('hem', 740, 868)]}
meshes, left_hand = [], []
for m in rig['meshes']:
    m = {**m, 'uv': [v * old_h / sheet.height if i % 2 else v for i, v in enumerate(m['uv'])]}
    n = m['name']
    if n == 'pants':
        continue
    if n == 'shoes':
        meshes += [new[k] for k in ('side_F', 'pelvis', 'side_N', 'shoe_L', 'shoe_R', 'leg_L', 'leg_R')]
        continue
    if m.get('hide') == 'raiseR':
        m['hide'] = ['raiseR', 'pointR', 'think', 'thumb', 'clap']
    elif n == 'arm_L' or m.get('side') == 'L':
        m['hide'] = ['raiseL', 'clap']
    if n in FLOW:
        m['flow'] = FLOW[n]
    if n.startswith('wave_'):
        flip = {**m, 'name': n + '_L', 'show': 'raiseL', 'xy': [2 * MX - v if i % 2 == 0 else v for i, v in enumerate(m['xy'])],
                'bones': [ix[W[bones[b]['name']]] if bones[b]['name'] in W else b for b in m['bones']]}
        if 'cast' in m:
            flip['cast'] = [-m['cast'][0], *m['cast'][1:]]
        meshes.append(flip)
    if n.startswith('hand_L'):                             # 走路時左手擺到身體前面，要畫在毛衣上
        left_hand.append(m)
        continue
    if n == 'arm_L':
        meshes += left_hand
    meshes.append(m)
    if n == 'wave_arm':
        meshes += [new['point_arm'], new['thumb_arm']]
    if n == 'scarf_front':
        meshes += [new[k] for k in ('think_arm', 'clap_arm_L', 'clap_arm')]
    if n == 'scarf_loop':
        meshes += [new[k] for k in ('think_arm_front', 'clap_arm_L_front', 'clap_arm_front')]

rig.update(bones=bones, meshes=meshes, view=[30, -253, 1263, 1579])
OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'rig.json').write_text(json.dumps(rig, separators=(',', ':')), encoding='utf8')
sheet.save(OUT / 'atlas.webp', quality=92, method=4)
print(len(meshes), 'meshes', len(bones), 'bones', sheet.size, sum((OUT / f).stat().st_size for f in ('rig.json', 'atlas.webp')) // 1024, 'KB')
