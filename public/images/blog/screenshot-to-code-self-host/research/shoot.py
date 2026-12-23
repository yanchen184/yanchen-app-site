"""shoot.py capture|render [outdir]：1280x800 首屏截圖。capture 拍 sites.txt 原站；render 拍 <outdir>/<id>.html（預設 out）存成 shots/<id>-<outdir>.png。"""
import sys, pathlib
from playwright.sync_api import sync_playwright
VW, VH = 1280, 800
mode = sys.argv[1]
od = sys.argv[2] if len(sys.argv) > 2 else "out"
root = pathlib.Path(__file__).parent
sites = [l.split() for l in (root / "sites.txt").read_text().splitlines() if l.strip()]
(root / "shots").mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": VW, "height": VH}, device_scale_factor=1, locale="en-US", color_scheme="light")
    for sid, url in sites:
        page = ctx.new_page()
        if mode == "capture":
            target, out = url, root / "shots" / f"{sid}.png"
        else:
            html = root / od / f"{sid}.html"
            if not html.exists():
                print(sid, "no html"); continue
            target, out = html.resolve().as_uri(), root / "shots" / f"{sid}-{od}.png"
        try:
            page.goto(target, wait_until="networkidle", timeout=45000)
        except Exception as e:
            print(sid, "goto warn:", type(e).__name__)
        page.wait_for_timeout(2000)
        page.screenshot(path=str(out))
        print(sid, out.name)
        page.close()
    b.close()
