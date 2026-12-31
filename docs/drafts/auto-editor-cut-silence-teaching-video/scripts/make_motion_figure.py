"""畫螢幕錄影每一格的變化量。用法：python make_motion_figure.py <auto-editor.exe> <screen.mp4> <輸出.png>"""
import subprocess, sys
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, numpy as np

plt.rcParams["font.family"] = "Microsoft JhengHei"
o = subprocess.run([sys.argv[1], "levels", sys.argv[2], "--edit", "motion"], capture_output=True, text=True).stdout
v = np.array([float(x) for x in o.splitlines() if x[:1].isdigit()]) * 100; t = np.arange(len(v)) / 30
box = dict(fc="white", ec="none", pad=1)
f, ax = plt.subplots(figsize=(12, 5), dpi=110)
ax.vlines(t, .02, np.maximum(v, .02), color="#33414f", lw=2); ax.set_yscale("log"); ax.set_ylim(.02, 60); ax.set_xlim(0, 23.2)
for y, c, s in ((2, "#c0392b", "門檻 2%（官方預設）：打字也被剪"), (1, "#1f7a44", "門檻 1%：留下打字，剪掉游標閃爍")):
    ax.axhline(y, color=c, lw=2); ax.text(23.1, y * 1.13, s, color=c, fontsize=14, ha="right", va="bottom", bbox=box)
for x, y, s in ((4.7, 3, "打字"), (7.7, 1.25, "只有游標在閃"), (10.6, 24, "加一頁"), (16.0, .5, "等匯出"), (19.0, 20, "匯出完成")):
    ax.text(x, y, s, fontsize=14, ha="center", bbox=box)
ax.set_yticks([.1, 1, 10]); ax.set_yticklabels(["0.1%", "1%", "10%"]); ax.tick_params(labelsize=13)
ax.set_xlabel("原片時間（秒）", fontsize=14); ax.set_title("每一格畫面變了多少", loc="left", fontsize=17)
for s in ("top", "right"): ax.spines[s].set_visible(False)
f.tight_layout(); f.savefig(sys.argv[3])
