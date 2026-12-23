"""Check caption timing of a story Short against what Whisper hears.

Usage:
    python -I sync_check.py out_dir [--model large-v3-turbo]

Reads out_dir/short.mp4 and out_dir/captions.json, transcribes on CPU with faster-whisper
(word timestamps), aligns characters, and writes out_dir/sync.json with the onset offset
(Whisper start minus caption start) of every caption plus the misheard spans.
Needs: `pip install faster-whisper opencc`.
"""
from __future__ import annotations

import argparse
import difflib
import json
import re
import statistics
import sys
from pathlib import Path

import opencc
from faster_whisper import WhisperModel

NON_TEXT = re.compile(r"[^\w]", re.UNICODE)
TO_SIMPLIFIED = opencc.OpenCC("t2s")


def normalize(text: str) -> str:
    return TO_SIMPLIFIED.convert(NON_TEXT.sub("", text))


def heard_chars(video: Path, model_name: str) -> list[tuple[str, float]]:
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    segments, _ = model.transcribe(str(video), language="zh", word_timestamps=True, vad_filter=False)
    chars: list[tuple[str, float]] = []
    for seg in segments:
        for word in seg.words:
            text = normalize(word.word)
            if not text:
                continue
            step = (word.end - word.start) / len(text)
            chars += [(c, word.start + i * step) for i, c in enumerate(text)]
    return chars


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("out", type=Path)
    ap.add_argument("--model", default="large-v3-turbo")
    args = ap.parse_args()

    captions = json.loads((args.out / "captions.json").read_text(encoding="utf-8"))
    script, owner = "", []
    for idx, cap in enumerate(captions):
        text = normalize(cap["text"])
        script += text
        owner += [idx] * len(text)

    heard = heard_chars(args.out / "short.mp4", args.model)
    heard_text = "".join(c for c, _ in heard)
    matcher = difflib.SequenceMatcher(None, script, heard_text, autojunk=False)

    onset: dict[int, float] = {}
    misheard = []
    for tag, a0, a1, b0, b1 in matcher.get_opcodes():
        if tag == "equal":
            for k in range(a1 - a0):
                onset.setdefault(owner[a0 + k], heard[b0 + k][1])
        else:
            misheard.append({"script": script[a0:a1], "heard": heard_text[b0:b1]})

    offsets = [round(onset[i] - c["start"], 3) for i, c in enumerate(captions) if i in onset]
    report = {
        "captions": len(captions),
        "aligned": len(offsets),
        "char_match_ratio": round(matcher.ratio(), 4),
        "median_abs_offset_s": round(statistics.median(abs(o) for o in offsets), 3),
        "p90_abs_offset_s": round(sorted(abs(o) for o in offsets)[int(len(offsets) * 0.9) - 1], 3),
        "max_abs_offset_s": round(max(abs(o) for o in offsets), 3),
        "misheard": misheard,
    }
    (args.out / "sync.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps({k: v for k, v in report.items() if k != "misheard"}, ensure_ascii=False))
    print("misheard:", " / ".join(f"{m['script']}→{m['heard']}" for m in misheard))


if __name__ == "__main__":
    main()
