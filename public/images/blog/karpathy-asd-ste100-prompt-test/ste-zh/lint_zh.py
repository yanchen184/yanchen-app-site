"""中文受控寫作檢查器：句長、被字句、空泛詞、多重「的」。輸入 markdown 文字。"""
import re,sys,json
VAGUE=['進行','相關','基本上','其實','透過','藉由','一些','某些','相當','非常','大概','可能會','可以考慮','建議您','的部分','方面','有效地','適當','一般來說','總的來說','值得注意的是']
STEP=re.compile(r'^\s*(\d+[.)、]|[-*]\s)')
def strip_md(t):
    t=re.sub(r'```.*?```','',t,flags=re.S)          # 程式碼區塊不計
    t=re.sub(r'`[^`]*`','X',t)                       # 行內程式碼算 1 字
    t=re.sub(r'^\s*\|.*\|\s*$','',t,flags=re.M)     # 表格不計
    t=re.sub(r'^#+\s.*$','',t,flags=re.M)           # 標題不計
    t=re.sub(r'[*_>]','',t)
    return t
def zh_len(s): return len(re.findall(r'[\u4e00-\u9fff]|[A-Za-z0-9]+',s))
def sentences(t):
    out=[]
    for line in strip_md(t).splitlines():
        if not line.strip(): continue
        step=bool(STEP.match(line))
        for s in re.split(r'(?<=[。！？；!?;])',line):
            s=s.strip()
            if zh_len(s)>=4: out.append((s,step))
    return out
def lint(t):
    rows=[]
    for s,step in sentences(t):
        v=[]; n=zh_len(s)
        if n>(25 if step else 35): v.append(f'句長{n}')
        if re.search(r'被[\u4e00-\u9fff]',s) and not re.search(r'被動',s): v.append('被字句')
        v+= [f'空泛:{w}' for w in VAGUE if w in s]
        if s.count('的')>=3: v.append('多重的')
        rows.append({'s':s,'n':n,'step':step,'v':v})
    N=len(rows) or 1
    return {'sent':len(rows),'viol':sum(len(r['v']) for r in rows),'clean':sum(not r['v'] for r in rows)/N,
            'avglen':sum(r['n'] for r in rows)/N,'chars':zh_len(strip_md(t)),'rows':rows}
if __name__=='__main__':
    r=lint(open(sys.argv[1],encoding='utf-8').read())
    print(json.dumps({k:v for k,v in r.items() if k!='rows'},ensure_ascii=False))
    for x in r['rows']:
        if x['v']: print(x['v'],x['s'][:60])
