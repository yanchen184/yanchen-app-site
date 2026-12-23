"""以句子為單位重抽 10,000 次，算兩組聲音錯誤率差距的 95% 區間。用法：python interval.py <score.json> <interval.json>"""
import json
import random
import sys
from pathlib import Path

PAIRS = (("guahang", "human"), ("ithuan-auto", "human"), ("ithuan-auto", "guahang"), ("ithuan-auto", "ithuan-moe"), ("mms", "guahang"))


def interval(first: dict, second: dict, rounds: int = 10_000) -> list[float]:
    rng, ids, gaps = random.Random(20261224), list(first), []
    for _ in range(rounds):
        drawn = rng.choices(ids, k=len(ids))
        total = sum(first[i]["syllables"] for i in drawn)
        gaps.append(sum(first[i]["letter_errors"] - second[i]["letter_errors"] for i in drawn) / total * 100)
    gaps.sort()
    return [round(gaps[int(rounds * 0.025)], 1), round(gaps[int(rounds * 0.975)], 1)]


def main() -> None:
    heard = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))["heard"]
    result = {f"{a} - {b}": interval(heard[a]["detail"], heard[b]["detail"]) for a, b in PAIRS}
    Path(sys.argv[2]).write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")
    print(result)


if __name__ == "__main__":
    main()
