import http.server, threading, functools, json, time
from playwright.sync_api import sync_playwright
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory='.')
h2=type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None})
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(h2,directory='.')); PORT=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':960,'height':540}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    import sys; pg.goto(sys.argv[1] if len(sys.argv)>1 else f'http://127.0.0.1:{PORT}/hitstop-lab.html?ab'); t0=time.time()
    pg.get_by_role('button',name='開始').click()
    for i in range(6):
        pg.get_by_role('button',name='版本 A').wait_for(timeout=60000)
        if i==0: pg.screenshot(path='ab-vote.png')
        pg.get_by_role('button',name='版本 A').click()
    pg.wait_for_function('window.__abResult',timeout=60000)
    r=pg.evaluate('JSON.stringify(window.__abResult)'); pg.screenshot(path='ab-result.png')
    print('secs',round(time.time()-t0),'result',r[:400]); print('ls',pg.evaluate("localStorage.getItem('hitstop-ab-v1')")[:200]); print('errors',errs)
    b.close()
