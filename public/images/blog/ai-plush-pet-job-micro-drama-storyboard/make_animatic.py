"""產生器下載的 cut-list.csv 與 subtitle.srt → 色卡動態分鏡 mp4。只用 CPU。

用法：python make_animatic.py cut-list.csv subtitle.srt OUT.mp4
需要：Pillow、ffmpeg；字型用 Windows 內建的微軟正黑體
"""
import csv
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageColor, ImageDraw, ImageFont

FONT = "C:/Windows/Fonts/msjhbd.ttc"
SIZE = (540, 960)
FPS = 24
COLORS = {"主畫面": "#1f5fa8", "反應": "#e8b23a", "細節": "#2f8f6b"}


def seconds(stamp):
    h, m, s = stamp.replace(",", ".").split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


def read_srt(path):
    text = Path(path).read_text(encoding="utf-8-sig")
    found = re.findall(r"([\d:,]+) --> ([\d:,]+)\n(.+)", text)
    return [(seconds(a), seconds(b), line) for a, b, line in found]


def shade(color, factor):
    return tuple(round(v * factor) for v in ImageColor.getrgb(color))


def card(shot, line):
    """單雙數鏡用不同深淺，相鄰兩鏡同角度時切點仍看得出來。"""
    img = Image.new("RGB", SIZE, shade(COLORS[shot["角度"]], 1 if int(shot["鏡"]) % 2 else 0.6))
    d = ImageDraw.Draw(img)
    d.text((40, 60), f"{shot['鏡']}", font=ImageFont.truetype(FONT, 130), fill="white")
    d.text((40, 240), f"{shot['節拍']}\n{shot['角度']}  {shot['長度秒']} 秒", font=ImageFont.truetype(FONT, 40), fill="white")
    if line:
        d.rectangle((0, 780, SIZE[0], 880), fill="black")
        size = min(36, int((SIZE[0] - 40) / len(line)))
        d.text((SIZE[0] / 2, 830), line, font=ImageFont.truetype(FONT, size), fill="white", anchor="mm")
    return img


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    with open(sys.argv[1], encoding="utf-8-sig", newline="") as f:
        shots = list(csv.DictReader(f))
    cues = read_srt(sys.argv[2])
    with tempfile.TemporaryDirectory() as tmp:
        frame = 0
        for s in shots:
            end = round(float(s["結束秒"]) * FPS)
            mid = (float(s["開始秒"]) + float(s["結束秒"])) / 2
            image = card(s, next((t for a, b, t in cues if a <= mid <= b), ""))
            for _ in range(frame, end):
                image.save(Path(tmp) / f"{frame:05d}.jpg", quality=90)
                frame += 1
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", f"{tmp}/%05d.jpg",
                        "-c:v", "libx264", "-crf", "24", "-pix_fmt", "yuv420p", "-movflags", "+faststart", sys.argv[3]], check=True)
    print(f"{len(shots)} 鏡，{frame / FPS:.2f} 秒 -> {sys.argv[3]}")


if __name__ == "__main__":
    main()
