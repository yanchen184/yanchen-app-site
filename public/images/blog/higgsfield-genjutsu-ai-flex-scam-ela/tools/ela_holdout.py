import json,sys
from ela_stats import *
from concurrent.futures import ProcessPoolExecutor
EYE={7,9,10,11,14,15,18,19,20,22,24,25,26,27,30,31,36,39,40,41,42,43,44,50,51,53,55}
def fit_thr(X,Y):
    X,Y=np.array(X),np.array(Y); return max(((((s*(X-t)>=0)==Y).mean()),t,s) for t in np.unique(X) for s in(1,-1))
if __name__=='__main__':
    R=json.load(open('samples.json',encoding='utf-8')); K=json.load(open('samples-holdout.json'))
    tr=[(r['file'],r['label']) for r in R if r['label']=='real' and r['idx'] not in DROP][:40]+[(r['file'],r['label']) for r in R if r['label']=='fake' and r['idx'] in FAKE]
    with ProcessPoolExecutor(6) as ex: A=list(ex.map(one,tr)); B=list(ex.map(one,[(r['file'],r['label']) for r in K]))
    out={}
    for c in A[0][1]:
        for k in A[0][1][c]:
            a,t,s=fit_thr([x[1][c][k] for x in A],[x[0]=='fake' for x in A]); acc=np.mean([(s*(x[1][c][k]-t)>=0)==(x[0]=='fake') for x in B]); u=auc([x[1][c][k] for x in B if x[0]=='fake'],[x[1][c][k] for x in B if x[0]=='real'])
            out[c+'|'+k]=dict(train_acc=round(float(a),3),holdout_correct=int(round(acc*len(B))),holdout_n=len(B),holdout_auc=round(u,3)); print(c,k,out[c+'|'+k])
    w=[(i,r['label'],r['model']) for i,r in enumerate(K) if (i in EYE)!=(r['label']=='fake')]; print('eye wrong',w)
    out['eye']=dict(correct=len(K)-len(w),n=len(K)); json.dump(out,open('ela-holdout.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
