import bpy
import math
from mathutils import Vector, Matrix

# 本版修正 S3 停車位置、S7 遮擋、S8 曝光／字色／停車位置；尚未重新算圖驗證

# ============================================================
# 場景初始化
# ============================================================
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)

scene = bpy.context.scene
scene.frame_start = 1
scene.frame_end = 192
scene.render.fps = 24
scene.render.fps_base = 1.0
scene.render.use_motion_blur = False   # 避免鏡頭切換處產生拖影


# ============================================================
# 工具函式
# ============================================================
def clamp01(t):
    return max(0.0, min(1.0, t))


def smooth(t):
    t = clamp01(t)
    return t * t * (3 - 2 * t)


def make_mat(name, color, rough=0.5, metal=0.0, emit=0.0, spec=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    p = nt.nodes.new("ShaderNodeBsdfPrincipled")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Specular IOR Level"].default_value = spec
    p.inputs["Emission Color"].default_value = (*color, 1)
    p.inputs["Emission Strength"].default_value = emit
    nt.links.new(p.outputs["BSDF"], out.inputs["Surface"])
    m.diffuse_color = (*color, 1)
    return m


def link_mesh(name, verts, faces, mat, loc, parent, bevel=0.0, smooth_fn=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    if mat:
        me.materials.append(mat)
    if smooth_fn:
        for p in me.polygons:
            p.use_smooth = smooth_fn(p)
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    ob.location = loc
    if parent:
        ob.parent = parent
    if bevel > 0:
        b = ob.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = 4
        b.limit_method = 'ANGLE'
        b.angle_limit = math.radians(30)
    return ob


def add_box(name, size, loc, mat, parent=None, bevel=0.0):
    x, y, z = size[0] / 2, size[1] / 2, size[2] / 2
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z),
         (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4),
         (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return link_mesh(name, v, f, mat, loc, parent, bevel)


def add_cyl(name, r, depth, loc, mat, parent=None, axis='Z', bevel=0.0, n=64):
    rot = Matrix.Identity(3)
    if axis == 'Y':
        rot = Matrix.Rotation(math.radians(90), 3, 'X')
    elif axis == 'X':
        rot = Matrix.Rotation(math.radians(90), 3, 'Y')
    v = []
    for z in (-depth / 2, depth / 2):
        for i in range(n):
            a = 2 * math.pi * i / n
            v.append(rot @ Vector((r * math.cos(a), r * math.sin(a), z)))
    f = [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    f.append(tuple(range(n - 1, -1, -1)))
    f.append(tuple(range(n, 2 * n)))
    return link_mesh(name, v, f, mat, loc, parent, bevel,
                     lambda p: len(p.vertices) == 4)


def add_sphere(name, r, loc, mat, parent=None, seg=40, rings=20):
    v = [(0, 0, r)]
    for j in range(1, rings):
        t = math.pi * j / rings
        for i in range(seg):
            a = 2 * math.pi * i / seg
            v.append((r * math.sin(t) * math.cos(a),
                      r * math.sin(t) * math.sin(a),
                      r * math.cos(t)))
    v.append((0, 0, -r))
    last = len(v) - 1
    f = []
    for i in range(seg):
        k = (i + 1) % seg
        f.append((0, 1 + i, 1 + k))
        for j in range(rings - 2):
            a = 1 + j * seg
            b = a + seg
            f.append((a + i, b + i, b + k, a + k))
        c = 1 + (rings - 2) * seg
        f.append((c + i, last, c + k))
    return link_mesh(name, v, f, mat, loc, parent, 0.0, lambda p: True)


def set_interp(idblock, mode='LINEAR'):
    ad = idblock.animation_data
    if ad and ad.action:
        for fc in ad.action.fcurves:
            for k in fc.keyframe_points:
                k.interpolation = mode


# ============================================================
# 材質
# ============================================================
M_floor = make_mat("Floor", (0.20, 0.23, 0.29), 0.45)
M_wall = make_mat("WallInside", (0.30, 0.36, 0.48), 0.8)
M_ceil = make_mat("Ceiling", (0.16, 0.19, 0.26), 0.9)
M_cream = make_mat("WallOutside", (0.86, 0.74, 0.50), 0.8)
M_ground = make_mat("OutsideGround", (0.70, 0.60, 0.43), 0.9)
M_post = make_mat("RackPost", (0.06, 0.09, 0.16), 0.4, 0.4)
M_board = make_mat("RackBoard", (0.36, 0.40, 0.46), 0.45, 0.3)
M_brown = make_mat("CartonBrown", (0.50, 0.27, 0.11), 0.8)
M_tape = make_mat("CartonTape", (0.68, 0.48, 0.26), 0.5)
M_blue = make_mat("CartonBlue", (0.02, 0.13, 0.80), 0.5, 0.0, 0.08)
M_btape = make_mat("BlueTape", (0.25, 0.45, 0.95), 0.4)
M_yellow = make_mat("RobotYellow", (0.95, 0.50, 0.02), 0.3)
M_white = make_mat("EyeWhite", (0.95, 0.95, 0.95), 0.2, 0.0, 0.7)
M_black = make_mat("WheelBlack", (0.012, 0.012, 0.014), 0.6)
M_hub = make_mat("WheelHub", (0.60, 0.62, 0.65), 0.35, 0.5)
M_grey = make_mat("ArmGrey", (0.24, 0.25, 0.27), 0.35, 0.4)
M_rubber = make_mat("SuctionCup", (0.05, 0.05, 0.055), 0.7)
M_door = make_mat("DoorSlat", (0.24, 0.28, 0.33), 0.4, 0.5)
M_bin = make_mat("GreyBin", (0.17, 0.21, 0.28), 0.7)
M_line = make_mat("FloorLine", (0.75, 0.68, 0.35), 0.6)
M_red = make_mat("TextRed", (0.62, 0.004, 0.004), 0.6, 0.0, 0.08, 0.15)

# ============================================================
# 倉庫（室內 x:-10~8, y:-10~6, z:0~6）
# ============================================================
DOOR_Y = -1.5
DOOR_W = 3.0
DOOR_H = 2.9
D0, D1 = DOOR_Y - DOOR_W / 2, DOOR_Y + DOOR_W / 2

add_box("Floor", (18.1, 16.4, 0.2), (-1.05, -2, -0.1), M_floor)
add_box("OutsideGround", (39.9, 80, 0.2), (-30.05, -2, -0.1), M_ground)
add_box("Ceiling", (18.6, 16.6, 0.2), (-0.9, -2, 6.1), M_ceil)
add_box("WallBack", (18.4, 0.2, 6), (-0.9, 6.1, 3), M_wall)
add_box("WallFront", (18.4, 0.2, 6), (-0.9, -10.1, 3), M_wall)
add_box("WallRight", (0.2, 16.4, 6), (8.1, -2, 3), M_wall)

# 有門洞的左牆：內層冷灰、外層奶油色
for tag, wx, mat in (("In", -9.95, M_wall), ("Out", -10.05, M_cream)):
    add_box("DoorWallA" + tag, (0.1, D0 + 10.2, 6),
            (wx, (D0 - 10.2) / 2, 3), mat)
    add_box("DoorWallB" + tag, (0.1, 6.2 - D1, 6),
            (wx, (D1 + 6.2) / 2, 3), mat)
    add_box("DoorLintel" + tag, (0.1, DOOR_W, 6 - DOOR_H),
            (wx, DOOR_Y, (6 + DOOR_H) / 2), mat)

# 行走路線地面標線
for ly in (-2.6, -0.62):
    add_box("FloorLine", (17.0, 0.06, 0.004), (-1.2, ly, 0.002), M_line)

# S7 背景用的灰色物流箱
for bx, bz, s in ((-8.7, 0.45, 0.9), (-7.6, 0.45, 0.9), (-8.2, 1.35, 0.9),
                  (-5.2, 0.45, 0.9), (-4.1, 0.45, 0.9)):
    add_box("GreyBin", (s, s, s - 0.02), (bx, -9.2, bz), M_bin, bevel=0.03)

# ============================================================
# 三座三層貨架
# ============================================================
BOARD_TOPS = (0.2, 1.3, 2.4)
BOX = 0.45


def add_carton(name, loc, mat, tape):
    b = add_box(name, (BOX, BOX, BOX), loc, mat, bevel=0.012)
    add_box(name + "_tapeTop", (0.07, BOX - 0.03, 0.003),
            (0, 0, BOX / 2 + 0.0005), tape, b)
    add_box(name + "_tapeFront", (0.07, 0.003, 0.14),
            (0, -BOX / 2 - 0.0005, BOX / 2 - 0.085), tape, b)
    return b


for idx, rx in enumerate((-2.6, 0.0, 2.6)):
    for sx in (-1, 1):
        for sy in (-0.35, 0.35):
            add_box(f"Rack{idx}_post", (0.06, 0.06, 3.2),
                    (rx + sx, sy, 1.6), M_post)
    for zt in BOARD_TOPS:
        add_box(f"Rack{idx}_board", (1.98, 0.70, 0.05),
                (rx, 0, zt - 0.025), M_board)
    # 依分鏡：下層偏左、上層偏右各一個褐色紙箱
    add_carton(f"Brown{idx}_low", (rx - 0.5, -0.05, BOARD_TOPS[0] + BOX / 2),
               M_brown, M_tape)
    add_carton(f"Brown{idx}_top", (rx + 0.42, -0.05, BOARD_TOPS[2] + BOX / 2),
               M_brown, M_tape)

blue_start = Vector((0, -0.10, BOARD_TOPS[1] + BOX / 2))
blue = add_carton("BlueBox", blue_start, M_blue, M_btape)

# ============================================================
# 機器人（本地座標面向 +X）
# ============================================================
BODY_R, BODY_TOP, WHEEL_R, TRACK = 0.45, 1.55, 0.25, 0.54

robot = bpy.data.objects.new("Robot", None)
scene.collection.objects.link(robot)

add_cyl("RobotBody", BODY_R, BODY_TOP - 0.18,
        (0, 0, (BODY_TOP + 0.18) / 2), M_yellow, robot, bevel=0.07, n=96)
add_cyl("RobotAxle", 0.05, TRACK * 2, (0, 0, WHEEL_R), M_grey, robot, axis='Y')

for s in (-1, 1):
    a = math.radians(24) * s
    add_sphere("RobotEye", 0.10,
               (0.42 * math.cos(a), 0.42 * math.sin(a), 1.13), M_white, robot)

wheels = []
for s in (1, -1):    # +1 為左輪、-1 為右輪
    w = add_cyl("RobotWheel", WHEEL_R, 0.14, (0, s * TRACK, WHEEL_R),
                M_black, robot, axis='Y', bevel=0.025)
    add_cyl("WheelHub", 0.06, 0.17, (0, 0, 0), M_hub, w, axis='Y')
    for k in range(3):   # 三根輻條，讓轉動看得出來
        ang = k * 2 * math.pi / 3
        sp = add_box("WheelSpoke", (0.15, 0.155, 0.04),
                     (0.105 * math.cos(ang), 0, -0.105 * math.sin(ang)),
                     M_hub, w)
        sp.rotation_euler = (0, ang, 0)
    wheels.append((s, w))

# 手臂：肩、上臂、肘、前臂、腕、吸盤
c45 = math.cos(math.radians(45))
SHOULDER = Vector((0.55 * c45, 0.55 * c45, 1.3))
ARM_L = 0.85
WRIST = 0.32           # 腕關節到吸盤底面的距離
POLE = Vector((0.25, 0.25, 0.94))

add_sphere("ArmShoulder", 0.10, SHOULDER, M_grey, robot)
upper = add_cyl("ArmUpper", 0.05, ARM_L, (0, 0, 0), M_grey, robot, n=32)
fore = add_cyl("ArmFore", 0.045, ARM_L, (0, 0, 0), M_grey, robot, n=32)
elbow = add_sphere("ArmElbow", 0.075, (0, 0, 0), M_grey, robot)
wrist = add_sphere("ArmWrist", 0.06, (0, 0, 0), M_grey, robot)
rod = add_cyl("ArmRod", 0.03, WRIST - 0.03, (0, 0, 0), M_grey, robot, n=32)
cup = add_cyl("ArmSuctionCup", 0.08, 0.04, (0, 0, 0), M_rubber, robot, n=32)
for o in (upper, fore):
    o.rotation_mode = 'QUATERNION'

# ============================================================
# 機器人動作
# ============================================================
PARK = Vector((-0.7, -1.5, 0))     # 停在中間貨架（x:-1~1）前方
X_IN = -6.4
V_IN = (PARK.x - X_IN) / 34.0      # 等速 23 格 + 減速 22 格
X7A, X7B = -7.3, -8.9              # S7：開向門口，全程不被門框遮住
V_OUT = (X7A - X7B) / 23.0
X8A, X8B = -10.42, -10.7           # S8：滑出門口，停在日光中
S8_STOP = 8.0


def robot_pose(f):
    """回傳 (x, yaw)"""
    if f <= 25:
        return X_IN, 0.0
    if f <= 48:
        return X_IN + V_IN * (f - 25), 0.0
    if f <= 70:
        t = f - 48
        return X_IN + V_IN * 23 + V_IN * (t - t * t / 44.0), 0.0
    if f <= 144:
        # S6 原地轉 180 度，途中正面會朝向鏡頭
        return PARK.x, -math.pi * smooth((f - 121) / 21.0)
    if f <= 168:
        return X7A - V_OUT * (f - 145), -math.pi
    u = clamp01((f - 169) / S8_STOP)
    return X8A + (X8B - X8A) * (2 * u - u * u), -math.pi


GRIP_Z = BOARD_TOPS[1] + BOX + WRIST     # 吸盤碰到紙箱頂面時的腕高
HEAD_Z = BODY_TOP + BOX + WRIST          # 紙箱放在頭頂時的腕高
REST = PARK + SHOULDER + Vector((0.35, 0.35, 0.35))
CONTACT = 92
OUT_X = PARK.x + 1.1                     # 紙箱抽出後的 x，與車身保持距離

# 腕關節路徑（機器人停妥時的世界座標）
wrist_keys = [
    (72, REST),
    (80, Vector((0.10, -0.50, GRIP_Z + 0.10))),
    (88, Vector((0, -0.10, GRIP_Z + 0.10))),
    (CONTACT, Vector((0, -0.10, GRIP_Z))),
    (96, Vector((0, -0.10, GRIP_Z))),
    (99, Vector((0, -0.10, GRIP_Z + 0.05))),        # 微抬離層板
    (105, Vector((OUT_X, -0.74, GRIP_Z + 0.05))),   # 水平抽出貨架
    (108, Vector((OUT_X, -0.74, HEAD_Z + 0.10))),   # 上升
    (116, Vector((PARK.x, PARK.y, HEAD_Z + 0.10))), # 移到頭頂上方
    (119, Vector((PARK.x, PARK.y, HEAD_Z))),        # 放下
]


def wrist_local(f):
    if f <= wrist_keys[0][0]:
        return wrist_keys[0][1] - PARK
    for (fa, a), (fb, b) in zip(wrist_keys, wrist_keys[1:]):
        if f <= fb:
            return a.lerp(b, smooth((f - fa) / (fb - fa))) - PARK
    return wrist_keys[-1][1] - PARK


def solve_elbow(w):
    d = w - SHOULDER
    dist = min(d.length, ARM_L * 2 - 0.001)
    u = d.normalized()
    side = (POLE - u * POLE.dot(u)).normalized()
    h = math.sqrt(ARM_L ** 2 - (dist / 2) ** 2)
    return SHOULDER + u * (dist / 2) + side * h


def key_segment(ob, a, b, f):
    ob.location = (a + b) / 2
    ob.rotation_quaternion = (b - a).to_track_quat('Z', 'Y')
    ob.keyframe_insert("location", frame=f)
    ob.keyframe_insert("rotation_quaternion", frame=f)


def key_loc(ob, p, f):
    ob.location = p
    ob.keyframe_insert("location", frame=f)


roll = {1: 0.0, -1: 0.0}
prev_x, prev_yaw = robot_pose(1)

for f in range(1, 193):
    x, yaw = robot_pose(f)
    robot.location = (x, PARK.y, 0)
    robot.rotation_euler = (0, 0, yaw)
    robot.keyframe_insert("location", frame=f)
    robot.keyframe_insert("rotation_euler", frame=f)

    # 輪子轉角 = 行進距離 / 半徑；原地轉身時左右輪反向（鏡頭切換處不計位移）
    forward = 0.0 if f in (145, 169) else (x - prev_x) * math.cos(yaw)
    dyaw = yaw - prev_yaw
    for s, w in wheels:
        roll[s] += (forward - s * TRACK * dyaw) / WHEEL_R
        w.rotation_euler = (0, roll[s], 0)
        w.keyframe_insert("rotation_euler", frame=f)
    prev_x, prev_yaw = x, yaw

    # 手臂
    wl = wrist_local(f)
    el = solve_elbow(wl)
    key_segment(upper, SHOULDER, el, f)
    key_segment(fore, el, wl, f)
    key_loc(elbow, el, f)
    key_loc(wrist, wl, f)
    key_loc(rod, wl - Vector((0, 0, (WRIST - 0.03) / 2)), f)
    key_loc(cup, wl - Vector((0, 0, WRIST - 0.02)), f)

    # 藍色紙箱：接觸後完全跟隨手臂末端
    if f < CONTACT:
        pos, rz = blue_start, 0.0
    else:
        m = Matrix.Translation((x, PARK.y, 0)) @ Matrix.Rotation(yaw, 4, 'Z')
        pos, rz = m @ (wl - Vector((0, 0, WRIST + BOX / 2))), yaw
    blue.location = pos
    blue.rotation_euler = (0, 0, rz)
    blue.keyframe_insert("location", frame=f)
    blue.keyframe_insert("rotation_euler", frame=f)

for o in [robot, upper, fore, elbow, wrist, rod, cup, blue] + [w for _, w in wheels]:
    set_interp(o)

# ============================================================
# 鐵捲門：葉片上升並捲入門箱
# ============================================================
CURTAIN_X = -9.8
HOUSING = Vector((-9.6, DOOR_Y, 3.25))
add_box("DoorHousing", (0.6, DOOR_W + 0.3, 0.6), HOUSING, M_door, bevel=0.03)
for ry in (D0 - 0.05, D1 + 0.05):
    add_box("DoorRail", (0.12, 0.10, 2.95), (CURTAIN_X, ry, 1.475), M_post)


def door_open(f):
    return smooth((f - 145) / 13.0)


for i in range(20):
    slat = add_box(f"DoorSlat{i:02d}", (0.035, DOOR_W, 0.146),
                   (CURTAIN_X, DOOR_Y, 0.075 + 0.15 * i), M_door, bevel=0.012)
    for f in range(144, 160):
        z = 0.075 + 0.15 * i + 2.95 * door_open(f)
        if z <= HOUSING.z:
            slat.location = (CURTAIN_X, DOOR_Y, z)
            slat.rotation_euler = (0, 0, 0)
        else:
            a = (z - HOUSING.z) / 0.2
            slat.location = (HOUSING.x - 0.2 * math.cos(a), DOOR_Y,
                             HOUSING.z + 0.2 * math.sin(a))
            slat.rotation_euler = (0, a, 0)
        slat.keyframe_insert("location", frame=f)
        slat.keyframe_insert("rotation_euler", frame=f)
    set_interp(slat)

# ============================================================
# 紅色立體字「送達」
# ============================================================
font = bpy.data.fonts.load("C:/Windows/Fonts/msjhbd.ttc")
tc = bpy.data.curves.new("DeliveredText", 'FONT')
tc.body = "送達"
tc.font = font
tc.size = 1.1
tc.extrude = 0.10
tc.bevel_depth = 0.012
tc.bevel_resolution = 2
tc.align_x = 'CENTER'
tc.align_y = 'CENTER'
tc.materials.append(M_red)
text = bpy.data.objects.new("DeliveredText", tc)
scene.collection.objects.link(text)
text.location = (-10.7, DOOR_Y, 3.42)
text.rotation_euler = (math.radians(90), 0, math.radians(-90))

for f, s in ((1, 0.001), (170, 0.001), (180, 1.12), (184, 1.0), (192, 1.0)):
    text.scale = (s, s, s)
    text.keyframe_insert("scale", frame=f)
set_interp(text, 'BEZIER')
for fc in text.animation_data.action.fcurves:
    for k in fc.keyframe_points:
        k.handle_left_type = 'AUTO_CLAMPED'
        k.handle_right_type = 'AUTO_CLAMPED'
    fc.update()
for f, h in ((1, True), (170, True), (171, False)):
    text.hide_render = h
    text.hide_viewport = h
    text.keyframe_insert("hide_render", frame=f)
    text.keyframe_insert("hide_viewport", frame=f)


# ============================================================
# 燈光
# ============================================================
def add_area(name, loc, target, size, energy, color):
    d = bpy.data.lights.new(name, 'AREA')
    d.shape = 'SQUARE'
    d.size = size
    d.energy = energy
    d.color = color
    o = bpy.data.objects.new(name, d)
    scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False
    return o


COOL = (0.55, 0.72, 1.0)
cool_lights = [
    (add_area("CoolKey", (1.5, -6.0, 5.5), (-0.5, -0.3, 1.0), 3.5, 680, COOL), 680),
    (add_area("CoolLeft", (-5.5, -5.0, 5.5), (-3.5, -1.0, 0.5), 3.0, 380, COOL), 380),
    (add_area("CoolDoor", (-7.2, 2.5, 5.5), (-8.0, -2.0, 0.5), 2.5, 330, COOL), 330),
    (add_area("CoolRim", (0.5, 4.5, 5.3), (0, 0, 1.5), 3.0, 260, (0.35, 0.55, 1.0)), 260),
]
for o, e in cool_lights:
    for f, k in ((1, 1.0), (147, 1.0), (168, 0.4), (192, 0.4)):
        o.data.energy = e * k
        o.data.keyframe_insert("energy", frame=f)
    set_interp(o.data)

# 暖色日光：從門外斜射進來；S8 正面直射，降低強度避免過曝
sd = bpy.data.lights.new("WarmSun", 'SUN')
sd.color = (1.0, 0.77, 0.48)
sd.angle = math.radians(1.5)
sun = bpy.data.objects.new("WarmSun", sd)
scene.collection.objects.link(sun)
sun.location = (-18, 2, 9)
sun.rotation_euler = Vector((1.0, -0.30, -0.50)).to_track_quat('-Z', 'Y').to_euler()
for f, e in ((1, 0.0), (144, 0.0), (145, 4.5), (169, 1.9), (192, 1.9)):
    sd.energy = e
    sd.keyframe_insert("energy", frame=f)
set_interp(sd, 'CONSTANT')

# 門口柔光，隨捲門開啟增強；S8 關閉（離機器人太近會過曝）
glow = add_area("WarmDoorGlow", (-11.3, DOOR_Y, 1.7), (-6.0, DOOR_Y, 0.8),
                2.6, 0, (1.0, 0.76, 0.46))
for f in range(144, 160):
    glow.data.energy = 300 * door_open(f)
    glow.data.keyframe_insert("energy", frame=f)
for f, e in ((168, 300), (169, 0), (192, 0)):
    glow.data.energy = e
    glow.data.keyframe_insert("energy", frame=f)
set_interp(glow.data)

# 世界背景：夜間深藍，門打開後的室外為暖色
world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
wn = world.node_tree
wn.nodes.clear()
wo = wn.nodes.new("ShaderNodeOutputWorld")
bg = wn.nodes.new("ShaderNodeBackground")
wn.links.new(bg.outputs["Background"], wo.inputs["Surface"])
for f, c, s in ((1, (0.02, 0.04, 0.10, 1), 0.3),
                (145, (1.0, 0.84, 0.58, 1), 0.85),
                (169, (1.0, 0.84, 0.58, 1), 0.38)):
    bg.inputs["Color"].default_value = c
    bg.inputs["Strength"].default_value = s
    bg.inputs["Color"].keyframe_insert("default_value", frame=f)
    bg.inputs["Strength"].keyframe_insert("default_value", frame=f)
set_interp(wn, 'CONSTANT')

# ============================================================
# 攝影機
# ============================================================
cd = bpy.data.cameras.new("Camera")
cd.sensor_width = 36
cd.clip_end = 200
cam = bpy.data.objects.new("Camera", cd)
scene.collection.objects.link(cam)
scene.camera = cam

A_POS, A_TGT = Vector((1.95, -7.2, 1.9)), Vector((-1.1, -0.9, 1.35))
B_POS, B_TGT = Vector((2.2, -6.3, 1.8)), Vector((-0.25, -0.8, 1.15))
C_POS = B_POS + (B_POS - B_TGT) * 0.14


def camera_pose(f):
    """回傳 (位置, 目標, 焦距)"""
    if f <= 24:                                   # S1 全景
        return Vector((0, -8.4, 1.8)), Vector((0, 0, 1.55)), 35
    if f <= 48:                                   # S2 固定
        return A_POS, A_TGT, 37
    if f <= 72:                                   # S3 跟拍並推近
        t = smooth((f - 48) / 23.0)
        return A_POS.lerp(B_POS, t), A_TGT.lerp(B_TGT, t), 37
    if f <= 120:                                  # S4、S5 固定
        return B_POS, B_TGT, 37
    if f <= 144:                                  # S6 略微拉遠
        return B_POS.lerp(C_POS, smooth((f - 120) / 23.0)), B_TGT, 37
    if f <= 168:                                  # S7 側面跟拍
        x, _ = robot_pose(f)
        t = (X7A - x) / (X7A - X7B)
        p = Vector((-6.9 - 1.0 * t, 4.0, 1.75))
        yaw = math.radians(15 - 3 * t)
        return p, p + Vector((-math.sin(yaw), -math.cos(yaw), -0.03)), 24
    return (Vector((-19.5, DOOR_Y, 2.1)),         # S8 正面
            Vector((-10.5, DOOR_Y, 2.0)), 40)


for f in range(1, 193):
    p, t, lens = camera_pose(f)
    cam.location = p
    cam.rotation_euler = (t - p).to_track_quat('-Z', 'Y').to_euler()
    cd.lens = lens
    cam.keyframe_insert("location", frame=f)
    cam.keyframe_insert("rotation_euler", frame=f)
    cd.keyframe_insert("lens", frame=f)
set_interp(cam)
set_interp(cd)

scene.frame_set(1)
