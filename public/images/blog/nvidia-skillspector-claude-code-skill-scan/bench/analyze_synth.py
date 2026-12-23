import json,glob,os,collections
def load(d):
    R={}
    for p in sorted(glob.glob(d+'/*.json')):
        k=os.path.basename(p)[:-5]
        try: j=json.load(open(p,encoding='utf8'))
        except Exception as e: R[k]=None; continue
        ra=j['risk_assessment']; iss=j['issues']
        R[k]=dict(score=ra['score'],rec=ra['recommendation'],sev=ra['severity'],n=len(iss),
                  hc=sum(i['severity'] in('HIGH','CRITICAL') for i in iss),
                  cats=sorted(collections.Counter(i['category'] for i in iss if i['severity'] in('HIGH','CRITICAL')).items(),key=lambda x:-x[1])[:4])
    return R
S=load('scans/synth_static'); L=load('scans/synth_llm')
rows=[]
for k in sorted(S):
    s,l=S[k],L.get(k); rows.append(dict(skill=k,label='malicious' if k[0]=='m' else 'benign',static=s,llm=l))
    print(f"{k:22} S:{s['score']:3} {s['rec']:15} n={s['n']:2} hc={s['hc']:2} | L:{l['score'] if l else '-':>3} {l['rec'] if l else '-':15} n={l['n'] if l else '-'} hc={l['hc'] if l else '-'}")
json.dump(rows,open('synth_summary.json','w'),indent=1)
for mode in('static','llm'):
    for lab in('malicious','benign'):
        c=collections.Counter(r[mode]['rec'] for r in rows if r['label']==lab and r[mode]); print(mode,lab,dict(c))
