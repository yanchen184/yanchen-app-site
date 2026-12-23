import json,glob
for i in (1,2,3):
    fs=glob.glob(f'work/cf-{i}/audit/**/raw/*.jsonl',recursive=True); t=0; by={}
    for f in fs:
        for l in open(f,encoding='utf8'):
            try:d=json.loads(l)
            except Exception: continue
            if isinstance(d,dict) and d.get('type')=='result':
                c=d.get('total_cost_usd') or 0; t+=c; k=f.replace('\\','/').split('/')[3]; by[k]=[by.get(k,[0,0])[0]+1,round(by.get(k,[0,0])[1]+c,2)]
    print(i,round(t,2),len(fs),by)
