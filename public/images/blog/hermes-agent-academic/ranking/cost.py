"""用 OpenRouter 公開牌價估算四個應用最近四週的模型組合與輸入 token 平均單價。
用法：python cost.py <應用頁資料夾> <models.json>；models.json 來自 https://openrouter.ai/api/v1/models"""
import csv, glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
def weekly(path):
    html = open(path, encoding='utf-8').read().replace('\\"', '"'); m = re.search(r'"weekly":(\[\{"x":)', html)
    return json.JSONDecoder().raw_decode(html[m.start(1):])[0]
price = {}
for m in json.load(open(sys.argv[2], encoding='utf-8'))['data']:
    for k in (m['id'], m.get('canonical_slug')):
        if k: price[k] = float(m['pricing']['prompt']) * 1e6
rows = []
for app in ('hermes-agent', 'claude-code', 'pi', 'openclaw'):
    mix = {}
    for wk in weekly(f'{sys.argv[1]}/{app}.html')[-5:-1]:
        for k, v in wk['ys'].items(): mix[k] = mix.get(k, 0) + v
    total = sum(mix.values()); known = {k: v for k, v in mix.items() if k in price}
    avg = sum(v * price[k] for k, v in known.items()) / sum(known.values())
    ven = {}
    for k, v in mix.items(): ven[k.split('/')[0]] = ven.get(k.split('/')[0], 0) + v
    top = sorted(ven.items(), key=lambda x: -x[1])[:4]
    rows.append([app, round(total / 1e12, 1), round(sum(known.values()) / total * 100, 1), round(avg, 3)] + [f'{k} {v / total * 100:.1f}%' for k, v in top])
with open(HERE + '/app-price-mix.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['app', 'tokens_T_4weeks', 'priced_share_pct', 'avg_input_usd_per_M', 'vendor1', 'vendor2', 'vendor3', 'vendor4']); w.writerows(rows)
for r in rows: print(r)
