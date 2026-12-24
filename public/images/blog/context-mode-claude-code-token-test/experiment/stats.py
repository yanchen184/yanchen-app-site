import json, statistics as st
rows=[json.loads(l) for l in open('results.jsonl',encoding='utf8')]; T=list(dict.fromkeys(r['task'] for r in rows))
tot=lambda r:r['in']+r['out']+r['cache_read']+r['cache_write']; S={}
for t in T:
    g={a:[r for r in rows if r['task']==t and r['arm']==a] for a in('base','cm')}; m=lambda a,f:st.mean(f(r) for r in g[a])
    b,c=m('base',lambda r:r['cost']),m('cm',lambda r:r['cost']); S[t]=(b,c)
    print(f"{t:8} ${b:.4f}->${c:.4f} {100*(c/b-1):+.1f}% | bytes {m('base',lambda r:r['tool_bytes']):.0f}->{m('cm',lambda r:r['tool_bytes']):.0f} | {m('base',lambda r:r['wall']):.1f}s->{m('cm',lambda r:r['wall']):.1f}s | ok {sum(r['ok'] for r in g['base'])}/{sum(r['ok'] for r in g['cm'])} | costs {[round(r['cost'],3) for r in g['base']]} {[round(r['cost'],3) for r in g['cm']]}")
B,C=sum(x for x,_ in S.values()),sum(x for _,x in S.values()); print('sum',round(B,3),round(C,3),f"{100*(C/B-1):+.1f}%")
