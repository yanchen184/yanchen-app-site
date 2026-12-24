"""比較兩支標註腳本：標籤蓋住多少頁面文字、有沒有出界、有沒有互相重疊。
用法：python measure.py <原版 annotate.js> <輸出資料夾> <頁面.html ...>"""
import json, os, random, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ORIG = open(sys.argv[1], encoding='utf-8').read()
SAFE = open(HERE + '/annotate-safe.js', encoding='utf-8').read()
OUT, PAGES, ROUNDS = sys.argv[2], sys.argv[3:], 5

PICK = """() => { let i = 0; return [...document.querySelectorAll('a,button,input,select,textarea,h2,h3,summary')].filter(e => {
  const r = e.getBoundingClientRect(), s = getComputedStyle(e)
  return r.width > 20 && r.height > 12 && r.top > 0 && r.bottom < innerHeight && r.left >= 0 && r.right <= innerWidth && s.visibility !== 'hidden' && s.opacity !== '0'
}).map(e => { e.dataset.m = i; return i++ }) }"""

TEXTS = """() => { const w = document.createTreeWalker(document.body, 4), o = []
  for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.data.trim() || n.parentElement.closest('script,style,#__annotations,#ann-safe')) continue
    const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.width > 2) o.push([r.left, r.top, r.width, r.height]) } return o }"""

LABELS = """(id) => [...document.querySelectorAll(id + ' rect')].filter(r => r.getAttribute('fill') !== 'none').map(r => { const b = r.getBoundingClientRect(); return [b.left, b.top, b.width, b.height] })"""

def ov(a, b): return max(0, min(a[0]+a[2], b[0]+b[2]) - max(a[0], b[0])) * max(0, min(a[1]+a[3], b[1]+b[3]) - max(a[1], b[1]))

rows, rng = [], random.Random(7)
with sync_playwright() as pw:
    for p in PAGES:
        b = pw.chromium.launch(args=['--disable-gpu']); pg = b.new_page(viewport={'width': 1440, 'height': 900})
        name = os.path.basename(os.path.dirname(os.path.abspath(p))) + '-' + os.path.basename(p)[:-5]
        try:
            pg.goto('file:///' + os.path.abspath(p).replace('\\', '/'), wait_until='domcontentloaded', timeout=15000); pg.wait_for_timeout(500)
            ids = pg.evaluate(PICK)
            for k in range(ROUNDS if len(ids) >= 3 else 0):
                pick = sorted(rng.sample(ids, 3)); items = [{'sel': f'[data-m="{i}"]', 'label': t, 'type': 'box'} for i, t in zip(pick, ['按這裡開始', '選擇分類項目', '查看完整結果'])]
                texts = pg.evaluate(TEXTS)
                for arm in ('orig', 'safe'):
                    if arm == 'orig': pg.evaluate('(i) => { (0, eval)("(() => {" + i.src + ";annotateMulti(" + JSON.stringify(i.items) + ")})()") }', {'src': ORIG, 'items': items}); sel = '#__annotations'
                    else: pg.evaluate(SAFE); pg.evaluate('(i) => annotateSafe(i)', items); sel = '#ann-safe'
                    lab = pg.evaluate(LABELS, sel); area = [sum(ov(l, t) for t in texts) for l in lab]
                    rows.append({'page': name, 'round': k, 'arm': arm, 'labels': len(lab), 'covering': sum(a > 40 for a in area), 'px': round(sum(area)),
                                 'collide': sum(ov(lab[i], lab[j]) > 1 for i in range(len(lab)) for j in range(i)), 'offscreen': sum(l[0] < 0 or l[1] < 0 or l[0]+l[2] > 1440 or l[1]+l[3] > 900 for l in lab)})
                    if k == 0: pg.screenshot(path=f'{OUT}/{name}-{arm}.png')
                    pg.evaluate('(s) => document.querySelector(s)?.remove()', sel)
        except Exception as e: print(name, str(e)[:120])
        b.close()
json.dump(rows, open(HERE + '/measure.json', 'w'), indent=0)
for arm in ('orig', 'safe'):
    r = [x for x in rows if x['arm'] == arm]; n = sum(x['labels'] for x in r)
    print(arm, '張數', len(r), '標籤', n, '蓋到文字', sum(x['covering'] for x in r), '平均蓋住 px²', round(sum(x['px'] for x in r) / max(n, 1)), '互撞', sum(x['collide'] for x in r), '出界', sum(x['offscreen'] for x in r))
