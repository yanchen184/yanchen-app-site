"""畫文章裡的對照圖，輸出 ../ab-chart.png。"""
import json, pathlib
import matplotlib.pyplot as plt

HERE = pathlib.Path(__file__).parent
S = json.loads((HERE / "results/summary.json").read_text(encoding="utf-8"))
from build_page import LABELS
plt.rcParams.update({"font.family": "Microsoft JhengHei", "font.size": 15})
arms = {**S["coupon-sonnet-nodocs"], "docs": S["coupon-sonnet-docs"]["base"]}
keys = list(LABELS)[::-1]
base = arms["base"]["cost"]
fig, (a, b) = plt.subplots(1, 2, figsize=(14, 7.2), sharey=True, facecolor="#FAFAF7", gridspec_kw={"wspace": .08})
y = range(len(keys))
full = [arms[k]["all_pass"] == arms[k]["n"] for k in keys]
a.barh(y, [arms[k]["mean_passed"] for k in keys], color=["#257DE0" if f else "#B9B9B2" for f in full], height=.62)
b.barh(y, [arms[k]["cost"] / base for k in keys], color=["#FAC32A" if k != "base" else "#B9B9B2" for k in keys], height=.62)
for i, k in enumerate(keys):
    a.text(arms[k]["mean_passed"] - .5, i, f"{arms[k]['mean_passed']:.1f}", va="center", ha="right", color="white" if full[i] else "#191919", weight="bold")
    b.text(arms[k]["cost"] / base + .05, i, f"{arms[k]['cost'] / base:.2f} 倍", va="center", color="#191919")
a.set_yticks(list(y), [LABELS[k] for k in keys])
a.set_xlim(0, 25); b.set_xlim(0, max(arms[k]["cost"] / base for k in keys) * 1.2)
a.set_title("平均通過幾項（滿分 25，藍色＝每次全對）", loc="left", fontsize=15, pad=12)
b.set_title("每次費用，直接做＝1", loc="left", fontsize=15, pad=12)
for ax in (a, b):
    ax.set_facecolor("#FAFAF7"); ax.tick_params(length=0); ax.set_xticks([])
    for s in ax.spines.values():
        s.set_visible(False)
fig.text(.01, .01, f"Claude Code 2.1.357・Sonnet 5.6・每種做法 {arms['base']['n']} 次・同一個加功能任務", color="#5f5f5f", fontsize=12)
fig.savefig(HERE.parent / "ab-chart.png", dpi=110, bbox_inches="tight")
