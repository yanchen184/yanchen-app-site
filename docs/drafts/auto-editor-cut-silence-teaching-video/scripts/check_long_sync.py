"""長片版聲畫對齊：原片由 talk.mp4 接 12 次而成，接點本身有誤差，所以成片與原片用同一方法量，再逐輪相減。
用法：python check_long_sync.py <talk.mp4> <長原片.mp4> <長片剪完.mp4>"""
import subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np

def ff(p, *a): return subprocess.run(["ffmpeg", "-v", "error", "-i", p, *a, "-"], capture_output=True).stdout
def audio(p): return np.frombuffer(ff(p, "-ac", "1", "-ar", "24000", "-f", "f32le"), np.float32)
ref = audio(sys.argv[1])

def measure(p):
    s = np.frombuffer(ff(p, "-vf", "scale=1280:720,crop=1280:16:0:700,scale=640:8", "-f", "rawvideo", "-pix_fmt", "gray"), np.uint8).reshape(-1, 8, 640)
    i = ((s[:, 4, 10:250:20] > 128) * (1 << np.arange(12))).sum(1); a = audio(p)
    loop = np.cumsum(np.r_[0, np.diff(i) < 0]); r, w, out = 6000, 12000, {}
    for j in range(5, len(i) - 20, 15):
        if i[j + 15] - i[j] != 15: continue
        x, c0 = a[j * 800:j * 800 + w], i[j] * 800
        if len(x) < w or np.sqrt((x ** 2).mean()) < .05 or c0 < r or c0 + w + r > len(ref): continue
        y = ref[c0 - r:c0 + w + r]; n = 1 << 15
        c = np.fft.irfft(np.fft.rfft(y, n) * np.conj(np.fft.rfft(x, n)), n)[:2 * r]
        out.setdefault(int(loop[j]), []).append((c.argmax() - r) / 24)
    return {k: float(np.median(v)) for k, v in out.items()}, len(i) / 30, len(a) / 24000

with ThreadPoolExecutor(2) as ex: (s, *sd), (c, *cd) = ex.map(measure, sys.argv[2:4])
print("原片 畫面/聲音秒數", sd, "成片", cd)
for k in sorted(s): print(f"第 {k+1:>2} 輪 原片 {s[k]:6.1f} ms  成片 {c[k]:6.1f} ms  剪接造成 {c[k]-s[k]:5.1f} ms")
