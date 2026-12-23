"""替影片補上手持晃動。

用法：python add_handshake.py in.mp4 out.mp4 [--px 3.0] [--seed 1]
--px 是要額外加上的「每格平均位移」（像素，以輸入解析度計）。
位移路徑由 0.6–5 Hz 的正弦波疊加而成，畫面先放大再裁切，避免露出黑邊。需要 opencv-python、numpy、ffmpeg。
"""
import argparse
import subprocess

import cv2
import numpy as np


def shake_path(frames: int, fps: float, px: float, seed: int) -> np.ndarray:
    """回傳 (frames, 2) 的位移，每格平均移動量等於 px。"""
    rng = np.random.default_rng(seed)
    t = np.arange(frames) / fps
    freqs = np.array([0.6, 1.1, 1.9, 3.1, 5.0])
    amps = 1 / freqs
    path = np.stack(
        [sum(a * np.sin(2 * np.pi * f * t + rng.uniform(0, 2 * np.pi)) for f, a in zip(freqs, amps)) for _ in range(2)],
        axis=1,
    )
    path = path - path.mean(axis=0)
    step = np.linalg.norm(np.diff(path, axis=0), axis=1).mean()
    return path * (px / step)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--px", type=float, default=3.0)
    ap.add_argument("--seed", type=int, default=1)
    a = ap.parse_args()
    cap = cv2.VideoCapture(a.src)
    fps = cap.get(cv2.CAP_PROP_FPS)
    frames = []
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        frames.append(frame)
    if len(frames) < 2:
        raise SystemExit(f"讀不到影片：{a.src}")
    h, w = frames[0].shape[:2]
    path = shake_path(len(frames), fps, a.px, a.seed)
    margin = np.abs(path).max(axis=0) + 1
    zoom = 1 + 2 * max(margin[0] / w, margin[1] / h)
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(fps),
         "-i", "-", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", a.dst],
        stdin=subprocess.PIPE,
    )
    for frame, (dx, dy) in zip(frames, path):
        m = np.float32([[zoom, 0, (1 - zoom) * w / 2 + dx], [0, zoom, (1 - zoom) * h / 2 + dy]])
        enc.stdin.write(cv2.warpAffine(frame, m, (w, h), flags=cv2.INTER_CUBIC).tobytes())
    enc.stdin.close()
    if enc.wait():
        raise SystemExit("ffmpeg 編碼失敗")
    print(f"{a.dst} zoom={zoom:.3f} max_offset={margin.max():.1f}px")


if __name__ == "__main__":
    main()
