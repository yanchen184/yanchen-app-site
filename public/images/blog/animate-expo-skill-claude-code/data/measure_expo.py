"""在瀏覽器執行 12 份 App，逐格記錄面板與分頁，並用不同速度拖曳面板。
用法：python measure_expo.py <expo export 輸出目錄> <App 名稱，逗號分隔> <輸出前綴>"""
import csv, http.server, sys, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT, NAMES, OUT = sys.argv[1], sys.argv[2].split(","), sys.argv[3]
SPEEDS, REPEATS, DRAG_PX = (200, 400, 700, 1200), 3, 60
OPTIONS = ["最新", "最新上架", "最熱門", "熱門", "最受歡迎", "價格由低到高", "價格低到高"]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass

FIND = """([kind, options]) => {
  const leaves = [...document.querySelectorAll('div,span')].filter(e => !e.children.length);
  window.__t = kind === 'sheet'
    ? leaves.filter(e => options.includes(e.textContent.trim())).pop()
    : leaves.find(e => e.textContent.trim() === '設定');
  return window.__t ? window.__t.textContent : null;
}"""
STATE = """() => { let e = window.__t; if (!e || !e.isConnected) return null;
  const r = e.getBoundingClientRect(); let o = 1;
  for (let n = e; n; n = n.parentElement) { const c = getComputedStyle(n); o *= +c.opacity; if (c.display === 'none' || c.visibility === 'hidden') o = 0; }
  return [r.left, r.top, o]; }"""
RECORD = """([kind, options, ms]) => { window.__f = []; const t0 = performance.now(); const find = %s; const state = %s;
  const tick = () => { if (!window.__t || !window.__t.isConnected) find([kind, options]);
    window.__f.push([performance.now() - t0, state()]); if (performance.now() - t0 < ms) requestAnimationFrame(tick); };
  requestAnimationFrame(tick); }""" % (FIND, STATE)

def summarize(frames):
    s = [(t, v) for t, v in frames if v]
    if not s: return "", "", ""
    x1, y1, _ = s[-1][1]
    moving = [t for t, v in s if v[2] > .02 and abs(v[0]-x1) + abs(v[1]-y1) > 1]
    fading = [t for t, v in s if .02 < v[2] < .98]
    return len(moving), len(fading), round((max(moving + fading) - min(moving + fading)) if moving + fading else 0)

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Quiet)
threading.Thread(target=server.serve_forever, daemon=True).start()
motion, drag = [], []
with sync_playwright() as p:
    browser = p.chromium.launch()
    for name in NAMES:
        def fresh(mode):
            page = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion=mode).new_page()
            page.goto(f"http://127.0.0.1:{server.server_port}/?app={name}"); page.wait_for_timeout(700)
            return page
        def open_sheet(page):
            page.get_by_role("button", name="篩選", exact=True).first.click(); page.wait_for_timeout(800)
        def visible(page):
            page.evaluate(FIND, ["sheet", OPTIONS]); v = page.evaluate(STATE)
            return bool(v and v[1] < 840 and v[2] > .02)
        for mode in ("no-preference", "reduce"):
            for action in ("open", "close", "tab"):
                page = fresh(mode)
                if action == "close": open_sheet(page)
                page.evaluate(RECORD, ["tab" if action == "tab" else "sheet", OPTIONS, 900])
                if action == "open": page.get_by_role("button", name="篩選", exact=True).first.click()
                elif action == "close": page.mouse.click(195, 60)
                else: page.get_by_text("設定", exact=True).last.click()
                page.wait_for_timeout(1100)
                motion.append([name, mode, action, *summarize(page.evaluate("window.__f")), visible(page)])
                page.context.close()
        for speed in SPEEDS:
            for i in range(REPEATS):
                page = fresh("no-preference"); open_sheet(page)
                assert visible(page), f"{name}: 面板沒有打開"
                x, y = 195, page.evaluate(STATE)[1] - 12
                page.mouse.move(x, y); page.mouse.down()
                start, total = time.perf_counter(), DRAG_PX / speed
                while (dt := time.perf_counter() - start) < total:
                    page.mouse.move(x, y + DRAG_PX * dt / total); time.sleep(.006)
                page.mouse.move(x, y + DRAG_PX); page.mouse.up()
                page.wait_for_timeout(900)
                drag.append([name, speed, i + 1, not visible(page)])
                page.context.close()
for suffix, header, rows in (("motion", ["run", "mode", "action", "moving_frames", "fading_frames", "duration_ms", "sheet_visible_after"], motion),
                             ("drag", ["run", "speed_px_s", "repeat", "closed"], drag)):
    with Path(f"{OUT}-{suffix}.csv").open("w", encoding="utf-8", newline="") as f:
        csv.writer(f, lineterminator="\n").writerows([header, *rows])
