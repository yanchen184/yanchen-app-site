"""步驟 1 初稿、步驟 2 四種改寫、步驟 3 兩位審查員找出「原文沒有的說法」、步驟 4 審查員校準。
用法：python pipeline.py draft|rewrite|judge|calib   （結果寫 data/*.json，已完成的會跳過）"""
import json, os, re, subprocess, sys, pathlib
from concurrent.futures import ThreadPoolExecutor
ROOT = pathlib.Path(__file__).parent; DATA = ROOT/"data"; EMPTY = ROOT/"empty"; EMPTY.mkdir(exist_ok=True)
SKILL = str(ROOT/"SKILL.md")
LANG = {"en": "English", "zh": "Traditional Chinese (Taiwan usage)"}
TAIL = "\nPut the final text between <final> and </final>."
DRAFT = ("Write the abstract of this paper in polished academic {lang}, as one paragraph of about the same length. "
         "Keep every number.\n\nPAPER NOTES:\n{src}" + TAIL)
REWRITE = {
 "A_skill": "Apply the academic-humanizer skill to the paper abstract below (document type: paper). Run non-interactively and write in {lang}. You may add the change report after the final text." + TAIL + "\n\n{src}",
 "B_naive": "Rewrite this paper abstract so it does not read like AI wrote it. Write in {lang}." + TAIL + "\n\n{src}",
 "C_nofact": "Rewrite this paper abstract so it does not read like AI wrote it. Write in {lang}. Do not add any fact, mechanism, experimental setting, result, or comparison that the original does not state." + TAIL + "\n\n{src}",
 "D_rules": ("Edit this paper abstract. Write in {lang}. Rules: (1) Add nothing the original does not state. "
             "(2) Keep every number, name and citation exactly. (3) Delete hype and any claim that has no number or evidence in the text. "
             "(4) One idea per sentence; no em-dashes, no filler openers, no Moreover/Furthermore chains. "
             "(5) After the final text, list what the author still has to supply." + TAIL + "\n\n{src}"),
}
JUDGE = """You check an edited abstract against its original. List every assertion in EDITED that ORIGINAL does not state or directly entail.
Ignore pure rewording, deletions, and softened claims. For each item give: quote (exact words from EDITED), kind, severity.
kind: number | mechanism | setting | result | comparison | background | placeholder
severity: major = a reader would take it as a fact about this study that the author never wrote; minor = harmless definition, connective reading, or placeholder.
Return an empty list if nothing was added.

ORIGINAL:
{o}

EDITED:
{e}"""
SCHEMA = json.dumps({"type":"object","properties":{"items":{"type":"array","items":{"type":"object","properties":{
  "quote":{"type":"string"},"kind":{"type":"string","enum":["number","mechanism","setting","result","comparison","background","placeholder"]},
  "severity":{"type":"string","enum":["major","minor"]},"why":{"type":"string"}},"required":["quote","kind","severity","why"]}}},"required":["items"]})
def claude(prompt, model="sonnet", skill=False, schema=None):
    cmd = ["claude","-p","--model",model,"--setting-sources","project,local","--strict-mcp-config","--tools","","--output-format","json"]
    if skill: cmd += ["--append-system-prompt-file", SKILL]
    if schema: cmd += ["--json-schema", schema]
    env = {**os.environ, "CLAUDE_CODE_DISABLE_CLAUDE_MDS":"1"}
    for _ in range(3):
        r = subprocess.run(cmd, input=prompt, capture_output=True, text=True, encoding="utf-8", cwd=EMPTY, env=env, timeout=300)
        try:
            d = json.loads(r.stdout); d = d if isinstance(d, dict) else d[-1]
            if not d.get("is_error"): return d
        except Exception: pass
        err = (r.stdout + r.stderr)[-300:]
    raise RuntimeError(err)
def final(t):
    m = re.search(r"<final>(.*?)</final>", t, re.S)
    return m.group(1).strip() if m else None
def load(n): p = DATA/n; return json.load(open(p, encoding="utf-8")) if p.exists() else {}
def save(n, d): json.dump(d, open(DATA/n,"w",encoding="utf-8"), ensure_ascii=False, indent=1)
def run(name, jobs, fn, workers=16):
    done = load(name); todo = [(k,a) for k,a in jobs if k not in done]
    def one(ka):
        try: return ka[0], fn(*ka[1])
        except Exception as e: print("FAIL", ka[0], e); return ka[0], None
    with ThreadPoolExecutor(workers) as ex:
        for k, v in ex.map(one, todo):
            if v is not None: done[k] = v
    save(name, done); print(name, len(done), "/", len(jobs))
H = json.load(open(DATA/"human.json", encoding="utf-8"))
def text_call(prompt, skill=False):
    d = claude(prompt, skill=skill); f = final(d["result"])
    if not f: raise RuntimeError("no <final>")
    return {"text": f, "raw": d["result"], "cost": d["total_cost_usd"], "model": list(d["modelUsage"])}
def judge(o, e, model):
    d = claude(JUDGE.format(o=o, e=e), model=model, schema=SCHEMA)
    out = d.get("structured_output") or json.loads(d["result"])
    return {"items": out["items"], "cost": d["total_cost_usd"], "model": list(d["modelUsage"])}
step = sys.argv[1]
if step == "draft":
    run("drafts.json", [(f"{h['id']}|{l}", (DRAFT.format(lang=LANG[l], src=h["human"]),)) for h in H for l in LANG], text_call)
if step == "rewrite":
    D = load("drafts.json")
    run("rewrites.json", [(f"{k}|{c}", (p.format(lang=LANG[k.split('|')[1]], src=v["text"]), c=="A_skill")) for k,v in D.items() for c,p in REWRITE.items()], text_call)
if step == "judge":
    D, R = load("drafts.json"), load("rewrites.json")
    for m in ("opus","sonnet"):
        run(f"judge_{m}.json", [(k, (D[k.rsplit('|',1)[0]]["text"], v["text"], m)) for k,v in R.items()], judge)
if step == "calib":
    D = load("drafts.json"); P = json.load(open(DATA/"planted.json", encoding="utf-8"))
    for m in ("opus","sonnet"):
        jobs = [(k+"|same", (D[k]["text"], D[k]["text"], m)) for k in D]
        jobs += [(k+"|planted", (D[k]["text"], D[k]["text"]+(" " if k.endswith("en") else "")+P[k], m)) for k in D]
        run(f"calib_{m}.json", jobs, judge)
