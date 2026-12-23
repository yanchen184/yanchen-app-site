"""沒有字幕的影片：用 faster-whisper 在 CPU 上轉錄，輸出和 fetch_transcript.py 相同格式的 transcript.md。

用法：python whisper_transcript.py <audio> <info.json> <out.md>
"""
import json
import sys
import time
from pathlib import Path

from faster_whisper import BatchedInferencePipeline, WhisperModel


def fmt_ts(sec: float) -> str:
    s = int(sec)
    return f"{s // 3600:02d}:{s % 3600 // 60:02d}:{s % 60:02d}"


def main() -> None:
    audio, info_path, out = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
    info = json.loads(info_path.read_text(encoding="utf-8"))
    start = time.time()
    model = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=16)
    segments, meta = BatchedInferencePipeline(model).transcribe(
        audio, batch_size=8, vad_filter=True, without_timestamps=False)
    rows = [(s.start, s.text.strip()) for s in segments]
    head = [
        f"# {info['title']}", f"- url: https://www.youtube.com/watch?v={info['id']}",
        f"- channel: {info.get('channel', '')}", f"- duration_sec: {info['duration']}",
        f"- views: {info.get('view_count', '')}",
        f"- caption_lang: {meta.language} (whisper large-v3-turbo, 影片沒有字幕)", "", "## Chapters",
        *[f"- {fmt_ts(c['start_time'])} {c['title']}" for c in info.get("chapters") or []],
        "", "## Transcript",
    ]
    out.write_text("\n".join(head + [f"[{fmt_ts(t)}] {x}" for t, x in rows]) + "\n", encoding="utf-8")
    print(f"ok: {len(rows)} lines, lang={meta.language} p={meta.language_probability:.2f}, "
          f"{time.time() - start:.0f}s for {info['duration']}s audio")


if __name__ == "__main__":
    main()
