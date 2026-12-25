"""24 種運鏡的提示詞，以及「怎樣算照做」的判準。

SHOTS：代號 -> 提示詞裡唯一會換掉的那一句。
EXPECT：代號 -> 判準。輸入是 camera_judge.feats() 的特徵，輸出 True 代表方向與動作類型都對。
dx 正 = 畫面內容往右流（鏡頭往左）；dy 正 = 畫面內容往下流（鏡頭往上）；zoom > 1 = 推近。"""
import math
from rules import judge

SCENE = ("a young woman in a red coat standing alone in the middle of a quiet rainy Taipei street at night, "
         "neon signs reflecting on wet asphalt, cinematic lighting")
SHOTS = {
    'vague': "Make it look good and cinematic.",
    'static': "Static locked-off shot: the camera is on a tripod and does not move at all.",
    'handheld': "Handheld camera: subtle natural shake, as if held by a person standing still.",
    'pan': "Pan right: the camera stays in place and turns slowly from left to right, until the woman leaves the frame on the left.",
    'tilt': "Tilt up: the camera stays in place and tilts up from the street to the night sky.",
    'roll': "Camera roll: the camera rotates clockwise around its lens axis into a tilted dutch angle.",
    'dolly_in': "Slow dolly in: the camera moves steadily forward toward the woman, from a wide shot to a medium close-up.",
    'dolly_out': "Dolly out: the camera pulls back steadily away from the woman and reveals the whole street.",
    'truck': "Truck left: the camera slides sideways to the left parallel to the street, the woman stays in frame.",
    'pedestal': "Pedestal up: the camera rises vertically from waist height to above her head, always looking straight ahead.",
    'tracking': "Tracking shot: she turns and walks away down the street, and the camera follows her from behind at the same speed.",
    'leading': "Leading shot: she walks toward the camera, and the camera moves backward in front of her at the same speed.",
    'orbit': "Orbit shot: the camera circles 180 degrees around the woman at eye level, keeping her centered.",
    'crane_up': "Crane up shot: the camera rises high above the street, tilting down, revealing the whole neon-lit block.",
    'crane_down': "Crane down shot: the camera descends from high above down to street level in front of the woman.",
    'drone': "Aerial drone shot: the camera flies forward high over the street and past the woman.",
    'fpv': "FPV drone shot: the camera dives fast between the buildings and races forward along the street.",
    'zoom_in': "Slow optical zoom in on her face: the camera itself does not move, only the focal length changes.",
    'crash_zoom': "Crash zoom: a sudden fast zoom in onto the woman's face.",
    'dolly_zoom': "Dolly zoom, vertigo effect: the background stretches away while the woman stays the same size.",
    'rack_focus': "Rack focus: focus shifts from the neon signs in the background to her face, the camera does not move.",
    'whip_pan': "Whip pan: the camera whips very fast to the right with strong motion blur.",
    'bullet': "Bullet time: she and the raindrops are frozen in mid-air while the camera circles around her.",
    'pov': "First-person POV shot: walking forward down the street toward the woman.",
    'oner': "One continuous long take: the camera glides forward, passes the woman and turns to look back at her.",
}
def lz(d): return math.log(d['zoom'])
EXPECT = {  # 門檻在標準答案影片與 25 支試跑影片上訂好後固定，再拿去評其他影片
    'vague': lambda d: None,
    'static': lambda d: abs(lz(d)) < .09 and abs(d['dx']) < .06 and abs(d['dy']) < .10 and abs(d['roll']) < 3,
    'handheld': lambda d: judge(d) == '晃動',
    'pan': lambda d: d['dx'] < -.12,
    'tilt': lambda d: d['dy'] > .12,
    'roll': lambda d: abs(d['roll']) > 10,
    'dolly_in': lambda d: lz(d) > .12,
    'dolly_out': lambda d: lz(d) < -.12,
    'truck': lambda d: d['dx'] > .07,
    'pedestal': lambda d: d['dy'] > .08,
    'tracking': lambda d: lz(d) > .12,
    'leading': lambda d: lz(d) < -.12,
    'orbit': lambda d: abs(d['dx']) > .4,
    'crane_up': lambda d: d['dy'] < -.12,   # 鏡頭升高同時往下看，畫面內容往上流
    'crane_down': lambda d: d['dy'] > .12,
    'drone': lambda d: lz(d) > .12,
    'fpv': lambda d: lz(d) > .7,
    'zoom_in': lambda d: lz(d) > .12,
    'crash_zoom': lambda d: d['peak_zoom'] > .12,
    'dolly_zoom': lambda d: judge(d) == '滑動變焦',
    'rack_focus': lambda d: None,           # 光流量不到對焦，只用眼睛看
    'whip_pan': lambda d: d['peak_move'] > .10 and d['dx'] < 0,
    'bullet': lambda d: abs(d['dx']) > .4,
    'pov': lambda d: lz(d) > .12,
    'oner': lambda d: lz(d) > .12 and abs(d['dx']) > .3,
}
def prompt(shot): return f'{SHOTS[shot]} {SCENE}'
