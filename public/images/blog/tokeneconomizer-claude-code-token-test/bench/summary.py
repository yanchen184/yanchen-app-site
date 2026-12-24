"""usage: python summary.py: mean cost/tokens per arm with bootstrap 95% CI versus base (i=100 is warm-up)"""
import json, random, statistics as st
random.seed(1); ARMS=('base','te','cm','both'); T=('code','log','noisy')
R={a:[x for x in map(json.loads,open(f'res_{a}.jsonl')) if x['task'] in T and x['i']>100] for a in ARMS}
tok=lambda x:x['in']+x['cw']+x['cr']+x['out']
def ci(b,a,f):
    d=[]
    for _ in range(5000): d.append(st.mean(random.choices(a,k=len(a)))/st.mean(random.choices(b,k=len(b)))-1)
    d.sort(); return f'{(st.mean(a)/st.mean(b)-1)*100:+.1f}% [{d[125]*100:+.1f}, {d[4874]*100:+.1f}]'
for t in T+('all',):
    g={a:[x for x in R[a] if t=='all' or x['task']==t] for a in ARMS}
    for a in ARMS:
        r=g[a]; m=lambda k:st.mean(x[k] for x in r)
        print(f"{t:6}{a:5} n={len(r)} ok={sum(x['ok'] for x in r)}/{sum(x['of'] for x in r)} cost ${m('cost'):.4f} {ci([x['cost'] for x in g['base']],[x['cost'] for x in r],0):28} tok {st.mean(map(tok,r)):8.0f} {ci(list(map(tok,g['base'])),list(map(tok,r)),0):28} turns {m('turns'):.1f} sec {m('sec'):.0f} cw {m('cw'):.0f} out {m('out'):.0f}")
for a in ('te','both'):
    l=[json.loads(x) for x in open(f'res_{a}.jsonl')]; l=[x for x in l if x['task']=='learn']; print(a,'learning sessions',len(l),'cost $%.3f'%sum(x['cost'] for x in l))
