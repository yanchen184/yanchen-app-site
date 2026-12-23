"""Build one episode of an AI pet series from a YAML file: keyframes -> image-to-video -> subtitles -> final cut.

Usage:
  python series_runner.py episode.yaml workdir

Stages (each one is skipped when its files already exist, so the command can be rerun):
  1. keyframes  one still per shot and seed, plus a contact sheet
  2. pick       reads shots[].pick from the YAML; when a pick is missing the run stops after the contact sheet
  3. i2v        one clip per shot from the picked keyframe
  4. assemble   subtitles, header, end card and concat with ffmpeg

timings.json records start, end, seconds, average watts and Wh of every step.
Requires a running ComfyUI (see wan_lab.py) and ffmpeg.
"""
from __future__ import annotations

import json
import subprocess
import sys
import time
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import wan_lab  # noqa: E402

UNET = "wan2.2_ti2v_5B_fp8_e4m3fn.safetensors"
FONT = "C\\:/Windows/Fonts/msjhbd.ttc"
CANVAS = (720, 1280)
FPS = 16


def log_step(workdir: Path, record: dict) -> None:
    path = workdir / "timings.json"
    rows = json.loads(path.read_text(encoding="utf-8")) if path.exists() else []
    path.write_text(json.dumps([*rows, record], ensure_ascii=False, indent=1), encoding="utf-8")


def run_step(workdir: Path, stage: str, name: str, out: Path, action) -> None:
    if out.exists():
        return
    started = time.time()
    result = action() or {}
    log_step(workdir, {"stage": stage, "name": name, "start": round(started, 1), "end": round(time.time(), 1),
                       "seconds": round(time.time() - started, 1), **result})
    print(f"{stage}\t{name}\t{time.time() - started:.1f}s", flush=True)


def job(episode: dict, name: str, **fields) -> dict:
    base = {"id": f"{episode['id']}/{name}", "width": 480, "height": 832, "steps": 20,
            "unet": UNET, "tiled_decode": True, "cached_text": True}
    return {**base, **fields}


def fill(text: str, episode: dict) -> str:
    return text.format(**episode["characters"])


def ffmpeg(*args: str) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def keyframe_path(workdir: Path, shot_no: int, seed: int) -> Path:
    return workdir / "keyframes" / f"shot{shot_no}-s{seed}.png"


def make_keyframes(episode: dict, workdir: Path) -> None:
    for n, shot in enumerate(episode["shots"], 1):
        for seed in episode["keyframe_seeds"]:
            out = keyframe_path(workdir, n, seed)
            prompt = f"{episode['style']} {fill(shot['keyframe'], episode)}"
            spec = job(episode, f"kf{n}-s{seed}", mode="t2i", prompt=prompt, seed=seed, out=str(out))
            run_step(workdir, "keyframes", f"shot{n}-s{seed}", out, lambda spec=spec: wan_lab.run_job(spec))
    sheet = workdir / "contact-sheet.jpg"
    files = [keyframe_path(workdir, n, s) for n in range(1, len(episode["shots"]) + 1) for s in episode["keyframe_seeds"]]
    if not sheet.exists():
        inputs = [arg for f in files for arg in ("-i", str(f))]
        cells = "".join(f"[{i}]scale=240:416[c{i}];" for i in range(len(files)))
        cols = len(episode["keyframe_seeds"])
        layout = "|".join(f"{(i % cols) * 240}_{(i // cols) * 416}" for i in range(len(files)))
        tail = "".join(f"[c{i}]" for i in range(len(files))) + f"xstack=inputs={len(files)}:layout={layout}"
        ffmpeg(*inputs, "-filter_complex", cells + tail, "-frames:v", "1", str(sheet))


def make_clips(episode: dict, workdir: Path) -> None:
    for n, shot in enumerate(episode["shots"], 1):
        out = workdir / "clips" / f"shot{n}.mp4"
        spec = {"id": f"{episode['id']}/shot{n}", "mode": "i2v14b", "width": 480, "height": 832, "cached_text": True,
                "prompt": fill(shot["motion"], episode), "seed": shot.get("motion_seed", episode["motion_seed"]),
                "frames": shot["frames"], "out": str(out), "image": str(keyframe_path(workdir, n, shot["pick"]))}
        run_step(workdir, "i2v", f"shot{n}", out, lambda spec=spec: wan_lab.run_job(spec))


def drawtext(textfile: Path, size: int, y: str, enable: str = "") -> str:
    path = textfile.resolve().as_posix().replace(":", "\\:")
    window = f":enable='{enable}'" if enable else ""
    return (f"drawtext=fontfile='{FONT}':textfile='{path}':fontsize={size}:fontcolor=white:borderw=5:"
            f"bordercolor=black@0.85:x=(w-text_w)/2:y={y}{window}")


def write_text(workdir: Path, name: str, text: str) -> Path:
    path = workdir / "text" / f"{name}.txt"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    return path


def assemble(episode: dict, workdir: Path, out: Path) -> None:
    width, height = CANVAS
    header = drawtext(write_text(workdir, "header", episode["header"]), 40, "90")
    parts = []
    for n, shot in enumerate(episode["shots"], 1):
        seconds = shot["frames"] / FPS
        slot = seconds / len(shot["subtitles"])
        filters = [f"scale={width}:{height}:force_original_aspect_ratio=increase:flags=lanczos,crop={width}:{height}", header]
        for i, line in enumerate(shot["subtitles"]):
            text = write_text(workdir, f"shot{n}-{i}", line)
            filters.append(drawtext(text, 46, "h-260", f"between(t,{i * slot:.2f},{(i + 1) * slot:.2f})"))
        part = workdir / f"part{n}.mp4"
        ffmpeg("-i", str(workdir / "clips" / f"shot{n}.mp4"), "-vf", ",".join(filters), "-r", str(FPS),
               "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", str(part))
        parts.append(part)
    end = workdir / f"part{len(parts) + 1}.mp4"
    ffmpeg("-f", "lavfi", "-i", f"color=c=0x1c1917:s={width}x{height}:r={FPS}:d=1.5",
           "-vf", drawtext(write_text(workdir, "end", episode["end_card"]), 56, "(h-text_h)/2"),
           "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", str(end))
    listing = write_text(workdir, "concat", "".join(f"file '{p.resolve().as_posix()}'\n" for p in [*parts, end]))
    ffmpeg("-f", "concat", "-safe", "0", "-i", str(listing), "-c", "copy", "-movflags", "+faststart", str(out))


def main() -> None:
    episode = yaml.safe_load(Path(sys.argv[1]).read_text(encoding="utf-8"))
    workdir = Path(sys.argv[2])
    workdir.mkdir(parents=True, exist_ok=True)
    make_keyframes(episode, workdir)
    missing = [n for n, shot in enumerate(episode["shots"], 1) if "pick" not in shot]
    if missing:
        print(f"PICK NEEDED for shots {missing}: open {workdir / 'contact-sheet.jpg'}, then set shots[].pick")
        return
    make_clips(episode, workdir)
    out = workdir / f"{episode['id']}.mp4"
    run_step(workdir, "assemble", episode["id"], out, lambda: assemble(episode, workdir, out))
    print(f"DONE {out}")


if __name__ == "__main__":
    main()
