"""把輪播第 5 張輸出成會動的 MP4（1080×1350、30 fps、6 秒）。先跑過 build.py 再執行。

用法：python scripts/ui-effects-kit/video.py <IG 成品資料夾>
"""
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

WORK = Path(__file__).resolve().parents[2] / "dist-ui-effects-kit"
FPS, SECONDS = 30, 6
SEEK = "t => document.getAnimations().forEach(a => { a.pause(); a.currentTime = t })"


def main() -> None:
    target = Path(sys.argv[1]) / "carousel/05-video.mp4"
    encoder = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(FPS), "-i", "-",
         "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(target)],
        stdin=subprocess.PIPE,
    )
    with sync_playwright() as p:
        browser = p.chromium.launch()
        tab = browser.new_page(viewport={"width": 1080, "height": 1350})
        tab.goto((WORK / "video.html").as_uri(), wait_until="networkidle")
        tab.evaluate("document.fonts.ready")
        for frame in range(FPS * SECONDS):
            tab.evaluate(SEEK, frame * 1000 / FPS)
            encoder.stdin.write(tab.screenshot(type="jpeg", quality=95))
        browser.close()
    encoder.stdin.close()
    if encoder.wait() != 0:
        raise SystemExit("ffmpeg 編碼失敗")


if __name__ == "__main__":
    main()
