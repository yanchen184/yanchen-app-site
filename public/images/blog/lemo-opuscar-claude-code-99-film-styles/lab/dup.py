import re,glob,os,json,itertools,sys
R='./lemo-opuscar/styles/'
def words(t): return re.findall(r"[a-z0-9]+",t.lower())
D={}
for p in sorted(glob.glob(R+'*/STYLE.md')):
    n=os.path.basename(os.path.dirname(p))
    if n.startswith('_'): continue
    D[n]=open(p,encoding='utf8').read()
def sh(w,k=8): return {tuple(w[i:i+k]) for i in range(len(w)-k+1)}
S={n:sh(words(t)) for n,t in D.items()}
from collections import Counter
c=Counter(g for s in S.values() for g in s)
rows=[]
for n,s in S.items():
    shared=sum(1 for g in s if c[g]>=2)/len(s); rows.append((n,len(words(D[n])),round(shared*100,1)))
pairs=sorted(((len(S[a]&S[b])/min(len(S[a]),len(S[b])),a,b) for a,b in itertools.combinations(S,2)),reverse=True)
wc=sorted(r[1] for r in rows); sc=sorted(r[2] for r in rows)
print('styles',len(rows),'words median',wc[len(wc)//2],wc[0],wc[-1]); print('shared% median',sc[len(sc)//2],'min',sc[0],'max',sc[-1])
print([(round(p*100,1),a,b) for p,a,b in pairs[:8]])
heads=Counter(h.strip() for t in D.values() for h in re.findall(r'^## (.+)$',t,re.M)); print(heads.most_common(12))
json.dump({'styles':[dict(name=n,words=w,shared_pct=s) for n,w,s in rows],'top_pairs':[dict(a=a,b=b,overlap_pct=round(p*100,1)) for p,a,b in pairs[:20]]},open('./dup.json','w'),indent=1)
