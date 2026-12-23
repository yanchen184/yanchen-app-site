#!/usr/bin/env python3
"""估算 Claude Code skill 清單字數，跟 30000 字預算比較。

用法：python skill-budget-check.py [skills 資料夾 ...] [--base 字數] [--budget 字數]
不給資料夾時掃 ~/.claude/skills 與 ./.claude/skills。
每條清單的字數 = len(name) + len(description + when_to_use，上限 1536) + 5（"- "、": "、換行）。
plugin 與內建 skill 不在資料夾裡，用 --base 加上（從 --debug-file 的警告行算出）。
"""
import argparse
import pathlib
import sys

DESC_CAP = 1536
ENTRY_OVERHEAD = 5


def frontmatter(text):
    if not text.startswith("---"):
        return {}
    end = text.find("\n---", 3)
    if end < 0:
        return {}
    fields, key, block = {}, None, []
    for line in text[3:end].splitlines():
        if key and (line.startswith((" ", "\t")) or not line.strip()):
            block.append(line.strip())
            continue
        if key:
            fields[key] = " ".join(b for b in block if b)
            key, block = None, []
        if ":" not in line:
            continue
        k, v = line.split(":", 1)
        k, v = k.strip(), v.strip()
        if v in ("|", ">", "|-", ">-", ""):
            key = k
        else:
            fields[k] = v.strip("'\"")
    if key:
        fields[key] = " ".join(b for b in block if b)
    return fields


def first_line(text):
    body = text
    if text.startswith("---") and "\n---" in text[3:]:
        body = text[3:].split("\n---", 1)[1]
    return next((line.strip() for line in body.splitlines() if line.strip()), "")


def entries(folder):
    for skill_md in sorted(pathlib.Path(folder).expanduser().glob("*/SKILL.md")):
        text = skill_md.read_text(encoding="utf-8", errors="replace")
        fm = frontmatter(text)
        name = fm.get("name") or skill_md.parent.name
        desc = " ".join(x for x in (fm.get("description") or first_line(text), fm.get("when_to_use", "")) if x)
        yield name, desc[:DESC_CAP], skill_md.parent


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("folders", nargs="*")
    ap.add_argument("--base", type=int, default=0, help="plugin／內建 skill 的字數")
    ap.add_argument("--budget", type=int, default=30000)
    ap.add_argument("--top", type=int, default=10)
    a = ap.parse_args()
    folders = a.folders or [p for p in ("~/.claude/skills", ".claude/skills") if pathlib.Path(p).expanduser().is_dir()]
    rows = [(len(n) + len(d) + ENTRY_OVERHEAD, n, len(d), p) for f in folders for n, d, p in entries(f)]
    total = sum(r[0] for r in rows) + a.base
    print(f"skills: {len(rows)}  清單估計: {total} 字（含 base {a.base}）  預算: {a.budget}")
    if total <= a.budget:
        print(f"未超過，還剩 {a.budget - total} 字")
    else:
        print(f"超過 {total - a.budget} 字（{total / a.budget:.2f} 倍），description 會被截短或拿掉")
    print(f"\n最佔預算的 {a.top} 條：")
    for cost, name, dlen, _ in sorted(rows, reverse=True)[: a.top]:
        print(f"{cost:6d}  {name}  (description {dlen} 字)")
    return 1 if total > a.budget else 0


if __name__ == "__main__":
    sys.exit(main())
