"""數 IG 留言裡的 A／B 票。用法：python vote_counter.py comments.txt（一行一則留言）；不帶檔名就跑內建自我測試。"""
import re
import sys
from collections import Counter
from pathlib import Path

LETTER = re.compile(r"(?<![A-Za-z])([AB])(?![A-Za-z])", re.IGNORECASE)
CASES = {
    "A": "A", "b!!": "B", "選Ａ啦": "A", "我選 B 因為比較安全": "B", "🔵": "A", "🔴🔴": "B",
    "Abby 你也來看": None, "AB都好可怕": None, "A 還是 B 好難": None, "這集好恐怖": None,
}


def vote_of(text: str) -> str | None:
    normal = text.replace("Ａ", "A").replace("Ｂ", "B").replace("ａ", "A").replace("ｂ", "B")
    votes = {m.upper() for m in LETTER.findall(normal)}
    if not votes:
        votes = {side for mark, side in (("🔵", "A"), ("🔴", "B")) if mark in normal}
    return votes.pop() if len(votes) == 1 else None


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) < 2:
        wrong = [(t, want, vote_of(t)) for t, want in CASES.items() if vote_of(t) != want]
        print(f"自我測試 {len(CASES) - len(wrong)}/{len(CASES)} 通過", *wrong)
        sys.exit(bool(wrong))
    lines = [x for x in Path(sys.argv[1]).read_text(encoding="utf-8").splitlines() if x.strip()]
    tally = Counter(v for v in map(vote_of, lines) if v)
    valid = sum(tally.values())
    for side in "AB":
        print(f"{side}: {tally[side]} ({tally[side] / valid:.1%})" if valid else f"{side}: 0")
    print(f"有效票 {valid} / 留言 {len(lines)}")


if __name__ == "__main__":
    main()
