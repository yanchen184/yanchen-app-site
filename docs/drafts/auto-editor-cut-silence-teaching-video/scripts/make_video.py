"""替口播 wav 配上畫面：每句一張字卡、左下角原片時間、最底下一排格號條碼（量聲畫對齊用）。
用法：python make_video.py <talk.json> <音檔.wav> <輸出.mp4>"""
import json, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS, BITS = 1280, 720, 30, 12
FONT = "C:/Windows/Fonts/msjhbd.ttc"

def card(text, kind):
    im = Image.new("RGB", (W, H), "#FFF8E7" if kind == "ok" else "#FFD9D0")
    if kind == "gap": im = Image.new("RGB", (W, H), "#D9DDE3")
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(FONT, 52)
    rows = [r for r in text.replace("，", "，\n").split("\n") if r]
    for i, r in enumerate(rows):
        d.text((90, 190 + i * 84), r, font=f, fill="#1a1a1a")
    return im

def main(js, wav, out):
    info = json.load(open(js, encoding="utf8"))
    n = round(info["duration"] * FPS)
    cards = {i: card(r["text"], r["kind"]) for i, r in enumerate(info["lines"])}
    cards[None] = card("（停頓）", "gap")
    f = ImageFont.truetype(FONT, 34)
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
        "-r", str(FPS), "-i", "-", "-i", wav, "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", out], stdin=subprocess.PIPE)
    for k in range(n):
        t = k / FPS
        i = next((i for i, r in enumerate(info["lines"]) if r["start"] <= t < r["end"]), None)
        im = cards[i].copy()
        ImageDraw.Draw(im).text((90, 600), f"原片時間 {t:05.2f} 秒", font=f, fill="#555")
        a = np.asarray(im).copy()
        for b in range(BITS):
            a[H - 24:, b * 40:(b + 1) * 40] = 255 if k >> b & 1 else 0
        p.stdin.write(a.tobytes())
    p.stdin.close()
    sys.exit(p.wait())

main(*sys.argv[1:])
