"""Run every offline test in awesome-agentic-ai-zh, one uv venv per exercise folder.
usage: python run50.py <repo> <out.json> [workers]"""
import json, os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
repo, out = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
workers = int(sys.argv[3]) if len(sys.argv) > 3 else 8
env = {k: v for k, v in os.environ.items() if not k.endswith("_API_KEY")}
env.update(PYTHONUTF8="1", CUDA_VISIBLE_DEVICES="-1")
def sh(cmd, cwd, t):
    s = time.time()
    try:
        p = subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True, encoding="utf8", errors="replace", timeout=t)
        return p.returncode, (p.stdout + p.stderr), round(time.time() - s, 1)
    except subprocess.TimeoutExpired:
        return 124, "TIMEOUT", round(time.time() - s, 1)
def one(d):
    rel = d.relative_to(repo / "examples").as_posix()
    v = repo / ".venvs" / rel.replace("/", "_")
    py = v / "Scripts/python.exe"
    req = d / "requirements.txt"
    c, o, t1 = sh(["uv", "venv", "-q", "--allow-existing", "-p", "3.11", str(v)], repo, 60)
    ic, io, t2 = sh(["uv", "pip", "install", "-q", "-p", str(py), "-r", str(req)], repo, 400) if req.exists() else (0, "", 0)
    r = []
    for t in sorted(d.glob("test*.py")):
        c, o, s = sh([str(py), t.name], d, 120)
        r.append(dict(ex=rel, test=t.name, code=c, sec=s, install=ic, install_sec=t2, tail=(io[-300:] if ic else "") + o[-500:]))
    return r
dirs = sorted({t.parent for t in repo.glob("examples/stage-*/*/test*.py")})
s = time.time()
with ThreadPoolExecutor(workers) as ex:
    rows = [x for r in ex.map(one, dirs) for x in r]
json.dump(rows, open(out, "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(len(rows), "tests", sum(r["code"] == 0 for r in rows), "pass", round(time.time() - s), "s")
for r in rows:
    if r["code"]: print(r["ex"], r["test"], r["code"], r["install"], r["tail"][-250:].replace("\n", " | "))
