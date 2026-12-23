"""對照：同一批圖，只換存檔品質，看 ELA 的 AUC 怎麼跟著跑；加上拼貼偵測。"""
import json,sys,numpy as np
from ela_stats import *
from concurrent.futures import ProcessPoolExecutor
def one2(a):
    f,l=a; n=fit(Image.open(f).convert('RGB'),1080); return l,{q:float(ela(jpg(n,q) if q else n).mean()) for q in(0,95,90,85,75)}
def splice(a):
    i,f,g=a; rng=np.random.default_rng(i); A=fit(Image.open(f).convert('RGB'),1080); B=fit(Image.open(g).convert('RGB'),1080)
    out={}
    s=256; x=int(rng.integers(1,(A.width-s)//16))*16; y=int(rng.integers(1,(A.height-s)//16))*16; bx=(B.width-s)//2; by=(B.height-s)//2
    for name,qa,qb in(('底圖 q75＋貼上未壓縮',75,0),('底圖 q75＋貼上 q75（格線對齊）',75,75),('底圖 q95＋貼上 q75',95,75)):
        base=jpg(A,qa); pb=(jpg(B,qb) if qb else B); bx16,by16=bx//16*16,by//16*16; base.paste(pb.crop((bx16,by16,bx16+s,by16+s)),(x,y))
        for post,im in(('直接存 PNG',base),('再存 JPEG q95',jpg(base,95)),('再存 JPEG q75',jpg(base,75)),('縮成 720 再存 q75',jpg(fit(base,720),75))):
            e=ela(im); k=im.width/base.width; h,w=[v//16 for v in e.shape]; b=e[:h*16,:w*16].reshape(h,16,w,16).mean((1,3))
            yy,xx=np.mgrid[:h,:w]*16+8; m=(xx/k>=x)&(xx/k<x+s)&(yy/k>=y)&(yy/k<y+s); out[name+'|'+post]=auc(b[m],b[~m])
    return out
if __name__=='__main__':
    R=json.load(open('samples.json',encoding='utf-8'))
    fk=[r['file'] for r in R if r['label']=='fake' and r['idx'] in FAKE]; rl=[r['file'] for r in R if r['label']=='real' and r['idx'] not in DROP][:40]
    with ProcessPoolExecutor(6) as ex:
        O=list(ex.map(one2,[(f,0) for f in rl]+[(f,1) for f in fk])); S=list(ex.map(splice,[(i,rl[i],rl[(i+7)%40]) for i in range(40)]))
    H=[]
    for qr in(95,90,75):
        for qa in(95,90,75):
            H.append(dict(real_q=qr,ai_q=qa,auc=round(auc([o[1][qa] for o in O if o[0]],[o[1][qr] for o in O if not o[0]]),3))); print(H[-1])
    med={q:[round(float(np.median([o[1][q] for o in O if o[0]==l])),2) for l in(0,1)] for q in(0,95,90,85,75)}; print(med)
    P={k:dict(median_auc=round(float(np.median([s[k] for s in S])),3),found=sum(max(s[k],1-s[k])>=.9 for s in S)) for k in S[0]}
    for k,v in P.items(): print(k,v)
    json.dump(dict(history=H,median_real_ai=med,splice=P,n=40),open('ela-history.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
