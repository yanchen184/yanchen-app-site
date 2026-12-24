"""抓字幕 → claude 摘重點（每點附逐字原句與秒數）→ 程式逐條對回字幕。
用法：python playbook.py <影片ID> [...]   需要：youtube-transcript-api、已登入的 Claude Code CLI"""
import json,re,subprocess,sys,os,time
from pathlib import Path
from verify import verify_v1,verify_v2
PROMPT='''以下是影片逐字稿，每行格式 [秒數] 文字。整理出 10 個重點，只能根據逐字稿。
只輸出 JSON：{"points":[{"t":秒數整數,"point":"繁中重點，一句話","quote":"逐字稿原文片段，必須逐字照抄同一行或相鄰行；英文 6～20 個字，中文 8～30 個字"}]}'''
def ask(prompt,body):
    env={k:v for k,v in os.environ.items() if not k.startswith('CLAUDE')}
    r=subprocess.run(['claude','-p',prompt,'--setting-sources','project','--strict-mcp-config','--tools','','--model','opus','--no-session-persistence'],input=body,capture_output=True,text=True,encoding='utf-8',timeout=600,env=env)
    return json.loads(re.search(r'[\[{].*[\]}]',r.stdout,re.S).group())
if __name__=='__main__':
    for v in sys.argv[1:]:
        L=json.loads(Path(f'tr-{v}.json').read_text(encoding='utf8'))['lines']; f=Path(f'pt-{v}.json')
        if not f.exists():
            t=time.time(); d=ask(PROMPT,'\n'.join(f"[{int(l['start'])}] {l['text']}" for l in L)); d['sec']=round(time.time()-t,1); f.write_text(json.dumps(d,ensure_ascii=False,indent=1),encoding='utf8')
        d=json.loads(f.read_text(encoding='utf8')); P=d['points']
        a=[verify_v1(p,L) for p in P]; b=[verify_v2(p,L) for p in P]
        print(v,len(L),'行',d['sec'],'秒 | v1 通過',sum(x['ok'] for x in a),'/',len(P),'| v2 通過',sum(x['ok'] for x in b),'/',len(P),[ (x['why'],round(x['score'],2),p['quote'][:60]) for x,p in zip(b,P) if not x['ok']])
