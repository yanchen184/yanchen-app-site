#!/usr/bin/env python3
"""用 eval-data.json 重算文章裡的數字，寫成 results.json。只用標準庫。

用法：python -X utf8 evaluate.py <資料夾>
"""
import json
import random
import statistics as st
import sys
from pathlib import Path


def auc(high, low):
    return sum((a > b) + 0.5 * (a == b) for a in high for b in low) / (len(high) * len(low))


def interval(values, stat, n=4000):
    draws = sorted(stat(random.Random(i).choices(values, k=len(values))) for i in range(n))
    return [round(draws[int(n * 0.025)], 3), round(draws[int(n * 0.975)], 3)]


def titles(rows, key):
    channels = {}
    for r in rows:
        channels.setdefault(r["ch"], []).append(r)
    scores = []
    for items in channels.values():
        ranked = sorted(items, key=lambda r: r["rel"])
        scores.append(auc([r[key] for r in ranked[-8:]], [r[key] for r in ranked[:8]]))
    return {"channels": len(scores), "auc": round(st.mean(scores), 3), "ci95": interval(scores, st.mean),
            "channels_above_half": sum(s > 0.5 for s in scores)}


def openings(rows, key):
    real = [r[key] for r in rows if r["kind"] == "real"]
    bad = [r[key] for r in rows if r["kind"] == "bad"]
    draws = sorted(auc(random.Random(i).choices(real, k=len(real)), random.Random(-i - 1).choices(bad, k=len(bad)))
                   for i in range(1000))
    return {"auc": round(auc(real, bad), 3), "ci95": [round(draws[25], 3), round(draws[975], 3)],
            "median_real": st.median(real), "median_bad": st.median(bad),
            "bad_below_real_median": sum(b < st.median(real) for b in bad), "distinct_scores": len(set(real + bad))}


def precision_recall(rows, key):
    tp = sum(r[key] and r["label"] for r in rows)
    fp = sum(r[key] and not r["label"] for r in rows)
    positives = sum(r["label"] for r in rows)
    return {"tp": tp, "fp": fp, "positives": positives,
            "precision": round(tp / (tp + fp), 2) if tp + fp else None, "recall": round(tp / positives, 2)}


def main():
    folder = Path(sys.argv[1])
    data = json.loads((folder / "eval-data.json").read_text(encoding="utf-8"))
    op, tags = data["openings"], data["hashtags"]
    result = {
        "title_winner_vs_loser": {k: titles(data["titles"], k) for k in ("orig", "v1")},
        "bad_vs_real": {k: openings(op, k) for k in ("orig", "v1")},
        "blocks": {k: {kind: sum(r[k] for r in op if r["kind"] == kind) for kind in ("real", "bad")}
                   for k in ("v1_block", "new_block")},
        "new_verdict_on_real": {v: sum(r["new_verdict"] == v for r in op if r["kind"] == "real")
                                for v in ("擋下", "提醒", "通過")},
        "hashtags": {"descriptions": len(tags), "with_tags": sum(a > 0 for a, _ in tags),
                     "new": sum(a for a, _ in tags), "orig": sum(b for _, b in tags),
                     "over5_new": sum(a > 5 for a, _ in tags), "over5_orig": sum(b > 5 for _, b in tags)},
        "cta": {f"set{s}": {k: precision_recall([r for r in data["cta"] if r["set"] == s], k)
                            for k in ("orig", "v1", "tight", "new")} for s in (1, 2)},
    }
    text = json.dumps(result, ensure_ascii=False, indent=2)
    (folder / "results.json").write_text(text + "\n", encoding="utf-8", newline="\n")
    print(text)


if __name__ == "__main__":
    main()
