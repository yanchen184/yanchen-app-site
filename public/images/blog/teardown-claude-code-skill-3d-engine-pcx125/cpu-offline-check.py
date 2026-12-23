"""Open each Teardown HTML in Chromium with --disable-gpu (SwiftShader) and all network requests blocked.
Records renderer string, page errors, blocked requests, FPS over 5 s, and a screenshot.
Usage: python cpu-offline-check.py out.json name=path.html [name=path.html ...]"""
import json, sys, time, pathlib
from playwright.sync_api import sync_playwright

FPS_JS = """() => new Promise(res => { let n = 0; const t0 = performance.now();
  const f = () => { n++; if (performance.now() - t0 < 5000) requestAnimationFrame(f); else res(n * 1000 / (performance.now() - t0)); };
  requestAnimationFrame(f); })"""
RENDERER_JS = """() => { const c = document.createElement('canvas'); const g = c.getContext('webgl2') || c.getContext('webgl');
  if (!g) return null; const e = g.getExtension('WEBGL_debug_renderer_info');
  return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER); }"""

def check(browser, name, path, outdir):
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    errors, blocked, console_err = [], [], []
    page.on('pageerror', lambda e: errors.append(str(e)[:200]))
    page.on('console', lambda m: m.type == 'error' and console_err.append(m.text[:200]))
    def route(r):
        if r.request.url.startswith('file:'):
            r.continue_()
        else:
            blocked.append(r.request.url[:120]); r.abort()
    page.route('**/*', route)
    page.set_default_timeout(240000)
    t0 = time.time()
    page.goto(pathlib.Path(path).resolve().as_uri(), wait_until='load')
    load_s = time.time() - t0
    page.wait_for_timeout(4000)
    fps = page.evaluate(FPS_JS)
    shot = outdir / f'{name}-cpu.png'
    t1 = time.time()
    page.screenshot(path=str(shot))
    shot_s = time.time() - t1
    res = {'name': name, 'bytes': pathlib.Path(path).stat().st_size, 'load_s': round(load_s, 2),
           'fps_5s': round(fps, 1), 'renderer': page.evaluate(RENDERER_JS), 'page_errors': errors,
           'console_errors': console_err, 'blocked_network_requests': blocked, 'screenshot': shot.name, 'screenshot_s': round(shot_s, 1)}
    page.close()
    return res

def main():
    out = pathlib.Path(sys.argv[1]); outdir = out.parent
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        results = [check(b, *a.split('=', 1), outdir) for a in sys.argv[2:]]
        b.close()
    out.write_text(json.dumps(results, ensure_ascii=False, indent=1), encoding='utf8')
    for r in results:
        print(r['name'], r['bytes'], r['load_s'], r['fps_5s'], len(r['page_errors']), len(r['blocked_network_requests']), r['renderer'])

if __name__ == '__main__':
    main()
