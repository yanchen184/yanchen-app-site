"""檢查 AI 工具筆記有沒有寫齊六個機器看得出來的項目，支援 .md 與 .html。
用法：python note_check.py <檔案或資料夾>...；加 --json 輸出逐篇結果。"""
import html
import json
import re
import sys
from pathlib import Path

CHECKED = "查證|查詢|查閱|查到|查核|實測|執行|核對|確認|重查|測試|查|測"
DATE = r"20\d\d(?:[-/.]\d{1,2}[-/.]\d{1,2}|\s?年\s?\d{1,2}\s?月(?:\s?\d{1,2}\s?日)?)"
RULES: dict[str, str] = {
    "查證日期": rf"(?:{CHECKED}|截至).{{0,20}}{DATE}|{DATE}.{{0,20}}(?:{CHECKED})",
    "工具版本": r"\bv?\d+\.\d+\.\d+\b",
    "官方連結": r"https://(?:(?:code|docs|platform|support)\.claude\.com|(?:docs|www)\.anthropic\.com|github\.com/anthropics|modelcontextprotocol\.io)",
    "出處分開標": r"我的補充|補充：|我們的(?:實測|判斷|看法)|官方(?:文件)?(?:寫|說|的說法)|原文(?:寫|說)|不是官方",
    "可複製的指令": r"```|`[^`\n]{3,}`",
    "錯誤對照": r"❌|✗|錯誤(?:寫法|示範|做法)|不要這樣|踩(?:過的)?(?:坑|雷)|容易做錯",
}


def read_note(path: Path) -> str:
    text = path.read_text(encoding="utf-8")
    if path.suffix != ".html":
        return text
    found = re.search(r"<article.*?</article>", text, re.S)
    body = re.sub(r"<(script|style)\b.*?</\1>", " ", found[0] if found else text, flags=re.S)
    links = " ".join(re.findall(r'href="(https?://[^"]+)"', body))
    body = re.sub(r"</?(?:pre|code)\b[^>]*>", "`", body)
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", body))) + " " + links


def check(text: str) -> dict[str, bool]:
    return {name: bool(re.search(pattern, text)) for name, pattern in RULES.items()}


def main() -> None:
    names = [arg for arg in sys.argv[1:] if arg != "--json"]
    paths = [p for name in names for p in (sorted(Path(name).glob("*.*")) if Path(name).is_dir() else [Path(name)])
             if p.suffix in {".md", ".html"}]
    if not paths:
        sys.exit(__doc__)
    results = {p.stem: check(read_note(p)) for p in paths}
    if "--json" in sys.argv:
        print(json.dumps(results, ensure_ascii=False, indent=1))
        return
    for name, result in results.items():
        print(f"{sum(result.values())}/{len(RULES)}  {name}  缺：{'、'.join(k for k, ok in result.items() if not ok) or '無'}")


if __name__ == "__main__":
    main()
