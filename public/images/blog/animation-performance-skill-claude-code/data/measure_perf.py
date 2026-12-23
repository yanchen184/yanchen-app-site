"""python measure_perf.py <次數> <csv> [變體…]：依序量 靜置、捲動、拖曳、展開 四段。CPU 4x 降速，使用真 GPU。"""
import csv, json, pathlib, statistics as st, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path('.work/perfpage').resolve()
REPS, OUT, ONLY = int(sys.argv[1]), sys.argv[2], sys.argv[3:]
NAMES = ONLY or ['base', 'fixed'] + [f'only-P{i}' for i in range(1, 11)]
CATS = ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'toplevel', 'gpu']
MAIN = {'Layout', 'UpdateLayoutTree', 'PrePaint', 'Paint', 'Layerize', 'Commit', 'FunctionCall', 'EventDispatch'}
REC = """() => { window.__f = []; let on = true; const t = (n) => { window.__f.push(n); if (on) requestAnimationFrame(t); }; requestAnimationFrame(t); window.__stop = () => { on = false; return window.__f; }; }"""
def metrics(c):
    m = {x['name']: x['value'] for x in c.send('Performance.getMetrics')['metrics']}
    return {k: m[k] for k in ('LayoutCount', 'RecalcStyleCount', 'LayoutDuration', 'RecalcStyleDuration', 'TaskDuration')}
def phase(page, c, name):
    page.evaluate(REC); a = metrics(c); t0 = time.perf_counter()
    if name == 'idle': page.wait_for_timeout(1500)
    if name == 'scroll':
        page.mouse.move(600, 500)
        c.send('Input.synthesizeScrollGesture', {'x': 600, 'y': 500, 'yDistance': -3000, 'speed': 1500, 'gestureSourceType': 'mouse', 'preventFling': True})
    if name == 'drag':
        b = page.locator('#handle').bounding_box(); x, y = b['x'] + 20, b['y'] + 15
        page.mouse.move(x, y); page.mouse.down(); t = time.perf_counter()
        while (e := time.perf_counter() - t) < 1.5:
            page.mouse.move(x + 500 * abs((e * 1.3) % 2 - 1), y)
        page.mouse.up()
    if name == 'faq':
        for _ in range(3): page.click('#faq-btn'); page.wait_for_timeout(450)
    f = page.evaluate('() => window.__stop()'); dt = time.perf_counter() - t0; b = metrics(c)
    d = [y - x for x, y in zip(f, f[1:])] or [0]
    r = {'fps': round(1000 * len(d) / max(1, f[-1] - f[0]), 1), 'p95_ms': round(sorted(d)[int(len(d) * .95) - 1], 1), 'slow_pct': round(100 * sum(x > 25 for x in d) / len(d), 1)}
    r |= {'layouts': int(b['LayoutCount'] - a['LayoutCount'])}
    r |= {k: round((b[m] - a[m]) * 1000 / dt, 1) for k, m in (('layout_ms_s', 'LayoutDuration'), ('style_ms_s', 'RecalcStyleDuration'), ('task_ms_s', 'TaskDuration'))}
    return r, dt
rows = []
with sync_playwright() as p:
    for rep in range(REPS):
        order = NAMES if rep % 2 == 0 else NAMES[::-1]
        for n in order:
            br = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
            page = br.new_page(viewport={'width': 1280, 'height': 800}); c = page.context.new_cdp_session(page)
            layers = []; c.on('LayerTree.layerTreeDidChange', lambda e: layers.append(len(e.get('layers', []))))
            page.goto((ROOT / n / 'index.html').as_uri()); c.send('Performance.enable'); c.send('LayerTree.enable')
            page.wait_for_timeout(500); nl = max(layers or [0]); c.send('LayerTree.disable')
            if rep == 0 and n == order[0]:
                print(page.evaluate("()=>{const g=document.createElement('canvas').getContext('webgl');const e=g&&g.getExtension('WEBGL_debug_renderer_info');return e&&g.getParameter(e.UNMASKED_RENDERER_WEBGL)}"))
            c.send('Emulation.setCPUThrottlingRate', {'rate': 4})
            for ph in ('idle', 'faq', 'drag', 'scroll'):
                br_t = p; bs = br.new_browser_cdp_session(); ev = []; done = []
                bs.on('Tracing.dataCollected', lambda e: ev.extend(e['value'])); bs.on('Tracing.tracingComplete', lambda e: done.append(1))
                bs.send('Tracing.start', {'transferMode': 'ReportEvents', 'traceConfig': {'includedCategories': CATS}})
                r, dt = phase(page, c, ph)
                bs.send('Tracing.end')
                while not done: page.wait_for_timeout(20)
                gpu = sum(e.get('dur', 0) for e in ev if e['name'] == 'GPUTask') / 1000 / dt
                paint = sum(e.get('dur', 0) for e in ev if e['name'] in ('Paint', 'PrePaint', 'Layerize', 'Commit')) / 1000 / dt
                ras = sum(e.get('dur', 0) for e in ev if e['name'] == 'RasterTask') / 1000 / dt
                bs.detach()
                rows.append({'variant': n, 'rep': rep + 1, 'phase': ph, 'layers': nl, **r, 'paint_ms_s': round(paint, 1), 'raster_ms_s': round(ras, 1), 'gpu_ms_s': round(gpu, 1)})
            br.close()
with open(OUT, 'w', newline='', encoding='utf8') as f:
    w = csv.DictWriter(f, rows[0].keys()); w.writeheader(); w.writerows(rows)
