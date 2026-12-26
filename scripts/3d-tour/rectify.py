"""把平面圖照片拉正，輸出每公尺 100 px、剛好切齊外牆的圖。

用法：python scripts/3d-tour/rectify.py <照片> <輸出.png> <寬m> <深m> <左上x,y> <右上x,y> <右下x,y> <左下x,y>
四個點是外牆中心線的四個角，在原照片上的像素座標。
"""

import sys

import cv2
import numpy as np

PX_PER_METER = 100


def main() -> None:
    photo, out, width, depth, *corners = sys.argv[1:]
    if len(corners) != 4:
        raise SystemExit("要給四個角：左上 右上 右下 左下")
    image = cv2.imdecode(np.fromfile(photo, np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise SystemExit(f"讀不到圖檔：{photo}")
    source = np.float32([[float(v) for v in c.split(",")] for c in corners])
    w, h = round(float(width) * PX_PER_METER), round(float(depth) * PX_PER_METER)
    target = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
    flat = cv2.warpPerspective(image, cv2.getPerspectiveTransform(source, target), (w, h), flags=cv2.INTER_CUBIC, borderValue=(255, 255, 255))
    cv2.imencode(".png", flat)[1].tofile(out)
    print(f"{out} {w}x{h}")


if __name__ == "__main__":
    main()
