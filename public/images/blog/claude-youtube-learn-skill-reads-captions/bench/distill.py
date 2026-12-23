"""把字幕（可加影格）蒸餾成 SKILL.md，記錄時間、費用、行數。

用法：python distill.py <work_dir> <cap|frames|framelist> <重複次數> <video_id> [video_id ...]
work_dir/<video_id>/transcript.md 必須存在；frames 與 framelist 模式另需 work_dir/<video_id>/frames/*.jpg。
frames 只告訴 Claude 有 frames/ 資料夾；framelist 會把每張影格的檔名列進 prompt。
"""
import json
import shutil
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).parent
MODEL = "claude-opus-5-5"
WORKERS = 6

RULES = """讀完 transcript.md{frames_hint}，把這支教學影片整理成一份可重用的 Claude skill，寫到目前資料夾的 SKILL.md：
- frontmatter：`name`、`description`（寫清楚何時觸發）。
- `## 什麼時候用`：一兩句。
- `## 步驟`：照影片順序的可執行步驟，每步標 `[mm:ss]` 對應影片時間點。
- `## 關鍵參數與快捷鍵`：影片明說的數值、按鍵、選項，用表格。
- `## 常見錯誤`：影片提到的坑。
- `## 來源`：影片網址、頻道、字幕語言、是否自動字幕。
字幕標 auto 或 whisper 的是機器聽寫，專有名詞可能聽錯，要校正。
只寫影片裡講到的內容。影片沒講、你自己補的知識，另起 `## 補充（非影片內容）` 標明。
用繁體中文寫。寫完檔就結束。"""

FRAMES_HINT = "，再看完 frames/ 裡每一張影格（檔名 mm-ss.jpg 是影片時間點；畫面上的指令、公式、按鈕以影格為準）"


def frames_hint(mode: str, frames: Path) -> str:
    if mode == "cap":
        return ""
    if mode == "frames":
        return FRAMES_HINT
    names = "、".join(p.name for p in sorted(frames.glob("*.jpg")))
    return f"{FRAMES_HINT}，影格清單：{names}"


def distill(job: tuple[Path, str, str, int]) -> dict:
    work, mode, vid, rep = job
    cwd = work / "distill" / f"{vid}_{mode}_{rep}"
    cwd.mkdir(parents=True, exist_ok=True)
    shutil.copy(work / vid / "transcript.md", cwd / "transcript.md")
    if mode != "cap":
        shutil.copytree(work / vid / "frames", cwd / "frames", dirs_exist_ok=True)
    prompt = RULES.format(frames_hint=frames_hint(mode, cwd / "frames"))
    start = time.time()
    proc = subprocess.run(
        ["claude", "-p", "--safe-mode", "--model", MODEL, "--tools", "Read,Write",
         "--allowedTools", "Read,Write", "--output-format", "json"],
        input=prompt, cwd=cwd, capture_output=True, text=True, encoding="utf-8", timeout=900,
    )
    out = cwd / "SKILL.md"
    if proc.returncode != 0 or not out.exists():
        return {"video": vid, "mode": mode, "rep": rep, "error": (proc.stdout + proc.stderr)[-400:]}
    data = json.loads(proc.stdout)
    text = out.read_text(encoding="utf-8")
    dest = HERE / "skills" / f"{vid}_{mode}_{rep}.md"
    dest.write_text(text, encoding="utf-8", newline="\n")
    return {
        "video": vid, "mode": mode, "rep": rep, "seconds": round(time.time() - start, 1),
        "cost_usd": round(data["total_cost_usd"], 4), "turns": data["num_turns"],
        "lines": len(text.splitlines()), "models": sorted(data["modelUsage"]),
    }


def main() -> None:
    work, mode, reps, vids = Path(sys.argv[1]), sys.argv[2], int(sys.argv[3]), sys.argv[4:]
    jobs = [(work, mode, v, r) for v in vids for r in range(1, reps + 1)
            if not (HERE / "skills" / f"{v}_{mode}_{r}.md").exists()]
    with ThreadPoolExecutor(WORKERS) as pool, open(HERE / "results/distill.jsonl", "a", encoding="utf-8") as log:
        for row in pool.map(distill, jobs):
            log.write(json.dumps(row, ensure_ascii=False) + "\n")
            log.flush()
            print(row)


if __name__ == "__main__":
    main()
