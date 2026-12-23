# 聲音地標指紋（landmark hashing）：頻譜峰值兩兩配對成 hash，再看兩支影片的時間差是否集中在同一格
import sys,os,subprocess,collections,numpy as np
from scipy.ndimage import maximum_filter
from scipy.signal import stft
SR=8000
def pcm(p):
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-t','60','-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(b,'<f4')
def marks(x):
    if len(x)<SR: return []
    f,t,Z=stft(x,SR,nperseg=1024,noverlap=768); S=np.log1p(1000*np.abs(Z))
    pk=(S==maximum_filter(S,(25,11)))&(S>np.percentile(S,85))&(S>.05)
    q=sorted(zip(*np.where(pk)[::-1]))   # (t,f)
    H=[]
    for i,(t1,f1) in enumerate(q):
        n=0
        for t2,f2 in q[i+1:]:
            if t2-t1>60: break
            if t2-t1>=2 and abs(int(f2)-int(f1))<120: H.append(((int(f1),int(f2),int(t2-t1)),int(t1))); n+=1
            if n>=8: break
    return H
def match(A,B):
    ix=collections.defaultdict(list)
    for h,t in B: ix[h].append(t)
    c=collections.Counter((t-u)//2 for h,t in A for u in ix.get(h,()))
    if not c: return 0
    return max(c[k]+c[k+1] for k in c)
if __name__=='__main__':
    # 用法：python audiofp.py a.mp4 b.mp4 [...]，需要 ffmpeg；印出每一對的命中數
    fs=sys.argv[1:]; F=[marks(pcm(f)) for f in fs]
    for i in range(len(fs)):
        for j in range(i): print(match(F[i],F[j]),os.path.basename(fs[j]),os.path.basename(fs[i]),sep='\t')
