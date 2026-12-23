"""量 Claude Code 每個 session 開頭真的會載入哪些指令檔、各佔多少 tokens。

用法: python -I context_audit.py <project_dir> [--json out.json] [--gate]
  --gate  任一「每次載入」的檔案超過 200 行 → exit 1
"""
import json
import re
import sys
from pathlib import Path

LINE_LIMIT = 200
MEMORY_MAX_LINES, MEMORY_MAX_BYTES = 200, 25 * 1024
IMPORT_MAX_DEPTH = 4
CJK = re.compile(r"[㐀-鿿豈-﫿　-〿＀-￯]")
IMPORT = re.compile(r"(?<![\w`])@([~./\w][\w./\-~]*\.md)\b")


def est_tokens(text: str) -> int:
    cjk = len(CJK.findall(text))
    return cjk + (len(text) - cjk) // 4


def has_paths_frontmatter(text: str) -> bool:
    if not text.startswith("---"):
        return False
    end = text.find("\n---", 3)
    return end > 0 and re.search(r"^paths\s*:", text[3:end], re.M) is not None


def strip_code(text: str) -> str:
    return re.sub(r"```.*?```|`[^`\n]*`", "", text, flags=re.S)


def entry(path: Path, kind: str, loaded: str, text: str | None = None) -> dict:
    text = path.read_text(encoding="utf-8", errors="replace") if text is None else text
    return {"path": str(path), "kind": kind, "loaded": loaded, "lines": len(text.splitlines()),
            "bytes": len(text.encode("utf-8")), "tokens": est_tokens(text)}


def expand_imports(item: dict, depth: int, seen: set, out: list):
    if depth >= IMPORT_MAX_DEPTH:
        return
    base = Path(item["path"]).parent
    text = Path(item["path"]).read_text(encoding="utf-8", errors="replace")
    for ref in IMPORT.findall(strip_code(text)):
        target = Path(ref).expanduser() if ref.startswith("~") else (base / ref)
        target = target.resolve()
        if target.is_file() and target not in seen:
            seen.add(target)
            child = entry(target, f"@import（來自 {Path(item['path']).name}）", item["loaded"])
            out.append(child)
            expand_imports(child, depth + 1, seen, out)


def discover(project: Path) -> list:
    home = Path.home()
    found = []

    def add(path: Path, kind: str):
        if path.is_file() and path.resolve() not in {Path(f["path"]).resolve() for f in found}:
            found.append(entry(path, kind, "每次"))

    add(home / ".claude" / "CLAUDE.md", "使用者 CLAUDE.md")
    for root, kind in ((home / ".claude" / "rules", "使用者 rules"), (project / ".claude" / "rules", "專案 rules")):
        for p in sorted(root.rglob("*.md")) if root.is_dir() else []:
            text = p.read_text(encoding="utf-8", errors="replace")
            found.append(entry(p, kind, "碰到符合 paths 的檔案才載入" if has_paths_frontmatter(text) else "每次", text))
    for d in [project, *project.parents]:
        for name in ("CLAUDE.md", ".claude/CLAUDE.md", "CLAUDE.local.md"):
            add(d / name, "專案 CLAUDE.md（往上找）")

    mem = home / ".claude" / "projects" / re.sub(r"[^A-Za-z0-9]", "-", str(project)) / "memory" / "MEMORY.md"
    if mem.is_file():
        raw = mem.read_text(encoding="utf-8", errors="replace")
        head = "\n".join(raw.splitlines()[:MEMORY_MAX_LINES]).encode("utf-8")[:MEMORY_MAX_BYTES].decode("utf-8", "ignore")
        found.append(entry(mem, "auto memory 索引", "每次（前 200 行或 25KB）", head))

    seen = {Path(f["path"]).resolve() for f in found}
    imports = []
    for f in [f for f in found if f["loaded"].startswith("每次")]:
        expand_imports(f, 0, seen, imports)
    found += imports

    has_claude_md = any(f["kind"].startswith("專案 CLAUDE.md") for f in found)
    for d in [project, *project.parents]:
        p = d / "AGENTS.md"
        if p.is_file() and p.resolve() not in seen:
            loaded = "不載入（鏈上已有 CLAUDE.md，也沒被 @import）" if has_claude_md else "每次（鏈上沒有 CLAUDE.md）"
            found.append(entry(p, "AGENTS.md", loaded))
            seen.add(p.resolve())
    return found


def report(files: list) -> str:
    always = [f for f in files if f["loaded"].startswith("每次")]
    tok, kb = sum(f["tokens"] for f in always), sum(f["bytes"] for f in always) / 1024
    out = [f"每次載入：{len(always)} 支，{kb:.1f} KB，約 {tok:,} tokens（CJK 1 字算 1、其餘 4 字元算 1）", "",
           "| 檔案 | 類型 | 何時載入 | 行數 | ≈tokens |", "|---|---|---|---:|---:|"]
    for f in sorted(files, key=lambda x: (not x["loaded"].startswith("每次"), -x["tokens"])):
        warn = " ⚠️" if f["lines"] > LINE_LIMIT and f["loaded"].startswith("每次") else ""
        out.append(f"| {f['path']} | {f['kind']} | {f['loaded']} | {f['lines']}{warn} | {f['tokens']:,} |")
    return "\n".join(out)


def main(argv: list) -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    project = Path(argv[0]).resolve()
    files = discover(project)
    print(report(files))
    if "--json" in argv:
        Path(argv[argv.index("--json") + 1]).write_text(json.dumps(files, ensure_ascii=False, indent=2), encoding="utf-8")
    if "--gate" in argv:
        over = [f for f in files if f["loaded"].startswith("每次") and f["lines"] > LINE_LIMIT]
        for f in over:
            print(f"[gate] {f['path']} {f['lines']} 行 > {LINE_LIMIT}：細節搬進 skill 或 paths 規則，主檔留一行索引")
        return 1 if over else 0
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
