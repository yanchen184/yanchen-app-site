from concurrent.futures import ThreadPoolExecutor
from clean import clean
import json,subprocess,os,pathlib,re,random
Q={q['id']:q for q in json.load(open('q.json',encoding='utf-8'))}
env=dict(os.environ,CLAUDE_CONFIG_DIR='C:/a9bench/cfg')
SYS='你是技術文件審稿人。只輸出一行 JSON，不要其他文字。'
files=sorted(pathlib.Path('out2').glob('*.r?.json')); random.seed(7); random.shuffle(files)
def go(f):
  o=pathlib.Path('judge2')/f.name
  if o.exists(): return
  qid=f.name.split('.')[0]; q=Q[qid]; a=clean(json.loads(f.read_text(encoding='utf-8'))['answer'])
  keys='\n'.join(f'{i+1}. {k}' for i,k in enumerate(q['keys']))
  prompt=f'''問題：{q["q"]}

回答：
<<<
{a}
>>>

要點清單：
{keys}

請評：
- keys：每個要點回答有沒有講到（意思到即可），依序給 1 或 0。
- ease：一位中級工程師照這份回答動手或理解的容易度，1 到 5 分。
- error：回答裡有沒有事實錯誤，有就用一句話寫出來，沒有填空字串。
輸出格式：{{"keys":[...],"ease":n,"error":""}}'''
  p=subprocess.run(['claude','-p','--model','claude-opus-5-5','--setting-sources','','--tools','','--output-format','stream-json','--verbose','--system-prompt',SYS,prompt],capture_output=True,text=True,encoding='utf-8',env=env,cwd='C:/a9bench/a96/out2')
  try:
    r='\n'.join(b['text'] for l in p.stdout.splitlines() if l.strip() for e in [json.loads(l)] if e['type']=='assistant' for b in e['message']['content'] if b['type']=='text'); j=json.loads(re.search(r'\{.*\}',r,re.S).group(0))
    assert len(j['keys'])==len(q['keys']); o.write_text(json.dumps(j,ensure_ascii=False),encoding='utf-8'); print(o.name,j,flush=True)
  except Exception as e: print('ERR',f.name,e,flush=True)

with ThreadPoolExecutor(6) as ex: list(ex.map(go,files))
print('DONE',len(list(pathlib.Path('judge2').glob('*.json'))),flush=True)
