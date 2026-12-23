"""Check whether a generated "pour" shot actually pours: track yellow kernel pixels and their vertical motion.

Usage: python pour_meter.py out.json sheet_dir clip1.mp4 [clip2.mp4 ...]

Per clip (frames resized to 240 px wide):
  motion          mean absolute gray difference between consecutive frames, 0-255
  yellow_frac     mean share of pixels classified as yellow kernels (OpenCV HSV hue 20-35, S>=110, V>=110)
  yellow_dy       mean vertical Farneback flow over yellow pixels, px per frame at 240 px width; > 0 means moving down
  yellow_dy_rel   yellow_dy minus the median vertical flow of the whole frame (removes camera and bucket drift)
  down_share      share of frame pairs where yellow pixels move down by more than DOWN_PX relative to the frame
  column_span     mean share of frame rows holding at least COLUMN_PX yellow pixels (a falling stream spans many rows)
  yellow_trend    yellow_frac in the last quarter minus the first quarter
Also writes <sheet_dir>/<clip stem>.jpg: 6 evenly spaced frames side by side, for manual labelling.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import cv2
import numpy as np

WIDTH = 240
DOWN_PX = 0.3
SHEET_FRAMES = 6
COLUMN_PX = 3


def yellow_mask(bgr: np.ndarray) -> np.ndarray:
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    return cv2.inRange(hsv, (20, 110, 110), (35, 255, 255)) > 0


def read_frames(path: Path) -> list[np.ndarray]:
    cap = cv2.VideoCapture(str(path))
    frames = []
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        h = round(frame.shape[0] * WIDTH / frame.shape[1])
        frames.append(cv2.resize(frame, (WIDTH, h), interpolation=cv2.INTER_AREA))
    cap.release()
    if len(frames) < 2:
        raise ValueError(f"{path}: fewer than 2 frames")
    return frames


def measure(path: Path) -> dict:
    frames = read_frames(path)
    grays = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in frames]
    masks = [yellow_mask(f) for f in frames]
    motion, dys, rels, down = [], [], [], 0
    for i in range(1, len(frames)):
        motion.append(float(np.mean(cv2.absdiff(grays[i], grays[i - 1]))))
        m = masks[i - 1]
        if m.sum() < 30:
            dys.append(0.0)
            rels.append(0.0)
            continue
        flow = cv2.calcOpticalFlowFarneback(grays[i - 1], grays[i], None, 0.5, 3, 15, 3, 5, 1.2, 0)
        dy = float(np.mean(flow[..., 1][m]))
        rel = dy - float(np.median(flow[..., 1]))
        dys.append(dy)
        rels.append(rel)
        down += rel > DOWN_PX
    fracs = [float(m.mean()) for m in masks]
    spans = [float(np.mean(m.sum(axis=1) >= COLUMN_PX)) for m in masks]
    q = max(1, len(fracs) // 4)
    return {
        "clip": path.name,
        "frames": len(frames),
        "motion": round(float(np.mean(motion)), 2),
        "yellow_frac": round(float(np.mean(fracs)), 4),
        "yellow_dy": round(float(np.mean(dys)), 3),
        "yellow_dy_rel": round(float(np.mean(rels)), 3),
        "down_share": round(down / (len(frames) - 1), 3),
        "column_span": round(float(np.mean(spans)), 3),
        "yellow_trend": round(float(np.mean(fracs[-q:]) - np.mean(fracs[:q])), 4),
    }


def contact_sheet(path: Path, out: Path) -> None:
    frames = read_frames(path)
    idx = np.linspace(0, len(frames) - 1, SHEET_FRAMES).round().astype(int)
    tiles = []
    for i in idx:
        tile = frames[i].copy()
        cv2.putText(tile, f"f{i}", (6, 20), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
        tiles.append(tile)
    out.parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(out), np.hstack(tiles), [cv2.IMWRITE_JPEG_QUALITY, 82])


def main() -> None:
    out_json, sheet_dir, clips = Path(sys.argv[1]), Path(sys.argv[2]), [Path(p) for p in sys.argv[3:]]
    rows = []
    for clip in clips:
        rows.append(measure(clip))
        contact_sheet(clip, sheet_dir / f"{clip.stem}.jpg")
    out_json.write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")
    for r in rows:
        print(r)


if __name__ == "__main__":
    main()
