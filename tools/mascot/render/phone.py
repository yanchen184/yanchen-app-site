"""用 Playwright 模擬手機量 FPS。用法：python phone.py <頁面資料夾> [截圖.png]
390×844、DPR 3、觸控、CPU 降速 1／4／6 倍；另以不限更新率量單格成本。顯示卡仍是這台電腦的，量不到手機 GPU。"""
import functools, http.server, sys, threading
from playwright.sync_api import sync_playwright
D = sys.argv[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=D)); threading.Thread(target=srv.serve_forever, daemon=True).start()
FREE = ['--disable-gpu-vsync', '--disable-frame-rate-limit']
COUNT = '''(ms)=>new Promise(r=>{const d=[];let p=performance.now(),s=p;const f=(t)=>{d.push(t-p);p=t;t-s<ms?requestAnimationFrame(f):(d.shift(),d.sort((a,b)=>a-b),r([1000*d.length/d.reduce((a,b)=>a+b,0),d[Math.floor(d.length*.99)]]))};requestAnimationFrame(f)})'''
with sync_playwright() as p:
    for label, args, rates in (('GPU 60Hz', ['--use-angle=d3d11'], (1, 4, 6)), ('GPU 不限更新率', ['--use-angle=d3d11', *FREE], (4,)), ('純 CPU 繪圖 SwiftShader', ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], (1,))):
        b = p.chromium.launch(args=args); c = b.new_context(**{**p.devices['iPhone 13'], 'viewport': {'width': 390, 'height': 844}, 'device_scale_factor': 3}); g = c.new_page()
        g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?a=walk'); g.wait_for_function('document.title==="ready"', timeout=40000); s = c.new_cdp_session(g)
        info = g.evaluate('''()=>{const c=document.querySelector('canvas'),x=document.createElement('canvas').getContext('webgl'),e=x.getExtension('WEBGL_debug_renderer_info');return [c.width+'x'+c.height,x.getParameter(e.UNMASKED_RENDERER_WEBGL)]}'''); print(label, *info, flush=True)
        for r in rates:
            s.send('Emulation.setCPUThrottlingRate', {'rate': r}); g.wait_for_timeout(700); f, w = g.evaluate(COUNT, 3500); print(f'  CPU 降速 {r}x：{f:.0f} FPS，99% 的格在 {w:.1f} ms 內', flush=True)
        if len(sys.argv) > 2 and len(rates) == 3: g.screenshot(path=sys.argv[2])
        b.close()
