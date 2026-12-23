"""Turn a plain-text story script into a 1080x1920 story Short.

Usage:
    python -I story_shorts.py script-timestop.md out_dir --title "超能力？" [--theme dusk] [--bg video.mp4]

Needs: Python 3.11, `pip install edge-tts pillow numpy`, ffmpeg/ffprobe with libass.
Output in out_dir: short.mp4, captions.ass, captions.json (per-caption start/end), report.json.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import re
import subprocess
from dataclasses import dataclass
from pathlib import Path

import aiohttp
import edge_tts
import numpy as np
from PIL import Image, ImageDraw

W, H = 1080, 1920
BAND_W, BAND_H = 1080, 608
BAND_Y = (H - BAND_H) // 2
FPS = 30
LOOP_SECONDS = 8
VOICES = ("zh-TW-YunJheNeural", "zh-CN-YunxiNeural")
RATE = "+15%"
FONT = "Microsoft JhengHei"
SPLIT = r"[，。？！：；\n]"
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB"
GAP_SECONDS = 0.08
TTS_TIMEOUT = 30
TTS_CONCURRENCY = 6


@dataclass(frozen=True)
class Theme:
    sky_top: tuple[int, int, int]
    sky_bottom: tuple[int, int, int]
    hill: tuple[int, int, int]
    ground: tuple[int, int, int]
    ground_dark: tuple[int, int, int]
    hero: tuple[int, int, int]
    block: tuple[int, int, int]


THEMES = {
    "day": Theme((90, 170, 240), (190, 225, 250), (70, 140, 90), (120, 180, 70), (90, 60, 40), (240, 200, 60), (200, 80, 60)),
    "dusk": Theme((60, 40, 110), (240, 140, 110), (80, 50, 100), (90, 120, 80), (60, 40, 50), (250, 230, 120), (230, 90, 90)),
    "night": Theme((10, 20, 50), (40, 60, 110), (30, 40, 70), (60, 90, 110), (30, 30, 45), (120, 230, 255), (240, 200, 80)),
}


def run(cmd: list[str]) -> str:
    return subprocess.run(cmd, check=True, capture_output=True, text=True, encoding="utf-8").stdout


def duration(path: Path) -> float:
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)])
    return float(out.strip())


def split_lines(raw: str) -> list[str]:
    return [c.strip() for c in re.split(SPLIT, raw) if c.strip()]


async def synth(text: str, dest: Path, voice: str) -> None:
    last_error: Exception | None = None
    for attempt in range(3):
        try:
            await asyncio.wait_for(edge_tts.Communicate(text, voice, rate=RATE).save(str(dest)), TTS_TIMEOUT)
            return
        except (edge_tts.exceptions.NoAudioReceived, aiohttp.ClientError, asyncio.TimeoutError) as err:
            last_error = err
            await asyncio.sleep(2 * (attempt + 1))
    raise RuntimeError(f"TTS failed for {text!r} with {voice}: {last_error}")


async def synth_all(lines: list[str], mp3s: list[Path]) -> str:
    """Synthesize every line with one voice; fall back to the next voice for the whole script."""
    gate = asyncio.Semaphore(TTS_CONCURRENCY)

    async def one(text: str, dest: Path, voice: str) -> None:
        async with gate:
            await synth(text, dest, voice)

    for voice in VOICES:
        try:
            await asyncio.gather(*(one(t, p, voice) for t, p in zip(lines, mp3s)))
            return voice
        except RuntimeError as err:
            print(f"voice {voice} failed, trying next: {err}")
    raise RuntimeError("all voices failed")


def tts_lines(lines: list[str], work: Path) -> tuple[list[Path], str]:
    mp3s = [work / f"line{i:03d}.mp3" for i in range(len(lines))]
    voice = asyncio.run(synth_all(lines, mp3s))
    wavs: list[Path] = []
    for mp3 in mp3s:
        wav = mp3.with_suffix(".wav")
        run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(mp3),
             "-af", f"{TRIM},areverse,{TRIM},areverse", "-ar", "24000", "-ac", "1", str(wav)])
        wavs.append(wav)
    return wavs, voice


def concat_audio(wavs: list[Path], work: Path) -> Path:
    gap = work / "gap.wav"
    run(["ffmpeg", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
         "-t", str(GAP_SECONDS), str(gap)])
    listing = work / "concat.txt"
    listing.write_text("".join(f"file '{w.name}'\nfile 'gap.wav'\n" for w in wavs), encoding="utf-8")
    voice = work / "voice.wav"
    run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(listing), str(voice)])
    return voice


def ass_time(t: float) -> str:
    cs = round(t * 100)
    return f"{cs // 360000}:{cs // 6000 % 60:02d}:{cs // 100 % 60:02d}.{cs % 100:02d}"


def build_captions(lines: list[str], durations: list[float]) -> list[dict]:
    captions, t = [], 0.0
    for text, d in zip(lines, durations):
        captions.append({"text": text, "start": round(t, 3), "end": round(t + d, 3)})
        t += d + GAP_SECONDS
    return captions


def write_ass(captions: list[dict], title: str, footer: str, total: float, dest: Path) -> None:
    head = (
        "[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\n\n"
        "[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, "
        "BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV\n"
        f"Style: Title,{FONT},110,&H0000D7FF,&H00000000,&H00000000,1,1,4,0,8,60,60,330\n"
        f"Style: Cap,{FONT},88,&H00FFFFFF,&H00000000,&H00000000,1,1,6,0,8,40,40,1330\n"
        f"Style: Foot,{FONT},120,&H00FFFFFF,&H00000000,&H00000000,1,1,0,0,2,60,60,200\n\n"
        "[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
    )
    end = ass_time(total)
    events = [f"Dialogue: 0,0:00:00.00,{end},Title,,0,0,0,,{title}",
              f"Dialogue: 0,0:00:00.00,{end},Foot,,0,0,0,,{footer}"]
    events += [f"Dialogue: 1,{ass_time(c['start'])},{ass_time(c['end'])},Cap,,0,0,0,,{c['text']}" for c in captions]
    dest.write_text(head + "\n".join(events) + "\n", encoding="utf-8")


def gradient(theme: Theme) -> np.ndarray:
    k = np.linspace(0, 1, BAND_H)[:, None]
    top, bottom = np.array(theme.sky_top), np.array(theme.sky_bottom)
    rows = (top * (1 - k) + bottom * k).astype(np.uint8)
    return np.repeat(rows[:, None, :], BAND_W, axis=1)


def draw_frame(sky: Image.Image, theme: Theme, t: float) -> Image.Image:
    """One frame of a seamless block-runner loop; every layer's period divides its loop scroll."""
    img = sky.copy()
    d = ImageDraw.Draw(img)
    tile, ground_y = 64, BAND_H - 128
    hill_shift = t / LOOP_SECONDS * 1024
    for i in range(-1, BAND_W // 32 + 2):
        x = i * 32 - hill_shift % 32
        wx = i * 32 + (hill_shift // 32) * 32
        h = 90 + 60 * np.sin(wx / 1024 * 2 * np.pi * 2) + 30 * np.sin(wx / 1024 * 2 * np.pi * 4)
        top = ground_y - int(h // 16 * 16)
        d.rectangle([x, top, x + 32, ground_y], fill=theme.hill)
    shift = t / LOOP_SECONDS * 2048
    for i in range(-1, BAND_W // tile + 2):
        x = i * tile - shift % tile
        d.rectangle([x, ground_y, x + tile - 2, ground_y + 20], fill=theme.ground)
        d.rectangle([x, ground_y + 22, x + tile - 2, BAND_H], fill=theme.ground_dark)
    hero_x, size = 300, 72
    jump = 0.0
    for k in range(-1, BAND_W // 512 + 2):
        ox = k * 512 - shift % 512 + 700
        d.rectangle([ox, ground_y - 64, ox + 64, ground_y], fill=theme.block)
        d.rectangle([ox + 8, ground_y - 56, ox + 56, ground_y - 8], outline=(255, 255, 255), width=3)
        dist = (ox + 32) - (hero_x + size / 2)
        if abs(dist) < 200:
            jump = max(jump, 170 * (1 - (dist / 200) ** 2))
    y = ground_y - size - jump
    d.rectangle([hero_x, y, hero_x + size, y + size], fill=theme.hero)
    d.rectangle([hero_x + 44, y + 18, hero_x + 58, y + 32], fill=(20, 20, 20))
    return img


def render_background(theme: Theme, work: Path) -> Path:
    sky = Image.fromarray(gradient(theme))
    dest = work / "bg_loop.mp4"
    proc = subprocess.Popen(
        ["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{BAND_W}x{BAND_H}", "-r", str(FPS), "-i", "-",
         "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", str(dest)],
        stdin=subprocess.PIPE)
    for f in range(LOOP_SECONDS * FPS):
        proc.stdin.write(draw_frame(sky, theme, f / FPS).tobytes())
    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError("background render failed")
    return dest


def compose(bg: Path, voice: Path, work: Path, out: Path) -> None:
    band = f"[0:v]scale={BAND_W}:{BAND_H}:force_original_aspect_ratio=increase,crop={BAND_W}:{BAND_H},fps={FPS}[band]"
    filt = (f"{band};color=c=black:s={W}x{H}:r={FPS}[canvas];"
            f"[canvas][band]overlay=0:{BAND_Y}:shortest=1[comp];[comp]subtitles=captions.ass[v]")
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-stream_loop", "-1", "-i", str(bg.resolve()),
         "-i", str(voice.resolve()), "-filter_complex", filt, "-map", "[v]", "-map", "1:a",
         "-c:v", "libx264", "-crf", "26", "-preset", "medium", "-pix_fmt", "yuv420p",
         "-c:a", "aac", "-b:a", "128k", "-shortest", str(out.resolve())],
        check=True, cwd=work)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("script", type=Path)
    ap.add_argument("out", type=Path)
    ap.add_argument("--title", default="超能力？")
    ap.add_argument("--footer", default="聽完再決定")
    ap.add_argument("--theme", choices=sorted(THEMES), default="day")
    ap.add_argument("--bg", type=Path, help="background video; omit to render the built-in block runner")
    args = ap.parse_args()

    args.out.mkdir(parents=True, exist_ok=True)
    lines = split_lines(args.script.read_text(encoding="utf-8"))
    wavs, voice_name = tts_lines(lines, args.out)
    durations = [duration(w) for w in wavs]
    voice = concat_audio(wavs, args.out)
    total = duration(voice)
    captions = build_captions(lines, durations)
    (args.out / "captions.json").write_text(json.dumps(captions, ensure_ascii=False, indent=1), encoding="utf-8")
    write_ass(captions, args.title, args.footer, total, args.out / "captions.ass")
    bg = args.bg or render_background(THEMES[args.theme], args.out)
    out = args.out / "short.mp4"
    compose(bg, voice, args.out, out)
    report = {"lines": len(lines), "chars": sum(map(len, lines)), "seconds": round(duration(out), 2),
              "voice": voice_name, "out": str(out)}
    (args.out / "report.json").write_text(json.dumps(report, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    main()
