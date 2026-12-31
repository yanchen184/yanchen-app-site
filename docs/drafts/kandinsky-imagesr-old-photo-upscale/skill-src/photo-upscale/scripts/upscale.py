"""用 Kandinsky ImageSR 2.0 Flash 放大一張照片或整個資料夾，全程在本機執行。

用法：python upscale.py <照片或資料夾> [-o 輸出資料夾] [--model 模型資料夾] [--scale 2|4] [--creativity 0-8]
"""
import argparse
import os
import sys
import time
from collections import Counter
from pathlib import Path

os.environ["HF_HUB_OFFLINE"] = "1"

import torch
from PIL import Image, ImageOps

IMAGE_TYPES = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}
UNSUPPORTED = {".heic", ".heif", ".avif"}
COMPARE_WIDTH = 1000


def parse_args() -> argparse.Namespace:
    p = argparse.ArgumentParser(description="Kandinsky ImageSR 2.0 Flash 照片放大")
    p.add_argument("input", type=Path, help="一張照片，或一個資料夾")
    p.add_argument("-o", "--output", type=Path, default=Path("upscaled"), help="輸出資料夾，預設 upscaled")
    p.add_argument("--model", type=Path, default=Path("model"), help="模型資料夾，預設 model")
    p.add_argument("--scale", type=int, choices=[2, 4], default=4, help="放大倍數，預設 4")
    p.add_argument("--creativity", type=int, choices=range(9), default=4, metavar="0-8", help="越高補越多，預設 4")
    p.add_argument("--max-side", type=int, default=768, help="輸入長邊上限，超過先縮小，預設 768")
    p.add_argument("--device", choices=["cuda", "cpu"], default="cuda")
    return p.parse_args()


def find_photos(source: Path) -> list[Path]:
    found = sorted(source.iterdir()) if source.is_dir() else [source]
    for f in found:
        if f.suffix.lower() in UNSUPPORTED:
            print(f"略過 {f.name}：先轉成 JPG 再跑")
    return [f for f in found if f.suffix.lower() in IMAGE_TYPES]


def load_photo(path: Path, max_side: int) -> Image.Image:
    with Image.open(path) as image:
        photo = ImageOps.exif_transpose(image).convert("RGB")
    if max(photo.size) <= max_side:
        return photo
    small = photo.copy()
    small.thumbnail((max_side, max_side), Image.LANCZOS)
    print(f"{path.name} 是 {photo.width}×{photo.height}，先縮成 {small.width}×{small.height}")
    return small


def save_compare(before: Image.Image, after: Image.Image, target: Path) -> None:
    """上面是一般放大，下面是模型放大。"""
    height = round(COMPARE_WIDTH * after.height / after.width)
    sheet = Image.new("RGB", (COMPARE_WIDTH, height * 2 + 10), "black")
    sheet.paste(before.resize((COMPARE_WIDTH, height), Image.BICUBIC), (0, 0))
    sheet.paste(after.resize((COMPARE_WIDTH, height), Image.LANCZOS), (0, height + 10))
    target.parent.mkdir(exist_ok=True)
    sheet.save(target, quality=90)


def main() -> int:
    sys.stdout.reconfigure(errors="replace")
    sys.stderr.reconfigure(errors="replace")
    args = parse_args()
    if not (args.model / "model_index.json").is_file():
        sys.exit(f"找不到模型：{args.model.resolve()}")
    if not args.input.exists():
        sys.exit(f"找不到輸入：{args.input.resolve()}")
    if args.device == "cuda" and not torch.cuda.is_available():
        sys.exit("找不到可用的 NVIDIA 顯示卡。改用 Real-ESRGAN，或加 --device cpu（非常慢）")
    photos = find_photos(args.input)
    if not photos:
        sys.exit("沒有可以處理的照片")
    if args.output.resolve() == photos[0].parent.resolve():
        sys.exit("輸出資料夾不能跟照片放在同一個資料夾，避免蓋掉原檔")
    args.output.mkdir(parents=True, exist_ok=True)

    from kandinsky_image_sr import KandinskyImageSRPipeline

    print(f"載入模型（{args.device}）…", flush=True)
    native_bf16 = args.device == "cpu" or torch.cuda.is_bf16_supported(including_emulation=False)
    dtype = torch.bfloat16 if native_bf16 else torch.float16
    pipe = KandinskyImageSRPipeline.from_pretrained(str(args.model), dtype=dtype).to(args.device)

    stems, failed = Counter(f.stem.lower() for f in photos), 0
    for f in photos:
        try:
            photo = load_photo(f, args.max_side)
            start = time.perf_counter()
            result = pipe(photo, upscale_factor=args.scale, creativity=args.creativity).images[0]
            seconds = time.perf_counter() - start
            name = f"{f.stem}-{f.suffix[1:].lower()}" if stems[f.stem.lower()] > 1 else f.stem
            target = args.output / f"{name}.png"
            result.save(target)
            save_compare(photo, result, args.output / "compare" / f"{name}.jpg")
            print(f"{f.name} → {target}  {photo.width}×{photo.height} → {result.width}×{result.height}  {seconds:.1f} 秒", flush=True)
        except torch.cuda.OutOfMemoryError:
            failed += 1
            torch.cuda.empty_cache()
            print(f"{f.name} 失敗：顯示記憶體不夠。關掉其他程式，或加 --max-side 512", file=sys.stderr)
        except (OSError, ValueError, RuntimeError) as error:
            failed += 1
            print(f"{f.name} 失敗：{error}", file=sys.stderr)

    print(f"完成 {len(photos) - failed} 張，失敗 {failed} 張")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
