import json,glob,collections,statistics as st
rows=collections.defaultdict(list)
for f in glob.glob('results/*/*.r1.json'):
    if f.endswith('.grade.json'): continue
    d=json.load(open(f,encoding='utf-8'))
    g=json.load(open(f.replace('.json','.grade.json'),encoding='utf-8'))
    repo=f.split('\\')[-2] if '\\' in f else f.split('/')[-2]
    name=f.replace('\\','/').split('/')[-1]; qid,cond=name.split('.')[:2]
    idx=sum(v for k,v in d['tools'].items() if k.startswith('mcp__'))
    rows[(repo,cond)].append(dict(q=qid,inp=d['input_total'],unc=d['input_uncached'],out=d['output'],cost=d['cost_usd'],wall=d['wall_s'],turns=d['turns'],score=sum(g['scores']),n=g['n'],wrong=bool((g.get('wrong_claims') or '').strip()),mcp=idx))
out=[]
for repo in ['ky','hono','vite']:
  for cond in ['grep','codegraph','graphify']:
    r=rows[(repo,cond)]
    acc=sum(x['score'] for x in r)/sum(x['n'] for x in r)
    full=sum(1 for x in r if x['score']==x['n'])
    out.append(dict(repo=repo,cond=cond,q=len(r),input_total=sum(x['inp'] for x in r),output=sum(x['out'] for x in r),cost=round(sum(x['cost'] for x in r),3),wall=round(sum(x['wall'] for x in r),1),turns=sum(x['turns'] for x in r),facts=f"{sum(x['score'] for x in r)}/{sum(x['n'] for x in r)}",acc=round(acc*100,1),full=full,wrong=sum(x['wrong'] for x in r),mcp_calls=sum(x['mcp'] for x in r),used_index=sum(1 for x in r if x['mcp']>0)))
for o in out: print(o)
json.dump(dict(summary=out,rows={f'{k[0]}|{k[1]}':v for k,v in rows.items()}),open('bench-summary.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
