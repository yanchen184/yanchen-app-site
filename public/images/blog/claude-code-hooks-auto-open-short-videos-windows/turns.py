"""每一輪：真人送出指令 → 第一次 Stop hook 觸發 = AI 工作時間；Stop → 下一次真人指令 = 人等 AI 之後的空檔。
資料：~/.claude/projects/*/*.jsonl 的 timestamp；Stop 時間取 type=system, subtype=stop_hook_summary。"""
import json, sys, glob, os, statistics as st
from datetime import datetime, timedelta, timezone
sys.stdout.reconfigure(encoding="utf-8")
DAYS = int(sys.argv[1]) if len(sys.argv) > 1 else 30
since = datetime.now(timezone.utc) - timedelta(days=DAYS)
AUTO = ("Stop hook feedback", "This session is being continued", "[Orca", "[Your SOUL", "You are working inside Orca",
        "Base directory for this skill", "---", "使用者一段時間沒收到", "Caveat:", "[Request interrupted", "[SYSTEM NOTIFICATION")
def text_of(c):
    if isinstance(c, str): return c
    if isinstance(c, list): return " ".join(b.get("text", "") for b in c if isinstance(b, dict) and b.get("type") == "text")
    return ""
def is_prompt(o):
    if o.get("type") != "user" or o.get("isMeta") or o.get("isSidechain"): return False
    c = o.get("message", {}).get("content")
    if isinstance(c, list) and any(isinstance(b, dict) and b.get("type") == "tool_result" for b in c): return False
    t = text_of(c).lstrip()
    return bool(t) and not t.startswith("<") and not t.startswith(AUTO)
work, wait, sessions, unstopped = [], [], 0, 0
for f in glob.glob(os.path.join(os.path.expanduser("~/.claude/projects"), "*", "*.jsonl")):
    if datetime.fromtimestamp(os.path.getmtime(f), timezone.utc) < since: continue
    ev = []
    for line in open(f, encoding="utf-8", errors="replace"):
        try: o = json.loads(line)
        except Exception: continue
        if "timestamp" not in o or o.get("isSidechain"): continue
        t = datetime.fromisoformat(o["timestamp"].replace("Z", "+00:00"))
        if t < since: continue
        if is_prompt(o): ev.append(("P", t))
        elif o.get("type") == "system" and o.get("subtype") == "stop_hook_summary": ev.append(("S", t))
    if sum(k == "P" for k, _ in ev) < 2: continue  # 只算互動 session，排除 claude -p 與 worker 單發
    sessions += 1
    start = stop = None
    for k, t in ev:
        if k == "P":
            if start and stop: wait.append((t - stop).total_seconds())
            elif start: unstopped += 1
            start, stop = t, None
        elif start and stop is None:
            stop = t; work.append((t - start).total_seconds())
def q(xs, p): xs = sorted(xs); return xs[min(len(xs) - 1, int(p * len(xs)))]
def fmt(xs, name): print(f"{name}: n={len(xs)} median={st.median(xs):.0f}s p25={q(xs,.25):.0f} p75={q(xs,.75):.0f} p90={q(xs,.9):.0f} max={max(xs):.0f}")
print(f"days={DAYS} sessions={sessions} turns_without_stop={unstopped}")
fmt(work, "AI work (prompt→first Stop)")
w = [x for x in wait if x <= 7200]; fmt(w, "gap Stop→next prompt (<=2h)")
B = ((0, 10), (10, 30), (30, 60), (60, 180), (180, 600), (600, 1800), (1800, 10**9))
for lo, hi in B: print(f"work {lo}-{hi}s: {sum(lo <= x < hi for x in work)} ({sum(lo <= x < hi for x in work)/len(work):.0%})")
print(f"share of total AI time in turns >=10min: {sum(x for x in work if x>=600)/sum(work):.0%}")
json.dump({"days": DAYS, "work": work, "wait": wait}, open(f"turns2_{DAYS}d.json", "w"))
