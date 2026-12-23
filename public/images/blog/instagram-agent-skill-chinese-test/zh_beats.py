#!/usr/bin/env python3
"""zh_beats.py：把中文短影音腳本拆成鏡頭並估口播秒數。只用標準庫，不連網。

用法
  python -X utf8 zh_beats.py script.txt
  python -X utf8 zh_beats.py script.txt --cps 5.2
  python -X utf8 zh_beats.py script.txt --calibrate 31.5
"""
import argparse
import re

CPS, SLOW, FAST = 4.5, 3.0, 5.8
HOOK_MAX, BEAT_MAX = 3.0, 4.0
UNIT = re.compile(r"[\u3400-\u9fff]|[A-Za-z][A-Za-z'’-]*|[0-9]")
SENTENCE = re.compile(r"[^。！？!?]+[。！？!?]*")
CLAUSE = re.compile(r"(?:[^，；;,]|,(?=[0-9]))+[，；;,]*")


def units(text):
    """中文字、英文單字、每一位數字各算一個單位。"""
    return len(UNIT.findall(text))


def split_beats(script, cps=CPS):
    """一行一拍；超過 BEAT_MAX 的行先切句子，再切逗號。"""
    limit = BEAT_MAX * cps
    beats = []
    for line in (x.strip() for x in script.splitlines()):
        parts = [line] if units(line) <= limit else SENTENCE.findall(line)
        for part in parts:
            beats += [part] if units(part) <= limit else CLAUSE.findall(part)
    return [b.strip() for b in beats if units(b)]


def plan(script, cps=CPS):
    """回傳 (鏡頭列表, 總單位數)。"""
    rows, start = [], 0.0
    for i, text in enumerate(split_beats(script, cps)):
        secs = units(text) / cps
        note = ""
        if i == 0 and secs > HOOK_MAX:
            note = f"開場超過 {HOOK_MAX:.0f} 秒"
        elif secs > BEAT_MAX:
            note = f"這一拍超過 {BEAT_MAX:.0f} 秒"
        rows.append({"start": start, "secs": secs, "text": text, "note": note})
        start += secs
    return rows, units(script)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file")
    ap.add_argument("--cps", type=float, default=CPS, help="每秒幾個單位")
    ap.add_argument("--calibrate", type=float, metavar="秒數", help="你實際念完這份稿子的秒數")
    args = ap.parse_args()
    if args.cps <= 0 or (args.calibrate is not None and args.calibrate <= 0):
        ap.error("秒數與語速必須大於 0")
    with open(args.file, encoding="utf-8-sig") as f:
        script = f.read()
    if not units(script):
        ap.error("檔案裡沒有可以念的字")
    cps = units(script) / args.calibrate if args.calibrate else args.cps
    rows, total = plan(script, cps)
    if args.calibrate:
        print(f"你的語速：每秒 {cps:.2f} 個單位，之後加 --cps {cps:.2f}")
    for r in rows:
        print(f"{r['start']:5.1f}s  {r['secs']:4.1f}s  {r['text']}" + (f"  ← {r['note']}" if r["note"] else ""))
    print(f"共 {total} 個單位，約 {total / cps:.1f} 秒")
    if not args.calibrate and args.cps == CPS:
        print(f"念得快到慢的範圍：{total / FAST:.0f} 到 {total / SLOW:.0f} 秒。念一次計時再用 --calibrate 會準很多")


if __name__ == "__main__":
    main()
