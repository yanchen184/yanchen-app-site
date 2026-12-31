"""從 measure.json 和 wav 畫對照圖。用法：python make_figures.py <src 資料夾> <圖片輸出資料夾>"""
import json, sys
from pathlib import Path
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, numpy as np, soundfile as sf

plt.rcParams["font.family"] = "Microsoft JhengHei"; plt.rcParams["axes.unicode_minus"] = False
SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
runs = {(r["clip"], " ".join(r["args"])): r for r in json.load(open(SRC / "measure.json", encoding="utf8"))}
truth = json.load(open(SRC / "talk.json", encoding="utf8"))["lines"]
KEEP, CUT, WAVE = "#CFE8D5", "#F6C7BD", "#33414f"

def strip(ax, clip, args, title, bad=()):
    x, sr = sf.read(SRC / f"{clip}.wav"); n = 1200
    env = np.abs(x[:len(x) // n * n]).reshape(-1, n).max(1); t = np.arange(len(env)) * n / sr
    for a, b, s in runs[(clip, args)]["chunks"]: ax.axvspan(a / 30, b / 30, color=KEEP if s == 1 else CUT, lw=0)
    ax.fill_between(t, -env, env, color=WAVE, lw=0)
    ax.set(xlim=(0, len(x) / sr), ylim=(-1, 1), yticks=[]); ax.set_title(title, loc="left", fontsize=17, pad=7)
    ax.tick_params(labelsize=13)
    for s in ax.spines.values(): s.set_visible(False)

def save(name, rows, note):
    f, axs = plt.subplots(len(rows), 1, figsize=(12, 1.95 * len(rows) + .9), dpi=110, sharex=True)
    for ax, r in zip(np.atleast_1d(axs), rows): strip(ax, *r)
    np.atleast_1d(axs)[-1].set_xlabel("原片時間（秒）", fontsize=14)
    f.text(.995, .005, note, ha="right", fontsize=13)
    f.tight_layout(rect=(0, .03, 1, 1)); f.savefig(OUT / name); plt.close(f)

note = "綠底＝保留　紅底＝剪掉"
save("default-cut.png", [("talk", "", f"乾淨口播，預設值：50.2 秒 → {runs[('talk','')]['kept']:.1f} 秒")], note)
save("noise-and-soft.png", [
    ("noisy", "", "有風扇聲，預設門檻 4%：一段都沒剪"),
    ("noisy", "--edit audio:6%", "有風扇聲，門檻調高到 6%：7 處停頓都剪到"),
    ("soft", "", "第 4、5 句小聲，預設門檻 4%：兩句都不見了"),
    ("soft", "--edit audio:0.5%", "第 4、5 句小聲，門檻調低到 0.5%：兩句都留下"),
], note)
