"""側面的低筒球鞋：用向量畫，跟角色圖正面那雙同樣的鞋帶、鞋頭線、鞋底厚度。鞋頭朝右，(0, 0) 是踝，往下是正的，GROUND 是鞋底。

skin.json 的欄位 low_shoe：color 鞋面顏色、heel 與 toe 是鞋跟、鞋尖離踝多遠、hem 是側面褲口的高度（骨架的 y）"""
import numpy as np

from cloth import BLACK, Pad
from limb import INK, smooth

ANKLE, GROUND = 1118, 124
SOLE = 21                       # 鞋底連描邊的厚度
THIN = 4.6                      # 鞋面裡的線


def sneaker(spec: dict, px: float) -> tuple[np.ndarray, tuple]:
    heel, toe, white, tread = spec['heel'], spec['toe'], spec['color'], spec.get('sole', spec['color'])
    low, top = GROUND - INK / 2, GROUND - SOLE
    box = (heel - 10, -34, toe + 10, GROUND + 2)
    pad = Pad(box, px)
    upper = smooth([(heel + 3, top), (heel + 1, 66), (heel + 6, 34), (heel + 12, 20), (-14, 17), (10, 10), (24, 9), (34, 18), (toe - 44, 44), (toe - 27, 51), (toe - 12, 64), (toe - 3, 82), (toe, top)])
    pad.fill(upper, white)
    pad.stroke(upper, (INK, INK), BLACK)
    pad.stroke(smooth([(toe - 41, 48), (toe - 52, 62), (toe - 57, 82), (toe - 56, top)]), (THIN, THIN), BLACK)          # 鞋頭
    pad.stroke(smooth([(6, 14), (4, 34), (14, 52), (toe - 55, 68)]), (THIN, THIN), BLACK)                                # 鞋帶孔的那一片
    for k in range(4):                                                                                                    # 鞋帶
        a = np.array([28 + k * (toe - 74) / 4, 13 + k * 8.2])
        bar = np.stack([a + (3, 1), a + (-9, 7), a + (-17, 15)])
        pad.stroke(smooth(bar), (10.5, 10.5), BLACK)
        pad.stroke(smooth(bar), (4.6, 4.6), white)
    sole = np.array([(heel, top), (toe + 1, top), (toe + 2, top + 7), (toe - 3, low - 4), (toe - 14, low), (heel + 8, low), (heel + 1, low - 4), (heel, top)], float)
    pad.fill(sole, tread)
    pad.stroke(np.concatenate([sole, sole[1:2]]), (INK, INK), BLACK)
    return pad.done(), box
