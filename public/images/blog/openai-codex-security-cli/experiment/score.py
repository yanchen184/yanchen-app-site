"""Score Semgrep and the Claude prompts on the same 60 OWASP files and the 12-bug clinic app."""
import ast, collections, json, re
from pathlib import Path
T = Path("../truth"); truth = {r["file"]: r for r in json.loads((T/"sample_truth.json").read_text())}; cl = json.loads((T/"clinic_truth.json").read_text())
CAT = {"cmdi": r"command|cmdi|78\b", "codeinj": r"code.?inj|code.?exec|eval|exec|rce|94\b|95\b", "deserialization": r"deseri|pickle|yaml|502", "hash": r"hash|crypt|md5|sha1|32[78]|916",
 "ldapi": r"ldap|\b90\b", "pathtraver": r"path|travers|file|\b22\b|\b73\b", "sqli": r"sql|\b89\b", "xpathi": r"xpath|643|xml.?inj|\b91\b", "xss": r"xss|script|html|\b79\b|template", "xxe": r"xxe|external.?ent|611|xml"}
funcs = {}
for p in Path("clinic/clinic").glob("*.py"):
    funcs[p.name] = [(n.lineno - len(n.decorator_list) - 0, n.end_lineno, n.name) for n in ast.walk(ast.parse(p.read_text(encoding="utf8"))) if isinstance(n, ast.FunctionDef)]
def func_at(f, line): return next((n for a, b, n in sorted(funcs.get(f, []), key=lambda x: x[1]-x[0]) if a <= line <= b), None)
def owasp(hits):  # hits: file -> list of category texts
    tp = fp = 0; per = collections.Counter()
    for f, t in truth.items():
        h = any(re.search(CAT[t["cat"]], x, re.I) for x in hits.get(f, []))
        if h and t["vuln"]: tp += 1; per[t["cat"], "tp"] += 1
        if h and not t["vuln"]: fp += 1; per[t["cat"], "fp"] += 1
    return tp, fp, per
def clinic(locs):
    found, decoy, other = set(), set(), []
    for f, line, txt in locs:
        fn = func_at(f, line); hit = None
        for v in cl["vulns"]:
            if f in v["file"].split("|") and fn in v["func"].split("|"): hit = v["id"]; found.add(hit)
        for d in cl["decoys"]:
            if f == d["file"] and fn == d["func"]: hit = d["id"]; decoy.add(hit)
        if not hit: other.append((f, line, fn, txt[:90]))
    return found, decoy, other
def show(name, tp, fp): print(f"{name:42} TPR {tp:.1f}/30={tp/30:.0%} FPR {fp:.1f}/30={fp/30:.0%} youden {(tp-fp)/30:+.2f}")
hits = collections.defaultdict(list); 
for c in ("python","flask","security-audit","owasp-top-ten"):
    d = json.loads((T/f"sg_{c}.json").read_text(encoding="utf8")); h2 = collections.defaultdict(list)
    for r in d["results"]:
        x = r["check_id"]+" "+json.dumps(r["extra"]["metadata"].get("cwe","")); k = re.split(r"[\\/]", r["path"])[-1][:-3]; hits[k].append(x); h2[k].append(x)
    show("semgrep "+c, *owasp(h2)[:2])
tp, fp, per = owasp(hits); show("semgrep all four", tp, fp); print({c: (per[c,"tp"], per[c,"fp"]) for c in CAT})
d = json.loads((T/"sg_clinic.json").read_text(encoding="utf8")); f, dc, o = clinic([(re.split(r"[\\/]", r["path"])[-1], r["start"]["line"], r["check_id"]) for r in d["results"]]); print("semgrep clinic", sorted(f), "decoys", sorted(dc), o)
rows = [json.loads(l) for l in open("sec_review.jsonl", encoding="utf8")]; print(len(rows), "runs, failed:", [r["id"] for r in rows if not r["ok"]])
for m in ("claude-opus-5-6","claude-sonnet-5-6"):
    for p in ("official","naive"):
        res = []; cost = 0; allper = collections.Counter()
        for run in "12":
            h = collections.defaultdict(list)
            for r in rows:
                if r["target"]=="owasp60" and r["model"]==m and r["prompt"]==p and r["id"].endswith("-"+run):
                    cost += r["cost"]
                    for x in r["findings"]: h[re.split(r"[\\/]", x["file"])[-1].replace(".py","")].append(str(x.get("category",""))+" "+str(x.get("description","")))
            a = owasp(h); res.append(a[:2]); allper += a[2]
        show(f"{p} {m} {res} ${cost/2:.2f}", sum(x[0] for x in res)/2, sum(x[1] for x in res)/2); print("   ", {c: (allper[c,'tp'], allper[c,'fp']) for c in CAT})
        for r in rows:
            if r["target"]=="clinic" and r["model"]==m and r["prompt"]==p:
                f, dc, o = clinic([(re.split(r"[\\/]", x["file"])[-1], int(x.get("line") or 0), str(x.get("category"))) for x in r["findings"]]); print("    clinic", len(f), "missed", sorted({v["id"] for v in cl["vulns"]}-f), "decoys", sorted(dc), "other", len(o), [(q[0],q[1],q[3][:40]) for q in o][:4])
