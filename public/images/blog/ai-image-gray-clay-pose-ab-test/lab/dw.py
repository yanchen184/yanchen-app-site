"""DWPose (RTMPose-l whole-body, ONNX, CPU) 取 COCO 17 個身體關鍵點。
多個框尺度各跑一次，取信心最高的一次。"""
import numpy as np, cv2, onnxruntime as ort
NAMES=['nose','l_eye','r_eye','l_ear','r_ear','l_sho','r_sho','l_elb','r_elb','l_wri','r_wri','l_hip','r_hip','l_kne','r_kne','l_ank','r_ank']
class DW:
    def __init__(s,p,threads=8):
        o=ort.SessionOptions(); o.intra_op_num_threads=threads; s.s=ort.InferenceSession(p,o,providers=['CPUExecutionProvider'])
    def one(s,im,box):
        W,H=288,384; x0,y0,x1,y1=box; cx,cy=(x0+x1)/2,(y0+y1)/2; w,h=(x1-x0)*1.25,(y1-y0)*1.25
        if w/h>W/H: h=w*H/W
        else: w=h*W/H
        A=np.array([[W/w,0,W/2-cx*W/w],[0,H/h,H/2-cy*H/h]],np.float32)
        c=cv2.warpAffine(im,A,(W,H),flags=cv2.INTER_LINEAR).astype(np.float32)
        c=(c-np.array([123.675,116.28,103.53]))/np.array([58.395,57.12,57.375])
        X,Y=s.s.run(None,{s.s.get_inputs()[0].name:c.transpose(2,0,1)[None].astype(np.float32)})
        X,Y=X[0,:17],Y[0,:17]; k=np.stack([X.argmax(1)/2,Y.argmax(1)/2],1); v=np.minimum(X.max(1),Y.max(1))
        k=(k-A[:,2])/np.array([A[0,0],A[1,1]]); return np.c_[k,v]
    def __call__(s,path,box=None):
        im=cv2.cvtColor(cv2.imread(str(path)),cv2.COLOR_BGR2RGB); h,w=im.shape[:2]
        full=(0,0,w,h); best=s.one(im,box or full)
        for _ in range(2):  # 用抓到的關鍵點縮框再跑，信心較高才採用
            g=best[best[:,2]>.3]
            if len(g)<4: break
            x0,y0=g[:,:2].min(0);x1,y1=g[:,:2].max(0); k=s.one(im,(x0,y0,x1,y1))
            if k[:,2].mean()>best[:,2].mean(): best=k
        r=best.copy(); r[:,:2]/=h; return r
B=[(5,7),(7,9),(6,8),(8,10),(5,6),(5,11),(6,12),(11,12),(11,13),(13,15),(12,14),(14,16),(0,5),(0,6)]
def draw(path,k,size=420,t=.3):
    im=cv2.imread(str(path)); h=im.shape[0]; im=cv2.resize(im,(int(im.shape[1]*size/h),size)); p=(k[:,:2]*size).astype(int)
    for i,(a,b) in enumerate(B):
        if min(k[a,2],k[b,2])>=t: cv2.line(im,tuple(map(int,p[a])),tuple(map(int,p[b])),(0,255-i*15,i*18),3)
    for q,v in zip(p,k[:,2]):
        if v>=t: cv2.circle(im,tuple(map(int,q)),4,(0,0,255),-1)
    return im
SWAPS=[[],[(7,8),(9,10),(5,6)],[(11,12),(13,14),(15,16)],[(1,2),(3,4)]]
def compare(ref,k,t=.3):
    """每組左右（手臂、腿、臉）各試一次標籤對調，取誤差小的：側身時偵測器常把左右標反，畫面上的位置其實是對的。"""
    k=k.copy()
    for pairs in SWAPS[1:]:
        j=[i for p in pairs for i in p if ref[i,2]>=t]
        if not j: continue
        s=k.copy()
        for a,b in pairs: s[[a,b]]=s[[b,a]]
        d=lambda q:np.linalg.norm(ref[j,:2]-q[j,:2],axis=1).sum()
        if d(s)<d(k): k=s
    m=ref[:,2]>=t; e=np.linalg.norm(ref[m,:2]-k[m,:2],axis=1)
    return dict(err=round(float(e.mean())*100,2),pck5=round(float((e<.05).mean()),3),pck10=round(float((e<.1).mean()),3),n=int(m.sum()))
