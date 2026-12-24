import subprocess,os,base64,json,sys,time,concurrent.futures as cf
from PIL import Image; import numpy as np
AJ=open(os.path.expanduser('~/.agents/skills/app-screenshots/references/annotate.js'),encoding='utf8').read()
ITEMS=[{"sel":"#f","label":"查詢表單","type":"box"},{"sel":"#b","label":"按這裡送出","type":"click"}]
JS=AJ+'\nannotateMulti(%s);'%json.dumps(ITEMS,ensure_ascii=False)
B64=base64.b64encode(JS.encode()).decode()
CH='C:/Users/user/AppData/Local/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-win64/chrome-headless-shell.exe'
def ab(v,s,*a,inp=None):
    env=dict(os.environ,AGENT_BROWSER_SESSION=s,AGENT_BROWSER_EXECUTABLE_PATH=CH)
    f=f'log/{s}.txt'; os.makedirs('log',exist_ok=True)
    with open(f,'wb') as o:
        p=subprocess.Popen([os.path.abspath(f'v{v}/node_modules/agent-browser/bin/agent-browser-win32-x64.exe'),*a],stdout=o,stderr=o,stdin=subprocess.PIPE if inp else subprocess.DEVNULL,env=env)
        if inp: p.stdin.write(inp.encode()); p.stdin.close()
        try: p.wait(25)
        except subprocess.TimeoutExpired: p.kill(); return 'TIMEOUT'
    return open(f,encoding='utf8',errors='replace').read().strip()
def red(p):
    if not os.path.exists(p): return -1
    a=np.asarray(Image.open(p).convert('RGB')).astype(int); return int(((a[...,0]>200)&(a[...,1]<110)&(a[...,2]<110)).sum())
def trial(v,mode,i,url='http://127.0.0.1:8931/page.html'):
    s=f'b7{mode}{v.replace(".","")}{i}'; out=os.path.abspath(f'shot-{v}-{mode}-{i}.png'); t=time.time(); log=[]
    if os.path.exists(out): os.remove(out)
    if mode=='batch':
        log.append(ab(v,s,'batch','--bail',f'open {url}',f'eval -b {B64}',f'screenshot {out.replace(chr(92),"/")}')); alive=None
    else:
        log.append(ab(v,s,'open',url))
        log.append(ab(v,s,'eval','--stdin',inp=JS) if mode=='stdin' else ab(v,s,'eval','-b',B64))
        alive=ab(v,s,'eval',"!!document.getElementById('__annotations')")
        log.append(ab(v,s,'screenshot',out))
    dt=time.time()-t
    r=dict(v=v,mode=mode,i=i,red=red(out),alive=alive,sec=round(dt,2),log=[l[-160:] for l in log]); ab(v,s,'close'); return r
if __name__=='__main__':
    B='http://127.0.0.1:8931/'
    jobs=[(v,m,i,'page') for v in('0.27.0','0.31.0','0.45.1') for m in('split','stdin','batch') for i in range(5)]+[('0.45.1',m,i,p) for p in('hydrate','reload') for m in('split','batch') for i in range(5)]
    part=sys.argv[1]; jobs=[j for j in jobs if (j[3]=='page')==(part=='page')]
    R=[]
    for v,m,i,p in jobs:
        r=trial(v,m,f'{p}{i}',B+p+'.html'); r['page']=p; R.append(r)
    json.dump(R,open(f'results-{part}.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
    for k in dict.fromkeys((r['page'],r['v'],r['mode']) for r in R):
        q=[r for r in R if (r['page'],r['v'],r['mode'])==k]; print(*k,'annotated',sum(r['red']>200 for r in q),'/',len(q),'overlay',[r['alive'] for r in q][:2],'avg s',round(sum(r['sec'] for r in q)/len(q),2))
