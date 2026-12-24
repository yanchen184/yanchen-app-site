"""同一份 Hacker News 前 5 名資料,各模型在 CPU 與顯示卡上寫中文晨報。量首字延遲、速度、記憶體,並核對稿子裡的數字。"""
import json,re,sys,time,urllib.request as U,subprocess
from pathlib import Path
H='http://127.0.0.1:11434'
def post(p,b): return U.urlopen(U.Request(H+p,json.dumps(b).encode(),{'content-type':'application/json'}),timeout=600)
g=lambda u:json.load(U.urlopen(u,timeout=30))
f=Path('hn.json')
if not f.exists():
    out=[]
    for i in g('https://hacker-news.firebaseio.com/v0/topstories.json')[:5]:
        x=g(f'https://hacker-news.firebaseio.com/v0/item/{i}.json'); out.append(dict(title=x['title'],points=x['score'],comments=x.get('descendants',0)))
    f.write_text(json.dumps(out,ensure_ascii=False,indent=1),encoding='utf8')
D=json.loads(f.read_text(encoding='utf8'))
P='你是晨報主播。把下面 5 則 Hacker News 熱門討論寫成一段給人聽的繁體中文晨報,每則都要說出主題、分數和留言數,依照原本順序,不要加評論,不要用條列符號。\n\n'+'\n'.join(f"{i+1}. {d['title']}|{d['points']} 分|{d['comments']} 則留言" for i,d in enumerate(D))
def mem():
    r=subprocess.run(['powershell','-NoProfile','-c',"(Get-Process ollama*,llama* -EA SilentlyContinue | Measure-Object PrivateMemorySize64 -Sum).Sum/1GB"],capture_output=True,text=True).stdout
    v=subprocess.run(['nvidia-smi','--query-gpu=memory.used','--format=csv,noheader,nounits'],capture_output=True,text=True).stdout
    return round(float(r),2),round(int(v)/1024,2)
R=[]
for m in sys.argv[1:]:
    for dev in ('gpu','cpu'):
        base=mem()
        for n in range(4):
            opt=dict(temperature=0.3,seed=n+1,num_predict=900,num_ctx=4096); 
            if dev=='cpu': opt['num_gpu']=0
            b=dict(model=m,prompt=P,stream=True,options=opt,keep_alive='5m'); 
            if m.startswith('qwen3'): b['think']=False
            t=time.time(); first=None; txt=''
            for l in post('/api/generate',b):
                j=json.loads(l); txt+=j.get('response','')
                if first is None and j.get('response'): first=time.time()-t
            tot=time.time()-t; nums=set(re.findall(r'\d+',txt.replace(',','')))
            ok=sum((str(d['points']) in nums)+(str(d['comments']) in nums) for d in D)
            r=dict(model=m,dev=dev,run=n,ttft=round(first or 0,2),total=round(tot,2),load=round(j.get('load_duration',0)/1e9,2),tok=j.get('eval_count'),tps=round(j.get('eval_count',0)/max(j.get('eval_duration',1)/1e9,1e-6),1),nums_ok=ok,text=txt)
            if n==0: a=mem(); r['ram']=round(a[0]-base[0],2); r['vram']=round(a[1]-base[1],2)
            R.append(r); print(m,dev,n,r['ttft'],r['total'],r['tps'],f'{ok}/10',r.get('ram'),r.get('vram'),flush=True)
        post('/api/generate',dict(model=m,keep_alive=0)).read(); time.sleep(3)
json.dump(R,open('llm.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
