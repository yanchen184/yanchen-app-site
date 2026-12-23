"""從 Claude Code 的 session 紀錄數出每次蒸餾真正讀到幾張影格。

用法：python count_frames_read.py <~/.claude/projects 路徑> <out.csv>
"""
import csv
import json
import re
import sys
from pathlib import Path


def count(folder: Path) -> tuple[int, int]:
    asked, failed = {}, set()
    for log in folder.glob("*.jsonl"):
        for line in log.read_text(encoding="utf-8").splitlines():
            content = (json.loads(line).get("message") or {}).get("content")
            for block in content if isinstance(content, list) else []:
                if block.get("type") == "tool_use" and block["name"] == "Read":
                    asked[block["id"]] = Path(block["input"].get("file_path", "")).name
                if block.get("type") == "tool_result" and block.get("is_error"):
                    failed.add(block["tool_use_id"])
    jpgs = {i: n for i, n in asked.items() if n.endswith(".jpg")}
    return len({n for i, n in jpgs.items() if i not in failed}), sum(i in failed for i in jpgs)


def main() -> None:
    rows = []
    for folder in sorted(Path(sys.argv[1]).iterdir()):
        m = re.search(r"-distill-(.{11})-(frames|framelist)-(\d)$", folder.name)
        if m:
            rows.append((m[1], m[2], m[3], *count(folder)))
    with open(sys.argv[2], "w", encoding="utf-8", newline="") as fh:
        csv.writer(fh, lineterminator="\n").writerows([("video", "mode", "rep", "frames_read", "wrong_guesses"), *rows])
    for row in rows:
        print(*row)


if __name__ == "__main__":
    main()
