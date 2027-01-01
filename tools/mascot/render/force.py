"""照真人手勢的速度曲線丟吉祥物：輕、一般、偏快都要撞牆彈回、全程看得到；非常用力才飛出去，BACK 秒之間站好。

距離照視窗寬度的比例算，同一隻手在大螢幕上移動的 px 比較多。滑鼠事件每 1、8、16 毫秒一筆；另外有頁面卡住、事件擠在一起補送兩種情況。
同一個瀏覽器開幾個分頁輪流丟，手勢一次只做一個。

    python tools/mascot/render/force.py --only 2560
    python tools/mascot/render/force.py --only 1366 --force 偏快 --log <檔名>.json
"""
import argparse, asyncio, json, os, sys, time
from pathlib import Path
from playwright.async_api import async_playwright

from throw import BACK, RECORDER, ROOT, Hand, frames, grab, lag, ready, serve

WIDTHS = {'1366': (1366, 650), '1905': (1905, 950), '2560': (2560, 1300)}
FORCES = {'輕': (0.14, 0.16), '一般': (0.25, 0.22), '偏快': (0.38, 0.25), '非常用力': (0.75, 0.2)}     # 整個手勢走視窗寬的幾倍、幾秒
WAYS = {'左': (-1, -0.1), '右': (1, -0.1), '上': (0.05, -1), '斜上': (0.78, -0.62)}
STEPS = {'1ms': 0.001, '8ms': 0.008, '16ms': 0.016, '卡頓': 0.008, '補送': 0.008}
LET_GO, BATCH, WHOLE, PAGES = 0.68, 0.05, 0.97, 4       # 手勢做到幾成時放手；補送時每隔多久送一批
JANK = "() => { globalThis.jank = setInterval(() => { const t = performance.now(); while (performance.now() - t < 120); }, 150); }"
CALM = "() => ['idle', 'groom', 'sit'].includes(mascotAct) && frames.at(-1).seen > 0.97 && frames.at(-1).open"


def bell(x):
    """手從靜止加速再減速，走到 x 成時間時走了幾成距離"""
    return 10 * x ** 3 - 15 * x ** 4 + 6 * x ** 5


async def swing(page, hand, way, force, step):
    w, h = page.viewport_size['width'], page.viewport_size['height']
    (dx, dy), (share, seconds), gap = WAYS[way], FORCES[force], STEPS[step]
    far = share * w
    if dy < -0.5:      # 往上的距離不超過視窗高
        far = min(far, h * 0.95)
        seconds = min(seconds, 0.15) if force == '非常用力' else seconds
    await grab(page, hand)
    x, y = w * 0.5 - dx * far * 0.35, h * (0.85 if dy < -0.5 else 0.55)
    await hand.glide(x, y, 0.3)
    await page.wait_for_timeout(60)
    if step == '卡頓':
        await page.evaluate(JANK)
    cdp, start, sent = hand.cdp, time.time(), []
    points = [(i * gap, bell(i * gap / seconds)) for i in range(1, int(seconds * LET_GO / gap) + 1)]
    for i, (at, p) in enumerate(points):
        batch = int(at / BATCH) + 1
        due = min(batch * BATCH, points[-1][0]) if step == '補送' else at
        stamp = due - 0.001 * sum(1 for t, _ in points[i + 1:] if int(t / BATCH) + 1 == batch) if step == '補送' else at
        while time.time() < start + due:
            await asyncio.sleep(0)
        hand.at = (x + dx * far * p, y + dy * far * p)
        sent.append(asyncio.create_task(cdp.send('Input.dispatchMouseEvent', {'type': 'mouseMoved', 'x': hand.at[0], 'y': hand.at[1], 'button': 'left', 'buttons': 1, 'timestamp': start + stamp})))
    await asyncio.sleep(0)
    sent.append(asyncio.create_task(cdp.send('Input.dispatchMouseEvent', {'type': 'mouseReleased', 'x': hand.at[0], 'y': hand.at[1], 'button': 'left', 'buttons': 0, 'clickCount': 1, 'timestamp': start + points[-1][0] + 0.001})))
    hand.held = False
    await asyncio.gather(*sent)
    if step == '卡頓':
        await page.evaluate('clearInterval(jank)')
    return await page.evaluate('letGo'), round(far * points[-1][1]), round(points[-1][0] * 1000)


async def one(page, hand, lock, job):
    way, force, step = job
    await page.wait_for_function(CALM, timeout=12000)
    async with lock:
        t0, far, ms = await swing(page, hand, way, force, step)
    try:
        await page.wait_for_function('(t) => performance.now() > t + 1200 && (' + CALM + ')()', arg=t0, timeout=11000)
    except Exception:
        pass
    rows = [f for f in await frames(page, t0) if f['open']]
    last = next((i for i in range(len(rows) - 1, -1, -1) if rows[i]['act'] in ('held', 'fly', 'drop', 'land', 'flop', 'getup', 'walk', 'run', 'peek') or rows[i]['seen'] <= WHOLE), 0)
    low = min(f['seen'] for f in rows)
    return dict(way=way, force=force, step=step, px=far, ms=ms, speed=await page.evaluate('letGoSpeed'), thrown=any(f['act'] == 'fly' for f in rows),
                out=low < 0.5, seen=round(low, 3), settle=round((rows[last]['t'] - t0) / 1000, 1), lag=round(lag(rows), 1))


async def main(options):
    url, rows, lock = serve(options.src), [], asyncio.Lock()
    async with async_playwright() as p:
        browser = await p.chromium.launch(args=['--use-angle=d3d11'] if os.name == 'nt' else [])
        for size in options.sizes:
            jobs = asyncio.Queue()
            for job in [(w, f, s) for _ in range(options.times) for s in options.steps for f in options.forces for w in WAYS]:
                jobs.put_nowait((job, 0))

            async def worker():
                hand = page = None
                while not jobs.empty():
                    job, tries = jobs.get_nowait()
                    try:
                        if hand is None:
                            if page:
                                await page.close()
                            page = await browser.new_page(viewport=dict(zip(('width', 'height'), WIDTHS[size])))
                            await page.route(lambda link: not link.startswith(url), lambda route: route.abort())
                            await page.add_init_script(RECORDER + "sessionStorage.setItem('site-mascot-seen', '1');")
                            await ready(page, url)
                            hand = Hand(page, False)
                        row = await one(page, hand, lock, job)
                        if row['lag'] > 0.4 and row['out'] and job[1] == '非常用力' and tries < 3:      # 畫面慢的時候，回來的秒數不準
                            raise RuntimeError(f"電腦忙，畫面慢了 {row['lag']} 秒")
                        rows.append(dict(size=size, **row))
                    except Exception as error:
                        print(f'{size} {job}：{str(error).splitlines()[0]}，重做', file=sys.stderr)
                        hand = None
                        if tries < 3:
                            jobs.put_nowait((job, tries + 1))
                        else:
                            rows.append(dict(size=size, way=job[0], force=job[1], step=job[2], failed=True))
                if page:
                    await page.close()
            await asyncio.gather(*(worker() for _ in range(PAGES)))
        await browser.close()
    if options.log:
        options.log.write_text(json.dumps(rows, ensure_ascii=False, indent=0), 'utf-8')
    print('| 寬 | 力道 | 事件 | 次數 | 放手 px／秒 | 飛出去 | 丟成 | 最少露出 | 幾秒站好 | 沒做成 |\n|---|---|---|---|---|---|---|---|---|---|')
    wrong = 0
    for size in options.sizes:
        for force in options.forces:
            for step in options.steps:
                group = [r for r in rows if (r['size'], r['force'], r['step']) == (size, force, step)]
                found, hard = [r for r in group if 'failed' not in r], force == '非常用力'
                speeds, seen, times = ([r[k] for r in found] or [0] for k in ('speed', 'seen', 'settle'))
                print(f"| {size} | {force} | {step} | {len(group)} | {min(speeds)}–{max(speeds)} | {sum(r['out'] for r in found)} | {sum(r['thrown'] for r in found)} | {min(seen):.0%} | {min(times)}–{max(times)} | {len(group) - len(found)} |")
                wrong += sum(1 for r in group if 'failed' in r or (not (r['out'] and BACK[0] <= r['settle'] <= BACK[1]) if hard else r['out'] or r['seen'] < WHOLE))
    print(f'\n{len(rows) - wrong}/{len(rows)} 符合')
    return 1 if wrong else 0


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--src', type=Path, default=ROOT, help='要測的程式碼，預設是這個工作區')
    parser.add_argument('--only', dest='sizes', action='append', choices=list(WIDTHS))
    parser.add_argument('--force', dest='forces', action='append', choices=list(FORCES))
    parser.add_argument('--step', dest='steps', action='append', choices=list(STEPS))
    parser.add_argument('--times', type=int, default=1)
    parser.add_argument('--log', type=Path, help='把每一次放手的紀錄存到這裡')
    options = parser.parse_args()
    options.sizes, options.forces, options.steps = options.sizes or list(WIDTHS), options.forces or list(FORCES), options.steps or list(STEPS)
    sys.exit(asyncio.run(main(options)))
