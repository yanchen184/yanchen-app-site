"""Fetch a YouTube video's metadata (yt-dlp) and captions (youtube-transcript-api) into transcript.md."""
import json
import re
import subprocess
import sys
from pathlib import Path

from youtube_transcript_api import YouTubeTranscriptApi

LANG_PREF = ["zh-TW", "zh-Hant", "zh", "zh-Hans", "zh-CN", "en", "en-US", "ja"]


def video_id(url: str) -> str:
    m = re.search(r"(?:v=|youtu\.be/|shorts/|embed/)([\w-]{11})", url)
    if m:
        return m.group(1)
    if re.fullmatch(r"[\w-]{11}", url):
        return url
    sys.exit(f"cannot parse video id from: {url}")


def fetch_metadata(url: str) -> dict:
    proc = subprocess.run(
        ["yt-dlp", "--skip-download", "--dump-json", "--no-warnings", url],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    if proc.returncode != 0:
        print(f"warn: metadata unavailable ({proc.stderr.strip()[-200:]})", file=sys.stderr)
        return {}
    return json.loads(proc.stdout)


def fetch_captions(vid: str):
    api = YouTubeTranscriptApi()
    listing = api.list(vid)
    try:
        transcript = listing.find_transcript(LANG_PREF)
    except Exception:
        transcript = next(iter(listing))
    return transcript.language_code, transcript.is_generated, transcript.fetch()


def fmt_ts(sec: float) -> str:
    s = int(sec)
    return f"{s // 3600:02d}:{s % 3600 // 60:02d}:{s % 60:02d}"


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit("usage: fetch_transcript.py <youtube-url> <out.md>")
    url, out = sys.argv[1], Path(sys.argv[2])
    vid = video_id(url)
    info = fetch_metadata(url)
    lang, generated, snippets = fetch_captions(vid)
    header = [
        f"# {info.get('title', vid)}",
        f"- url: https://www.youtube.com/watch?v={vid}",
        f"- channel: {info.get('channel', '')}",
        f"- duration_sec: {info.get('duration', '')}",
        f"- views: {info.get('view_count', '')}",
        f"- caption_lang: {lang} ({'auto' if generated else 'manual'})",
        "", "## Chapters",
        *[f"- {fmt_ts(c['start_time'])} {c['title']}" for c in info.get("chapters") or []],
        "", "## Transcript",
    ]
    body = [f"[{fmt_ts(s.start)}] {s.text.replace(chr(10), ' ')}" for s in snippets]
    out.write_text("\n".join(header + body) + "\n", encoding="utf-8")
    print(f"ok: {len(body)} caption lines, lang={lang}, generated={generated} -> {out}")


if __name__ == "__main__":
    main()
