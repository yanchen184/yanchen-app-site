"""把 results/runs-*.jsonl 塞進 page.template.html，輸出 ../grill-replay.html。"""
import json, pathlib

HERE = pathlib.Path(__file__).parent
TASKS = json.loads((HERE / "tasks.json").read_text(encoding="utf-8"))
runs = [{"m": p.stem[5:], "t": r["task"], "a": r["arm"], "i": r["run"], "k": r["asked_rules"], "f": r["failed"], "p": r["dialog"][0][1],
         "qa": [[[q["question"], q["answer"], q["rule_ids"]] for q in g] for g in r["qa"]]}
        for p in sorted((HERE / "results").glob("runs-*.jsonl")) for r in map(json.loads, p.open(encoding="utf-8"))]
data = json.dumps({"tasks": {k: v["rules"] for k, v in TASKS.items()}, "runs": runs}, ensure_ascii=False).replace("</", "<\\/")
html = (HERE / "page.template.html").read_text(encoding="utf-8").replace("/*DATA*/", data)
(HERE.parent / "grill-replay.html").write_text(html, encoding="utf-8", newline="\n")
print(len(runs), "runs", len(html) // 1024, "KB")
