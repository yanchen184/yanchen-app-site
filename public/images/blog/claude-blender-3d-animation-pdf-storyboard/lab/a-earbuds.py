# 分鏡 A｜無線耳機盒轉盤（Blender 4.5 LTS，4 秒，24fps，影格 1–96）
# S1 影格 1–36 靜止｜S2 影格 37–72 轉 360 度｜S3 影格 73–96 開蓋＋推近
#
# 分鏡需判讀之處：
# - S2 文字寫「順時針」，但圖上箭頭（台前緣由左往右）是俯視逆時針。
#   這裡以文字為準，採俯視順時針；要改成照箭頭，把 SPIN_DIR 設為 1。
# - S3 圖上盒蓋往側邊斜，文字寫「沿後緣打開」，以文字為準。
# - S3「盒子佔畫面高度約一半」以開蓋後的整體高度計算。
# - 分鏡沒有畫面文字，所以沒有建立立體字，也不載入字型。
# - 展示台前緣加了一道淡色刻線，否則圓台的轉動看不出來；不要可設 SHOW_MARK = False。

import bpy
import math
from mathutils import Vector

SPIN_DIR = -1      # -1：俯視順時針；1：俯視逆時針
SHOW_MARK = True

# ------------------------------------------------------------
# 清空場景
# ------------------------------------------------------------
for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob, do_unlink=True)

scene = bpy.context.scene
scene.render.fps = 24
scene.render.fps_base = 1.0
scene.frame_start = 1
scene.frame_end = 96
scene.render.use_motion_blur = True
scene.render.motion_blur_shutter = 0.4

scene.view_settings.view_transform = 'Standard'
scene.view_settings.look = 'None'
scene.view_settings.exposure = 0.0
scene.view_settings.gamma = 1.0


# ------------------------------------------------------------
# 工具函式
# ------------------------------------------------------------
def make_mat(name, color, rough=0.5, metallic=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value = (*color, 1.0)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metallic
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Coat Roughness'].default_value = 0.15
    m.diffuse_color = (*color, 1.0)
    return m


def make_obj(name, verts, faces, mat, parent=None, loc=(0, 0, 0), sharp=40):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.validate()
    me.update()
    me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(sharp))
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    ob.parent = parent
    ob.location = loc
    return ob


def loft(rings, cap_start=True, cap_end=True, closed=False):
    """把點數相同的環依序接成曲面。"""
    n = len(rings[0])
    m = len(rings)
    verts = [v for ring in rings for v in ring]
    faces = []
    for i in range(m if closed else m - 1):
        a = i * n
        b = ((i + 1) % m) * n
        for j in range(n):
            k = (j + 1) % n
            faces.append((a + j, a + k, b + k, b + j))
    if not closed:
        if cap_start:
            faces.append(tuple(reversed(range(n))))
        if cap_end:
            faces.append(tuple(range((m - 1) * n, m * n)))
    return verts, faces


def circle(r, z, n=96, sx=1.0, sy=1.0):
    return [(r * sx * math.cos(2 * math.pi * j / n),
             r * sy * math.sin(2 * math.pi * j / n), z) for j in range(n)]


def arc(n):
    """0 到 90 度，共 n+1 個角度。"""
    return [math.pi / 2 * i / n for i in range(n + 1)]


def add_empty(name, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    e.empty_display_size = 1.0
    e.location = loc
    scene.collection.objects.link(e)
    return e


def ease(ob, path):
    """關鍵影格一律用平順起停。"""
    for fc in ob.animation_data.action.fcurves:
        if fc.data_path == path:
            for kp in fc.keyframe_points:
                kp.interpolation = 'SINE'
                kp.easing = 'EASE_IN_OUT'


# ------------------------------------------------------------
# 材質
# ------------------------------------------------------------
mat_bg = make_mat("Backdrop", (0.58, 0.585, 0.59), 0.95)
mat_plate = make_mat("Plate", (0.43, 0.455, 0.475), 0.5)
mat_mark = make_mat("PlateMark", (0.22, 0.24, 0.26), 0.6)
mat_white = make_mat("CaseWhite", (0.85, 0.85, 0.845), 0.32, coat=0.3)
mat_bud = make_mat("EarbudGray", (0.20, 0.235, 0.26), 0.3, coat=0.4)
mat_socket = make_mat("Socket", (0.10, 0.11, 0.12), 0.5)
mat_metal = make_mat("Hinge", (0.70, 0.70, 0.71), 0.3, metallic=1.0)

# ------------------------------------------------------------
# 無縫背景（地板、弧面、牆面一體）
# ------------------------------------------------------------
FLOOR_Z = -0.5
WALL_Y = 45.0
SWEEP_R = 22.0

profile = [(-90.0, FLOOR_Z), (-30.0, FLOOR_Z), (0.0, FLOOR_Z)]
for t in arc(48):
    profile.append((WALL_Y - SWEEP_R + SWEEP_R * math.sin(t),
                    FLOOR_Z + SWEEP_R - SWEEP_R * math.cos(t)))
profile.append((WALL_Y, 70.0))

bg_verts, bg_faces = [], []
for y, z in profile:
    bg_verts += [(-110.0, y, z), (110.0, y, z)]
for i in range(len(profile) - 1):
    a = i * 2
    bg_faces.append((a, a + 1, a + 3, a + 2))
make_obj("Backdrop", bg_verts, bg_faces, mat_bg)

# ------------------------------------------------------------
# 展示台（頂面 z = 0），與盒子共用轉盤控制器
# ------------------------------------------------------------
turntable = add_empty("Turntable")

PLATE_R = 6.0
EDGE = 0.1
rings = [circle(PLATE_R - 0.06, FLOOR_Z + 0.004, 160),
         circle(PLATE_R, FLOOR_Z + 0.06, 160)]
for t in arc(6):
    rings.append(circle(PLATE_R - EDGE + EDGE * math.cos(t),
                        -EDGE + EDGE * math.sin(t), 160))
v, f = loft(rings)
make_obj("Plate", v, f, mat_plate, turntable)

if SHOW_MARK:
    make_obj("PlateMark",
             [(-0.04, -5.7, 0.004), (0.04, -5.7, 0.004),
              (0.04, -5.0, 0.004), (-0.04, -5.0, 0.004)],
             [(0, 1, 2, 3)], mat_mark, turntable)

# ------------------------------------------------------------
# 耳機盒
# ------------------------------------------------------------
HX, HY = 3.0, 1.4        # 半寬、半深
H = 4.4                  # 闔蓋總高
SPLIT = 2.8              # 盒身高度
GAP = 0.04               # 盒蓋接縫
LID_Z = SPLIT + GAP
R_PLAN = 1.3             # 俯視圓角
R_EDGE = 1.1             # 上下緣圓角
WALL = 0.2               # 壁厚
BEV = 0.05               # 接縫倒角
CASE_Z = 0.005           # 避免與台面共面


def rrect(inset, z, n=16):
    """往內縮 inset 的圓角矩形環，逆時針。"""
    hx, hy = HX - inset, HY - inset
    r = max(R_PLAN - inset, 0.02)
    pts = []
    for cx, cy, a0 in ((hx - r, hy - r, 0.0),
                       (-hx + r, hy - r, math.pi / 2),
                       (-hx + r, -hy + r, math.pi),
                       (hx - r, -hy + r, math.pi * 1.5)):
        for i in range(n + 1):
            a = a0 + math.pi / 2 * i / n
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a), z))
    return pts


# 盒身：外底 → 外壁 → 盒口 → 內壁 → 內層面板
rings = []
for t in arc(16):
    rings.append(rrect(R_EDGE * (1 - math.sin(t)), R_EDGE * (1 - math.cos(t))))
for t in arc(4):
    rings.append(rrect(BEV * (1 - math.cos(t)), SPLIT - BEV + BEV * math.sin(t)))
for t in arc(4):
    rings.append(rrect(WALL - BEV + BEV * math.sin(t),
                       SPLIT - BEV + BEV * math.cos(t)))
DECK_Z = SPLIT - 0.15
rings.append(rrect(WALL, DECK_Z))
v, f = loft(rings)
make_obj("CaseBase", v, f, mat_white, turntable, (0, 0, CASE_Z))

# 盒蓋（中空）：內頂 → 內壁 → 蓋口 → 外壁 → 外頂
rings = []
ri = R_EDGE - WALL
for t in arc(16):
    rings.append(rrect(WALL + ri * (1 - math.sin(t)),
                       H - WALL - ri * (1 - math.cos(t))))
for t in arc(4):
    rings.append(rrect(WALL - BEV * (1 - math.cos(t)),
                       LID_Z + BEV - BEV * math.sin(t)))
for t in arc(4):
    rings.append(rrect(BEV * (1 - math.sin(t)),
                       LID_Z + BEV - BEV * math.cos(t)))
for t in arc(16):
    rings.append(rrect(R_EDGE * (1 - math.cos(t)),
                       H - R_EDGE + R_EDGE * math.sin(t)))
v, f = loft(rings)

# 盒蓋原點放在後緣鉸鏈上，直接繞自身 X 軸開蓋
pivot = Vector((0.0, HY, SPLIT + GAP / 2))
v = [Vector(p) - pivot for p in v]
lid = make_obj("CaseLid", v, f, mat_white, turntable,
               pivot + Vector((0, 0, CASE_Z)))

# 後緣鉸鏈
v, f = loft([circle(0.09, -1.1, 32), circle(0.09, 1.1, 32)])
v = [(z, x, y) for x, y, z in v]
make_obj("Hinge", v, f, mat_metal, turntable, pivot + Vector((0, 0, CASE_Z)))

# ------------------------------------------------------------
# 兩顆灰色耳機（闔蓋時完全藏在盒內）
# ------------------------------------------------------------
BUD_R = 0.62
BUD_Z = SPLIT + 0.30
for side, bx in (("L", -1.05), ("R", 1.05)):
    rings = []
    seg = 32
    for i in range(1, seg):
        a = -math.pi / 2 + math.pi * i / seg
        rings.append(circle(BUD_R * math.cos(a), BUD_R * math.sin(a),
                            64, 1.0, 0.92))
    v, f = loft(rings)
    make_obj("Earbud_" + side, v, f, mat_bud, turntable,
             (bx, 0, BUD_Z + CASE_Z))

    # 耳機座的深色環
    rings = []
    for i in range(16):
        a = 2 * math.pi * i / 16
        rings.append(circle(0.52 + 0.05 * math.cos(a),
                            0.05 * math.sin(a), 64, 1.0, 0.92))
    v, f = loft(rings, closed=True)
    make_obj("Socket_" + side, v, f, mat_socket, turntable,
             (bx, 0, DECK_Z + CASE_Z))

# ------------------------------------------------------------
# 柔和棚燈
# ------------------------------------------------------------
world = bpy.data.worlds.new("StudioWorld")
scene.world = world
world.use_nodes = True
bg = next((n for n in world.node_tree.nodes if n.type == 'BACKGROUND'), None)
if bg is None:
    bg = world.node_tree.nodes.new('ShaderNodeBackground')
    out = world.node_tree.nodes.new('ShaderNodeOutputWorld')
    world.node_tree.links.new(bg.outputs[0], out.inputs[0])
bg.inputs[0].default_value = (1.0, 1.0, 1.0, 1.0)
bg.inputs[1].default_value = 0.3


def softbox(name, loc, target, sx, sy, power, color=(1, 1, 1)):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.shape = 'RECTANGLE'
    ld.size = sx
    ld.size_y = sy
    ld.energy = power
    ld.color = color
    ob = bpy.data.objects.new(name, ld)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(ob)
    return ob


softbox("Key", (-26, -30, 30), (0, 0, 2), 26, 26, 13000, (1.0, 0.985, 0.965))
softbox("Fill", (30, -30, 16), (0, 0, 2), 24, 24, 2900, (0.965, 0.985, 1.0))
softbox("Top", (0, 4, 36), (0, 0, 0), 28, 20, 2800)
softbox("BackdropLight", (0, 10, 50), (0, WALL_Y, 10), 60, 12, 8600)

# ------------------------------------------------------------
# 攝影機：正面，僅微俯 8 度，看得到薄薄的台面橢圓
# ------------------------------------------------------------
cam_data = bpy.data.cameras.new("Camera")
cam_data.sensor_fit = 'HORIZONTAL'
cam_data.sensor_width = 36.0
cam_data.lens = 70.0
cam_data.clip_start = 0.1
cam_data.clip_end = 500.0
cam = bpy.data.objects.new("Camera", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

CAM_TARGET = Vector((0.0, 0.0, 2.75))
elev = math.radians(8.0)
cam_dir = Vector((0.0, -math.cos(elev), math.sin(elev)))
cam.rotation_euler = (-cam_dir).to_track_quat('-Z', 'Y').to_euler()

DIST_START = 50.0        # 闔蓋盒子約佔畫面高 30%
DIST_END = 37.0          # 開蓋後盒子整體約佔畫面高 52%

# ------------------------------------------------------------
# 動畫
# ------------------------------------------------------------
F_S2 = 37                # 1.5 秒
F_S3 = 73                # 3.0 秒
F_LID_OPEN = 91          # 開到定位後停住
F_END = 96

# S1 靜止；S2 展示台帶著盒子轉一圈
for frame, angle in ((1, 0.0), (F_S2, 0.0), (F_S3, SPIN_DIR * 2 * math.pi)):
    turntable.rotation_euler = (0.0, 0.0, angle)
    turntable.keyframe_insert("rotation_euler", index=2, frame=frame)
ease(turntable, "rotation_euler")

# S3 盒蓋沿後緣打開 60 度
for frame, deg in ((1, 0.0), (F_S3, 0.0), (F_LID_OPEN, -60.0), (F_END, -60.0)):
    lid.rotation_euler = (math.radians(deg), 0.0, 0.0)
    lid.keyframe_insert("rotation_euler", index=0, frame=frame)
ease(lid, "rotation_euler")

# S1、S2 鏡頭固定；S3 緩慢推近
for frame, dist in ((1, DIST_START), (F_S3, DIST_START), (F_END, DIST_END)):
    cam.location = CAM_TARGET + cam_dir * dist
    cam.keyframe_insert("location", frame=frame)
ease(cam, "location")

scene.frame_set(1)
