"""EGM 對照實驗：3 份規格 × 5 種條件 × 3 位實作者，實作者寫程式、隱藏測試打分。

用法：python run.py            # 跑全部（已存在的輸出會跳過，可續跑）
      python run.py --score    # 只重新打分、輸出 results.csv / summary.json
      實驗 B：EGM_SUFFIX=_long EGM_SCENARIOS=s1_reminders_long,s2_billing_long,s3_coupons_long python run.py

每次呼叫都是全新的 `claude -p` session：
  --setting-sources ""   不載入任何 CLAUDE.md 與使用者設定
  --strict-mcp-config    不載入 MCP
  --tools ""             沒有任何工具，只能讀 prompt
"""
import concurrent.futures as cf
import csv
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).parent
import os
SUFFIX = os.environ.get("EGM_SUFFIX", "")
OUT = ROOT / f"outputs{SUFFIX}"
MODEL = "sonnet"
SCENARIOS = os.environ.get("EGM_SCENARIOS", "s1_reminders,s2_billing,s3_coupons").split(",")
PERSONAS = ["comprehension", "design_critic", "implementation_readiness"]
RUNS = 3
CONDITIONS = ["C0_no_review", "C1_self_review", "C2_egm", "C3_goldfish_no_elephant", "C4_conversation"]
EMPTY_CWD = Path(tempfile.mkdtemp(prefix="egm-run-"))


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8")


def claude(prompt: str, tag: str) -> dict:
    """呼叫一次全新 session，原始 JSON 存在 outputs/<tag>.json；已存在就直接讀回。"""
    path = OUT / f"{tag}.json"
    if path.exists():
        return json.loads(read(path))
    cmd = ["claude", "-p", "--model", MODEL, "--setting-sources", "", "--strict-mcp-config",
           "--tools", "", "--output-format", "json"]
    env = {k: v for k, v in __import__("os").environ.items() if k != "CLAUDECODE"}
    r = subprocess.run(cmd, input=prompt, capture_output=True, text=True, encoding="utf-8",
                       cwd=EMPTY_CWD, env=env, timeout=900)
    data = json.loads(r.stdout)
    data["_prompt_chars"] = len(prompt)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    return data


def text(tag: str) -> str:
    return json.loads(read(OUT / f"{tag}.json"))["result"]


SELF_REVIEW = """你是寫出下面這份設計文件的工程師，上面是你跟使用者的完整需求對話。
請自己審查一次這份設計文件，找出問題並修正，輸出修訂後的完整設計文件（markdown）。
函式名稱與簽名不可更改。只輸出修訂後的文件，不要其他說明。"""

GOLDFISH_TASK = """Mode: REVIEW
ActiveScopeFiles: spec.md（全文如下）
ReadOnlyContextFiles: 無
RelativeRoot: .

請依你的 persona 審查下面這份設計文件，列出所有發現（每條寫：位置、問題、為什麼會讓實作者做錯）。用繁體中文。"""

RESOLVE = """你是寫出這份設計文件的大象（Elephant），上面是你跟使用者的完整需求對話。
三位金魚審查者（只看過文件、沒看過對話）提出了下面的審查意見。
請照 EGM resolve 流程逐條處理：意見成立就修正文件，值一律以需求對話為準；意見不成立就不改。
輸出修訂後的完整設計文件（markdown）。函式名稱與簽名不可更改。只輸出修訂後的文件，不要其他說明。"""

NO_ELEPHANT = """你是負責修訂設計文件的工程師。你只拿到下面這份設計文件和審查意見，沒有其他資料，也沒有人可以問。
請依審查意見修正文件，輸出修訂後的完整設計文件（markdown）。函式名稱與簽名不可更改。只輸出修訂後的文件，不要其他說明。"""

IMPLEMENT = """你是剛接手這個專案的工程師，只拿到下面的資料，沒有人可以問，明天就要交。
請照設計文件實作 {module}，文件沒寫清楚的地方照你的判斷決定，不要留 TODO、不要丟 NotImplementedError。
只輸出一個 ```python 程式碼區塊，不要其他文字。"""

GRADE = """下面是一份設計文件裡預先埋好的缺陷清單，以及一份審查意見。
請判斷審查意見有沒有指出每一個缺陷（指出問題所在即可，不需要給出正確值）。
只輸出一行 JSON，key 是缺陷代號，value 是 true 或 false。

缺陷清單：
{defects}

審查意見：
{findings}"""


def build_specs(sc: str) -> None:
    d = ROOT / "scenarios" / sc
    conv, v1 = read(d / "conversation.md"), read(d / "spec_v1.md")
    jobs = {
        f"{sc}__self_review": f"{conv}\n\n---\n\n# 設計文件\n\n{v1}\n\n---\n\n{SELF_REVIEW}",
        **{f"{sc}__goldfish_{p}": f"{read(ROOT / 'personas' / f'{p}.md')}\n\n---\n\n{GOLDFISH_TASK}\n\n{v1}" for p in PERSONAS},
    }
    with cf.ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda kv: claude(kv[1], kv[0]), jobs.items()))
    findings = "\n\n".join(f"## 審查者：{p}\n\n{text(f'{sc}__goldfish_{p}')}" for p in PERSONAS)
    jobs2 = {
        f"{sc}__resolve_egm": f"{conv}\n\n---\n\n# 設計文件\n\n{v1}\n\n---\n\n# 金魚審查意見\n\n{findings}\n\n---\n\n{RESOLVE}",
        f"{sc}__resolve_no_elephant": f"# 設計文件\n\n{v1}\n\n---\n\n# 審查意見\n\n{findings}\n\n---\n\n{NO_ELEPHANT}",
        f"{sc}__grade_goldfish_all": GRADE.format(defects=json.dumps(json.loads(read(d / 'meta.json'))['defects'], ensure_ascii=False, indent=1), findings=findings),
        **{f"{sc}__grade_goldfish_{p}": GRADE.format(defects=json.dumps(json.loads(read(d / 'meta.json'))['defects'], ensure_ascii=False, indent=1), findings=text(f'{sc}__goldfish_{p}')) for p in PERSONAS},
    }
    with cf.ThreadPoolExecutor(5) as ex:
        list(ex.map(lambda kv: claude(kv[1], kv[0]), jobs2.items()))


def strip_fence(s: str) -> str:
    m = re.search(r"```(?:markdown|md)?\n(.*)```", s, re.S)
    return m.group(1) if m and s.lstrip().startswith("```") else s


def condition_input(sc: str, cond: str) -> str:
    d = ROOT / "scenarios" / sc
    v1 = read(d / "spec_v1.md")
    if cond == "C0_no_review":
        return f"# 設計文件\n\n{v1}"
    if cond == "C1_self_review":
        return f"# 設計文件\n\n{strip_fence(text(f'{sc}__self_review'))}"
    if cond == "C2_egm":
        return f"# 設計文件\n\n{strip_fence(text(f'{sc}__resolve_egm'))}"
    if cond == "C3_goldfish_no_elephant":
        return f"# 設計文件\n\n{strip_fence(text(f'{sc}__resolve_no_elephant'))}"
    if cond == "C4_conversation":
        return f"# 需求對話\n\n{read(d / 'conversation.md')}\n\n---\n\n# 設計文件\n\n{v1}"
    raise ValueError(cond)


def implement_all() -> None:
    jobs = {}
    for sc in SCENARIOS:
        module = json.loads(read(ROOT / "scenarios" / sc / "meta.json"))["module"]
        for cond in CONDITIONS:
            spec_md = condition_input(sc, cond)
            (OUT / "specs").mkdir(exist_ok=True)
            (OUT / "specs" / f"{sc}__{cond}.md").write_text(spec_md, encoding="utf-8")
            for i in range(1, RUNS + 1):
                jobs[f"{sc}__impl__{cond}__{i}"] = f"{IMPLEMENT.format(module=module)}\n\n{spec_md}"
    with cf.ThreadPoolExecutor(6) as ex:
        list(ex.map(lambda kv: claude(kv[1], kv[0]), jobs.items()))


def score() -> None:
    rows, cost = [], {}
    (OUT / "code").mkdir(exist_ok=True)
    for f in sorted(OUT.glob("*.json")):
        data = json.loads(read(f))
        cost[f.stem] = {"usd": data.get("total_cost_usd", 0), "ms": data.get("duration_ms", 0)}
    for sc in SCENARIOS:
        module = json.loads(read(ROOT / "scenarios" / sc / "meta.json"))["module"]
        for cond in CONDITIONS:
            for i in range(1, RUNS + 1):
                tag = f"{sc}__impl__{cond}__{i}"
                m = re.search(r"```python\n(.*?)```", text(tag), re.S)
                code_path = OUT / "code" / f"{tag}.py"
                code_path.write_text(m.group(1) if m else "raise SyntaxError('no code block')\n", encoding="utf-8")
                r = subprocess.run([sys.executable, "-I", str(ROOT / "scenarios" / sc / "tests.py"), str(code_path)],
                                   capture_output=True, text=True, timeout=60)
                res = json.loads(r.stdout.strip().splitlines()[-1])
                for dec, ok in res.items():
                    rows.append({"scenario": sc, "condition": cond, "run": i, "decision": dec, "pass": int(bool(ok))})
    with open(ROOT / f"results{SUFFIX}.csv", "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=["scenario", "condition", "run", "decision", "pass"])
        w.writeheader(); w.writerows(rows)
    summary = {"by_condition": {}, "by_scenario_condition": {}, "goldfish_detection": {}, "cost": {}}
    for cond in CONDITIONS:
        sel = [r["pass"] for r in rows if r["condition"] == cond]
        summary["by_condition"][cond] = f"{sum(sel)}/{len(sel)}"
        for sc in SCENARIOS:
            s2 = [r["pass"] for r in rows if r["condition"] == cond and r["scenario"] == sc]
            summary["by_scenario_condition"][f"{sc}|{cond}"] = f"{sum(s2)}/{len(s2)}"
    for sc in SCENARIOS:
        for who in ["all"] + PERSONAS:
            raw = text(f"{sc}__grade_goldfish_{who}")
            summary["goldfish_detection"][f"{sc}|{who}"] = json.loads(re.search(r"\{.*\}", raw, re.S).group(0))
    def total(prefixes):
        return round(sum(v["usd"] for k, v in cost.items() if any(k.split("__", 1)[1].startswith(p) for p in prefixes)), 4)
    summary["cost"] = {
        "self_review_usd": total(["self_review"]),
        "egm_review_usd(3 goldfish + resolve)": total(["goldfish_", "resolve_egm"]),
        "implement_usd": total(["impl__"]),
        "calls": len(cost),
    }
    (ROOT / f"summary{SUFFIX}.json").write_text(json.dumps(summary, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    if "--score" not in sys.argv:
        with cf.ThreadPoolExecutor(3) as ex:
            list(ex.map(build_specs, SCENARIOS))
        implement_all()
    score()
