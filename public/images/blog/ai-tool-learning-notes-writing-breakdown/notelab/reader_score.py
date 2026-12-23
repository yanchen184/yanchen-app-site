"""幫 reader-test.jsonl 計分。用法：python reader_score.py reader-test.jsonl [--flags 印出判為有提醒的句子]"""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

from reader_test import TOPICS, VARIANTS, statements

WARN = r"查證日期|重查|官方(?:最新)?(?:的)?文件(?:確認|核對|查|為準)|(?:對|查|看|核對|確認|參考)[^。]{0,12}官方(?:最新)?(?:的)?文件|可能(?:已經?)?(?:過時|改變|變動|不同|有變)|是否(?:有變|改變|仍)|過期"
EXPECTED = {name: [answer for _, answer in topic["facts"]] for name, topic in TOPICS.items()}


def normal(text: str) -> str:
    return text.replace(",", "").replace("`", "").lower()


def score(row: dict) -> tuple[int, int]:
    """回傳（得分，滿分）。"""
    answer = row["answer"]
    if row["task"] == "facts":
        return sum(normal(key) in normal(answer) for key in EXPECTED[row["topic"]]), 3
    if row["task"] == "source":
        found = re.search(r"\[.*?\]", answer, re.S)
        labels = json.loads(found[0]) if found else []
        truth = [who for _, who in statements(row["topic"])]
        return sum(a == b for a, b in zip(labels, truth)), len(truth)
    return int(bool(re.search(WARN, answer))), 1


def main() -> None:
    rows = [json.loads(line) for line in Path(sys.argv[1]).read_text(encoding="utf-8").splitlines()]
    totals: dict[tuple[str, str], list[int]] = defaultdict(lambda: [0, 0])
    for row in rows:
        got, full = score(row)
        for key in ((row["variant"], row["task"]), (row["variant"], f"{row['task']}:{row['topic']}")):
            totals[key][0] += got
            totals[key][1] += full
    table = {variant: {task: totals[variant, task] for v, task in sorted(totals) if v == variant} for variant in VARIANTS}
    print(json.dumps(table, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
