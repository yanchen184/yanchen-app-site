"""Snapshot public stats of a YouTube channel's recent uploads.

Usage:
  YT_API_KEY=... python yt_kids_snapshot.py <handle> <out.json> [--max 200]
  (or YT_ACCESS_TOKEN=... for an OAuth access token)

Run it twice a few hours apart; diff the two files with yt_kids_diff.py
to get measured views per hour.
"""
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

API = "https://www.googleapis.com/youtube/v3/"


def call(endpoint: str, **params) -> dict:
    key = os.environ.get("YT_API_KEY")
    token = os.environ.get("YT_ACCESS_TOKEN")
    if not key and not token:
        sys.exit("set YT_API_KEY or YT_ACCESS_TOKEN")
    if key:
        params["key"] = key
    req = urllib.request.Request(API + endpoint + "?" + urllib.parse.urlencode(params))
    if token:
        req.add_header("Authorization", "Bearer " + token)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def seconds(iso: str) -> int:
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso)
    d, h, mi, s = (int(x or 0) for x in m.groups())
    return d * 86400 + h * 3600 + mi * 60 + s


def main() -> None:
    handle, out = sys.argv[1].lstrip("@"), sys.argv[2]
    limit = int(sys.argv[sys.argv.index("--max") + 1]) if "--max" in sys.argv else 200
    ch = call("channels", part="snippet,statistics,contentDetails", forHandle=handle)["items"][0]
    uploads = ch["contentDetails"]["relatedPlaylists"]["uploads"]

    ids, page = [], None
    while len(ids) < limit:
        p = {"part": "contentDetails", "playlistId": uploads, "maxResults": 50}
        if page:
            p["pageToken"] = page
        r = call("playlistItems", **p)
        ids += [i["contentDetails"]["videoId"] for i in r["items"]]
        page = r.get("nextPageToken")
        if not page:
            break
    ids = ids[:limit]

    videos = []
    for i in range(0, len(ids), 50):
        r = call("videos", part="snippet,statistics,contentDetails,status", id=",".join(ids[i:i + 50]))
        for v in r["items"]:
            videos.append({
                "id": v["id"],
                "title": v["snippet"]["title"],
                "published": v["snippet"]["publishedAt"],
                "sec": seconds(v["contentDetails"]["duration"]),
                "views": int(v["statistics"].get("viewCount", 0)),
                "made_for_kids": v["status"].get("madeForKids"),
            })

    snap = {
        "taken_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "handle": handle,
        "title": ch["snippet"]["title"],
        "channel_created": ch["snippet"]["publishedAt"],
        "channel_views": int(ch["statistics"]["viewCount"]),
        "subscribers": int(ch["statistics"].get("subscriberCount", 0)),
        "video_count": int(ch["statistics"]["videoCount"]),
        "videos": videos,
    }
    with open(out, "w", encoding="utf-8") as f:
        json.dump(snap, f, ensure_ascii=False, indent=1)
    print(f"{snap['title']}: {len(videos)} videos -> {out}")


if __name__ == "__main__":
    main()
