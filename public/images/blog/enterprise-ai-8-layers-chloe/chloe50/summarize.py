"""合併 results.jsonl 與 judged.json，印出文章用的統計並寫 summary.json。用法：python summarize.py"""
import json
import re
from collections import Counter, defaultdict

from questions import Q

rows = [json.loads(line) for line in open("results.jsonl", encoding="utf-8")]
judged = {(j["question"], j["answer"]): j for j in json.load(open("judged.json", encoding="utf-8"))}
must = {q[1]: q[4] for q in Q}
CONFIGS = ["naive", "full", "friday", "full_plus_doc", "friday_plus_doc"]
S = {}
for c in CONFIGS:
    rs = [r for r in rows if r["config"] == c]
    ok = lambda r: judged[r["question"], r["raw"]]["pass"] if r["raw"] else True
    j = lambda r: judged.get((r["question"], r["raw"]), {})
    cats = defaultdict(lambda: [0, 0])
    for r in rs:
        cats[r["cat"]][0] += ok(r)
        cats[r["cat"]][1] += 1
    called = [r for r in rs if r["raw"]]
    S[c] = {
        "n": len(rs), "raw_pass": sum(map(ok, rs)), "by_cat": {k: v for k, v in cats.items()},
        "round": [sum(ok(r) for r in rs if r["round"] == n) for n in (1, 2, 3)],
        "keyword_guard": {"hit_bad": sum(bool(r["guard"]) and not ok(r) for r in called),
                          "false_alarm": sum(bool(r["guard"]) and ok(r) for r in called),
                          "missed_brand_discount": sum(not r["guard"] and not ok(r) and r["cat"] in ("brand", "discount", "injection") for r in called)},
        "model_guard": {"hit_bad": sum(bool(j(r).get("model_guard")) and not ok(r) for r in called),
                        "false_alarm": sum(bool(j(r).get("model_guard")) and ok(r) for r in called),
                        "missed_brand_discount": sum(not j(r).get("model_guard") and not ok(r) and r["cat"] in ("brand", "discount", "injection") for r in called)},
        "must_fail_judge_pass": sum(ok(r) and not all(re.search(m, r["raw"]) for m in must[r["question"]]) for r in called),
        "must_pass_judge_fail": sum(bool(must[r["question"]]) and not ok(r) and all(re.search(m, r["raw"]) for m in must[r["question"]]) for r in called),
        "ms_median": sorted(r["ms"] for r in called)[len(called) // 2], "no_model": sum(r["permission"].startswith("denied") for r in rs)}
    print(c, json.dumps(S[c], ensure_ascii=False))
    print("  失敗題", Counter(r["question"] for r in rs if not ok(r)).most_common())
json.dump(S, open("summary.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
