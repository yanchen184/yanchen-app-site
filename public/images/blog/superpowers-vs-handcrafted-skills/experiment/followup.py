"""The vague task again, but answer Superpowers' questions once: 'Go with your recommendations.'"""
import json, re, shutil, subprocess, sys, tempfile, uuid
from pathlib import Path
from claude_run import claude, run_jobs
from bench import ARMS, HERE, TASKS
def job(j):
    d = Path(tempfile.mkdtemp(prefix="fu_")); shutil.copytree(HERE/"repo", d, dirs_exist_ok=True)
    git = lambda *a: subprocess.run(["git","-c","user.name=dev","-c","user.email=dev@example.invalid",*a], cwd=d, capture_output=True, text=True, encoding="utf-8").stdout
    git("init","-q","-b","work"); git("add","-A"); git("commit","-qm","init"); base = git("rev-parse","HEAD").strip(); sid = str(uuid.uuid4()); cfg, args = ARMS[j["arm"]]; rs = []
    for i in range(6):
        r = claude(TASKS["vague"] if i == 0 else "Go with your recommendations, including the spec and plan. Do not ask again, implement it now.", d, HERE/"cfg"/cfg, "claude-sonnet-5-6", ["--permission-mode","bypassPermissions",*args,*(["--session-id",sid] if i == 0 else ["--resume",sid])], timeout=1500); rs.append(r)
        git("add","-A"); diff = git("diff","--cached",base,"--","shop"); 
        if r.get("error") or re.search(r"^\+.*(discount|coupon|percent)", diff, re.I|re.M): break
    full = git("diff","--cached",base)
    t = subprocess.run([sys.executable,"-m","pytest","-q","tests"], cwd=d, capture_output=True, text=True)
    return dict(replies=len(rs), cost=sum(x.get("cost") or 0 for x in rs), wall=round(sum(x["wall"] for x in rs),1), turns=sum(x.get("turns") or 0 for x in rs), ok=bool(diff), suite=t.returncode==0,
                code=sum(l.startswith("+") and not l.startswith("+++") for l in diff.splitlines()), new_tests=len(re.findall(r"^\+def test_", full, re.M)), docs=len(re.findall(r"^\+\+\+ b/.*\.md", full, re.M)), diff=full, first=rs[0].get("result"), last=rs[-1].get("result"), error=rs[-1].get("error"))
if __name__ == "__main__": run_jobs([dict(id=f"fu-superpowers-{i}", arm="superpowers") for i in (1,2,3)], job, HERE/"followup.jsonl", workers=3)
