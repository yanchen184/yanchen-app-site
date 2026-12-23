"""量 dropdown.html 的開關動畫。用法：python measure_dropdown.py <實驗目錄> <輸出.csv>"""
import sys, csv, json, pathlib
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

ROOT, OUT = pathlib.Path(sys.argv[1]), sys.argv[2]
FIND = """() => {
  const m = document.querySelector('[role=menu],[role=listbox]') || document.querySelector('ul,.menu,.dropdown-menu');
  const b = document.querySelector('[aria-haspopup],[aria-expanded]') || document.querySelector('button');
  window.__m = m; window.__b = b; return !!(m && b);
}"""
REC = """() => { window.__rows = []; window.__t0 = null;
  const m = window.__m;
  const mark = (e) => { if (window.__t0 === null && (e.type === 'click' || ['Enter', 'Escape'].includes(e.key))) window.__t0 = performance.now(); };
  for (const k of ['click', 'keydown']) document.addEventListener(k, mark, true);
  const read = () => { const s = getComputedStyle(m); let o = 1;
    for (let e = m; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden') { o = 0; break; } o *= +c.opacity; }
    return [o, s.transform]; };
  const tick = (t) => { if (window.__t0 !== null) window.__rows.push([Math.max(0, t - window.__t0), ...read()]); window.__raf = requestAnimationFrame(tick); };
  window.__raf = requestAnimationFrame(tick);
}"""

def record(pg, act):
    """裝好逐幀記錄器再執行 act()，時間零點是瀏覽器收到 click／keydown 的那一刻。"""
    pg.evaluate(REC); act(); pg.wait_for_timeout(700)
    return pg.evaluate("() => { cancelAnimationFrame(window.__raf); return window.__rows; }")

def scale(tr):
    if not tr or tr == 'none': return 1.0
    v = [float(x) for x in tr[tr.index('(') + 1:-1].split(',')]
    return round(v[0], 3)

def first(rows, ok): return round(next((x[0] for x in rows if ok(x[1])), -1))

def one(d):
    css = (d / 'w' / 'dropdown.html').read_text(encoding='utf8')
    r = json.loads((d / '_result.json').read_text(encoding='utf8'))
    group, n = d.name.split('__')
    row = dict(group=group, run=n, skill_called=bool(r['skillCalls']) or bool(r['named']), turns=r['turns'], cost_usd=round(r['cost'], 4), in_tokens=r['inTok'], out_tokens=r['outTok'], lines=css.count('\n') + 1)
    with sync_playwright() as p:
        br = p.chromium.launch(timeout=15000)
        for motion in ('no-preference', 'reduce'):
            pg = br.new_context(reduced_motion=motion, viewport=dict(width=900, height=700)).new_page(); pg.set_default_timeout(8000)
            pg.goto((d / 'w' / 'dropdown.html').resolve().as_uri())
            assert pg.evaluate(FIND), d.name
            bx = pg.evaluate("(()=>{const r=__b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
            o = record(pg, lambda: pg.mouse.click(*bx))
            origin = pg.evaluate("getComputedStyle(__m).transformOrigin + ' / ' + __m.offsetWidth")
            c = record(pg, lambda: pg.mouse.click(*bx))
            if motion == 'reduce':
                row['reduced_still_scales'] = len({x[2] for x in o if x[1] > 0}) > 1
                continue
            row |= dict(open_ms_to_90=first(o, lambda v: v >= .9), close_ms_to_10=first(c, lambda v: v <= .1), start_scale=min(scale(x[2]) for x in o), origin=origin)
            pg.evaluate("__b.focus()")
            ko = record(pg, lambda: pg.keyboard.press('Enter')); kc = record(pg, lambda: pg.keyboard.press('Escape'))
            row |= dict(key_open_ms=first(ko, lambda v: v >= .9), key_close_ms=first(kc, lambda v: v <= .1))
        br.close()
    row |= dict(transition_all=css.count('transition: all') + css.count('transition:all'), press_scale=':active' in css and 'scale(' in css.split(':active', 1)[1][:200])
    return row

def safe(d):
    try: return one(d)
    except Exception as e: return dict(group=d.name, error=str(e).splitlines()[0][:160])

if __name__ == '__main__':
    only = sys.argv[3:]
    dirs = [d for d in sorted(ROOT.iterdir()) if (d / '_result.json').exists() and (d / 'w' / 'dropdown.html').exists() and (not only or d.name in only)]
    with ThreadPoolExecutor(6) as ex: got = list(ex.map(safe, dirs))
    rows = [r for r in got if 'error' not in r]
    for r in got:
        if 'error' in r: print('ERR', r)
    if rows:
        rows.sort(key=lambda r: (r['group'], int(r['run'])))
        with open(OUT, 'w', newline='', encoding='utf-8-sig') as f:
            w = csv.DictWriter(f, rows[0].keys()); w.writeheader(); w.writerows(rows)
    for r in rows: print(*r.values(), sep='|')
