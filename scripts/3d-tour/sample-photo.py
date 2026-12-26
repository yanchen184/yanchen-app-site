"""產生一張隨機格局的平面圖「照片」和答案檔，用來練習與計時交付流程。

用法：python scripts/3d-tour/sample-photo.py <輸出資料夾>
種子取自系統亂數，讀圖的人事先不知道尺寸；答案寫在 truth.json，做完才打開對照。
"""

import json
import random
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np


def window(a: float, b: float, rng: random.Random) -> dict:
    size = round(min(b - a - 0.6, rng.choice([1.2, 1.5, 1.8, 2.1])), 2)
    start = round(rng.uniform(a + 0.3, b - 0.3 - size), 1)
    return {"from": start, "to": round(start + size, 2), "type": "window"}


def door(a: float, b: float, rng: random.Random, kind: str = "door", size: float = 0.9) -> dict:
    start = round(rng.uniform(a + 0.15, b - 0.15 - size), 1)
    return {"from": start, "to": round(start + size, 2), "type": kind}


def make_plan(rng: random.Random) -> dict:
    """一側是客餐廳，另一側由北到南排三或四間房；左右隨機。"""
    living = rng.choice([3.6, 3.9, 4.2, 4.5])
    side = rng.choice([2.9, 3.2, 3.5, 3.8])
    names = rng.choice([["主臥", "浴室", "次臥"], ["主臥", "次臥", "浴室", "廚房"], ["次臥", "浴室", "廚房", "主臥"]])
    depths = [rng.choice([1.7, 1.9, 2.1]) if n in ("浴室", "廚房") else rng.choice([2.7, 3.0, 3.3]) for n in names]
    width, depth = round(living + side, 2), round(sum(depths), 2)
    left = rng.random() < 0.5
    split = living if left else side
    x0, x1 = (split, width) if left else (0, split)
    outer = width if left else 0
    marks = [round(sum(depths[:i]), 2) for i in range(len(depths) + 1)]
    spans = list(zip(marks, marks[1:]))
    lx0, lx1 = (0, split) if left else (split, width)
    walls = [
        {"a": [0, 0], "b": [width, 0], "openings": sorted([window(lx0, lx1, rng), window(x0, x1, rng)], key=lambda o: o["from"])},
        {"a": [0, depth], "b": [width, depth], "openings": [door(lx0, lx1, rng, "entry", 1.0)]},
        {"a": [outer, 0], "b": [outer, depth], "openings": [window(a, b, rng) for a, b in spans[1:]]},
        {"a": [width - outer, 0], "b": [width - outer, depth], "openings": [window(1.0, depth - 1.0, rng)]},
        {"a": [split, 0], "b": [split, depth], "openings": [door(a, b, rng) for a, b in spans]},
        *[{"a": [x0, z], "b": [x1, z]} for z in marks[1:-1]],
    ]
    rooms = [{"id": "living", "name": "客餐廳", "rect": [lx0, 0, lx1, depth], "floor": "main"}]
    rooms += [{"id": f"r{i}", "name": n, "rect": [x0, a, x1, b], "floor": "tile" if n in ("浴室", "廚房") else "bed"} for i, (n, (a, b)) in enumerate(zip(names, spans))]
    return {"title": "練習圖", "size": [width, depth], "wallHeight": 2.8, "start": {"x": 0, "z": 0, "yaw": 0}, "walls": walls, "rooms": rooms, "furniture": []}


def photograph(flat: np.ndarray, rng: random.Random) -> np.ndarray:
    """加上透視歪斜、光線不均、雜訊和 JPEG 壓縮，像手機拍的紙本。"""
    h, w = flat.shape[:2]
    pad = 90
    canvas = np.full((h + pad * 2, w + pad * 2, 3), (92, 112, 134), np.uint8)
    jitter = lambda: rng.uniform(-48, 48)
    target = np.float32([[pad + jitter(), pad + jitter()], [pad + w + jitter(), pad + jitter()], [pad + w + jitter(), pad + h + jitter()], [pad + jitter(), pad + h + jitter()]])
    matrix = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), target)
    cv2.warpPerspective(flat, matrix, (canvas.shape[1], canvas.shape[0]), dst=canvas, borderMode=cv2.BORDER_TRANSPARENT)
    ys, xs = np.mgrid[0 : canvas.shape[0], 0 : canvas.shape[1]]
    light = 0.74 + 0.26 * (xs / canvas.shape[1] * 0.6 + (1 - ys / canvas.shape[0]) * 0.4)
    noise = np.random.default_rng(rng.randrange(2**32)).normal(0, 5, canvas.shape)
    photo = np.clip(cv2.GaussianBlur(canvas, (3, 3), 0) * light[..., None] + noise, 0, 255).astype(np.uint8)
    return cv2.imdecode(cv2.imencode(".jpg", photo, [cv2.IMWRITE_JPEG_QUALITY, 72])[1], cv2.IMREAD_COLOR)


def main() -> None:
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    rng = random.Random(random.SystemRandom().randrange(2**32))
    truth, flat = out / "truth.json", out / "flat.png"
    truth.write_text(json.dumps(make_plan(rng), ensure_ascii=False), encoding="utf-8")
    subprocess.run(["node", "scripts/3d-tour/plan-svg.ts", str(truth), str(flat)], check=True, stdout=subprocess.DEVNULL)
    image = cv2.imdecode(np.fromfile(flat, np.uint8), cv2.IMREAD_COLOR)
    cv2.imencode(".jpg", photograph(image, rng))[1].tofile(out / "photo.jpg")
    flat.unlink()
    print(out / "photo.jpg")


if __name__ == "__main__":
    main()
