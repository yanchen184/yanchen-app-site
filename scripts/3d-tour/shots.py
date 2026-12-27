"""對一個 3D 看房網址跑桌機與手機驗收並截圖。

用法：python scripts/3d-tour/shots.py <網址或 html 檔> <輸出資料夾> <檔名前綴> [desktop|mobile]
不指定就兩種都跑；分開指定可以平行執行。
"""

import json
import sys
from pathlib import Path

from playwright.sync_api import Page, sync_playwright

GPU_ARGS = ["--use-angle=d3d11", "--ignore-gpu-blocklist"]
DESKTOP = {"viewport": {"width": 1440, "height": 900}}
MOBILE = {
    "viewport": {"width": 390, "height": 844},
    "is_mobile": True,
    "has_touch": True,
    "device_scale_factor": 2,
}


def open_tour(browser, url: str, options: dict, problems: list[str]) -> Page:
    page = browser.new_page(**options)
    page.on("pageerror", lambda e: problems.append(f"pageerror: {e}"))
    page.on(
        "console",
        lambda m: (
            problems.append(f"{m.type}: {m.text}")
            if m.type in ("error", "warning") and "GPU stall" not in m.text
            else None
        ),
    )
    page.on("requestfailed", lambda r: problems.append(f"requestfailed: {r.url}"))
    page.goto(url)
    page.wait_for_function("window.__tour", timeout=30000)
    page.wait_for_timeout(1200)
    return page


def check_walk(page: Page) -> dict:
    """依房間按鈕逐間走過去，確認真的站進那個房間。"""
    page.evaluate("""() => {
      const t = window.__tour;
      window.__visited = [];
      const next = [...t.plan.rooms];
      const go = () => { const r = next.shift(); if (r) { t.walkToRoom(r.id); wait(r); } else window.__done = true; };
      const wait = (r) => t.isWalking() ? setTimeout(() => wait(r), 60) : (() => {
        const [x0, z0, x1, z1] = r.rect, { x, z } = t.state;
        window.__visited.push([r.name, x >= x0 && x <= x1 && z >= z0 && z <= z1]); go(); })();
      go();
    }""")
    page.wait_for_function("window.__done", timeout=120000)
    return dict(page.evaluate("window.__visited"))


def check_wall(page: Page) -> bool:
    """往大門走 1.5 秒，不能走出屋外。"""
    page.evaluate("(() => { const t = window.__tour, s = t.plan.start; t.teleport(s.x, s.z, Math.PI); })()")
    page.keyboard.down("w")
    page.wait_for_timeout(1500)
    page.keyboard.up("w")
    return page.evaluate("window.__tour.state.z < window.__tour.plan.size[1] - 0.2")


def visible_item(page: Page) -> tuple[int, float, float]:
    """找一件點得到的家具：點它的中心，選到的就是它自己。"""
    for i in range(page.evaluate("window.__tour.items().length")):
        kind, x, y = page.evaluate(
            "i => { const f = window.__tour.items()[i].f; return [f.type, ...window.__tour.screenOf(f.x, 0.45, f.z)]; }", i
        )
        if kind not in ("bed", "sofa", "diningTable", "coffeeTable"):
            continue
        page.mouse.click(x, y)
        if page.evaluate("i => window.__tour.selected() === window.__tour.items()[i]", i):
            return i, x, y
    raise AssertionError("俯瞰時沒有任何一件主要家具點得到")


def check_edit(page: Page) -> dict:
    """俯瞰模式：拖曳、旋轉、新增、刪除、還原。"""
    count = "window.__tour.items().length"
    before = page.evaluate(count)
    index, x, y = visible_item(page)
    where = f"(() => {{ const f = window.__tour.items()[{index}].f; return [f.x, f.z, f.rot ?? 0]; }})()"
    start = page.evaluate(where)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 45, y + 30, steps=8)
    page.mouse.up()
    moved = page.evaluate(where)
    result = {"拖曳": moved[:2] != start[:2]}
    page.click("[data-el=rotate]")
    result["旋轉"] = page.evaluate(where)[2] == (start[2] + 90) % 360
    page.select_option("[data-el=catalog]", "plant")
    result["新增"] = page.evaluate(count) == before + 1
    page.click("[data-el=remove]")
    result["刪除"] = page.evaluate(count) == before
    page.click("[data-el=reset]")
    result["還原"] = page.evaluate(where) == start
    return result


def check_gyro(page: Page) -> bool:
    """像手機一樣持續送出合成的 deviceorientation 事件：手機左轉 30 度，視角也要左轉 30 度。"""
    page.evaluate("""() => {
      window.__alpha = 100;
      window.__sensor = setInterval(() => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: window.__alpha, beta: 90, gamma: 0 })), 50);
    }""")
    page.tap("[data-el=gyro]")
    page.wait_for_selector("[data-el=gyro][aria-pressed=true]")
    page.wait_for_timeout(200)
    before = page.evaluate("window.__tour.state.yaw")
    page.evaluate("window.__alpha = 130")
    page.wait_for_timeout(200)
    turned = page.evaluate("window.__tour.state.yaw") - before
    page.tap("[data-el=gyro]")
    page.evaluate("clearInterval(window.__sensor)")
    return abs(turned - 0.5236) < 0.01


def check_stick(page: Page) -> bool:
    """搖桿往前推 1 秒要前進。"""
    page.evaluate("(() => { const t = window.__tour, s = t.plan.start; t.teleport(s.x, s.z, s.yaw); })()")
    box = page.locator("[data-el=stick]").bounding_box()
    z = page.evaluate("window.__tour.state.z")
    page.mouse.move(box["x"] + 56, box["y"] + 56)
    page.mouse.down()
    page.mouse.move(box["x"] + 56, box["y"] + 14, steps=4)
    page.wait_for_timeout(1000)
    page.mouse.up()
    return page.evaluate("window.__tour.state.z") < z - 0.5


def view_of(page: Page, index: int = 0) -> None:
    """站到第 index 個房間的角落，朝房間中心看。"""
    page.evaluate(
        """(i) => {
      const t = window.__tour, [x0, z0, x1, z1] = t.plan.rooms[i].rect;
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const spots = [];
      for (let x = x0 + .35; x < x1 - .3; x += .1) for (let z = z0 + .35; z < z1 - .3; z += .1) if (t.free(x, z)) spots.push([x, z]);
      spots.sort((a, b) => Math.hypot(b[0] - cx, b[1] - cz) - Math.hypot(a[0] - cx, a[1] - cz));
      const south = spots.filter(([, z]) => z > cz);
      const [x, z] = (south.length ? south : spots)[0];
      t.teleport(x, z, Math.atan2(-(cx - x), -(cz - z)), -0.12);
    }""",
        index,
    )
    page.wait_for_timeout(400)


def run_desktop(browser, url: str, shot, problems: list[str]) -> dict:
    page = open_tour(browser, url, DESKTOP, problems)
    result = {"不能穿出大門": check_wall(page), "逐間走到": check_walk(page)}
    page.add_style_tag(content=".tour .hint{display:none!important}")
    for theme in ("modern", "japandi", "industrial"):
        page.click(f"[data-theme={theme}]")
        view_of(page)
        shot(page, f"desktop-{theme}")
    page.evaluate("window.__tour.setTheme(window.__tour.plan.theme ?? 'modern')")
    page.click("[data-mode=doll]")
    page.wait_for_timeout(500)
    shot(page, "desktop-doll")
    return {**result, "擺家具": check_edit(page)}


def run_mobile(browser, url: str, shot, problems: list[str]) -> dict:
    page = open_tour(browser, url, MOBILE, problems)
    shot(page, "mobile-start")
    result = {"手機搖桿": check_stick(page), "手機陀螺儀": check_gyro(page)}
    page.add_style_tag(content=".tour .hint{display:none!important}")
    view_of(page)
    shot(page, "mobile-walk")
    page.tap("[data-mode=doll]")
    page.wait_for_timeout(500)
    shot(page, "mobile-doll")
    return result


RUNS = {"desktop": run_desktop, "mobile": run_mobile}


def main() -> None:
    target, out, prefix = sys.argv[1], Path(sys.argv[2]), sys.argv[3]
    names = sys.argv[4:] or list(RUNS)
    url = target if "://" in target else Path(target).resolve().as_uri()
    out.mkdir(parents=True, exist_ok=True)
    problems: list[str] = []
    result: dict = {}

    def shot(page: Page, name: str) -> None:
        page.screenshot(path=out / f"{prefix}-{name}.png")

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", args=GPU_ARGS)
        for name in names:
            result.update(RUNS[name](browser, url, shot, problems))
        browser.close()

    checks = [v for r in result.values() for v in (r.values() if isinstance(r, dict) else [r])]
    print(json.dumps({**result, "console 與網路問題": problems}, ensure_ascii=False))
    sys.exit(0 if all(checks) and not problems else 1)


if __name__ == "__main__":
    main()
