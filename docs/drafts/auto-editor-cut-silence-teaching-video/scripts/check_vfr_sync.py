"""不固定影格率的聲畫對齊：畫面先攤成 30 格再比對，允許掉格。用法：python check_vfr_sync.py <原片.wav> <影片.mp4> [...]"""
"""檢查剪完的影片聲音和畫面有沒有對齊：讀畫面底部條碼得到原片格號，再用互相關找出聲音對應的原片時間。
用法：python check_sync.py <原片.wav> <剪完.mp4> [...]"""
import subprocess, sys
import numpy as np, soundfile as sf

FPS, W, H, SR = 30, 1280, 720, 24000
src, sr = sf.read(sys.argv[1]); assert sr == SR
for path in sys.argv[2:]:
    ff = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-i", path, *a, "-"], capture_output=True).stdout
    strip = np.frombuffer(ff("-vf", f"crop={W}:16:0:{H-20},scale=640:8", "-r", "30", "-fps_mode", "cfr", "-f", "rawvideo", "-pix_fmt", "gray"), np.uint8).reshape(-1, 8, 640)
    ids = [sum(1 << b for b in range(12) if fr[4, b * 20 + 10] > 128) for fr in strip]
    aud = np.frombuffer(ff("-ac", "1", "-ar", str(SR), "-f", "f32le"), np.float32)
    off, tt, win = [], [], int(.4 * SR)
    for j in range(5, len(ids) - 15, 10):
        if ids[j + 12] - ids[j] not in (10, 11, 12, 13): continue
        a = aud[int(j / FPS * SR):][:win]
        if len(a) < win or np.sqrt((a ** 2).mean()) < .02: continue
        c0 = int(ids[j] / FPS * SR); r = int(.15 * SR)
        if c0 < r or c0 + win + r > len(src): continue
        s = src[c0 - r:c0 + win + r]
        n = 1 << 16
        c = np.fft.irfft(np.fft.rfft(s, n) * np.conj(np.fft.rfft(a, n)), n)[:2 * r]
        off.append((int(c.argmax()) - r) / SR * 1000); tt.append(j / FPS)
    jumps = sum(1 for a, b in zip(ids, ids[1:]) if b != a + 1)
    print(f"{path}: {len(ids)} 格 {len(ids)/FPS:.2f}s 聲音 {len(aud)/SR:.2f}s 接點 {jumps} | 取樣 {len(off)} 處 聲畫差 中位 {np.median(off):.1f} ms 範圍 {min(off):.1f}～{max(off):.1f} ms")
    print("   每 5 秒中位：", [round(float(np.median([o for o, t in zip(off, tt) if k <= t < k + 5] or [-999]))) for k in range(0, 45, 5)])
