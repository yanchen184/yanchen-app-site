# 重算文章裡的表：python analyze.py （模型一律用 CPU；需要 sentence-transformers）
import json,os,random,re,unicodedata
os.environ.update(CUDA_VISIBLE_DEVICES='-1',USE_TF='0',USE_FLAX='0')
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); load=lambda f:json.load(open(os.path.join(HERE,f),encoding='utf-8'))
D=load('dataset.json'); O=load('calibration.json'); N=len(D); DRAWS=60; AUDIO_T=25
MODELS={'e5-small':('intfloat/multilingual-e5-small','query: '),'MiniLM':('sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2',''),'bge-m3':('BAAI/bge-m3','')}

def norm(s): return ''.join(c for c in unicodedata.normalize('NFKC',s) if unicodedata.category(c)[0] not in 'PSZC')
def lcs(a,b):
    best=0; p=[0]*(len(b)+1)
    for x in a:
        c=[0]*(len(b)+1)
        for j,y in enumerate(b):
            if x==y: c[j+1]=p[j]+1; best=max(best,c[j+1])
        p=c
    return best
def lexical(a,b):
    a,b=norm(a),norm(b); A={a[i:i+2] for i in range(len(a)-1)}; B={b[i:i+2] for i in range(len(b)-1)}
    if not A or not B: return 0.
    l=lcs(a,b); return max(len(A&B)/min(len(A),len(B)),l/min(len(a),len(b)))*(1 if l>=4 else .5)

T=[r['screen'] for r in D]; S={}; TH={'字面比對':.5,'聲音指紋':AUDIO_T}
M=np.zeros((N,N)); A=np.zeros((N,N))
for i in range(N):
    for j in range(i): M[i,j]=M[j,i]=lexical(T[i],T[j])
for i,j,v in load('audio-matches.json')['pairs']: A[i,j]=A[j,i]=v
S['字面比對']=M; S['聲音指紋']=A

def calibrate(E):   # 門檻只在另一批 34 段語料上挑，取配對 F1 最高的那個
    iu=np.triu_indices(len(O),1); s=(E@E.T)[iu]; y=np.array([a['truth']==b['truth']!='-' for a in O for b in O]).reshape(len(O),-1)[iu]
    return max((2*((s>=t)&y).sum()/((s>=t).sum()+y.sum()),t) for t in np.unique(s))[1]
def embed():
    from sentence_transformers import SentenceTransformer
    for k,(m,pre) in MODELS.items():
        e=SentenceTransformer(m,device='cpu'); e.max_seq_length=256; enc=lambda X:e.encode([pre+t for t in X],normalize_embeddings=True,batch_size=16)
        V=enc(T); S[k]=V@V.T; TH[k]=float(calibrate(enc([o['text'] for o in O])))
        S[k+'＋聲音']=S[k]+(A>=AUDIO_T)*2; TH[k+'＋聲音']=TH[k]

same=lambda i,j:D[i]['fam'] is not None and D[i]['fam']==D[j]['fam']
def draw(seed):     # 每個（腳本、頻道、語言）只抽一支，避免同一頻道連發幾十支灌水
    r=random.Random(seed); p={}
    for i in r.sample(range(N),N):
        if D[i]['screen']: p[(D[i]['fam'] or i,D[i]['ch'],D[i]['lang'])]=i
    return sorted(p.values())
def evaluate(M,t):
    acc=[]; H={k:[] for k in (1,3,5)}; X={k:[] for k in (1,3,5)}
    for sd in range(DRAWS):
        I=draw(sd); P=[(i,j) for a,i in enumerate(I) for j in I[a+1:] if D[i]['ch']!=D[j]['ch']]
        y=np.array([same(i,j) for i,j in P]); h=np.array([M[i,j]>=t for i,j in P]); x=np.array([D[i]['lang']!=D[j]['lang'] for i,j in P])
        acc.append([(h&y).sum(),h.sum(),(h&y&~x).sum()/(y&~x).sum(),(h&y&x).sum()/(y&x).sum()])
        for i in I:
            c=[j for j in I if D[j]['ch']!=D[i]['ch']]; pos={j for j in c if same(i,j)}
            if not pos: continue
            o=sorted(c,key=lambda j:-M[i,j])
            for k in H:
                hit=bool(set(o[:k])&pos); H[k].append(hit)
                if all(D[j]['lang']!=D[i]['lang'] for j in pos): X[k].append(hit)
    a=np.array(acc); f=lambda v:round(float(np.mean(v)),3)
    return dict(threshold=round(float(t),3),precision=round(float(a[:,0].sum()/a[:,1].sum()),3),recall_same_lang=f(a[:,2]),recall_cross_lang=f(a[:,3]),top={k:f(v) for k,v in H.items()},top_cross_only={k:f(v) for k,v in X.items()})

if __name__=='__main__':
    embed(); R={k:evaluate(S[k],TH[k]) for k in S}
    json.dump(R,open(os.path.join(HERE,'results.json'),'w',encoding='utf-8',newline='\n'),ensure_ascii=False,indent=1)
    for k,v in R.items(): print(k,v['threshold'],v['precision'],v['recall_same_lang'],v['recall_cross_lang'],*v['top'].values(),*v['top_cross_only'].values())
