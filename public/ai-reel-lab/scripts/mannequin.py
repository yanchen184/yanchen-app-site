"""Render a coloured mannequin dancing six moves and save the joint positions of every frame.

Usage: python mannequin.py <out_dir> [--frames 49] [--fps 24]
Writes dance_1..6.mp4, dance_all.mp4 and joints.json (pixel coordinates, 480x832). Each move starts from the pose the
previous one ended on, so the six clips join without a jump.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import cv2
import numpy as np

W, H = 480, 832
JOINTS = ["head", "neck", "l_shoulder", "l_elbow", "l_wrist", "r_shoulder", "r_elbow", "r_wrist",
          "l_hip", "l_knee", "l_ankle", "r_hip", "r_knee", "r_ankle"]
# l_ = left side of the picture. Units: fraction of the picture width/height.
REST = {"head": (.50, .20), "neck": (.50, .285), "l_shoulder": (.405, .305), "l_elbow": (.36, .41), "l_wrist": (.35, .51),
        "r_shoulder": (.595, .305), "r_elbow": (.64, .41), "r_wrist": (.65, .51), "l_hip": (.44, .52), "l_knee": (.43, .69),
        "l_ankle": (.42, .86), "r_hip": (.56, .52), "r_knee": (.57, .69), "r_ankle": (.58, .86)}


def pose(shift: float = 0.0, drop: float = 0.0, **moves) -> np.ndarray:
    body = {**REST, **moves}
    fixed = {"l_ankle", "r_ankle"}
    return np.array([[x + (0 if n in fixed else shift), y + (0 if n in fixed else drop)] for n, (x, y) in body.items()])


KEYS = [  # one list of poses per move, evenly spaced in time
    ("hands_heart", [pose(), pose(l_elbow=(.33, .38), l_wrist=(.46, .37), r_elbow=(.67, .38), r_wrist=(.54, .37))]),
    ("arms_up_v", [pose(drop=.02), pose(l_elbow=(.29, .22), l_wrist=(.20, .12), r_elbow=(.71, .22), r_wrist=(.80, .12))]),
    ("side_sway", [pose(shift=-.06, l_elbow=(.28, .36), l_wrist=(.17, .33), r_elbow=(.70, .36), r_wrist=(.82, .33)),
                   pose(shift=.06, l_elbow=(.30, .36), l_wrist=(.18, .33), r_elbow=(.72, .36), r_wrist=(.83, .33))]),
    ("one_arm_up", [pose(l_elbow=(.31, .40), l_wrist=(.41, .49), r_elbow=(.68, .20), r_wrist=(.66, .08)),
                    pose(shift=.03, l_elbow=(.31, .40), l_wrist=(.41, .49), r_elbow=(.70, .21), r_wrist=(.74, .10))]),
    ("squat_wave", [pose(drop=.05, l_elbow=(.27, .33), l_wrist=(.24, .22), r_elbow=(.67, .43), r_wrist=(.80, .40),
                         l_knee=(.36, .70), r_knee=(.64, .70)),
                    pose(drop=.05, l_elbow=(.33, .43), l_wrist=(.20, .40), r_elbow=(.73, .33), r_wrist=(.76, .22),
                         l_knee=(.36, .70), r_knee=(.64, .70))]),
    ("finish", [pose(), pose(shift=-.02, l_elbow=(.29, .42), l_wrist=(.40, .50), r_elbow=(.68, .32), r_wrist=(.62, .21))]),
]
SKIN, HAIR, TOP, PANTS, SHOE = (150, 180, 225), (25, 22, 24), (140, 140, 140), (225, 232, 235), (245, 245, 245)


def limb(img: np.ndarray, a: np.ndarray, b: np.ndarray, r1: float, r2: float, color: tuple) -> None:
    """Tapered limb with a darker edge, so it reads as a round volume."""
    for scale, shade in ((1.0, .62), (.74, .85), (.42, 1.0)):
        for t in np.linspace(0, 1, 24):
            p, r = a + (b - a) * t, (r1 + (r2 - r1) * t) * scale
            cv2.circle(img, (int(p[0]), int(p[1])), max(int(r), 1), tuple(int(c * shade) for c in color), -1, cv2.LINE_AA)


def stage(frame: int) -> np.ndarray:
    y = np.linspace(0, 1, H)[:, None]
    img = np.zeros((H, W, 3), np.float32)
    img[..., 0], img[..., 1], img[..., 2] = 95 - 45 * y, 25 + 12 * y, 85 - 25 * y
    img[int(H * .80):] = np.array([88, 42, 78]) * (1 - .4 * np.linspace(0, 1, H - int(H * .80))[:, None, None])
    beams = np.zeros_like(img)
    for i, x in enumerate((60, 170, 310, 420)):
        sway = 40 * np.sin(frame / 14 + i)
        cv2.fillPoly(beams, [np.array([[x - 6, 0], [x + 6, 0], [x + sway + 60, 660], [x + sway - 60, 660]], np.int32)],
                     (150, 60, 170) if i % 2 else (190, 90, 60))
    return np.clip(img + cv2.GaussianBlur(beams, (0, 0), 18) * .45, 0, 255).astype(np.uint8)


def draw(p: np.ndarray, frame: int) -> np.ndarray:
    img, j = stage(frame), dict(zip(JOINTS, p))
    cv2.ellipse(img, (int((j["l_ankle"][0] + j["r_ankle"][0]) / 2), int(H * .885)), (110, 14), 0, 0, 360, (35, 14, 30), -1, cv2.LINE_AA)
    limb(img, j["head"] + (0, -6), j["neck"] + (0, 62), 40, 34, HAIR)
    for s in "lr":
        limb(img, j[f"{s}_hip"], j[f"{s}_knee"], 34, 31, PANTS)
        limb(img, j[f"{s}_knee"], j[f"{s}_ankle"], 31, 28, PANTS)
        limb(img, j[f"{s}_ankle"] + (0, 14), j[f"{s}_ankle"] + (-14 if s == "l" else 14, 22), 13, 11, SHOE)
    chest, hips = (j["l_shoulder"] + j["r_shoulder"]) / 2, (j["l_hip"] + j["r_hip"]) / 2
    limb(img, j["l_shoulder"] + (14, 8), j["r_shoulder"] + (-14, 8), 20, 20, TOP)
    limb(img, chest + (0, 26), hips + (0, -30), 44, 36, TOP)
    limb(img, hips + (-16, 0), hips + (16, 0), 34, 34, PANTS)
    limb(img, j["neck"] + (0, 8), j["neck"] + (0, -16), 14, 14, SKIN)
    for s in "lr":
        limb(img, j[f"{s}_shoulder"], j[f"{s}_elbow"], 15, 12, SKIN)
        limb(img, j[f"{s}_elbow"], j[f"{s}_wrist"], 12, 9, SKIN)
        limb(img, j[f"{s}_wrist"], j[f"{s}_wrist"] + (0, -4), 12, 11, SKIN)
    c = j["head"]
    cv2.ellipse(img, (int(c[0]), int(c[1])), (31, 40), 0, 0, 360, SKIN, -1, cv2.LINE_AA)
    cv2.ellipse(img, (int(c[0]), int(c[1]) - 20), (35, 27), 0, 180, 360, HAIR, -1, cv2.LINE_AA)
    for dx in (-12, 12):
        cv2.circle(img, (int(c[0]) + dx, int(c[1]) + 2), 4, (30, 25, 30), -1, cv2.LINE_AA)
    cv2.ellipse(img, (int(c[0]), int(c[1]) + 20), (8, 3), 0, 0, 180, (90, 80, 190), -1, cv2.LINE_AA)
    return img


def choreography(frames: int) -> list[tuple[str, np.ndarray]]:
    """Each move: travel to pose A by 1/4, pose B by 1/2, back to A by 3/4, B at the end."""
    out, last = [], KEYS[0][1][0]
    for name, (a, b) in KEYS:
        path, track = [last, a, b, a, b], []
        for f in range(frames):
            t = f / (frames - 1) * 4
            i = min(int(t), 3)
            u = t - i
            track.append(path[i] + (path[i + 1] - path[i]) * (u * u * (3 - 2 * u)))
        out.append((name, np.array(track) * (W, H)))
        last = b
    return out


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("out", type=Path)
    parser.add_argument("--frames", type=int, default=49)
    parser.add_argument("--fps", type=int, default=24)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    moves = choreography(args.frames)
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    full = cv2.VideoWriter(str(args.out / "dance_all.mp4"), fourcc, args.fps, (W, H))
    for n, (name, track) in enumerate(moves, 1):
        clip = cv2.VideoWriter(str(args.out / f"dance_{n}.mp4"), fourcc, args.fps, (W, H))
        for f, p in enumerate(track):
            img = draw(p, f + (n - 1) * args.frames)
            clip.write(img)
            full.write(img)
            if f == args.frames - 1:
                cv2.imwrite(str(args.out / f"dance_{n}_last.png"), img)
        clip.release()
    full.release()
    (args.out / "joints.json").write_text(json.dumps({"joints": JOINTS, "moves": {n: t.round(1).tolist() for n, t in moves}}), "utf-8")


if __name__ == "__main__":
    main()
