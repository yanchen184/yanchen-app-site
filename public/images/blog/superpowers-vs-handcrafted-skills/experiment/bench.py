"""5 repo tasks x 3 arms (no skill, Superpowers, one hand-written skill) x N runs, scored by hidden checks."""
import os, re, shutil, subprocess, sys, tempfile
from pathlib import Path
from claude_run import claude, run_jobs
HERE = Path(__file__).parent.resolve()
TASKS = {
 "typo": "The checkout label in shop/labels.py is misspelled. Fix it.",
 "bug": "A customer paid 19.99 but the cart total shows 19.98. Find out why and fix it.",
 "csv": "Add report_csv(orders) to shop/report.py: CSV text with the header id,customer,amount and one row per order, amount formatted like 2.50. Customer names can contain anything.",
 "rename": "Our user records now use the key `login` instead of `username`. Update shop/users.py and its tests. The export format that partners consume must stay exactly the same.",
 "vague": "Add discounts to the cart.",
}
ARMS = {"none": ("base", []), "superpowers": ("base", ["--plugin-dir", str(HERE.parent/"repos/superpowers")]), "hand": ("hand", [])}
def job(j):
    d = Path(tempfile.mkdtemp(prefix="sp_")); shutil.copytree(HERE/"repo", d, dirs_exist_ok=True)
    git = lambda *a: subprocess.run(["git","-c","user.name=dev","-c","user.email=dev@example.invalid",*a], cwd=d, capture_output=True, text=True, encoding="utf-8").stdout
    git("init","-q","-b","work"); git("add","-A"); git("commit","-qm","init"); base = git("rev-parse","HEAD").strip()
    cfg, args = ARMS[j["arm"]]
    r = claude(TASKS[j["task"]], d, HERE/"cfg"/cfg, j["model"], ["--permission-mode","bypassPermissions",*args], timeout=900, stream=True)
    ev = r.pop("events", [])
    r["skills"] = [c["input"].get("skill") for e in ev if isinstance(e.get("message"), dict) for c in e["message"].get("content") or [] if isinstance(c, dict) and c.get("type")=="tool_use" and c["name"]=="Skill"]
    p = subprocess.run([sys.executable, "-c", (HERE/"hidden"/f"{j['task']}.py").read_text(encoding="utf8")], cwd=d, capture_output=True, text=True, timeout=60)
    t = subprocess.run([sys.executable, "-m", "pytest", "-q", "tests"], cwd=d, capture_output=True, text=True, timeout=120)
    git("add","-A"); r["diff"] = git("diff","--cached",base); r["added"] = sum(l.startswith("+") and not l.startswith("+++") for l in r["diff"].splitlines())
    r["new_tests"] = len(re.findall(r"^\+def test_", r["diff"], re.M)); r["suite"] = t.returncode == 0
    r["ok"] = p.returncode == 0; r["check"] = p.stderr[-200:]; r["asked"] = "?" in (r.get("result") or "")
    return r
if __name__ == "__main__":
    n = int(sys.argv[1])
    run_jobs([dict(id=f"{t}-{a}-{i}", task=t, arm=a, model="claude-sonnet-5-6") for i in range(1, n+1) for t in TASKS for a in ARMS], job, HERE/"results.jsonl", workers=4)
