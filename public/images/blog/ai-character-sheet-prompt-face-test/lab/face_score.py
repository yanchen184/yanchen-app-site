"""設定表與場景圖的臉部相似度（OpenCV YuNet + SFace，cosine；官方建議門檻 0.363）
用法：python face_score.py 設定表.png 場景1.png [場景2.png ...]
模型檔 face_detection_yunet_2023mar.onnx、face_recognition_sface_2021dec.onnx 放在同一個資料夾"""
import sys
from itertools import combinations
from pathlib import Path
import cv2
import numpy as np

HERE = Path(__file__).parent
LIMIT = 0.363
det = cv2.FaceDetectorYN.create(str(HERE / "face_detection_yunet_2023mar.onnx"), "", (0, 0), 0.6)
rec = cv2.FaceRecognizerSF.create(str(HERE / "face_recognition_sface_2021dec.onnx"), "")


def read(path):
    im = cv2.imdecode(np.fromfile(path, np.uint8), cv2.IMREAD_COLOR)
    if im is None:
        sys.exit(f"打不開圖片：{path}")
    return im


def faces(im):
    det.setInputSize(im.shape[1::-1])
    found = det.detect(im)[1]
    out = []
    for f in sorted([] if found is None else found, key=lambda x: -x[2] * x[3]):
        e = rec.feature(rec.alignCrop(im, f)).ravel()
        out.append((f, e / np.linalg.norm(e)))
    return out


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    sheet = faces(read(sys.argv[1]))
    if not sheet:
        sys.exit("設定表上找不到臉，請換大一點的圖")
    biggest = sheet[0][0][2]
    ref = np.array([e for f, e in sheet if f[2] >= biggest * 0.6])
    pairs = [float(a @ b) for a, b in combinations(ref, 2)]
    print(f"設定表：用了 {len(ref)} 張臉" + (f"，彼此平均 {np.mean(pairs):.3f}，最低 {min(pairs):.3f}" if pairs else ""))
    for path in sys.argv[2:]:
        got = faces(read(path))
        if not got:
            print(f"{path}：找不到臉")
            continue
        s = ref @ got[0][1]
        print(f"{path}：平均 {s.mean():.3f}，{(s > LIMIT).sum()}/{len(s)} 過門檻")
