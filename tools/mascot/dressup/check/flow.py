"""用真的瀏覽器走一遍換裝頁：預設造型 → 換零件 → 換色 → 隨機 → 存圖 → 複製連結 → 新分頁還原，另外查鍵盤、減少動態、點擊區。

    python check/flow.py <網址> <輸出資料夾>"""
import io
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image
from playwright.sync_api import Page, sync_playwright

URL, OUT = sys.argv[1], Path(sys.argv[2])
READY = "!document.querySelector('[data-tool=save]')?.disabled && document.querySelector('#wait').hidden"
VIEWS = {'桌機': {'viewport': {'width': 1440, 'height': 900}}, '手機': {'viewport': {'width': 390, 'height': 844}, 'device_scale_factor': 2, 'is_mobile': True, 'has_touch': True}}


def wait(g: Page) -> None:
    g.wait_for_function(READY)
    g.wait_for_timeout(450)


def pixels(g: Page) -> np.ndarray:
    g.evaluate('scrollTo(0, 0)')
    return np.asarray(Image.open(io.BytesIO(g.locator('#doll').screenshot())).convert('RGB')).astype(int)


def walk(name: str) -> list:
    done, wrong = [], []

    def check(what: str, ok: object, more: object = '') -> None:
        done.append((name, bool(ok), what, more))
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=d3d11'] if sys.platform == 'win32' else [])
        c = b.new_context(**VIEWS[name], permissions=['clipboard-read', 'clipboard-write'], accept_downloads=True)
        c.route('**/cdn-cgi/**', lambda r: r.abort())
        g = c.new_page()
        watch = lambda q: (q.on('pageerror', lambda e: wrong.append(str(e))), q.on('console', lambda m: wrong.append(m.text) if m.type == 'error' and 'cloudflare' not in m.text + str(m.location) and 'cdn-cgi' not in str(m.location) else None))
        watch(g)
        press = (lambda s: g.tap(s)) if name == '手機' else (lambda s: g.click(s))
        shot = lambda k: g.screenshot(path=OUT / f'{name}-{k}.png')
        g.goto(URL)
        wait(g)
        shot('1-打開')
        first = pixels(g)
        press('[data-preset=picnic]')
        wait(g)
        shot('2-預設造型')
        check('點預設造型會整套換掉', g.get_attribute('[data-preset=picnic]', 'aria-pressed') == 'true' and np.abs(pixels(g) - first).mean() > 2)
        press('#tab-hair')
        press('label:has(input[name=hair][value=bun])')
        wait(g)
        press('#tab-top')
        press('label:has(input[name=top][value=hoodie])')
        wait(g)
        before = g.url
        press('#panel-top [data-hex="#46c2b0"]')
        wait(g)
        shot('3-換零件換色')
        check('換零件、換顏色都寫進網址', g.url != before and '46c2b0' in g.url and '#bun.' in g.url)
        press('#tab-scarf')
        press('label:has(input[name=scarf][value=bowtie])')
        wait(g)
        press('#tab-top')
        press('label:has(input[name=top][value=sailor])')
        wait(g)
        note = g.inner_text('#toast')
        shot('4-衝突說明')
        check('不能同時穿：拿下領結並說明', '已經拿下' in note and '.none~' in g.url, note)
        press('#tab-scarf')
        check('被擋的零件不能點，原因寫在下面', g.is_disabled('input[name=scarf][value=bandana]') and g.is_visible('[data-why=scarf]'), g.inner_text('[data-why=scarf]'))
        for act in ('walk', 'wave', 'jump', 'bow'):
            press(f'[data-act={act}]')
            g.wait_for_timeout(420)
            check(f'動作 {act}', g.get_attribute(f'[data-act={act}]', 'aria-pressed') == 'true')
        g.evaluate('scrollTo(0, 0)')
        old = g.url
        press('[data-tool=shuffle]')
        wait(g)
        shot('5-隨機')
        lucky = g.url
        check('隨機搭配換了一套', lucky != old)
        press('[data-tool=undo]')
        wait(g)
        check('上一步回到隨機之前', g.url == old)
        press('[data-tool=reset]')
        wait(g)
        check('重來回到選的那套', '#curtain.' in g.url)
        press('[data-tool=shuffle]')
        wait(g)
        with g.expect_download() as got:
            press('[data-tool=save]')
        file = OUT / f'{name}-存圖.png'
        got.value.save_as(file)
        art = np.asarray(Image.open(file))
        edge = np.concatenate([art[0], art[-1], art[:, 0], art[:, -1]])[:, 3].max()
        check('存成 PNG：透明背景、四周留邊', art.shape[2] == 4 and edge == 0 and (art[..., 3] == 255).mean() > .15, f'{art.shape[1]}x{art.shape[0]}')
        press('[data-tool=share]')
        g.wait_for_timeout(200)
        link = g.evaluate('navigator.clipboard.readText()')
        check('連結已複製', link == g.url, f'{len(link)} 字')
        h = c.new_page()
        watch(h)
        h.goto(link)
        wait(h)
        h.screenshot(path=OUT / f'{name}-6-新分頁還原.png')
        with h.expect_download() as again:
            h.click('[data-tool=save]')
        same = np.asarray(Image.open(again.value.path()))
        check('新分頁是同一套', h.url == link and same.shape[2] == 4 and h.get_attribute('#doll', 'aria-label') == g.get_attribute('#doll', 'aria-label'))
        h.close()
        g.click('#tab-hair')
        g.keyboard.press('ArrowRight')
        g.keyboard.press('ArrowRight')
        check('鍵盤：方向鍵換分頁', g.evaluate('document.activeElement.id') == 'tab-eyes')
        g.keyboard.press('Tab')
        start = g.url
        g.keyboard.press('ArrowRight')
        wait(g)
        check('鍵盤：方向鍵換零件', g.url != start and g.evaluate('document.activeElement.name') == 'eyes')
        small = []
        for tab in g.locator('[role=tab]').all():
            tab.click()
            small += [x for x in g.evaluate("""() => [...document.querySelectorAll('.dressup-app :is(button, label), .dressup-more a')].filter((e) => e.offsetParent)
              .map((e) => [e.textContent.trim() || e.ariaLabel, e.offsetWidth, e.offsetHeight]).filter(([, w, h]) => w < 44 || h < 44)""") if x not in small]
        check('點擊區都有 44px', not small, small[:4])
        check('沒有左右捲動', g.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        g.click('#tab-top')
        g.evaluate('scrollTo(0, document.querySelector(".dressup-app").offsetTop + 120)')
        g.wait_for_timeout(200)
        shot('7-往下捲')
        box = g.locator('#doll').bounding_box()
        check('往下捲時角色還看得到', box and box['y'] > -box['height'] * .3 and box['y'] + box['height'] < VIEWS[name]['viewport']['height'], round(box['y']))
        check('主控台沒有錯誤', not wrong, wrong[:3])
        calm = b.new_context(**VIEWS[name], reduced_motion='reduce')
        calm.route('**/cdn-cgi/**', lambda r: r.abort())
        q = calm.new_page()
        q.goto(URL + '#錯的連結')
        wait(q)
        check('壞掉的連結會說明並給預設造型', '讀不出來' in q.inner_text('#toast'))
        q.wait_for_timeout(3400)
        still = pixels(q)
        q.wait_for_timeout(700)
        quiet = np.abs(pixels(q) - still).max() == 0
        q.click('[data-act=wave]')
        q.wait_for_timeout(700)
        moved = np.abs(pixels(q) - still).mean() > .1
        q.wait_for_selector('[data-act=idle][aria-pressed=true]')
        q.wait_for_timeout(300)
        rest = pixels(q)
        q.wait_for_timeout(500)
        check('減少動態：平常靜止，點動作才播一次', quiet and moved and np.abs(pixels(q) - rest).max() == 0, (quiet, bool(moved)))
        b.close()
    return done


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(2) as pool:
        results = [r for rs in pool.map(walk, VIEWS) for r in rs]
    for where, ok, what, more in results:
        print('✅' if ok else '❌', where, what, more)
    sys.exit(any(not ok for _, ok, *_ in results))
