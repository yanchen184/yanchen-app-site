"""讀 clipper.py 的 result.json，用固定規則判斷每段能不能直接發。

規則：開頭第一個字不是接續詞或回指代名詞、收尾是句號問號驚嘆號、長度 20～65 秒。
用法：python -I judge.py out_a/result.json [out_b/result.json ...]
"""
import json
import re
import sys

DANGLING = {"but", "and", "so", "because", "or", "which", "this", "that", "it", "they",
            "he", "she", "yeah", "well", "also", "then"}


def judge(clip):
    first = re.sub(r"[^a-z']", "", clip["first"].split()[0].lower()) if clip["first"].split() else ""
    reasons = []
    if first in DANGLING:
        reasons.append(f"開頭接上文（{first}）")
    if not re.search(r"[.!?。！？]$", clip["last"].strip()):
        reasons.append("收尾沒講完")
    if not 20 <= clip["sec"] <= 65:
        reasons.append("長度超出 20～65 秒")
    return reasons


def main(paths):
    rows = []
    for p in paths:
        r = json.load(open(p, encoding="utf-8"))
        for c in r["clips"]:
            why = judge(c)
            rows.append({"src": r["src"], "file": c["file"], "t0": c["t0"], "sec": c["sec"],
                         "score": c["score"], "usable": not why, "why": why, "first": c["first"][:80]})
    json.dump(rows, sys.stdout, ensure_ascii=False, indent=1)
    ok = sum(x["usable"] for x in rows)
    print(f"\n可直接發 {ok} / {len(rows)}", file=sys.stderr)


if __name__ == "__main__":
    main(sys.argv[1:])
