"""量 Coastal Bomb 偽 3D 道路的單幀 render 耗時：改 DRAW（畫幾段路）、DPR、CPU 降速倍率。
每組開新的 headless Chromium，按開始後取 240 幀 update+render 的 performance.now 差。
用法：python render_cost.py <coastal-bomb.html>"""
import json, sys, os, re, threading, http.server, functools, tempfile, statistics
from playwright.sync_api import sync_playwright
src = open(sys.argv[1], encoding='utf-8').read()
assert 'update(dt); render();' in src and 'DRAW = 220' in src
tmp = tempfile.mkdtemp()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
def page_for(draw):
    s = src.replace('DRAW = 220', f'DRAW = {draw}').replace('update(dt); render();',
        'const __t0 = performance.now(); update(dt); render(); (window.__rt = window.__rt || []).push(performance.now() - __t0);')
    name = f'cb_{draw}.html'; open(os.path.join(tmp, name), 'w', encoding='utf-8').write(s); return name
rows = []
for dpr in (1, 3):
    for cpu in (1, 4):
        for draw in (60, 120, 220, 400, 800):
            with sync_playwright() as p:
                b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
                ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=dpr)
                pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
                cdp.send('Emulation.setCPUThrottlingRate', {'rate': cpu})
                pg.goto(f'http://127.0.0.1:{srv.server_port}/{page_for(draw)}'); pg.wait_for_timeout(500)
                pg.click('#go'); pg.evaluate('window.__rt = []')
                pg.wait_for_function('window.__rt.length >= 240', timeout=120000)
                rt = pg.evaluate('window.__rt.slice(0, 240)'); b.close()
            rt.sort(); row = {'dpr': dpr, 'cpu_x': cpu, 'draw': draw, 'median_ms': round(statistics.median(rt), 2), 'p95_ms': round(rt[int(.95 * len(rt))], 2)}
            rows.append(row); print(json.dumps(row), flush=True)
srv.shutdown(); json.dump(rows, open('render_cost_result.json', 'w'), indent=1)
