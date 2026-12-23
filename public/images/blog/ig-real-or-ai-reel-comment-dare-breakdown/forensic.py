"""六個畫面指標能不能分辨 AI 影片？用法：python forensic.py <AI影片資料夾> <實拍影片資料夾>
需要 ffmpeg、opencv-python、numpy。每支取第 1 秒起的 4 秒，左上 86% 裁切後轉成 640x360、24fps。"""
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

import cv2
import numpy as np

cv2.setNumThreads(1)
sys.stdout.reconfigure(encoding='utf8')
VF = ('crop=trunc(iw*.86/2)*2:trunc(ih*.86/2)*2:0:0,scale=640:360:force_original_aspect_ratio=increase,'
      'crop=640:360,fps=24,format=yuv420p')
YY, XX = np.mgrid[-180:180, -320:320]
RADIUS = np.hypot(YY / 360, XX / 640)
GX, GY = np.meshgrid(np.arange(320), np.arange(180))


def normalize(src, dst):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '1', '-i', src, '-t', '4', '-an', '-map_metadata', '-1',
                    '-vf', VF, '-c:v', 'libx264', '-crf', '23', dst], check=True)


def gray_frames(path):
    cap, frames = cv2.VideoCapture(path), []
    while True:
        ok, frame = cap.read()
        if not ok:
            return frames
        frames.append(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY).astype(np.float32))


def features(path):
    frames = gray_frames(path)
    high, sharp, still, move, pan, residual = [], [], [], [], [], []
    for g in frames[::6]:
        power = np.abs(np.fft.fftshift(np.fft.fft2(g - g.mean()))) ** 2
        high.append(power[RADIUS > .25].sum() / power.sum() * 100)
        sharp.append(cv2.Laplacian(g, cv2.CV_32F).var())
    for a, b in zip(frames, frames[1:]):
        blocks = np.abs(b - a)[:352].reshape(22, 16, 40, 16).mean((1, 3))
        still.append(np.percentile(blocks, 10))
        sa, sb = (cv2.resize(z, (320, 180)) for z in (a, b))
        flow = cv2.calcOpticalFlowFarneback(sa.astype('u1'), sb.astype('u1'), None, .5, 3, 15, 2, 5, 1.1, 0)
        move.append(np.hypot(flow[..., 0], flow[..., 1]).mean() * 2)
        pan.append(np.median(flow.reshape(-1, 2), 0) * 2)
        warped = cv2.remap(sb, (GX + flow[..., 0]).astype('f4'), (GY + flow[..., 1]).astype('f4'), cv2.INTER_LINEAR)
        residual.append(np.abs(warped - sa).mean())
    shake = np.hypot(*np.diff(np.array(pan), axis=0).T).mean()
    return {'高頻比例': np.mean(high), '銳利度': np.mean(sharp), '靜止區閃動': np.median(still),
            '平均位移': np.mean(move), '鏡頭抖動': shake, '光流補償殘差': np.mean(residual)}


def auc(ai, real):
    return np.mean([[(x > y) + .5 * (x == y) for y in real] for x in ai])


def best_cut(rows):
    values = sorted(v for v, _ in rows)
    cuts = [(p + q) / 2 for p, q in zip(values, values[1:])]
    return max((sum((v > c) == (is_ai == above) for v, is_ai in rows), c, above) for c in cuts for above in (True, False))


def leave_one_out(rows):
    right = 0
    for i, (value, is_ai) in enumerate(rows):
        _, cut, above = best_cut(rows[:i] + rows[i + 1:])
        right += (value > cut) == (is_ai == above)
    return right


def measure(job):
    src, is_ai, tmp, i = job
    dst = os.path.join(tmp, f'{i}.mp4')
    normalize(src, dst)
    return os.path.basename(src), is_ai, features(dst)


def main(ai_dir, real_dir):
    files = [(os.path.join(d, n), flag) for d, flag in ((ai_dir, True), (real_dir, False)) for n in sorted(os.listdir(d))]
    with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(6) as pool:
        rows = list(pool.map(measure, [(p, flag, tmp, i) for i, (p, flag) in enumerate(files)]))
    for name in rows[0][2]:
        pairs = [(f[name], is_ai) for _, is_ai, f in rows]
        ai, real = [v for v, t in pairs if t], [v for v, t in pairs if not t]
        print(f'{name}\tAUC {auc(ai, real):.2f}\tAI 中位 {np.median(ai):.2f}\t實拍中位 {np.median(real):.2f}'
              f'\t留一法 {leave_one_out(pairs)}/{len(pairs)}')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
