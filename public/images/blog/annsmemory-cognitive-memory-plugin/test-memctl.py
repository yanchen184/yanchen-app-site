import json,subprocess,sys,time,shutil
B,M,R=sys.argv[1:4]
shutil.rmtree(R,ignore_errors=True)
C=json.load(open(B+'/notes.json',encoding='utf8'));Q=json.load(open(B+'/queries.json',encoding='utf8'))
base=['--memory-root',R,'--project-slug','demo']
def run(a,i=None): return json.loads(subprocess.run([M,*a],input=i,capture_output=True,text=True).stdout or '{}')
subprocess.run([M,'session-init',*base],capture_output=True)
ids={}
for c in C:
    r=run(['write-node',*base,'--scope','project','--type','semantic','--slug',c['slug'],'--title',c['title'],'--tldr',c['tldr'],'--tags',','.join(c['tags']),'--body-stdin'],c['body']); ids[r.get('node_id')]=c['slug']
print(ids if len(ids)!=12 else 'wrote 12')
out={}
for k,qs in Q.items():
    t1=t3=empty=zero=0; rows=[];s=time.perf_counter()
    for q,want in qs:
        cs=run(['recall',*base,'--query',q,'--top','3']).get('candidates',[])
        got=[ids.get(x['node_id']) for x in cs]
        t1+=got[:1]==[want]; t3+=want in got; empty+=not got; zero+=bool(cs) and cs[0]['score']==0
        rows.append((q,want,got))
    print(k,'top1',t1,'top3',t3,'empty',empty,'allzero',zero,'/',len(qs),'ms/q',round((time.perf_counter()-s)/len(qs)*1000,1)); out[k]=rows
json.dump(out,open(B+'/anns_out.json','w'),ensure_ascii=False,indent=0)
