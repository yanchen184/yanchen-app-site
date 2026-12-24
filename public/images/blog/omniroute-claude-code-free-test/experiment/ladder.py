"""Claude Code -> OmniRoute -> Ollama (CPU only): which local models can finish real edits?
usage: python ladder.py <full|slim> <reps> <model> [tasks]   (needs OMNI_KEY; OmniRoute on :20128 with an Ollama provider)"""
import json, os, shutil, subprocess, sys, tempfile, time, urllib.request
from pathlib import Path
HERE = Path(__file__).parent; OUT = HERE / "ladder.jsonl"
BASE = "http://127.0.0.1:20128"; LAB = os.environ.get("LAB_TMP", tempfile.gettempdir()); LIMIT = 900
MODELS = ["qwen3:4b", "hermes3:8b", "gpt-oss:20b", "qwen3-coder:30b"]
SHORT = "You are a coding agent working in the current directory. Use the tools to read, write and run files. Finish the task, then reply with one sentence."
SETUPS = {"full": [], "slim": ["--tools", "Read,Write,Edit,Bash", "--system-prompt", SHORT]}
CALC = "def total(prices):\n    s = 0\n    for i in range(1, len(prices)):\n        s += prices[i]\n    return s\n"
TEST = "from calc import total\nassert total([10, 20, 30]) == 60\nassert total([5]) == 5\nassert total([]) == 0\nprint('ok')\n"
CSV = "region,amount\nnorth,10\nsouth,25\nnorth,7\neast,3\nsouth,5\n"
def run_py(d, f):
    try: return subprocess.run([sys.executable, f], cwd=d, capture_output=True, text=True, timeout=30)
    except subprocess.TimeoutExpired: return None
def chk_create(d): f = d/"hello.txt"; return f.exists() and f.read_text("utf8", "replace").strip() == "hi"
def chk_bug(d): (d/"test_calc.py").write_text(TEST); r = run_py(d, "test_calc.py"); return bool(r and r.returncode == 0)
def chk_csv(d):
    if not (d/"report.py").exists(): return False
    (d/"sales.csv").write_text(CSV + "west,100\n"); r = run_py(d, "report.py")
    return bool(r) and [l.strip() for l in r.stdout.splitlines() if l.strip()] == ["west 100", "south 30", "north 17", "east 3"]
TASKS = {
  "create": ({}, "Create a file named hello.txt whose content is exactly: hi", chk_create),
  "bugfix": ({"calc.py": CALC, "test_calc.py": TEST}, "`python test_calc.py` fails. Fix calc.py so it passes. Do not edit the test.", chk_bug),
  "csv": ({"sales.csv": CSV}, "Write report.py. It reads sales.csv and prints one line per region as `region total` (for example `north 17`), highest total first, nothing else. Run it with `python report.py` to check.", chk_csv)}
def one(model, setup, task, rep):
    files, prompt, check = TASKS[task]; d = Path(tempfile.mkdtemp(prefix="omni_", dir=LAB)); cfg = Path(tempfile.mkdtemp(prefix="cfg_", dir=LAB))
    for n, t in files.items(): (d/n).write_text(t)
    m = "ollama/lab-" + model.replace(":", "-")
    env = {k: v for k, v in os.environ.items() if not k.startswith(("CLAUDE", "ANTHROPIC")) and k != "OMNI_KEY"}
    env.update(ANTHROPIC_BASE_URL=BASE, ANTHROPIC_AUTH_TOKEN=os.environ["OMNI_KEY"], ANTHROPIC_MODEL=m, ANTHROPIC_SMALL_FAST_MODEL=m, CLAUDE_CONFIG_DIR=str(cfg),
        CLAUDE_CODE_DISABLE_CLAUDE_MDS="1", CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC="1", API_TIMEOUT_MS="900000", CLAUDE_STREAM_IDLE_TIMEOUT_MS="900000", CLAUDE_BYTE_STREAM_IDLE_TIMEOUT_MS="900000", CLAUDE_CODE_MAX_OUTPUT_TOKENS="4096")
    cmd = [shutil.which("claude"), "-p", prompt, "--output-format", "stream-json", "--verbose", "--max-turns", "12", "--strict-mcp-config",
        "--permission-mode", "acceptEdits", "--allowedTools", "Bash(python *)", *SETUPS[setup]]
    t = time.time(); p = subprocess.Popen(cmd, cwd=d, env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf8", errors="replace"); late = False
    try: out, _ = p.communicate(timeout=LIMIT)
    except subprocess.TimeoutExpired:
        late = True
        if os.name == "nt": subprocess.run(["taskkill", "/T", "/F", "/PID", str(p.pid)], capture_output=True)
        else: p.kill()
        out, _ = p.communicate()
    tools, text, first, res = [], "", None, {}
    for line in out.splitlines():
        try: e = json.loads(line)
        except ValueError: continue
        if e.get("type") == "assistant":
            u = e["message"].get("usage") or {}; first = first or (u.get("input_tokens", 0) + u.get("cache_read_input_tokens", 0)) or None
            for c in e["message"]["content"]:
                if c["type"] == "tool_use": tools.append(c["name"])
                if c["type"] == "text": text = c["text"]
        if e.get("type") == "result": res = e
    row = dict(started=time.strftime("%Y-%m-%dT%H:%M:%S%z", time.localtime(t)), model=model, setup=setup, task=task, rep=rep, ok=check(d), timeout=late, wall=round(time.time()-t, 1), tools=tools, turns=res.get("num_turns"), first_input=first,
        input_total=(res.get("usage") or {}).get("input_tokens"), output=(res.get("usage") or {}).get("output_tokens"), error=res.get("is_error"), last_text=text[:400].replace(str(d), "<dir>"))
    shutil.rmtree(d, ignore_errors=True); shutil.rmtree(cfg, ignore_errors=True); return row
def ensure(model):
    name = "lab-" + model.replace(":", "-"); mf = HERE/f"Modelfile.{name}"; mf.write_text(f"FROM {model}\nPARAMETER num_ctx 20480\nPARAMETER num_gpu 0\n")
    return subprocess.run(["ollama", "create", name, "-f", str(mf)], capture_output=True).returncode == 0
NEED_GB = {"gpt-oss:20b": 14, "qwen3-coder:30b": 20}
def free_gb():
    import ctypes
    class M(ctypes.Structure): _fields_ = [("n", ctypes.c_ulong), ("load", ctypes.c_ulong)] + [(k, ctypes.c_ulonglong) for k in "abcdefg"]
    m = M(); m.n = ctypes.sizeof(M); ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)); return m.b / 2**30
if __name__ == "__main__":   # python ladder.py <setup> <reps> <model> [tasks...]
    setup, reps, model = sys.argv[1], int(sys.argv[2]), sys.argv[3]; tasks = sys.argv[4:] or list(TASKS)
    done = {(r["model"], r["setup"], r["task"], r["rep"]) for r in map(json.loads, OUT.open(encoding="utf8"))} if OUT.exists() else set()
    if not ensure(model): sys.exit(f"{model}: not installed")
    if free_gb() < NEED_GB.get(model, 0): sys.exit(f"{model}: only {free_gb():.1f} GB RAM free, needs {NEED_GB[model]}")
    for rep in range(1, reps+1):
        for t in tasks:
            if (model, setup, t, rep) in done: continue
            r = one(model, setup, t, rep)
            with OUT.open("a", encoding="utf8") as f: f.write(json.dumps(r, ensure_ascii=False)+"\n")
            print({k: r[k] for k in ("model", "setup", "task", "ok", "timeout", "wall", "turns", "tools", "first_input", "error")}, flush=True)
