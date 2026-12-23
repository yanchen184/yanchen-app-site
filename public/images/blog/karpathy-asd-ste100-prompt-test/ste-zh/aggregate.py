import json,pathlib,csv,statistics as st
from lint_zh import lint
from clean import clean
Q={q['id']:q for q in json.load(open('q.json',encoding='utf-8'))}
rows=[]
for f in sorted(pathlib.Path('out2').glob('*.r?.json')):
  qid,k,r=f.name.split('.')[:3]; a=json.loads(f.read_text(encoding='utf-8'))
  L=lint(clean(a['answer'])); jf=pathlib.Path('judge2')/f.name
  j=json.loads(jf.read_text(encoding='utf-8')) if jf.exists() else None
  rows.append(dict(q=qid,cond=k,run=r,chars=L['chars'],sent=L['sent'],viol=L['viol'],clean=round(L['clean'],3),avglen=round(L['avglen'],1),
    cover=round(sum(j['keys'])/len(j['keys']),3) if j else '',ease=j['ease'] if j else '',error=j['error'] if j else '',out_tok=a['usage']['output_tokens']))
with open('results.csv','w',newline='',encoding='utf-8') as fp:
  w=csv.DictWriter(fp,fieldnames=rows[0].keys()); w.writeheader(); w.writerows(rows)
print('cond n chars viol(sd) per100 clean avglen cover ease errors')
for k in 'ABCD':
  R=[x for x in rows if x['cond']==k]; m=lambda c:st.mean(x[c] for x in R if x[c]!='')
  v=[x['viol'] for x in R]
  print(k,len(R),round(m('chars')),f"{st.mean(v):.1f}({st.stdev(v):.1f})",round(sum(v)/sum(x['chars'] for x in R)*100,2),f"{m('clean'):.0%}",round(m('avglen'),1),f"{m('cover'):.0%}",round(m('ease'),2),sum(1 for x in R if x['error']))
for q in Q:
  print(q,' '.join(f"{k}:{st.mean(x['viol'] for x in rows if x['q']==q and x['cond']==k):.1f}" for k in 'ABCD'))
