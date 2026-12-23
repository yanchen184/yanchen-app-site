"""同一份 sheet 重複快甩 5 次（位移 60px，分 3 步連續送出），回報關閉次數。用法：python flick.py <實驗目錄> <輸出.csv> [每步間隔毫秒，預設 0]"""
import sys, csv, pathlib
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(sys.argv[1]); GAP = int(sys.argv[3]) if len(sys.argv) > 3 else 0
FIND = """() => { const c=[...document.querySelectorAll('[role=dialog],dialog,.sheet,#sheet,.bottom-sheet')].filter(e=>e.offsetHeight<innerHeight*1.5);
 window.__s = c.find(e=>/sheet/i.test(e.className+e.id)&&!/(backdrop|overlay|scrim|root|wrap|container)/i.test(e.className+e.id))||c[0]; return !!window.__s; }"""
def one(d):
    hits = 0; ms = []
    with sync_playwright() as p:
        b = p.chromium.launch(timeout=15000)
        for _ in range(5):
            pg = b.new_page(viewport=dict(width=420, height=800)); pg.goto((d/'w/sheet.html').resolve().as_uri())
            pg.add_style_tag(content='dialog{overflow:clip!important}'); pg.evaluate(FIND)
            pg.evaluate("()=>{window.__d=0;addEventListener('pointerdown',()=>__d=performance.now(),true);addEventListener('pointerup',()=>window.__u=performance.now(),true)}")
            pg.locator('button:visible').first.click(); pg.wait_for_timeout(900)
            y = pg.evaluate('()=>__s.getBoundingClientRect().top') + 14
            pg.mouse.move(210, y); pg.mouse.down()
            for i in range(1, 4): pg.mouse.move(210, y + 20*i); pg.wait_for_timeout(GAP)
            pg.mouse.up(); ms.append(pg.evaluate('()=>(window.__u||0)-__d')); pg.wait_for_timeout(800)
            hits += pg.evaluate("()=>__s.getBoundingClientRect().top>=790||!__s.checkVisibility({opacityProperty:true,visibilityProperty:true})"); pg.close()
        b.close()
    return dict(id=d.name, closed_of_5=hits, gesture_ms=round(sum(ms)/5))
with ThreadPoolExecutor(5) as ex: rows = list(ex.map(one, sorted(x for x in ROOT.iterdir() if (x/'w/sheet.html').exists())))
with open(sys.argv[2], 'w', newline='', encoding='utf-8-sig') as f: w = csv.DictWriter(f, rows[0]); w.writeheader(); w.writerows(rows)
print(' '.join(f"{r['id']}:{r['closed_of_5']}({r['gesture_ms']})" for r in rows))
