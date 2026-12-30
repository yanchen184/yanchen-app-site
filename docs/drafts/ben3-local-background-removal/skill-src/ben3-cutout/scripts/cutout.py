"""把一張照片或整個資料夾的照片去背成透明 PNG，全程在本機執行。

用法：python cutout.py <照片或資料夾> [-o 輸出資料夾] [--device cuda|cpu] [--preview]
"""
import argparse
import os
import sys
import time
from collections import Counter
from pathlib import Path

os.environ["HF_HUB_OFFLINE"] = "1"

import numpy as np
import torch
from ben3 import BEN3
from PIL import Image

IMAGE_TYPES = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}
UNSUPPORTED = {".heic", ".heif", ".avif"}


def parse_args():
    p = argparse.ArgumentParser(description="BEN3 本機去背")
    p.add_argument("input", type=Path, help="一張照片，或一個資料夾")
    p.add_argument("-o", "--output", type=Path, default=Path("cutout"), help="輸出資料夾，預設 cutout")
    p.add_argument("--weights", type=Path, default=Path("ben3.safetensors"))
    p.add_argument("--device", choices=["cuda", "cpu"], default="cuda" if torch.cuda.is_available() else "cpu")
    p.add_argument("--preview", action="store_true", help="另外存一張粉紅底的檢查圖")
    return p.parse_args()


def output_name(path, stems):
    same_stem = stems[path.stem.lower()] > 1
    return f"{path.stem}-{path.suffix[1:].lower()}.png" if same_stem else f"{path.stem}.png"


def main():
    sys.stdout.reconfigure(errors="replace")
    sys.stderr.reconfigure(errors="replace")
    args = parse_args()
    if not args.weights.is_file():
        sys.exit(f"找不到模型檔：{args.weights.resolve()}")
    if not args.input.exists():
        sys.exit(f"找不到輸入：{args.input.resolve()}")

    found = sorted(args.input.iterdir()) if args.input.is_dir() else [args.input]
    photos = [f for f in found if f.suffix.lower() in IMAGE_TYPES]
    for f in found:
        if f.suffix.lower() in UNSUPPORTED:
            print(f"略過 {f.name}：先轉成 JPG 再跑")
    if not photos:
        sys.exit("沒有可以處理的照片")

    args.output.mkdir(parents=True, exist_ok=True)
    if args.output.resolve() == photos[0].parent.resolve():
        sys.exit("輸出資料夾不能跟照片放在同一個資料夾，避免蓋掉原檔")

    print(f"載入模型（{args.device}）…", flush=True)
    model = BEN3(checkpoint_path=str(args.weights), device=args.device)
    stems, failed = Counter(f.stem.lower() for f in photos), 0

    for f in photos:
        try:
            start = time.perf_counter()
            with Image.open(f) as image:
                cutout, mask = model.inference(image.convert("RGB") if image.mode not in ("RGB", "RGBA") else image)
            seconds = time.perf_counter() - start
            target = args.output / output_name(f, stems)
            clean = Image.fromarray(np.asarray(cutout), "RGBA")
            clean.save(target)
            kept = sum(mask.histogram()[128:]) / (mask.width * mask.height)
            note = "  ← 請檢查：幾乎全留或全清" if kept < 0.01 or kept > 0.95 else ""
            print(f"{f.name} → {target}  {seconds:.2f} 秒，留下 {kept:.0%}{note}", flush=True)
            if args.preview:
                pink = Image.new("RGBA", clean.size, (255, 0, 200, 255))
                pink.alpha_composite(clean)
                folder = args.output / "preview"
                folder.mkdir(exist_ok=True)
                pink.convert("RGB").save(folder / f"{target.stem}.jpg", quality=90)
        except (OSError, ValueError, RuntimeError) as error:
            failed += 1
            print(f"{f.name} 失敗：{error}", file=sys.stderr)

    print(f"完成 {len(photos) - failed} 張，失敗 {failed} 張")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
