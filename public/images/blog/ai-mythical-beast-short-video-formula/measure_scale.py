"""量直式巨獸短片：開場霧感與紅衣人物高度。
用法: python measure_scale.py 影片.mp4 [影片2.mp4 ...]
輸出每 2 秒一列：上方 70% 畫面的亮度標準差（越低越霧）、最大紅色區塊高度佔畫面高的百分比。
紅色高度只適用於穿紅衣的人物，頭部與黑髮不在紅色區塊內，量到的是衣服高度。
"""
import sys
import cv2
import numpy as np


def red_height(frame):
    h = frame.shape[0]
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    mask = cv2.inRange(hsv, (0, 130, 50), (10, 255, 255)) | cv2.inRange(hsv, (170, 130, 50), (180, 255, 255))
    mask[: h // 3] = 0
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((9, 5), np.uint8))
    count, _, stats, _ = cv2.connectedComponentsWithStats(mask)
    if count < 2:
        return 0.0
    best = stats[1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))]
    return 100 * best[cv2.CC_STAT_HEIGHT] / h


def measure(path, step=2):
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS)
    rows, index, prev, cuts = [], 0, None, []
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        small = cv2.resize(frame, (90, 160), interpolation=cv2.INTER_AREA).astype(np.float32)
        if prev is not None:
            cuts.append((float(np.abs(small - prev).mean()), round(index / fps, 2)))
        prev = small
        if index % round(step * fps) == 0:
            luma = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            rows.append((round(index / fps), round(float(luma[: int(luma.shape[0] * 0.7)].std()), 1), round(red_height(frame), 1)))
        index += 1
    return round(index / fps, 1), rows, sorted(cuts, reverse=True)[:3]


if __name__ == "__main__":
    for video in sys.argv[1:]:
        seconds, rows, peaks = measure(video)
        print(video, f"{seconds}s", "最大影格差", peaks)
        for second, contrast, red in rows:
            print(f"  {second:>3}s  亮度標準差 {contrast:>5}  紅衣高度 {red:>5}%")
