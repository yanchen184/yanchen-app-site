"""公仔版的形狀修整與手繪上色。座標都是身高正規化成 1、正面朝 +z。"""
import numpy as np, cv2
sm=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
FACE=(-.15,.15,.595,.845)            # 表情面片涵蓋的 x、y 範圍
hexc=lambda h: np.array([int(h[i:i+2],16) for i in (1,3,5)])/255.
C={'scarf':hexc('#FAC32A'),'sweater':hexc('#F2EBDC'),'pants':hexc('#3A332E'),'cuff':hexc('#6B655F'),'boot':hexc('#5A4130'),'sole':hexc('#A5794C'),'sock':hexc('#F4F1EA'),'hair':hexc('#FBF9F4'),'skin':hexc('#FBE6D6'),'ink':hexc('#14110E')}
def reshape(u,cls,M):
    """臉部壓成平順弧面、瀏海往上往外收。位移沿網格抹平，三角形才不會被扯開。"""
    x,y,z=u.T; lim=.128-.95*x**2-.25*np.clip(.70-y,0,1); d=np.zeros_like(u)
    k=(cls=='skin')*sm(.585,.61,y)*(1-sm(.80,.85,y))*(1-sm(.11,.14,np.abs(x)))*(z>.05); d[:,2]=(lim-z)*k
    h=(cls=='hair')*(z>.045)*(1-sm(.80,.88,y))*sm(.60,.66,y)*(1-sm(.15,.19,np.abs(x))); d[:,1]+=.036*h; d[:,0]+=np.sign(x)*.016*h*sm(.03,.07,np.abs(x))
    for _ in range(6): d=.35*d+.65*(M@d)
    u=u+d; k=np.clip(k*1.4,0,1)[:,None]              # 臉上的鼻、嘴摺痕抹掉
    for _ in range(40): u=u*(1-k)+(.4*u+.6*(M@u))*k
    return u
def extra_weight(n,u,cls):
    x,y,z=u.T
    if n=='ahoge': return sm(.915,.95,y)*((np.abs(x)<.12)&(z>-.05))
    tail=(cls=='scarf')&(y<.56)
    if n=='scarf_a': return sm(.54,.43,y)*tail*(x<-.052)
    return sm(.53,.42,y)*tail*(x>=-.052)
def vertex_classes(raw,v,uv,inv,wf,nu):
    """每個頂點一個分類：投票、抹平、小碎塊併入鄰居。回傳分類與抹平後的機率。"""
    from scipy.sparse import coo_matrix, diags
    from scipy.sparse.csgraph import connected_components
    tx=load_tex(raw,1024); q=(uv*1024).astype(int).clip(0,1023); c=classify(tx[q[:,1],q[:,0]][None],v[None])[0]
    names=np.array(sorted(set(c))); H=np.zeros((nu,len(names))); np.add.at(H,(inv,np.searchsorted(names,c)),1); H/=H.sum(1,keepdims=True)
    e=np.r_[wf[:,[0,1]],wf[:,[1,2]],wf[:,[2,0]]]; A=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(nu,nu)).tocsr(); A.data[:]=1
    M=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A; sm_=lambda X,n: [X:=.4*X+.6*(M@X) for _ in range(n)][-1]
    c=sm_(H,5).argmax(1)
    for _ in range(3):                               # 小於 140 點的碎塊換成周圍最多的分類
        E=A.tocoo(); same=c[E.row]==c[E.col]; g=coo_matrix((np.ones(same.sum()),(E.row[same],E.col[same])),(nu,nu)); _,lab=connected_components(g,False); size=np.bincount(lab); small=size[lab]<140
        k=~same&small[E.row]; vote=np.zeros((lab.max()+1,len(names))); np.add.at(vote,(lab[E.row[k]],c[E.col[k]]),1); w=vote[lab]; ok=small&(w.sum(1)>0); c=np.where(ok,w.argmax(1),c)
    return names,names[c],sm_(np.eye(len(names))[c],5),M
def load_tex(raw,S):
    tx=cv2.resize(cv2.imdecode(np.frombuffer(raw,np.uint8),1),(S,S),interpolation=cv2.INTER_AREA)/255.; return np.clip(tx**.6*1.07,0,1)
def rast(uv,f,val,S):
    out=np.zeros((S,S,val.shape[1]),np.float32); m=np.zeros((S,S),bool); P=uv*S-.5
    for t in f:
        p=P[t]; a=np.maximum(np.floor(p.min(0)).astype(int)-1,0); b=np.minimum(np.ceil(p.max(0)).astype(int)+2,S)
        if (b<=a).any(): continue
        X,Y=np.meshgrid(np.arange(a[0],b[0]),np.arange(a[1],b[1])); d=(p[1,1]-p[2,1])*(p[0,0]-p[2,0])+(p[2,0]-p[1,0])*(p[0,1]-p[2,1])
        if abs(d)<1e-9: continue
        w0=((p[1,1]-p[2,1])*(X-p[2,0])+(p[2,0]-p[1,0])*(Y-p[2,1]))/d; w1=((p[2,1]-p[0,1])*(X-p[2,0])+(p[0,0]-p[2,0])*(Y-p[2,1]))/d; w2=1-w0-w1
        i=(w0>-.35)&(w1>-.35)&(w2>-.35)&~(m[a[1]:b[1],a[0]:b[0]]&((w0<0)|(w1<0)|(w2<0)))
        q=val[t]; out[a[1]:b[1],a[0]:b[0]][i]=(w0[...,None]*q[0]+w1[...,None]*q[1]+w2[...,None]*q[2])[i]; m[a[1]:b[1],a[0]:b[0]][i]=True
    return out,m
def classify(tx,P):
    h=cv2.cvtColor(tx.astype(np.float32),cv2.COLOR_BGR2HSV); H,S,V=h[...,0],h[...,1],h[...,2]; x,y,z=P[...,0],P[...,1],P[...,2]; ax=np.abs(x)
    k=np.full(H.shape,'hair ',dtype='U8')
    up=y>.60; arm=(y>.30)&(y<=.62)
    skin=(H<34)&(S>.13)&(V>.5)&~((H>28)&(S>.45)); yellow=(H>28)&(H<62)&(S>.5)
    k[up]='hair'; k[up&skin]='skin'; k[up&(z>.02)&(ax<.13)&(y<.84)&((V<.6))]='skin'
    k[arm]='sweater'; k[(arm|up)&yellow&(y>.33)&(y<.66)]='scarf'; k[arm&skin&(ax>.235)&(S>.2)]='skin'
    k[(y<=.31)&(y>.09)]='pants'; k[(y<=.31)&(y>.09)&(V<.45)&(y<.165)]='cuff'; k[(y<=.13)&(V>.55)]='sock'; k[(y<=.31)&(y>.16)&(V>.6)]='sweater'
    k[y<=.095]='boot'; k[(y<=.095)&(y>.06)&(V>.55)]='sock'; k[y<.014]='sole'
    front=(z>.0)&(ax<.125)&~yellow; k[front&(y>.612)&(y<.675)]='skin'; k[front&(y>.55)&(y<=.612)]='scarf'
    return k
def curvature(u,wf):
    n=np.zeros_like(u); fn=np.cross(u[wf[:,1]]-u[wf[:,0]],u[wf[:,2]]-u[wf[:,0]]); [np.add.at(n,wf[:,q],fn) for q in range(3)]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
    L=np.zeros_like(u); c=np.zeros(len(u)); e=0
    for a,b in ((0,1),(1,2),(2,0)):
        for i,j in ((a,b),(b,a)): np.add.at(L,wf[:,i],u[wf[:,j]]-u[wf[:,i]]); np.add.at(c,wf[:,i],1)
    k=(L/c[:,None]*n).sum(1)
    for _ in range(1):                               # 抹平一圈，線條才連續
        s=np.zeros_like(k); [np.add.at(s,wf[:,i],k[wf[:,j]]) for i in range(3) for j in range(3) if i!=j]; k=.5*k+.5*s/np.maximum(c,1)
    return k,n
def noise(p,fr,seed=0):
    q=p*fr; return (np.sin(q[...,0]*1.7+seed)+np.sin(q[...,1]*2.3+seed*1.3+np.sin(q[...,2]*1.9))+np.sin(q[...,2]*2.1+q[...,0]*.7+seed*2.1))/3
def paint(vc,v,uv,f,u,wf,inv,S=2048):
    k,n=curvature(u,wf); Q,m=rast(uv,f,np.c_[v,k[inv],n[inv],vc[2][inv]],S); P=Q[...,:3]; K=Q[...,3]; x,y,z=P[...,0],P[...,1],P[...,2]
    cl=vc[0][Q[...,7:].argmax(-1)]; cl[(cl=='boot')&(y<.014)]='sole'; nx,nz=np.abs(Q[...,4]),np.abs(Q[...,6]); out=np.zeros((S,S,3),np.float32)
    for q in C:
        i=cl==q
        if q!='ink' and i.any(): out[i]=C[q]
    # 眼睛、眉毛、嘴原本烤在貼圖上，整塊改成膚色後由表情面片來畫
    ink=np.zeros((S,S),np.float32); lite=ink.copy(); wob=noise(P,60)
    line=lambda c,p,w: np.clip(1.4-np.abs((c/p+.5)%1-.5)*p/w,0,1)       # 每隔 p 一條、半寬 w 的線
    th=np.arctan2(x,z-.0)
    i=cl=='scarf'; loop=i&(y>.545); tail=i&~loop
    ink[loop]=np.maximum(line(th+wob*.05,.30,.018),line(y-.012*np.cos(th)+.004*wob-.6025,.055,.0016)*(np.sin(th*46)>-.2)*.9)[loop]
    ink[tail]=(line(y+x*.12+wob*.002-.005,.042,.0016)*(np.sin(x*520)>-.35))[tail]
    i=cl=='pants'; lx=np.abs(x)-.075; a=np.arctan2(lx,z); s=.72*(np.where(nx>nz*1.2,z,x)+y); sp=.72*(np.where(nx>nz*1.2,z,x)-y)
    seg=lambda o,p: np.clip(np.sin(sp*p+np.floor((s+wob*.002)/.0105)*2.4+o)*3+.4,0,1); lite[i]=(line(s+wob*.002,.0105,.0010)*seg(0,85)*np.clip(noise(P,24,3)*2.2+.35,0,1)*.6)[i]
    ink[i]=(line(s+wob*.002+.005,.0105,.0014)*seg(1.5,60)*.75)[i]
    i=cl=='cuff'; ink[i]=(line(s,.011,.0013)*.75*np.clip(noise(P,50,5)*2+.3,0,1))[i]; lite[i]=(line(a,.5,.012)*.5)[i]
    i=cl=='sweater'; hem=i&(y<.352)&(np.abs(x)<.17); ink[hem]=(line(th,.115,.0095)*.9)[hem]
    cuff=i&(np.abs(x)>.238)&(y<.5); d=np.stack([np.abs(x)-.235,y-.455,z-.02],-1); ang=np.arctan2(d[...,2],d[...,1]*.8+d[...,0]*.6); ink[cuff]=(line(ang,.42,.035)*.8)[cuff]
    fold=i&~hem&~cuff; ink[fold]=(line(np.abs(x)*1.1+y*.35+wob*.006,.052,.0011)*np.clip(noise(P,26,1)*3-1.35,0,1)*.75)[fold]
    i=cl=='hair'; r=np.arctan2(x-.015,z-.01); ink[i]=(line(r+wob*.06+noise(P,14,2)*.12,.235,.0095)*np.clip(noise(P,17,7)*3.2-.55,0,1)*.85)[i]
    i=cl=='boot'; ink[i]=np.maximum(line(s*.9+wob*.003,.0135,.0012)*np.clip(noise(P,45,9)*2-.2,0,1)*.6,line(y-.018,.5,.0016))[i]; lace=i&(z>.012)&(z<.075)&(y>.045)&(np.abs(np.abs(x)-.088)<.022); lite[lace]=(line(y+lx*.25,.0135,.0021)*.8)[lace]
    # 凹進去的摺縫描一道墨線
    cr=sm(.0009,.0026,K)*(cl!='skin')*(cl!='pants')*(cl!='sock')*(1-sm(.0,.06,Q[...,7+list(vc[0]).index('skin')])); ink=np.maximum(ink,cr*.95)
    # 顏色交界描邊
    from scipy.spatial import cKDTree
    code=np.unique(cl,return_inverse=True)[1].reshape(S,S); pts=[]
    for d in ((0,1),(1,0)): df=(code!=np.roll(code,d,(0,1)))&m&np.roll(m,d,(0,1))&(np.abs(P-np.roll(P,d,(0,1))).max(-1)<.012); pts.append((P[df]+np.roll(P,d,(0,1))[df])/2)
    pts=np.concatenate(pts); near=m&((Q[...,7:].max(-1)<.995)|(y<.02)); dist=np.full((S,S),9.,np.float32); dist[near]=cKDTree(pts[::3]).query(P[near],distance_upper_bound=.01,workers=4)[0]
    ink=np.maximum(ink,(1-sm(.0016,.0032,dist))*.95)
    # 平塗加一階柔和暗面，朝下的面暗一點
    ny=Q[...,5]; shade=1-.10*sm(-.15,-.75,ny); out*=shade[...,None]
    li=hexc('#D9D2C8'); out=out*(1-lite[...,None])+li*lite[...,None]; ink=np.clip(ink,0,1)[...,None]; out=out*(1-ink)+C['ink']*ink
    b=(np.clip(out[...,::-1],0,1)*255).astype(np.uint8); hole=(~m).astype(np.uint8)
    for _ in range(6):                               # 往 UV 島外擴，避免接縫露底
        d=cv2.dilate(b,np.ones((3,3))); g=cv2.dilate(1-hole,np.ones((3,3))); w=(g>0)&(hole>0); b[w]=d[w]; hole[w]=0
    cv2.imwrite('tex3d.png',b); np.save('cls.npy',cl); return cv2.imencode('.png',b)[1].tobytes()
def face_mesh(v,f,inv,uv):
    cl=np.load('cls.npy'); S=cl.shape[0]; c=v[f].mean(1); uc=(uv[f].mean(1)*S).astype(int).clip(0,S-1); n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
    k=(c[:,0]>FACE[0])&(c[:,0]<FACE[1])&(c[:,1]>FACE[2])&(c[:,1]<FACE[3])&(c[:,2]>.03)&(n[:,2]>.12)&(cl[uc[:,1],uc[:,0]]=='skin')
    t=f[k]; i,q=np.unique(t,return_inverse=True); p=v[i]; w=np.stack([(p[:,0]-FACE[0])/(FACE[1]-FACE[0]),1-(p[:,1]-FACE[2])/(FACE[3]-FACE[2])],-1).astype(np.float32); print('face tris',k.sum()); return {'idx':i,'uv':w,'tris':q.reshape(-1,3).astype(np.uint32)}
