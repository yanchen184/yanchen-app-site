"""量測一批影片並對照判準。用法：python score.py <影片資料夾> <輸出.jsonl>（量過的會跳過）
影片檔名：<代號>__s<seed>_00001_.mp4"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import cv2
from camera_judge import feats
from rules import judge
from terms import EXPECT
folder, out = Path(sys.argv[1]), Path(sys.argv[2])
done = {json.loads(l)['name'] for l in out.open()} if out.exists() else set()
todo = [p for p in sorted(folder.glob('*__s*_00001_.mp4')) if p.stem[:-7] not in done]
cv2.setNumThreads(1)
with ThreadPoolExecutor(8) as ex, out.open('a') as fh:
    for p, f in zip(todo, ex.map(feats, todo)):
        shot = p.stem.split('__')[0]
        fh.write(json.dumps(dict(name=p.stem[:-7], shot=shot, type=judge(f), ok=EXPECT[shot](f), **{k: round(v, 3) for k, v in f.items()}), ensure_ascii=False) + '\n')
print(len(todo), 'measured')
