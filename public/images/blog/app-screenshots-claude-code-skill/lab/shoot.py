"""重拍操作說明的 5 張標註圖。用法：python shoot.py <輸出資料夾>"""
import os, sys, time
from playwright.sync_api import sync_playwright

URL = 'https://yanchen.app/images/blog/motion-prompt-animation-names/lookup/'
JS = open(os.path.dirname(os.path.abspath(__file__)) + '/annotate-safe.js', encoding='utf-8').read()
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); t0 = time.time()

def shot(pg, name, items):
    pg.evaluate(JS); r = pg.evaluate('(i) => annotateSafe(i)', items)
    bad = [x for x in r if x['status'] != 'OK']
    if bad: raise SystemExit(f'{name} 標註失敗：{bad}')
    pg.screenshot(path=f'{OUT}/{name}.png'); pg.evaluate('clearAnnotateSafe()'); print(name, 'OK', len(r))

with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1200, 'height': 760}, color_scheme='light')
    pg.goto(URL); pg.wait_for_selector('h2')
    q, cat, only = 'input[type=search]', 'select', 'label:has(input[type=checkbox])'
    count = pg.evaluate("""() => { const e = [...document.querySelectorAll('body *')].find(x => !x.children.length && /^\\d+ 個$/.test(x.textContent.trim())); e.dataset.count = 1; return '[data-count]' }""")
    card = lambda: pg.evaluate("""() => { document.querySelectorAll('[data-card]').forEach(e => delete e.dataset.card); const c = document.querySelector('h2').closest('article,li,section,div'); c.dataset.card = 1; return '[data-card]' }""")
    shot(pg, '01-home', [{'sel': q, 'label': '搜尋框'}, {'sel': cat, 'label': '選分類'}, {'sel': count, 'label': '符合的數量'}])
    pg.fill(q, 'pop'); pg.wait_for_timeout(300)
    shot(pg, '02-search', [{'sel': q, 'label': '輸入 pop'}, {'sel': count, 'label': '剩 4 個'}, {'sel': 'h2', 'label': '第一筆結果'}])
    pg.fill(q, ''); pg.select_option(cat, label='UI 元件名稱'); pg.wait_for_timeout(300); 
    shot(pg, '03-category', [{'sel': cat, 'label': '選「UI 元件名稱」'}, {'sel': count, 'label': '剩 24 個'}])
    pg.select_option(cat, label='全部分類'); pg.check('input[type=checkbox]'); pg.wait_for_timeout(300)
    shot(pg, '04-tested', [{'sel': only, 'label': '勾選這裡'}, {'sel': count, 'label': '剩 20 個'}])
    pg.evaluate("""() => { const f = (t) => [...document.querySelectorAll('button,a')].find(e => e.textContent.trim() === t); f('播放兩邊').dataset.b = 1; f('複製這句').dataset.b = 2; f('看原作示範').dataset.b = 3; f('複製這句').scrollIntoView({ block: 'center' }) }""")
    pg.wait_for_timeout(200)
    shot(pg, '05-card', [{'sel': '[data-b="1"]', 'label': '播放左右兩個版本'}, {'sel': '[data-b="2"]', 'label': '複製提示句'}, {'sel': '[data-b="3"]', 'label': '開原作示範'}])
    b.close()
print(f'{time.time() - t0:.1f} 秒')
