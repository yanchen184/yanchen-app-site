import json, pathlib, sys
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
plt.rcParams["font.family"] = ["Microsoft JhengHei", "sans-serif"]
HERE = pathlib.Path(__file__).parent
s = json.loads((HERE/"results"/"summary-sonnet.json").read_text(encoding="utf-8"))["per_case"]
j = json.loads((HERE/"results"/"judge-summary.json").read_text(encoding="utf-8"))["case"]
ids = list(s)
fig, (a1, a2) = plt.subplots(1, 2, figsize=(13, 5.8))
y = range(len(ids))
a1.barh([i+0.2 for i in y], [s[c]["baseline"]["chars"] for c in ids], 0.4, color="#9aa5b1", label="沒掛 skill")
a1.barh([i-0.2 for i in y], [s[c]["adhd"]["chars"] for c in ids], 0.4, color="#ff6b35", label="掛 i-have-adhd")
a1.set_yticks(list(y)); a1.set_yticklabels(ids); a1.invert_yaxis(); a1.set_xlabel("平均字數（每格 5 次）"); a1.legend(loc="upper center", bbox_to_anchor=(0.5, -0.13), ncol=2, frameon=False)
a1.set_title("回答長度：平均少 38%")
w_a = [j[c]["adhd"] for c in ids]; w_b = [j[c]["baseline"] for c in ids]; w_t = [j[c]["tie"] for c in ids]
a2.barh(list(y), w_a, color="#ff6b35", label="adhd 勝")
a2.barh(list(y), w_t, left=w_a, color="#e0e0e0", label="平手")
a2.barh(list(y), w_b, left=[a+t for a, t in zip(w_a, w_t)], color="#9aa5b1", label="baseline 勝")
a2.set_yticks(list(y)); a2.set_yticklabels(ids); a2.invert_yaxis(); a2.set_xlabel("盲評票數（3 個評審模型 × 5 對）"); a2.legend(loc="upper center", bbox_to_anchor=(0.5, -0.13), ncol=3, frameon=False)
a2.set_title("哪個比較能把問題處理完：39 比 48")
fig.suptitle("i-have-adhd v0.5.0 × Claude Code 2.1.351 × Sonnet 5.5（2026-12-23）", fontsize=13)
fig.tight_layout()
fig.savefig(sys.argv[1], dpi=110)
