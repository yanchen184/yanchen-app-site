"""break-ui 找到並重現的破綻，其中 7 條要真瀏覽器量的回歸檢查。用法：python regress.py [網站根網址]"""
import json, sys
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'https://yanchen.app').rstrip('/')
LONG = 'claude-code-really-long-unbroken-identifier_' * 3
ARTICLE = '/blog/upgrade-screenshot-skill/'
res = []

def rec(no, name, broken, detail):
    res.append({'no': no, 'name': name, 'broken': bool(broken), 'detail': str(detail)[:160]})
    print('BROKEN' if broken else 'ok    ', no, name, '|', str(detail)[:110], flush=True)

def ready(p, sel):
    p.wait_for_selector(sel, state='attached', timeout=45000)
    p.wait_for_timeout(2500)

def overflow(p):
    return p.evaluate('document.documentElement.scrollWidth')

with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--disable-gpu'])
    d = b.new_page(viewport={'width': 1280, 'height': 900})
    m = b.new_page(viewport={'width': 320, 'height': 800})

    d.goto(BASE + '/blog/', wait_until='commit', timeout=60000)
    ready(d, '.blog-prose, [data-blog-card]')
    d.wait_for_timeout(3000)
    d.wait_for_function("!document.querySelector('astro-island[ssr]')", timeout=20000)
    title = d.inner_text('[data-blog-featured] h2').strip()
    d.locator('input[type=search], input[placeholder*="搜"]').first.fill(title)
    d.wait_for_timeout(900)
    seen = d.evaluate("[...document.querySelectorAll('[data-blog-card],[data-blog-featured]')].filter(x=>x.offsetParent).length")
    rec(1, '搜尋最新一篇的標題，畫面上一篇都不剩', seen == 0, f'看得見 {seen} 篇｜{title[:40]}')
    d.screenshot(path='r01.png')

    m.goto(BASE + '/blog/', wait_until='commit', timeout=60000)
    ready(m, '.blog-prose, [data-blog-card]')
    m.wait_for_timeout(3000); base = overflow(m)
    m.locator('details summary', has_text='標籤').click()
    m.wait_for_timeout(300)
    off = m.evaluate("(()=>{const b=[...document.querySelectorAll('details[open] button')];return [b.length,b.filter(x=>x.getBoundingClientRect().right>innerWidth).length]})()")
    rec(29, '320px 標籤面板超出右緣', off[1], f'{off[1]}/{off[0]} 個標籤在畫面外')
    m.screenshot(path='r29.png')

    m.goto(BASE + '/blog/', wait_until='commit', timeout=60000)
    ready(m, '.blog-prose, [data-blog-card]')
    m.evaluate("t=>{document.querySelector('[data-blog-featured] h2').textContent=t}", LONG)
    w = overflow(m); rec(5, '首圖標題長字串撐破 320px', w > 320, f'{base} -> {w}px')
    m.screenshot(path='r05.png')
    m.reload(wait_until='commit', timeout=60000)
    ready(m, '.blog-prose, [data-blog-card]')
    r = m.evaluate("""t=>{const c=document.querySelector('[data-blog-card]');const s=c.querySelector('span');
      const o=[...c.querySelectorAll('span')].find(x=>x.textContent.trim()===c.dataset.category)||s;o.textContent=t;
      const box=c.getBoundingClientRect();return [document.documentElement.scrollWidth,
      [...c.querySelectorAll('span,time')].filter(x=>x.getBoundingClientRect().right>box.right+1).length]}""", LONG)
    rec(15, '長分類名把日期推出卡片', r[1] or r[0] > 320, f'頁寬 {r[0]}px，超出卡片的元素 {r[1]}')
    m.screenshot(path='r15.png')

    m.goto(BASE + ARTICLE, wait_until='commit', timeout=60000)
    ready(m, '.blog-prose, [data-blog-card]')
    m.evaluate("t=>{document.querySelector('h1').textContent=t}", LONG)
    w = overflow(m); rec(6, '文章 h1 長字串撐破 320px', w > 320, f'{w}px')
    m.screenshot(path='r06.png')
    m.reload(wait_until='commit', timeout=60000)
    ready(m, '.blog-prose, [data-blog-card]')
    m.evaluate("""t=>{document.querySelector('.blog-prose').insertAdjacentHTML('afterbegin',
      `<div class="table-scroll"><table><tbody><tr><td>來源</td><td><a href="#">https://example.com/${t}</a></td></tr></tbody></table></div>`)}""", LONG)
    w = overflow(m); rec(14, '表格長網址撐破頁面', w > 320, f'{w}px')
    b.close()

json.dump(res, open('regress.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('仍壞', sum(r['broken'] for r in res), '/', len(res))
