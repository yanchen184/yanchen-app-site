import json, pathlib, collections, statistics as st
HERE = pathlib.Path(__file__).parent
js = [json.loads(l) for l in (HERE/"results"/"judge.jsonl").read_text(encoding="utf-8").splitlines()]
out = {}
for key, grp in [("judge", lambda x: x["judge"]), ("case", lambda x: x["id"])]:
    d = collections.defaultdict(list)
    for x in js: d[grp(x)].append(x)
    out[key] = {k: {"adhd": sum(x["winner_cond"] == "adhd" for x in v), "baseline": sum(x["winner_cond"] == "baseline" for x in v),
                    "tie": sum(x["winner_cond"] == "tie" for x in v),
                    "correct_adhd": round(st.mean(x["correct_adhd"] for x in v), 2),
                    "correct_baseline": round(st.mean(x["correct_baseline"] for x in v), 2)} for k, v in d.items()}
out["total"] = {"adhd": sum(x["winner_cond"] == "adhd" for x in js), "baseline": sum(x["winner_cond"] == "baseline" for x in js),
                "tie": sum(x["winner_cond"] == "tie" for x in js), "n": len(js),
                "correct_adhd": round(st.mean(x["correct_adhd"] for x in js), 2),
                "correct_baseline": round(st.mean(x["correct_baseline"] for x in js), 2),
                "A_position_wins": sum((x["winner_cond"] == x["A_is"]) for x in js)}
# majority vote per pair
pv = collections.defaultdict(list)
for x in js: pv[(x["id"], x["run"])].append(x["winner_cond"])
maj = collections.Counter(collections.Counter(v).most_common(1)[0][0] if collections.Counter(v).most_common(1)[0][1] >= 2 else "split" for v in pv.values())
out["majority_per_pair"] = dict(maj)
(HERE/"results"/"judge-summary.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(json.dumps(out, ensure_ascii=False))
