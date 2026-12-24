"""Sprite stacking 手機模擬量測。用法：python bench.py [mobile-bench.html 的網址] [CPU 降速倍率...]
需要：pip install playwright && playwright install chromium"""
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'https://yanchen.app/images/blog/sprite-stacking-skill-pseudo-3d-pixel-art/mobile-bench.html'
RATES = [int(x) for x in sys.argv[2:]] or [1, 4]

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--disable-gpu'])
    print('chromium', browser.version)
    for rate in RATES:
        for rep in range(3):
            ctx = browser.new_context(**p.devices['Pixel 7'])
            page = ctx.new_page()
            page.goto(URL)
            ctx.new_cdp_session(page).send('Emulation.setCPUThrottlingRate', {'rate': rate})
            rows = page.evaluate('runAll()')
            print(f'{rate}x rep{rep}', [(r['n'], r['naive'], r['cached']) for r in rows], flush=True)
            ctx.close()
