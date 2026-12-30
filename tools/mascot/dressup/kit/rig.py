"""圖層 → 網格、權重、貼圖集。骨頭位置沿用範本骨架，權重依部件高度推算。
用法：python rig.py <角色資料夾> <圖層資料夾> <輸出資料夾>"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.spatial import Delaunay

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from parts import PARTS  # noqa: E402

BASE = HERE.parents[3] / 'public/images/blog/single-image-2d-rig-see-through-webgl/lab/rig.json'
PX, PAD, WIDTH = 1.5, 4, 1536           # 圖集每單位像素、部件間距、圖集寬（單位）
ROOM = {'torso': 28}                     # build2d.py 會在衣身兩側補邊，左右多留的距離
KEEP = ('variant', 'side', 'show', 'hide', 'look', 'eye', 'apart', 'cast')
smooth = lambda t: t * t * (3 - 2 * t)


def box(im: np.ndarray) -> tuple[int, int, int, int]:
    ys, xs = np.nonzero(im[..., 3] > 40)
    return xs.min(), ys.min(), xs.max(), ys.max()


def triangulate(alpha: np.ndarray, step: int) -> tuple[np.ndarray, np.ndarray]:
    """外框點＋內部格點做 Delaunay，中心落在圖外的三角形刪掉"""
    m = cv2.dilate((alpha > 8).astype(np.uint8), np.ones((9, 9), np.uint8))
    pts = []
    for c in cv2.findContours(m, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)[0]:
        if len(c) < 24:
            continue
        ap = cv2.approxPolyDP(c, 2.0, True)[:, 0]
        for a, b in zip(ap, np.roll(ap, -1, 0)):
            n = max(1, int(np.hypot(*(b - a)) // step))
            pts += [a + (b - a) * i / n for i in range(n)]
    inner = cv2.erode(m, np.ones((step // 2, step // 2), np.uint8))
    pts += [(x, y) for y in range(step // 2, m.shape[0], step) for x in range(step // 2, m.shape[1], step) if inner[y, x]]
    pts = np.unique(np.round(np.array(pts, float)), axis=0)
    t = Delaunay(pts).simplices
    c = pts[t].mean(1).astype(int)
    return pts, t[m[c[:, 1], c[:, 0]] > 0]


def weigh(p: dict, frame: tuple, joints: dict, ids: dict, x: np.ndarray, y: np.ndarray) -> tuple:
    """每個頂點的（骨頭 A、骨頭 B、A 的權重）"""
    stops, n = p['w'], len(x)
    if 'bend' in p:                     # 已經彎好的手臂：以手肘的角平分線分界
        s, e, h = (np.array(joints[k]) for k in (stops[0][0], stops[1][0], 'whand_R'))
        axis = (e - s) / np.hypot(*(e - s)) + (h - e) / np.hypot(*(h - e))
        d = (np.stack([x, y], 1) - e) @ (axis / np.hypot(*axis))
        return np.full(n, ids[stops[0][0]]), np.full(n, ids[stops[1][0]]), 1 - smooth(np.clip(d / (2 * p['bend']) + .5, 0, 1))
    bone = np.array([ids[q[0]] for q in stops])
    if len(stops) == 1:
        return np.full(n, bone[0]), np.full(n, bone[0]), np.ones(n)
    at = np.array([q[1] for q in stops])
    u = (y - frame[1]) / max(frame[3] - frame[1], 1)
    k = np.clip(np.searchsorted(at, u, 'right') - 1, 0, len(stops) - 2)
    return bone[k], bone[k + 1], 1 - smooth(np.clip((u - at[k]) / np.maximum(at[k + 1] - at[k], 1e-6), 0, 1))


def enlarge(im: np.ndarray) -> np.ndarray:
    a = im[..., 3:].astype(np.float32) / 255
    size = (round(im.shape[1] * PX), round(im.shape[0] * PX))
    up = cv2.resize(np.dstack([im[..., :3] * a, a]), size, interpolation=cv2.INTER_CUBIC)
    al = up[..., 3:].clip(0, 1)
    return np.dstack([np.divide(up[..., :3], np.maximum(al, 1e-3)).clip(0, 255), al * 255]).round().astype(np.uint8)


def build(folder: Path, src: Path, out: Path) -> str:
    skin = json.loads((folder / 'skin.json').read_text(encoding='utf8'))
    base = json.loads(BASE.read_text(encoding='utf8'))
    joints = {b['name']: (b['x'], b['y']) for b in base['bones']}
    ids = {b['name']: i for i, b in enumerate(base['bones'])}
    layers = {p['name']: np.array(Image.open(src / f"{p['name']}.png").convert('RGBA')) for p in PARTS if (src / f"{p['name']}.png").exists()}
    parts = [p for p in PARTS if p['name'] in layers]
    hair, torso, iris = (box(layers[k]) for k in ('hair_front', 'torso', 'iris'))
    head_c, head_r = ((hair[0] + hair[2]) / 2, (hair[1] + hair[3]) / 2), ((hair[2] - hair[0]) * .52, (hair[3] - hair[1]) * .56)
    if 'head_frame' in skin:                # 頭部零件要互換時，深度都照同一個橢球算
        head_c, head_r = skin['head_frame']
    head_x, body_x, body_r = base['turn']['head']['x'], (torso[0] + torso[2]) / 2, (torso[2] - torso[0]) * .8

    def depth(p: dict, x: np.ndarray, y: np.ndarray) -> np.ndarray:
        if p['part'] == 'head':
            r2 = ((x - head_c[0]) / head_r[0]) ** 2 + ((y - head_c[1]) / head_r[1]) ** 2
            return head_r[0] * p['z'] * np.sqrt(np.clip(1 - .62 * r2, .1, 1))
        return body_r * p['z'] * np.sqrt(np.clip(1 - ((x - body_x) / body_r) ** 2, 0, 1))

    crops = {}
    for k, im in layers.items():
        ys, xs = np.nonzero(im[..., 3])
        x0, y0 = max(xs.min() - 6, 0) // 2 * 2, max(ys.min() - 6, 0) // 2 * 2
        x1, y1 = min(xs.max() + 8, im.shape[1]) // 2 * 2, min(ys.max() + 8, im.shape[0]) // 2 * 2
        crops[k] = (x0, y0, im[y0:y1, x0:x1])
    place, x, y, row = {}, 0, 0, 0
    for k in sorted(crops, key=lambda k: -crops[k][2].shape[0]):
        h, w = crops[k][2].shape[:2]
        room = ROOM.get(k, 0)
        if x + w + 2 * room + PAD > WIDTH:
            x, y, row = 0, y + row, 0
        place[k] = (x + room, y)
        x, row = x + w + 2 * room + PAD, max(row, h + PAD)
    height = y + row
    atlas = np.zeros((round(height * PX), round(WIDTH * PX), 4), np.uint8)
    meshes, eye_y = [], iris[1] + (iris[3] - iris[1]) * .62
    for p in parts:
        k = p['name']
        ox, oy, c = crops[k]
        ax, ay = place[k]
        big, tx, ty = enlarge(c), round(ax * PX), round(ay * PX)
        atlas[ty:ty + big.shape[0], tx:tx + big.shape[1]] = big
        pts, tri = triangulate(c[..., 3], skin.get('mesh', {}).get(k, p.get('step', 40)))
        X, Y = pts[:, 0] + ox, pts[:, 1] + oy
        b0, b1, w = weigh(p, box(layers[k]), joints, ids, X, Y)
        z = skin.get('depth', {}).get(k, p['z'])
        meshes.append({
            'name': k, 'part': p['part'], 'zone': p['zone'], 'soft': p.get('soft', 0),
            'xy': np.stack([X, Y], 1).ravel().round(1).tolist(), 'uv': np.stack([(pts[:, 0] + ax) / WIDTH, (pts[:, 1] + ay) / height], 1).ravel().round(5).tolist(),
            'z': depth({**p, 'z': z}, X, Y).round(1).tolist(), 'bones': np.stack([b0, b1], 1).ravel().tolist(), 'w': w.round(3).tolist(), 'tris': tri.ravel().tolist(),
            **{q: p[q] for q in KEEP if q in p}, **({'eye': {**p['eye'], 'y': round(float(eye_y), 1)}} if 'eye' in p else {}),
        })
    mouth = box(layers['mouth'])
    rig = {**base, 'atlas': 'atlas.webp', 'turn': {'head': {'x': head_x}, 'body': {'x': round(float(body_x), 1)}}, 'meshes': meshes,
           'mouth': {'y': round(float(mouth[1] + mouth[3]) / 2, 1), 'smile': bool(skin.get('smile', False)), 'gape': skin.get('gape', .65), **({'stern': True} if skin.get('stern') else {})}}
    out.mkdir(parents=True, exist_ok=True)
    (out / 'rig.json').write_text(json.dumps(rig, separators=(',', ':')), encoding='utf8')
    Image.fromarray(atlas).save(out / 'atlas.webp', **({'lossless': True, 'quality': 0, 'method': 0} if skin.get('lossless') else {'quality': 95, 'method': 2}))
    return f"{len(meshes)} meshes、圖集 {atlas.shape[1]}x{atlas.shape[0]}、缺少的部件：{[p['name'] for p in PARTS if p['name'] not in layers]}"


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8')
    print(build(*(Path(a).resolve() for a in sys.argv[1:4])))
