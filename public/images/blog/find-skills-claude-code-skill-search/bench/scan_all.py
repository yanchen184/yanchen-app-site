import json,subprocess,sys,os,time
from concurrent.futures import ThreadPoolExecutor
items=json.load(open(sys.argv[1])); outdir=sys.argv[2]; os.makedirs(outdir,exist_ok=True)
def run(x):
    key=x['key']; o=os.path.join(outdir,key+'.json')
    if os.path.exists(o) and os.path.getsize(o)>100: return key,'cached'
    t=time.time()
    try:
        r=subprocess.run(['skillspector','scan',x['path'],'--no-llm','-f','json'],capture_output=True,timeout=300)
        open(o,'wb').write(r.stdout); st=f'rc={r.returncode}'
    except subprocess.TimeoutExpired: st='timeout'
    except Exception as e: st='err:'+repr(e)[:80]
    open(os.path.join(outdir,key+'.meta'),'w').write(json.dumps({'status':st,'sec':round(time.time()-t,1)}))
    return key,st
with ThreadPoolExecutor(4) as ex:
    for k,s in ex.map(run,items): print(k,s,flush=True)
