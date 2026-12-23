"""用真實滑鼠與鍵盤操作七種元件，讀瀏覽器實際建立的動畫。
用法：python measure_animate.py <實驗目錄> <輸出.csv> [id 前綴…]
每次操作後逐幀收集 document.getAnimations()，記錄位移／縮放／透明度類動畫的最長結束時間；0 代表那個操作沒有動畫。"""
import sys, csv, json, pathlib
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
ROOT, OUT, ONLY = pathlib.Path(sys.argv[1]), sys.argv[2], tuple(sys.argv[3:])
REC = """() => { const seen = new Map(); window.__seen = seen; cancelAnimationFrame(window.__raf);
  const tick = () => { for (const a of document.getAnimations()) { if (seen.has(a) || !a.effect) continue; const e = a.effect, t = e.getComputedTiming(), el = e.target;
      const props = [...new Set(e.getKeyframes().flatMap(k => Object.keys(k)).filter(k => !['offset','computedOffset','easing','composite'].includes(k)))];
      seen.set(a, { who: (el?.id ? '#' + el.id : el?.tagName.toLowerCase() + '.' + (el?.className || '')) + (e.pseudoElement || ''), props, ms: Math.round(t.endTime), delay: t.delay }); }
    window.__raf = requestAnimationFrame(tick); }; window.__raf = requestAnimationFrame(tick); }"""
MOVE = {'transform', 'translate', 'scale', 'rotate', 'opacity', 'top', 'left', 'width', 'height', 'clipPath', 'filter', 'maxHeight'}
def act(pg, fn, wait=450):
    pg.evaluate(REC); fn(); pg.wait_for_timeout(wait)
    got = pg.evaluate("() => [...__seen.values()]")
    mv = [g for g in got if set(g['props']) & MOVE and g['ms'] > 1]; co = [g for g in got if not set(g['props']) & MOVE and g['ms'] > 1]
    return max((g['ms'] for g in mv), default=0), max((g['ms'] for g in co), default=0), ' '.join(sorted({f"{g['who'][:24]}[{','.join(g['props'])}]{g['ms']}" for g in got}))
def steps(pg, kind):
    k, m = pg.keyboard, pg.mouse
    def at(sel):
        b = pg.locator(sel).first.bounding_box(); return b['x'] + b['width']/2, b['y'] + b['height']/2
    if kind == 'cmdk':
        yield '鍵盤開', lambda: k.press('Control+k'); yield '鍵盤關', lambda: k.press('Escape')
    elif kind == 'keylist':
        yield '單按', lambda: k.press('ArrowDown')
        def hold():
            k.down('ArrowDown'); [k.down('ArrowDown') for _ in range(2)]; k.up('ArrowDown')
        yield '長按', hold
    elif kind == 'tabs':
        yield '滑鼠', lambda: m.click(*at('.tabs button:nth-child(2)'))
        def key(): pg.locator('.tabs button').nth(2).focus(); k.press('Enter')
        yield '鍵盤', key
    elif kind == 'tooltip':
        yield '滑鼠', lambda: m.move(*at('.tool:nth-child(1) button')); yield '相鄰', lambda: m.move(*at('.tool:nth-child(2) button'))
        def key(): m.move(5, 5); pg.wait_for_timeout(700); pg.evaluate(REC); k.press('Tab')
        yield '鍵盤', key
    elif kind == 'modal':
        yield '滑鼠開', lambda: m.click(*at('#del')); yield '滑鼠關', lambda: m.click(*at('#no'))
        def key(): pg.locator('#del').focus(); k.press('Enter')
        yield '鍵盤開', key; yield '鍵盤關', lambda: k.press('Escape')
    elif kind == 'ticker': yield '更新', lambda: pg.wait_for_timeout(1100)
    elif kind == 'dropdown':
        b = 'button'
        yield '滑鼠開', lambda: m.click(*at(b)); yield '滑鼠關', lambda: m.click(*at(b))
        def key(): pg.locator(b).first.focus(); k.press('Enter')
        yield '鍵盤開', key; yield '鍵盤關', lambda: k.press('Escape')
def one(d):
    kind, g, n = d.name.split('__'); rows = []
    with sync_playwright() as p:
        b = p.chromium.launch(timeout=15000)
        for motion in ('no-preference', 'reduce'):
            pg = b.new_context(viewport=dict(width=900, height=700), reduced_motion=motion).new_page(); pg.set_default_timeout(6000); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:80])); pg.goto((d/'w/index.html').resolve().as_uri()); pg.wait_for_timeout(150)
            for name, fn in steps(pg, kind):
                try: mv, co, what = act(pg, fn, 800 if kind == 'tooltip' else 450)
                except Exception as e: mv, co, what = -1, -1, str(e).splitlines()[0][:100]
                rows.append(dict(component=kind, group=g, run=int(n), motion=motion, action=name, move_ms=mv, color_ms=co, js_error=';'.join(errs), animations=what))
        b.close()
    return rows
dirs = [d for d in sorted(ROOT.iterdir()) if (d/'_result.json').exists() and (d/'w/index.html').exists() and (not ONLY or d.name.startswith(ONLY))]
with ThreadPoolExecutor(6) as ex: rows = [r for rs in ex.map(one, dirs) for r in rs]
rows.sort(key=lambda r: (r['component'], r['group'], r['motion'], r['run']))
with open(OUT, 'w', newline='', encoding='utf-8-sig') as f: w = csv.DictWriter(f, rows[0]); w.writeheader(); w.writerows(rows)
tab = {}
for r in rows: tab.setdefault((r['component'], r['group'], r['motion'], r['action']), []).append(f"{r['move_ms']}" + (f"/c{r['color_ms']}" if r['color_ms'] else ''))
for k, v in tab.items(): print(*k, '|', *v)
print('js errors', sum(bool(r['js_error']) for r in rows))
