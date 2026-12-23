import subprocess, time, shutil, os, sys, json
res={}
for n in ['ky','hono','vite']:
    d=f'repos/{n}'
    shutil.rmtree(f'{d}/graphify-out', ignore_errors=True); shutil.rmtree(f'{d}/.codegraph', ignore_errors=True)
    t=time.time(); g=subprocess.run([os.path.abspath('.venv/Scripts/graphify.exe'),'update','.'],cwd=d,capture_output=True,text=True,encoding='utf-8',errors='replace'); tg=time.time()-t
    t=time.time(); c=subprocess.run('codegraph init -y',shell=True,cwd=d,capture_output=True,text=True,encoding='utf-8',errors='replace'); tc=time.time()-t
    gj=json.load(open(f'{d}/graphify-out/graph.json',encoding='utf-8'))
    nodes=len(gj.get('nodes',[])); edges=len(gj.get('links',gj.get('edges',[])))
    tokline=[l for l in (g.stdout+g.stderr).splitlines() if 'oken' in l][:2]
    res[n]=dict(graphify_s=round(tg,1),codegraph_s=round(tc,1),g_nodes=nodes,g_edges=edges,g_tok=tokline,cg_tail=(c.stdout+c.stderr).strip().splitlines()[-6:])
    print(n,res[n],flush=True)
json.dump(res,open('build-stats.json','w'),ensure_ascii=False,indent=1)
