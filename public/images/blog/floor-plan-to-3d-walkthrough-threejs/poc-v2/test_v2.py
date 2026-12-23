import json, sys, http.server, threading, functools
from playwright.sync_api import sync_playwright
D = sys.argv[1]
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=D))
threading.Thread(target=srv.serve_forever, daemon=True).start()
R = {}
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    errs = []
    def page(url, **kw):
        pg = b.new_page(**kw); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(url); pg.wait_for_function('window.__app', timeout=60000); pg.wait_for_timeout(2500); return pg
    base = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
    for tag, q in (('mat-off', '?mat=0'), ('mat-on', '')):
        pg = page(base + q, viewport={'width': 1280, 'height': 760})
        pg.evaluate("__app.teleport(6.5, 3.6, 1.0, -0.12)"); pg.wait_for_timeout(1200)
        pg.screenshot(path=f'{D}/shots/living-{tag}.png')
        if tag == 'mat-on':
            # 碰撞：往牆走
            pg.evaluate("__app.teleport(1.5, 8.4, 0)"); pg.keyboard.down('s'); pg.wait_for_timeout(1500); pg.keyboard.up('s')
            R['wall_z_after_backing'] = pg.evaluate("__app.state.z")
            # 窗台高度（客廳窗 0.45、廚房窗 1.05）
            R['heights'] = pg.evaluate("__app.plan.walls.slice(0,4).map(w => w.openings.map(o => [o.label || o.type, o.sill ?? null, o.head]))")
            # 家具編輯
            pg.click('#modes button[data-m=doll]'); pg.wait_for_timeout(800)
            n0 = pg.evaluate("__app.items.length")
            sofa = pg.evaluate("(() => { const it = __app.items.find(i => i.f.type === 'sofa'); return [it.f.x, it.f.z]; })()")
            pt = pg.evaluate("""(() => { const it = __app.items.find(i => i.f.type === 'sofa'); return __app.screenOf(it.g.position.x, 0.4, it.g.position.z); })()""")
            pg.mouse.move(pt[0], pt[1]); pg.mouse.down(); pg.mouse.move(pt[0] + 40, pt[1] + 10, steps=8); pg.mouse.move(pt[0] + 80, pt[1] + 20, steps=8); pg.mouse.up()
            R['sofa_before'] = sofa; R['sofa_after'] = pg.evaluate("(() => { const it = __app.items.find(i => i.f.type === 'sofa'); return [it.f.x, it.f.z]; })()")
            R['selected'] = pg.evaluate("__app.sel && __app.sel.f.type")
            pg.click('#rot90'); R['sofa_rot'] = pg.evaluate("__app.sel.f.rot")
            pg.select_option('#catalog', 'plant'); pg.wait_for_timeout(300)
            R['items_after_add'] = [n0, pg.evaluate("__app.items.length")]
            pg.click('#del'); R['items_after_del'] = pg.evaluate("__app.items.length")
            R['solids'] = pg.evaluate("__app.solids.length")
            pg.wait_for_timeout(500); pg.screenshot(path=f'{D}/shots/doll-edit.png')
            pg.evaluate("__app.select(__app.items.find(i => i.f.type === 'sofa'))"); pg.wait_for_timeout(300); pg.screenshot(path=f'{D}/shots/doll-selected.png')
            # 陀螺儀：合成 deviceorientation 事件
            pg.evaluate("__app.setMode('walk'); __app.teleport(3.5, 2, 0); __app.gyro.on = true; __app.gyro.base = null")
            def orient(a, be, g=0): pg.evaluate(f"window.dispatchEvent(Object.assign(new Event('deviceorientation'), {{alpha:{a}, beta:{be}, gamma:{g}}}))")
            orient(100, 90); y0 = pg.evaluate("[__app.state.yaw, __app.state.pitch]")
            orient(130, 105); y1 = pg.evaluate("[__app.state.yaw, __app.state.pitch]")
            orient(350, 90); y2 = pg.evaluate("[__app.state.yaw, __app.state.pitch]")
            R['gyro'] = {'base': y0, 'alpha+30_beta+15': y1, 'alpha-110(wrap)': y2}
        pg.close()
    m = page(base, viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
    m.evaluate("__app.teleport(5.2, 3.4, 1.0, -0.05)"); m.wait_for_timeout(1200); m.screenshot(path=f'{D}/shots/mobile.png'); m.close()
    R['pageerrors'] = errs
print(json.dumps(R, ensure_ascii=False, indent=1))
