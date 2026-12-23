"""長片自動切成 9:16 短片：faster-whisper 轉錄 → claude -p 挑段 → ffmpeg 裁直式並燒逐字字幕。
用法：python clipper.py <輸入 mp4> <輸出資料夾> [--per-min 6] [--whisper small] [--llm haiku]
需要：faster-whisper、ffmpeg／ffprobe 在 PATH、已登入的 Claude Code CLI。
"""
import argparse, json, re, subprocess, sys, time
from pathlib import Path

from faster_whisper import WhisperModel

MIN_SEC, MAX_SEC = 20, 60
SOFT_SEC, PAUSE_SEC, HARD_SEC = 15, 0.5, 30
PROMPT = """You are a short-form video editor. Below is a numbered transcript of a long video
(index, start-end seconds, sentence). Pick up to {n} self-contained segments for YouTube Shorts / Reels.
Each segment = consecutive sentences, total length {mn}-{mx} seconds, must open with a strong hook,
make sense without the rest of the video, and end on a finished thought. Segments must not overlap.
Return fewer segments if the video does not have {n} good ones.
Score each 0-100 on how likely a stranger keeps watching. Reply with ONLY a JSON array:
[{{"start": <first sentence index>, "end": <last sentence index>, "score": <int>,
"title": "<Traditional Chinese title, max 14 chars>", "reason": "<Traditional Chinese, one sentence>"}}]

TRANSCRIPT:
{transcript}"""


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", str(path)], capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def transcribe(path, model_name):
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    segs, info = model.transcribe(str(path), word_timestamps=True, vad_filter=True, beam_size=1)
    words = [(w.start, w.end, w.word) for s in segs for w in (s.words or [])]
    return words, info.language


def sentences(words):
    out, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        gap = words[i + 1][0] - w[1] if i + 1 < len(words) else 0
        long_run = w[1] - cur[0][0]
        if (re.search(r"[.!?。！？]$", w[2].strip())
                or (long_run > SOFT_SEC and gap >= PAUSE_SEC) or long_run > HARD_SEC):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return [{"start": s[0][0], "end": s[-1][1], "text": "".join(w[2] for w in s).strip(), "words": s}
            for s in out]


def pick(sents, n, llm):
    lines = [f"{i} [{s['start']:.1f}-{s['end']:.1f}] {s['text']}" for i, s in enumerate(sents)]
    prompt = PROMPT.format(n=n, mn=MIN_SEC, mx=MAX_SEC, transcript="\n".join(lines))
    res = subprocess.run(["claude", "-p", "--model", llm, "--output-format", "json"],
                         input=prompt, capture_output=True, text=True, encoding="utf-8", check=True)
    meta = json.loads(res.stdout)
    m = re.search(r"\[.*\]", meta["result"], re.S)
    if not m:
        raise ValueError("LLM 沒有回 JSON 陣列：" + meta["result"][:200])
    picks = json.loads(m.group(0))
    usage = {"cost_usd": meta.get("total_cost_usd"), "duration_ms": meta.get("duration_ms"),
             "usage": meta.get("usage")}
    return validate(picks, sents), usage


def validate(picks, sents):
    ok, used = [], set()
    for p in sorted(picks, key=lambda p: -p.get("score", 0)):
        a, b = int(p["start"]), int(p["end"])
        if not (0 <= a <= b < len(sents)):
            continue
        length = sents[b]["end"] - sents[a]["start"]
        span = set(range(a, b + 1))
        if not (MIN_SEC - 5 <= length <= MAX_SEC + 5) or span & used:
            continue
        used |= span
        ok.append({**p, "start": a, "end": b})
    return sorted(ok, key=lambda p: p["start"])


def ass_time(t):
    t = max(t, 0)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def write_ass(path, words, t0, title, total):
    head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, Alignment, MarginV, Outline, Shadow
Style: Sub,Arial,64,&H00FFFFFF,&H00000000,&H64000000,1,2,420,4,0
Style: Title,Microsoft JhengHei,72,&H0000E5FF,&H00000000,&H64000000,1,8,160,5,0

[Events]
Format: Layer, Start, End, Style, Text
"""
    ev = [f"Dialogue: 1,{ass_time(0)},{ass_time(total)},Title,{title}"]
    for g in range(0, len(words), 3):
        grp = words[g:g + 3]
        for k, (ws, we, _) in enumerate(grp):
            end = grp[k + 1][0] if k + 1 < len(grp) else we
            txt = " ".join(("{\\c&H00E5FF&}" + w[2].strip() + "{\\c&HFFFFFF&}") if j == k else w[2].strip()
                           for j, w in enumerate(grp))
            ev.append(f"Dialogue: 0,{ass_time(ws - t0)},{ass_time(end - t0)},Sub,{txt}")
    path.write_text(head + "\n".join(ev) + "\n", encoding="utf-8")


def render(src, out_dir, idx, clip, sents):
    t0, t1 = sents[clip["start"]]["start"], sents[clip["end"]]["end"]
    words = [w for s in sents[clip["start"]:clip["end"] + 1] for w in s["words"]]
    ass = out_dir / f"clip_{idx}.ass"
    write_ass(ass, words, t0, clip["title"], t1 - t0)
    vf = ("[0:v]split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,"
          "boxblur=30:3,eq=brightness=-0.25[bg];[b]scale=1080:-2[fg];"
          f"[bg][fg]overlay=(W-w)/2:(H-h)/2,subtitles={ass.name}")
    mp4 = f"clip_{idx}.mp4"
    started = time.time()
    subprocess.run(["ffmpeg", "-y", "-ss", f"{t0:.2f}", "-to", f"{t1:.2f}", "-i", str(src.resolve()),
                    "-filter_complex", vf, "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
                    "-c:a", "aac", "-b:a", "128k", mp4], cwd=out_dir, check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    return {"file": mp4, "t0": round(t0, 2), "t1": round(t1, 2), "sec": round(t1 - t0, 2),
            "render_sec": round(time.time() - started, 1), "score": clip.get("score"),
            "title": clip["title"], "reason": clip.get("reason"),
            "first": sents[clip["start"]]["text"], "last": sents[clip["end"]]["text"],
            "text": " ".join(s["text"] for s in sents[clip["start"]:clip["end"] + 1])}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--per-min", type=float, default=6, help="每幾分鐘原片最多挑 1 段")
    ap.add_argument("--whisper", default="small")
    ap.add_argument("--llm", default="haiku")
    a = ap.parse_args()
    src, out = Path(a.src), Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    total = duration(src)
    timing = {}

    t = time.time()
    print("[1/3] 轉錄中…", flush=True)
    cache = out / "words.json"
    if cache.exists():
        words, lang = json.loads(cache.read_text(encoding="utf-8"))
    else:
        words, lang = transcribe(src, a.whisper)
        cache.write_text(json.dumps([words, lang], ensure_ascii=False), encoding="utf-8")
    sents = sentences(words)
    timing["transcribe_sec"] = round(time.time() - t, 1)
    (out / "transcript.json").write_text(json.dumps(
        [{k: s[k] for k in ("start", "end", "text")} for s in sents], ensure_ascii=False, indent=1),
        encoding="utf-8")

    t = time.time()
    n = max(1, round(total / 60 / a.per_min))
    print(f"[2/3] 挑段中（最多 {n} 段）…", flush=True)
    picks, llm_usage = pick(sents, n, a.llm)
    timing["pick_sec"] = round(time.time() - t, 1)

    t = time.time()
    print(f"[3/3] 輸出 {len(picks)} 支…", flush=True)
    clips = [render(src, out, i + 1, c, sents) for i, c in enumerate(picks)]
    timing["render_sec"] = round(time.time() - t, 1)

    result = {"src": src.name, "duration_sec": round(total, 1), "language": lang,
              "words": len(words), "sentences": len(sents), "asked": n, "returned": len(clips),
              "whisper": a.whisper, "llm": a.llm, "llm_usage": llm_usage, "timing": timing,
              "clips": clips}
    (out / "result.json").write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps({k: result[k] for k in ("src", "returned", "timing")}, ensure_ascii=False))


if __name__ == "__main__":
    sys.exit(main())
