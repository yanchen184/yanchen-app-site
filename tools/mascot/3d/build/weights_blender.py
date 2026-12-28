"""Blender headless：依關節位置建骨頭，用自動權重（heat）綁定，輸出 npy。用法：blender -b -P weights_blender.py -- bind.json out.npz"""
import bpy, json, sys, numpy as np
src,out=sys.argv[sys.argv.index('--')+1:]; d=json.load(open(src))
bpy.ops.wm.read_factory_settings(use_empty=True)
V=[(x,-z,y) for x,y,z in d['v']]; me=bpy.data.meshes.new('m'); me.from_pydata(V,[],d['f']); ob=bpy.data.objects.new('m',me); bpy.context.collection.objects.link(ob)
ar=bpy.data.armatures.new('a'); ao=bpy.data.objects.new('a',ar); bpy.context.collection.objects.link(ao)
bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='EDIT')
for n,(h,t) in d['bones'].items():
    b=ar.edit_bones.new(n); b.head=(h[0],-h[2],h[1]); b.tail=(t[0],-t[2],t[1])
bpy.ops.object.mode_set(mode='OBJECT'); ob.select_set(True); ao.select_set(True); bpy.ops.object.parent_set(type='ARMATURE_AUTO')
names=[g.name for g in ob.vertex_groups]; W=np.zeros((len(V),len(names)),np.float32)
for v in me.vertices:
    for g in v.groups: W[v.index,g.group]=g.weight
print('unweighted',int((W.sum(1)<1e-4).sum()),'of',len(V)); np.savez(out,W=W,names=np.array(names))
