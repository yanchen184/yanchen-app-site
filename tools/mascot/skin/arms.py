"""彎起來的手臂（思考、比讚、拍手）：範本上的外框、關節、要畫在圍巾前面的範圍。"""
import cv2
import numpy as np
from PIL import Image

# 彎起來的手臂：外框是姿勢圖上的粗略多邊形，實際邊緣停在墨線。shift 是放進骨架時的平移，front 是要畫在圍巾前面的範圍（姿勢圖座標）
BENT = {
    'think': {'shift': (120, 0), 'joints': [(690, 580), (758, 668), (652, 556)],
              'poly': [(700, 540), (738, 566), (772, 590), (800, 630), (790, 690), (742, 712), (700, 706), (660, 660), (626, 606), (614, 580), (592, 562), (568, 530), (562, 496), (574, 456), (592, 456), (618, 486), (644, 500), (668, 532)],
              'clean': [(761, 588), (782, 588), (782, 642), (766, 642)],
              'front': [(560, 440), (672, 520), (700, 545), (690, 620), (650, 650), (600, 600), (560, 560)]},
    'thumb': {'shift': (120, 0), 'joints': [(675, 590), (768, 640), (842, 566)],
              'poly': [(676, 572), (764, 558), (812, 505), (826, 486), (832, 426), (866, 422), (880, 474), (922, 482), (928, 566), (894, 584), (874, 624), (820, 688), (762, 704), (690, 684), (672, 678), (650, 676), (650, 572)]},
    'clap': {'shift': (48, 0), 'joints': [(716, 576), (764, 684), (664, 634)],
             'poly': [(690, 566), (716, 546), (734, 566), (762, 580), (800, 624), (816, 680), (800, 726), (758, 734), (706, 722), (664, 676), (640, 640), (640, 620), (626, 600), (622, 520), (642, 502), (672, 506), (688, 530), (690, 568)],
             'inside': [(650, 600), (655, 545)],
             'front': [(610, 490), (690, 500), (692, 580), (722, 602), (712, 640), (680, 690), (610, 660)]},
}
IMG_Y, IMG_X = np.mgrid[:960, :1344]


def area(poly):
    m = np.zeros((960, 1344), np.uint8)
    cv2.fillPoly(m, [np.array(poly, np.int32)], 1)
    return m > 0


def bent_arm(path, name):
    """從姿勢圖取出彎起來的手臂。多邊形外緣到墨線之間的底色、圍巾、衣服都去掉。"""
    a = np.array(Image.open(path).convert('RGB'))
    inside = area(BENT[name]['poly'])
    pale = (a.max(-1) > 105) & inside
    _, lab = cv2.connectedComponents(pale.astype(np.uint8), connectivity=4)
    rim = inside & ~cv2.erode(inside.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    keep_from = [lab[int(y), int(x)] for x, y in BENT[name]['joints'][1:] + BENT[name].get('inside', [])]
    drop = np.isin(lab, [i for i in np.unique(lab[rim]) if i and i not in keep_from])
    blank = np.abs(a.astype(int) - np.median(a[:60, -60:].reshape(-1, 3), 0)).max(-1) < 26
    drop |= cv2.morphologyEx((blank & inside).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    if 'clean' in BENT[name]:                                  # 袖子上的零碎線條補回布色
        a[area(BENT[name]['clean'])] = np.median(a[600:660, 700:750].reshape(-1, 3), 0)
    solid = cv2.morphologyEx((inside & ~drop).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(solid)
    solid = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8) * 255
    alpha = cv2.GaussianBlur(cv2.erode(solid, np.ones((3, 3), np.uint8)), (0, 0), 0.8)
    ys, xs = np.nonzero(alpha)
    box = (xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5)
    return np.dstack([a, alpha])[box[1]:box[3], box[0]:box[2]], box
