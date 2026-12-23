import json,subprocess,os,pathlib
from concurrent.futures import ThreadPoolExecutor
Q=json.load(open('q.json',encoding='utf-8'));P=json.load(open('prompts.json',encoding='utf-8'))
env=dict(os.environ,CLAUDE_CONFIG_DIR='C:/a9bench/cfg')
jobs=[(q,k,r) for r in range(1,4) for q in Q for k in P]
def go(j):
  q,k,r=j; f=pathlib.Path(f'out2/{q["id"]}.{k}.r{r}.json')
  if f.exists(): return
  from clean import valid
  for att in range(1,5):
   p=subprocess.run(['claude','-p','--model','claude-opus-5-5','--setting-sources','','--tools','','--output-format','stream-json','--verbose','--system-prompt',P[k],q['q']],capture_output=True,text=True,encoding='utf-8',env=env,cwd='C:/a9bench/a96/out2')
   try:
    ev=[json.loads(l) for l in p.stdout.splitlines() if l.strip()]
    blocks=[b for e in ev if e['type']=='assistant' for b in e['message']['content']]
    texts=[b['text'] for b in blocks if b['type']=='text']; res=[e for e in ev if e['type']=='result'][0]
    ans='\n\n'.join(texts)
    if not valid(ans):
      pathlib.Path(f'out2_bad/{f.stem}.retry{att}.json').write_text(json.dumps({'answer':ans},ensure_ascii=False),encoding='utf-8'); print('BAD',f.name,att,flush=True); continue
    f.write_text(json.dumps({'answer':ans,'result_field':res['result'],'blocks':[b['type'] for b in blocks],'usage':res.get('usage'),'cost':res.get('total_cost_usd')},ensure_ascii=False),encoding='utf-8'); print(f.name,len(ans),len(texts),att,flush=True); return
   except Exception: print('ERR',f.name,p.stderr[:300],flush=True)
with ThreadPoolExecutor(6) as ex: list(ex.map(go,jobs))
print('DONE',len(list(pathlib.Path('out2').glob('*.json'))),flush=True)
