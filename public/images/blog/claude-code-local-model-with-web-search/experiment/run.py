"""用法: python run.py <model> <qid> <builtin|ddg|ddgup|ddglean|ddgrule> <run#> [port]"""
import json,os,subprocess,sys,time,pathlib,shutil
H=pathlib.Path(__file__).parent
Q={'boot':'Spring Boot 4.0.0 正式版是哪一天發布的？','py':'Python 3.14.0 正式版是哪一天發布的？','cup':'2026 年 FIFA 世界盃男子足球賽冠軍是哪一隊？決賽比數是多少？'}
model,q,mode,n=sys.argv[1:5]; port=sys.argv[5] if len(sys.argv)>5 else '11435'
name=f"{model.replace(':','-').replace('/','-')}_{q}_{mode}_{n}"
work=H.parent/'lab-work'/name; work.mkdir(parents=True,exist_ok=True)
env={k:v for k,v in os.environ.items() if not k.startswith(('CLAUDE','ANTHROPIC'))}
env.update(ANTHROPIC_BASE_URL=f'http://127.0.0.1:{port}',ANTHROPIC_AUTH_TOKEN='ollama',ANTHROPIC_API_KEY='',
  CLAUDE_CONFIG_DIR=str(H/'cfg'),CLAUDE_CODE_ATTRIBUTION_HEADER='0',CLAUDE_CODE_MAX_CONTEXT_TOKENS='65536',
  ANTHROPIC_DEFAULT_HAIKU_MODEL=model,ANTHROPIC_SMALL_FAST_MODEL=model,
  CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC='1',CLAUDE_STREAM_IDLE_TIMEOUT_MS='900000',CLAUDE_BYTE_STREAM_IDLE_TIMEOUT_MS='900000')
prompt=Q[q]+' 請上網搜尋後回答，並附上你實際查到的來源網址。'
cmd=[shutil.which('claude'),'-p',prompt,'--model',model,'--output-format','stream-json','--verbose','--strict-mcp-config']
if mode in('ddgup','ddglean','ddgrule'): env['ENABLE_TOOL_SEARCH']='false'
if mode in('ddglean','ddgrule'): cmd+=['--tools','Read,Write,Edit']
if mode=='ddgrule': cmd+=['--append-system-prompt','Use the search tool first, then fetch one official page. Answer as soon as one page confirms the fact. Use at most 4 tool calls. Only cite URLs that a tool actually returned.']
if mode.startswith('ddg'): cmd+=['--mcp-config',str(H/'ddg.json'),'--disallowedTools','WebSearch,WebFetch','--allowedTools','mcp__ddg-search__search,mcp__ddg-search__fetch_content']
else: cmd+=['--allowedTools','WebSearch,WebFetch']
for d in('runs','logs'): (H/d).mkdir(exist_ok=True)
t=time.time(); outp=H/'runs'/f'{name}.jsonl'
with open(outp,'w',encoding='utf8') as fo, open(H/'logs'/'stderr.txt','w',encoding='utf8') as fe:
    p=subprocess.Popen(cmd,cwd=work,env=env,stdout=fo,stderr=fe,stdin=subprocess.DEVNULL)
    try: p.wait(300); err=''
    except subprocess.TimeoutExpired:
        subprocess.run(['taskkill','/F','/T','/PID',str(p.pid)],capture_output=True); err='TIMEOUT300'
dt=time.time()-t
out=outp.read_text(encoding='utf8',errors='replace')
tools=[];final=None;usage={}
for l in out.splitlines():
    try:d=json.loads(l)
    except ValueError:continue
    m=d.get('message') or {}; m=m if isinstance(m,dict) else {}
    if d['type']=='assistant':
        for b in m.get('content',[]):
            if b['type']=='tool_use': tools.append((b['name'],json.dumps(b['input'],ensure_ascii=False)[:160]))
    if d['type']=='result': final=d.get('result');usage=d.get('usage',{})
rec=dict(name=name,sec=round(dt),tools=tools,final=final,inp=usage.get('input_tokens'),out=usage.get('output_tokens'),err=err[-300:])
with open(H/'results.jsonl','a',encoding='utf8') as f:f.write(json.dumps(rec,ensure_ascii=False)+'\n')
print(json.dumps(rec,ensure_ascii=False,indent=1))
