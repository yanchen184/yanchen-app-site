"""換皮流程的結果 → 零件檔：權重圖怎麼疊、網格怎麼存、後腦與前髮的外框怎麼接。"""
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

import catalog as C

OUT, KEY, INK = Path(__file__).resolve().parents[3] / 'public/images/dressup/parts', 120, 12
SHRINK = 2 / 3                # 畫圖時每單位 1.5 像素，存檔時縮成 1 像素
SLOPE = .6
EAR = 350, 398                # 後腦從這個高度開始不跟前髮，到下緣完全留在耳朵後面
TUCK, SEAM, FADE = 9, 5, 40  # 後腦外框往內收多少、跟露出來的後腦交界留多少不收、離開前髮多遠後改照後腦自己的骨頭
BACK = .95


class Pack:
    """一個零件：幾塊圖疊成一張，加上用到它們的網格"""

    def __init__(self) -> None:
        self.tiles, self.meshes, self.seen = [], [], {}

    def tile(self, key: str, weight: np.ndarray, fixed: np.ndarray, alpha: np.ndarray, slots: list) -> int:
        if key not in self.seen:
            self.seen[key] = len(self.tiles)
            self.tiles.append((weight, fixed, alpha, slots))
        return self.seen[key]

    @classmethod
    def load(cls, name: str, folder: Path) -> tuple['Pack', dict]:
        """讀回一個 1.5 像素的零件檔"""
        data, sheet, pack = json.loads((folder / f'{name}.json').read_text(encoding='utf8')), np.array(Image.open(folder / f'{name}.webp').convert('RGBA')), cls()
        for i, t in enumerate(data['tiles']):
            at, low = np.s_[t['y']:t['y'] + t['h'], :t['w']], np.s_[data['half'] + t['y']:data['half'] + t['y'] + t['h'], :t['w']]
            pack.tile(str(i), sheet[at][..., :3] / KEY, sheet[low][..., :3].astype(float), sheet[at][..., 3], t['slots'])
        pack.meshes = data['meshes']
        return pack, {k: v for k, v in data.items() if k not in ('half', 'tiles', 'meshes')}

    @classmethod
    def shrink(cls, name: str, folder: Path) -> None:
        pack, extra = cls.load(name, folder)
        pack.save(name, **extra)

    def small(self) -> tuple[list, list]:
        """每塊圖縮小，網格的貼圖座標跟著換算"""
        tiles, scale = [], []
        for w, f, a, slots in self.tiles:
            h0, w0 = a.shape
            size = max(1, round(w0 * SHRINK)), max(1, round(h0 * SHRINK))
            al = a[..., None].astype(np.float32) / 255
            least = lambda im: cv2.resize((im * al).astype(np.float32), size, interpolation=cv2.INTER_AREA)
            cover = cv2.resize(al, size, interpolation=cv2.INTER_AREA)
            tiles.append((least(w) / np.maximum(cover, 1e-3)[..., None], least(f) / np.maximum(cover, 1e-3)[..., None], np.round(cover * 255).astype(np.uint8), slots))
            scale.append((size[0] / w0, size[1] / h0))
        by, meshes = {m['name']: m for m in self.meshes}, []
        for m in self.meshes:
            if 'copy' in m:
                src = by.get(m['copy'])
                meshes.append({**m, 'shift': [0, round(m['shift'][1] * scale[src['tile']][1], 3)]} if 'shift' in m else m)
                continue
            meshes.append({**m, 'uv': (np.array(m['uv']).reshape(-1, 2) * scale[m['tile']]).round(2).ravel().tolist()})
        return tiles, meshes

    def save(self, name: str, **extra: object) -> None:
        tiles, meshes = self.small()
        wide, y, spots = max(t[2].shape[1] for t in tiles), 0, []
        for w, _, a, slots in tiles:
            spots.append({'y': y, 'w': a.shape[1], 'h': a.shape[0], 'slots': slots})
            y += a.shape[0]
        if name.startswith('hair-'):                                           # 每塊頭髮的圖在骨架上的位置，戴帽子時照它裁掉帽子底下的頭髮
            for m in meshes:
                if m['name'] in ('hair_front', 'hair_back', 'hair_back_low'):
                    xy, uv = (np.array(m[k]).reshape(-1, 2) for k in ('xy', 'uv'))
                    spots[m['tile']]['at'] = [round(float(v), 4) for i in (0, 1) for v in np.polyfit(uv[:, i], xy[:, i], 1)]
        sheet = np.zeros((y * 2, wide, 4), np.uint8)
        sheet[y:, :, 3] = 255
        for (w, f, a, _), s in zip(tiles, spots):
            on = a > 0
            sheet[s['y']:s['y'] + s['h'], :s['w']] = np.dstack([np.where(on[..., None], np.clip(np.round(w * KEY), 0, 255), 0), a]).astype(np.uint8)
            sheet[y + s['y']:y + s['y'] + s['h'], :s['w'], :3] = np.where(on[..., None], np.clip(np.round(f), 0, 255), 0).astype(np.uint8)
        Image.fromarray(sheet).save(OUT / f'{name}.webp', lossless=True, quality=90, method=6, exact=True)
        data = {'half': y, 'tiles': spots, 'meshes': meshes, **extra}
        (OUT / f'{name}.json').write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False), encoding='utf8')


def bounds(m: dict, size: tuple) -> tuple:
    uv = np.array(m['uv']).reshape(-1, 2) * size
    (x0, y0), (x1, y1) = np.floor(uv.min(0)).astype(int), np.ceil(uv.max(0)).astype(int)
    return max(x0 - 1, 0), max(y0 - 1, 0), min(x1 + 1, size[0]), min(y1 + 1, size[1])


def keep(m: dict, rig: dict, box: tuple, size: tuple, tile: int) -> dict:
    """網格改存骨頭的名字，貼圖座標改成這塊圖裡的像素"""
    names = [b['name'] for b in rig['bones']]
    uv = (np.array(m['uv']).reshape(-1, 2) * size - box[:2]).round(2)
    out = {**m, 'uv': uv.ravel().tolist(), 'tile': tile, 'bones': [names[i] for i in m['bones']]}
    used = sorted(set(out['bones']))
    out['names'], out['bones'] = used, [used.index(b) for b in out['bones']]
    if 'leg' in m:
        out['leg'] = {**m['leg'], 'bones': [names[i] for i in m['leg']['bones']]}
    return out


def add(pack: Pack, names: tuple, rig: dict, key: np.ndarray, black: np.ndarray, slots: list, tall: int = 0) -> None:
    """把畫兩次的部件收進零件。tall 是下面還疊著幾像素高的皺褶圖層"""
    size = (key.shape[1], key.shape[0])
    for name in names:
        m = next((m for m in rig['meshes'] if m['name'] == name), None)
        if m is None:
            continue
        if 'copy' in m:
            pack.meshes.append({**m, **({'shift': [0, round(m['shift'][1] * size[1])]} if 'shift' in m else {})})
            continue
        x0, y0, x1, y1 = box = bounds(m, size)
        y1 += tall
        a, b = key[y0:y1, x0:x1].astype(float), black[y0:y1, x0:x1].astype(float)
        weight = np.clip(a[..., :3] - b[..., :3], 0, None) / KEY
        pack.meshes.append(keep(m, rig, box, size, pack.tile(f'{x0},{y0},{x1},{y1}', np.where(weight < .012, 0, weight), b[..., :3], key[y0:y1, x0:x1, 3], slots)))


def plain(rgb: np.ndarray, base: np.ndarray, gloss: bool = True, flat: bool = False) -> tuple[np.ndarray, np.ndarray]:
    """上好色的圖 → 底色佔幾成、剩下的固定顏色。墨線是 0 成，底色是 1 成，反光與腮紅留在固定的顏色"""
    p, c = rgb.astype(float), base.astype(float) - INK
    k = ((p - INK) / np.maximum(c, 1)).min(-1) if base.min() > 120 else (p - INK) @ c / (c @ c)
    k = np.where(np.abs(p - base).max(-1) <= 5, 1, np.clip(k, 0, 1))
    if base.max() < 110:                                                          # 底色跟墨線很接近，先去雜訊再放大
        k = cv2.GaussianBlur(cv2.medianBlur((k * 255).round().astype(np.uint8), 5), (0, 0), .7) / 255
        k = np.clip(k / .62, 0, 1) if flat else k                                 # 深色裡看不出來的明暗，換成淺色會變成灰塊
    left = p - INK - k[..., None] * c
    if base.min() <= 120:                                                         # 深色底的壓縮雜訊，換成淺色會放大
        left = np.where(np.abs(left).max(-1, keepdims=True) < 16, 0, left)
    if gloss:                                                                     # 反光是往白色混，換了底色也還是白的
        shine = np.clip(((p - base) / np.maximum(255 - base, 1)).min(-1), 0, 1) * ((p - base).min(-1) > 12)
        k, left = k - shine, np.where(shine[..., None] > 0, p - base * (1 - shine[..., None]), left)
        return np.dstack([k, 0 * k, 0 * k]), np.where(shine[..., None] > 0, np.clip(left, 0, 255), np.clip(INK * (1 - k)[..., None] + left, 0, 255))
    left = 0
    return np.dstack([k, 0 * k, 0 * k]), np.clip(INK * (1 - k)[..., None] + left, 0, 255)


def ease_rim(m: dict) -> dict:
    """頭髮邊緣的深度降得太陡，轉頭或低頭時那一側的外框線會被拉寬。坡度到 SLOPE 之後改成直線"""
    (cx, cy), (rx, ry) = C.HEAD_FRAME
    xy = np.array(m['xy']).reshape(-1, 2)
    r = np.hypot((xy[:, 0] - cx) / rx, (xy[:, 1] - cy) / ry)
    turn = SLOPE / np.sqrt(.62 * (.62 + SLOPE ** 2))                               # .62 是 reskin_depth 的橢球扁度，坡度在這個半徑剛好是 SLOPE
    old = np.sqrt(np.clip(1 - .62 * r ** 2, .1, 1))
    new = np.where(r > turn, np.maximum(np.sqrt(1 - .62 * turn ** 2) - SLOPE * (r - turn), .1 ** .5), old)
    if m['name'].startswith('tie_'):                                               # 髮圈整塊同一個深度，跟著它貼著的那段頭髮移
        return {**m, 'z': (np.array(m['z']) + (rx * BACK * (new - old)).mean()).round(1).tolist()}
    return {**m, 'z': (np.array(m['z']) * new / old).round(1).tolist()}


def tuck(pack: Pack, ears: float = TUCK) -> None:
    """後腦跟前髮重疊的地方：骨頭、深度、擺動都照前髮，外框線往內收 TUCK（耳朵的高度收 ears），任何角度都只看得到前髮那一條"""
    k, i = next(k for k, m in enumerate(pack.meshes) if m['name'] == 'hair_back'), next(i for i, m in enumerate(pack.meshes) if m['name'] == 'hair_front')
    pack.meshes[:] = [ease_rim(m) if m['name'].startswith(('hair_back', 'hair_front', 'tie_')) and m['name'] != 'hair_back_low' else m for m in pack.meshes]
    back, front = pack.meshes[k], pack.meshes[i]
    xy, own, tris = (np.array(m).reshape(-1, n) for m, n in ((back['xy'], 2), (front['xy'], 2), (front['tris'], 3)))
    names = sorted({*back['names'], *front['names']})

    def share(m: dict) -> np.ndarray:
        """每個頂點給每根骨頭的權重，最後一欄是深度"""
        b, w, out = np.array(m['bones']).reshape(-1, 2), np.array(m['w'], float), np.zeros((len(m['w']), len(names) + 1))
        for j, part in ((0, w), (1, 1 - w)):
            np.add.at(out, (np.arange(len(w)), [names.index(m['names'][q]) for q in b[:, j]]), part)
        out[:, -1] = m['z']
        return out

    a, b, c = (own[tris[:, j]] for j in range(3))
    area = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
    a, b, c, tris, area = (v[np.abs(area) > 1e-6] for v in (a, b, c, tris, area))
    u = ((xy[:, None, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (xy[:, None, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])) / area
    v = ((b[:, 0] - a[:, 0]) * (xy[:, None, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (xy[:, None, 0] - a[:, 0])) / area
    bary = np.clip(np.stack([1 - u - v, u, v], -1), 0, None)
    bary /= bary.sum(-1, keepdims=True)
    away = np.linalg.norm((bary[..., None] * np.stack([a, b, c], 1)[None]).sum(2) - xy[:, None], axis=-1)
    near, row = away.argmin(1), np.arange(len(xy))
    follow = (share(front)[tris[near]] * bary[row, near][..., None]).sum(1)
    t = np.clip(np.maximum(away[row, near] / FADE, (xy[:, 1] - EAR[0]) / (EAR[1] - EAR[0])), 0, 1)[:, None]      # 離開前髮、到了耳後，都照後腦自己的
    mix = follow * (1 - t) + share(back) * t
    two = np.argsort(-mix[:, :-1], 1)[:, :2]
    w = np.take_along_axis(mix[:, :-1], two, 1)
    moved = {**back, 'names': names, 'bones': two.ravel().tolist(), 'w': (w[:, 0] / w.sum(1)).round(4).tolist(), 'z': mix[:, -1].round(1).tolist(), 'flow': front['flow']}
    pack.meshes[k] = moved

    weight, fixed, alpha, slots = pack.tiles[back['tile']]
    over = pack.tiles[front['tile']][2]
    at_back, at_front = (np.array([np.polyfit(np.array(m['xy'][j::2]), np.array(m['uv'][j::2]), 1) for j in (0, 1)]) for m in (back, front))
    scale = at_back[:, 0] / at_front[:, 0]
    cover = cv2.warpAffine(over, np.array([[scale[0], 0, at_back[0, 1] - scale[0] * at_front[0, 1]], [0, scale[1], at_back[1, 1] - scale[1] * at_front[1, 1]]]), alpha.shape[::-1])

    def inside(on):
        return cv2.distanceTransform(np.pad(on.astype(np.uint8), 1), cv2.DIST_L2, 5)[1:-1, 1:-1] / at_back[0, 0]

    beyond = cv2.morphologyEx(((alpha > 128) & (cover < 128)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    _, mark, stat, _ = cv2.connectedComponentsWithStats(beyond)
    beyond = np.isin(mark, [j for j in range(1, len(stat)) if stat[j, 4] > 400]).astype(np.uint8)          # 髮尾旁的碎點不算
    low = (np.arange(alpha.shape[0]) - at_back[1, 1]) / at_back[1, 0]               # 每一列在骨架上的高度
    rim = inside((alpha > 128) | (cover > 128)) < np.interp(low, [EAR[1] - 20, EAR[1] + 5], [TUCK, ears])[:, None]
    alone = cv2.distanceTransform(1 - beyond, cv2.DIST_L2, 5) / at_back[0, 0] < SEAM      # 後腦從前髮下面露出來的交界，外框要接得上
    drop = cv2.GaussianBlur((rim & (cover > 0) & ~alone).astype(np.float32), (0, 0), .8)
    pack.tiles[back['tile']] = (weight, fixed, np.where(cv2.dilate((rim & ~alone).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0, alpha * (1 - drop), alpha), slots)
