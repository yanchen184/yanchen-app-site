import json, glob, statistics as st
ev = {r['name']: r for r in json.load(open(sorted(glob.glob('evalout/eval-*.json'))[-1], encoding='utf-8'))}
styles = [s['id'] for s in json.load(open('styles.json', encoding='utf-8'))]
rows = []
for s in styles:
  for c in 'AB':
    for r in (1, 2, 3):
      n = f'{s}.{c}.{r}'
      g = json.load(open(f'gen/{n}.json', encoding='utf-8'))
      e = ev.get(n, {'ok': False, 'errors': ['no html']})
      u = g.get('usage', {})
      rows.append(dict(n=n, s=s, c=c, ok=e.get('ok', False), det=e.get('deterministic', False), rA=e.get('hasRenderAt', False),
        errs=len(e.get('errors', [])), wall=g.get('wall_s'), cost=g.get('total_cost_usd'), out=u.get('output_tokens'),
        size=len(open(f'gen/{n}.html', encoding='utf-8').read())))
json.dump(rows, open('rows.json', 'w'), indent=1)
def med(xs): xs = [x for x in xs if x is not None]; return round(st.median(xs), 2) if xs else None
for c in 'AB':
  R = [x for x in rows if x['c'] == c]
  print(c, 'ok', sum(x['ok'] for x in R), '/', len(R), 'renderAt', sum(x['rA'] for x in R), 'det', sum(x['det'] for x in R),
        'wall', med([x['wall'] for x in R]), 'cost', med([x['cost'] for x in R]), 'sumcost', round(sum(x['cost'] or 0 for x in R), 2),
        'out', med([x['out'] for x in R]), 'size', med([x['size'] for x in R]))
for s in styles:
  print(s, ' '.join(('O' if x['ok'] else 'x') + ('D' if x['det'] else '-') for x in rows if x['s'] == s))
print([ (x['n'], ev.get(x['n'],{}).get('errors')) for x in rows if not x['ok']])
