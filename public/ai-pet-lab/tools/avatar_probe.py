"""Drive the avatar demo pages with a mouse and with touch, and record what they draw.

Usage: python avatar_probe.py BASE_URL OUT.json SHOT_DIR
  BASE_URL points at the folder holding v95/ and v21/ (e.g. http://127.0.0.1:8765/ai-pet-lab/avatar/)

Per variant and device it records: sheet format the browser picked, bytes transferred,
ms until the first canvas draw, the gaze set at four mouse positions, how many distinct
cells a 1-second horizontal sweep shows, and whether a touch drag turns the head.
"""
from __future__ import annotations

import json
import os
import sys

from playwright.sync_api import Page, sync_playwright

VARIANTS = ("v95", "v21")
SWEEP_STEPS = 60


def wait_ready(page: Page) -> float:
    page.wait_for_function("window.__avatar && window.__avatar.draws > 0", timeout=15000)
    return page.evaluate("window.__avatar.firstDrawMs")


def transferred(page: Page) -> dict[str, int]:
    return page.evaluate(
        """() => Object.fromEntries(performance.getEntriesByType('resource')
             .map(r => [r.name.split('/').pop(), r.transferSize || r.encodedBodySize]))"""
    )


def mouse_probe(page: Page, shot_dir: str, variant: str) -> dict:
    box = page.locator("canvas").bounding_box()
    cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    vw, vh = page.viewport_size["width"], page.viewport_size["height"]
    edges = {"left": (5, cy), "right": (vw - 5, cy), "up": (cx, 5), "down": (cx, vh - 5)}
    gaze = {}
    for label, (x, y) in edges.items():
        page.mouse.move(x, y)
        page.wait_for_timeout(900)
        gaze[label] = page.evaluate("[window.__avatar.set, window.__avatar.idx]")
        page.locator("canvas").screenshot(path=os.path.join(shot_dir, f"{variant}-mouse-{label}.png"))
    page.mouse.move(5, cy)
    page.wait_for_timeout(900)
    cells = set()
    for i in range(SWEEP_STEPS + 1):
        page.mouse.move(5 + (vw - 10) * i / SWEEP_STEPS, cy)
        page.wait_for_timeout(1000 // SWEEP_STEPS)
        cells.add(page.evaluate("window.__avatar.cell"))
    return {"gaze": gaze, "sweep_distinct_cells": len(cells)}


def touch_probe(page: Page, shot_dir: str, variant: str) -> dict:
    box = page.locator("canvas").bounding_box()
    cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    cdp = page.context.new_cdp_session(page)

    def touch(kind: str, x: float, y: float) -> None:
        points = [] if kind == "touchEnd" else [{"x": x, "y": y}]
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})

    scroll_before = page.evaluate("scrollY")
    touch("touchStart", cx, cy)
    for i in range(1, 21):
        touch("touchMove", cx - box["width"] * 0.45 * i / 20, cy)
        page.wait_for_timeout(30)
    page.wait_for_timeout(600)
    during = page.evaluate("[window.__avatar.set, window.__avatar.idx, window.__avatar.inputs]")
    page.locator("canvas").screenshot(path=os.path.join(shot_dir, f"{variant}-touch-left.png"))
    touch("touchEnd", 0, 0)
    page.wait_for_timeout(1200)
    after = page.evaluate("[window.__avatar.set, window.__avatar.idx]")
    return {"during_drag": during, "after_release": after, "page_scrolled_px": page.evaluate("scrollY") - scroll_before}


def run(base: str, out: str, shot_dir: str) -> None:
    os.makedirs(shot_dir, exist_ok=True)
    results = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        devices = {
            "desktop": {"viewport": {"width": 1280, "height": 800}},
            "mobile": {**pw.devices["Pixel 7"]},
        }
        for variant in VARIANTS:
            for device, opts in devices.items():
                ctx = browser.new_context(**opts)
                page = ctx.new_page()
                errors: list[str] = []
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.goto(base + variant + "/", wait_until="load")
                first_draw_ms = wait_ready(page)
                row = {
                    "variant": variant,
                    "device": device,
                    "format": page.evaluate("window.__avatar.format"),
                    "first_draw_ms": round(first_draw_ms),
                    "bytes": transferred(page),
                }
                row.update(touch_probe(page, shot_dir, variant) if device == "mobile" else mouse_probe(page, shot_dir, variant))
                row["pageerrors"] = errors
                results.append(row)
                print(json.dumps(row, ensure_ascii=False))
                ctx.close()
        browser.close()
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(results, fh, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    run(*sys.argv[1:])
