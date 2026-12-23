"""i-have-adhd A/B: 6 cases x 2 conditions x N runs, isolated from user settings."""
import json, os, re, subprocess, sys, pathlib
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).parent
N = int(sys.argv[1]) if len(sys.argv) > 1 else 5
MODEL = sys.argv[2] if len(sys.argv) > 2 else "sonnet"
NOTHINK = os.environ.get("MAX_THINKING_TOKENS") == "0"
OUT = HERE / "results" / f"runs-{MODEL}{'-nothink' if NOTHINK else ''}.jsonl"
BASE = "You are a helpful assistant."
skill = (HERE / "SKILL-v0.5.0.md").read_text(encoding="utf-8")
SKILL_BODY = re.sub(r"^---\n.*?\n---\n", "", skill, flags=re.S).strip()
cases = json.loads((HERE / "cases.json").read_text(encoding="utf-8"))

def call(job):
    case, cond, i = job
    sp = BASE if cond == "baseline" else BASE + "\n\n" + SKILL_BODY
    p = subprocess.run(["claude", "-p", "--model", MODEL, "--tools", "", "--setting-sources", "",
                        "--system-prompt", sp, "--output-format", "stream-json", "--verbose"],
                       input=case["prompt"], capture_output=True, text=True, encoding="utf-8")
    thinking_blocks, res = 0, None
    for line in p.stdout.splitlines():
        d = json.loads(line)
        if d.get("type") == "assistant":
            thinking_blocks += sum(b["type"] == "thinking" for b in d["message"]["content"])
        elif d.get("type") == "result":
            res = d
    return {"id": case["id"], "type": case["type"], "cond": cond, "run": i,
            "text": res["result"], "thinking_blocks": thinking_blocks,
            "output_tokens": res["modelUsage"][next(k for k in res["modelUsage"] if MODEL in k)]["outputTokens"],
            "cost_usd": res["total_cost_usd"], "duration_ms": res["duration_ms"]}

done = set()
if OUT.exists():
    for line in OUT.read_text(encoding="utf-8").splitlines():
        r = json.loads(line); done.add((r["id"], r["cond"], r["run"]))
jobs = [(c, cond, i) for i in range(N) for c in cases for cond in ("baseline", "adhd")
        if (c["id"], cond, i) not in done]
OUT.parent.mkdir(exist_ok=True)
with ThreadPoolExecutor(4) as ex, OUT.open("a", encoding="utf-8") as f:
    for r in ex.map(call, jobs):
        f.write(json.dumps(r, ensure_ascii=False) + "\n"); f.flush()
        print(r["id"], r["cond"], r["run"], len(r["text"]), flush=True)
