"""用三張靜態圖、一條配音和台羅稿做成 1280×720 短片：緩慢推鏡加漢字與台羅雙行字幕，只需要 CPU 上的 ffmpeg。
用法：python make_video.py <mazu.json> <單句配音資料夾> <配音.wav> <圖片資料夾> <暫存資料夾> <輸出.mp4>"""
import json
import subprocess
import sys
from pathlib import Path

import soundfile

GAP_SECONDS = 0.5
FPS = 25
SHOTS = {"frame-boat.jpg": (1, 2), "frame-mazu.jpg": (3,), "frame-procession.jpg": (4, 5, 6)}
STYLE = """[Script Info]
PlayResX: 1280
PlayResY: 720
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV
Style: Han,Microsoft JhengHei,38,&H00202020,&H00FFFFFF,&H00FFFFFF,1,1,0,0,2,30,30,52
Style: Kip,Arial,25,&H00404040,&H00FFFFFF,&H00FFFFFF,0,1,0,0,2,20,20,16
[Events]
Format: Layer,Start,End,Style,Text
"""


def clock(seconds: float) -> str:
    return f"{int(seconds // 3600)}:{int(seconds % 3600 // 60):02d}:{seconds % 60:05.2f}"


def main() -> None:
    script, clip_dir, voice, image_dir, work, output = map(Path, sys.argv[1:7])
    work.mkdir(parents=True, exist_ok=True)
    items = json.loads(script.read_text(encoding="utf-8"))["items"]
    length = {item["id"]: soundfile.info(clip_dir / f"{item['id']:02d}.wav").duration for item in items}
    start, lines = 0.0, []
    for item in items:
        span = f"{clock(start)},{clock(start + length[item['id']])}"
        lines += [f"Dialogue: 0,{span},Han,{item['han']}", f"Dialogue: 0,{span},Kip,{item['tailo']}"]
        start += length[item["id"]] + GAP_SECONDS
    (work / "subtitle.ass").write_text(STYLE + "\n".join(lines), encoding="utf-8")

    inputs, filters = [], []
    for number, (image, ids) in enumerate(SHOTS.items()):
        frames = round(sum(length[i] + GAP_SECONDS for i in ids) * FPS)
        inputs += ["-i", str((image_dir / image).resolve())]
        filters.append(f"[{number}]crop=832:390:0:0,scale=5120:-2,zoompan=z='1+0.10*on/{frames}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2'"
                       f":d={frames}:s=1280x600:fps={FPS},pad=1280:720:0:0:0xFBF6E6,setsar=1[v{number}]")
    joined = "".join(f"[v{number}]" for number in range(len(SHOTS)))
    filters.append(f"{joined}concat=n={len(SHOTS)}:v=1:a=0,ass=subtitle.ass[v]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-i", str(voice.resolve()), "-filter_complex", ";".join(filters),
                    "-map", "[v]", "-map", f"{len(SHOTS)}:a", "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "48000", "-c:v", "libx264", "-crf", "24", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(output.resolve())], check=True, cwd=work)


if __name__ == "__main__":
    main()
