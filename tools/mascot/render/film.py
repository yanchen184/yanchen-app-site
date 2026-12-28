"""把 2D 或 3D 頁面逐格輸出成透明 PNG。用法：python film.py <頁面資料夾> <輸出資料夾> <動作,動作…> [每幾格取一格]
頁面要提供 window.MASCOT 的 clips、play、frame、png。輸出 1080×1350，內部以兩倍解析度算再縮小。"""
import base64, functools, http.server, io, os, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright
D, O, names = sys.argv[1:4]; step = int(sys.argv[4]) if len(sys.argv) > 4 else 1
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=D)); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=os.environ.get('GL', '--use-angle=d3d11').split()); g = b.new_page(); errs = []
    g.on('pageerror', lambda e: errs.append(str(e))); g.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'favicon' not in str(m.location) else None)
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html?film=1')
    try: g.wait_for_function('document.title==="ready"', timeout=40000)
    except Exception: print(errs); sys.exit(1)
    for n in names.split(','):
        os.makedirs(f'{O}/{n}', exist_ok=True); N = round(g.evaluate('n=>MASCOT.clips[n]', n) * 30); g.evaluate('n=>MASCOT.play(n)', n)
        for i in range(N):
            s = g.evaluate('([t,k])=>{MASCOT.frame(t);return k?MASCOT.png():""}', [i / 30, i % step == 0])
            if s: Image.open(io.BytesIO(base64.b64decode(s.split(',')[1]))).convert('RGBa').resize((1080, 1350), Image.LANCZOS).convert('RGBA').save(f'{O}/{n}/{i:04d}.png', compress_level=1)
        print(n, N, flush=True)
    print('console', errs); b.close()
