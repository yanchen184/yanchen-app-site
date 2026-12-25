"""彙整 build.json、measure/、judge/ 成 results.json 並印出統計。"""
import json,statistics as st
from pathlib import Path
H=Path(__file__).parent; B=json.loads((H/'build.json').read_text(encoding='utf-8'))
E=['waves','beam','orbs','gooey','metal','image']; A='APBCDEF'; LIB={'waves':'distortion-waves','beam':'border-beam','orbs':'thinking-orbs','gooey':'liquid-gooey','metal':'metal-fx','image':'img-fx'}
rows=[]
for m in('opus','haiku'):
  for e in E:
    for a in A:
      for r in(1,2,3):
        id=f'{m}-{e}-{a}-{r}'; b=B[id]; x={'id':id,'model':m,'effect':e,'arm':a,'rep':r,'build':b['ok'],'kb':b['kb'],'imports':b['imports'],'official':LIB[e] in b['imports'],'rmSrc':b['rmSrc']}
        f=H/'measure'/f'{id}.json'
        if f.exists():
            d=json.loads(f.read_text(encoding='utf-8')); n,q=d['normal'],d['reduced']; x.update(blank=n['blank'],errs=n['errs'],axe=sorted(set(n.get('axe0',[])+n.get('axe1',[]))),live=n.get('live'),motion=n.get('motion'),rmotion=q.get('motion'),clickErr='clickErr' in n,firstBlockMs=d.get('firstBlockMs'),**d['perf'])
        J={}
        for j in('opus','sonnet'):
            g=H/'judge'/f'{j}-{id}.json'
            if g.exists(): y=json.loads(g.read_text(encoding='utf-8')); J[j]={**y,'hit':all(v for v in y.values() if isinstance(v,bool))}
        x['judge']=J; x['hit']=(len(J)==2 and all(v['hit'] for v in J.values())) if (len(J)==2 or not b['ok']) else None
        rows.append(x)
(H/'results.json').write_text(json.dumps(rows,ensure_ascii=False,indent=0),encoding='utf-8')
if __name__=='__main__':
    ok=[r for r in rows if r['hit'] is not None]; print('judged',len(ok),'/',len(rows))
    t=lambda s:f"{sum(bool(r['hit']) for r in s)}/{len(s)}"
    for m in('opus','haiku'):
        print(m,'all',{a:t([r for r in ok if r['model']==m and r['arm']==a]) for a in A})
        for e in E: print('  ',e,{a:t([r for r in ok if r['model']==m and r['arm']==a and r['effect']==e]) for a in A})
    both=[r for r in rows if len(r['judge'])==2]; print('judge agree',sum(r['judge']['opus']['hit']==r['judge']['sonnet']['hit'] for r in both),len(both))
    print('reduced motion（持續型四效果，一般模式有在動的頁面）')
    c=[r for r in rows if r['effect'] in('beam','orbs','metal','image') and (r.get('motion') or 0)>.01]
    for m in('opus','haiku'):
        for o in(False,True):
            s=[r for r in c if r['model']==m and r['official']==o]; print('  ',m,'official' if o else 'handmade',sum(r['rmotion']<=.2*r['motion'] for r in s),len(s))
    for e in('beam','orbs','metal','image'):
        print('  ',e,{('official' if o else 'hand'):f"{sum(r['rmotion']<=.2*r['motion'] for r in c if r['effect']==e and r['official']==o)}/{sum(r['effect']==e and r['official']==o for r in c)}" for o in(False,True)})
    md=lambda s,k:round(st.median([r[k] for r in s if r.get(k) is not None]),2) if any(r.get(k) is not None for r in s) else None
    for e in E:
        for o in(False,True):
            s=[r for r in rows if r['effect']==e and r['official']==o]
            if s: print(e,'official' if o else 'hand',len(s),{k:md(s,k) for k in('kb','fps','p95ms','busy','cls')},'cls>.1',sum((r.get('cls') or 0)>.1 for r in s),'kb',min(r['kb'] or 0 for r in s),max(r['kb'] or 0 for r in s))
    from collections import Counter
    for m in('opus','haiku'): s=[r for r in rows if r['model']==m]; print(m,'axe',Counter(v for r in s for v in r.get('axe',[])).most_common(6),'clean',sum(r.get('axe')==[] for r in s),'live',{a:f"{sum(bool(r.get('live')) for r in s if r['arm']==a and r['effect'] in('beam','orbs','image'))}/9" for a in A},'err',[(r['id'],r['errs']) for r in s if r.get('errs')][:5],'blank',[r['id'] for r in s if r.get('blank')],'clickErr',[r['id'] for r in s if r.get('clickErr')])
