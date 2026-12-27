"""拍效果定格圖，輸出 PDF、網頁用 webp、IG 輪播與限動。

用法：python scripts/ui-effects-kit/build.py <IG 成品資料夾>
需要：Node.js、pip install playwright pillow pymupdf，以及 playwright install chromium
"""
import subprocess
import sys
from pathlib import Path

import fitz
from PIL import Image, ImageDraw, ImageFilter
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parents[2]
WORK = REPO / "dist-ui-effects-kit"
WEB = REPO / "public/free/ui-effects"
PDF = WEB / "ui-effects-20.pdf"
POSTERS = REPO / "public/images/blog/ui-effect-names-ai-prompt-test/lab/posters"
SHEET = REPO / "public/images/mascot/character-sheet-raw.png"
POSES = {"carry": (1300, 540, 1650, 912), "point": (45, 526, 428, 906), "worry": (1410, 25, 1650, 262)}
FREEZE = """() => document.querySelectorAll('.fx-frame').forEach(f =>
  f.getAnimations({subtree: true}).forEach(a => { a.pause(); a.currentTime = +f.dataset.ms }))"""
OVERFLOW = """() => [...document.querySelectorAll('.page')].flatMap((p, i) => {
  const box = p.getBoundingClientRect();
  const bad = [...p.querySelectorAll('h1,h2,h3,p,b,span,li,a,.prompt,.shot,figure')].filter(e => !e.closest('.fx')).filter(e => {
    const r = e.getBoundingClientRect();
    return r.width && (r.left < box.left || r.right > box.right + 1 || r.top < box.top || r.bottom > box.bottom + 1);
  });
  const entries = [...p.querySelectorAll('.list .entry')].filter(e => e.scrollHeight > e.clientHeight + 1);
  return [...bad, ...entries].map(e => `第 ${i + 1} 頁 ${e.className || e.tagName}：${e.textContent.slice(0, 20)}`);
})"""
GUIDES = ["測驗貼紙放這裡\n答案：Border beam", "連結貼紙放這裡", "把貼文分享到限動\n縮放後放這裡"]


def cut_out(image: Image.Image) -> Image.Image:
    """從四邊往內填滿紙底當透明區，角色輪廓線以內的白色保留。"""
    marker = (255, 0, 255)
    filled = image.copy()
    width, height = image.size
    border = [(x, y) for x in range(0, width, 4) for y in (0, height - 1)]
    border += [(x, y) for y in range(0, height, 4) for x in (0, width - 1)]
    for point in border:
        if min(filled.getpixel(point)) > 225:
            ImageDraw.floodfill(filled, point, marker, thresh=40)
    alpha = Image.new("L", image.size)
    alpha.putdata([0 if filled.getpixel((x, y)) == marker else 255 for y in range(height) for x in range(width)])
    result = image.convert("RGBA")
    result.putalpha(alpha.filter(ImageFilter.GaussianBlur(0.6)))
    return result


def prepare_assets() -> None:
    for name in ("mascot", "proof", "stills"):
        (WORK / name).mkdir(parents=True, exist_ok=True)
    sheet = Image.open(SHEET).convert("RGB")
    for pose, box in POSES.items():
        cut_out(sheet.crop(box)).save(WORK / f"mascot/{pose}.png")
    for arm in "ac":
        Image.open(POSTERS / f"haiku-metal-{arm.upper()}-1.webp").convert("RGB").save(WORK / f"proof/metal-{arm}.jpg", quality=95)


def main() -> None:
    ig = Path(sys.argv[1])
    for name in ("carousel", "stories", "stories/guide", "pdf-png"):
        (ig / name).mkdir(parents=True, exist_ok=True)
    WEB.mkdir(parents=True, exist_ok=True)
    prepare_assets()
    subprocess.run(["node", str(REPO / "scripts/ui-effects-kit/pages.mjs"), str(WORK)], check=True)

    with sync_playwright() as p:
        browser = p.chromium.launch()

        def open_page(name: str, size: tuple[int, int], scale: int = 1):
            tab = browser.new_page(viewport={"width": size[0], "height": size[1]}, device_scale_factor=scale)
            tab.goto((WORK / name).as_uri(), wait_until="networkidle")
            tab.evaluate("document.fonts.ready")
            tab.evaluate(FREEZE)
            problems = tab.evaluate(OVERFLOW)
            if problems:
                raise SystemExit(f"{name} 有內容超出版面：\n" + "\n".join(problems))
            return tab

        tab = open_page("stills.html", (400, 800), 3)
        for frame in tab.locator(".still").all():
            name = frame.get_attribute("id")
            png = WORK / f"stills/{name}.png"
            frame.screenshot(path=png)
            image = Image.open(png).convert("RGB")
            image.resize((816, 612), Image.LANCZOS).save(WORK / f"stills/{name}.jpg", quality=88)
            image.resize((720, 540), Image.LANCZOS).save(WEB / f"{name}.webp", quality=80)

        open_page("pdf.html", (1080, 1350)).pdf(path=PDF, prefer_css_page_size=True, print_background=True, tagged=True)

        for source, folder, size in (("carousel.html", "carousel", (1080, 1350)), ("stories.html", "stories", (1080, 1920))):
            tab = open_page(source, size)
            for i, section in enumerate(tab.locator(".page").all(), 1):
                section.screenshot(path=ig / folder / f"{i:02d}.png")
            if folder == "stories":
                tab.evaluate("notes => document.querySelectorAll('.page').forEach((p, i) => { p.classList.add('guide'); p.querySelector('.slot').dataset.note = notes[i] })", GUIDES)
                for i, section in enumerate(tab.locator(".page").all(), 1):
                    section.screenshot(path=ig / "stories/guide" / f"{i:02d}-guide.png")

        og = WORK / "og.png"
        open_page("og.html", (1200, 630)).screenshot(path=og)
        Image.open(og).convert("RGB").save(WEB / "og.jpg", quality=88)
        browser.close()

    with fitz.open(PDF) as pdf:
        for i, page in enumerate(pdf, 1):
            pixmap = page.get_pixmap(matrix=fitz.Matrix(1080 / page.rect.width, 1350 / page.rect.height))
            image = Image.frombytes("RGB", (pixmap.width, pixmap.height), pixmap.samples)
            image.crop((0, 0, 1080, 1350)).save(ig / "pdf-png" / f"{i:02d}.png")
        Image.open(ig / "pdf-png/01.png").resize((640, 800), Image.LANCZOS).save(WEB / "cover.webp", quality=82)
        print(f"PDF {len(pdf)} 頁，{PDF.stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
