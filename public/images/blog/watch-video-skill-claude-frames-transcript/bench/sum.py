import json,glob,re,statistics as s
Q=json.load(open('q.json',encoding='utf-8')); Q['v6']['S5']['a']='特[寫写]'
R=[json.loads(l) for f in glob.glob('res_*.jsonl') for l in open(f,encoding='utf-8')]
for x in R:
    if 'ans' in x:
        g={k:bool(re.search(q['a'],str(x['ans'].get(k,'')),re.I)) for k,q in Q[x['v']].items()}
        x['vis']=sum(g[k] for k in g if k[0]=='V'); x['spk']=sum(g[k] for k in g if k[0]=='S'); x['miss']=[k for k in g if not g[k]]
json.dump([{k:v for k,v in x.items() if k!='wrong'} for x in R],open('all.json','w',encoding='utf-8'),ensure_ascii=False)
for n,grp in(('famous TED',('v1','v2')),('own videos',('v5','v6','v7'))):
    print('###',n)
    for c in('none','text','frames10','frames20','frames30','frames','both'):
        r=[x for x in R if x['v'] in grp and x['cond']==c and 'err' not in x]
        print(f"{c:9} runs={len(r):2} visual {sum(x['vis'] for x in r)}/{5*len(r)}  spoken {sum(x['spk'] for x in r)}/{5*len(r)}  ${s.mean(x['cost'] for x in r):.3f}  {s.mean(x['sec'] for x in r):.0f}s", {k:sum(k==m for x in r for m in x['miss']) for k in sorted({m for x in r for m in x['miss']})} if c.startswith('frames') and len(grp)==3 else '')
