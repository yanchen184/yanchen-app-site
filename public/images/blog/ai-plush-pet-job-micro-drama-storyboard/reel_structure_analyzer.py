"""短影音結構分析：影片檔 → 鏡頭表、節奏統計、縮圖條。只用 CPU。

用法：python reel_structure_analyzer.py OUT_DIR VIDEO [VIDEO ...]
輸出：OUT_DIR/summary.csv、OUT_DIR/<檔名>.json、OUT_DIR/<檔名>.jpg（每鏡取中間一格）
需要：opencv-python、numpy、scenedetect、ffmpeg
"""
import csv
import json
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from scenedetect import AdaptiveDetector, ContentDetector, detect

MIN_SHOT_SEC = 0.3
cv2.setNumThreads(1)


def make_proxy(path, folder):
    """先轉成 180px 寬的代理檔，切鏡與動態量都在代理檔上算。"""
    proxy = Path(folder) / "proxy.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", "3", "-i", str(path), "-an", "-vf", "scale=180:-2",
                    "-c:v", "libx264", "-preset", "ultrafast", "-crf", "16", "-threads", "2", str(proxy)], check=True)
    return proxy


def cuts_of(path, detector, fps):
    min_len = max(2, round(MIN_SHOT_SEC * fps))
    scenes = detect(str(path), detector(min_scene_len=min_len))
    return [round(s[0].get_seconds(), 2) for s in scenes[1:]]


def merge_cuts(*lists):
    """聯集。ContentDetector 會漏掉機位不動的跳剪，AdaptiveDetector 會漏掉大動態片的切點。"""
    merged = []
    for t in sorted(t for cuts in lists for t in cuts):
        if not merged or t - merged[-1] >= MIN_SHOT_SEC:
            merged.append(t)
    return merged


def motion_per_second(path):
    """每秒的平均畫面差（0–255），用 96×170 灰階計算。"""
    cap = cv2.VideoCapture(str(path))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    diffs, prev, n = {}, None, 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        g = cv2.cvtColor(cv2.resize(frame, (96, 170), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
        if prev is not None:
            diffs.setdefault(int(n / fps), []).append(float(cv2.absdiff(g, prev).mean()))
        prev, n = g, n + 1
    cap.release()
    return fps, n / fps, [round(float(np.median(v)), 2) for _, v in sorted(diffs.items())]


def loudness_per_second(path):
    """每秒的瞬時響度 LUFS（EBU R128 momentary）；沒有音軌回空陣列。"""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(path), "-vn", "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf8", errors="ignore")
    sec = {}
    for t, m in re.findall(r"t:\s*([\d.]+)\s+.*?M:\s*(-?[\d.]+)", r.stderr):
        sec.setdefault(int(float(t)), []).append(float(m))
    return [round(float(np.mean(v)), 1) for _, v in sorted(sec.items())]


def shot_sheet(path, shots, out, cols=10):
    cap = cv2.VideoCapture(str(path))
    cells = []
    for i, (a, b) in enumerate(shots[:60]):
        cap.set(cv2.CAP_PROP_POS_MSEC, (a + b) / 2 * 1000)
        ok, f = cap.read()
        f = cv2.resize(f, (135, 240)) if ok else np.zeros((240, 135, 3), np.uint8)
        cv2.putText(f, f"{i + 1} {a:.1f}s", (4, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 2)
        cells.append(f)
    cap.release()
    while len(cells) % cols:
        cells.append(np.zeros((240, 135, 3), np.uint8))
    rows = [np.hstack(cells[i:i + cols]) for i in range(0, len(cells), cols)]
    cv2.imencode(".jpg", np.vstack(rows))[1].tofile(str(out))


def analyze(job):
    path, out = Path(job[0]), Path(job[1])
    with tempfile.TemporaryDirectory() as tmp:
        proxy = make_proxy(path, tmp)
        fps, dur, motion = motion_per_second(proxy)
        content = cuts_of(proxy, ContentDetector, fps)
        adaptive = cuts_of(proxy, AdaptiveDetector, fps)
    cuts = merge_cuts(content, adaptive)
    edges = [0.0, *cuts, round(dur, 2)]
    shots = list(zip(edges, edges[1:]))
    lens = [b - a for a, b in shots]
    row = {
        "id": path.stem, "sec": round(dur, 1), "shots": len(shots),
        "shots_content": len(content) + 1, "shots_adaptive": len(adaptive) + 1,
        "mean": round(float(np.mean(lens)), 2), "median": round(float(np.median(lens)), 2),
        "min": round(min(lens), 2), "max": round(max(lens), 2),
        "first_cut": cuts[0] if cuts else None,
        "motion": round(float(np.mean(motion)), 2),
    }
    detail = {**row, "cuts": cuts, "cuts_content": content, "cuts_adaptive": adaptive, "motion_per_sec": motion,
              "lufs_per_sec": loudness_per_second(path)}
    (out / f"{path.stem}.json").write_text(json.dumps(detail, ensure_ascii=False), encoding="utf8")
    shot_sheet(path, shots, out / f"{path.stem}.jpg")
    return row


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(max_workers=4) as ex:
        rows = list(ex.map(analyze, [(v, str(out)) for v in sys.argv[2:]]))
    with open(out / "summary.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=rows[0].keys())
        w.writeheader()
        w.writerows(rows)
    for r in rows:
        print(*r.values(), sep="\t")


if __name__ == "__main__":
    main()
