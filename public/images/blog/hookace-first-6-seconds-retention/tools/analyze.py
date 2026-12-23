# Hook6 分數 vs 公開表現指標的 Spearman 相關；輸出 analysis.json
import json, math, subprocess, sys
from scipy.stats import spearmanr
sys.stdout.reconfigure(encoding='utf-8')
rows = [r for r in json.load(open('clips.json', encoding='utf-8')) if r['lang'] == 'zh' and r['units6'] >= 8 and r['views']]
sc = json.loads(subprocess.run(['node', 'tools/score.mjs'], input=json.dumps(rows), capture_output=True, text=True, encoding='utf-8', check=True).stdout)
by = {s['id']: s for s in sc}
blind = json.load(open('blind.json', encoding='utf-8')) if len(sys.argv) > 1 else {}
for r in rows:
    r.update(by[r['id']]); r['blind'] = blind.get(r['id'])
def rho(key, metric, sub):
    pts = [(r[key], metric(r)) for r in sub if r.get(key) is not None and metric(r) is not None]
    s = spearmanr([p[0] for p in pts], [p[1] for p in pts])
    return {'n': len(pts), 'rho': round(s.statistic, 3), 'p': round(s.pvalue, 3)}
metrics = {
    'log_views': lambda r: math.log10(r['views']),
    'log_views_per_follower': lambda r: math.log10(r['views'] / r['followers']) if r['followers'] else None,
    'like_rate': lambda r: r['likes'] / r['views'] if r['likes'] is not None else None,
}
res = {k: {m: rho(k, f, rows) for m, f in metrics.items()} for k in ('score_fixed', 'score_rate', 'blind')}
res['score_fixed_vs_blind'] = rho('score_fixed', lambda r: r['blind'], rows)
res['rate_vs_log_views'] = rho('rate', metrics['log_views'], rows)
json.dump({'n': len(rows), 'results': res, 'clips': rows}, open('analysis.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps(res, ensure_ascii=False))
