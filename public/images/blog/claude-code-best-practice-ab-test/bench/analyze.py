"""彙整 results/*.jsonl 成 results/summary.json 與 results/runs.csv，並印出對照表。"""
import collections, csv, glob, json, pathlib, statistics as st

HERE = pathlib.Path(__file__).parent
FIELDS = ("cost", "seconds", "output", "peak_context", "turns")
load = lambda p: [json.loads(l) for l in open(p, encoding="utf-8")]
rows = [{"set": pathlib.Path(p).stem[5:], **r} for p in sorted(glob.glob(str(HERE / "results/runs-*.jsonl"))) for r in load(p)]
summary = {}
for name in dict.fromkeys(r["set"] for r in rows):
    groups = collections.defaultdict(list)
    for r in rows:
        if r["set"] == name:
            groups[r["arm"]].append(r)
    print(f"\n## {name}")
    summary[name] = {}
    for arm, g in groups.items():
        failed = collections.Counter(k for r in g for k in r["failed"])
        s = {"n": len(g), "passed": [r["passed"] for r in g], "total": g[0]["total"], "all_pass": sum(r["passed"] == r["total"] for r in g),
             "mean_passed": round(st.mean(r["passed"] for r in g), 2), "failed": dict(sorted(failed.items())), "own_green": sum(r["own_tests_green"] for r in g),
             **{f: round(st.mean(r[f] for r in g), 4) for f in FIELDS}, "cost_range": [round(min(r["cost"] for r in g), 3), round(max(r["cost"] for r in g), 3)],
             "used_subagent": sum(any(t["name"] in ("Task", "Agent") for t in r["tools"]) for r in g),
             "models": sorted({m for r in g for m in r.get("models", [])})}
        if arm == "dirty":
            s["before_context"] = round(st.mean(r["before_context"] for r in g))
        summary[name][arm] = s
        base = summary[name].get("base", s)
        print(f"{arm:9} n={s['n']} pass={s['passed']} ${s['cost']:.3f} ({s['cost']/base['cost']:.2f}x) {s['seconds']:.0f}s ({s['seconds']/base['seconds']:.2f}x) out={s['output']:.0f} peak={s['peak_context']:.0f} turns={s['turns']:.1f} sub={s['used_subagent']} green={s['own_green']} fail={s['failed']}")
micro = load(HERE / "results/micro-sonnet.jsonl")
summary["micro"] = {}
for kind, arm in dict.fromkeys((r["kind"], r["arm"]) for r in micro):
    g = [r for r in micro if (r["kind"], r["arm"]) == (kind, arm)]
    summary["micro"][f"{kind}/{arm}"] = {"n": len(g), "trailers": sum(r.get("has_trailer", False) for r in g), "commands": [r["commands"] for r in g if "commands" in r],
                                         **{f: round(st.mean(r[f] for r in g), 4) for f in ("cost", "seconds", "turns")}}
(HERE / "results/summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
cols = ["set", "arm", "run", "model", "docs", "passed", "total", "failed", "own_tests_green", "cost", "seconds", "turns", "output", "cache_read", "cache_write", "peak_context"]
with open(HERE / "results/runs.csv", "w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, cols, extrasaction="ignore")
    w.writeheader()
    w.writerows({**r, "failed": " ".join(r["failed"])} for r in rows)
