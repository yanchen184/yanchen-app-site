"""preview.py <html-path> <png-path>：screenshot_preview 的替代品，用 headless Chromium 以 1280x800 截下生成頁首屏。"""
import sys
from playwright.sync_api import sync_playwright
html, png = sys.argv[1], sys.argv[2]
with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 1280, "height": 800})
    page.goto("file:///" + html.replace("\\", "/").lstrip("/"), wait_until="networkidle", timeout=45000)
    page.wait_for_timeout(1500)
    page.screenshot(path=png)
    b.close()
print("saved", png)
