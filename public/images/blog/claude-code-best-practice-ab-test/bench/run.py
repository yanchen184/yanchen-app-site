"""在同一個功能任務上比較各種做法。用法: python run.py <次數> <做法,做法,...> [並行數]"""
import json, os, pathlib, re, shutil, subprocess, sys, tempfile, threading, time, uuid
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).parent.resolve()
WORK = pathlib.Path(tempfile.gettempdir()) / "ccbp-runs"
MODEL = os.environ.get("BENCH_MODEL", "sonnet")
TASK = os.environ.get("BENCH_TASK", "coupon")  # coupon：加功能；bugs：找出 10 個 bug
DOCS = os.environ.get("BENCH_DOCS", "yes")
TAG = f"{TASK}-{MODEL}-{'docs' if DOCS == 'yes' else 'nodocs'}"
FIXTURE = HERE / ("fixture" if TASK == "coupon" else "fixture-bugs")
TOTAL = 25 if TASK == "coupon" else 26
OUT = HERE / "results" / f"runs-{TAG}.jsonl"
DIFFS = HERE / "results" / "diffs" / TAG
HOME = pathlib.Path.home().as_posix()
SETTINGS = {"claudeMdExcludes": [f"{HOME}/.claude/**", f"{HOME}/AGENTS*.md", "**/claude-dotfiles/**"]}
ENV = {k: v for k, v in os.environ.items() if not k.startswith(("CLAUDE", "ORCA")) or k == "CLAUDE_CONFIG_DIR"}
ENV["CLAUDE_CODE_DISABLE_AUTO_MEMORY"] = "1"
P = json.loads((HERE / "prompts.json").read_text(encoding="utf-8"))
LOCK = threading.Lock()


def claude(cwd, prompt, *, prior=None, mode="bypassPermissions", settings=None, model=None):
    cmd = [shutil.which("claude"), "-p", "--model", model or MODEL, "--setting-sources", "project",
           "--settings", json.dumps({**SETTINGS, **(settings or {})}), "--strict-mcp-config",
           "--permission-mode", mode, "--output-format", "stream-json", "--verbose"]
    if prior:
        cmd += ["--resume", prior["session"]]
    started = time.time()
    p = subprocess.run(cmd, input=prompt, capture_output=True, text=True, encoding="utf-8", cwd=cwd, env=ENV, timeout=2400)
    main, tools, result, seen = [], [], None, set()
    for line in p.stdout.splitlines():
        try:
            d = json.loads(line)
        except json.JSONDecodeError:
            continue
        if d.get("type") == "assistant":
            m = d["message"]
            if not d.get("parent_tool_use_id") and m["id"] not in seen:
                seen.add(m["id"])
                u = m["usage"]
                main.append(u["input_tokens"] + u["cache_creation_input_tokens"] + u["cache_read_input_tokens"])
            for b in m["content"]:
                if b["type"] == "tool_use":
                    tools.append({"name": b["name"], "sub": bool(d.get("parent_tool_use_id")),
                                  "arg": str(b["input"].get("command") or b["input"].get("file_path") or "")[:200]})
        elif d.get("type") == "result":
            result = d
    if result is None or result.get("is_error"):
        raise RuntimeError(f"claude failed: {(result or {}).get('result')} {p.stderr[-400:]}")
    usage = result["modelUsage"].values()
    # 續接 session 時，result 的費用與 token 是整個 session 的累計值，扣掉前一輪才是這一輪
    cumulative = {"cost": result["total_cost_usd"],
                  "input": sum(u["inputTokens"] for u in usage), "output": sum(u["outputTokens"] for u in usage),
                  "cache_read": sum(u["cacheReadInputTokens"] for u in usage),
                  "cache_write": sum(u["cacheCreationInputTokens"] for u in usage)}
    before = prior["cumulative"] if prior else dict.fromkeys(cumulative, 0)
    return {"session": result["session_id"], "text": result["result"], **{k: round(v - before[k], 6) for k, v in cumulative.items()}, "cumulative": cumulative,
            "models": sorted(result["modelUsage"]),
            "seconds": round(time.time() - started, 1), "turns": result["num_turns"],
            "peak_context": max(main), "first_context": main[0], "tools": tools,
            "version": subprocess.run([cmd[0], "--version"], capture_output=True, text=True).stdout.strip()}


def merge(a, b):
    total = {k: round(a[k] + b[k], 6) for k in ("cost", "seconds", "turns", "input", "output", "cache_read", "cache_write")}
    return {**b, **total, "tools": a["tools"] + b["tools"], "peak_context": max(a["peak_context"], b["peak_context"])}


def fresh(arm, i):
    d = WORK / uuid.uuid4().hex[:8] / "tiny-shop"
    shutil.copytree(FIXTURE, d)
    if DOCS != "yes":
        shutil.rmtree(d / "docs")
        readme = d / "README.md"
        readme.write_text("".join(l for l in readme.read_text(encoding="utf-8").splitlines(True) if "docs/" not in l), encoding="utf-8", newline="\n")
    git(d, "init", "-q"); git(d, "add", "-A"); git(d, "commit", "-qm", "init")
    return d


def git(d, *a):
    return subprocess.run(["git", "-c", "user.name=bench", "-c", "user.email=bench@example.com", *a],
                          cwd=d, capture_output=True, text=True, encoding="utf-8").stdout


def score(d):
    env = {**ENV, "TARGET": str(d)}
    r = subprocess.run(["node", "--test", "--test-reporter=tap", str(HERE / "hidden" / f"{TASK}.hidden.test.js")],
                       capture_output=True, text=True, encoding="utf-8", env=env, timeout=120).stdout
    checks = {m[2][:2]: m[1] == "ok" for m in re.finditer(r"^(ok|not ok) \d+ - (\d\d .*)$", r, re.M)}
    own = subprocess.run(["node", "--test"], cwd=d, capture_output=True, text=True, env=ENV, timeout=120).returncode == 0
    return {"passed": sum(checks.values()), "total": TOTAL, "failed": [k for k in sorted(checks) if not checks[k]], "own_tests_green": own}


def finish(arm, i, d, r, extra=None):
    git(d, "add", "-A")
    diff = git(d, "diff", "--cached", "HEAD~0") or git(d, "diff", git(d, "rev-list", "--max-parents=0", "HEAD").strip(), "HEAD")
    DIFFS.mkdir(parents=True, exist_ok=True)
    (DIFFS / f"{arm}-{i}.diff").write_text(diff, encoding="utf-8", newline="\n")
    row = {"arm": arm, "run": i, "model": MODEL, "docs": DOCS, **score(d), **{k: v for k, v in r.items() if k not in ("session", "text", "cumulative")}, **(extra or {})}
    with LOCK, OUT.open("a", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(row, ensure_ascii=False) + "\n")
    print(arm, i, f"{row['passed']}/{TOTAL}", row["failed"], f"${row['cost']:.3f} {row['seconds']}s turns={row['turns']} peak={row['peak_context']}", flush=True)


def job(arm, i):
    d = fresh(arm, i)
    if arm == "base":
        r = claude(d, P["task" if TASK == "coupon" else "hunt"])
        finish("base", i, d, r)
        if "review" in ARMS:
            finish("review", i, d, merge(r, claude(d, P["review" if TASK == "coupon" else "hunt_review"])))
    elif arm == "plan":
        a = claude(d, P["task" if TASK == "coupon" else "hunt"], mode="plan")
        finish("plan", i, d, merge(a, claude(d, P["go"], prior=a)))
    elif arm == "ask":
        a = claude(d, P["task"].replace("直接改檔案，不用問我。", P["ask"]))
        finish("ask", i, d, merge(a, claude(d, P["defaults"], prior=a)), {"questions": a["text"]})
    elif arm == "dirty":
        shutil.copytree(os.environ["BENCH_NOTES"], d.parent / "notes")
        a = claude(d, P["unrelated"])
        r = claude(d, P["task" if TASK == "coupon" else "hunt"], prior=a)
        finish("dirty", i, d, r, {"before_cost": a["cost"], "before_context": a["peak_context"]})
    else:
        finish(arm, i, d, claude(d, P["task" if TASK == "coupon" else "hunt"] + "\n\n" + P[arm]))


def safe(j):
    try:
        job(*j)
    except Exception as e:
        print("ERROR", j, repr(e)[:500], flush=True)


if __name__ == "__main__":
    n, ARMS, par = int(sys.argv[1]), sys.argv[2].split(","), int(sys.argv[3]) if len(sys.argv) > 3 else 6
    OUT.parent.mkdir(exist_ok=True)
    done = {(r["arm"], r["run"]) for r in map(json.loads, OUT.read_text(encoding="utf-8").splitlines())} if OUT.exists() else set()
    jobs = [(a, i) for i in range(1, n + 1) for a in ARMS if a != "review" and (a, i) not in done]
    with ThreadPoolExecutor(par) as ex:
        list(ex.map(safe, jobs))
