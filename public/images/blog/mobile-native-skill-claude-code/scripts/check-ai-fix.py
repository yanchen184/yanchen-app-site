"""用法：python check.py <app 目錄>...：在觸控模擬的 Chromium 讀最後生效的樣式＋真的拖一次輪播。"""
import sys, json, pathlib, re, threading, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def ck(p, b, d):
    s = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(pathlib.Path(d).resolve()))); threading.Thread(target=s.serve_forever, daemon=True).start()
    c = b.new_context(**p.devices['Pixel 7']); pg = c.new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e))); pg.goto(f'http://127.0.0.1:{s.server_port}/index.html')
    src = '\n'.join(f.read_text('utf8') for f in pathlib.Path(d).iterdir() if f.suffix in ('.css', '.html', '.js')); g = lambda q, k: pg.evaluate(f"getComputedStyle(document.querySelector('{q}'))['{k}']"); R = {}
    R['1 高度用 dvh/svh'] = bool(re.search(r'height:\s*100[ds]vh|height:\s*100%', src))
    R['2 安全區 cover+env'] = 'viewport-fit=cover' in src and 'safe-area-inset-bottom' in src
    R['3 點擊閃藍'] = pg.evaluate("[...document.querySelectorAll('button')].every(e=>/, 0\\)$/.test(getComputedStyle(e).webkitTapHighlightColor))")
    pg.locator('.item').first.tap(); pg.wait_for_timeout(400); bg = g('.item', 'backgroundColor'); R['4 hover 黏住'] = bg != 'rgb(255, 240, 194)'
    R['5 長按不選字'] = g('.add', 'userSelect') == 'none' and g('.pay', 'userSelect') == 'none'
    R['6 輸入框 ≥16px'] = float(g('.search', 'fontSize')[:-2]) >= 16
    R['7 下拉不重整(body)'] = g('body', 'overscrollBehaviorY') in ('none', 'contain')
    R['9 按鈕按下回饋'] = bool(re.search(r'\.(pay|add)[^{,]*:active|button[^{,]*:active|\.is-pressed|\.pressed', src))
    R['10 加入鈕點得到 44px'] = pg.evaluate("(()=>{const r=document.querySelector('.add').getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return [[-20,0],[0,-20],[0,20]].every(([a,b])=>document.elementFromPoint(x+a,y+b)?.closest('.add'))})()")
    pg.locator('#carousel').scroll_into_view_if_needed(); B = pg.locator('#carousel').bounding_box(); cd = c.new_cdp_session(pg); y = B['y'] + B['height'] / 2; x = B['x'] + B['width'] * .8
    pos = "document.querySelector('.slide').getBoundingClientRect().x"; a = pg.evaluate(pos); cd.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
    for i in range(1, 11): cd.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x - 20 * i, 'y': y + 1.2 * i}]}); pg.wait_for_timeout(16)
    m = pg.evaluate(pos); cd.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); pg.wait_for_timeout(900); e = pg.evaluate(pos)
    R['8 輪播拖得動'] = a - m > 150 and abs(a - e - B['width']) < 40
    pg.locator('.add').first.tap(); R['F 功能正常'] = '1' in pg.locator('#pay').inner_text() and not er; c.close(); s.shutdown(); return R
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch()
        for d in sys.argv[1:]: print(json.dumps({'dir': d, **ck(p, b, d)}, ensure_ascii=False))
        b.close()
