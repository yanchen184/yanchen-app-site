"""檢查並修整遊戲音效：開頭空白、音量落差、爆音。需要 ffmpeg 與 numpy。
  python sfx_check.py sfx/            只檢查
  python sfx_check.py sfx/ --fix out/ 切掉開頭空白、把音量拉到同一水準，另存到 out/（原檔不動）"""
import argparse, subprocess, sys
from pathlib import Path
import numpy as np
RATE, TARGET_DB, PEAK_DB, MAX_LEAD_MS, MAX_SPREAD_DB = 44100, -16.0, -1.0, 20, 3.0

def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)

def measure(x):
    a = np.abs(x); peak = a.max(); on = np.flatnonzero(a > peak * .05); y = x[on[0]:on[-1] + 1]
    db = lambda v: 20 * np.log10(max(float(v), 1e-9))
    return dict(lead=on[0] / RATE * 1000, rms=db(np.sqrt((y ** 2).mean())), peak=db(peak), start=on[0] / RATE)

def report(files):
    m = {p.name: measure(load(p)) for p in files}
    for n, v in m.items():
        bad = [w for w, c in (("開頭空白", v["lead"] > MAX_LEAD_MS), ("可能爆音", v["peak"] > 0)) if c]
        print(f"{n:16s} 開頭 {v['lead']:4.0f} ms  音量 {v['rms']:6.1f} dB  峰值 {v['peak']:5.1f} dB  {'、'.join(bad)}")
    spread = max(v["rms"] for v in m.values()) - min(v["rms"] for v in m.values())
    print(f"音量落差 {spread:.1f} dB{'（超過 3 dB，聽起來會忽大忽小）' if spread > MAX_SPREAD_DB else ''}")
    return m

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(); ap.add_argument("folder"); ap.add_argument("--fix"); o = ap.parse_args()
    files = sorted(Path(o.folder).glob("*.mp3")); m = report(files)
    if o.fix:
        out = Path(o.fix); out.mkdir(parents=True, exist_ok=True)
        for p in files:
            v = m[p.name]; gain = min(TARGET_DB - v["rms"], PEAK_DB - v["peak"])
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(v['start'] - .002, 0):.4f}", "-i", str(p), "-af", f"volume={gain:.2f}dB", "-c:a", "libmp3lame", "-q:a", "3", str(out / p.name)], check=True)
        print("--- 修整後"); report(sorted(out.glob("*.mp3")))
