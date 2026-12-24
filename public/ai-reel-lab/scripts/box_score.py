"""Does the car stay where the base clip has it? Red-pixel box of base and clip, intersection over union, mean over 9 frames.
Usage: python box_score.py <base.mp4> <out.json> <clip.mp4> [...]"""
import json, sys
from pathlib import Path
import cv2, numpy as np
def boxes(path):
    cap, out = cv2.VideoCapture(path), []
    while (r := cap.read())[0]:
        h = cv2.cvtColor(cv2.resize(r[1], (480, 832)), cv2.COLOR_BGR2HSV)
        m = (((h[..., 0] < 9) | (h[..., 0] > 168)) & (h[..., 1] > 130) & (h[..., 2] > 70)).astype(np.uint8)
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); n, _, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(m, np.ones((25, 25), np.uint8)))
        out.append(None if n < 2 else (lambda b: (b[0], b[1], b[0] + b[2], b[1] + b[3]))(st[1 + np.argmax(st[1:, 4])]))
    return [out[i] for i in np.linspace(0, len(out) - 1, 9).round().astype(int)]
def iou(a, b):
    if a is None or b is None: return 0.0
    w, h = min(a[2], b[2]) - max(a[0], b[0]), min(a[3], b[3]) - max(a[1], b[1]); i = max(w, 0) * max(h, 0)
    return i / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - i)
base = boxes(sys.argv[1]); rows = {Path(c).stem.replace("_00001_", ""): round(float(np.mean([iou(a, b) for a, b in zip(base, boxes(c))])), 3) for c in sys.argv[3:]}
Path(sys.argv[2]).write_text(json.dumps(rows, indent=1)); print(rows)
