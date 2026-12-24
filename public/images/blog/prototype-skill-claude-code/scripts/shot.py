"""用法：python shot.py <html 檔> <第幾版 1-5> <none|hover|click|hold> [毫秒]：切到該版、做動作、等指定毫秒後截圖到 shot-<版>-<動作>.png，並印出 console 錯誤"""
import sys, pathlib
from playwright.sync_api import sync_playwright
f, v, act, ms = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 500
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 800}); er = []
    pg.on('pageerror', lambda e: er.append(str(e))); pg.on('console', lambda m: er.append(m.text) if m.type == 'error' else None)
    pg.goto(pathlib.Path(f).resolve().as_uri()); pg.keyboard.press(v); pg.wait_for_timeout(300)
    t = pg.locator('[data-test=target]:visible').first
    if act == 'hover': t.hover()
    if act == 'click': t.click()
    if act == 'hold': t.hover(); pg.mouse.down()
    pg.wait_for_timeout(ms); out = f'shot-{v}-{act}.png'; pg.screenshot(path=out); print(out, 'errors:', er); b.close()
