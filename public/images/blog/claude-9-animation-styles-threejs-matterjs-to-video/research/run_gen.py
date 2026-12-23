import json, subprocess, time, re, sys, os
from concurrent.futures import ThreadPoolExecutor
S=[s['id'] for s in json.load(open('styles.json'))]
jobs=[(s,c,r) for r in (1,2,3) for s in S for c in 'AB']
def run(job):
    s,c,r=job; base=f'gen/{s}.{c}.{r}'
    if os.path.exists(base+'.json'): return
    p=open(f'prompts/{s}.{c}.prompt.md',encoding='utf-8').read()
    t=time.time()
    out=subprocess.run(['claude','-p','--model','claude-opus-5-5','--output-format','json','--tools','','--strict-mcp-config','--disable-slash-commands','--setting-sources','','--system-prompt','You are a helpful assistant.','--no-session-persistence'],input=p,capture_output=True,text=True,encoding='utf-8',timeout=1200)
    dt=time.time()-t
    try: d=json.loads(out.stdout)
    except Exception: d={'raw':out.stdout[-2000:],'err':out.stderr[-2000:]}
    d['wall_s']=dt
    json.dump(d,open(base+'.json','w',encoding='utf-8'),ensure_ascii=False)
    res=d.get('result') or ''
    blocks=re.findall(r'```(?:html)?\s*\n(.*?)```',res,re.S)
    html=max(blocks,key=len) if blocks else (res if '<html' in res.lower() else '')
    open(base+'.html','w',encoding='utf-8').write(html)
    print(base, round(dt), len(html), d.get('total_cost_usd'), flush=True)
with ThreadPoolExecutor(3) as ex: list(ex.map(run,jobs))
