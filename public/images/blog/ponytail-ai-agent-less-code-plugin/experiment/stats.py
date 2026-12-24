"""Summarise results.jsonl: product code and self-check code are counted separately."""
import collections, csv, json, math, random, re, statistics as st
rows = [json.loads(l) for l in open("results.jsonl", encoding="utf8")]
T = ["email","debounce","csv","countdown","ratelimit","datepicker","expenses","todo"]; A = ["none","oneline","ponytail"]
def code_lines(t):
    t = re.sub(r'"""[\s\S]*?"""|/\*[\s\S]*?\*/|\{/\*[\s\S]*?\*/\}', "", t)
    return [l for l in t.splitlines() if l.strip() and not l.strip().startswith(("#", "//"))]
from pathlib import Path
BASE = sum(len(code_lines(p.read_text(encoding="utf8"))) for p in Path("repo_date").rglob("*.jsx"))
def split(r):
    prod = chk = 0
    for n, t in r["files"].items():
        if n.endswith((".md",".csv",".json")): continue
        L = code_lines(t)
        if "test" in n.lower(): chk += len(L); continue
        i = next((k for k, l in enumerate(L) if re.search(r"__name__|require\.main|^def (_?self_?test|_?demo|_?test|_?check|_?self_?check)", l)), None)
        if i is not None and "assert" in "\n".join(L[i:]): chk += len(L)-i; prod += i
        else: prod += len(L)
    return prod - (BASE if r["task"] == "datepicker" else 0), chk
for r in rows: r["prod"], r["chk"] = split(r); r["both"] = r["prod"]+r["chk"]
out = {}
for m in dict.fromkeys(r["model"] for r in rows):
    g = collections.defaultdict(list); [g[r["task"],r["arm"]].append(r) for r in rows if r["model"]==m]; med = lambda t,a,k: st.median(x[k] for x in g[t,a]); print(m)
    for t in T: print(f"{t:10}", *[f"{a} {med(t,a,'prod'):g}+{med(t,a,'chk'):g} ${med(t,a,'cost'):.3f} {med(t,a,'wall'):.0f}s {sum(x['ok'] for x in g[t,a])}/{len(g[t,a])} |" for a in A])
    for a in A[1:]:
        for k in ("prod","both","cost","wall","out"):
            q = [math.log(med(t,a,k)/med(t,"none",k)) for t in T]; rng = random.Random(1); b = sorted(st.mean(rng.choices(q,k=len(q))) for _ in range(4000)); pc = lambda v: round(100*(math.exp(v)-1))
            out[f"{m}|{a}|{k}"] = (pc(st.mean(q)), pc(b[100]), pc(b[3900])); print("  ", a, k, "%+d%% [%+d..%+d]" % out[f"{m}|{a}|{k}"])
    out[f"{m}|table"] = {t: {a: [med(t,a,k) for k in ("prod","chk","cost","wall")] for a in A} for t in T}
    print("   ships a check", {a: sum(x["chk"]>0 for t in T for x in g[t,a]) for a in A}, "of", sum(len(g[t,"none"]) for t in T))
json.dump(out, open("summary.json","w"), indent=1)
with open("results.csv","w",newline="",encoding="utf8") as f:
    w = csv.writer(f); w.writerow(["model","task","arm","run","passed","product_lines","check_lines","cost_usd","seconds","output_tokens"])
    for r in rows: w.writerow([r["model"],r["task"],r["arm"],r["id"].rsplit("-",1)[1],r["ok"],r["prod"],r["chk"],round(r["cost"],4),r["wall"],r["out"]])
