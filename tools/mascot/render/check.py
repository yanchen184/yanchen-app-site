"""檢查影格有沒有跳格：相鄰兩格的差異、頭尾接縫、畫面外框。用法：python check.py <影格根目錄> <動作,動作…>
動作快的地方連續幾格都大，跳格則是孤立的一格：比前後兩格都大 2.5 倍以上才標記。"""
import glob
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image

root, clips = sys.argv[1], sys.argv[2].split(',')


def small(path):
    im = Image.open(path)
    box = im.getchannel('A').getbbox()
    return np.asarray(im.convert('RGBa').resize((216, 270), Image.BOX), np.int16), box, im.size


with ThreadPoolExecutor(8) as pool:
    for c in clips:
        got = list(pool.map(small, sorted(glob.glob(f'{root}/{c}/*.png'))))
        a = [g[0] for g in got]
        d = np.array([np.abs(x - y).mean() for x, y in zip(a, a[1:] + a[:1])])
        top = np.argsort(d)[::-1][:3]
        near = np.maximum(np.roll(d, 1), np.roll(d, -1))
        jump = [int(i) for i in np.nonzero(d > 2.5 * np.maximum(near, 1))[0]]
        edge = [i for i, (_, b, s) in enumerate(got) if b[0] <= 0 or b[1] <= 0 or b[2] >= s[0] or b[3] >= s[1]]
        print(f"{c:6s} {len(a)} 格  中位 {np.median(d):.2f}  最大 {[(int(i), round(float(d[i]), 2)) for i in top]}  接縫 {d[-1]:.2f}  跳格 {jump or '無'}  碰邊 {edge[:3] or '無'}")
