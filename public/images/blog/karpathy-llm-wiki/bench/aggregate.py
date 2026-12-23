"""Aggregate runs/<set>-<arm>-<n>[-snap]/ into one CSV + summary per arm and question type."""
import json, pathlib, csv, sys, statistics as st, collections
ROOT = pathlib.Path(__file__).parent
qset = sys.argv[1]  # e.g. q-a91
Q = {q['id']: q for q in json.load(open(ROOT / f'{qset}.json', encoding='utf-8'))}
rows = []
for f in sorted(ROOT.glob(f'runs/{qset}-*/*.r?.json')):
    r = json.loads(f.read_text(encoding='utf-8')); jf = f.with_suffix('.judge.json')
    if not jf.exists(): continue
    j = json.loads(jf.read_text(encoding='utf-8'))
    rows.append({'run': f.parent.name.replace(qset + '-', ''), 'qid': r['qid'], 'type': Q[r['qid']]['type'], 'rep': r['rep'],
        'score': round(j['points_hit'] / max(j['points_total'], 1), 3), 'wrong_facts': len(j.get('wrong_facts') or []),
        'input_tokens': r['input_total'], 'output_tokens': r['usage']['output_tokens'], 'cost_usd': round(r['cost_usd'], 4),
        'sec': r['sec'], 'turns': r['turns'], 'tool_calls': len(r['tool_calls'] or [])})
with open(ROOT / f'results-{qset}.csv', 'w', newline='', encoding='utf-8') as fh:
    w = csv.DictWriter(fh, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
g = collections.defaultdict(list)
for r in rows: g[(r['run'], r['type'])].append(r); g[(r['run'], 'all')].append(r)
summ = []
for (run, t), rs in sorted(g.items()):
    summ.append({'run': run, 'type': t, 'n': len(rs), 'score': round(st.mean(r['score'] for r in rs), 3),
        'wrong_facts': sum(r['wrong_facts'] for r in rs), 'input_tokens_median': int(st.median(r['input_tokens'] for r in rs)),
        'output_tokens_median': int(st.median(r['output_tokens'] for r in rs)), 'cost_usd_mean': round(st.mean(r['cost_usd'] for r in rs), 4),
        'sec_median': round(st.median(r['sec'] for r in rs), 1)})
json.dump(summ, open(ROOT / f'summary-{qset}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for s in summ: print(s)
