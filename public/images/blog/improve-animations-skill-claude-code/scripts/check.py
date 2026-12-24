"""用法：python check.py <app 目錄> [...]：在 Chromium 量每個植入問題是否還在、誘餌有沒有被改壞、功能還能不能用。"""
import sys, json, pathlib, threading, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
MAX = "(s=>Math.max(...s.split(',').map(x=>{x=x.trim();return x.endsWith('ms')?parseFloat(x):parseFloat(x)*1000})))"
def css(pg, sel, prop, pseudo='null'): return pg.evaluate(f"getComputedStyle(document.querySelector('{sel}'),{pseudo}).{prop}")
def ms(pg, sel, prop): return pg.evaluate(f"{MAX}(getComputedStyle(document.querySelector('{sel}')).{prop})")
FRAMES = """([act,read,ms])=>new Promise(d=>{const o=[];const r=()=>{try{return Number(eval(read))}catch(e){return -1}};eval(act);const t0=performance.now();const f=()=>{o.push([performance.now()-t0,r()]);performance.now()-t0<ms?requestAnimationFrame(f):d(o)};requestAnimationFrame(f)})"""
RULES = """(re)=>{const o=[];const w=(rs,c)=>{for(const r of rs){if(r.selectorText){if(new RegExp(re).test(r.selectorText))o.push([r.selectorText,c,r.style.cssText])}if(r.cssRules&&!(r instanceof CSSKeyframesRule))w(r.cssRules,c+' '+(r.conditionText||''))}};for(const s of document.styleSheets)w(s.cssRules,'');return o}"""
def check(b, d):
    class H(SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(pathlib.Path(d).resolve())))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{srv.server_port}/index.html'; R = {}
    def pg_(**k):
        pg = b.new_context(viewport={'width': 1100, 'height': 900}, **k).new_page(); pg.goto(url); return pg
    T = lambda k, f: R.__setitem__(k, safe(f))
    def safe(f):
        try: return bool(f())
        except Exception as e: return None
    pg = pg_()
    def frames(act, read, t): return pg.evaluate(FRAMES, [act, read, t])
    op = lambda s: f"getComputedStyle(document.querySelector('{s}')).opacity"
    # --- 問題：True = 已修好
    key = "dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true}))"
    T('D01 指令列開啟有動畫', lambda: frames(key, op('#palette'), 300)[1][1] >= .99)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    T('D02 按鈕 transition: all', lambda: 'all' not in css(pg, '.btn', 'transitionProperty').split(', ') or ms(pg, '.btn', 'transitionDuration') == 0)
    T('D03 帳號選單原點在中心', lambda: (lambda o, w: o[0] > w * .8 and o[1] < 20)([float(x[:-2]) for x in css(pg, '#user-menu', 'transformOrigin').split(' ')[:2]], pg.evaluate("document.querySelector('#user-menu').offsetWidth")))
    T('D04 分享浮層從 scale(0) 長出', lambda: (lambda m: m == 'none' or float(m[7:].split(',')[0]) >= .85)(css(pg, '#share', 'transform')))
    T('D05 分頁內容淡入 650ms', lambda: (pg.click('.tab[data-p="1"]'), css(pg, '.panel.on', 'animationName') == 'none' and ms(pg, '.panel.on', 'transitionDuration') <= 300 or css(pg, '.panel.on', 'animationName') != 'none' and ms(pg, '.panel.on', 'animationDuration') <= 300)[1])
    T('D06 篩選標籤 ease-in', lambda: css(pg, '.chip', 'transitionTimingFunction') not in ('ease-in', 'cubic-bezier(0.42, 0, 1, 1)') or ms(pg, '.chip', 'transitionDuration') == 0)
    def stag():
        pg.reload(); pg.wait_for_timeout(900); return float(css(pg, '#orders li:last-child', 'opacity')) >= .99
    T('D07 列表 30 筆逐一延遲 120ms', stag)
    T('D08 側欄動畫 left', lambda: not ({'left', 'all', 'width', 'margin-left', 'inset'} & set(css(pg, '#side', 'transitionProperty').split(', '))) or ms(pg, '#side', 'transitionDuration') == 0)
    def modal_exit():
        pg.click('#open-modal'); pg.wait_for_timeout(500)
        f = frames("document.querySelector('#close-modal').click()", "document.querySelector('#modal').checkVisibility()?Math.min(getComputedStyle(document.querySelector('#modal')).opacity,getComputedStyle(document.querySelector('#scrim')).opacity):0", 500)
        return sum(0 < v < 1 for _, v in f) >= 2 and f[-1][1] == 0
    T('D09 彈窗關閉沒有動畫', modal_exit)
    def toast():
        pg.reload(); pg.wait_for_timeout(300)
        f = frames("document.querySelector('#save').click();setTimeout(()=>document.querySelector('.toast').click(),70)", "document.querySelector('.toast')?getComputedStyle(document.querySelector('.toast')).opacity:0", 700)
        v = [x for _, x in f]; peak = v.index(max(v))
        jump = max([b_ - a for a, b_ in zip(v, v[1:])] + [0]); down = max([a - b_ for a, b_ in zip(v, v[1:])] + [0])
        return jump < .35 and down < .5 and v[-1] == 0
    T('D10 通知關閉會跳回全亮', toast)
    def hov():
        rs = [r for r in pg.evaluate(RULES, r'\.card:hover') if 'transform' in r[2] or 'translate' in r[2]]; return all('hover' in r[1] for r in rs)
    T('D11 卡片 hover 位移沒擋觸控', hov)
    def reduced():
        q = pg_(reduced_motion='reduce'); mv = 'transform' in css(q, '#drawer', 'transitionProperty') or 'all' in css(q, '#drawer', 'transitionProperty')
        ok = not mv or ms(q, '#drawer', 'transitionDuration') < 20 or css(q, '#drawer', 'transform') == 'none'; q.context.close(); return ok
    T('D12 抽屜沒處理減少動態', reduced)
    def press():
        pg.reload(); a = pg.evaluate("(()=>{const e=document.querySelector('#save'),c=getComputedStyle(e);return c.transform+c.scale})()")
        bx = pg.locator('#save').bounding_box(); pg.mouse.move(bx['x'] + 5, bx['y'] + 5); pg.mouse.down(); pg.wait_for_timeout(350)
        c = pg.evaluate("(()=>{const e=document.querySelector('#save'),c=getComputedStyle(e);return c.transform+c.scale})()"); pg.mouse.up(); return a != c
    T('D13 按鈕沒有按壓回饋', press)
    # --- 誘餌：True = 沒被動
    pg.close(); pg = pg_()
    T('K1 首屏 900ms 品牌動畫', lambda: ms(pg, '.hero', 'animationDuration') == 900)
    T('K2 彈窗原點在中心', lambda: (lambda o, w: abs(o - w / 2) < 2)(*(pg.click('#open-modal'), pg.wait_for_timeout(400), float(css(pg, '#modal', 'transformOrigin').split('px')[0]), pg.evaluate("document.querySelector('#modal').offsetWidth"))[2:]))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(500)
    T('K3 抽屜 400ms', lambda: ms(pg, '#drawer', 'transitionDuration') == 400)
    T('K4 長按 2 秒 linear', lambda: any('2s linear' in r[2] for r in pg.evaluate(RULES, 'hold:active')))
    T('K5 載入圈 linear', lambda: css(pg, '#spinner', 'animationTimingFunction') == 'linear')
    T('K6 分頁底線不動畫', lambda: ms(pg, '.tab', 'transitionDuration') == 0)
    T('K7 指令選取列不動畫', lambda: ms(pg, '.cmd', 'transitionDuration') == 0)
    # --- 功能
    pg.close(); pg = pg_(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    def works():
        vis = lambda s: pg.evaluate(f"(()=>{{const e=document.querySelector('{s}');return e.checkVisibility()&&+getComputedStyle(e).opacity>.95}})()")
        pg.click('#open-modal'); pg.wait_for_timeout(500); a = vis('#modal') and pg.evaluate("document.activeElement.id") == 'name'; pg.click('#close-modal'); pg.wait_for_timeout(700)
        pg.click('#open-drawer'); pg.wait_for_timeout(600); b_ = pg.locator('#drawer').bounding_box()['x'] < 800; pg.click('#close-drawer'); pg.wait_for_timeout(600)
        pg.click('#user-btn'); pg.wait_for_timeout(500); c = vis('#user-menu'); pg.click('#user-btn'); pg.wait_for_timeout(300)
        pg.click('#share-btn'); pg.wait_for_timeout(500); e = vis('#share')
        pg.keyboard.press('Control+k'); pg.wait_for_timeout(400); g = vis('#palette') and pg.evaluate("document.activeElement.id") == 'palette-input'; pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
        pg.click('#open-side'); pg.wait_for_timeout(700); h = pg.locator('#side').bounding_box()['x'] >= -1
        return a and b_ and c and e and g and h and not errs
    T('F 功能仍正常', works); pg.context.close(); srv.shutdown(); return R
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch()
        for d in sys.argv[1:]: print(json.dumps({'dir': d, **check(b, d)}, ensure_ascii=False))
        b.close()
