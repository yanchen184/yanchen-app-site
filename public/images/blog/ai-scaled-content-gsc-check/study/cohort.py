"""每篇文章用同樣長的觀察期（發布後 28 天）比較有沒有拿到搜尋曝光。
用法（在 repo 根目錄）：python cohort.py <文章清單 json> <內容分數 json> <gsc-daily 資料夾> > cohort.json"""
import datetime as dt
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

WINDOW = 28
FIRST_DAY = dt.date(2026, 5, 18)  # 這天以前的檔案沒有曝光數字
MAX_MISSING_DAYS = 3


def load(path: str) -> object:
    return json.loads(Path(path).read_text(encoding="utf-8"))


def exposure(folder: str) -> tuple[dict[str, dict[dt.date, int]], set[dt.date]]:
    pages: dict[str, dict[dt.date, int]] = defaultdict(dict)
    days = set()
    for file in Path(folder).glob("2026-*.json"):
        data = load(str(file))
        day = dt.date.fromisoformat(data["date"])
        days.add(day)
        for row in data["pages"]:
            match = re.match(r"(?:https://yanchen\.app)?/blog/([^/?#]+)/?$", row["page"])
            if match:
                pages[match[1]][day] = pages[match[1]].get(day, 0) + row["impressions"]
    return pages, days


def main() -> None:
    posts, scores = load(sys.argv[1]), load(sys.argv[2])["scores"]
    pages, days = exposure(sys.argv[3])
    rows = []
    for post in posts:
        start = dt.date.fromisoformat(post["date"])
        window = [start + dt.timedelta(i) for i in range(WINDOW)]
        missing = sum(day not in days for day in window)
        if start < FIRST_DAY or window[-1] > max(days) or missing > MAX_MISSING_DAYS:
            continue
        seen = pages.get(post["slug"], {})
        score = scores.get(post["slug"], {})
        rows.append({**post, "impressions": sum(seen.get(day, 0) for day in window),
                     "days_seen": sum(seen.get(day, 0) > 0 for day in window),
                     "words": score.get("wordCount"), "breakdown": score.get("breakdown", {})})
    json.dump({"last_day": max(days).isoformat(), "posts": rows}, sys.stdout, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
