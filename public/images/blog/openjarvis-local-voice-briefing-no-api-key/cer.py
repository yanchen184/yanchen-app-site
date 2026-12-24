"""Whisper large-v3 轉回文字,算每句錯字率。先統一成簡體、阿拉伯數字轉中文、去標點。"""
import json,re,sys
from faster_whisper import WhisperModel
try:
    from opencc import OpenCC; T=OpenCC('t2s').convert
except ImportError:
    import zhconv; T=lambda s:zhconv.convert(s,'zh-cn')
D='零一二三四五六七八九'
def num(m):
    n=int(m[0]); 
    if n>=10000: return num([str(n//10000)])+'万'+(num([str(n%10000)]) if n%10000 else '')
    o='';z=False
    for u,c in((1000,'千'),(100,'百'),(10,'十'),(1,'')):
        q=n//u%10
        if q: o+=('零' if z and o else '')+D[q]+c; z=False
        elif o: z=True
    return re.sub('^一十','十',o) or '零'
def norm(s): return re.sub(r'[\W_]','',re.sub(r'\d+',num,T(s).lower().replace(',',''))).replace('两','二')
def ed(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
m=WhisperModel('large-v3',device='cuda',compute_type='int8_float16'); o=json.load(open('tts_cpu.json',encoding='utf8')); G={}
for r in o['rows']:
    h=''.join(s.text for s in m.transcribe(f"wav/{r['i']:02d}.wav",language='zh',beam_size=5)[0]); a,b=norm(r['text']),norm(h); r.update(heard=h,err=ed(a,b),n=len(a)); g=G.setdefault(r['kind'],[0,0,0]); g[0]+=r['err'];g[1]+=r['n'];g[2]+=r['err']==0
    if r['err']: print(r['kind'],r['err'],r['n'],r['text'],'→',h)
for k,g in G.items(): print(k,'錯字率',round(g[0]/g[1]*100,1),'% 全對',g[2],'/10')
json.dump(o,open('tts_cer.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
