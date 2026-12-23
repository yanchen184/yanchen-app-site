import json, sys, threading, http.server, functools, time
from playwright.sync_api import sync_playwright
import numpy as np
from PIL import Image
import io
PORT=int(sys.argv[1]) if len(sys.argv)>1 else 18765
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory='.')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',PORT), functools.partial(Q, directory='.'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
CFGS={'base':'','base_again':'','aces_off':'aces=0','shadow_off':'shadow=0','flat_off':'flat=0','fog_off':'fog=0',
 'composer_only':'composer=1','bloom_on':'bloom=1','ssao_on':'ssao=1','gpuwater':'gpuwater=1','three_off':'aces=0&shadow=0&flat=0'}
res={}
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    imgs={}
    for name,q in CFGS.items():
        pg=b.new_page(viewport={'width':1280,'height':720}, device_scale_factor=1)
        errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        pg.goto(f'http://127.0.0.1:{PORT}/isle-lab.html?freeze=3&dpr=1&ui=0&{q}')
        pg.wait_for_function('window.__bench', timeout=60000); pg.wait_for_timeout(2500)
        png=pg.locator('canvas').screenshot()
        open(f'shots/{name}.png','wb').write(png)
        imgs[name]=np.asarray(Image.open(io.BytesIO(png)).convert('RGB')).astype(np.int16)
        bench=pg.evaluate('window.__bench(30)')
        res[name]={'bench':bench,'errs':errs}
        print(name, bench, errs, flush=True)
        pg.close()
    def diff(a,b):
        d=np.abs(imgs[a]-imgs[b]); m=d.max(axis=2)
        return {'mean':round(float(d.mean()),2),'pct_gt12':round(float((m>12).mean()*100),1)}
    for name in CFGS:
        res[name]['vs_base']=diff(name,'base')
    for name in ['bloom_on','ssao_on','composer_only']:
        res[name]['vs_composer']=diff(name,'composer_only')
    # mobile proxies
    mob={}
    for dpr in [1,2,3]:
        for q,lab in [('','base'),('gpuwater=1','gpuwater'),('bloom=1','bloom'),('ssao=1','ssao'),('smap=1024','smap1024'),('shadow=0','shadow_off')]:
            if dpr!=3 and lab not in ('base','gpuwater'): continue
            pg=b.new_page(viewport={'width':390,'height':844}, device_scale_factor=dpr, is_mobile=True, has_touch=True)
            pg.goto(f'http://127.0.0.1:{PORT}/isle-lab.html?freeze=3&dpr={dpr}&ui=0&{q}')
            pg.wait_for_function('window.__bench', timeout=60000); pg.wait_for_timeout(2000)
            out={'dpr':dpr,'cfg':lab,'bench':pg.evaluate('window.__bench(20)')}
            for rate in [4,6]:
                cdp=pg.context.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate',{'rate':rate})
                out[f'js_x{rate}']=pg.evaluate('window.__bench(10)')['jsMedian']
                cdp.send('Emulation.setCPUThrottlingRate',{'rate':1})
            if dpr==3 and lab=='base': pg.screenshot(path='shots/mobile_dpr3.png')
            print(out, flush=True); mob[f'{lab}_dpr{dpr}']=out
            pg.close()
    res['mobile']=mob
    b.close()
json.dump(res,open('isle_results.json','w'),indent=1,ensure_ascii=False)
srv.shutdown()
