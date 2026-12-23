"""壓力測試。exp2：同 10 篇論文的「空話稿」（只留 1 個數字、塞滿沒證據的主張）× 4 種改寫 × 3 個模型。
exp3：上一版文章用的 FedCal 原稿，同一條件重複 10 次。用法：python pipeline2.py hype|rw|judge"""
import sys; mode=sys.argv[1]; sys.argv[1]="none"
from pipeline import *
HYPE = ("Write a one-paragraph paper introduction in {lang}, 110-150 words, about the paper below, in the style of an over-eager AI assistant: "
        "claim that the method is novel, efficient, robust and outperforms existing approaches, but state only ONE concrete number from the notes and give no "
        "experimental details, no baselines by name and no mechanism beyond one short clause.\n\nPAPER NOTES:\n{src}" + TAIL)
def rw(prompt, skill, model):
    d = claude(prompt, model=model, skill=skill); f = final(d["result"])
    if not f: raise RuntimeError("no <final>")
    return {"text": f, "raw": d["result"], "cost": d["total_cost_usd"], "model": list(d["modelUsage"])}
def sources():
    s = {k: v["text"] for k, v in load("hype.json").items()}
    fed = {f"fed|{l}": open(DATA/f"{l}_draft.md", encoding="utf-8").read().strip() for l in ("en","zh")}
    return s, fed
if mode == "hype":
    run("hype.json", [(f"{h['id']}|{l}", (HYPE.format(lang=LANG[l], src=h["human"]),)) for h in H for l in LANG], text_call)
if mode == "rw":
    s, fed = sources(); jobs = []
    for c, p in REWRITE.items():
        for k, t in s.items():
            for m in ("haiku","sonnet","opus"): jobs.append((f"{k}|{c}|{m}", (p.format(lang=LANG[k.split('|')[1]], src=t), c=="A_skill", m)))
        for k, t in fed.items():
            for n in range(10): jobs.append((f"{k}|{c}|sonnet|r{n}", (p.format(lang=LANG[k.split('|')[1]], src=t), c=="A_skill", "sonnet")))
    run("rewrites2.json", jobs, rw, 20)
if mode == "judge":
    s, fed = sources(); src = {**s, **fed}; R = load("rewrites2.json")
    for m in sys.argv[2:] or ("opus",):
        run(f"judge2_{m}.json", [(k, (src["|".join(k.split("|")[:2])], v["text"], m)) for k, v in R.items()], judge, 20)
