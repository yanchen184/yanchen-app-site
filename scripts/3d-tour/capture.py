"""拍沒有按鈕的乾淨畫面，給作品集與上架圖用。

用法：python scripts/3d-tour/capture.py <網址或 html 檔> <輸出.jpg> <寬> <高> <風格> doll
      python scripts/3d-tour/capture.py <網址或 html 檔> <輸出.jpg> <寬> <高> <風格> <x> <z> <看向x> <看向z>
"""

import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

CLEAN = ".tour .glass{display:none!important}"


def main() -> None:
    target, out, width, height, theme, *view = sys.argv[1:]
    url = target if "://" in target else Path(target).resolve().as_uri()
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", args=["--use-angle=d3d11", "--ignore-gpu-blocklist"])
        page = browser.new_page(viewport={"width": int(width), "height": int(height)}, device_scale_factor=2)
        page.goto(url)
        page.wait_for_function("window.__tour", timeout=30000)
        page.add_style_tag(content=CLEAN)
        page.evaluate("t => window.__tour.setTheme(t)", theme)
        if view == ["doll"]:
            page.evaluate("window.__tour.setMode('doll')")
        else:
            x, z, tx, tz = map(float, view)
            page.evaluate("([x, z, tx, tz]) => window.__tour.teleport(x, z, Math.atan2(x - tx, z - tz), -0.1)", [x, z, tx, tz])
        page.wait_for_timeout(900)
        page.screenshot(path=out, type="jpeg", quality=84, scale="css")
        browser.close()
    print(out)


if __name__ == "__main__":
    main()
