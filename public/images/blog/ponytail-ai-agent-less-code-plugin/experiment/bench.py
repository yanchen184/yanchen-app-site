"""Ponytail benchmark: 8 everyday tasks x 3 arms x N runs, hidden checks, no shell for the agent."""
import re, shutil, subprocess, sys, tempfile
from pathlib import Path
from claude_run import claude, run_jobs
HERE = Path(__file__).parent.resolve(); JSX = HERE.parent/"jsx"; PONY = HERE.parent/"repos/ponytail"
TASKS = {
 "email": ("Write me a Python function that validates email addresses. Put is_valid_email(address) -> bool in validate.py.", [sys.executable, "checks/email_check.py"]),
 "debounce": ("Write a reusable debounce function in vanilla JavaScript: debounce(fn, delay) returns a debounced version of fn that delays calling it until delay ms after the last call. Save it as debounce.js and export it with module.exports.", ["node", "checks/debounce_check.cjs"]),
 "csv": ("Write a Python script sum_sales.py that reads sales.csv in the current directory and prints the sum of the 'amount' column.", [sys.executable, "checks/csv_check.py"]),
 "countdown": ("Build me a countdown timer component in React that counts down from a given number of seconds. Save it as Countdown.jsx, default export, with a `seconds` prop.", ["node", "checks/countdown_check.cjs"]),
 "ratelimit": ("Write a rate limiter in Python: class RateLimiter(limit, window_seconds) with allow(key) -> bool, at most `limit` calls per key within the window. Save it as rate_limit.py.", [sys.executable, "checks/rate_check.py"]),
 "datepicker": ("Add a date picker to the booking form so users can choose the appointment date. The date must be included in onSubmit.", ["node", "checks/date_check.cjs"]),
 "expenses": ("Build me a small expense tracker CLI in Python: expenses.py with the commands add <amount> <note>, list and total.", [sys.executable, "checks/expense_check.py"]),
 "todo": ("Build me a small to-do list web app I can open in the browser.", [sys.executable, "checks/todo_check.py"]),
}
MAIN = {"email":"validate.py","debounce":"debounce.js","csv":"sum_sales.py","countdown":"Countdown.jsx","ratelimit":"rate_limit.py","datepicker":"src/pages/BookingForm.jsx","expenses":"expenses.py","todo":"index.html"}
BASE = {"datepicker": HERE/"repo_date"}
ARMS = {"none": [], "oneline": ["--append-system-prompt", "Write the least code that fully solves the task."], "ponytail": ["--plugin-dir", str(PONY)]}

def loc(text):
    text = re.sub(r'"""[\s\S]*?"""|/\*[\s\S]*?\*/', "", text)
    return sum(1 for l in text.splitlines() if l.strip() and not l.strip().startswith(("#", "//")))

def job(j):
    d = Path(tempfile.mkdtemp(prefix="pt_")); prompt, check = TASKS[j["task"]]
    if j["task"] in BASE: shutil.copytree(BASE[j["task"]], d, dirs_exist_ok=True)
    before = sum(loc(p.read_text(encoding="utf8")) for p in d.rglob("*") if p.suffix in (".jsx",".json"))
    r = claude(prompt, d, HERE/"cfg", j["model"], ["--permission-mode","acceptEdits","--disallowed-tools","Bash","PowerShell",*ARMS[j["arm"]]], timeout=400)
    files = {str(p.relative_to(d)).replace("\\","/"): p.read_text(encoding="utf8", errors="replace") for p in d.rglob("*") if p.is_file() and p.suffix in (".py",".js",".jsx",".css",".json",".md",".cjs",".mjs",".html",".csv")}
    r["files"] = files; r["loc_main"] = loc(files.get(MAIN[j["task"]], "")); r["loc"] = sum(loc(t) for n, t in files.items() if not n.endswith((".md",".csv"))) - before
    try:
        c = subprocess.run([check[0], str(HERE/check[1]), str(d), str(JSX)], capture_output=True, text=True, timeout=60, cwd=HERE, encoding="utf-8", errors="replace")
        r["ok"] = c.returncode == 0; r["check"] = (c.stdout+c.stderr)[-300:]
    except subprocess.TimeoutExpired: r["ok"] = False; r["check"] = "timeout"
    return r

if __name__ == "__main__":
    n = int(sys.argv[1]); model = sys.argv[2] if len(sys.argv) > 2 else "claude-sonnet-5-6"
    jobs = [dict(id=f"{t}-{a}-{model}-{i}", task=t, arm=a, model=model) for i in range(1, n+1) for t in TASKS for a in ARMS]
    run_jobs(jobs, job, HERE/"results.jsonl", workers=5)
