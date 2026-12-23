"""計算音節錯誤率。(1) 漢字轉台羅的結果對教育部辭典；(2) 語音辨識聽回來的台羅對教育部辭典。
用法：python score.py <sample.json> <ithuan.json> <local-tts.json> <heard.json> <score.json>"""
import json
import re
import sys
import unicodedata
from pathlib import Path

TONES = {"\u0301": "2", "\u0300": "3", "\u0302": "5", "\u0304": "7", "\u030d": "8", "\u030b": "9", "\u030c": "6"}
Syllable = tuple[str, str]


def syllables(line: str) -> list[Syllable]:
    """把符號調或數字調的台羅切成 (字母, 聲調)；前面有 -- 的輕聲記為 0。"""
    result = []
    for word in re.sub(r"[^\w\s\u0300-\u036f-]", " ", unicodedata.normalize("NFD", line.lower())).split():
        light = False
        for part in word.split("-"):
            if not part:
                light = True
                continue
            letters = re.sub(r"[^a-z]", "", part)
            if not letters:
                continue
            digit = re.search(r"\d", part)
            mark = next((TONES[char] for char in part if char in TONES), None)
            tone = digit.group() if digit else mark or ("4" if letters[-1] in "ptkh" else "1")
            result.append((letters, "0" if light else tone))
    return result


def distance(reference: list, hypothesis: list) -> int:
    row = list(range(len(hypothesis) + 1))
    for i, expected in enumerate(reference, 1):
        previous, row = row, [i]
        for j, actual in enumerate(hypothesis, 1):
            row.append(min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + (expected != actual)))
    return row[-1]


def compare(items: list[dict], lines: dict[str, str]) -> dict:
    total = errors = letter_errors = perfect = 0
    detail = {}
    for item in items:
        reference, hypothesis = syllables(item["tailo"]), syllables(lines[str(item["id"])])
        wrong = distance(reference, hypothesis)
        wrong_letters = distance([s[0] for s in reference], [s[0] for s in hypothesis])
        total, errors, letter_errors = total + len(reference), errors + wrong, letter_errors + wrong_letters
        perfect += wrong_letters == 0
        detail[str(item["id"])] = {"text": lines[str(item["id"])], "syllables": len(reference), "errors": wrong, "letter_errors": wrong_letters}
    return {"syllables": total, "errors": errors, "error_rate": round(errors / total * 100, 1), "letter_errors": letter_errors,
            "letter_error_rate": round(letter_errors / total * 100, 1), "sentences_letters_all_right": perfect, "detail": detail}


def main() -> None:
    sample, ithuan, local, heard, output = map(Path, sys.argv[1:6])
    items = json.loads(sample.read_text(encoding="utf-8"))["items"]
    online = json.loads(ithuan.read_text(encoding="utf-8"))
    offline = json.loads(local.read_text(encoding="utf-8"))
    result = {"reading": {"ithuan": compare(items, {k: v["tailo"] for k, v in online.items()}),
                          "guahang": compare(items, {k: v["guahang"]["input"] for k, v in offline.items()})}}
    if heard.exists():
        voices = json.loads(heard.read_text(encoding="utf-8"))
        result["heard"] = {name: compare(items, lines) for name, lines in voices.items()}
    output.write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")
    for group, rows in result.items():
        for name, row in rows.items():
            print(group, name, {k: v for k, v in row.items() if k != "detail"})


if __name__ == "__main__":
    main()
