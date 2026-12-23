"""Measure how much a clip moves on its own, after the camera move is removed.

python subject_motion.py out.json a.mp4 b.mp4 ... [--step 6] [--width 270]

For frame pairs `step` frames apart: fit one similarity transform (pan, zoom, rotation) to tracked
corners, warp the first frame with it, then take dense optical flow between the warped and the second frame.
residual_px is the mean length of that flow; moving_share is the share of pixels that move more than 1 px.
Both are in pixels at the given width. Pairs that cross a hard cut (mean difference over 40) are skipped.
"""
import argparse
import json
from pathlib import Path

import cv2
import numpy as np


def grey_frames(path: str, width: int) -> list[np.ndarray]:
    cap = cv2.VideoCapture(path)
    frames = []
    while True:
        ok, frame = cap.read()
        if not ok:
            return frames
        height = round(frame.shape[0] * width / frame.shape[1])
        frames.append(cv2.cvtColor(cv2.resize(frame, (width, height), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY))


def residual_flow(a: np.ndarray, b: np.ndarray) -> np.ndarray | None:
    points = cv2.goodFeaturesToTrack(a, 400, 0.01, 7)
    if points is None:
        return None
    moved, status, _ = cv2.calcOpticalFlowPyrLK(a, b, points, None)
    good = status.ravel() == 1
    matrix, _ = cv2.estimateAffinePartial2D(points[good], moved[good], method=cv2.RANSAC, ransacReprojThreshold=1.0)
    if matrix is None:
        return None
    warped = cv2.warpAffine(a, matrix, (a.shape[1], a.shape[0]), borderMode=cv2.BORDER_REPLICATE)
    flow = cv2.calcOpticalFlowFarneback(warped, b, None, 0.5, 3, 21, 3, 5, 1.1, 0)
    return np.linalg.norm(flow, axis=2)


def measure(path: str, step: int, width: int) -> dict:
    frames = grey_frames(path, width)
    lengths = []
    for i in range(0, len(frames) - step, step):
        a, b = frames[i], frames[i + step]
        if np.abs(a.astype(float) - b).mean() > 40:
            continue
        flow = residual_flow(a, b)
        if flow is not None:
            lengths.append(flow)
    stack = np.array(lengths)
    return {"clip": Path(path).name, "pairs": len(lengths), "residual_px": round(float(stack.mean()), 3),
            "moving_share": round(float((stack > 1).mean()), 3)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("out")
    parser.add_argument("clips", nargs="+")
    parser.add_argument("--step", type=int, default=6)
    parser.add_argument("--width", type=int, default=270)
    args = parser.parse_args()
    results = [measure(clip, args.step, args.width) for clip in args.clips]
    Path(args.out).write_text(json.dumps(results, indent=1), encoding="utf-8")
    for row in results:
        print(row)
