"""抽影格：每 GRID 秒取一格，去掉和上一張幾乎相同的，檔名用影片時間點 mm-ss.jpg。

用法：python extract_frames.py <video> <out_dir> [最多張數=40]
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

GRID = 2
MIN_DIFF = 1.5


def thumb(path: Path) -> np.ndarray:
    return np.asarray(Image.open(path).convert("L").resize((160, 90)), dtype=np.float32)


def main() -> None:
    video, out = sys.argv[1], Path(sys.argv[2])
    limit = int(sys.argv[3]) if len(sys.argv) > 3 else 40
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps=1/{GRID},scale=1280:-2",
                        "-q:v", "3", f"{tmp}/%05d.jpg"], check=True)
        files = sorted(Path(tmp).glob("*.jpg"))
        # 每段畫面留「變動前最後一格」：打字、填公式時，那一格內容最完整
        thumbs = [thumb(f) for f in files]
        diffs = [float(np.abs(a - b).mean()) for a, b in zip(thumbs, thumbs[1:])] + [255.0]
        picked = [i for i, d in enumerate(diffs) if d >= MIN_DIFF]
        if len(picked) > limit:
            slots = np.linspace(0, len(picked) - 1, limit).round().astype(int)
            picked = [picked[s] for s in dict.fromkeys(slots)]
        for i in picked:
            sec = i * GRID + GRID // 2
            (out / f"{sec // 60:02d}-{sec % 60:02d}.jpg").write_bytes(files[i].read_bytes())
    print(f"{video}: {len(files)} sampled, {len(picked)} kept")
    print("\n".join(p.name for p in sorted(out.glob("*.jpg"))))


if __name__ == "__main__":
    main()
