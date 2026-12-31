"""產生文章用圖。用法：python make_images.py <inputs 資料夾> <outputs 資料夾> <輸出資料夾>"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

INPUTS, OUTPUTS, TARGET = map(Path, sys.argv[1:4])
FONT = "C:/Windows/Fonts/msjhbd.ttc"
BAR = 54


def load(path: Path) -> Image.Image:
    with Image.open(path) as image:
        return image.convert("RGB")


def enlarged(name: str, size: tuple[int, int]) -> Image.Image:
    return load(INPUTS / f"{name}.png").resize(size, Image.BICUBIC)


def cell(image: Image.Image, box: tuple[int, ...], size: tuple[int, int], label: str, warn: bool = False) -> Image.Image:
    tile = Image.new("RGB", (size[0], size[1] + BAR), "#c2410c" if warn else "#1c1917")
    tile.paste(image.crop(box).resize(size, Image.LANCZOS), (0, BAR))
    ImageDraw.Draw(tile).text((14, BAR // 2), label, font=ImageFont.truetype(FONT, 28), fill="white", anchor="lm")
    return tile


def grid(rows: list[list[Image.Image]], target: str) -> None:
    gap = 10
    width = max(sum(c.width for c in r) + gap * (len(r) - 1) for r in rows)
    height = sum(r[0].height for r in rows) + gap * (len(rows) - 1)
    sheet, y = Image.new("RGB", (width, height), "white"), 0
    for row in rows:
        x = 0
        for c in row:
            sheet.paste(c, (x, y))
            x += c.width + gap
        y += row[0].height + gap
    sheet.save(TARGET / target, quality=88)
    print(target, sheet.size)


station = load(OUTPUTS / "kandinsky/k4-oldstation.png")
station_esrgan = load(OUTPUTS / "realesrgan/k4-oldstation.png")
station_scan = enlarged("station-scan-2048", station.size)
station_before = enlarged("k4-oldstation", station.size)

view = (0, 540, 1500, 1290)
grid(
    [
        [cell(station_before, view, (1400, 700), "768 像素的老照片，直接放大 4 倍")],
        [cell(station, view, (1400, 700), "Kandinsky ImageSR 2.0 Flash 放大 4 倍")],
    ],
    "station-before-after.jpg",
)

menu = load(OUTPUTS / "kandinsky/k5-menu.png")
menu_truth = load(INPUTS / "k5-menu-truth.png")
plate, bike, dishes = (1120, 1130, 1220, 1190), (50, 1100, 210, 1260), (70, 410, 370, 638)
square, wide = (690, 414), (690, 690)
grid(
    [
        [cell(station_before, plate, square, "公車車牌：放大前"), cell(station, plate, square, "放大後：不存在的字", True)],
        [cell(station_before, bike, wide, "腳踏車：放大前"), cell(station, bike, wide, "放大後：車輪畫壞", True)],
        [cell(menu_truth, dishes, (690, 524), "菜單：正確的字"), cell(menu, dishes, (690, 524), "縮小再放大後：字被改", True)],
    ],
    "made-up-details.jpg",
)

shop = (2532, 930, 3072, 1260)
grid(
    [
        [cell(station_before, shop, (690, 422), "直接放大"), cell(station_esrgan, shop, (690, 422), "Real-ESRGAN")],
        [cell(station, shop, (690, 422), "Kandinsky"), cell(station_scan, shop, (690, 422), "2048 像素的原始掃描檔")],
    ],
    "three-methods.jpg",
)

low = load(OUTPUTS / "kandinsky/k6-creativity0.png")
default = load(OUTPUTS / "kandinsky/k3-oldcandy.png")
high = load(OUTPUTS / "kandinsky/k6-creativity8.png")
shade, size = (2080, 640, 2480, 930), (690, 500)
grid(
    [
        [cell(enlarged("k3-oldcandy", low.size), shade, size, "直接放大"), cell(low, shade, size, "創意程度 0")],
        [cell(default, shade, size, "創意程度 4（預設）"), cell(high, shade, size, "創意程度 8：把看不清的地方重畫", True)],
    ],
    "creativity-0-4-8.jpg",
)
