"""靜態檢查：讀 live/*.html（正式站每篇文章的 HTML），逐篇找 5 類破綻。用法：python static_check.py [資料夾]"""
import json, re, sys, glob, os
from bs4 import BeautifulSoup
D = sys.argv[1] if len(sys.argv) > 1 else 'live'
KNOWN = 'a b i s u p em strong br code span sup sub mark kbd small wbr del ins'.split()
out = {k: [] for k in ('angle', 'manual_toc', 'faq_hidden', 'toc_backtick', 'raw_md', 'multi_h1', 'reads1')}
files = [f for f in sorted(glob.glob(D + '/*.html')) if not f.endswith('_index.html')]
for f in files:
    s = BeautifulSoup(open(f, encoding='utf8').read(), 'lxml'); slug = os.path.basename(f)[:-5]
    body = s.select_one('.blog-prose')
    if not body: print('no prose', slug); continue
    if any(c.find(True) for c in body.select('code') if not c.find_parent('pre')): out['angle'].append(slug)
    for l in body.find_all(['ul', 'ol'], recursive=False)[:3]:
        li = l.find_all('li')
        if len(li) > 3 and all(x.find('a', href=re.compile('^#')) for x in li):
            out['manual_toc'].append(slug); break
    ld = ' '.join(x.get_text() for x in s.select('script[type="application/ld+json"]'))
    if '"FAQPage"' in ld:
        qs = re.findall(r'"@type":"Question","name":"((?:[^"\\]|\\.)*)"', ld)
        norm = lambda t: re.sub(r'\W', '', t)
        main = norm(' '.join(x.get_text(' ') for x in s.select('main')) or s.body.get_text(' '))
        h = [q for q in qs if norm(json.loads('"' + q + '"').replace('`', '')) not in main]
        if qs and len(h) == len(qs): out['faq_hidden'].append(slug)
    if any('`' in a.get_text() for a in s.select('[data-toc-link]')): out['toc_backtick'].append(slug)
    for x in body.select('pre,code'): x.decompose()
    t = [str(l) for p in body.select('p') for l in p.get_text('\n').split('\n')]
    if any(re.match(r'\s*(#{1,6} \S|-{3,}\s*$|\|.+\|\s*$)', l) for l in t): out['raw_md'].append((slug, next(l for l in t if re.match(r'\s*(#{1,6} \S|-{3,}\s*$|\|.+\|\s*$)', l))[:40]))
    if len(s.select('h1')) != 1: out['multi_h1'].append(slug)
idx = open(D + '/_index.html', encoding='utf8').read()
out['reads1'] = re.findall(r'\b1 reads\b', idx, re.I)
print('pages', len(files))
for k, v in out.items(): print(k, len(v), str(v[:5])[:260])
json.dump(out, open('static.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
