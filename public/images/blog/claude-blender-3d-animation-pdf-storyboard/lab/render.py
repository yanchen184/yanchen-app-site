"""blender -b --factory-startup -P wrap.py -- scene.py outdir W H samples frames(逗號或 all)
執行 Claude 寫的場景腳本，再強制 Cycles CPU 與指定畫質。"""
import bpy, sys, time, json, os
a = sys.argv[sys.argv.index("--")+1:]
src, out, w, h, s, fr = a[0], a[1], int(a[2]), int(a[3]), int(a[4]), a[5]
bpy.ops.wm.read_factory_settings(use_empty=True)
exec(compile(open(src, encoding="utf-8").read(), src, "exec"), {"__name__": "__main__"})
sc = bpy.context.scene
assert sc.camera, "場景沒有設定 scene.camera"
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"
sc.cycles.samples = s; sc.cycles.use_adaptive_sampling = True
sc.cycles.use_denoising = True; sc.cycles.denoiser = "OPENIMAGEDENOISE"
if hasattr(sc.cycles, "denoising_use_gpu"): sc.cycles.denoising_use_gpu = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
sc.render.image_settings.file_format = "PNG"; sc.render.use_persistent_data = True
if len(a) > 6: sc.render.threads_mode = "FIXED"; sc.render.threads = int(a[6])
frames = range(sc.frame_start, sc.frame_end+1) if fr == "all" else [int(x) for x in fr.split(",")]
os.makedirs(out, exist_ok=True); T = []
for f in frames:
    p = os.path.join(out, f"f{f:04d}.png")
    if fr == "all" and os.path.exists(p): continue
    sc.frame_set(f); sc.render.filepath = p; t = time.time(); bpy.ops.render.render(write_still=True); T.append(round(time.time()-t, 3))
json.dump({"range": [sc.frame_start, sc.frame_end], "fps": sc.render.fps, "objects": len(sc.objects), "sec": T, "samples": s, "size": [w, h]}, open(os.path.join(out, "stat.json"), "w"))
print("WRAP_OK")
