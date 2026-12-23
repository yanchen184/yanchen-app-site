"""把 data/*.json 組成單檔結果頁 ../humanizer-fabrication-results.html。用法：python build_page.py"""
import json, re, statistics as st
L = lambda n: json.load(open(f"data/{n}.json", encoding="utf-8"))
from tells import c as tells
H, HY, RW = {h["id"]: h for h in L("human")}, L("hype"), L("rewrites2")
JO, JS, DK = L("judge2_opus"), L("judge2_sonnet"), L("detect2_desklib")
COND = ["B_naive", "A_skill", "C_nofact", "D_rules"]
major = lambda J, k: [i["quote"] for i in J[k]["items"] if i["severity"] == "major"]
rows = []
for k, v in RW.items():
    p = k.split("|")
    if p[0] == "fed": continue
    o, s = major(JO, k), major(JS, k)
    rows.append({"p": p[0], "l": p[1], "c": p[2], "m": p[3], "t": v["text"], "o": o, "s": s, "both": bool(o and s)})
hits = {c: {m: sum(r["both"] for r in rows if r["c"] == c and r["m"] == m) for m in ("haiku", "sonnet", "opus")} for c in COND}
def strip(c):
    return [[k.split("|")[0], v["desklib"]] for k, v in DK.items() if k.split("|")[1] == "en" and (k.split("|")[2] == c)]
det = {c: strip(c) for c in ["hype"] + COND}
stat = {}
for l in ("en", "zh"):
    for c in ["hype"] + COND:
        T = [HY[f"{h}|{l}"]["text"] for h in H] if c == "hype" else [r["t"] for r in rows if r["l"] == l and r["c"] == c]
        x = [tells(t, l) for t in T]
        stat[f"{l}|{c}"] = [round(st.mean(a for a, _ in x), 1), round(st.mean(b for _, b in x))]
data = {"rows": rows, "hype": {k: v["text"] for k, v in HY.items()}, "titles": {k: h["title"] for k, h in H.items()}, "hits": hits, "det": det, "stat": stat}
html = open("page.template.html", encoding="utf-8").read().replace("/*DATA*/null", json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))
open("../humanizer-fabrication-results.html", "w", encoding="utf-8", newline="\n").write(html)
print(hits); print(stat); print({c: (round(st.median(x[1] for x in v), 3), sum(x[1] >= .5 for x in v), len(v)) for c, v in det.items()})
