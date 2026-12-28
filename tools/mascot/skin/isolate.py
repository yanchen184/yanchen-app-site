"""把範本姿勢圖上的手臂單獨切出來放在素色底，給 klein 換皮用。用法：python isolate.py（輸出到 template/arm_*.png）"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from arms import BENT, area, bent_arm  # noqa: E402
import pose  # noqa: E402

BG = np.array([174, 212, 234], float)
T = HERE / 'template'


def save(name: str, rgb: np.ndarray, alpha: np.ndarray) -> None:
    a = alpha[..., None] / 255.0
    Image.fromarray((rgb * a + BG * (1 - a)).round().astype(np.uint8)).save(T / f'arm_{name}.png')


for n in BENT:
    art, box = bent_arm(T / f'{n}.png', n)
    page = np.zeros((960, 1344, 4), np.uint8)
    page[box[1]:box[3], box[0]:box[2]] = art
    save(n, page[..., :3], page[..., 3])

point = np.array(Image.open(T / 'point.png').convert('RGB'))
m = area([(655, 520), (770, 505), (1160, 400), (1200, 560), (760, 720), (655, 720)]).astype(np.uint8) * 255
bg = np.median(point[:40, -40:].reshape(-1, 3), 0)
m[np.abs(point.astype(int) - bg).max(-1) < 40] = 0
save('point', point, cv2.erode(m, np.ones((3, 3), np.uint8)))

arm, hand = pose.wave_parts(T / 'wave.png')
a = np.maximum(arm[..., 3], hand[..., 3])
rgb = np.where(hand[..., 3:] > 128, hand[..., :3], arm[..., :3])[..., ::-1]
save('wave', rgb[:960, 220:1116], a[:960, 220:1116])
