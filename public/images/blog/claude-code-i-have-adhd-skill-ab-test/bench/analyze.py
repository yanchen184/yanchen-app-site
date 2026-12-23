"""Regex metrics + must-have coverage for runs-<model>.jsonl."""
import json, re, sys, pathlib, statistics as st
HERE = pathlib.Path(__file__).parent
MODEL = sys.argv[1] if len(sys.argv) > 1 else "sonnet"
runs = [json.loads(l) for l in (HERE/"results"/f"runs-{MODEL}.jsonl").read_text(encoding="utf-8").splitlines()]
cases = {c["id"]: c for c in json.loads((HERE/"cases.json").read_text(encoding="utf-8"))}
PRE = re.compile(r"^(好的|當然|好問題|這是|以下|讓我|我來|這個問題|你遇到的|你的問題|問題(的)?原因|Great|Sure|Here)")
NEXT = re.compile(r"(下一步|Next)\s*[:：]", re.I)
CLOSER = re.compile(r"(我可以|需要我|要我|如果你.{0,20}(貼|提供|告訴)|歡迎|希望.{0,6}幫)")
TIME = re.compile(r"\d+\s*(分鐘|秒|小時|min)")
def lines(t): return [l.strip() for l in t.strip().splitlines() if l.strip()]
def metrics(r):
    t, ls = r["text"], lines(r["text"])
    must = cases[r["id"]]["must"]
    hit = sum(any(re.search(p, t, re.I) for p in g) for g in must)
    return {"chars": len(t), "out_tok": r["output_tokens"],
            "preamble": bool(PRE.search(ls[0])), "heading_first": ls[0].startswith("#"),
            "next_end": any(NEXT.search(l) for l in ls[-3:]),
            "closer_end": bool(CLOSER.search(" ".join(ls[-2:]))),
            "time_est": bool(TIME.search(t)), "must": hit/len(must), "must_full": hit == len(must)}
rows = [{**r, **metrics(r)} for r in runs]
def agg(sub):
    n = len(sub)
    return {"n": n, "chars": round(st.mean(x["chars"] for x in sub)),
            "out_tok": round(st.mean(x["out_tok"] for x in sub)),
            "preamble%": round(100*sum(x["preamble"] for x in sub)/n),
            "heading_first%": round(100*sum(x["heading_first"] for x in sub)/n),
            "next_end%": round(100*sum(x["next_end"] for x in sub)/n),
            "closer_end": sum(x["closer_end"] for x in sub),
            "time_est%": round(100*sum(x["time_est"] for x in sub)/n),
            "must%": round(100*st.mean(x["must"] for x in sub)),
            "must_full": f'{sum(x["must_full"] for x in sub)}/{n}'}
out = {"overall": {c: agg([x for x in rows if x["cond"] == c]) for c in ("baseline", "adhd")},
       "per_case": {cid: {c: agg([x for x in rows if x["cond"] == c and x["id"] == cid]) for c in ("baseline", "adhd")} for cid in cases}}
# chars stdev per condition per case to show spread
for cid in cases:
    for c in ("baseline", "adhd"):
        v = [x["chars"] for x in rows if x["id"] == cid and x["cond"] == c]
        out["per_case"][cid][c]["chars_min_max"] = [min(v), max(v)]
(HERE/"results"/f"summary-{MODEL}.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(json.dumps(out["overall"], ensure_ascii=False))
for cid, v in out["per_case"].items():
    b, a = v["baseline"], v["adhd"]
    print(cid, b["chars"], a["chars"], f'{round(100*(a["chars"]-b["chars"])/b["chars"])}%', "must", b["must%"], a["must%"], b["must_full"], a["must_full"], b["chars_min_max"], a["chars_min_max"])
