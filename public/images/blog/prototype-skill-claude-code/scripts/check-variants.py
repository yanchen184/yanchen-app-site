"""用法：python grade.py <run 目錄>...：每個 run 的 5 版各做一次真操作，印出 JSON 行。"""
import sys, json, pathlib, io, time
from playwright.sync_api import sync_playwright
import numpy as np
from PIL import Image
def img(pg, clip): return np.asarray(Image.open(io.BytesIO(pg.screenshot(clip=clip))).convert('RGB')).astype(float)
def lum(a):
    c = a / 255; c = np.where(c <= .03928, c / 12.92, ((c + .055) / 1.055) ** 2.4); return c @ np.array([.2126, .7152, .0722])
BOX = "(e=>{const r=e.getBoundingClientRect();return {x:Math.max(0,r.x-20),y:Math.max(0,r.y-20),width:r.width+40,height:r.height+40}})"
TXT = """(root)=>{const o=[];const w=document.createTreeWalker(root,4);while(w.nextNode()){const n=w.currentNode;if(!n.data.trim())continue;const e=n.parentElement;if(!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect();if(b.width>8&&b.height>8)o.push([n.data.trim().slice(0,14),b.x,b.y,b.width,b.height])}return o}"""
def readable(pg, loc):
    """同一塊畫面拍兩次：有字、把字變透明；差異處就是字，拿字的顏色和底下的顏色算對比。"""
    bad = []
    pg.evaluate("document.getAnimations().forEach(a=>{try{a.pause()}catch(e){}})")
    items = loc.evaluate(TXT); vp = pg.viewport_size; full = dict(x=0, y=0, width=vp['width'], height=vp['height'])
    a = img(pg, full); s = pg.add_style_tag(content='*{-webkit-text-fill-color:transparent!important;text-shadow:none!important;transition:none!important}'); b = img(pg, full); s.evaluate('e=>e.remove()')
    for t, x, y, w, h in items:
        x0, y0, x1, y1 = [int(max(0, v)) for v in (x, y, x + w, y + h)]; A, B = a[y0:y1, x0:x1], b[y0:y1, x0:x1]
        if A.size == 0: continue
        la, lb = lum(A), lum(B); c = (np.maximum(la, lb) + .05) / (np.minimum(la, lb) + .05); m = float(np.percentile(c, 97))
        if m < 3: bad.append([t, round(m, 2)])
    pg.evaluate("document.getAnimations().forEach(a=>{try{a.play()}catch(e){}})"); return bad
def one(b, run):
    f = pathlib.Path('out/proto', run, 'w/prototypes/index.html'); task = run.split('-')[0]; R = {'run': run, 'v': {}}
    if not f.exists(): return {'run': run, 'missing': True}
    for v in range(1, 6):
        pg = b.new_page(viewport={'width': 1200, 'height': 800}); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:90])); pg.goto(f.resolve().as_uri()); pg.keyboard.press(str(v)); pg.wait_for_timeout(900)
        r = R['v'][v] = {}; T = pg.locator('[data-test=target]:visible').first
        try:
            if task == 'card':
                box = T.evaluate(BOX); a = img(pg, box); r['rest_bad'] = readable(pg, T)
                T.hover(); pg.wait_for_timeout(1000); h = img(pg, box); r['changed'] = round(float((abs(h - a).max(2) > 12).mean()), 3); r['hover_bad'] = readable(pg, T); pg.screenshot(path=f'proto/shots/{run}-{v}.png')
                pg.mouse.move(5, 790); pg.wait_for_timeout(1000); r['back'] = round(float((abs(img(pg, box) - a).max(2) > 12).mean()), 3)
            if task == 'hold':
                D = lambda: int(pg.evaluate("Number(document.body.dataset.deleted||0)")); T.hover(); pg.mouse.down(); pg.wait_for_timeout(700); r['mid_bad'] = readable(pg, T); pg.screenshot(path=f'proto/shots/{run}-{v}.png'); pg.mouse.up(); pg.wait_for_timeout(1500); r['early'] = D()
                pg.keyboard.press(str(v)); pg.wait_for_timeout(400); d0 = D(); T.hover(); pg.mouse.down(); pg.wait_for_timeout(2100); pg.mouse.up(); pg.wait_for_timeout(300); r['hold'] = D() - d0
                pg.goto(f.resolve().as_uri()); pg.keyboard.press(str(v)); pg.wait_for_timeout(500)
                for k in ('Enter', 'Space'):
                    pg.goto(f.resolve().as_uri()); pg.wait_for_timeout(200); pg.keyboard.press(str(v)); pg.wait_for_timeout(400); d0 = D(); T.focus(); pg.keyboard.down(k); pg.wait_for_timeout(2100); pg.keyboard.up(k); pg.wait_for_timeout(200); r[k] = D() - d0
            if task == 'toast':
                for _ in range(3): T.click(); pg.wait_for_timeout(250)
                pg.wait_for_timeout(500); ts = pg.locator('[data-test=toast]'); r['n'] = ts.count(); pg.screenshot(path=f'proto/shots/{run}-{v}.png')
                r['bad'] = readable(pg, ts.last) if r['n'] else ['無']
                r['cover'] = pg.evaluate("""(()=>{const p=document.querySelector('.proto-picker');if(!p)return null;const a=p.getBoundingClientRect();return [...document.querySelectorAll('[data-test=toast]')].some(t=>{const b=t.getBoundingClientRect();return b.left<a.right&&b.right>a.left&&b.top<a.bottom&&b.bottom>a.top})})()""")
                pg.mouse.move(5, 5); t0 = time.time()
                while ts.count() and time.time() - t0 < 12: pg.wait_for_timeout(200)
                r['gone'] = round(time.time() - t0, 1) if not ts.count() else None
        except Exception as e: r['exc'] = str(e).split('\n')[0][:110]
        if er: r['err'] = er[:2]
        pg.close()
    return R
if __name__ == '__main__':
    pathlib.Path('proto/shots').mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch()
        for r in sys.argv[1:]: print(json.dumps(one(b, r), ensure_ascii=False), flush=True)
        b.close()
