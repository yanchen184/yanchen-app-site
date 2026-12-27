"""驗收下載包、領取頁與 IG 圖。先跑過 build.py 與 npm run build，並啟動預覽伺服器。

用法：python scripts/ui-effects-kit/verify.py <網站網址> <IG 成品資料夾>
"""
import json
import re
import sys
from pathlib import Path

import fitz
from PIL import Image
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parents[2]
EFFECTS = json.loads((REPO / "src/data/uiEffects.json").read_text(encoding="utf-8"))
SOURCE = REPO / "public/images/blog/ui-effect-names-ai-prompt-test/lab/index.html"
PDF = REPO / "public/free/ui-effects/ui-effects-20.pdf"
failures = []


def check(label: str, ok: bool, detail: str = "") -> None:
    print(("PASS " if ok else "FAIL ") + label + (f"（{detail}）" if detail else ""))
    if not ok:
        failures.append(label)


def squeeze(text: str) -> str:
    return re.sub(r"\s+", "", text)


def check_content() -> None:
    rows = json.loads(re.search(r"N=(\[\[.*?\]\]);", SOURCE.read_text(encoding="utf-8"), re.S).group(1))
    same = [[e["en"], e["zh"], e["plain"], e["prompt"]] for e in EFFECTS] == [r[:4] for r in rows]
    check("20 筆內容與文章速查表逐字相同", same and len(rows) == 20)
    with fitz.open(PDF) as pdf:
        text = squeeze("".join(page.get_text() for page in pdf))
        missing = [e["id"] for e in EFFECTS if any(squeeze(e[k]) not in text for k in ("en", "zh", "plain", "prompt"))]
        check("PDF 裡 20 筆文字都能正確複製", not missing, "、".join(missing) or f"{len(pdf)} 頁")
        links = [link.get("uri", "") for link in pdf[-1].get_links()]
        check("PDF 最後一頁連到 /services/", any(u.startswith("https://yanchen.app/services/") for u in links))


def check_images(ig: Path) -> None:
    for folder, size, count in (("carousel", (1080, 1350), 8), ("stories", (1080, 1920), 3), ("pdf-png", (1080, 1350), 13)):
        sizes = [Image.open(f).size for f in sorted((ig / folder).glob("*.png"))]
        check(f"{folder} {count} 張都是 {size[0]}×{size[1]}", len(sizes) == count and set(sizes) == {size})


def check_page(base: str, ig: Path) -> None:
    shots = ig / "preview"
    shots.mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for name, options in (("desktop", {"viewport": {"width": 1440, "height": 900}}), ("mobile", dict(p.devices["iPhone 13"]))):
            options.pop("default_browser_type", None)
            context = browser.new_context(**options, permissions=["clipboard-read", "clipboard-write"], accept_downloads=True)
            tab = context.new_page()
            errors = []
            tab.on("pageerror", lambda e: errors.append(str(e)))
            tab.goto(f"{base}/free/ui-effects/", wait_until="load")
            tab.wait_for_timeout(1200)
            tab.screenshot(path=shots / f"page-{name}-top.png")
            tab.screenshot(path=shots / f"page-{name}-full.png", full_page=True)
            width = tab.evaluate("[document.documentElement.scrollWidth, innerWidth]")
            check(f"{name}：沒有左右捲動", width[0] <= width[1], str(width))
            check(f"{name}：20 個效果都在", tab.locator("#list li").count() == 20)
            with tab.expect_download() as info:
                tab.get_by_test_id("download").click()
            check(f"{name}：PDF 下載內容正確", Path(info.value.path()).read_bytes() == PDF.read_bytes(), info.value.suggested_filename)
            button = tab.locator("[data-copy]").nth(1)
            button.click()
            check(f"{name}：複製提示詞", tab.evaluate("navigator.clipboard.readText()") == EFFECTS[1]["prompt"] and button.inner_text() == "已複製")
            state = "() => document.querySelector('#list .bm-box').getAnimations()[0].playState"
            before = tab.evaluate(state)
            tab.locator("#motion-toggle").click()
            check(f"{name}：可以暫停動畫", (before, tab.evaluate(state)) == ("running", "paused"))
            tab.get_by_test_id("services").click()
            tab.wait_for_url("**/services/**")
            check(f"{name}：按鈕通到 /services/", tab.locator("h1").count() == 1)
            check(f"{name}：沒有程式錯誤", not errors, "；".join(errors))
            context.close()
        context = browser.new_context(reduced_motion="reduce")
        tab = context.new_page()
        tab.goto(f"{base}/free/ui-effects/", wait_until="load")
        check("減少動態：只顯示定格圖", not tab.locator(".fx").first.is_visible() and tab.locator(".fx-still").first.is_visible())
        browser.close()


if __name__ == "__main__":
    check_content()
    check_images(Path(sys.argv[2]))
    check_page(sys.argv[1].rstrip("/"), Path(sys.argv[2]))
    sys.exit(1 if failures else 0)
