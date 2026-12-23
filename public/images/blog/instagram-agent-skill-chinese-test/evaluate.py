#!/usr/bin/env python3
"""用 rates.json 與 detect-scores.json 重算文章裡的表格，輸出 results.json。

用法：python -X utf8 evaluate.py <資料夾>
"""
import json
import statistics as st
import sys
from pathlib import Path


def auc(high, low):
    wins = sum((a > b) + 0.5 * (a == b) for a in high for b in low)
    return round(wins / (len(high) * len(low)), 3)


def quantile(values, q):
    values, k = sorted(values), (len(values) - 1) * q
    i = int(k)
    return values[i] + (values[min(i + 1, len(values) - 1)] - values[i]) * (k - i)


def errors(pairs):
    e = [(p - y) / y for p, y in pairs]
    return {"n": len(e), "bias": round(st.median(e), 3),
            "median_abs_error": round(st.median(map(abs, e)), 3),
            "within_20pct": round(sum(abs(x) <= 0.2 for x in e) / len(e), 3)}


def speech(rows):
    out = {}
    for name in ("A", "B"):
        s = [r for r in rows if r["set"] == name]
        rate = [(r["han"] + r["lat"] + r["dig"]) / r["sec"] for r in s]
        own = []
        for i, r in enumerate(s):
            peers = [rate[j] for j, x in enumerate(s) if x["channel"] == r["channel"] and j != i]
            if len(peers) >= 2:
                own.append((rate[i] * r["sec"] / st.median(peers), r["sec"]))
        out[name] = {
            "clips": len(s), "channels": len({r["channel"] for r in s}),
            "rate_p10_p50_p90": [round(quantile(rate, q), 2) for q in (0.1, 0.5, 0.9)],
            "original_165wpm": errors([(r["origw"] / 165 * 60, r["sec"]) for r in s]),
            "fixed_4.5": errors([(rate[i] * r["sec"] / 4.5, r["sec"]) for i, r in enumerate(s)]),
            "own_voice": errors(own) if own else None,
        }
    return out


def detection(rows):
    out = {}
    for name in dict.fromkeys(r["set"] for r in rows):
        s = [r for r in rows if r["set"] == name]
        human = [r for r in s if r["label"] == "human"]
        hz = [r["zh"] for r in human if r["zh"] is not None]
        out[name] = {"human": len(human), "human_original_flagged": sum(r["verdict"] == "FLAGGED" for r in human)}
        if hz:
            out[name]["human_zh_over_half"] = [sum(x > 0.5 for x in hz), len(hz)]
        for label in dict.fromkeys(r["label"] for r in s if r["label"] != "human"):
            ai = [r for r in s if r["label"] == label]
            az = [r["zh"] for r in ai if r["zh"] is not None]
            out[name][label] = {
                "n": len(ai), "original_flagged": sum(r["verdict"] == "FLAGGED" for r in ai),
                "original_auc": auc([r["original"] for r in human], [r["original"] for r in ai])}
            if az:
                out[name][label] |= {"zh_auc": auc(az, hz), "zh_over_half": [sum(x > 0.5 for x in az), len(az)]}
    return out


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    read = lambda name: json.loads((folder / name).read_text(encoding="utf-8"))
    result = {"speech": speech(read("rates.json")), "detection": detection(read("detect-scores.json"))}
    text = json.dumps(result, ensure_ascii=False, indent=2)
    (folder / "results.json").write_text(text + "\n", encoding="utf-8", newline="\n")
    print(text)
