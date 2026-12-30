"""產生換裝頁的零件，輸出到 public/images/dressup/parts/。
用法：python build.py               全部重做
      python build.py hat eyes-cat  只做名字相符的

每個零件是「骨架網格＋權重圖」。圖的上半張 RGB 是三個換色欄位各佔幾成（存 120 倍），下半張是不隨換色改變的顏色（描線、反光、襪子）；
網頁把「欄位的顏色 × 成數＋固定的顏色」加起來就是成品。同一張圖畫兩次：欄位塗標記色一次、全塗黑一次，相減就是權重。
衣服、褲子、鞋、手腳走 kit/ 的換皮流程；頭部零件直接畫、直接建網格。lifted/ 是從原創角色取出來的圖層，沒有重建腳本。"""
import json
import os
import runpy
import shutil
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

os.environ |= {'OMP_NUM_THREADS': '1', 'OPENBLAS_NUM_THREADS': '1'}      # 已經開了多個行程，每個只用一條執行緒
import cv2  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

cv2.setNumThreads(1)

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
sys.path[:0] = [str(HERE), str(HERE / 'kit')]
import cloth  # noqa: E402, F401  先載入，shoe.py 與 limb.py 互相引用
import art_head as H  # noqa: E402
import art_wear as W  # noqa: E402
import catalog as C  # noqa: E402
import draw  # noqa: E402
import rig as R  # noqa: E402
import wardrobe  # noqa: E402
from gather import Pack, add, bounds, keep, plain, tuck  # noqa: E402
from hairstyle import STYLES  # noqa: E402
from parts import PARTS  # noqa: E402

OUT, KEY, INK, PX = REPO / 'public/images/dressup/parts', 120, 12, 1.5
RED, GREEN, BLUE, NONE = (KEY, 0, 0), (0, KEY, 0), (0, 0, KEY), (0, 0, 0)
SKIN = (251, 217, 180)
LEGS = ('side_F', 'pelvis', 'side_N', 'gusset', 'leg_L', 'leg_R')
JOINTS = {b['name']: (b['x'], b['y']) for b in json.loads(R.BASE.read_text(encoding='utf8'))['bones']}
NAMES = list(JOINTS)
DEPTH = {'face': .85, 'ears': .4, 'mouth': .9, 'mouth_open': .9, 'iris': .9, 'lash_L': .9, 'lash_R': .9, 'shut_L': .9, 'shut_R': .9, 'brow': .94, 'hair_front': .95, 'hair_back': .95, 'hat': .95, 'hat_back': .95, 'glasses': .9, 'temples': .55}
MORE = {'mouth': {'hide': 'open'}, 'mouth_open': {'show': 'open'}, 'iris': {'hide': 'happy', 'look': 1, 'eye': {'y': 415, 'min': 0}},
        **{f'lash_{s}': {'way': s, 'lid': 'open', 'eye': {'y': 415, 'min': .8, 'drop': 1, 'fall': 13}} for s in 'LR'}, **{f'shut_{s}': {'way': s, 'lid': 'shut', 'eye': {'y': 415, 'min': .55, 'drop': 1}} for s in 'LR'},
        'hair_front': {'cast': [0, 12, .2], 'flow': [['hair', 330, 464]]}, 'hair_back': {'flow': [['hair', 330, 464]]}, 'hat': {'cast': [0, 10, .2]}}


def palette(*keys: str, black: bool = False) -> dict:
    """欄位照順序塗上標記色；blush 與 lift 是疊在底色上的固定顏色"""
    tones = {k: NONE if black else c for k, c in zip(keys, (RED, GREEN, BLUE)) if k}
    return {**tones, 'blush': (22, 0, 0) if black or 'skin' not in tones else (22, 0, 0) if tones['skin'] == NONE else tuple(np.array(tones['skin']) * .9 + (22, 0, 0)), 'lift': (90, 90, 90)}


def ellipsoid(x: np.ndarray, y: np.ndarray, z: float, hat: bool = False) -> list:
    """頭的深度。帽飾超出頭頂，深度平滑收到底，轉頭時邊緣才不會折起來"""
    (cx, cy), (rx, ry) = C.HEAD_FRAME
    deep = 1 - .62 * (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)
    deep = (deep + np.sqrt(deep ** 2 + .16)) / 2 if hat else np.clip(deep, .1, 1)
    return (rx * z * np.sqrt(deep)).round(1).tolist()


def head_part(art: object, keys: tuple, **extra: object) -> Pack:
    """art(調色盤) → {部件: 圖層}，收成跟著頭的零件。keys 對應權重圖的紅、綠、藍"""
    full, dark, pack = art(palette(*keys)), art(palette(*keys, black=True)), Pack()
    for name, layer in full.items():
        a, b = layer.done(), dark[name].done()
        ys, xs = np.nonzero(a[..., 3] > 2)
        x0, y0, x1, y1 = (max(int(xs.min()) - 6, 0), max(int(ys.min()) - 6, 0), xs.max() + 7, ys.max() + 7)
        a, b = a[y0:y1, x0:x1], b[y0:y1, x0:x1]
        small = cv2.resize(a[..., 3], None, fx=1 / PX, fy=1 / PX, interpolation=cv2.INTER_AREA)
        pts, tris = R.triangulate(small, {'temples': 30, 'glasses': 24}.get(name, 34))
        x, y = pts[:, 0] + layer.box[0] + x0 / PX, pts[:, 1] + layer.box[1] + y0 / PX
        weight = np.clip(a[..., :3].astype(float) - b[..., :3], 0, None) / KEY
        tile = pack.tile(name, np.where(weight < .012, 0, weight), b[..., :3].astype(float), a[..., 3], [k or None for k in (*keys, None, None, None)][:3])
        bones, w, spec = [0] * len(x) * 2, [1.0] * len(x), next((p for p in PARTS if p['name'] == name), None)
        names = ['head']
        if name in ('hair_front', 'hair_back'):
            on = a[..., 3] > 40
            rows, cols = np.nonzero(on)
            frame = (0, layer.box[1] + (y0 + rows.min()) / PX, 0, layer.box[1] + (y0 + rows.max()) / PX)
            p, q, k = R.weigh(spec, frame, JOINTS, {n: i for i, n in enumerate(NAMES)}, x, y)
            used = sorted({*p.tolist(), *q.tolist()})
            names, bones, w = [NAMES[i] for i in used], np.stack([[used.index(i) for i in p], [used.index(i) for i in q]], 1).ravel().tolist(), k.round(4).tolist()
        chest = name == 'gaiter'
        z = (166 * .5 * np.sqrt(np.clip(1 - ((x - 661) / 166) ** 2, 0, 1))).round(1).tolist() if chest else ellipsoid(x, y, DEPTH[name], name in ('hat', 'hat_back'))
        mesh = {'name': name, 'part': 'body' if chest else 'head', 'zone': 'belly' if chest else 'head', 'soft': 0 if chest else .35, 'xy': np.stack([x, y], 1).round(1).ravel().tolist(), 'uv': (pts * PX).round(2).ravel().tolist(),
                'z': z, 'bones': bones, 'names': ['chest'] if chest else names, 'w': w, 'tris': tris.ravel().tolist(), 'tile': tile, **MORE.get(name, {})}
        if name == 'temples':                                                  # 鏡腳拆成兩支，側轉時遠側那支收起來
            left = np.array(mesh['xy'][::2])[tris].mean(1) < draw.MID
            pack.meshes += [{**mesh, 'name': f'temple_{s}', 'temple': s, 'tris': tris[on].ravel().tolist()} for s, on in (('L', left), ('R', ~left))]
        else:
            pack.meshes.append(mesh)
    return pack


def head_jobs() -> dict:
    """頭部與脖子的零件：檔名 → 怎麼做"""
    def hair(k: str) -> object:
        def make() -> tuple:
            pack = head_part(lambda p: draw.hair(STYLES[k], p['hair'], PX), ('hair',))
            pack.meshes.sort(key=lambda m: m['name'] != 'hair_back')
            tuck(pack, 0)
            return pack, {'ears': STYLES[k]['ears'], 'rise': C.RISE[k]}
        return make
    simple = lambda art, keys, **extra: lambda: (head_part(art, keys), extra)
    mouth = lambda k: {'mouth': {'y': 481.0, 'smile': k != 'pout', 'gape': .65}}
    return {
        **{f'hair-{k}': hair(k) for k in STYLES},
        'face': simple(lambda p: H.face(p, PX), (None, None, 'skin')), 'ears': simple(lambda p: H.ears(p, PX), (None, None, 'skin')),
        **{f'eyes-{k}': simple(lambda p, k=k: H.eyes(k, p, PX), ('eye',)) for k in C.EYES},
        **{f'brows-{k}': simple(lambda p, k=k: H.brows(k, p, PX), ()) for k in C.BROWS},
        **{f'mouth-{k}': simple(lambda p, k=k: H.mouths(k, p, PX), (), **mouth(k)) for k in C.MOUTHS},
        **{f'hat-{k}': simple(lambda p, k=k: H.HAT_ART[k](p, PX), ('hat', 'hat2'), **({'cut': H.HAT_CUT[k]} if k in H.HAT_CUT else {'rise': True} if k == 'ears' else {})) for k in C.HATS},
        **{f'glasses-{k}': simple(lambda p, k=k: H.glasses(k, p, PX), ('glasses',)) for k in C.GLASSES},
        **{f'scarf-{k}': simple(lambda p, k=k: H.NECK_ART[k](p, PX), ('scarf', 'dots') if k == 'bandana' else ('scarf',)) for k in H.NECK_ART},
    }


def make_head(name: str) -> None:
    pack, extra = head_jobs()[name]()
    pack.save(name, **extra)


# ---- 衣服、褲子、鞋、手腳 ----

def spec(top: str, bottom: str, shoe: str, black: bool, skin: tuple | None = None) -> dict:
    t, p, s, b = C.TOPS[top], C.BOTTOMS[bottom], C.SHOES[shoe], C.BODY
    r, g, u = (NONE,) * 3 if black else (RED, GREEN, BLUE)
    build = {**b['build'], 'short_end': p['end']}
    ease, sleeve = t.get('ease', {}), 13 if t['arm']['kind'] == 'knit' else 12
    d = {**t['draw'], 'cloth': r, 'main': g, 'inner': u, 'shorts': r, 'skin': skin or u, 'build': build, 'shoe': {'color': r, 'accent': g, 'toe': r, 'tongue': r, 'lace': r, 'sole': u}, 'arm': {**b['arm'], **t['arm'], 'sleeve': b['arm']['arm'] + sleeve}, 'leg': b['leg'], 'short_seam': True,
         **({'trousers': p['trousers']} if 'trousers' in p else {})}
    skirt = wardrobe.skirt_shape(build) if p.get('skirt') else None
    return {'draw': d, 'ease': ease, 'smile': True, 'lossless': True, 'head_frame': C.HEAD_FRAME, 'gusset': True, 'side_leg': {'split': 665, 'front': [440, 890]}, 'short_sleeve': t['arm']['hem'],
            'neck': {'x': [661 - build['neck'], 661 + build['neck']], 'y': 530, 'joint': [661 + build['chest'] + ease.get('chest', 0) - 16, 567]},
            'low_shoe': {**s['side'], 'color': r, 'accent': g, 'lace': r, 'sole': u, 'sock': W.WHITE}, **({'skirt': skirt} if skirt else {})}


def layers(d: dict, folder: Path, bottom: str, shoe: str) -> None:
    s, black = d['draw'], d['draw']['cloth'] == NONE
    dressed = {**s, 'build': {k: v + d['ease'].get(k, 0) if isinstance(v, (int, float)) else v for k, v in s['build'].items()}}
    top = wardrobe.knit(dressed) if s['top'] == 'knit' else {'torso': W.garment(dressed, lambda c: None).image()} if s['top'] == 'plain' else W.FRONT_TOPS[s['top']](dressed)
    head = palette('hair', None, 'skin', black=black)
    stub = {k: v.image() for k, v in {**draw.hair(STYLES['curtain'], head['hair'], 1), **H.face(head, 1), **H.eyes('round', {**head, 'eye': NONE}, 1), **H.mouths('smile', head, 1)}.items()}
    parts = {**{k: v for k, v in stub.items() if k in ('hair_front', 'hair_back', 'face', 'iris', 'mouth')}, 'throat': draw.throat(s), **top, 'pants': wardrobe.trousers(s) if 'trousers' in s else draw.shorts(s),
             'shoes': wardrobe.boots(s) if shoe == 'boots' else W.pair(s, W.FRONT_SHOES[shoe])}
    if C.BOTTOMS[bottom].get('skirt'):
        parts['skirt'] = W.flare(s) if C.BOTTOMS[bottom]['skirt'] == 'flare' else wardrobe.skirt(s)
    for side in 'LR':
        parts[f'arm_{side}'] = np.array(Image.open(REPO / f'tools/mascot/skin/template/parts/arm_{side}.png'))
    for name, im in parts.items():
        Image.fromarray(im).save(folder / f'{name}.png', compress_level=1)


def run(d: dict, work: Path, bottom: str, shoe: str) -> tuple:
    """走一次換皮流程，回傳骨架、圖集、皺褶圖層的間隔與層數"""
    shutil.rmtree(work, ignore_errors=True)
    (work / 'parts').mkdir(parents=True)
    build = d['draw']['build']
    done = {**d, 'draw': {**d['draw'], 'build': {**build, 'chest': build['chest'] + d['ease'].get('chest', 0)}}}      # 腋下的位置跟著上衣
    (work / 'skin.json').write_text(json.dumps(done, default=lambda v: v.tolist() if hasattr(v, 'tolist') else float(v)), encoding='utf8')
    layers(d, work / 'parts', bottom, shoe)
    R.build(work, work / 'parts', work / 'base')
    argv, sys.argv = sys.argv, ['build2d.py', str(work / 'base'), str(work), str(work / 'out'), str(work / 'skin.json')]
    try:
        made = runpy.run_path(str(HERE / 'kit/build2d.py'))
    finally:
        sys.argv = argv
    return json.loads((work / 'out/rig.json').read_text(encoding='utf8')), np.array(made['sheet']), made['LAYER'], len(made['FOLDS'])


def make_wear(i: int) -> None:
    """第 i 組上衣、下身、鞋，一次做完"""
    top, bottom, shoe = (list(g)[i % len(g)] for g in (C.TOPS, C.BOTTOMS, C.SHOES))
    work = Path(tempfile.gettempdir()) / 'dressup' / str(i)
    (rig, key, fold, folds), (_, black, *_) = (run(spec(top, bottom, shoe, dark), work / str(dark), bottom, shoe) for dark in (False, True))
    if i < len(C.TOPS):
        pack = Pack()
        slots = lambda n: [c[0] for c in C.TOPS[top]['colors']][n:n + 1] or [None]
        add(pack, ('torso', 'collar_back', 'neckline'), rig, key, black, [*slots(0), *slots(1), *slots(2)])
        add(pack, tuple(m['name'] for m in rig['meshes'] if m['name'].startswith('arm_')), rig, key, black, ['cloth', *slots(1), 'skin'], fold * folds)
        pack.save(f'top-{top}', limb=rig['limb'], short=C.TOPS[top]['arm'].items() >= C.SHORT.items())
    if i < len(C.BOTTOMS):
        pack, half, x = Pack(), C.BODY['leg']['thigh'] + 6, C.BODY['build']['stance']
        add(pack, ('skirt',) if 'skirt' in rig else LEGS, rig, key, black, ['shorts', 'cuff' if len(C.BOTTOMS[bottom]['colors']) > 1 else None, None])
        legs = {'front': {'x': {'L': 665 - x, 'R': 665 + x}, 'y': 880, 'half': half}, 'side': {'x': {'N': 661, 'F': 669}, 'y': 872, 'half': C.BODY['leg']['shorts'] + 3}}
        pack.save(f'bottom-{bottom}', **({'skirt': {**rig['skirt'], 'legs': legs}} if 'skirt' in rig else {}))
    if i < len(C.SHOES):
        pack = Pack()
        add(pack, ('sneaker_F', 'sneaker_N', 'shoe_L', 'shoe_R'), rig, key, black, [c and c[0] for c in C.SHOES[shoe]['colors']])
        pack.save(f'shoe-{shoe}', sole=rig['sole'])
    if i == 0:
        make_body(rig, key, black, work, top, bottom, shoe)


def make_body(rig: dict, key: np.ndarray, black: np.ndarray, work: Path, top: str, bottom: str, shoe: str) -> None:
    pack = Pack()
    add(pack, ('throat', 'shin_F', 'shin_N', 'shank_L', 'shank_R'), rig, key, black, [None, None, 'skin'])
    _, art, *_ = run(spec(top, bottom, shoe, False, SKIN), work / 'hands', bottom, shoe)
    size = (art.shape[1], art.shape[0])
    for m in rig['meshes']:
        if m['name'].startswith('hand_'):
            if 'copy' in m:
                pack.meshes.append(m)
                continue
            x0, y0, x1, y1 = box = bounds(m, size)
            tile = art[y0:y1, x0:x1]
            w, f = plain(tile[..., :3], np.array(SKIN, float))
            pack.meshes.append(keep(m, rig, box, size, pack.tile(f'{x0},{y0},{x1},{y1}', w, f, tile[..., 3], ['skin', None, None])))
    whole = {k: v for k, v in rig.items() if k not in ('meshes', 'bones', 'limb', 'neck', 'sole', 'warm', 'skirt', 'atlas', 'mouth')}
    pack.save('body', bones=rig['bones'], neck=rig['neck'], frame=whole)
    pack = Pack()
    add(pack, ('ask', 'gasp', 'zzz', 'zzz2', 'zzz3'), rig, key, black, [None] * 3)
    pack.save('signs')


def make(job: object) -> None:
    make_wear(job) if isinstance(job, int) else make_head(job)


def main() -> None:
    sys.stdout.reconfigure(encoding='utf8')
    only = sys.argv[1:]
    wanted = lambda name: not only or any(o in name for o in only)
    OUT.mkdir(parents=True, exist_ok=True)
    wear = [i for i in range(len(C.TOPS)) if any(wanted(n) for n in (f'top-{list(C.TOPS)[i]}', *((f'bottom-{list(C.BOTTOMS)[i]}',) if i < len(C.BOTTOMS) else ()), *((f'shoe-{list(C.SHOES)[i]}',) if i < len(C.SHOES) else ()), *(('body', 'signs') if i == 0 else ())))]
    with ProcessPoolExecutor(14) as pool:
        for done in [pool.submit(make, j) for j in [*wear, *(n for n in head_jobs() if wanted(n))]]:
            done.result()
    if not only or 'lifted' in only:
        for f in (HERE / 'lifted').glob('*.json'):
            Pack.shrink(f.stem, HERE / 'lifted')
    (REPO / 'src/data/dressup.json').write_text(json.dumps(C.listing(), ensure_ascii=False, indent=1), encoding='utf8', newline='\n')
    files = list(OUT.glob('*.*'))
    print(len(list(OUT.glob('*.webp'))), '個零件', sum(f.stat().st_size for f in files) // 1024, 'KB')


if __name__ == '__main__':
    main()
