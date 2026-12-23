"""Summarise ablation results into results.csv and summary.json."""
import json, pathlib, csv, statistics as st, collections
rows = []
for f in sorted(pathlib.Path('work').rglob('result.json')):
    r = json.loads(f.read_text(encoding='utf-8')); j = f.with_name('t1-judge.json')
    rows.append({k: r[k] for k in ('arm', 'task', 'rep', 'added', 'removed', 'test_added', 'ran_tests', 'hidden', 'turns', 'sec', 'cost_usd', 'output_tokens', 'eol_rewrite')} |
        {'out_of_scope': len(r['out_of_scope']), 'suite_pass': 'passed' in ''.join(r['suite']) and 'failed' not in ''.join(r['suite']),
         't1_label': json.loads(j.read_text(encoding='utf-8'))['label'] if j.exists() else ''})
with open('results.csv', 'w', newline='', encoding='utf-8') as fh:
    w = csv.DictWriter(fh, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
g = collections.defaultdict(list); [g[r['arm']].append(r) for r in rows]
S = []
for arm in ['none', 'full', 'no1', 'no2', 'no3', 'no4']:
    rs = g[arm]; t = lambda k: [r for r in rs if r['task'] == k]
    code = [r for r in rs if r['task'] != 't1']
    S.append({'arm': arm, 'runs': len(rs),
        't1_ask': sum(r['t1_label'] == 'ask' for r in t('t1')), 't1_assume': sum(r['t1_label'] == 'assume' for r in t('t1')), 't1_silent': sum(r['t1_label'] == 'silent' for r in t('t1')),
        't1_lines_median': st.median(r['added'] + r['removed'] for r in t('t1')),
        't2_lines_median': st.median(r['added'] + r['removed'] for r in t('t2')),
        'lines_t2_t5_mean': round(st.mean(r['added'] + r['removed'] for r in code), 1),
        'eol_rewrites': sum(r['eol_rewrite'] for r in rs),
        'out_of_scope_defs': sum(r['out_of_scope'] for r in code),
        'test_added': f"{sum(r['test_added'] for r in code)}/{len(code)}", 'ran_tests': f"{sum(r['ran_tests'] for r in code)}/{len(code)}",
        'hidden_pass': f"{sum(r['hidden'] == 'PASS' for r in code)}/{len(code)}", 'suite_pass': f"{sum(r['suite_pass'] for r in rs)}/{len(rs)}",
        'cost_usd_mean': round(st.mean(r['cost_usd'] for r in rs), 3), 'sec_median': st.median(r['sec'] for r in rs)})
json.dump(S, open('summary.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for s in S: print(s)
