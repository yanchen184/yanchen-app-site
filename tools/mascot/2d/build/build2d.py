"""把部落格 2D 骨架擴充成全身版：正面兩腿各自綁骨、側面腿、指向手臂、左手也能舉。
用法（在 repo 根目錄）：python tools/mascot/2d/build/build2d.py <輸出資料夾>"""
import json
import sys
from pathlib import Path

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
sheet = Image.new('RGBA', (old.width, old_h + 700))
sheet.paste(old, (0, 0))
Y0 = old_h + 8
put(sheet, leg, (8, Y0), LEG_K)
put(sheet, leg, (380, Y0), LEG_K, 0.72)
put(sheet, arm, (760, Y0), ARM_K)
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
ix = {b['name']: i for i, b in enumerate(bones)}


def chain(y, stops):
    """沿著 y 的骨頭鏈：stops 是 (骨頭, 交界 y, 半寬)，回傳兩根骨頭與第一根的權重。"""
    for k in range(len(stops) - 1):
        cut, r = stops[k][1], stops[k][2]
        if y < cut + r or k == len(stops) - 2:
            t = np.clip((cut + r - y) / (2 * r), 0, 1)
            return ix[stops[k][0]], ix[stops[k + 1][0]], float(t * t * (3 - 2 * t))


def grid(name, box, uv0, weight, step=15, warp=None, uvk=1.0, **extra):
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
        m['hide'] = ['raiseR', 'pointR']
    elif n == 'arm_L' or m.get('side') == 'L':
        m['hide'] = 'raiseL'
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
        meshes.append(new['point_arm'])

rig.update(bones=bones, meshes=meshes, view=[30, -253, 1263, 1579])
OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'rig.json').write_text(json.dumps(rig, separators=(',', ':')), encoding='utf8')
sheet.save(OUT / 'atlas.webp', quality=92, method=4)
print(len(meshes), 'meshes', len(bones), 'bones', sheet.size, sum((OUT / f).stat().st_size for f in ('rig.json', 'atlas.webp')) // 1024, 'KB')
