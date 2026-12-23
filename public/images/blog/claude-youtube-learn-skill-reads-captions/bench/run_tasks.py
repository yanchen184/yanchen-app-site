"""同一題跑四組：none（沒有 skill）、cap（只讀字幕做的 skill）、
frames（字幕＋影格，但沒給檔名清單）、framelist（字幕＋影格＋檔名清單）。

用法：python run_tasks.py <work_dir> <每組次數> <opus|haiku> <組別,逗號分隔> <video_id> [video_id ...]
有 skill 的組第 n 次用第 ((n-1) % 3)+1 份 skill，讓 3 份蒸餾結果都被用到。答案存到 answers-<模型>/。
"""
import json
import shutil
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).parent
MODELS = {"opus": "claude-opus-5-5", "haiku": "claude-haiku-5-5"}
WORKERS = 4
SKILL_LINE = "先讀目前資料夾的 SKILL.md，照它的內容做下面的任務。\n\n"


def run(job: tuple[Path, str, str, str, int]) -> dict:
    work, model, vid, cond, n = job
    out_name = "commands.sh" if vid == "KisPbbTXA1g" else "answer.json"
    cwd = work / "tasks" / f"{model}_{vid}_{cond}_{n}"
    cwd.mkdir(parents=True, exist_ok=True)
    prompt = (HERE / "tasks" / f"{vid}.md").read_text(encoding="utf-8")
    if cond != "none":
        shutil.copy(HERE / "skills" / f"{vid}_{cond}_{(n - 1) % 3 + 1}.md", cwd / "SKILL.md")
        prompt = SKILL_LINE + prompt
    start = time.time()
    proc = subprocess.run(
        ["claude", "-p", "--safe-mode", "--model", MODELS[model], "--tools", "Read,Write",
         "--allowedTools", "Read,Write", "--output-format", "json"],
        input=prompt, cwd=cwd, capture_output=True, text=True, encoding="utf-8", timeout=600,
    )
    row = {"model": model, "video": vid, "cond": cond, "n": n, "seconds": round(time.time() - start, 1)}
    out = cwd / out_name
    if proc.returncode != 0 or not out.exists():
        return row | {"error": (proc.stdout + proc.stderr)[-400:]}
    data = json.loads(proc.stdout)
    dest = HERE / f"answers-{model}" / f"{vid}_{cond}_{n}{out.suffix}"
    dest.write_text(out.read_text(encoding="utf-8"), encoding="utf-8", newline="\n")
    return row | {"cost_usd": round(data["total_cost_usd"], 4), "turns": data["num_turns"]}


def main() -> None:
    work, reps, model, conds, vids = Path(sys.argv[1]), int(sys.argv[2]), sys.argv[3], sys.argv[4].split(","), sys.argv[5:]
    answers = HERE / f"answers-{model}"
    answers.mkdir(exist_ok=True)
    jobs = [(work, model, v, c, n) for v in vids for c in conds for n in range(1, reps + 1)
            if not list(answers.glob(f"{v}_{c}_{n}.*"))]
    with ThreadPoolExecutor(WORKERS) as pool, open(HERE / "results/tasks.jsonl", "a", encoding="utf-8") as log:
        for row in pool.map(run, jobs):
            log.write(json.dumps(row, ensure_ascii=False) + "\n")
            log.flush()
            print(row)


if __name__ == "__main__":
    main()
