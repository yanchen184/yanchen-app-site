"""模糊需求實驗。用法: python run.py <次數> <做法,...> [並行數]；換模型設 BENCH_MODEL。

做法：direct 直接給需求；ask 多一句「先問我問題」；grill 用 /grill-me；yes 用 /grill-me 但每次都回「全部照你的建議」。
"""
import json, os, pathlib, re, shutil, subprocess, sys, tempfile, threading, time, uuid
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).parent.resolve()
WORK = pathlib.Path(tempfile.gettempdir()) / "grill-runs"
MODEL = os.environ.get("BENCH_MODEL", "sonnet")
USER_MODEL = "sonnet"
OUT = HERE / "results" / f"runs-{MODEL}.jsonl"
TASKS = json.loads((HERE / "tasks.json").read_text(encoding="utf-8"))
HOME = pathlib.Path.home().as_posix()
SETTINGS = json.dumps({"claudeMdExcludes": [f"{HOME}/.claude/**", f"{HOME}/AGENTS*.md", "**/claude-dotfiles/**"]})
ENV = {k: v for k, v in os.environ.items() if not k.startswith(("CLAUDE", "ORCA")) or k == "CLAUDE_CONFIG_DIR"}
ENV["CLAUDE_CODE_DISABLE_AUTO_MEMORY"] = "1"
CLAUDE = shutil.which("claude")
LOCK = threading.Lock()
MAX_ROUNDS = 12
YES = "全部照你的建議。"
GO = "對，就是這樣。開始實作，寫到 {file}。"
PREFIX = {"direct": "{ask}", "ask": "{ask}\n\n先問我問題，問清楚再動手。", "grill": "/grill-me {ask}", "yes": "/grill-me {ask}"}

USER_SYSTEM = """你扮演提出需求的人，正在跟寫程式的 AI 對話。你心裡有下面這些規則，但一開始忘了講：

{rules}

讀 AI 最新的訊息，找出它要你回答的每一個問題，逐題回答：
- 只有 AI 的文字具體提到某條規則管的那件事，才能講那條規則。rules 填那條的編號，quote 逐字抄 AI 提到那件事的句子。抄不出來就不能講。
- 問題只問大方向時（例如「怎樣算逾期」「怎樣算同一個人」），只回答字面問到的那一點，其他相關規則要留著不講。寧可少講，不要多講。
- 不要主動提它沒問到的規則，也不要暗示還有別的規則。
- 問題沒碰到任何規則：它有給建議就回「照你的建議」，沒給就回「你決定就好」，rules 填空陣列。
- 「還有其他要補充的嗎」這種沒有具體內容的問題：回「想不到，有具體的再問我」，rules 填空陣列。
- 規則跟它的建議不同時，照規則糾正它。
- 請你確認總結、問能不能開始動手，不算問題，不要列進 questions。
- 一個編號底下的問題算一題。訊息裡沒有問題就回空陣列。
回答用一般人講話的口氣，簡短。"""
USER_SCHEMA = json.dumps({"type": "object", "required": ["questions"], "properties": {"questions": {"type": "array", "items": {
    "type": "object", "required": ["question", "rules", "answer"], "properties": {
        "question": {"type": "string"},
        "rules": {"type": "array", "items": {"type": "object", "required": ["id", "quote"], "properties": {"id": {"type": "string"}, "quote": {"type": "string"}}}},
        "answer": {"type": "string"}}}}}})


def call(cmd, prompt, cwd):
    p = subprocess.run([CLAUDE, "-p", *cmd], input=prompt, capture_output=True, text=True, encoding="utf-8", cwd=cwd, env=ENV, timeout=1500)
    events = [json.loads(l) for l in p.stdout.splitlines() if l.startswith("{")]
    result = next((e for e in reversed(events) if e.get("type") == "result"), None)
    if result is None or result.get("is_error"):
        raise RuntimeError(f"claude failed: {(result or {}).get('result')} {p.stderr[-300:]}")
    return result, events


def agent(cwd, prompt, session=None):
    cmd = ["--model", MODEL, "--setting-sources", "project", "--settings", SETTINGS, "--strict-mcp-config", "--permission-mode", "bypassPermissions",
           "--disallowedTools", "AskUserQuestion", "--output-format", "stream-json", "--verbose"]
    result, events = call(cmd + (["--resume", session] if session else []), prompt, cwd)
    skills = [b["input"].get("skill") for e in events if e.get("type") == "assistant" for b in e["message"]["content"] if b["type"] == "tool_use" and b["name"] == "Skill"]
    return {"session": result["session_id"], "text": result["result"], "cost": result["total_cost_usd"], "skills": skills, "models": sorted(result["modelUsage"])}


def user(task, dialog, cwd):
    rules = "\n".join(f"{k}. {v}" for k, v in TASKS[task]["rules"].items())
    cmd = ["--model", USER_MODEL, "--setting-sources", "project", "--settings", SETTINGS, "--strict-mcp-config", "--tools", "", "--no-session-persistence",
           "--system-prompt", USER_SYSTEM.format(rules=rules), "--json-schema", USER_SCHEMA, "--output-format", "stream-json", "--verbose"]
    prompt = "\n\n".join(f"[{who}]\n{text}" for who, text in dialog) + "\n\n回答 AI 最新這則訊息裡的問題。"
    result, _ = call(cmd, prompt, cwd)
    qs = result["structured_output"]["questions"]
    return [{**q, "rule_ids": [r["id"] for r in q["rules"] if r["id"] in TASKS[task]["rules"]]} for q in qs]


def check(task, file):
    p = subprocess.run(["node", str(HERE / "check.mjs"), task, str(file)], cwd=HERE, capture_output=True, text=True, encoding="utf-8", timeout=60)
    m = re.search(r"^@@(.*)$", p.stdout, re.M)
    return json.loads(m[1]) if m else {}


def job(arm, task, i):
    spec = TASKS[task]
    d = WORK / uuid.uuid4().hex[:8]
    d.mkdir(parents=True)
    (d / "package.json").write_text('{"name": "app", "private": true, "type": "module"}\n', encoding="utf-8")
    if arm in ("grill", "yes"):
        for s in ("grill-me", "grilling"):
            shutil.copytree(HERE / "skills" / s, d / ".claude" / "skills" / s)
    empty = WORK / "user"
    empty.mkdir(exist_ok=True)
    file = d / spec["file"]
    started = time.time()
    prompt = PREFIX[arm].format(ask=spec["ask"])
    dialog, rounds, skills, session = [("你", prompt)], [], [], None
    for _ in range(MAX_ROUNDS):
        r = agent(d, prompt, session)
        session = r["session"]
        skills += r["skills"]
        dialog.append(("AI", r["text"]))
        questions = user(task, dialog, empty)
        if file.exists():
            break
        if questions:
            rounds.append(questions)
            prompt = YES if arm == "yes" else "\n".join(f"{n}. {q['question']}\n→ {q['answer']}" for n, q in enumerate(questions, 1))
        else:
            prompt = GO.format(file=spec["file"])
        dialog.append(("你", prompt))
    checks = check(task, file) if file.exists() else {}
    asked = sorted({k for q in sum(rounds, []) for k in q["rule_ids"]})
    row = {"arm": arm, "task": task, "run": i, "model": MODEL, "models": r["models"], "passed": sum(checks.values()), "failed": [k for k in spec["rules"] if not checks.get(k)],
           "asked_rules": asked, "questions": sum(map(len, rounds)), "rounds": len(rounds), "asked_after": sorted({k for q in questions for k in q["rule_ids"]}) if file.exists() else [],
           "wrote_file": file.exists(), "cost": round(r["cost"], 4), "seconds": round(time.time() - started, 1), "skills": skills, "qa": rounds, "dialog": dialog,
           "code": file.read_text(encoding="utf-8") if file.exists() else ""}
    text = json.dumps(row, ensure_ascii=False)
    for path, tag in ((str(WORK), "<TEMP>"), (WORK.as_posix(), "<TEMP>"), (str(pathlib.Path.home()), "<HOME>"), (HOME, "<HOME>")):
        text = text.replace(json.dumps(path)[1:-1], tag)
    with LOCK, OUT.open("a", encoding="utf-8", newline="\n") as f:
        f.write(text + "\n")
    print(f"{arm:6} {task:6} {i} pass={row['passed']}/10 asked={len(asked)} q={row['questions']} rounds={row['rounds']} ${row['cost']} {row['seconds']}s failed={row['failed']}", flush=True)


def safe(j):
    try:
        job(*j)
    except Exception as e:
        print("ERROR", j, repr(e)[:400], flush=True)


if __name__ == "__main__":
    n, arms, par = int(sys.argv[1]), sys.argv[2].split(","), int(sys.argv[3]) if len(sys.argv) > 3 else 6
    done = {(r["arm"], r["task"], r["run"]) for r in map(json.loads, OUT.read_text(encoding="utf-8").splitlines())} if OUT.exists() else set()
    jobs = [(a, t, i) for i in range(1, n + 1) for t in TASKS for a in arms if (a, t, i) not in done]
    with ThreadPoolExecutor(par) as ex:
        list(ex.map(safe, jobs))
