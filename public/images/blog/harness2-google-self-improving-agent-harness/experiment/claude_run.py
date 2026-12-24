"""Shared runner: isolated `claude -p` with an empty config dir, parallel jobs, resumable JSONL results."""
import json, os, subprocess, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

# Work outside the user profile: Claude Code walks up from cwd and would load ~/.claude/CLAUDE.md into every arm.
tempfile.tempdir = os.environ.get("LAB_TMP", tempfile.gettempdir())

def clean_env(config_dir, extra=None):
    env = {k: v for k, v in os.environ.items() if not k.startswith(("CLAUDE", "ANTHROPIC"))}
    env["CLAUDE_CODE_OAUTH_TOKEN"] = os.environ["CLAUDE_CODE_OAUTH_TOKEN"]  # from `claude setup-token`
    env["CLAUDE_CONFIG_DIR"] = str(config_dir)
    env["CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC"] = "1"
    env["CLAUDE_CODE_DISABLE_CLAUDE_MDS"] = "1"
    env["PYTHONUTF8"] = "1"
    env.update(extra or {})
    return env

def claude(prompt, cwd, config_dir, model="sonnet", args=(), timeout=420, stream=False, env=None):
    Path(config_dir).mkdir(parents=True, exist_ok=True)
    cmd = ["claude", "-p", "--model", model, "--output-format", "stream-json" if stream else "json", *args]
    if stream: cmd.append("--verbose")
    t = time.time()
    try:
        p = subprocess.run(cmd, input=prompt, cwd=cwd, env=clean_env(config_dir, env), capture_output=True,
                           text=True, encoding="utf-8", errors="replace", timeout=timeout)
    except subprocess.TimeoutExpired:
        return {"error": "timeout", "wall": round(time.time()-t, 1)}
    events = []
    for line in p.stdout.splitlines():
        try: events.append(json.loads(line))
        except json.JSONDecodeError: pass
    res = next((e for e in reversed(events) if isinstance(e, dict) and e.get("type") == "result"), None)
    if res is None: return {"error": (p.stderr or p.stdout)[-400:], "wall": round(time.time()-t, 1)}
    u = res.get("usage", {})
    out = {"result": res.get("result"), "is_error": res.get("is_error"), "cost": res.get("total_cost_usd"),
           "turns": res.get("num_turns"), "wall": round(time.time()-t, 1), "models": list(res.get("modelUsage", {})),
           "in": u.get("input_tokens"), "out": u.get("output_tokens"),
           "cache_read": u.get("cache_read_input_tokens"), "cache_write": u.get("cache_creation_input_tokens")}
    if stream: out["events"] = events
    return out

def run_jobs(jobs, fn, out_path, workers=5):
    """jobs: list of dicts with unique 'id'. Finished ids are skipped, so an interrupted batch can be re-run."""
    out_path = Path(out_path)
    done = {json.loads(l)["id"] for l in out_path.read_text(encoding="utf8").splitlines()} if out_path.exists() else set()
    todo = [j for j in jobs if j["id"] not in done]
    with ThreadPoolExecutor(workers) as ex, open(out_path, "a", encoding="utf8") as f:
        for j, r in zip(todo, ex.map(fn, todo)):
            f.write(json.dumps({**j, **r}, ensure_ascii=False)+"\n"); f.flush()
            print(j["id"], {k: r.get(k) for k in ("cost","turns","wall","ok","loc","error")}, flush=True)
