"""10 tasks x (base | context-mode) x N runs. Cost and tokens come from Claude Code's own JSON output."""
import re, subprocess, sys, tempfile
from pathlib import Path
from claude_run import claude, run_jobs
from make_fixture import build
HERE = Path(__file__).parent.resolve()
TASKS = {
 "log": "In logs/app.log, how many lines have level ERROR, and which error code is most frequent among them?",
 "pytest": "Run the test suite with `python -m pytest -v tests` and tell me which qty values fail.",
 "json": "In data/orders.json, what is the total of `cents` for orders with country TW and status paid? Give the exact integer without separators.",
 "review": "Review rules.py. Which functions behave differently from their docstring? List the function names.",
 "yaml": "In deploy/services.yaml two services use the same port. Which two services?",
 "html": "page.html contains a product table. What is the name of the most expensive item?",
 "modules": "The files in modules/ should all use the same TIMEOUT_SECONDS. Which module does not?",
 "fix": "small/slug.py: slugify must also strip leading/trailing whitespace and collapse repeated spaces into one dash. Fix it.",
 "explain": "What does Cache in small/cache.py do when it is full, and what is its default size? Answer in two sentences.",
 "ini": "What is the db pool size in small/config.ini?",
}
def job(j):
    d = Path(tempfile.mkdtemp(prefix="cm_")); truth = build(d)
    r = claude(TASKS[j["task"]], d, HERE/"cfg"/j["arm"], j["model"], ["--permission-mode","bypassPermissions"], timeout=400, stream=True)
    ev = r.pop("events", []); tools, size = [], 0
    for e in ev:
        for c in (e.get("message") or {}).get("content") or [] if isinstance(e.get("message"), dict) else []:
            if isinstance(c, dict) and c.get("type") == "tool_use": tools.append(c["name"])
            if isinstance(c, dict) and c.get("type") == "tool_result": size += len(str(c.get("content")).encode())
    r["tools"] = tools; r["tool_bytes"] = size
    if j["task"] == "fix":
        p = subprocess.run([sys.executable,"-c","from small.slug import slugify as s;assert s('  Hello   Big World ')=='hello-big-world' and s('A b')=='a-b'"],cwd=d,capture_output=True); r["ok"] = p.returncode == 0
    else: r["ok"] = all(re.search(t, (r.get("result") or "").replace(",",""), re.I) for t in truth[j["task"]])
    return r
if __name__ == "__main__":
    n = int(sys.argv[1]); m = "claude-sonnet-5-6"
    run_jobs([dict(id=f"{t}-{a}-{i}", task=t, arm=a, model=m) for i in range(1,n+1) for t in TASKS for a in ("base","cm")], job, HERE/"results.jsonl", workers=4)
