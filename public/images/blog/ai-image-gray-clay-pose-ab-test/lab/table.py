"""把 measure.py 的結果整理成表。用法：python table.py <結果.json>"""
import collections, json, statistics as st, sys
R = collections.defaultdict(list)
for r in json.load(open(sys.argv[1])): R[r['how'], r['pose']].append(r); R[r['how'], 'g1+g3'].append(r) if r['pose'] != 'g2' else None
for how in dict.fromkeys(k[0] for k in R):
    for g in ('g1', 'g2', 'g3', 'g1+g3'):
        v = R[how, g]
        if not v: continue
        e = [x['err'] for x in v]
        print(f"{how:14} {g:6} n={len(v):3} err med={st.median(e):5.1f} mean={st.mean(e):5.1f} sd={st.pstdev(e):4.1f} pose<5%={sum(x<5 for x in e):3} color={st.mean(x['color'] for x in v):.2f}")
