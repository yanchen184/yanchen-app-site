import json,subprocess,sys,os,time
from concurrent.futures import ThreadPoolExecutor
items=json.load(open(sys.argv[1])); outdir=sys.argv[2]; os.makedirs(outdir,exist_ok=True)
env=dict(os.environ,SKILLSPECTOR_PROVIDER='claude_cli')
def run(x):
    o=os.path.join(outdir,x['key']+'.json')
    if os.path.exists(o) and os.path.getsize(o)>100: return x['key'],'cached'
    t=time.time()
    try:
        r=subprocess.run(['skillspector','scan',x['path'],'-f','json'],capture_output=True,timeout=900,env=env)
        open(o,'wb').write(r.stdout); st=f'rc={r.returncode}'
    except subprocess.TimeoutExpired: st='timeout'
    open(os.path.join(outdir,x['key']+'.meta'),'w').write(json.dumps({'status':st,'sec':round(time.time()-t,1)}))
    return x['key'],st
with ThreadPoolExecutor(int(sys.argv[3]) if len(sys.argv)>3 else 3) as ex:
    for k,s in ex.map(run,items): print(k,s,flush=True)
