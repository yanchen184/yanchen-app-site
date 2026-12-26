"""動手前先叫 Claude 提問，看它會不會問到沒寫下來的規則。用法: BENCH_DOCS=no python ask.py <次數>"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
import run

PROMPT = run.P["task"].replace("直接改檔案，不用問我。", run.P["ask"])


def job(i):
    d = run.fresh("ask", i)
    r = run.claude(d, PROMPT)
    row = {"run": i, "model": run.MODEL, "text": r["text"], "cost": r["cost"], "seconds": r["seconds"], "changed": bool(run.git(d, "status", "--porcelain").strip())}
    with run.LOCK, open(run.HERE / "results" / f"ask-{run.MODEL}.jsonl", "a", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(row, ensure_ascii=False) + "\n")


with ThreadPoolExecutor(5) as ex:
    list(ex.map(job, range(1, int(sys.argv[1]) + 1)))
