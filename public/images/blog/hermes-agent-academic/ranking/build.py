"""OpenRouter 應用頁的每週 token 序列 → weekly-tokens.csv、hermes-models.csv、index.html
用法：先把 https://openrouter.ai/apps/<slug> 存成 <資料夾>/<slug>.html，再執行 python build.py <資料夾>"""
import csv, glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SHOW = [('hermes-agent', 'Hermes Agent'), ('claude-code', 'Claude Code'), ('openclaw', 'OpenClaw'), ('pi', 'pi')]

def weekly(path):
    html = open(path, encoding='utf-8').read().replace('\\"', '"')
    m = re.search(r'"weekly":(\[\{"x":)', html)
    rows, _ = json.JSONDecoder().raw_decode(html[m.start(1):]) if m else ([], 0)
    return {r['x'][:10]: r['ys'] for r in rows}

data = {os.path.basename(p)[:-5]: weekly(p) for p in glob.glob(sys.argv[1] + '/*.html')}
weeks = sorted({w for s in data.values() for w in s})[:-1]  # 最後一週還沒過完，不列入
total = {s: [round(sum(v.get(w, {}).values()) / 1e12, 3) for w in weeks] for s, v in data.items()}

with open(HERE + '/weekly-tokens.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); names = sorted(total); w.writerow(['week_start'] + names)
    for i, wk in enumerate(weeks): w.writerow([wk] + [total[n][i] for n in names])

mix = {}
for wk in weeks[-4:]:
    for m, n in data['hermes-agent'][wk].items(): mix[m] = mix.get(m, 0) + n
with open(HERE + '/hermes-models.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['model', 'tokens_T', 'share_pct']); s = sum(mix.values())
    for m, n in sorted(mix.items(), key=lambda x: -x[1]): w.writerow([m, round(n / 1e12, 3), round(n / s * 100, 1)])

payload = {'weeks': weeks, 'series': [{'name': n, 'v': total[s]} for s, n in SHOW]}
page = open(HERE + '/template.html', encoding='utf-8').read().replace('/*DATA*/null', json.dumps(payload, ensure_ascii=False))
open(HERE + '/index.html', 'w', encoding='utf-8', newline='\n').write(page)
print(len(weeks), '週', weeks[0], '→', weeks[-1])
