"""find-skills hit-rate bench: 10 needs x N runs in an isolated CLAUDE_CONFIG_DIR + sandbox with only find-skills."""
import json, os, re, subprocess, sys, pathlib
from concurrent.futures import ThreadPoolExecutor
HERE = pathlib.Path(__file__).parent
N = int(sys.argv[1]); SANDBOX = sys.argv[2]; CFG = sys.argv[3]
OUT = HERE / "results" / "runs.jsonl"
needs = json.loads((HERE / "needs.json").read_text(encoding="utf-8"))
ALLOWED = ["Skill", "Bash(npx -y skills find:*)", "Bash(npx skills find:*)", "WebFetch(domain:skills.sh)", "WebFetch(domain:github.com)", "Read"]
PROMPT = "我想{need}，有沒有現成的 skill 可以用？列出推薦就好，先不要安裝。"
def call(job):
    n, i = job
    p = subprocess.run(["claude", "-p", "--allowedTools", *ALLOWED, "--output-format", "stream-json", "--verbose"],
                       input=PROMPT.format(need=n["need"]), capture_output=True, text=True, encoding="utf-8",
                       cwd=SANDBOX, env=dict(os.environ, CLAUDE_CONFIG_DIR=CFG, DISABLE_TELEMETRY="1"))
    tools, res = [], None
    for line in p.stdout.splitlines():
        try: d = json.loads(line)
        except ValueError: continue
        if d.get("type") == "assistant":
            for b in d["message"]["content"]:
                if b["type"] == "tool_use": tools.append({"name": b["name"], "input": b["input"]})
        elif d.get("type") == "result": res = d
    text = res["result"] if res else ""
    return {"id": n["id"], "run": i, "need": n["need"], "tools": tools, "text": text,
            "recommended": list(dict.fromkeys(re.findall(r"[\w.-]+/[\w.-]+@[\w.:-]+", text))),
            "denials": res.get("permission_denials", []) if res else None,
            "num_turns": res.get("num_turns") if res else None, "cost_usd": res.get("total_cost_usd") if res else None,
            "duration_ms": res.get("duration_ms") if res else None, "models": list((res or {}).get("modelUsage", {}).keys())}
done = set()
if OUT.exists():
    done = {(r["id"], r["run"]) for r in map(json.loads, OUT.read_text(encoding="utf-8").splitlines())}
jobs = [(n, i) for i in range(N) for n in needs if (n["id"], i) not in done]
OUT.parent.mkdir(exist_ok=True)
with ThreadPoolExecutor(3) as ex, OUT.open("a", encoding="utf-8") as f:
    for r in ex.map(call, jobs):
        f.write(json.dumps(r, ensure_ascii=False) + "\n"); f.flush()
        print(r["id"], r["run"], len(r["tools"]), r["recommended"][:3], r["cost_usd"], flush=True)
