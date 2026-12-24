# 量測檢查：懸空、與地面關係、出鏡、無材質。FLOAT_MM 以上沒碰到任何東西就算懸空。
import bpy, json
from mathutils.bvhtree import BVHTree
from bpy_extras.object_utils import world_to_camera_view as w2c
dg=bpy.context.evaluated_depsgraph_get(); S=bpy.context.scene; FLOAT_MM=2.0
O=[o for o in S.objects if o.type in('MESH','CURVE','FONT') and not o.hide_render]
T={};V={}
for o in O:
    e=o.evaluated_get(dg); me=e.to_mesh()
    if not me or not me.polygons: continue
    vs=[o.matrix_world@v.co for v in me.vertices]; V[o.name]=vs; T[o.name]=BVHTree.FromPolygons(vs,[p.vertices[:] for p in me.polygons]); e.to_mesh_clear()
bb={n:([min(v[i] for v in vs) for i in range(3)],[max(v[i] for v in vs) for i in range(3)]) for n,vs in V.items()}
def gap(a,b):
    A,B=bb[a],bb[b]; return max(0,*[max(A[0][i]-B[1][i],B[0][i]-A[1][i]) for i in range(3)])
def dist(a,b,best):
    # 只量兩個包圍盒靠近的部分
    m=best
    for x,y in((a,b),(b,a)):
        vs=V[x]; st=max(1,len(vs)//1500)
        for v in vs[::st]:
            h=T[y].find_nearest(v,m)
            if h[0] is not None and h[3]<m: m=h[3]
            if m<1e-4: return m
    if T[a].overlap(T[b]): return 0
    return m
fl=[]
for a in V:
    best=.3; near=None
    for b in sorted((x for x in V if x!=a),key=lambda x:gap(a,x)):
        if gap(a,b)>=best: break
        d=dist(a,b,best)
        if d<best: best,near=d,b
        if best<FLOAT_MM/1000: break
    if best>=FLOAT_MM/1000: fl.append((a,near,round(best*1000,1)))
cam=S.camera; cut=[]
for n,vs in V.items():
    p=[w2c(S,cam,v) for v in vs[::max(1,len(vs)//300)]]; inn=sum(0<=q.x<=1 and 0<=q.y<=1 and q.z>0 for q in p)/len(p)
    if inn<.999: cut.append((n,round(inn,2)))
nom=[o.name for o in O if not o.material_slots or not o.material_slots[0].material]
print(json.dumps({'objects':len(O),'floating':fl[:25],'n_floating':len(fl),'out_of_frame':cut[:25],'no_material':nom,'dims_cm':{n:[round((b[1][i]-b[0][i])*100,1) for i in range(3)] for n,b in list(bb.items())[:22]}},ensure_ascii=False))
# 端點檢查：每條管狀曲線的兩端離最近的物件多遠（把手接一端、另一端懸空時，上面的檢查抓不到）
E=[]
for o in O:
    if o.type!='CURVE' or o.name.startswith('Rib'): continue
    for s in o.data.splines:
        for q in ([s.bezier_points[0],s.bezier_points[-1]] if s.type=='BEZIER' else []):
            p=o.matrix_world@q.co; d=min((h[3] for n,t in T.items() if n!=o.name for h in[t.find_nearest(p)] if h[0]),default=9)-o.data.bevel_depth*q.radius
            if d>.002: E.append((o.name,round(d*1000,1)))
print('loose_ends_mm',E)
# 穿插檢查：物件頂點在另一個封閉物件內部超過 5 mm
from mathutils import Vector
def inside(t,p):
    d=Vector((.3713,.5571,.7427)); k=0; q=p.copy()
    for _ in range(40):
        h=t.ray_cast(q,d)
        if h[0] is None: break
        k+=1; q=h[0]+d*1e-5
    return k%2==1
PEN=[]
for a in V:
    for b in V:
        if a==b or min(min(bb[a][1][i],bb[b][1][i])-max(bb[a][0][i],bb[b][0][i]) for i in range(3))<.005: continue
        vs=V[a]; m=0
        for v in vs[::max(1,len(vs)//200)]:
            if all(bb[b][0][i]<v[i]<bb[b][1][i] for i in range(3)) and inside(T[b],v): m=max(m,T[b].find_nearest(v)[3])
        if m>.005: PEN.append((a,b,round(m*1000)))
print('penetrate_mm',len(PEN),sorted(PEN,key=lambda x:-x[2]))
