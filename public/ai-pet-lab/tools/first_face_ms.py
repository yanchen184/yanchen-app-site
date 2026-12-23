"""Time until the first non-black canvas pixel appears, under a throttled network.

Usage: python first_face_ms.py OUT.json NAME=URL [NAME=URL ...] [--runs 3]

Network profile matches Lighthouse's mobile simulation: 1.6 Mbps down, 750 Kbps up, 150 ms RTT, cache disabled.
"""
from __future__ import annotations

import argparse
import json
import statistics

from playwright.sync_api import sync_playwright

PROFILE = {
    "offline": False,
    "latency": 150,
    "downloadThroughput": 1.6 * 1024 * 1024 / 8,
    "uploadThroughput": 750 * 1024 / 8,
}
PROBE_JS = """() => new Promise(resolve => {
  const tick = () => {
    const c = document.querySelector('canvas');
    if (c && c.width > 1) {
      const d = c.getContext('2d').getImageData(c.width / 2, c.height / 3, 1, 1).data;
      if (d[0] + d[1] + d[2] > 30) return resolve(performance.now());
    }
    requestAnimationFrame(tick);
  };
  tick();
})"""


def measure(url: str) -> float:
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        ctx = browser.new_context(**pw.devices["Pixel 7"])
        page = ctx.new_page()
        cdp = ctx.new_cdp_session(page)
        cdp.send("Network.enable")
        cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
        cdp.send("Network.emulateNetworkConditions", PROFILE)
        page.goto(url, wait_until="commit", timeout=120000)
        ms = page.evaluate(PROBE_JS)
        browser.close()
        return round(ms)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out")
    parser.add_argument("targets", nargs="+")
    parser.add_argument("--runs", type=int, default=3)
    args = parser.parse_args()
    results = {}
    for target in args.targets:
        name, url = target.split("=", 1)
        runs = [measure(url) for _ in range(args.runs)]
        results[name] = {"url": url, "runs_ms": runs, "median_ms": statistics.median(runs)}
        print(f"{name}\t{runs}\tmedian {statistics.median(runs)}")
    with open(args.out, "w", encoding="utf-8") as fh:
        json.dump({"profile": PROFILE, "results": results}, fh, indent=1)


if __name__ == "__main__":
    main()
