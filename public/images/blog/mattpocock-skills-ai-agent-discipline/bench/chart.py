"""畫文章裡的對照圖，輸出 ../grill-chart.png。"""
import json, pathlib
import matplotlib.pyplot as plt

HERE = pathlib.Path(__file__).parent
S = json.loads((HERE / "results/summary.json").read_text(encoding="utf-8"))["sonnet"]
LABELS = {"direct": "直接給需求", "yes": "/grill-me，全照建議", "grill": "/grill-me，認真回答", "ask": "多一句「先問我問題」"}
plt.rcParams.update({"font.family": "Microsoft JhengHei", "font.size": 15})
fig, ax = plt.subplots(figsize=(12, 6), facecolor="#FAFAF7")
keys = list(LABELS)[::-1]
for y, k in enumerate(keys):
    for dy, f, c in ((.19, "asked", "#C98500"), (-.19, "passed", "#257DE0")):
        ax.barh(y + dy, S[k][f], height=.34, color=c)
        ax.text(S[k][f] + .1, y + dy, f"{S[k][f]:.1f}", va="center", color="#191919", weight="bold")
ax.set_yticks(range(len(keys)), [LABELS[k] for k in keys])
ax.set_xlim(0, 10); ax.set_xticks([]); ax.tick_params(length=0); ax.set_facecolor("#FAFAF7")
for s in ax.spines.values():
    s.set_visible(False)
ax.set_title("業主忘了講的 10 條規則，平均問到幾條、做對幾條", loc="left", fontsize=17, pad=40, weight="bold")
ax.legend(handles=[plt.Rectangle((0, 0), 1, 1, color=c) for c in ("#C98500", "#257DE0")], labels=["動手前問到", "成品做對"], loc="lower left", bbox_to_anchor=(0, 1), ncol=2, frameon=False)
fig.text(.01, .01, f"Claude Code 2.1.357・Sonnet 5.6・三個需求，每種做法共 {S['grill']['n']} 次", color="#5f5f5f", fontsize=12)
fig.savefig(HERE.parent / "grill-chart.png", dpi=110, bbox_inches="tight")
