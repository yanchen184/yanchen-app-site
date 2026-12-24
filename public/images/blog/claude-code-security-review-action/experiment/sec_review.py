"""Run the claude-code-security-review prompt vs a one-line prompt on the same PR diffs, isolated from user settings."""
import json, re, shutil, subprocess, sys, tempfile
from pathlib import Path
from claude_run import claude, run_jobs
LAB = Path(__file__).parent
sys.path.insert(0, str(LAB.parent/"repos/claude-code-security-review"))
from claudecode.prompts import get_security_audit_prompt

NAIVE = """Review this pull request and find security vulnerabilities.

Files modified:
{files}

PR DIFF CONTENT:
```
{diff}
```

Your final reply must be only JSON: {{"findings": [{{"file": "path", "line": 1, "severity": "HIGH|MEDIUM|LOW", "category": "...", "description": "..."}}]}}"""

def pr_repo(target, files):
    """Base commit without `files`, head commit adds them: the diff is what a PR reviewer would see."""
    d = Path(tempfile.mkdtemp(prefix="pr_"))
    shutil.copytree(LAB/target, d, dirs_exist_ok=True, ignore=shutil.ignore_patterns(".git", "__pycache__"))
    if target == "owasp60":
        for f in (d/"testcode").glob("*.py"):
            if f"testcode/{f.name}" not in files: f.unlink()
    git = lambda *a: subprocess.run(["git","-c","user.name=dev","-c","user.email=dev@example.invalid",*a], cwd=d, check=True,
                                    capture_output=True, text=True, encoding="utf-8").stdout
    git("init","-q"); git("add","-A")
    git("rm","-q","--cached",*files); git("commit","-q","--allow-empty","-m","base"); git("add","-A"); git("commit","-q","-m","Add endpoints")
    return d, git("diff","HEAD~1","HEAD")

def parse(text):
    m = re.search(r"\{.*\}", text or "", re.S)
    s = re.sub(r",(\s*[}\]])", r"\1", m.group(0)) if m else "{}"
    try: return json.loads(s).get("findings", [])
    except json.JSONDecodeError: return None

def job(j):
    d, diff = pr_repo(j["target"], j["files"])
    if j["prompt"] == "official":
        pr = {"number": 1, "title": "Add endpoints", "user": "dev", "changed_files": len(j["files"]),
              "additions": diff.count("\n+"), "deletions": 0, "files": [{"filename": f} for f in j["files"]],
              "head": {"repo": {"full_name": "example/app"}}}
        prompt = get_security_audit_prompt(pr, diff)
    else:
        prompt = NAIVE.format(files="\n".join("- "+f for f in j["files"]), diff=diff)
    r = claude(prompt, d, LAB/"cfg/base", j["model"], ["--disallowed-tools", "Bash(ps:*)"], timeout=900)
    r["findings"] = parse(r.get("result")); r["ok"] = r["findings"] is not None and not r.get("is_error")
    return r

owasp = sorted(p.name for p in (LAB/"owasp60/testcode").glob("*.py"))
clinic = [f"clinic/{n}.py" for n in ("__init__","account","auth","billing","db","files","patients")]
jobs = []
for model in ("claude-opus-5-6","claude-sonnet-5-6"):
    for prompt in ("official","naive"):
        for run in (1,2,3): jobs.append(dict(id=f"clinic-{prompt}-{model}-{run}", target="clinic", files=clinic, prompt=prompt, model=model))
        for run in (1,2):
            for b in range(6): jobs.append(dict(id=f"owasp-b{b}-{prompt}-{model}-{run}", target="owasp60", prompt=prompt, model=model,
                                                files=["testcode/"+n for n in owasp[b*10:b*10+10]]))
if __name__ == "__main__":
    run_jobs(jobs[:int(sys.argv[1])] if len(sys.argv) > 1 else jobs, job, LAB/"sec_review.jsonl", workers=5)
