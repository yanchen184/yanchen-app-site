import json,re,glob,difflib,statistics as st
from pathlib import Path
from opencc import OpenCC
R=Path(__file__).parent; cc=OpenCC('s2tw'); norm=lambda s: re.sub(r'[^\w]','',cc.convert(s)).lower()
def ed(a,b):
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p,d[0]=d[0],i
        for j,y in enumerate(b,1): p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1]
ov=lambda a,b,ks: sum(max(0,min(b,y)-max(a,x)) for x,y in ks)
rows=[]
for f in sorted((R/'takes').glob('*.json')):
    m=json.loads(f.read_text('utf8')); n=m['name']; it=m['items']; sp=[i for i in it if i['kind']=='speech']
    ideal=sum(i['end']-i['start']+.2 for i in sp)
    cand={}
    v=json.loads((R/f'out/ae-{n}.v1').read_text('utf8')); fps=eval(v['timebase'])
    cand['auto-editor']=([(a/fps,b/fps) for a,b,s in v['chunks'] if s<100],None,None)
    for p in sorted((R/'out'/n).glob('cut-*.json')):
        c=json.loads(p.read_text('utf8')); cand[p.stem[4:]]=([(k['a'],k['b']) for k in c['kept']],''.join(k['text'] for k in c['kept']),c['claude'])
    for k,(ks,txt,u) in cand.items():
        keep=sum(ov(i['start'],i['end'],ks) for i in sp)/sum(i['end']-i['start'] for i in sp)
        bad={q:[sum(ov(i['start'],i['end'],ks)<.15*(i['end']-i['start']) for i in it if i['kind']==q),sum(i['kind']==q for i in it)] for q in('filler','retake')}
        # 剩餘停頓：保留區間裡連續超過 0.5 秒不是任何語音
        pause=0
        for a,b in ks:
            edges=sorted((max(a,i['start']),min(b,i['end'])) for i in it if i['end']>a and i['start']<b); t=a
            for x,y in edges+[(b,b)]:
                pause+=x-t>.5; t=max(t,y)
        ref=norm(''.join(i['text'] for i in sp)); cer=round(100*ed(ref,norm(txt))/len(ref),1) if txt else None
        rows.append(dict(take=n,method=k,before=round(m['duration'],1),after=round(sum(b-a for a,b in ks),1),ideal=round(ideal,1),speech_kept=round(100*keep,1),filler=bad['filler'],retake=bad['retake'],pause=pause,cer=cer,usage=u))
(R/'result.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1),'utf8')
for r in rows: print(r['take'],r['method'],r['before'],r['after'],r['ideal'],r['speech_kept'],r['filler'],r['retake'],r['pause'],r['cer'],r['usage'] or '')
