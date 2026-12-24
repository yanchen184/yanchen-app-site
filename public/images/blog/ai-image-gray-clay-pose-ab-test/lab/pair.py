"""同姿勢、同 seed 兩兩相減：做法 A 減做法 B 的偏移差，附 95% 信賴區間（拔靴法 10000 次）。"""
import json, sys, numpy as np
R={(r['pose'],r['how'],r['seed']):r['err'] for r in json.load(open(sys.argv[1]))}
rng=np.random.default_rng(0)
for a,b in (x.split(',') for x in sys.argv[2:]):
    for ps in (('g1',),('g3',),('g1','g3')):
        d=np.array([R[p,a,s]-R[p,b,s] for p in ps for s in range(1,21)]); m=rng.choice(d,(10000,len(d))).mean(1)
        print(a,'-',b,'+'.join(ps),f"平均差 {d.mean():+.2f}  95%CI {np.percentile(m,2.5):+.2f}..{np.percentile(m,97.5):+.2f}  A 較準 {int((d<0).sum())}/{len(d)}")
