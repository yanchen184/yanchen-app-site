"""ELA 特徵能不能分真實照片與 AI 圖。輸入 samples.json（OpenFake test split）。"""
import json,io,sys,numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
FAKE=[2757,1193,1913,5102,91,3856,4025,3671,1571,363,1508,5522,4246,5831,6988,1464,1992,3804,453,2073,4355,5750,174,3708,169,3651,111,817,6293,2325,2524,3482,1120,4414,1907,3168,4471,5296,583,6800]
DROP={1615,2111,6813,439}
def jpg(im,q): b=io.BytesIO(); im.save(b,'JPEG',quality=q); b.seek(0); return Image.open(b).convert('RGB')
def fit(im,n): 
    s=n/max(im.size); return im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
def ela(im,q=75): return np.abs(np.asarray(im,np.int16)-np.asarray(jpg(im,q),np.int16)).max(2).astype(np.float32)
def feats(im):
    e=ela(im); h,w=[x//16*16 for x in e.shape]; b=e[:h,:w].reshape(h//16,16,w//16,16).mean((1,3))
    g=np.asarray(im.convert('L'),np.float32); gx=np.abs(np.diff(g,axis=1)).mean()+np.abs(np.diff(g,axis=0)).mean()
    return dict(ela_mean=float(e.mean()),ela_std=float(e.std()),block_cv=float(b.std()/(b.mean()+1e-6)),p99=float(np.percentile(e,99)),ela_per_detail=float(e.mean()/(gx+1e-6)),detail=float(gx))
def one(a):
    f,lab=a; im=Image.open(f).convert('RGB'); n=fit(im,1080)
    return lab,{'原檔直接算':feats(im),'同尺寸 q90':feats(jpg(n,90)),'再壓一次 q75':feats(jpg(fit(jpg(n,90),1000),75))}
def auc(p,n): p,n=np.array(p)[:,None],np.array(n)[None]; return float((p>n).mean()+.5*(p==n).mean())
def loo(x,y):
    x,y=np.array(x),np.array(y); ok=0
    for i in range(len(x)):
        m=np.arange(len(x))!=i; X,Y=x[m],y[m]; best=(0,0,1)
        for t in np.unique(X):
            for s in(1,-1):
                a=((s*(X-t)>=0)==Y).mean()
                if a>best[0]: best=(a,t,s)
        ok+=((best[2]*(x[i]-best[1])>=0)==y[i])
    return ok/len(x)
if __name__=='__main__':
    R=json.load(open('samples.json',encoding='utf-8'))
    fk=[r for r in R if r['label']=='fake' and r['idx'] in FAKE]; rl=[r for r in R if r['label']=='real' and r['idx'] not in DROP][:40]
    with ProcessPoolExecutor(6) as ex: O=list(ex.map(one,[(r['file'],r['label']) for r in rl+fk]))
    out={'n_real':len(rl),'n_ai':len(fk),'cond':{}}; print(len(rl),len(fk))
    rng=np.random.default_rng(0)
    for c in O[0][1]:
        out['cond'][c]={}
        for k in O[0][1][c]:
            p=[o[1][c][k] for o in O if o[0]=='fake']; n=[o[1][c][k] for o in O if o[0]=='real']
            bs=[auc(rng.choice(p,len(p)),rng.choice(n,len(n))) for _ in range(500)]
            out['cond'][c][k]=dict(auc=round(auc(p,n),3),ci=[round(float(v),3) for v in np.percentile(bs,[2.5,97.5])],loo_acc=round(loo(p+n,[True]*len(p)+[False]*len(n)),3),ai_median=round(float(np.median(p)),3),real_median=round(float(np.median(n)),3))
            print(c,k,out['cond'][c][k])
    json.dump(out,open('ela-stats.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
