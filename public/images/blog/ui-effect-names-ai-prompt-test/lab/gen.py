"""用 Claude CLI 依七種說法產生頁面。用法：python gen.py <model> <reps> <workers>。已有結果的會跳過。"""
import json,re,subprocess,sys,shutil,tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
H=Path(__file__).parent; S=json.loads((H/'prompts.json').read_text(encoding='utf-8'))
model,reps,workers=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); short=model.split('-')[1]
CL=shutil.which('claude'); (H/'gen').mkdir(exist_ok=True)
def prompt(e,a):
    x=S['effects'][e]; line=S['A'] if a=='A' else x['E' if a in 'FX' else a]
    if a in 'EX': line+='\n\n'+(H/'copy-prompts'/f'{e}.md').read_text(encoding='utf-8')
    if a=='F': line+='\n\n'+(H/'full-docs'/f'{e}.md').read_text(encoding='utf-8')
    if a=='X': line+='\n\n'+S['fix'][e]
    return x['task']+'\n'+line
def one(j):
    e,a,r=j; out=H/'gen'/f'{short}-{e}-{a}-{r}'
    if out.with_suffix('.jsx').exists(): return
    for _ in range(2):
        try:
            p=subprocess.run([CL,'-p','--model',model,'--safe-mode','--tools','WebFetch','--allowedTools','WebFetch','--no-session-persistence','--system-prompt',S['system'],'--output-format','json'],
              input=prompt(e,a),capture_output=True,text=True,encoding='utf-8',timeout=420,cwd=tempfile.gettempdir())
            d=json.loads(p.stdout); m=[x for x in re.split(r'```\w*[ \t]*\r?\n?',d['result']) if 'export default' in x]
            if m:
                out.with_suffix('.jsx').write_text(max(m,key=len),encoding='utf-8',newline='\n')
                out.with_suffix('.json').write_text(json.dumps({'ms':d['duration_ms'],'turns':d['num_turns'],'cost':d['total_cost_usd'],'out':d['usage']['output_tokens'],'models':list(d['modelUsage'])}),encoding='utf-8')
                out.with_suffix('.raw.md').write_text(d['result'],encoding='utf-8'); print('ok',out.name,d['duration_ms']//1000,d['num_turns'],flush=True); return
            err=d['result'][:200]
        except Exception as x: err=repr(x)[:200]
    print('FAIL',out.name,err,flush=True)
# 第四個參數 fix：只跑「官方指令＋補一句」的小驗證
jobs=[(e,'X',r) for e in S['fix'] for r in range(1,reps+1)] if len(sys.argv)>4 else [(e,a,r) for r in range(1,reps+1) for e in S['effects'] for a in S['arms']]
with ThreadPoolExecutor(workers) as ex: list(ex.map(one,jobs))
