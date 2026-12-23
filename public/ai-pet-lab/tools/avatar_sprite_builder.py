"""Pack avatar frames into sprite sheets and measure head-turn smoothness.

Usage:
  python avatar_sprite_builder.py build FRAMES.json OUT_DIR [--pick PICK.json] [--size 400] [--cols 10]
  python avatar_sprite_builder.py smooth FRAMES.json OUT.json [--pick PICK.json]

FRAMES.json: {"left": ["frames/left_00.jpg", ...], "right": [...], ...}  (paths relative to the JSON)
PICK.json:   {"left": [0, 6, 10, 14, 18], ...}  keeps only these indices per set; sets not listed are dropped

build writes sheet.{jpg,webp,avif} and sprite.json (cell size, columns, per-set cell indices, byte sizes).
smooth writes, per set, the 1-SSIM between each consecutive pair of frames (grayscale, 128px).
"""
from __future__ import annotations

import argparse
import io
import json
import os
from dataclasses import asdict, dataclass

import numpy as np
from PIL import Image
from skimage.metrics import structural_similarity

ENCODERS = {
    "jpg": {"format": "JPEG", "quality": 80, "optimize": True, "progressive": True},
    "webp": {"format": "WEBP", "quality": 75, "method": 6},
    "avif": {"format": "AVIF", "quality": 50, "speed": 4},
}
SSIM_SIDE = 128


@dataclass(frozen=True)
class SetSmoothness:
    name: str
    frames: int
    step_mean: float
    step_max: float
    steps: tuple[float, ...]


def load_sets(frames_json: str, pick_json: str | None) -> dict[str, list[str]]:
    base = os.path.dirname(os.path.abspath(frames_json))
    with open(frames_json, encoding="utf-8") as fh:
        sets = json.load(fh)
    resolved = {name: [os.path.join(base, p) for p in paths] for name, paths in sets.items()}
    if not pick_json:
        return resolved
    with open(pick_json, encoding="utf-8") as fh:
        pick = json.load(fh)
    missing = [name for name in pick if name not in resolved]
    if missing:
        raise SystemExit(f"pick refers to unknown sets: {missing}")
    return {name: [resolved[name][i] for i in idx] for name, idx in pick.items()}


def unique_cells(sets: dict[str, list[str]]) -> tuple[list[str], dict[str, list[int]]]:
    cells: list[str] = []
    index: dict[str, int] = {}
    layout: dict[str, list[int]] = {}
    for name, paths in sets.items():
        layout[name] = []
        for path in paths:
            if path not in index:
                index[path] = len(cells)
                cells.append(path)
            layout[name].append(index[path])
    return cells, layout


def compose(cells: list[str], size: int, cols: int) -> Image.Image:
    rows = -(-len(cells) // cols)
    sheet = Image.new("RGB", (cols * size, rows * size), "black")
    for i, path in enumerate(cells):
        tile = Image.open(path).convert("RGB").resize((size, size), Image.LANCZOS)
        sheet.paste(tile, ((i % cols) * size, (i // cols) * size))
    return sheet


def encode(image: Image.Image, fmt: str) -> bytes:
    opts = dict(ENCODERS[fmt])
    buf = io.BytesIO()
    image.save(buf, opts.pop("format"), **opts)
    return buf.getvalue()


def build(args: argparse.Namespace) -> None:
    sets = load_sets(args.frames, args.pick)
    cells, layout = unique_cells(sets)
    sheet = compose(cells, args.size, args.cols)
    os.makedirs(args.out, exist_ok=True)
    sizes = {}
    for fmt in ENCODERS:
        data = encode(sheet, fmt)
        with open(os.path.join(args.out, f"sheet.{fmt}"), "wb") as fh:
            fh.write(data)
        sizes[fmt] = len(data)
    sprite = {
        "cell": args.size,
        "cols": args.cols,
        "cells": len(cells),
        "sheet_px": list(sheet.size),
        "decoded_rgba_bytes": sheet.size[0] * sheet.size[1] * 4,
        "bytes": sizes,
        "sets": layout,
    }
    with open(os.path.join(args.out, "sprite.json"), "w", encoding="utf-8") as fh:
        json.dump(sprite, fh, indent=1)
    print(json.dumps({k: v for k, v in sprite.items() if k != "sets"}))


def gray(path: str) -> np.ndarray:
    img = Image.open(path).convert("L").resize((SSIM_SIDE, SSIM_SIDE), Image.LANCZOS)
    return np.asarray(img, dtype=np.float64)


def measure_set(name: str, paths: list[str]) -> SetSmoothness:
    frames = [gray(p) for p in paths]
    steps = tuple(
        round(1.0 - structural_similarity(a, b, data_range=255.0), 4)
        for a, b in zip(frames, frames[1:])
    )
    if not steps:
        return SetSmoothness(name, len(frames), 0.0, 0.0, ())
    return SetSmoothness(name, len(frames), round(float(np.mean(steps)), 4), max(steps), steps)


def smooth(args: argparse.Namespace) -> None:
    sets = load_sets(args.frames, args.pick)
    results = [measure_set(name, paths) for name, paths in sets.items()]
    with open(args.out, "w", encoding="utf-8") as fh:
        json.dump([asdict(r) for r in results], fh, indent=1)
    print("set\tframes\tstep_mean\tstep_max")
    for r in results:
        print(f"{r.name}\t{r.frames}\t{r.step_mean}\t{r.step_max}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("build")
    b.add_argument("frames")
    b.add_argument("out")
    b.add_argument("--pick")
    b.add_argument("--size", type=int, default=400)
    b.add_argument("--cols", type=int, default=10)
    b.set_defaults(func=build)
    s = sub.add_parser("smooth")
    s.add_argument("frames")
    s.add_argument("out")
    s.add_argument("--pick")
    s.set_defaults(func=smooth)
    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
