"""Score how well generated dance clips follow the planned choreography.

Usage: python pose_score.py <joints.json> <out.json> <clip.mp4>:<move 1-6> [...]

MediaPipe finds 12 body joints per frame. Coordinates are centred on the hips and divided by the torso length, so the
position and size of the dancer do not matter. A joint counts as correct when it is within 0.35 torso lengths of the plan.
  pck_sync   same frame index as the plan
  pck_dtw    after dynamic time warping, so a dancer who does the right move at another tempo is not punished
  arm_range  vertical travel of the wrists (torso lengths) in the clip divided by the plan
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks.python import BaseOptions, vision

NAMES = ["l_shoulder", "l_elbow", "l_wrist", "r_shoulder", "r_elbow", "r_wrist", "l_hip", "l_knee", "l_ankle", "r_hip", "r_knee", "r_ankle"]
MP_FRONT = [12, 14, 16, 11, 13, 15, 24, 26, 28, 23, 25, 27]  # picture-left joints are the dancer's right side
ARMS = [1, 2, 4, 5]
THRESHOLD = 0.35
MODEL = Path(__file__).with_name("pose_landmarker_full.task")  # storage.googleapis.com/mediapipe-models/pose_landmarker


def normalise(p: np.ndarray) -> np.ndarray:
    hips, chest = (p[:, 6] + p[:, 9]) / 2, (p[:, 0] + p[:, 3]) / 2
    torso = np.nanmedian(np.linalg.norm(chest - hips, axis=1))
    return (p - hips[:, None]) / torso


def detect(path: str) -> np.ndarray:
    options = vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=str(MODEL)),
                                           running_mode=vision.RunningMode.VIDEO, min_pose_detection_confidence=0.4)
    cap, rows = cv2.VideoCapture(path), []
    with vision.PoseLandmarker.create_from_options(options) as model:
        while True:
            ok, frame = cap.read()
            if not ok:
                break
            h, w = frame.shape[:2]
            image = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
            found = model.detect_for_video(image, len(rows) * 40).pose_landmarks
            rows.append([[found[0][i].x * w, found[0][i].y * h] for i in MP_FRONT] if found else [[np.nan] * 2] * 12)
    return np.array(rows)


def dtw_pairs(cost: np.ndarray) -> list[tuple[int, int]]:
    n, m = cost.shape
    acc = np.full((n + 1, m + 1), np.inf)
    acc[0, 0] = 0
    for i in range(n):
        for j in range(m):
            acc[i + 1, j + 1] = cost[i, j] + min(acc[i, j], acc[i, j + 1], acc[i + 1, j])
    i, j, pairs = n, m, []
    while i and j:
        pairs.append((i - 1, j - 1))
        i, j = min(((i - 1, j - 1), (i - 1, j), (i, j - 1)), key=lambda s: acc[s])
    return pairs


def score(plan: np.ndarray, clip: np.ndarray) -> dict:
    seen = ~np.isnan(clip[:, 0, 0])
    if seen.sum() < 10:
        return {"detected": round(float(seen.mean()), 3), "pck_sync": 0.0, "pck_dtw": 0.0, "arms_dtw": 0.0, "arm_range": 0.0}
    a, b = normalise(plan), normalise(clip)
    n = min(len(a), len(b))
    sync = np.linalg.norm(a[:n] - b[:n], axis=2)
    dist = np.linalg.norm(a[:, None] - b[None, seen], axis=3)
    warped = np.array([dist[i, j] for i, j in dtw_pairs(dist.mean(axis=2))])
    travel = lambda q: np.mean([np.nanpercentile(q[:, k, 1], 95) - np.nanpercentile(q[:, k, 1], 5) for k in (2, 5)])
    return {"detected": round(float(seen.mean()), 3), "pck_sync": round(float((sync < THRESHOLD).mean()), 3),
            "pck_dtw": round(float((warped < THRESHOLD).mean()), 3), "arms_dtw": round(float((warped[:, ARMS] < THRESHOLD).mean()), 3),
            "arm_range": round(float(travel(b) / max(travel(a), 1e-6)), 2)}


def mirror(p: np.ndarray) -> np.ndarray:
    """The same dance seen in a mirror: flip x and swap left and right joints."""
    return p[:, [3, 4, 5, 0, 1, 2, 9, 10, 11, 6, 7, 8]] * np.array([-1.0, 1.0])


def main() -> None:
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    data = json.loads(Path(sys.argv[1]).read_text("utf-8"))
    order = [data["joints"].index(n) for n in NAMES]
    plans, results = list(data["moves"].items()), []
    for spec in sys.argv[3:]:
        path, move = spec.rsplit(":", 1)
        name, track = plans[int(move) - 1]
        plan, clip = np.array(track)[:, order], detect(path)
        flipped = score(plan, mirror(clip))["arms_dtw"]  # a dancer who uses the other arm still did the move
        straight = score(plan, clip)
        results.append({"clip": Path(path).stem, "move": name, **straight, "arms_best": max(straight["arms_dtw"], flipped)})
        print(results[-1], flush=True)
    Path(sys.argv[2]).write_text(json.dumps(results, indent=1), "utf-8")


if __name__ == "__main__":
    main()
