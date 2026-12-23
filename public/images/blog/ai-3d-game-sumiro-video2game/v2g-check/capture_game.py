"""Capture 16 gameplay frames of the lantern-wisp game with Chromium --disable-gpu. Usage: python capture_game.py <url> <outdir>"""
import sys, os, json
from playwright.sync_api import sync_playwright
url, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
errs = []
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--disable-gpu"]); pg = b.new_page(viewport={"width": 960, "height": 540})
    pg.set_default_timeout(240000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(url, wait_until="load"); pg.wait_for_timeout(4000)
    pg.mouse.click(480, 300); pg.keyboard.press("Enter"); pg.wait_for_timeout(2000)
    for i in range(16):
        pg.keyboard.down("w"); pg.wait_for_timeout(400); pg.keyboard.up("w")
        if i % 3 == 0: pg.keyboard.press("Space")
        pg.screenshot(path=f"{out}/g_{i:02d}.png")
    renderer = pg.evaluate("(()=>{const g=document.createElement('canvas').getContext('webgl');const e=g&&g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'n/a'})()")
    b.close()
print(json.dumps({"page_errors": errs, "renderer": renderer}))
