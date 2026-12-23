"""畫結果圖。用法：python plot.py <out.png>（讀 results/screen_facts.csv、grades-opus.csv、grades-haiku.csv）"""
import csv
import sys
from collections import defaultdict
from pathlib import Path

import matplotlib.pyplot as plt

HERE = Path(__file__).parent / "results"
INK, MUTED, GRAY, BLUE = "#191919", "#666666", "#c9d0d8", "#257de0"
VIDEOS = [("2i3FT1vfcrA", "Claude Code Mods\n（新功能）"), ("OyGKFhTf0go", "文案單一法則\n（個人方法）"),
          ("ZoIlI5BKpcU", "Excel GROUPBY"), ("EhZ3WVx00ok", "Excel 樞紐分析"),
          ("KisPbbTXA1g", "FFmpeg 10 條指令"), ("R8B2rdGLUgU", "jq 查 JSON")]
MODES = [("cap", "只讀字幕"), ("frames", "字幕＋影格\n沒給檔名"), ("framelist", "字幕＋影格\n給檔名清單")]


def read(name: str) -> list[dict]:
    with open(HERE / name, encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def full_passes(name: str) -> dict:
    runs = defaultdict(list)
    for r in read(name):
        runs[r["video"], r["cond"], r["n"]].append(r["pass"] == "1")
    groups = defaultdict(list)
    for (video, cond, _), items in runs.items():
        groups[video, cond].append(all(items))
    short = {key: len(v) for key, v in groups.items() if len(v) != 5}
    if short:
        raise SystemExit(f"{name} 每組應有 5 次，不足的是：{short}")
    return {key: sum(v) for key, v in groups.items()}


def main() -> None:
    plt.rcParams.update({"font.family": "Microsoft JhengHei", "text.color": INK, "font.size": 13})
    fig, (left, right) = plt.subplots(1, 2, figsize=(15, 6.8), dpi=120, width_ratios=[1, 1.9])
    facts = read("screen_facts.csv")
    for i, (mode, label) in enumerate(MODES):
        got = [int(r["present"]) for r in facts if r["mode"] == mode]
        left.bar(i, sum(got), width=0.5, color=BLUE if mode == "framelist" else GRAY)
        left.text(i, sum(got) + 1.2, f"{sum(got)}/{len(got)}", ha="center", fontsize=16, fontweight="bold")
    left.set_xticks(range(3), [m[1] for m in MODES])
    left.set_ylim(0, 78)
    left.set_yticks([])
    left.tick_params(length=0)
    left.set_title("只出現在畫面上的資訊，skill 寫到幾項", loc="left", fontsize=15, pad=14)
    left.spines[["top", "right", "left"]].set_visible(False)

    cols = [("grades-opus.csv", c) for c in ("none", "cap", "framelist")] + \
           [("grades-haiku.csv", c) for c in ("none", "cap", "framelist")]
    data = {f: full_passes(f) for f in ("grades-opus.csv", "grades-haiku.csv")}
    xs = [0, 1, 2, 3.3, 4.3, 5.3]
    shades = ["#f3f5f8", "#dbe8f9", "#bcd6f5", "#93bdf0", "#5f9fe8", BLUE]
    for y, (video, _) in enumerate(VIDEOS):
        for x, (f, cond) in zip(xs, cols):
            n = data[f][video, cond]
            right.add_patch(plt.Rectangle((x + 0.03, y + 0.04), 0.94, 0.92, color=shades[n], lw=0))
            right.text(x + 0.5, y + 0.5, f"{n}/5", ha="center", va="center", fontsize=15,
                       color="white" if n == 5 else INK)
    right.set_xlim(0, 6.3)
    right.set_ylim(6, -0.95)
    right.set_yticks([i + 0.5 for i in range(6)], [v[1] for v in VIDEOS])
    right.set_xticks([])
    right.tick_params(length=0)
    for x, name in zip(xs, ["沒有 skill", "只讀字幕", "字幕＋影格"] * 2):
        right.text(x + 0.5, -0.12, name, ha="center", fontsize=12, color=MUTED)
    right.text(1.5, -0.55, "Opus 5.5", ha="center", fontsize=14, fontweight="bold")
    right.text(4.8, -0.55, "Haiku 5.5", ha="center", fontsize=14, fontweight="bold")
    right.set_title("拿 skill 去做任務，5 次裡全對幾次", loc="left", fontsize=15, pad=14)
    right.spines[:].set_visible(False)
    fig.text(0.012, 0.015, "6 支影片｜左：23 項 × 每種做法 3 份 skill｜右：每格 5 次｜2026-12-24｜yanchen.app",
             fontsize=11, color=MUTED)
    fig.tight_layout(rect=(0, 0.045, 1, 1))
    fig.savefig(sys.argv[1])


if __name__ == "__main__":
    main()
