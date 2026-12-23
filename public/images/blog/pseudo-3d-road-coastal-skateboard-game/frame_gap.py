"""補量 Coastal Bomb 的實際幀間隔（rAF 時戳差，含點陣化與合成）與每幀真的畫出幾段路。
render_cost.py 只量 update+render 的 JS 時間；這支看畫面實際掉不掉幀。
用法：python frame_gap.py <coastal-bomb.html>"""
import json, sys, os, threading, http.server, functools, tempfile, statistics
from playwright.sync_api import sync_playwright
src = open(sys.argv[1], encoding='utf-8').read()
assert 'pts.push({ s, p1, p2 });' in src
tmp = tempfile.mkdtemp()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
def page_for(draw):
    s = src.replace('DRAW = 220', f'DRAW = {draw}').replace('pts.push({ s, p1, p2 });', 'pts.push({ s, p1, p2 }); window.__drawn = (window.__drawn || 0) + 1;')
    name = f'fg_{draw}.html'; open(os.path.join(tmp, name), 'w', encoding='utf-8').write(s); return name
REC = '''() => new Promise(res => { const ts = []; window.__drawn = 0;
  const f = t => { ts.push(t); if (ts.length < 241) requestAnimationFrame(f); else res({ts, drawn: window.__drawn, cw: document.querySelector('canvas').width}); };
  requestAnimationFrame(f); })'''
rows = []
for dpr, cpu, draw in [(1,1,220),(3,1,220),(1,4,120),(1,4,220),(1,4,400),(3,4,120),(3,4,220),(3,4,400)]:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=dpr)
        pg = ctx.new_page(); ctx.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': cpu})
        pg.goto(f'http://127.0.0.1:{srv.server_port}/{page_for(draw)}'); pg.wait_for_timeout(500)
        pg.click('#go'); pg.wait_for_timeout(300)
        r = pg.evaluate(REC); b.close()
    gaps = sorted(b2 - a for a, b2 in zip(r['ts'], r['ts'][1:]))
    row = {'dpr': dpr, 'cpu_x': cpu, 'draw': draw, 'canvas_w': r['cw'], 'drawn_per_frame': round(r['drawn'] / 240, 1),
           'gap_median_ms': round(statistics.median(gaps), 2), 'gap_p95_ms': round(gaps[int(.95 * len(gaps))], 2), 'fps': round(1000 / statistics.mean(gaps), 1)}
    rows.append(row); print(json.dumps(row), flush=True)
srv.shutdown(); json.dump(rows, open('frame_gap_result.json', 'w'), indent=1)
