"""把 AI 附的原句對回字幕。verify_v1 是 2026-10 的寫法，verify_v2 是修正版。"""
import re,unicodedata
from difflib import SequenceMatcher
WINDOW=90
def norm1(s): return re.sub(r'[^a-z0-9 ]','',s.lower())
def verify_v1(step,lines,th=0.6):
    q=norm1(step.get('quote','')); best=0.0
    for i,l in enumerate(lines):
        if abs(l['start']-step['t'])>WINDOW: continue
        c=norm1(' '.join(x['text'] for x in lines[i:i+3]))
        if q in c: return dict(ok=True,score=1.0,why='')
        m=SequenceMatcher(None,q,c).find_longest_match(0,len(q),0,len(c)); best=max(best,m.size/max(len(q),1))
    return dict(ok=best>=th,score=best,why='' if best>=th else 'low')
def norm2(s):
    """NFKC、小寫，保留所有語言的字母與數字，去掉空白與標點（1,200 → 1200）。"""
    return ''.join(c for c in unicodedata.normalize('NFKC',s).lower() if c.isalnum())
def verify_v2(step,lines,window=WINDOW,span=6):
    q=norm2(step.get('quote',''))
    cjk=sum('\u3400'<=c<='\u9fff' for c in q)
    if len(q)<(6 if cjk*2>len(q) else 15): return dict(ok=False,score=0.0,why='引文太短或是空的')
    near=[i for i,l in enumerate(lines) if abs(l['start']-step['t'])<=window]
    if not near: return dict(ok=False,score=0.0,why='秒數不在影片內')
    text=norm2(' '.join(l['text'] for l in lines[near[0]:near[-1]+span]))
    if q in text: return dict(ok=True,score=1.0,why='')
    m=SequenceMatcher(None,q,text,autojunk=False).find_longest_match(0,len(q),0,len(text))
    return dict(ok=False,score=m.size/len(q),why='不是逐字原文')
