import json,re,collections as C
key=json.load(open('key.json')); items={t['id']:t for t in json.load(open('items.json',encoding='utf-8'))}; ms={m['id']:m for m in json.load(open('measure.json'))}
V={}; cost=0
for m in ('sonnet','opus'):
  for b in range(1,16):
    r=json.load(open(f'judge-out/{m}-{b:02d}.json',encoding='utf-8')); cost+=r['costUsd']
    for v in json.loads(re.search(r'\[\s*\{.*\]',r['result'],re.S).group(0)): V.setdefault(key[v['img'].replace('.jpg','')],{})[m]=(re.sub(r'\D','',v['id']) or 'NONE',v['saw'])
assert len(V)==120 and all(len(v)==2 for v in V.values())
agree=sum(v['sonnet'][0]==v['opus'][0] for v in V.values()); print('agree',agree,'judge cost',round(cost,2))
rows=[]
for i,t in items.items():
  row={'id':i,'en':t['en'],'zh':t['zh'],'adj':t['adj']}
  for g in ('name','adj'):
    row[g+'_hit']={m:sum(V[f'{i}-{g}-{r}'][m][0]==i for r in (1,2,3)) for m in ('sonnet','opus')}
    row[g+'_both']=sum(all(V[f'{i}-{g}-{r}'][m][0]==i for m in ('sonnet','opus')) for r in (1,2,3))
    row[g+'_ids']=[V[f'{i}-{g}-{r}']['opus'][0] for r in (1,2,3)]
  rows.append(row)
for g in ('name','adj'): print(g,{m:sum(r[g+'_hit'][m] for r in rows) for m in ('sonnet','opus')},'both',sum(r[g+'_both'] for r in rows),'cost',round(sum(ms[k]['cost'] for k in ms if g in k),4),'avgwall',sum(ms[k]['wall'] for k in ms if g in k)/60000, 'running',sum(ms[k]['running']>0 for k in ms if g in k),'same3',sum(len(set(r[g+'_ids']))==1 for r in rows))
for r in rows: print(r['id'],r['en'],'name',r['name_both'],r['name_ids'],'adj',r['adj_both'],r['adj_ids'],r['adj'])
json.dump({'rows':rows,'votes':V},open('agg.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
