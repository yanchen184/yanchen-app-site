"""檢查 Cinetic Studio 分鏡表（edit.json）裡的中文字幕停留時間。

Studio v3.0.0 的 review.py 用空白切字，沒有空格的中文整句算 1 個字，不會提醒停留太短。
這支改成：中日韓字元一字算一個，英文與數字一串算一個，再換算每秒字數。

用法: python cjk_read_check.py edit.json --fps 60 [--max-cps 6] [--min-sec 1.5]
有字幕太快時 exit code 為 1。
"""
import argparse
import json
import re
import sys

TOKEN = re.compile(r"[\u3400-\u9fff\uf900-\ufaff\u3040-\u30ff\uac00-\ud7af]|[A-Za-z0-9]+(?:[.,'\-][A-Za-z0-9]+)*")


def check(shots, fps, max_cps, min_sec):
    rows = []
    for shot in shots:
        line = (shot.get("line") or "").strip()
        if not line or "readable" not in shot or "read_until" not in shot:
            continue
        seconds = (shot["read_until"] - shot["readable"]) / fps
        units = len(TOKEN.findall(line))
        need = max(min_sec, units / max_cps)
        rows.append({"line": line, "units": units, "seconds": seconds, "need": need, "ok": seconds >= need})
    return rows


def main():
    parser = argparse.ArgumentParser(description="中文字幕停留時間檢查")
    parser.add_argument("plan")
    parser.add_argument("--fps", type=float, required=True)
    parser.add_argument("--max-cps", type=float, default=6)
    parser.add_argument("--min-sec", type=float, default=1.5)
    args = parser.parse_args()
    if args.fps <= 0 or args.max_cps <= 0:
        parser.error("--fps 和 --max-cps 要大於 0")
    sys.stdout.reconfigure(encoding="utf-8")
    with open(args.plan, encoding="utf-8") as handle:
        rows = check(json.load(handle), args.fps, args.max_cps, args.min_sec)
    for row in rows:
        mark = "OK  " if row["ok"] else "太短"
        print(f'{mark} {row["seconds"]:.2f}s（至少 {row["need"]:.2f}s，{row["units"]} 字）{row["line"]}')
    return 0 if all(row["ok"] for row in rows) else 1


if __name__ == "__main__":
    sys.exit(main())
