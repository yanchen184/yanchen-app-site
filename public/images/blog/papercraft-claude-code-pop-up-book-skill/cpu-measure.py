# 量測：SwiftShader（--disable-gpu）下開啟兩個線上場景，記錄 ready 時間、閒置與走路 FPS、page error
import json, sys, time
from playwright.sync_api import sync_playwright
base = sys.argv[1]
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--disable-gpu'])
    for run in ['run2', 'run3']:
        pg = b.new_page(viewport={'width': 1600, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        t0 = time.time()
        pg.goto(f'{base}/{run}/', wait_until='load')
        load = time.time() - t0
        pg.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=120000)
        ready = time.time() - t0
        renderer = pg.evaluate("""()=>{const g=document.createElement('canvas').getContext('webgl2');const e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)}""")
        fps = """(ms)=>new Promise(r=>{let n=0;const t=performance.now();const f=()=>{n++;if(performance.now()-t<ms)requestAnimationFrame(f);else r(n*1000/(performance.now()-t))};requestAnimationFrame(f)})"""
        pg.wait_for_timeout(3000)
        idle = pg.evaluate(fps, 5000)
        pg.mouse.click(800, 450); pg.wait_for_timeout(500)
        pg.keyboard.down('ArrowUp'); walk = pg.evaluate(fps, 5000); pg.keyboard.up('ArrowUp')
        out[run] = {'load_s': round(load, 2), 'ready_s': round(ready, 2), 'idle_fps': round(idle, 1), 'walk_fps': round(walk, 1),
                    'buildMs': pg.evaluate('window.__papercraft.buildMs'), 'page_errors': errs, 'renderer': renderer}
        pg.screenshot(path=f'/tmp/pcm/{run}.png')
        pg.close()
    b.close()
print(json.dumps(out, ensure_ascii=False, indent=1))
