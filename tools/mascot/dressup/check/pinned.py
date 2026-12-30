"""手機往下捲、角色固定在上方時，逐幀量頭頂到網站頂欄下緣的距離，並確認零件列與動作按鈕沒有被蓋住。

    python check/pinned.py <網址> <輸出資料夾>"""
import sys
from concurrent.futures import ThreadPoolExecutor
from itertools import product
from pathlib import Path

from playwright.sync_api import sync_playwright

from edges import ACTS

URL, OUT = sys.argv[1], Path(sys.argv[2])
SIZES, ROOM = [(390, 844), (360, 740)], 8
READY = "!document.querySelector('[data-tool=save]')?.disabled && document.querySelector('#wait').hidden"
LOOKS = {'丸子頭': 'rainy', '派對動物': 'party', '初雪': 'winter'}      # 名稱 → 預設造型的代號
SPOTS = {'零件區': '.dressup-closet', '動一動': '.dressup-acts'}
KEEP = "const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return get.call(this, k, k === 'webgl' ? { ...o, preserveDrawingBuffer: true } : o); };"
TOOLKIT = """() => {
  const doll = document.querySelector('#doll'), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  const bar = () => Math.max(...[...document.querySelectorAll('body *')].filter((e) => ['fixed', 'sticky'].includes(getComputedStyle(e).position) && !e.closest('.dressup')).map((e) => e.getBoundingClientRect()).filter((r) => r.height && r.top <= 0 && r.bottom < 200).map((r) => r.bottom), 0);
  const floor = () => Math.min(...[...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed').map((e) => e.getBoundingClientRect()).filter((r) => r.height && r.width > innerWidth / 2 && r.top > innerHeight / 2).map((r) => r.top), innerHeight);
  const gap = (top) => {
    c.width = doll.width; c.height = doll.height; g.drawImage(doll, 0, 0);
    const { data } = g.getImageData(0, 0, c.width, c.height);
    for (let i = 3; i < data.length; i += 4) if (data[i] > 40) return doll.getBoundingClientRect().top + Math.floor(i / 4 / c.width) * doll.clientHeight / doll.height - top;
    return null;
  };
  window.pinned = {
    bar, floor,
    /** 做一個動作，逐幀量到回待機或滿 3.2 秒 */
    act: (name) => new Promise((done) => {
      const b = document.querySelector(`[data-act=${name}]`), top = bar(), from = performance.now();
      let least = 999, at = 0, frames = 0;
      b.click();
      const step = () => {
        const v = gap(top), t = performance.now() - from;
        frames += 1;
        if (v !== null && v < least) { least = v; at = t; }
        t > 3200 || (t > 300 && b.getAttribute('aria-pressed') !== 'true') ? done({ least, at, frames }) : requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }),
    /** 完整露在固定角色區與底部導覽列之間的格子數、總格子數 */
    clear: (selector) => {
      const from = document.querySelector('.dressup-stage').getBoundingClientRect().bottom, to = floor(), rows = [...document.querySelectorAll(selector)].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
      return [rows.filter((r) => r.top >= from && r.bottom <= to).length, rows.length];
    },
  };
}"""


def walk(job: tuple) -> dict:
    (w, h), name, spot = job
    found = {'gaps': []}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=d3d11'] if sys.platform == 'win32' else [])
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=True, has_touch=True)
        c.route('**/cdn-cgi/**', lambda r: r.abort())
        c.add_init_script(KEEP)
        g = c.new_page()
        g.goto(URL)
        g.wait_for_function(READY)
        g.tap(f'[data-preset={LOOKS[name]}]')
        g.wait_for_timeout(500)
        g.wait_for_function(READY)
        g.evaluate(TOOLKIT)
        # 角色區固定住，這一區捲到它的正下方
        g.evaluate("""(area) => { const e = document.querySelector(area), s = document.querySelector('.dressup-stage'), pin = parseFloat(getComputedStyle(s).top);
          scrollBy({ top: s.getBoundingClientRect().top - pin + 1, behavior: 'instant' });
          scrollBy({ top: Math.max(0, e.getBoundingClientRect().top - s.getBoundingClientRect().bottom - 8), behavior: 'instant' }); }""", SPOTS[spot])
        g.wait_for_timeout(200)
        cells = '.dressup-tabs button, .dressup-tiles > *' if spot == '零件區' else '.dressup-row button'
        found['clear'] = g.evaluate('(s) => pinned.clear(s)', cells)
        found['edges'] = g.evaluate("() => { const r = document.querySelector('.dressup-stage').getBoundingClientRect(); return [pinned.bar(), r.top, r.bottom, pinned.floor()].map(Math.round); }")
        here = g.evaluate('scrollY')
        for a in ACTS:
            r = g.evaluate('(a) => pinned.act(a)', a)
            found['gaps'].append((r['least'], r['frames'], a))
            if a in ('jump', 'cheer'):
                g.evaluate('(a) => document.querySelector(`[data-act=${a}]`).click()', a)
                g.wait_for_timeout(max(0, r['at'] - 60))
                g.screenshot(path=OUT / f'{w}-{name}-{spot}-{a}.png')
            g.evaluate("(y) => scrollTo({ top: y, behavior: 'instant' })", here)
        if spot == '動一動':
            # 故意多捲 66px，讓按鈕被角色區蓋住一部分，點一下露出的下緣
            g.evaluate("scrollBy({ top: 66, behavior: 'instant' })")
            covered = g.evaluate('(s) => pinned.clear(s)', cells)[0]
            box = g.locator('[data-act=doze]').bounding_box()
            g.touchscreen.tap(box['x'] + 20, box['y'] + box['height'] - 5)
            g.wait_for_timeout(700)
            found['nudge'] = [covered, g.evaluate('(s) => pinned.clear(s)', cells)[0]]
        b.close()
    return found


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    jobs, bad = list(product(SIZES, LOOKS, SPOTS)), False
    with ThreadPoolExecutor(len(jobs)) as pool:
        for ((w, h), name, spot), r in zip(jobs, pool.map(walk, jobs)):
            least, (shown, total) = min(r['gaps']), r['clear']
            ok = least[0] >= ROOM and shown == total and r.get('nudge', [0, total])[1] == total
            bad |= not ok
            print('✅' if ok else '❌', f'{w}x{h} {name} {spot} 最小 {least[0]:.1f}px（{least[2]}），共 {sum(x[1] for x in r["gaps"])} 幀，露出 {shown}/{total} 格，[頂欄下緣, 角色區上, 下, 導覽列上] {r["edges"]}', f"多捲再點 {r['nudge']}" if 'nudge' in r else '')
            print('  ', ' '.join(f'{a} {v:.0f}' for v, _, a in r['gaps']))
    sys.exit(bad)
