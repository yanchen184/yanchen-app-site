"""results.json → 兩張圖（存到上一層資料夾）"""
import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

plt.rcParams["font.family"] = ["Noto Sans TC", "Microsoft JhengHei"]
OUT = Path("..")
CATS = ["accept", "complain", "exit", "blame", "joke"]
NAMES = {"accept": "接受／合理", "complain": "抱怨", "exit": "不買／轉移", "blame": "怪成本政策", "joke": "玩梗中性"}
COLORS = {"accept": "#2a9d6f", "complain": "#e09f3e", "exit": "#d0465a", "blame": "#5470c6", "joke": "#98a2b3"}
GROUPS = [("real", "真實 PTT 96 則"), ("A_fixed", "A 固定人設 ×10"), ("B_auto", "B 自動人設 ×10"), ("C_oneshot", "C 單次預測 ×10"), ("D_tuned", "D 看過答案調人設 ×10")]


def stacked(res):
    fig, ax = plt.subplots(figsize=(10, 4.8), dpi=150)
    for i, (key, label) in enumerate(GROUPS):
        d = res[key]["dist"] if key == "real" else res[key]["dist_mean"]
        left = 0
        for c in CATS:
            ax.barh(i, d[c], left=left, color=COLORS[c], edgecolor="white")
            if d[c] >= 0.06:
                ax.text(left + d[c] / 2, i, f"{d[c]:.0%}", ha="center", va="center", color="white", fontsize=10, weight="bold")
            left += d[c]
    ax.set_yticks(range(len(GROUPS)), [g[1] for g in GROUPS])
    ax.invert_yaxis()
    ax.set_xlim(0, 1)
    ax.xaxis.set_visible(False)
    for s in ("top", "right", "bottom"):
        ax.spines[s].set_visible(False)
    ax.legend([plt.Rectangle((0, 0), 1, 1, color=COLORS[c]) for c in CATS], [NAMES[c] for c in CATS],
              ncol=5, loc="upper center", bbox_to_anchor=(0.5, -0.02), frameon=False)
    ax.set_title("50嵐漲價留言立場：真實 vs 四種 AI 推演（模擬組為 10 次平均）", loc="left", fontsize=13)
    fig.tight_layout()
    fig.savefig(OUT / "backtest-stance.png")


def tvd_strip(res):
    fig, ax = plt.subplots(figsize=(10, 4.2), dpi=150)
    for i, (key, label) in enumerate(GROUPS[1:]):
        vals = [r["tvd"] for r in res[key]["runs"]]
        ax.scatter(vals, [i] * len(vals), s=60, alpha=0.7, color="#2f6fdf", zorder=3)
        ax.plot([res[key]["tvd_mean"]] * 2, [i - 0.3, i + 0.3], color="black", lw=2)
    p95 = res["real"]["bootstrap_tvd_p95"]
    ax.axvspan(0, p95, color="#2a9d6f", alpha=0.12, label=f"真實樣本自身抽樣誤差 95%：{p95:.2f}")
    u = res["uniform_guess_tvd"]
    ax.axvline(u, color="#d0465a", ls="--", label=f"每類都猜 20%：{u:.2f}")
    ax.legend(loc="lower right", frameon=False, fontsize=9)
    ax.set_yticks(range(len(GROUPS) - 1), [g[1] for g in GROUPS[1:]])
    ax.invert_yaxis()
    ax.set_xlim(0, max(0.5, max(r["tvd"] for k, _ in GROUPS[1:] for r in res[k]["runs"]) + 0.05))
    ax.set_xlabel("與真實分布的距離 TVD（0 = 完全一樣，越小越準）")
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    ax.set_title("每一次推演離真實輿論多遠（點 = 單次，黑線 = 平均）", loc="left", fontsize=13)
    fig.tight_layout()
    fig.savefig(OUT / "backtest-tvd.png")


def main():
    res = json.loads(Path("results.json").read_text(encoding="utf-8"))
    stacked(res)
    tvd_strip(res)


if __name__ == "__main__":
    main()
