"""公仔版加工（修臉、收瀏海、手繪線條、表情面片）後綁上 Mesh2Motion 的人形骨架（CC0），合成帶多個動作的 GLB。
用法：python build3d.py <mesh.glb> <landmarks.json> <out.glb> <動作.glb ...>"""
import sys, json, struct, subprocess, numpy as np
sys.path.insert(0,'scripts'); from glb import *
from scipy.spatial import cKDTree
mesh,lm,out,*anims=sys.argv[1:]; L=json.load(open(lm)); L2=L.pop('tex',{})
import os; BL=os.getcwd()+'/dl/blender-5.2.6-windows-x64/blender.exe'
def q2m(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def m2q(R):
    from scipy.spatial.transform import Rotation as Ro; return Ro.from_matrix(R).as_quat()
def align(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=a@b; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
# 靜態網格
j,b=load(mesh); pr=j['meshes'][0]['primitives'][0]; v=acc(j,b,pr['attributes']['POSITION']).astype(float); uv=acc(j,b,pr['attributes']['TEXCOORD_0']); f=acc(j,b,pr['indices']).reshape(-1,3).astype(np.uint32)
mn,mx=v.min(0),v.max(0); H=mx[1]-mn[1]; v=(v-[(mn[0]+mx[0])/2,mn[1],(mn[2]+mx[2])/2])/H
from paint3d import *
key=np.round(v,5); u,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); wf=inv[f]; wf=wf[(wf[:,0]!=wf[:,1])&(wf[:,1]!=wf[:,2])&(wf[:,0]!=wf[:,2])]
im=j['images'][j['textures'][j['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; bv=j['bufferViews'][im['bufferView']]; raw=b[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
vc=vertex_classes(raw,v,uv,inv,wf,len(u))
u=reshape(u,vc[1],vc[3]); v=u[inv]
# 骨架：保留原本每根骨頭的方向，只搬關節位置
s,sb=load('m2m/skeleton.glb'); N=s['nodes']; par={c:i for i,n in enumerate(N) for c in n.get('children',[])}; name=[n.get('name') for n in N]; ix={n:i for i,n in enumerate(name)}
def loc(n): m=np.eye(4); m[:3,:3]=q2m(n.get('rotation',[0,0,0,1]))*np.array(n.get('scale',[1,1,1])); m[:3,3]=n.get('translation',[0,0,0]); return m
def world(l):
    W={}
    def go(i): 
        if i not in W: W[i]=(go(par[i]) if i in par else np.eye(4))@l[i]
        return W[i]
    for i in range(len(N)): go(i)
    return W
rest={i:loc(n) for i,n in enumerate(N)}; W0=world(rest)
J={}                                           # 目標關節位置（右側由左側鏡射）
for k,p in L.items():
    J[k]=np.array(p,float)
    if k.endswith('_l'): J[k[:-2]+'_r']=np.array([-p[0],p[1],p[2]],float)
order=sorted(range(len(N)),key=lambda i:(lambda d:d)(sum(1 for _ in iter(lambda c=[i]:(c.__setitem__(0,par.get(c[0])),c[0])[1],None))))
# 綁定姿勢：手臂骨頭轉到 A 字方向。旋轉由父往子累加
B={}; T={}
child={'upperarm':'lowerarm','lowerarm':'hand'}
for i in order:
    n=name[i]; p=par.get(i); P=B[p] if p is not None else np.eye(4); l=rest[i].copy()
    R=P[:3,:3]@l[:3,:3]
    if n in J: pos=J[n]
    elif p is None or n in('root','Armature'): pos=np.zeros(3)
    else: pos=(P@np.append(l[:3,3]*L.get('_tip',[.25])[0],1))[:3]
    base=n[:-2]
    if base in child:
        cur=(P[:3,:3]@l[:3,:3])@np.linalg.inv(W0[i][:3,:3])@(W0[ix[child[base]+n[-2:]]][:3,3]-W0[i][:3,3]); R=align(cur,J[child[base]+n[-2:]]-pos)@R
    m=np.eye(4); m[:3,:3]=R; m[:3,3]=pos; B[i]=m
# 新的靜止局部位移＝在「原本旋轉」下搬動後的位置
T={i:(np.linalg.inv(B[par[i]])@B[i])[:3,3] if i in par else np.zeros(3) for i in range(len(N))}
use=[n for n in ['pelvis','spine_01','spine_02','spine_03','head','clavicle_l','clavicle_r','upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r','thigh_l','thigh_r','calf_l','calf_r','foot_l','foot_r','ball_l','ball_r']]
tail={'pelvis':'spine_01','spine_01':'spine_02','spine_02':'spine_03','spine_03':'neck_01','clavicle':'upperarm','upperarm':'lowerarm','lowerarm':'hand','thigh':'calf','calf':'foot','foot':'ball'}
bones={}
for n in use:
    h=B[ix[n]][:3,3]; k=n if n in tail else n[:-2]
    if n=='head': t=np.array([h[0],.86,h[2]])
    elif k in tail: t=B[ix[tail[k] if n in tail else tail[k]+n[-2:]]][:3,3]
    elif k=='hand': t=h+(h-B[ix['lowerarm'+n[-2:]]][:3,3])*.7
    else: t=h+[0,0,.07]
    bones[n]=(h.tolist(),np.asarray(t).tolist())
EX={'scarf_a':('spine_03',[-.105,.53,.09]),'scarf_b':('spine_03',[0,.52,.12]),'ahoge':('head',[.02,.915,.03])}
json.dump({'v':u.tolist(),'f':wf.tolist(),'bones':bones},open('bind.json','w'))
r=subprocess.run([BL,'-b','-P','scripts/weights_blender.py','--','bind.json','w.npz'],capture_output=True,text=True); print([x for x in r.stdout.splitlines() if 'weight' in x.lower() or 'Error' in x], r.stderr[-300:])
z=np.load('w.npz'); W=z['W']; gn=[str(x) for x in z['names']]
# 高於脖子的整塊跟頭走（頭髮、臉不該被肩膀拉扯）
hy=J['head'][1]; k=np.clip((u[:,1]-(hy-.012))/.03,0,1); hi=gn.index('head'); W=W*(1-k)[:,None]; W[:,hi]+=k
bad=W.sum(1)<1e-4
if bad.any(): W[bad]=W[~bad][cKDTree(u[~bad]).query(u[bad])[1]]
for q,(pn,pp) in EX.items():
    k=extra_weight(q,u,vc[1]); i=len(N); N.append({'name':q,'rotation':m2q(np.linalg.inv(B[ix[pn]][:3,:3])).tolist()}); N[ix[pn]].setdefault('children',[]).append(i)
    m=np.eye(4); m[:3,3]=pp; B[i]=m; T[i]=(np.linalg.inv(B[ix[pn]])@m)[:3,3]; ix[q]=i; par[i]=ix[pn]; gn.append(q); W=np.c_[W*(1-k)[:,None],k]
W/=W.sum(1,keepdims=True); top=np.argsort(-W,1)[:,:4]; tw=np.take_along_axis(W,top,1); tw/=tw.sum(1,keepdims=True); top=top[inv].astype(np.uint8); tw=tw[inv].astype(np.float32)
# 組 GLB
buf=bytearray(); G={'asset':{'version':'2.0','generator':'rig3d.py'},'bufferViews':[],'accessors':[],'images':[],'textures':[],'materials':[],'animations':[]}
def put(raw,**e):
    while len(buf)%4: buf.append(0)
    G['bufferViews'].append({'buffer':0,'byteOffset':len(buf),'byteLength':len(raw),**e}); buf.extend(raw); return len(G['bufferViews'])-1
def add(a,ty,mm=False):
    a=np.ascontiguousarray(a); e={'bufferView':put(a.tobytes()),'componentType':{'float32':5126,'uint32':5125,'uint8':5121}[a.dtype.name],'count':len(a),'type':ty}
    if mm: e['min']=a.reshape(len(a),-1).min(0).tolist(); e['max']=a.reshape(len(a),-1).max(0).tolist()
    G['accessors'].append(e); return len(G['accessors'])-1
raw=paint(vc,v,uv,f,u,wf,inv)
G['images']=[{'mimeType':'image/png','bufferView':put(raw)}]; G['textures']=[{'source':0}]; G['materials']=[{'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':1}}]
nrm=np.zeros_like(u); fn=np.cross(u[wf[:,1]]-u[wf[:,0]],u[wf[:,2]]-u[wf[:,0]]); [np.add.at(nrm,wf[:,q],fn) for q in range(3)]; nrm/=np.linalg.norm(nrm,axis=1,keepdims=True)+1e-12
at={'POSITION':add(v.astype(np.float32),'VEC3',True),'NORMAL':add(nrm[inv].astype(np.float32),'VEC3'),'TEXCOORD_0':add(uv.astype(np.float32),'VEC2'),'JOINTS_0':add(top,'VEC4'),'WEIGHTS_0':add(tw,'VEC4')}
G['meshes']=[{'primitives':[{'attributes':at,'indices':add(f.reshape(-1),'SCALAR'),'material':0}]}]
fc=face_mesh(v,f,inv,uv); fi=fc['idx']
G['materials'].append({'name':'face','alphaMode':'BLEND','pbrMetallicRoughness':{'metallicFactor':0}})
G['meshes'].append({'primitives':[{'attributes':{'POSITION':add(v[fi].astype(np.float32),'VEC3',True),'NORMAL':add(nrm[inv][fi].astype(np.float32),'VEC3'),'TEXCOORD_0':add(fc['uv'],'VEC2'),'JOINTS_0':add(top[fi],'VEC4'),'WEIGHTS_0':add(tw[fi],'VEC4')},'indices':add(fc['tris'].reshape(-1),'SCALAR'),'material':1}]})
G['nodes']=[]
for i,n in enumerate(N):
    e={'name':n['name'],'translation':T[i].tolist(),'rotation':n.get('rotation',[0,0,0,1])}
    if n.get('children'): e['children']=n['children']
    G['nodes'].append(e)
roots=[i for i in range(len(N)) if i not in par]; G['nodes'].append({'name':'mascot','mesh':0,'skin':0}); G['nodes'].append({'name':'face','mesh':1,'skin':0})
jo=[ix[n] for n in gn]; ib=np.stack([np.linalg.inv(B[i]).T for i in jo]).astype(np.float32).reshape(-1,16)
G['skins']=[{'joints':jo,'inverseBindMatrices':add(ib,'MAT4'),'skeleton':roots[0]}]; G['scene']=0; G['scenes']=[{'nodes':roots+[len(N),len(N)+1]}]
leg=J['pelvis'][1]/W0[ix['pelvis']][1,3]
for p in anims:
    a,ab=load(p); A=a['animations'][0]; ch=[];sm=[]
    for c in A['channels']:
        n=a['nodes'][c['target']['node']]['name']; pa=c['target']['path']; S=A['samplers'][c['sampler']]
        if n not in ix or '_leaf' in n or (pa!='rotation' and not(pa=='translation' and n=='pelvis')): continue
        t=acc(a,ab,S['input']).astype(np.float32); o=acc(a,ab,S['output']); o=(o/np.iinfo(o.dtype).max if o.dtype.kind=='i' else o).astype(np.float32)
        if pa=='translation': o=((o-rest[ix[n]][:3,3])*leg+T[ix[n]]).astype(np.float32)
        sm.append({'input':add(t.reshape(-1,1),'SCALAR',True),'output':add(o,'VEC4' if pa=='rotation' else 'VEC3'),'interpolation':S.get('interpolation','LINEAR')}); ch.append({'sampler':len(sm)-1,'target':{'node':ix[n],'path':pa}})
    G['animations'].append({'name':p.replace('\\','/').split('/')[-1][:-4],'channels':ch,'samplers':sm})
while len(buf)%4: buf.append(0)
G['buffers']=[{'byteLength':len(buf)}]; js=json.dumps(G,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
open(out,'wb').write(b'glTF'+struct.pack('<II',2,28+len(js)+len(buf))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(buf))+b'BIN\0'+buf); print(out,len(v),'verts',len(f),'tris',round((28+len(js)+len(buf))/1024),'KB')
