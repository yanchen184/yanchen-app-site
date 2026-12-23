"""Diff two snapshots from yt_kids_snapshot.py into measured views per day.

Usage: python yt_kids_diff.py <out.json> <a.json> <b.json> [<a2.json> <b2.json> ...]
Videos <= 180 s count as Shorts.
"""
import json
import sys
from datetime import datetime


def ts(s: str) -> datetime:
    return datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ")


def diff(a: dict, b: dict) -> dict:
    hours = (ts(b["taken_at"]) - ts(a["taken_at"])).total_seconds() / 3600
    before = {v["id"]: v for v in a["videos"]}
    rows = []
    for v in b["videos"]:
        if v["id"] in before:
            rows.append({**v, "gain": v["views"] - before[v["id"]]["views"]})
    shorts = [r for r in rows if r["sec"] <= 180]
    longs = [r for r in rows if r["sec"] > 180]
    per_day = 24 / hours
    top = sorted(rows, key=lambda r: -r["gain"])[:5]
    return {
        "channel": b["title"],
        "handle": b["handle"],
        "subscribers": b["subscribers"],
        "video_count": b["video_count"],
        "window": [a["taken_at"], b["taken_at"]],
        "hours": round(hours, 2),
        "tracked_videos": len(rows),
        "tracked_shorts": len(shorts),
        "made_for_kids": sum(1 for r in rows if r["made_for_kids"]),
        "channel_views_gain_per_day": round((b["channel_views"] - a["channel_views"]) * per_day),
        "tracked_gain_per_day": round(sum(r["gain"] for r in rows) * per_day),
        "shorts_gain_per_day": round(sum(r["gain"] for r in shorts) * per_day),
        "long_gain_per_day": round(sum(r["gain"] for r in longs) * per_day),
        "top_videos": [
            {"id": r["id"], "title": r["title"], "sec": r["sec"], "published": r["published"][:10],
             "views": r["views"], "gain_per_day": round(r["gain"] * per_day)}
            for r in top
        ],
    }


def main() -> None:
    target, paths = sys.argv[1], sys.argv[2:]
    out = [diff(json.load(open(paths[i], encoding="utf-8")), json.load(open(paths[i + 1], encoding="utf-8")))
           for i in range(0, len(paths), 2)]
    with open(target, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
