"""Draw the planned choreography as OpenPose skeleton videos. Usage: python skeleton.py <joints.json> <out_dir>"""
import json, sys
from pathlib import Path
import cv2, numpy as np
data = json.loads(Path(sys.argv[1]).read_text("utf-8")); out = Path(sys.argv[2]); J = data["joints"]; W, H = 480, 832
# OpenPose order; the dancer's right side is on the left of the picture
ORDER = ["nose", "neck", "l_shoulder", "l_elbow", "l_wrist", "r_shoulder", "r_elbow", "r_wrist", "l_hip", "l_knee", "l_ankle", "r_hip", "r_knee", "r_ankle", "eye1", "eye2", "ear1", "ear2"]
LIMBS = [(1, 2), (1, 5), (2, 3), (3, 4), (5, 6), (6, 7), (1, 8), (8, 9), (9, 10), (1, 11), (11, 12), (12, 13), (1, 0), (0, 14), (14, 16), (0, 15), (15, 17)]
RGB = [(255, 0, 0), (255, 85, 0), (255, 170, 0), (255, 255, 0), (170, 255, 0), (85, 255, 0), (0, 255, 0), (0, 255, 85), (0, 255, 170), (0, 255, 255), (0, 170, 255), (0, 85, 255), (0, 0, 255), (85, 0, 255), (170, 0, 255), (255, 0, 255), (255, 0, 170), (255, 0, 85)]
for m, (name, track) in enumerate(data["moves"].items(), 1):
    video = cv2.VideoWriter(str(out / f"pose_{m}.mp4"), cv2.VideoWriter_fourcc(*"mp4v"), 24, (W, H))
    for frame in track:
        p = dict(zip(J, map(np.array, frame))); h = p["head"]
        p |= {"nose": h + (0, 8), "eye1": h + (-11, -2), "eye2": h + (11, -2), "ear1": h + (-27, 4), "ear2": h + (27, 4)}
        pts, img = [p[n] for n in ORDER], np.zeros((H, W, 3), np.uint8)
        for (a, b), c in zip(LIMBS, RGB):
            mid, d = (pts[a] + pts[b]) / 2, pts[b] - pts[a]
            poly = cv2.ellipse2Poly((int(mid[0]), int(mid[1])), (int(np.hypot(*d) / 2), 4), int(np.degrees(np.arctan2(d[1], d[0]))), 0, 360, 1)
            cv2.fillConvexPoly(img, poly, tuple(int(v * .6) for v in c[::-1]))
        for q, c in zip(pts, RGB):
            cv2.circle(img, (int(q[0]), int(q[1])), 4, c[::-1], -1)
        video.write(img)
    video.release()
