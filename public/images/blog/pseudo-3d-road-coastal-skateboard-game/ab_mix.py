"""A/B：把 Coastal Bomb 的 mix() 換成「霧量量化成 32 階＋查表」，比較 4 倍 CPU 降速下的 JS 耗時與幀間隔。
用法：python ab_mix.py <coastal-bomb.html>"""
import json, sys, os, threading, http.server, functools, tempfile, statistics
from playwright.sync_api import sync_playwright
src = open(sys.argv[1], encoding='utf-8').read()
OLD = '  function mix(a, b, t) {'
NEW = '''  const __mc = new Map();
  function mix(a, b, t) { const k = a + b + (t * 32 | 0); let v = __mc.get(k); if (v === undefined) { v = mix0(a, b, (t * 32 | 0) / 32); __mc.set(k, v); } return v; }
  function mix0(a, b, t) {'''
assert src.count(OLD) == 1 and src.count('update(dt); render();') == 1
tmp = tempfile.mkdtemp()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=tmp))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
def page_for(variant, draw):
    s = src.replace('DRAW = 220', f'DRAW = {draw}').replace('update(dt); render();',
        'const __t0 = performance.now(); update(dt); render(); (window.__rt = window.__rt || []).push(performance.now() - __t0);')
    if variant == 'cached': s = s.replace(OLD, NEW)
    name = f'{variant}_{draw}.html'; open(os.path.join(tmp, name), 'w', encoding='utf-8').write(s); return name
REC = '''() => new Promise(res => { const ts = []; window.__rt = [];
  const f = t => { ts.push(t); if (ts.length < 241) requestAnimationFrame(f); else res({ts, rt: window.__rt.slice()}); };
  requestAnimationFrame(f); })'''
rows = []
for rep in (1, 2):
    for draw in (220, 400):
        for variant in ('original', 'cached'):
            with sync_playwright() as p:
                b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
                ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3)
                pg = ctx.new_page(); ctx.new_cdp_session(pg).send('Emulation.setCPUThrottlingRate', {'rate': 4})
                pg.goto(f'http://127.0.0.1:{srv.server_port}/{page_for(variant, draw)}'); pg.wait_for_timeout(500)
                pg.click('#go'); pg.wait_for_timeout(300)
                r = pg.evaluate(REC); b.close()
            gaps = sorted(y - x for x, y in zip(r['ts'], r['ts'][1:])); rt = sorted(r['rt'])
            row = {'rep': rep, 'draw': draw, 'variant': variant, 'js_median_ms': round(statistics.median(rt), 2),
                   'gap_median_ms': round(statistics.median(gaps), 2), 'gap_p95_ms': round(gaps[int(.95 * len(gaps))], 2),
                   'frames_over_20ms_pct': round(100 * sum(g > 20 for g in gaps) / len(gaps), 1)}
            rows.append(row); print(json.dumps(row), flush=True)
srv.shutdown(); json.dump(rows, open('ab_mix_result.json', 'w'), indent=1)
