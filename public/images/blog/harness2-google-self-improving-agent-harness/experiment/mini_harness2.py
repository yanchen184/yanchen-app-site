"""Mini Harness²: a frozen weak executor, an editable harness, Propose-Probe-Compose without any ground truth.

executor: claude-haiku-4-5, one shot, no tools, writes a program that the framework runs
editors:  claude-sonnet-5-6, file tools only (no shell), never see the correct answer
usage: python mini_harness2.py train | eval | stats
"""
import json, math, shutil, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from claude_run import claude, run_jobs
from ledger import POLICY, make, make_v2, POLICY_V2
from local_exec import BASE_SYSTEM, execute
H = Path(__file__).parent.resolve(); RUN = H/"run"; EXEC, EDIT = "claude-haiku-4-5", "claude-sonnet-5-6"
RULES = """The harness is the folder harness/: SYSTEM.md (system prompt of the executor) and optional helpers/*.py (copied next to the program, importable by module name).
The executor is a small frozen model. It sees SYSTEM.md, the task text and the first 8 data rows, then writes one Python program with no chance to retry.
Nobody knows the correct answer. Judge only from the evidence: programs, outputs, errors, disagreements between runs, and the input files.
SYSTEM.md must still ask for one complete program in a ```python block. The harness must work for other files and for other policies of the same kind, so never write answers or file-specific values into it, and tell the executor to read the policy in the task."""
ROLE = {
 "inv": "Improve HOW the executor works: procedure, checks, reusable helper code. Leave domain rules alone.",
 "dom": "Improve WHAT the executor knows: data formats and domain rules that the evidence shows it gets wrong. Leave procedure alone.",
 "compose": "candidates/inv and candidates/dom are two edited harnesses, evidence/ holds one probe run of each next to the base runs. Merge what the evidence supports into harness/. Keep the base if neither helped.",
 "oneshot": "Improve the harness so that the executor solves tasks like this one correctly.",
}
def edit(role, harness, evidence, task_text, ledger, extra=None):
    d = Path(tempfile.mkdtemp(prefix="ed_")); shutil.copytree(harness, d/"harness"); (d/"TASK.md").write_text(task_text, encoding="utf8"); (d/"ledger.csv").write_text(ledger, encoding="utf8")
    if evidence: (d/"evidence").mkdir(); [(d/"evidence"/f"{n}.md").write_text(f"answer written: {r['got']}\n\n## program\n```python\n{r['code']}\n```\n\n## output\n{r['output']}\n", encoding="utf8") for n, r in evidence.items()]
    for n, p in (extra or {}).items(): shutil.copytree(p, d/"candidates"/n)
    if (RUN/"library.md").exists() and role != "oneshot": shutil.copy(RUN/"library.md", d/"LIBRARY.md")
    prompt = f"{RULES}\n\nYour job: {ROLE[role]}\n\nRead TASK.md, ledger.csv" + (", evidence/" if evidence else "") + (", LIBRARY.md" if (d/"LIBRARY.md").exists() else "") + ", then edit harness/ in place. Finish with a three-line summary: what you changed, which evidence supports it, what stays unproven."
    r = claude(prompt, d, H/"cfg", EDIT, ["--permission-mode","acceptEdits","--disallowedTools","Bash","PowerShell"], timeout=600); return d/"harness", r
def save(src, name): p = RUN/name; shutil.rmtree(p, ignore_errors=True); shutil.copytree(src, p); return p
def train():
    RUN.mkdir(exist_ok=True); base = RUN/"h0"; base.mkdir(exist_ok=True); (base/"SYSTEM.md").write_text(BASE_SYSTEM+"\n", encoding="utf8")
    cur, log = base, []
    text, _ = make(900, 40); one, r = edit("oneshot", base, None, POLICY, text); save(one, "oneshot"); log.append({"step":"oneshot","cost":r["cost"],"note":r["result"]})
    for k, seed in enumerate((901, 902, 903), 1):
        text, truth = make(seed, 40); run = lambda h: execute(EXEC, h, POLICY, text, truth)
        with ThreadPoolExecutor(2) as ex:
            b = list(ex.map(run, [cur, cur])); ev = {"base1": b[0], "base2": b[1]}
            (inv, ri), (dom, rd) = ex.map(lambda x: edit(x, cur, ev, POLICY, text), ("inv","dom"))
            p = list(ex.map(run, [inv, dom]))
        new, rc = edit("compose", cur, {**ev, "inv": p[0], "dom": p[1]}, POLICY, text, {"inv": inv, "dom": dom}); cur = save(new, f"h{k}"); f = run(cur)
        with open(RUN/"library.md", "a", encoding="utf8") as lib: lib.write(f"## task {k}\n{rc['result']}\n\n")
        log.append({"step": k, "ok": dict(base=[x["ok"] for x in b], inv=p[0]["ok"], dom=p[1]["ok"], composed=f["ok"]), "cost": sum(x["cost"] for x in (ri, rd, rc)), "notes": {"inv": ri["result"], "dom": rd["result"], "compose": rc["result"]}})
        print(json.dumps(log[-1]["ok"]), round(log[-1]["cost"],3), flush=True)
    (RUN/"train_log.json").write_text(json.dumps(log, ensure_ascii=False, indent=1), encoding="utf8")
def ev_job(j): 
    text, truth = (make if j["policy"]=="same" else make_v2)(j["seed"], 40); return execute(EXEC, RUN/j["arm"], POLICY if j["policy"]=="same" else POLICY_V2, text, truth)
def evaluate(): run_jobs([dict(id=f"{p}-{a}-{s}", policy=p, arm=a, seed=s) for p, n in (("same",25),("changed",15)) for s in range(1, n+1) for a in ("h0","h3","oneshot")], ev_job, H/"eval.jsonl", workers=6)
def wilson(k, n): z=1.96; c=(k+z*z/2)/(n+z*z); w=z*math.sqrt(k*(n-k)/n+z*z/4)/(n+z*z); return f"{c-w:.0%}-{c+w:.0%}"
def stats():
    rows = {(r["policy"], r["arm"], r["seed"]): r["ok"] for r in map(json.loads, open(H/"eval.jsonl", encoding="utf8"))}
    for p in ("same","changed"):
        seeds = sorted({s for q, _, s in rows if q == p}); n = len(seeds)
        for a in ("h0","h3","oneshot"): k = sum(rows[p,a,s] for s in seeds); print(p, a, f"{k}/{n} = {k/n:.0%}, 95% CI {wilson(k,n)}")
        for a, b in (("h0","h3"),("h0","oneshot"),("oneshot","h3")):
            up = sum(rows[p,b,s] and not rows[p,a,s] for s in seeds); dn = sum(rows[p,a,s] and not rows[p,b,s] for s in seeds); m = up+dn
            pv = min(1, 2*sum(math.comb(m,i) for i in range(min(up,dn)+1))/2**m) if m else 1; print(f"   McNemar {a} -> {b}: fixed {up}, broke {dn}, exact p = {pv:.2g}")
if __name__ == "__main__": {"train": train, "eval": evaluate, "stats": stats}[sys.argv[1]]()
