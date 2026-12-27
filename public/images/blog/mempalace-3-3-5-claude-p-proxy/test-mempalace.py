import json,sys,time
from mempalace.searcher import search_memories
p=sys.argv[1];Q=json.load(open('queries.json',encoding='utf8'));out={}
search_memories('warm up',p,n_results=3)
for k,qs in Q.items():
    t1=t3=0;rows=[];s=time.perf_counter()
    for q,w in qs:
        r=search_memories(q,p,n_results=3); g=[(x.get('source_file') or '').replace('\\','/').split('/')[-1][:-3] for x in r.get('results',[])]
        t1+=g[:1]==[w];t3+=w in g;rows.append((q,w,g))
    print(k,'top1',t1,'top3',t3,'/',len(qs),'ms/q',round((time.perf_counter()-s)/len(qs)*1000)); out[k]=rows
json.dump(out,open(sys.argv[2],'w',encoding='utf8'),ensure_ascii=False)
