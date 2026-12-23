# 修正版：依分鏡與預覽圖修改，尚未重新算圖驗證
import bpy
import bmesh
import math
import random
from mathutils import Vector

random.seed(7)

# ------------------------------------------------------------
# 場景初始化
# ------------------------------------------------------------
scene = bpy.context.scene
for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob, do_unlink=True)
for coll in (bpy.data.meshes, bpy.data.curves, bpy.data.materials,
             bpy.data.lights, bpy.data.cameras):
    for block in list(coll):
        coll.remove(block)

scene.frame_start = 1
scene.frame_end = 144
scene.render.fps = 24
scene.render.fps_base = 1.0
scene.view_settings.view_transform = 'Standard'
scene.view_settings.exposure = 0.0
scene.view_settings.gamma = 1.0
if hasattr(scene, "cycles"):
    scene.cycles.transparent_max_bounces = 24   # 杯壁、冰塊、飲料多層透明

# 分鏡影格：S1 1-24、S2 25-48、S3 49-84、S4 85-108、S5 109-144
S2, S3, S4, S5, END = 25, 49, 85, 109, 144

# ------------------------------------------------------------
# 尺寸（桌面為 z = 0）
# ------------------------------------------------------------
REST = 0.004                 # 杯底與桌面的微小間隙，避免共面
CUP_H = 1.5
R_BOT, R_TOP = 0.42, 0.60    # 上寬下窄
WALL = 0.025
IN_BOT = 0.045               # 杯內底高度
LEVEL = IN_BOT + 0.8 * (CUP_H - IN_BOT)   # 八分滿
FLOOR_Z = -2.6
TABLE_Y0, TABLE_Y1, TABLE_HW, TABLE_T = -1.2, 1.1, 2.7, 0.30


def r_out(z):
    return R_BOT + (R_TOP - R_BOT) * z / CUP_H


def r_liq(z):
    return r_out(z) - WALL - 0.006


# ------------------------------------------------------------
# 工具函式
# ------------------------------------------------------------
def clamp01(t):
    return max(0.0, min(1.0, t))


def smooth(t):
    t = clamp01(t)
    return t * t * (3 - 2 * t)


def ease_out(t):
    return 1 - (1 - clamp01(t)) ** 3


def link(ob):
    scene.collection.objects.link(ob)
    return ob


def show_from(ob, frame):
    """frame 之前隱藏，從 frame 開始出現"""
    for f, hidden in ((1, True), (frame - 1, True), (frame, False)):
        ob.hide_render = hidden
        ob.hide_viewport = hidden
        ob.keyframe_insert("hide_render", frame=f)
        ob.keyframe_insert("hide_viewport", frame=f)


def lathe_coords(prof, seg):
    out = []
    for r, z in prof:
        if r < 1e-6:
            out.append((0.0, 0.0, z))
        else:
            for s in range(seg):
                a = 2 * math.pi * s / seg
                out.append((r * math.cos(a), r * math.sin(a), z))
    return out


def lathe(name, prof, mat, seg=96, closed=False, sharp=40):
    coords = lathe_coords(prof, seg)
    rings, idx = [], 0
    for r, z in prof:
        if r < 1e-6:
            rings.append([idx])
            idx += 1
        else:
            rings.append(list(range(idx, idx + seg)))
            idx += seg
    faces = []
    n = len(rings)
    for i in range(n if closed else n - 1):
        a, b = rings[i], rings[(i + 1) % n]
        for s in range(seg):
            t = (s + 1) % seg
            if len(a) == 1 and len(b) == 1:
                break
            if len(a) == 1:
                faces.append((a[0], b[t], b[s]))
            elif len(b) == 1:
                faces.append((a[s], a[t], b[0]))
            else:
                faces.append((a[s], a[t], b[t], b[s]))
    me = bpy.data.meshes.new(name)
    me.from_pydata(coords, [], faces)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(sharp))
    me.materials.append(mat)
    return link(bpy.data.objects.new(name, me))


def box(name, size, loc, mat, bevel=0.0, segments=2, jitter=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
        if jitter:
            v.co += Vector([random.uniform(-jitter, jitter) for _ in range(3)])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    ob = link(bpy.data.objects.new(name, me))
    ob.location = loc
    if bevel > 0:
        me.shade_smooth()
        md = ob.modifiers.new("Bevel", 'BEVEL')
        md.width = bevel
        md.segments = segments
        md.limit_method = 'NONE'
        md.harden_normals = True
    return ob


# ------------------------------------------------------------
# 材質
# ------------------------------------------------------------
def new_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.node_tree.nodes.clear()
    out = m.node_tree.nodes.new("ShaderNodeOutputMaterial")
    return m, m.node_tree.nodes, m.node_tree.links, out


def principled(nodes, color, rough, coat=0.0):
    p = nodes.new("ShaderNodeBsdfPrincipled")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Coat Weight"].default_value = coat
    return p


def simple_mat(name, color, rough=0.6, coat=0.0):
    m, n, l, out = new_mat(name)
    p = principled(n, color, rough, coat)
    l.new(p.outputs[0], out.inputs["Surface"])
    m.diffuse_color = (*color, 1)
    return m


def shadow_mix(n, l, out, shader, color):
    """陰影光線改走透明，讓透明物只留下淡影"""
    lp = n.new("ShaderNodeLightPath")
    tr = n.new("ShaderNodeBsdfTransparent")
    tr.inputs["Color"].default_value = (*color, 1)
    mx = n.new("ShaderNodeMixShader")
    l.new(lp.outputs["Is Shadow Ray"], mx.inputs[0])
    l.new(shader.outputs[0], mx.inputs[1])
    l.new(tr.outputs[0], mx.inputs[2])
    l.new(mx.outputs[0], out.inputs["Surface"])


def cup_mat():
    m, n, l, out = new_mat("ClearPlastic")
    lw = n.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.5
    ramp = n.new("ShaderNodeValToRGB")
    e = ramp.color_ramp.elements
    e[0].position = 0.0
    e[0].color = (0.965, 0.985, 0.99, 1)
    e[1].position = 1.0
    e[1].color = (0.50, 0.62, 0.68, 1)
    mid = e.new(0.6)
    mid.color = (0.90, 0.95, 0.965, 1)
    l.new(lw.outputs["Facing"], ramp.inputs[0])
    tr = n.new("ShaderNodeBsdfTransparent")
    l.new(ramp.outputs["Color"], tr.inputs["Color"])
    gl = n.new("ShaderNodeBsdfAnisotropic")
    gl.inputs["Color"].default_value = (1, 1, 1, 1)
    gl.inputs["Roughness"].default_value = 0.05
    pw = n.new("ShaderNodeMath")
    pw.operation = 'POWER'
    pw.inputs[1].default_value = 3.0
    l.new(lw.outputs["Facing"], pw.inputs[0])
    ma = n.new("ShaderNodeMath")
    ma.operation = 'MULTIPLY_ADD'
    ma.inputs[1].default_value = 0.55
    ma.inputs[2].default_value = 0.045
    l.new(pw.outputs[0], ma.inputs[0])
    mx = n.new("ShaderNodeMixShader")
    l.new(ma.outputs[0], mx.inputs[0])
    l.new(tr.outputs[0], mx.inputs[1])
    l.new(gl.outputs[0], mx.inputs[2])
    shadow_mix(n, l, out, mx, (0.90, 0.93, 0.94))
    m.diffuse_color = (0.85, 0.93, 0.96, 0.3)
    return m


def translucent_mat(name, color, rough, tint, solid, shadow):
    """solid = 實色比例，其餘為透明"""
    m, n, l, out = new_mat(name)
    p = principled(n, color, rough, 0.3)
    tr = n.new("ShaderNodeBsdfTransparent")
    tr.inputs["Color"].default_value = (*tint, 1)
    mx = n.new("ShaderNodeMixShader")
    mx.inputs[0].default_value = solid
    l.new(tr.outputs[0], mx.inputs[1])
    l.new(p.outputs[0], mx.inputs[2])
    shadow_mix(n, l, out, mx, shadow)
    m.diffuse_color = (*color, 1)
    return m


def wood_mat():
    m, n, l, out = new_mat("Wood")
    tc = n.new("ShaderNodeTexCoord")
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (0.7, 9.0, 9.0)
    l.new(tc.outputs["Object"], mp.inputs["Vector"])
    info = n.new("ShaderNodeObjectInfo")
    mul = n.new("ShaderNodeMath")
    mul.operation = 'MULTIPLY'
    mul.inputs[1].default_value = 40.0
    l.new(info.outputs["Random"], mul.inputs[0])
    nz = n.new("ShaderNodeTexNoise")
    nz.noise_dimensions = '4D'
    nz.inputs["Scale"].default_value = 1.6
    nz.inputs["Detail"].default_value = 7.0
    nz.inputs["Roughness"].default_value = 0.62
    nz.inputs["Distortion"].default_value = 0.7
    l.new(mp.outputs[0], nz.inputs["Vector"])
    l.new(mul.outputs[0], nz.inputs["W"])
    ramp = n.new("ShaderNodeValToRGB")
    e = ramp.color_ramp.elements
    e[0].position = 0.30
    e[0].color = (0.27, 0.110, 0.040, 1)
    e[1].position = 0.70
    e[1].color = (0.52, 0.265, 0.115, 1)
    mid = e.new(0.5)
    mid.color = (0.42, 0.195, 0.078, 1)
    l.new(nz.outputs[0], ramp.inputs[0])
    p = principled(n, (0.4, 0.2, 0.08), 0.42, 0.15)
    l.new(ramp.outputs["Color"], p.inputs["Base Color"])
    bp = n.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.12
    bp.inputs["Distance"].default_value = 0.02
    l.new(nz.outputs[0], bp.inputs["Height"])
    l.new(bp.outputs[0], p.inputs["Normal"])
    l.new(p.outputs[0], out.inputs["Surface"])
    m.diffuse_color = (0.43, 0.2, 0.08, 1)
    return m


M_WOOD = wood_mat()
M_CUP = cup_mat()
M_LIQ = translucent_mat("PlumDrink", (0.135, 0.018, 0.092), 0.10,
                        (0.45, 0.12, 0.35), 0.86, (0.45, 0.16, 0.36))
M_ICE = translucent_mat("Ice", (0.74, 0.89, 0.98), 0.12,
                        (0.86, 0.95, 1.0), 0.55, (0.86, 0.92, 0.96))
M_STRAW = simple_mat("GreenStraw", (0.022, 0.33, 0.045), 0.28, 0.3)
M_BACK = simple_mat("CreamBackdrop", (0.80, 0.755, 0.675), 0.9)
M_SIGN = simple_mat("CreamSign", (0.93, 0.88, 0.79), 0.65)   # 比背景亮一階，保持輪廓
M_TEXT = simple_mat("PlumText", (0.085, 0.012, 0.065), 0.45)
M_FRAME = simple_mat("WindowFrame", (0.6, 0.5, 0.4), 0.8)

# ------------------------------------------------------------
# 米白背景（地面以弧面接到牆）
# ------------------------------------------------------------
BR, BC = 12.0, 3.0
prof = [(0.0, FLOOR_Z), (BR - BC, FLOOR_Z)]
for i in range(1, 17):
    a = math.pi / 2 * i / 16
    prof.append((BR - BC + BC * math.sin(a), FLOOR_Z + BC * (1 - math.cos(a))))
prof.append((BR, 5.0))
lathe("Backdrop", prof, M_BACK, seg=128, sharp=60)

# ------------------------------------------------------------
# 木桌
# ------------------------------------------------------------
N_PLANK = 5
pw = (TABLE_Y1 - TABLE_Y0) / N_PLANK
for i in range(N_PLANK):
    box("Plank_%d" % i, (TABLE_HW * 2, pw, TABLE_T),
        (0, TABLE_Y0 + pw * (i + 0.5), -TABLE_T / 2), M_WOOD, bevel=0.012)
leg_h = -TABLE_T - FLOOR_Z
for sx in (-1, 1):
    for y in (TABLE_Y0 + 0.25, TABLE_Y1 - 0.25):
        box("TableLeg", (0.2, 0.2, leg_h),
            (sx * (TABLE_HW - 0.3), y, FLOOR_Z + leg_h / 2), M_WOOD, bevel=0.015)

# 後桌腳之間的背板：擋住立牌升起前在桌下的部分
PANEL_H = 1.2
box("BackPanel", (2 * (TABLE_HW - 0.3) - 0.2, 0.05, PANEL_H),
    (0, TABLE_Y1 - 0.25, -TABLE_T - PANEL_H / 2), M_WOOD, bevel=0.008)

# ------------------------------------------------------------
# S2 透明塑膠杯：落下、彈起一次、停住
# ------------------------------------------------------------
cup_prof = [
    (0.0, 0.0), (R_BOT - 0.02, 0.0), (R_BOT - 0.005, 0.006), (r_out(0.025), 0.025),
    (r_out(0.5), 0.5), (r_out(1.0), 1.0), (r_out(1.455), 1.455),
    (R_TOP + 0.022, 1.468), (R_TOP + 0.030, 1.485), (R_TOP + 0.022, 1.502),
    (R_TOP, 1.510), (R_TOP - 0.018, 1.504), (r_out(1.485) - WALL, 1.485),
    (r_out(1.0) - WALL, 1.0), (r_out(0.5) - WALL, 0.5),
    (r_out(0.06) - WALL, 0.06), (r_out(0.06) - WALL - 0.015, IN_BOT), (0.0, IN_BOT),
]
cup = lathe("Cup", cup_prof, M_CUP, seg=128, sharp=50)
show_from(cup, S2)

HIT1, HIT2 = 36, 45          # 第一次落地、彈起後再落地
DROP_H, BOUNCE_H = 3.5, 0.42
for f in range(S2, HIT2 + 2):
    tilt = 0.0
    if f <= HIT1:
        u = (f - S2) / (HIT1 - S2)
        z = DROP_H * (1 - u * u)
    elif f < HIT2:
        u = (f - HIT1) / (HIT2 - HIT1)
        z = BOUNCE_H * 4 * u * (1 - u)
        tilt = math.radians(3.0) * math.sin(math.pi * u)
    else:
        z = 0.0
    cup.location = (0, 0, REST + z)
    cup.rotation_euler = (0, tilt, 0)
    cup.keyframe_insert("location", frame=f)
    cup.keyframe_insert("rotation_euler", frame=f)

# ------------------------------------------------------------
# S3 飲料：形變鍵沿杯壁錐面上升，半徑隨高度變化，不會穿出杯壁
# ------------------------------------------------------------
LIQ_BOT = IN_BOT + 0.016
LSEG = 96


def liquid_prof(h, amp=0.0):
    pts = [(0.0, LIQ_BOT), (r_liq(LIQ_BOT), LIQ_BOT)]
    for k in range(1, 9):
        z = LIQ_BOT + (h - LIQ_BOT) * k / 8
        pts.append((r_liq(z), z))
    for k in range(15, 0, -1):
        x = k / 16
        pts.append((r_liq(h) * x, h + amp * math.cos(x * math.pi * 2.5)))
    pts.append((0.0, h + amp))
    return pts


liquid = lathe("Drink", liquid_prof(LEVEL), M_LIQ, seg=LSEG, sharp=40)
liquid.location = (0, 0, REST)
liquid.shape_key_add(name="Basis", from_mix=False)
sk_low = liquid.shape_key_add(name="Low", from_mix=False)
for i, co in enumerate(lathe_coords(liquid_prof(LIQ_BOT + 0.004), LSEG)):
    sk_low.data[i].co = co
sk_rip = liquid.shape_key_add(name="Ripple", from_mix=False)
sk_rip.slider_min = -1.0
sk_rip.slider_max = 1.0
for i, co in enumerate(lathe_coords(liquid_prof(LEVEL, 0.018), LSEG)):
    sk_rip.data[i].co = co
show_from(liquid, S3)

FILL_END = 82
for f in range(S3, S4 + 1):
    sk_low.value = 1.0 - smooth((f - S3) / (FILL_END - S3))
    sk_low.keyframe_insert("value", frame=f)

# ------------------------------------------------------------
# S4 三顆冰塊依序落下，最後浮在液面
# ------------------------------------------------------------
ICE_S = 0.30
ICE_FALL = 6
ICE_REST = REST + LEVEL - 0.035       # 冰塊頂部露出液面
ICE_START_Z = 3.5
ice_angles = [60, 300, 180]           # 中央留給吸管
ice_starts = [S4, S4 + 5, S4 + 10]
hits = []

for i, (deg, st) in enumerate(zip(ice_angles, ice_starts)):
    a = math.radians(deg)
    cube = box("Ice_%d" % (i + 1), (ICE_S,) * 3, (0, 0, 0), M_ICE,
               bevel=0.035, segments=4, jitter=0.006)
    final = Vector((math.radians(random.uniform(-6, 6)),
                    math.radians(random.uniform(-6, 6)), a))
    spin = Vector((random.choice((-1, 1)) * 1.7, random.choice((-1, 1)) * 1.3, 0.9))
    show_from(cube, st)
    hit = st + ICE_FALL
    hits.append(hit)
    for f in range(st, END + 1):
        if f <= hit:
            u = (f - st) / ICE_FALL
            z = ICE_START_Z + (ICE_REST - ICE_START_Z) * u * u
            rot = final + spin * (1 - u)
        else:
            t = f - hit
            damp = math.exp(-0.27 * t)
            z = ICE_REST - 0.16 * damp * math.sin(2 * math.pi * t / 9)
            rot = final + Vector((0.07, -0.05, 0)) * damp * math.sin(2 * math.pi * t / 8)
        cube.location = (0.285 * math.cos(a), 0.285 * math.sin(a), z)
        cube.rotation_euler = rot
        cube.keyframe_insert("location", frame=f)
        cube.keyframe_insert("rotation_euler", frame=f)

# 冰塊入水的液面漣漪（杯壁邊緣位移為 0）
for f in range(S3, END + 1):
    v = 0.0
    if f < S4:
        env = math.sin(math.pi * clamp01((f - S3) / (FILL_END - S3)))
        v = 0.3 * env * math.sin(f * 0.9)
    for h in hits:
        if f > h:
            v += math.exp(-0.22 * (f - h)) * math.sin(2 * math.pi * (f - h) / 7)
    sk_rip.value = max(-1.0, min(1.0, v))
    sk_rip.keyframe_insert("value", frame=f)

# ------------------------------------------------------------
# S4 綠色吸管：沿自身軸線斜插，穿過液面中央
# ------------------------------------------------------------
SLOPE = 0.27
theta = math.atan(SLOPE)
ST_Z0, ST_Z1 = 0.10, 1.95
ST_LEN = (ST_Z1 - ST_Z0) / math.cos(theta)
straw = lathe("Straw", [(0.038, 0), (0.038, ST_LEN), (0.031, ST_LEN), (0.031, 0)],
              M_STRAW, seg=40, closed=True)
straw.rotation_euler = (0, theta, 0)
st_axis = Vector((math.sin(theta), 0, math.cos(theta)))
st_end = Vector((-(LEVEL - ST_Z0) * SLOPE, 0, ST_Z0 + REST))
STRAW_IN, STRAW_DONE = 97, 107
show_from(straw, STRAW_IN)
for f in range(STRAW_IN, STRAW_DONE + 1):
    u = (f - STRAW_IN) / (STRAW_DONE - STRAW_IN)
    straw.location = st_end + st_axis * 3.2 * (1 - smooth(u))
    straw.keyframe_insert("location", frame=f)

# ------------------------------------------------------------
# S5 米白立牌與「梅窗」立體字
# ------------------------------------------------------------
SIGN_W, SIGN_H, SIGN_T, SIGN_R = 2.9, 3.05, 0.10, 0.16
SIGN_TOP = 2.45
SIGN_YAW = math.radians(20)           # 環繞起點與終點的中間角度
SIGN_D = 1.85

outline = []
hw = SIGN_W / 2
for cx, cz, a0 in ((hw - SIGN_R, SIGN_H - SIGN_R, 0), (-hw + SIGN_R, SIGN_H - SIGN_R, 90),
                   (-hw + SIGN_R, SIGN_R, 180), (hw - SIGN_R, SIGN_R, 270)):
    for k in range(9):
        a = math.radians(a0 + 90 * k / 8)
        outline.append((cx + SIGN_R * math.cos(a), cz + SIGN_R * math.sin(a)))
cnt = len(outline)
sv = [(x, -SIGN_T / 2, z) for x, z in outline] + [(x, SIGN_T / 2, z) for x, z in outline]
sf = [tuple(range(cnt)), tuple(range(2 * cnt - 1, cnt - 1, -1))]
for i in range(cnt):
    j = (i + 1) % cnt
    sf.append((j, i, i + cnt, j + cnt))
sign_me = bpy.data.meshes.new("Sign")
sign_me.from_pydata(sv, [], sf)
bm = bmesh.new()
bm.from_mesh(sign_me)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
bm.to_mesh(sign_me)
bm.free()
sign_me.materials.append(M_SIGN)
sign = link(bpy.data.objects.new("Sign", sign_me))
sign.rotation_euler = (0, 0, SIGN_YAW)
md = sign.modifiers.new("Bevel", 'BEVEL')
md.width = 0.012
md.segments = 3
md.limit_method = 'ANGLE'
md.angle_limit = math.radians(40)

tc = bpy.data.curves.new("MeiChuang", 'FONT')
tc.body = "梅窗"
tc.font = bpy.data.fonts.load("C:/Windows/Fonts/msjhbd.ttc")
tc.size = 0.70
tc.extrude = 0.025
tc.bevel_depth = 0.004
tc.bevel_resolution = 2
tc.materials.append(M_TEXT)
text = link(bpy.data.objects.new("SignText", tc))
bpy.context.view_layer.update()
bb = [Vector(c) for c in text.bound_box]
bx = (min(c.x for c in bb) + max(c.x for c in bb)) / 2
by = (min(c.y for c in bb) + max(c.y for c in bb)) / 2
TEXT_Z = SIGN_H - 0.45                # 字的中心高度（立牌局部座標）
text.parent = sign
text.rotation_euler = (math.pi / 2, 0, 0)
text.location = (-bx, -SIGN_T / 2 - 0.022, TEXT_Z - by)

show_from(sign, S5)
show_from(text, S5)
sign_xy = (-math.sin(SIGN_YAW) * SIGN_D, math.cos(SIGN_YAW) * SIGN_D)
z_up = SIGN_TOP - SIGN_H
z_down = -0.6 - SIGN_H                # 起點完全藏在桌面與背板後方
SIGN_DONE = 131
for f in range(S5, SIGN_DONE + 1):
    u = (f - S5) / (SIGN_DONE - S5)
    sign.location = (sign_xy[0], sign_xy[1], z_down + (z_up - z_down) * ease_out(u))
    sign.keyframe_insert("location", frame=f)

# ------------------------------------------------------------
# 燈光：暖色窗光＋窗格影子
# ------------------------------------------------------------
world = bpy.data.worlds.new("WarmWorld")
scene.world = world
world.use_nodes = True
wn = world.node_tree
wn.nodes.clear()
bg = wn.nodes.new("ShaderNodeBackground")
bg.inputs["Color"].default_value = (1.0, 0.95, 0.87, 1)
bg.inputs["Strength"].default_value = 0.38
wo = wn.nodes.new("ShaderNodeOutputWorld")
wn.links.new(bg.outputs[0], wo.inputs["Surface"])

# 陽光改由右前方進來：環繞前後鏡頭看到的背景牆都在受光面
to_sun = Vector((0.42, -0.62, 0.66)).normalized()
sun_q = to_sun.to_track_quat('Z', 'Y')
sd = bpy.data.lights.new("WindowSun", 'SUN')
sd.energy = 1.8                       # 立牌與牆面正對陽光，略降避免過曝
sd.color = (1.0, 0.83, 0.62)
sd.angle = math.radians(1.6)
sun = link(bpy.data.objects.new("WindowSun", sd))
sun.rotation_mode = 'QUATERNION'
sun.rotation_quaternion = sun_q
sun.location = to_sun * 10

# 窗框只負責投影，鏡頭與反射都看不到；位移讓窗格影子避開「梅窗」
win_c = to_sun * 7.5 + sun_q @ Vector((-0.3, 0.2, 0))
bars = []
for k in range(-2, 3):
    w = 0.26 if abs(k) == 2 else 0.12
    bars.append(((w, 6.2, 0.06), Vector((k * 1.5, 0, 0))))
    bars.append(((6.2, w, 0.06), Vector((0, k * 1.5, 0))))
for size, off in bars:
    b = box("WindowBar", size, win_c + sun_q @ off, M_FRAME)
    b.rotation_mode = 'QUATERNION'
    b.rotation_quaternion = sun_q
    b.visible_camera = False
    b.visible_diffuse = False
    b.visible_glossy = False
    b.visible_transmission = False

# 補光放在陽光的另一側
ad = bpy.data.lights.new("SoftFill", 'AREA')
ad.shape = 'RECTANGLE'
ad.size = 1.6
ad.size_y = 3.2
ad.energy = 45
ad.color = (1.0, 0.94, 0.86)
fill = link(bpy.data.objects.new("SoftFill", ad))
fill.location = (-4.2, -3.0, 4.2)
fill.rotation_euler = (Vector((0, 0, 0.8)) - fill.location).to_track_quat('-Z', 'Y').to_euler()
fill.visible_camera = False

# ------------------------------------------------------------
# 攝影機：以杯子軸線為中心的球面座標，俯角即 elev
# ------------------------------------------------------------
cd = bpy.data.cameras.new("Camera")
cd.lens = 50
cd.sensor_width = 36
cam = link(bpy.data.objects.new("Camera", cd))
cam.rotation_mode = 'XYZ'
scene.camera = cam

CAM_D = 9.0
for f in range(1, END + 1):
    # S1 固定 35 度；S2 降到 15 度；S3、S4 固定；S5 往右環繞 40 度
    k = smooth((f - (S2 - 1)) / 23.0)
    elev = math.radians(35 + (15 - 35) * k)
    target_z = 0.35 + (1.0 - 0.35) * k
    orbit = math.radians(40) * smooth((f - (S5 - 1)) / 35.0)
    cam.location = (CAM_D * math.cos(elev) * math.sin(orbit),
                    -CAM_D * math.cos(elev) * math.cos(orbit),
                    target_z + CAM_D * math.sin(elev))
    cam.rotation_euler = (math.pi / 2 - elev, 0, orbit)
    cam.keyframe_insert("location", frame=f)
    cam.keyframe_insert("rotation_euler", frame=f)

scene.frame_set(1)
