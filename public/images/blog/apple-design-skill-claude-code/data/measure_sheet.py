"""操作每份 sheet.html 並量手勢。用法：python measure_sheet.py <實驗目錄> <輸出.csv>"""
import sys, csv, json, pathlib
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
ROOT, OUT = pathlib.Path(sys.argv[1]), sys.argv[2]
FIND = """() => { const c=[...document.querySelectorAll('[role=dialog],dialog,.sheet,#sheet,.bottom-sheet')].filter(e=>e.offsetHeight<innerHeight*1.5);
 window.__s = c.find(e=>/sheet/i.test(e.className+e.id)&&!/(backdrop|overlay|scrim|root|wrap|container)/i.test(e.className+e.id))||c[0]; return !!window.__s; }"""
TOP = "() => __s.getBoundingClientRect().top"
# overflow:clip 不可被程式捲動；鎖住後量到的只剩手勢本身。原始頁面的捲動量另記在 raw_scroll_px
LOCK = "dialog{overflow:clip!important}"
def one(d):
    f = d/'w/sheet.html'; res = json.loads((d/'_result.json').read_text(encoding='utf8')); g, n = d.name.split('__'); src = f.read_text(encoding='utf8')
    r = dict(group=g, run=n, cost_usd=round(res['cost'], 4), out_tokens=res['outTok'], lines=src.count('\n')+1)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(timeout=15000)
            def fresh(motion='no-preference', wait=1100):
                pg = b.new_context(viewport=dict(width=420, height=800), reduced_motion=motion).new_page(); pg.set_default_timeout(6000)
                pg.goto(f.resolve().as_uri()); pg.add_style_tag(content=LOCK); assert pg.evaluate(FIND)
                pg.locator('button:visible').first.click(); pg.wait_for_timeout(wait); return pg
            def grab(pg):
                x, y = 210, pg.evaluate(TOP)+14; pg.mouse.move(x, y); pg.mouse.down(); return x, y
            pg = b.new_context(viewport=dict(width=420, height=800)).new_page(); pg.goto(f.resolve().as_uri()); pg.evaluate(FIND)
            pg.locator('button:visible').first.click(); pg.wait_for_timeout(1100)
            r['raw_open_top'] = round(pg.evaluate(TOP)); r['raw_scroll_px'] = round(pg.evaluate("()=>document.querySelector('dialog')?.scrollTop||0"))
            pg = fresh(); t0 = pg.evaluate(TOP); r['open_top'] = round(t0)
            x, y = grab(pg)
            for i in range(1, 16): pg.mouse.move(x, y-10*i); pg.wait_for_timeout(12)
            pg.wait_for_timeout(60); r['pull_up_150_moves_px'] = round(t0-pg.evaluate(TOP), 1); pg.mouse.up(); pg.wait_for_timeout(1500)
            r['residual_after_pull_px'] = round(pg.evaluate(TOP)-t0, 1); r['returns_after_pull'] = abs(r['residual_after_pull_px']) < 2
            x, y = grab(pg)
            for i in range(1, 6): pg.mouse.move(x, y+12*i)
            pg.mouse.up(); pg.wait_for_timeout(1000); r['flick_60px_closes'] = pg.evaluate(TOP) >= 790 or not pg.evaluate("()=>__s.checkVisibility({opacityProperty:true,visibilityProperty:true})")
            pg = fresh(); t0 = pg.evaluate(TOP); x, y = grab(pg)
            for i in range(1, 6): pg.mouse.move(x, y+12*i); pg.wait_for_timeout(40)
            pg.wait_for_timeout(350); pg.mouse.up(); pg.wait_for_timeout(1000); r['slow_60px_returns'] = abs(pg.evaluate(TOP)-t0) < 2
            pg = fresh(wait=90); a = pg.evaluate(TOP); x, y = grab(pg); pg.wait_for_timeout(20); m1 = pg.evaluate(TOP); pg.wait_for_timeout(250); m2 = pg.evaluate(TOP)
            r['mid_open_top'] = round(a); r['stays_when_grabbed_mid_open'] = abs(m2-m1) < 3 and a > t0+3
            pg.mouse.up()
            pg = b.new_context(viewport=dict(width=420, height=800), reduced_motion='reduce').new_page(); pg.goto(f.resolve().as_uri()); pg.evaluate(FIND)
            tops = pg.evaluate("""()=>new Promise(d=>{const o=[];const b=[...document.querySelectorAll('button')].find(e=>e.checkVisibility());b.click();const t0=performance.now();(function k(){const q=__s.getBoundingClientRect().top;if(__s.checkVisibility({opacityProperty:true,visibilityProperty:true}))o.push(Math.round(q));performance.now()-t0<600?requestAnimationFrame(k):d(o)})()})""")
            r['reduced_motion_slide_frames'] = len(set(tops)); b.close()
    except Exception as e: r['err'] = str(e).splitlines()[0][:120]
    r['prefers_reduced'] = 'prefers-reduced-motion' in src
    r['velocity'] = any(k in src.lower() for k in ('velocity', 'vy', 'speed')); r['projection'] = 'project' in src.lower() or '0.998' in src; r['spring'] = 'spring' in src.lower() or 'stiffness' in src.lower()
    r['backdrop_blur'] = 'backdrop-filter' in src; r['setPointerCapture'] = 'setPointerCapture' in src
    return r
with ThreadPoolExecutor(6) as ex: rows = list(ex.map(one, sorted(x for x in ROOT.iterdir() if (x/'w/sheet.html').exists())))
ks = list(dict.fromkeys(k for r in rows for k in r))
with open(OUT, 'w', newline='', encoding='utf-8-sig') as f: w = csv.DictWriter(f, ks); w.writeheader(); w.writerows(rows)
print(*ks, sep='|')
for r in rows: print(*[{True:'Y',False:'n'}.get(r.get(k), r.get(k)) if isinstance(r.get(k),bool) else r.get(k) for k in ks], sep='|')
