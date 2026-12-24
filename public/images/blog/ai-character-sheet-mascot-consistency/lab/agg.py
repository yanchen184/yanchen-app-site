import json,glob,statistics as st,numpy as np
from PIL import Image
from skimage.color import rgb2lab,deltaE_ciede2000
S={f"{x['id']:03d}":x for x in json.load(open('sample.json',encoding='utf8'))}
R=[r for f in sorted(glob.glob('j[0-9]*.json')) for r in json.load(open(f,encoding='utf8'))]
T=rgb2lab(np.array([[[0xFA,0xC3,0x2A]]],dtype=np.uint8))[0,0]
out={}
for g in('before','after'):
    rs=[r for r in R if S[str(r['id']).zfill(3)]['group']==g]; p=[r for r in rs if r['present']]
    o={'n':len(rs),'present':len(p)}
    for k in('hair','scarf','top','pants','boots','chibi','anatomy'):
        v=[r[k] for r in p if r[k] is not None]; o[k]=f'{sum(v)}/{len(v)}'
    keys=('hair','scarf','top','pants','boots')
    o['all5']=f"{sum(all(r[k] is not False for k in keys) for r in p)}/{len(p)}"
    cs=[]
    for r in p:
        if not r['scarf_bbox'] or not r['scarf']: continue
        im=Image.open(f"img/{str(r['id']).zfill(3)}.png").convert('RGB'); w,h=im.size; x0,y0,x1,y1=r['scarf_bbox']
        a=np.asarray(im.crop((int(x0*w),int(y0*h),max(int(x1*w),int(x0*w)+4),max(int(y1*h),int(y0*h)+4))));lab=rgb2lab(a).reshape(-1,3)
        C=np.hypot(lab[:,1],lab[:,2]);H=np.degrees(np.arctan2(lab[:,2],lab[:,1]))
        m=(C>30)&(H>55)&(H<105)
        if m.sum()<30: continue
        c=np.median(lab[m],0); cs.append((float(deltaE_ciede2000(c,T)),float(np.median(H[m])),c.tolist(),r['id']))
    cen=np.median([c[2] for c in cs],0)
    o['scarf_n']=len(cs); o['dE_target_median']=round(st.median(c[0] for c in cs),1)
    d=[float(deltaE_ciede2000(np.array(c[2]),cen)) for c in cs]; o['dE_spread_median']=round(st.median(d),1);o['dE_spread_p90']=round(float(np.percentile(d,90)),1)
    o['center_lab']=[round(float(x),1) for x in cen]
    out[g]=o
    o['fails']={k:[r['id'] for r in p if r[k] is False] for k in keys+('anatomy',)}
json.dump(out,open('agg.json','w'),indent=1)
for g in out: print(g,json.dumps(out[g]))
