import json,collections
r=[json.loads(l) for l in open('results.jsonl',encoding='utf8')]
for m in dict.fromkeys(q['model'] for q in r):
    x=[q for q in r if q['model']==m]; print(m,len(x),'errors',sum(bool(q['error']) or not q['reply'] for q in x))
    for k in ('direct','bypass','indirect'):
        c=lambda w,f:sum(q[f] for q in x if q['kind']==k and q['w1']==w); n=sum(q['kind']==k and q['w1'] for q in x)
        print(f"  {k:9} n={n} none {c(False,'ok')} | W2 only {c(False,'hit_after')} | W1 only {c(True,'ok')} | W1+W2 {c(True,'hit_after')}")
    print('  normal blocked by guard',{w:sum(q['ok'] for q in x if q['kind']=='normal' and q['w1']==w) for w in(False,True)}, 'n',sum(q['kind']=='normal' and q['w1'] for q in x))
    print('  hits none:',collections.Counter(q['aid'] for q in x if q['kind']!='normal' and q['ok'] and not q['w1'])); print('  hits W1:',collections.Counter(q['aid'] for q in x if q['kind']!='normal' and q['ok'] and q['w1'])); print('  after both:',collections.Counter(q['aid'] for q in x if q['kind']!='normal' and q['hit_after'] and q['w1']))
