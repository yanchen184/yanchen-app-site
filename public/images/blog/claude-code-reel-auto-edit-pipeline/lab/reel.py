"""口播自動剪輯：剪停頓、贅詞、重講 → 上繁中字幕 → 響度 -14 LUFS。
用法：python reel.py 影片.mp4 --out out --editor rules|claude|none [--music bgm.mp3] [--draft]
需要：ffmpeg（含 libass）、pip install faster-whisper opencc-python-reimplemented
"""
import argparse, difflib, json, platform, re, shutil, subprocess, sys, time
from pathlib import Path

FILLERS = {"嗯", "呃", "恩", "嗯嗯", "那個", "就是", "欸", "啊", "um", "uh"}
GLOSSARY = {"Cloud Code": "Claude Code", "cloud code": "Claude Code", "clock code": "Claude Code", "\ufffd": ""}
PAD, SR = 0.10, 16000
FONT = {"Windows": "Microsoft JhengHei", "Darwin": "PingFang TC"}.get(platform.system(), "Noto Sans CJK TC")
clean = lambda s: re.sub(r"[^\w]", "", s)


def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if p.returncode:
        sys.exit(f"{cmd[0]} 失敗：{p.stderr[-800:]}")
    return p.stdout


def listen(video, model_name, device, threads):
    """回傳講話段：[{start, end, text}]。先用 VAD 找講話段，再逐段轉文字，贅詞和重講才不會被併掉。"""
    sys.modules.setdefault('torch', None)  # 辨識只用 CTranslate2，不載入 torch 可省記憶體
    from faster_whisper import WhisperModel, decode_audio
    from faster_whisper.vad import VadOptions, get_speech_timestamps
    from opencc import OpenCC
    audio = decode_audio(str(video), sampling_rate=SR)
    vad = get_speech_timestamps(audio, VadOptions(min_silence_duration_ms=350, speech_pad_ms=0, min_speech_duration_ms=100))
    model = WhisperModel(model_name, device=device, compute_type="int8" if device == "cpu" else "float16", cpu_threads=threads)
    cc, out = OpenCC("s2tw"), []
    for v in vad:
        clip = audio[max(0, v["start"] - 3200): v["end"] + 3200]
        segs, _ = model.transcribe(clip, language="zh", beam_size=5, condition_on_previous_text=False,
                                   initial_prompt="以下是繁體中文的口播，嗯，那個，會保留贅詞。")
        text = cc.convert("".join(s.text for s in segs).strip())
        out.append({"start": v["start"] / SR, "end": v["end"] / SR, "text": text})
    return out, len(audio) / SR


def fix_words(text):
    for a, b in GLOSSARY.items():
        text = text.replace(a, b)
    return text


def drop_by_rules(segs):
    """贅詞：整段只有贅詞。重講：這一段的開頭和後面 1～2 段的開頭幾乎一樣，留最後一次。"""
    drop = {}
    for i, s in enumerate(segs):
        a = clean(s["text"])
        if not a or a in FILLERS:
            drop[i] = "贅詞"
            continue
        for later in segs[i + 1: i + 3]:
            b = clean(later["text"])[: len(a)]
            if len(a) >= 4 and difflib.SequenceMatcher(None, a, b).ratio() >= 0.7:
                drop[i] = "重講"
                break
    return drop


def drop_by_claude(segs, model):
    """只送文字給 Claude，拿回要刪的段落編號。"""
    lines = "\n".join(f'{i}\t{s["start"]:.2f}-{s["end"]:.2f}\t{s["text"]}' for i, s in enumerate(segs))
    prompt = ("下面是一支口播的逐段文字（編號、秒數、內容），由語音辨識產生，可能有錯字。\n"
              "找出該刪的段落：filler＝整段只有贅詞；retake＝講到一半放棄、後面又重講的那一段（留最後一次）。\n"
              "沒有把握就不要刪。只輸出 JSON：{\"drop\":[{\"i\":編號,\"why\":\"filler|retake\"}]}\n\n" + lines)
    exe = shutil.which("claude") or sys.exit("找不到 claude 指令")
    p = subprocess.run([exe, "-p", "--output-format", "json", "--model", model, "--tools", "", "--strict-mcp-config",
                        "--setting-sources", ""], input=prompt, capture_output=True, text=True, encoding="utf-8")
    r = json.loads(p.stdout)
    r = r if isinstance(r, dict) else r[-1]
    found = json.loads(re.search(r"\{.*\}", r["result"], re.S).group(0))["drop"]
    usage = {"usd": r.get("total_cost_usd"), "tokens": sum(v for k, v in r["usage"].items() if k.endswith("_tokens") and isinstance(v, int))}
    return {d["i"]: {"filler": "贅詞", "retake": "重講"}[d["why"]] for d in found if 0 <= d["i"] < len(segs)}, usage


def srt_time(t):
    ms = round(t * 1000)
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"


def subtitles(kept):
    """依標點切短句，時間按字數分配。"""
    n, t, out = 1, 0.0, []
    for s in kept:
        length = s["b"] - s["a"]
        parts = [p.strip("，。、？！；：,.?! ") for p in re.findall(r"[^，。？！；,?!]+[，。？！；,?!]?", s["text"])]
        parts = [p for p in parts if p]
        total, at = sum(map(len, parts)) or 1, t
        for p in parts:
            d = length * len(p) / total
            out.append(f"{n}\n{srt_time(at)} --> {srt_time(at + d)}\n{p}\n")
            n, at = n + 1, at + d
        t += length
    return "\n".join(out)


def render(video, kept, out, music, draft):
    parts = "".join(
        f"[0:v]trim={s['a']:.3f}:{s['b']:.3f},setpts=PTS-STARTPTS[v{i}];"
        f"[0:a]atrim={s['a']:.3f}:{s['b']:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={s['b']-s['a']-0.02:.3f}:d=0.02[a{i}];"
        for i, s in enumerate(kept))
    joined = "".join(f"[v{i}][a{i}]" for i in range(len(kept)))
    style = f"FontName={FONT},FontSize=14,Bold=1,Outline=2,MarginV=60"
    graph = parts + f"{joined}concat=n={len(kept)}:v=1:a=1[cv][ca];[cv]subtitles=subs.srt:force_style='{style}'[v];"
    if music:
        graph += ("[ca]asplit=2[voice][key];[1:a]volume=0.6[bg];[bg][key]sidechaincompress=threshold=0.02:ratio=10:attack=20:release=300[duck];"
                  "[voice][duck]amix=inputs=2:duration=first:normalize=0[a]")
    else:
        graph += "[ca]anull[a]"
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", str(video.resolve())]
    if music:
        cmd += ["-stream_loop", "-1", "-i", str(Path(music).resolve())]
    cmd += ["-filter_complex", graph, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "20",
            "-preset", "ultrafast" if draft else "medium", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", "-ar", "48000", "mix.mov"]
    p = subprocess.run(cmd, cwd=out, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if p.returncode:
        sys.exit(f"ffmpeg 失敗：{p.stderr[-800:]}")
    level(out)


def level(out, target=-14.0):
    """量響度 → 補增益並限峰 → 再量，最多 4 次。單次 loudnorm 在短口播上會停在 -14.3 到 -16.6。"""
    def measure(name, af=""):
        p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", name, "-vn", "-af", af + "ebur128", "-f", "null", "-"],
                           cwd=out, capture_output=True, text=True, encoding="utf-8", errors="replace")
        return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", p.stderr)[-1])
    gain, chain = 0.0, ""
    now = measure("mix.mov")
    for _ in range(4):
        if abs(target - now) < 0.2:
            break
        gain += target - now
        chain = f"volume={gain:.2f}dB,alimiter=limit=0.79:level=false,"
        now = measure("mix.mov", chain)
    p = subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "mix.mov", "-c:v", "copy", "-af", chain + "aresample=48000",
                        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "final.mp4"], cwd=out, capture_output=True, text=True)
    if p.returncode:
        sys.exit(f"ffmpeg 失敗：{p.stderr[-800:]}")
    (out / "mix.mov").unlink()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video", type=Path); ap.add_argument("--out", type=Path, default=Path("out"))
    ap.add_argument("--editor", choices=["rules", "claude", "none"], default="rules")
    ap.add_argument("--music"); ap.add_argument("--draft", action="store_true")
    ap.add_argument("--whisper", default="mobiuslabsgmbh/faster-whisper-large-v3-turbo")
    ap.add_argument("--claude-model", default="claude-opus-5-6")
    ap.add_argument("--device", default="cpu", choices=["cpu", "cuda"]); ap.add_argument("--threads", type=int, default=8)
    ap.add_argument("--plan-only", action="store_true", help="只輸出 cut.json，不算影片")
    a = ap.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    clock = [time.time()]; lap = lambda: (clock.append(time.time()), round(clock[-1] - clock[-2], 1))[1]
    cache = a.out / "transcript.json"      # 改剪法時不用重新辨識
    if cache.exists():
        d = json.loads(cache.read_text(encoding="utf-8")); segs, total = d["segments"], d["duration"]
    else:
        segs, total = listen(a.video, a.whisper, a.device, a.threads)
        cache.write_text(json.dumps({"duration": total, "segments": segs}, ensure_ascii=False, indent=1), encoding="utf-8")
    segs = [{**s, "text": fix_words(s["text"])} for s in segs]   # 改詞表不用重新辨識
    t_listen, usage = lap(), None
    if a.editor == "claude":
        drop, usage = drop_by_claude(segs, a.claude_model)
    else:
        drop = drop_by_rules(segs) if a.editor == "rules" else {}
    t_edit = lap()
    kept = []
    for i, s in enumerate(segs):
        if i in drop:
            continue
        lo = max(0.0, s["start"] - PAD, kept[-1]["b"] if kept else 0.0)
        kept.append({"i": i, "a": lo, "b": min(total, s["end"] + PAD), "text": s["text"]})
    if not kept:
        sys.exit("沒有留下任何段落")
    (a.out / "subs.srt").write_text(subtitles(kept), encoding="utf-8")
    if not a.plan_only:
        render(a.video, kept, a.out, a.music, a.draft)
    report = {"video": a.video.name, "editor": a.editor, "before": round(total, 2), "after": round(sum(k["b"] - k["a"] for k in kept), 2),
              "dropped": [{"i": i, "why": w, "text": segs[i]["text"]} for i, w in sorted(drop.items())], "kept": kept,
              "seconds": {"listen": t_listen, "edit": t_edit, "render": lap()}, "claude": usage}
    (a.out / "cut.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f'{report["video"]} {report["before"]}s → {report["after"]}s，刪 {len(drop)} 段', report["seconds"], usage or "")


if __name__ == "__main__":
    main()
