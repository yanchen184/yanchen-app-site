import asyncio,base64,sys,http.server,threading,functools
from pathlib import Path
from playwright.async_api import async_playwright
L=sys.argv[1]; O=Path('syn'); O.mkdir(exist_ok=True)
h=http.server.ThreadingHTTPServer(('127.0.0.1',8931),functools.partial(type('H',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory=L)); threading.Thread(target=h.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']); 
        async def job(seed,amp):
            p=await b.new_page(); p.on('pageerror',lambda e:print('ERR',e)); await p.goto(f'http://127.0.0.1:8931/camera-24.html?headless=1&seed={seed}&amp={amp}'); await p.wait_for_function('window.ready',timeout=30000)
            for m in await p.evaluate('MOVES'):
                d=O/f'{m}__s{seed}_a{amp}'; d.mkdir(exist_ok=True)
                for i in range(37): (d/f'{i:02d}.jpg').write_bytes(base64.b64decode((await p.evaluate(f'shot("{m}",{i}/36)')).split(',')[1]))
            print('done',seed,amp,flush=True)
        await asyncio.gather(*[job(s,a) for s,a in ((1,1),(2,.7),(3,.5),(4,.8))]); await b.close()
asyncio.run(main())
