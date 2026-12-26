"""彙整 results/runs-*.jsonl，印出對照表並寫 results/summary.json、results/runs.csv。"""
import collections, csv, json, pathlib, re, statistics as st

HERE = pathlib.Path(__file__).parent
TASKS = json.loads((HERE / "tasks.json").read_text(encoding="utf-8"))
flat = lambda s: re.sub(r"[\s*`]", "", s)
out, table = {}, []
for path in sorted((HERE / "results").glob("runs-*.jsonl")):
    rows = [json.loads(l) for l in path.open(encoding="utf-8")]
    groups = collections.defaultdict(list)
    for r in rows:
        said = flat("".join(t for who, t in r["dialog"] if who == "AI"))
        r["bad_quotes"] = sum(flat(x["quote"]) not in said for q in sum(r["qa"], []) for x in q["rules"])
        # 問到、業主也回答了，成品卻沒做到
        r["lost"] = [k for k in r["asked_rules"] if k in r["failed"]]
        groups[r["arm"]].append(r)
        table.append({"model": r["models"][0], **{k: r[k] for k in ("arm", "task", "run", "questions", "rounds")}, "asked": len(r["asked_rules"]), "passed": r["passed"],
                      "failed": " ".join(r["failed"]), "cost": r["cost"], "seconds": r["seconds"]})
    model = path.stem[5:]
    out[model] = {}
    print(f"\n## {model}  引文對不上原文：{sum(r['bad_quotes'] for r in rows)} / {sum(len(q['rules']) for r in rows for q in sum(r['qa'], []))}")
    for arm, g in groups.items():
        mean = lambda f: round(st.mean(f(r) for r in g), 2)
        s = {"n": len(g), "questions": mean(lambda r: r["questions"]), "rounds": mean(lambda r: r["rounds"]), "asked": mean(lambda r: len(r["asked_rules"])),
             "passed": mean(lambda r: r["passed"]), "passed_range": [min(r["passed"] for r in g), max(r["passed"] for r in g)], "all_pass": sum(r["passed"] == 10 for r in g),
             "spontaneous": sum(r["rounds"] > 0 for r in g), "cost": round(st.mean(r["cost"] for r in g), 3), "seconds": mean(lambda r: r["seconds"]),
             "lost": sum(len(r["lost"]) for r in g), "asked_total": sum(len(r["asked_rules"]) for r in g),
             "by_task": {t: {"asked": round(st.mean(len(r["asked_rules"]) for r in g if r["task"] == t), 2), "passed": [r["passed"] for r in g if r["task"] == t], "questions": round(st.mean(r["questions"] for r in g if r["task"] == t), 1)} for t in TASKS if any(r["task"] == t for r in g)},
             "never": {t: {k: f"{sum(k not in r['asked_rules'] for r in g if r['task'] == t)}/{sum(r['task'] == t for r in g)}" for k in TASKS[t]["rules"] if any(k not in r["asked_rules"] for r in g if r["task"] == t)} for t in TASKS}}
        out[model][arm] = s
        print(arm, json.dumps({k: v for k, v in s.items() if k != "never"}, ensure_ascii=False))
        if arm in ("ask", "grill"):
            print("   漏問", json.dumps(s["never"], ensure_ascii=False))
(HERE / "results/summary.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
with (HERE / "results/runs.csv").open("w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, table[0].keys()); w.writeheader(); w.writerows(table)
