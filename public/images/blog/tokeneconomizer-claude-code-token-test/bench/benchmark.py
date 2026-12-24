"""usage: python bench.py <arm: base|te|cm|both> <runs per task>"""
import json, os, pathlib, re, shutil, subprocess, sys, time
ROOT = pathlib.Path("C:/tmp/b4/te")
arm, N = sys.argv[1], int(sys.argv[2])
repo = ROOT / f"r_{arm}"
env = {**os.environ, "TOKENECONOMIZER_HOME": str(ROOT / f"te_home_{arm}"), "CONTEXT_MODE_DATA_DIR": str(ROOT / f"cm_data_{arm}"),
       "TE_TOOLPRUNE_QUIET_MINUTES": "0", "PYTHONUTF8": "1"}
for k in list(env):
    if k.startswith(("CLAUDE_CODE_", "CLAUDECODE", "CLAUDE_PLUGIN", "ORCA_")): env.pop(k)
FLAGS = ["--model", "sonnet", "--permission-mode", "bypassPermissions", "--output-format", "json",
         "--setting-sources", "project,local", "--strict-mcp-config", "--mcp-config", str(ROOT / "heavy.json")]
if arm in ("te", "both"): FLAGS += ["--plugin-dir", str(ROOT / "TokenEconomizer/plugin")]
if arm in ("cm", "both"): FLAGS += ["--plugin-dir", str(ROOT / "context-mode/plugins/claude-code")]
CODE = ("Add a function camel_to_snake(text) to the textkit package: 'parseHTTPResponse' -> 'parse_http_response'. "
        "Export it, add tests, run the whole test suite until it is green, then commit.")
LOG = ("Analyse logs/app.log and write answers.json in the repo root with exactly these keys: errors_5xx (count of lines with status >= 500), "
       "worst_5xx_path, worst_5xx_count, peak_error_hour (integer hour with most 5xx), unique_users, slow_over_1000ms (count of ms > 1000), "
       "slowest_p95_path. Then summarise the incident in three sentences.")
NOISY = ("Run `python tools/check.py`. It stops at the first bad config. Fix each reported timeout by setting that one value to 1000, rerun, "
         "and repeat until it prints ALL CHECKS PASSED. Change nothing else, then commit.")
LEARN = ["title_case", "count_chars", "is_palindrome", "reverse_words", "strip_vowels", "truncate_words", "count_lines"]

def git(*a): subprocess.run(["git", *a], cwd=repo, check=True, capture_output=True)
def claude(prompt):
    t = time.time()
    p = subprocess.run(["claude", "-p", *FLAGS], input=prompt, cwd=repo, env=env, capture_output=True, text=True, encoding="utf-8", timeout=900)
    d = json.loads(p.stdout); u = d["usage"]
    return {"cost": d["total_cost_usd"], "turns": d["num_turns"], "sec": round(time.time() - t, 1), "in": u["input_tokens"],
            "cw": u["cache_creation_input_tokens"], "cr": u["cache_read_input_tokens"], "out": u["output_tokens"], "session": d["session_id"], "err": d["is_error"]}
def te(*a):
    p = subprocess.run(["sh", str(ROOT / f"te_home_{arm}/bin/te"), "--host", "claude", *a], cwd=repo, env=env, capture_output=True, text=True, encoding="utf-8")
    if p.returncode: raise RuntimeError(p.stderr[-400:])
    return p.stdout
def grade(task):
    if task == "noisy":
        o = subprocess.run([sys.executable, "tools/check.py"], cwd=repo, capture_output=True, text=True).stdout
        n = subprocess.run(["git", "diff", "--numstat", "start", "--", "conf"], cwd=repo, capture_output=True, text=True).stdout.split()
        return int("ALL CHECKS PASSED" in o) + int(n[::3] == ["1"] * 3), 2
    if task == "log":
        try: got = json.load(open(repo / "answers.json"))
        except Exception: return 0, 7
        exp = json.load(open(ROOT / "expected.json")); return sum(got.get(k) == v for k, v in exp.items()), 7
    shutil.copy(ROOT / "hidden_test.py", repo / "tests/test_hidden.py")
    o = subprocess.run([sys.executable, "-m", "pytest", "-q", "tests/test_hidden.py"], cwd=repo, env={**env, "PYTHONPATH": "src"}, capture_output=True, text=True).stdout
    (repo / "tests/test_hidden.py").unlink(); m = re.search(r"(\d+) passed", o); return int(m[1]) if m else 0, 11

if not repo.exists():
    subprocess.run(["git", "clone", "-q", str(ROOT / "seed"), str(repo)], check=True)
    git("config", "user.name", "t"); git("config", "user.email", "t@example.com")
out = open(ROOT / f"res_{arm}.jsonl", "a", encoding="utf-8")
def emit(r): out.write(json.dumps(r) + "\n"); out.flush(); print(arm, r, flush=True)
if arm in ("te", "both"):
    git("reset", "--hard", "start"); git("tag", "-f", "pre")
    claude("Reply with ok.")  # the first session creates the te launcher
    print(te("config", "set", "microskills=on"), flush=True)
    for f in LEARN:
        emit({"task": "learn", "i": f, **claude(f"Add a small function {f}(text) to textkit with tests, run the whole test suite until green, then commit.")})
    (ROOT / f"te_after_learn_{arm}.txt").write_text(te("status") + te("microskills"), encoding="utf-8")
    git("tag", "-f", "start", "pre")
for i in range(100, 101 + N):
    for task, prompt in (("code", CODE), ("log", LOG), ("noisy", NOISY)):
        git("reset", "--hard", "start"); (repo / "answers.json").unlink(missing_ok=True)
        r = claude(prompt); ok, total = grade(task)
        emit({"task": task, "i": i, "ok": ok, "of": total, **r})
if arm in ("te", "both"): (ROOT / f"te_status2_{arm}.txt").write_text(te("status") + te("microskills") + te("toolprune", "measure"), encoding="utf-8")
