"""在真的 Chromium 開 moto-waterfall.html，隨機時間點取樣「遊戲狀態落後真實時間多少 ms」。
落後量 = (現在 - 上一幀時間戳) + 累加器裡還沒推進的時間。用法：python browser_lag.py <html> [取樣數]"""
import json, sys, threading, http.server, functools, os
from playwright.sync_api import sync_playwright
html = os.path.abspath(sys.argv[1]); n = int(sys.argv[2]) if len(sys.argv) > 2 else 400
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.dirname(html), ))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_port}/{os.path.basename(html)}'
JS = """(n) => new Promise((done) => {
  const lags = [], gaps = []; let prev = null;
  const tick = (ts) => { if (prev !== null) gaps.push(ts - prev); prev = ts; if (lags.length < n) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  const sample = () => {
    lags.push(performance.now() - last + accumulator * 1000);
    if (lags.length < n) setTimeout(sample, 5 + Math.random() * 40); else done({ lags, gaps });
  };
  setTimeout(sample, 500);
})"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 390, 'height': 844}); pg.goto(url); pg.wait_for_timeout(800)
    r = pg.evaluate(JS, n); b.close()
srv.shutdown()
def st(a): m = sum(a) / len(a); return round(m, 2), round((sum((x - m) ** 2 for x in a) / len(a)) ** 0.5, 2), round(min(a), 2), round(max(a), 2)
lags, gaps = r['lags'], r['gaps']
res = {'samples': len(lags), 'frame_gap_ms_mean_sd_min_max': st(gaps), 'lag_ms_mean_sd_min_max': st(lags)}
print(json.dumps(res)); json.dump({**res, 'lags': [round(x, 2) for x in lags]}, open('browser_lag_result.json', 'w'))
