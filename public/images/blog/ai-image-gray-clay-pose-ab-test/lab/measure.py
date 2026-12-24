"""量測每張生成圖：關節偏移（DWPose）、顏色留下多少（Lab 色度直方圖重疊）。
用法：python measure.py <dwpose.onnx> <圖片資料夾> <輸出.json>
檔名格式：<姿勢>__<方式>__<seed>.png；參考圖在 src/<姿勢>_ref.png"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import cv2, numpy as np
from dw import DW, compare

pose_model, folder, out = sys.argv[1:4]
HERE = Path(__file__).parent
files = sorted(Path(folder).glob('*__*__*.png'))
dw = DW(pose_model, threads=2)
refs = {g: HERE / f'src/{g}_ref.png' for g in ('g1', 'g2', 'g3')}

def chroma(path):
    lab = cv2.cvtColor(cv2.resize(cv2.imread(str(path)), (256, 384), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2LAB)
    h = cv2.calcHist([lab], [1, 2], None, [24, 24], [60, 200, 60, 200])
    return h / h.sum()

ref_pose = {g: dw(p) for g, p in refs.items()}
ref_color = {g: chroma(p) for g, p in refs.items()}

def one(p):
    g, how, seed = p.stem.split('__')
    return dict(pose=g, how=how, seed=int(seed), color=round(float(np.minimum(chroma(p), ref_color[g]).sum()), 3),
                **compare(ref_pose[g], dw(p)))

cv2.setNumThreads(1)
with ThreadPoolExecutor(6) as ex:
    rows = list(ex.map(one, files))
json.dump(rows, open(out, 'w'))
print(len(rows), 'images')
