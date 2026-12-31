"""用 Playwright 實際操作網頁並錄影，記下每段操作與等待的時間。輸出沒有聲音軌的 mp4。
用法：python record_screen.py <demo-app.html> <輸出資料夾>"""
import json, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

page_file, out = Path(sys.argv[1]).resolve(), Path(sys.argv[2])
log = []
with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport=dict(width=1280, height=720), record_video_dir=str(out / "raw"), record_video_size=dict(width=1280, height=720))
    pg = c.new_page(); t0 = time.time()
    pg.goto(page_file.as_uri())
    def step(name, fn):
        s = time.time() - t0; fn(); log.append(dict(name=name, start=round(s, 2), end=round(time.time() - t0, 2)))
    def move(sel):
        r = pg.locator(sel).bounding_box(); pg.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2, steps=40)
    wait = lambda s: (lambda: time.sleep(s))
    step("停住 3 秒", wait(3))
    step("移到輸入框", lambda: (move("#name"), pg.mouse.down(), pg.mouse.up()))
    step("打字", lambda: pg.keyboard.type("第一頁：開場與這堂課要做的事", delay=140))
    step("停住 4 秒", wait(4))
    step("按加一頁", lambda: (move("#add"), pg.mouse.down(), pg.mouse.up()))
    step("停住 2 秒", wait(2))
    step("按匯出", lambda: (move("#out"), pg.mouse.down(), pg.mouse.up()))
    step("等匯出 6 秒", wait(6.0))
    step("看結果 2 秒", wait(2))
    v = pg.video.path(); c.close(); b.close()
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", v, "-r", "30", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", str(out / "screen.mp4")], check=True)
(out / "screen.json").write_text(json.dumps(log, ensure_ascii=False, indent=1), encoding="utf8")
for r in log: print(r)
