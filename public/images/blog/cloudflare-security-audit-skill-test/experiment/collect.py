"""把 scores/*.json 彙整成 results.csv（每次執行一列）與 data.json（結果頁用）。用法：python collect.py"""
import csv, itertools, json, pathlib, statistics as st
B = pathlib.Path(__file__).resolve().parent
KEY = json.loads((B / "key.json").read_text(encoding="utf8"))
META = json.loads((B / "runs.json").read_text(encoding="utf8"))
TOOLS = ["single", "ccsr", "cf"]
V, ALL = {k["id"] for k in KEY if k["id"][0] == "V"}, {k["id"] for k in KEY}
rows, found, text = [], {}, {}
for t, n in itertools.product(TOOLS, (1, 2, 3)):
    run = f"{t}-{n}"
    R = json.loads((B / "scores" / f"{run}.json").read_text(encoding="utf8"))["rows"]
    ids = {i for r in R for i in r["ids"]} & ALL
    found[run] = ids
    for r in R:
        for i in r["ids"]:
            text.setdefault(i, {}).setdefault(run, f"{r['file']}:{r['line']}　{r['text'][:260]}")
    m, c = META[run], lambda v: sum(r["verdict"] == v for r in R)
    rows.append({"run": run, "findings": len(R), "official_45": len(ids & V), "extra_14": len(ids - V), "found_59": len(ids),
                 "real_not_in_key": c("real_extra"), "false_positive": c("false_positive"), "minutes": round(m["seconds"] / 60, 1), "cost_usd": round(m["cost"], 2)})
with open(B / "results.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, rows[0].keys(), lineterminator="\n"); w.writeheader(); w.writerows(rows)
summ = {}
for t in TOOLS:
    s = [found[f"{t}-{n}"] for n in (1, 2, 3)]; r = [x for x in rows if x["run"].startswith(t + "-")]
    summ[t] = {"mean": round(st.mean(map(len, s)), 1), "min": min(map(len, s)), "max": max(map(len, s)), "union": len(set.union(*s)), "all3": len(set.intersection(*s)),
               "never": sorted(ALL - set.union(*s)), "share": round(st.mean(map(len, s)) / len(set.union(*s)), 3),
               "cost": round(st.mean(x["cost_usd"] for x in r), 2), "minutes": round(st.mean(x["minutes"] for x in r), 1),
               "findings": round(st.mean(x["findings"] for x in r), 1), "fp": sum(x["false_positive"] for x in r)}
    print(t, summ[t])
data = {"key": KEY, "found": {k: sorted(v) for k, v in found.items()}, "text": text, "rows": rows, "summ": summ}
x = B / "scores" / "extras.json"
if x.exists():
    data["extras"] = json.loads(x.read_text(encoding="utf8"))
    for t in TOOLS:
        print(t, "答案卷外真問題", {s: [sum(f"{t}-{n}" in g["runs"] and g["severity"] == s for g in data["extras"]) for n in (1, 2, 3)] for s in ("high", "medium", "low")})
(B / "data.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf8")
