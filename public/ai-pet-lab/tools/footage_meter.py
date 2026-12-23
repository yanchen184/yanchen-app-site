"""Measure how "phone-like" a clip looks: brightness, noise, shake, colour temperature.

Usage: python footage_meter.py out.json clip1.mp4 [clip2.mp4 ...]

Per clip (sampled every `--step` frames, frames resized to 360 px wide):
  luma_mean      mean Y (BT.601) 0-255
  noise_hf       std of (gray - GaussianBlur(gray, 5x5)), i.e. high-frequency energy
  shake_px       mean per-frame global translation from phase correlation, in px at 360 px width
  shake_jitter   std of the frame-to-frame translation vector length (handheld wobble vs smooth pan)
  cuts           frame pairs whose phase-correlation response < CUT_RESPONSE; excluded from shake
  cct_k          correlated colour temperature from mean sRGB via McCamy's formula
"""
from __future__ import annotations

import argparse
import json
import math
from dataclasses import asdict, dataclass
from pathlib import Path

import cv2
import numpy as np

WIDTH = 360
CUT_RESPONSE = 0.05


@dataclass(frozen=True)
class ClipStats:
    clip: str
    frames: int
    luma_mean: float
    noise_hf: float
    shake_px: float
    shake_jitter: float
    cuts: int
    cct_k: float


def srgb_to_linear(c: np.ndarray) -> np.ndarray:
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def mccamy_cct(rgb_mean: np.ndarray) -> float:
    r, g, b = srgb_to_linear(rgb_mean)
    x_ = 0.4124 * r + 0.3576 * g + 0.1805 * b
    y_ = 0.2126 * r + 0.7152 * g + 0.0722 * b
    z_ = 0.0193 * r + 0.1192 * g + 0.9505 * b
    s = x_ + y_ + z_
    if s <= 0:
        return float("nan")
    x, y = x_ / s, y_ / s
    n = (x - 0.3320) / (0.1858 - y)
    return float(449 * n**3 + 3525 * n**2 + 6823.3 * n + 5520.33)


def read_frames(path: Path, step: int) -> list[np.ndarray]:
    cap = cv2.VideoCapture(str(path))
    if not cap.isOpened():
        raise RuntimeError(f"cannot open {path}")
    frames, i = [], 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        if i % step == 0:
            h, w = frame.shape[:2]
            frames.append(cv2.resize(frame, (WIDTH, round(h * WIDTH / w)), interpolation=cv2.INTER_AREA))
        i += 1
    cap.release()
    if len(frames) < 2:
        raise RuntimeError(f"{path}: fewer than 2 frames")
    return frames


def measure(path: Path, step: int) -> ClipStats:
    frames = read_frames(path, step)
    grays = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY).astype(np.float32) for f in frames]
    luma = float(np.mean([g.mean() for g in grays]))
    noise = float(np.mean([np.std(g - cv2.GaussianBlur(g, (5, 5), 0)) for g in grays]))
    window = cv2.createHanningWindow(grays[0].shape[::-1], cv2.CV_32F)
    pairs = [cv2.phaseCorrelate(a, b, window) for a, b in zip(grays, grays[1:])]
    kept = [shift for shift, response in pairs if response >= CUT_RESPONSE]
    mags = np.array([math.hypot(dx, dy) for dx, dy in kept] or [0.0])
    rgb_mean = np.mean([f.reshape(-1, 3).mean(axis=0)[::-1] for f in frames], axis=0)
    return ClipStats(
        clip=path.name,
        frames=len(frames),
        luma_mean=round(luma, 2),
        noise_hf=round(noise, 3),
        shake_px=round(float(mags.mean()), 3),
        shake_jitter=round(float(mags.std()), 3),
        cuts=len(pairs) - len(kept),
        cct_k=round(mccamy_cct(rgb_mean)),
    )


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("clips", nargs="+")
    ap.add_argument("--step", type=int, default=1)
    args = ap.parse_args()
    rows = [asdict(measure(Path(c), args.step)) for c in args.clips]
    Path(args.out).write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")
    keys = list(rows[0])
    print("\t".join(keys))
    for r in rows:
        print("\t".join(str(r[k]) for k in keys))


if __name__ == "__main__":
    main()
