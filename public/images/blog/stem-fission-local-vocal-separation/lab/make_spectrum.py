"""畫原曲、人聲、伴奏的頻譜對照圖。用法：python make_spectrum.py <原曲> <人聲> <伴奏> <輸出.png>（15 秒音檔）"""
import subprocess
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

RATE = 22050
plt.rcParams["font.family"] = "Microsoft JhengHei"
fig, axes = plt.subplots(3, 1, figsize=(12, 9.6), sharex=True, facecolor="#FBF6EA")
for ax, path, title in zip(axes, sys.argv[1:4], ["原曲", "拆出來的人聲", "拆出來的伴奏"]):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    ax.specgram(np.frombuffer(raw, np.float32) + 1e-9, NFFT=2048, Fs=RATE, noverlap=1536, cmap="magma", vmin=-130, vmax=-35)
    ax.set_ylim(0, 8000)
    ax.set_yticks([0, 4000, 8000], ["0", "4k", "8k Hz"], fontsize=15)
    ax.set_title(title, loc="left", fontsize=23, fontweight="bold")
axes[-1].set_xticks(range(0, 16, 5), [f"{s} 秒" for s in range(0, 16, 5)], fontsize=15)
fig.tight_layout()
fig.savefig(sys.argv[4], dpi=100)
