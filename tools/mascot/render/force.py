"""照真人手勢的速度曲線丟吉祥物：沒到「飛出畫面」的線，都要撞牆彈回、身體中心全程在畫面內、落地前撞 1～4 下；猛甩超過線才飛出去，BACK 秒之間站好。

距離照視窗寬度的比例算，同一隻手在大螢幕上移動的 px 比較多。滑鼠事件每 1、8、16 毫秒一筆；另外有頁面卡住、事件擠在一起補送兩種情況。
同一個瀏覽器開幾個分頁輪流丟，手勢一次只做一個。

    python tools/mascot/render/force.py --only 2560
    python tools/mascot/render/force.py --only 1366 --force 偏快 --log <檔名>.json
"""
import argparse, asyncio, json, math, os, sys, time
from pathlib import Path
from playwright.async_api import async_playwright

from throw import SIZES, RECORDER, ROOT, Hand, frames, grab, lag, ready, serve

# 390 是手指，390m 是同樣寬的桌機視窗用滑鼠
WIDTHS = {'390': (390, 844), '390m': (390, 844), '1366': (1366, 650), '1905': (1905, 950), '2560': (2560, 1300)}
FORCES = {'輕': (0.14, 0.16), '一般': (0.25, 0.22), '偏快': (0.38, 0.25), '非常用力': (0.75, 0.2), '極端快': (0.9, 0.12), '猛甩': (1.15, 0.12), '等速12672': (0.7, None)}     # 最後一種是整段同一個速度，px／秒
BOUNCES, FLIES = {'輕', '一般', '偏快', '非常用力', '等速12672'}, {'猛甩'}      # 一定不能飛出去的；滑鼠往左右一定要飛出去的，補送時間不準的不算     # 整個手勢走視窗寬的幾倍、幾秒
WAYS = {'左': (-1, -0.1), '右': (1, -0.1), '上': (0.05, -1), '右上': (0.78, -0.62), '左上': (-0.78, -0.62), '下': (0.05, 1)}
STEPS = {'1ms': 0.001, '8ms': 0.008, '16ms': 0.016, '卡頓': 0.008, '補送': 0.008}
LET_GO, BATCH, WHOLE, PAGES, AIR_S, BACK = 0.68, 0.05, 0.95, 8, 2.6, (4, 6.2)       # 手勢做到幾成時放手；補送時每隔多久送一批；放手後最多幾秒要趴平；飛出去的幾秒之間站好
JANK = "() => { globalThis.jank = setInterval(() => { const t = performance.now(); while (performance.now() - t < 120); }, 150); }"
CALM = "() => ['idle', 'groom', 'sit'].includes(mascotAct) && frames.at(-1).seen > 0.97 && frames.at(-1).open"


def bell(x):
    """手從靜止加速再減速，走到 x 成時間時走了幾成距離"""
    return 10 * x ** 3 - 15 * x ** 4 + 6 * x ** 5


async def swing(page, hand, way, force, step):
    w, h = page.viewport_size['width'], page.viewport_size['height']
    (dx, dy), (share, seconds), gap, steady = WAYS[way], FORCES[force], STEPS[step], None
    far = share * w
    extreme, upright = force in ('極端快', '猛甩'), abs(dy) > 0.9
    if abs(dy) > 0.5:      # 直的距離不超過視窗高
        far = min(far, h * (1.05 if extreme else 0.95 if upright else 1.2))
        seconds = min(seconds or 9, {'非常用力': 0.15, '極端快': 0.085, '猛甩': 0.085}.get(force, 9)) if upright else seconds
    if force.startswith('等速'):
        steady = far * math.hypot(dx, dy) / float(force[2:])
    await grab(page, hand)
    x, y = w * 0.5 - dx * far * (0.5 if steady else 0.41 if force == '猛甩' else 0.35), h * ((0.95 if extreme else 0.85) if dy < -0.5 else 0.08 if dy > 0.5 else 0.55)
    await hand.glide(x, y, 0.3)
    await page.wait_for_timeout(60)
    if step == '卡頓':
        await page.evaluate(JANK)
    cdp, start, sent = hand.cdp, time.time(), []

    def event(kind, stamp):
        x, y = hand.at
        if hand.touch:
            return cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd' if kind == 'up' else 'touchMove', 'touchPoints': [] if kind == 'up' else [{'x': x, 'y': y}], 'timestamp': stamp})
        return cdp.send('Input.dispatchMouseEvent', {'type': 'mouseReleased' if kind == 'up' else 'mouseMoved', 'x': x, 'y': y, 'button': 'left', 'buttons': int(kind != 'up'), 'clickCount': int(kind == 'up'), 'timestamp': stamp})

    points = [(i * gap, i * gap / steady if steady else bell(i * gap / seconds)) for i in range(1, int((steady or seconds * LET_GO) / gap) + 1)]
    for i, (at, p) in enumerate(points):
        batch = int(at / BATCH) + 1
        due = min(batch * BATCH, points[-1][0]) if step == '補送' else at
        stamp = due - 0.001 * sum(1 for t, _ in points[i + 1:] if int(t / BATCH) + 1 == batch) if step == '補送' else at
        while time.time() < start + due:
            await asyncio.sleep(0)
        hand.at = (x + dx * far * p, y + dy * far * p)
        sent.append(asyncio.create_task(event('move', start + stamp)))
    await asyncio.sleep(0)
    sent.append(asyncio.create_task(event('up', start + points[-1][0] + 0.001)))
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
    low, wide, high = min(f['seen'] for f in rows), page.viewport_size['width'], page.viewport_size['height']
    off = [f for f in rows if f['act'] != 'held' and not (f['edge'] <= (f['left'] + f['right']) / 2 <= wide and 0 <= (f['top'] + f['bottom']) / 2 <= high)]
    flat, hits = next((f['t'] for f in rows if f['act'] == 'flop'), None), await page.evaluate('(t) => hits.filter((h) => h.t >= t)', t0)
    score, gone = await page.evaluate('letGoScore'), low < 0.5
    return dict(score=round(score, 2), gone=gone, way=way, force=force, step=step, px=far, ms=ms, speed=await page.evaluate('letGoSpeed'), thrown=any(f['act'] == 'fly' for f in rows),
                out=bool(off) or low < 0.5 or any(f['act'] in ('peek', 'walk', 'run') for f in rows), hits=len(hits), flat=round(max([h['size'] for h in hits], default=0), 2), dizzy=any(f['act'] == 'dizzy' for f in rows),
                air=flat and round((flat - t0) / 1000, 2), seen=round(low, 3), settle=round((rows[last]['t'] - t0) / 1000, 1), lag=round(lag(rows), 1))


def fine(row) -> bool:
    if row['gone'] != (row['score'] >= 1 and row['way'] != '下') or row['gone'] and row['force'] in BOUNCES:
        return False
    if row['force'] in FLIES and row['step'] != '補送' and row['way'] in ('左', '右') and not row['size'].startswith('390') and not row['gone']:
        return False
    if row['gone']:
        return BACK[0] <= row['settle'] <= BACK[1] or row['way'] == '上' and row['settle'] <= BACK[1]
    return not row['out'] and row['seen'] >= WHOLE and (not row['thrown'] or 1 <= row['hits'] <= 4 and (row['air'] or 99) <= AIR_S)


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
                            page = await browser.new_page(**(SIZES[size] if size in SIZES and SIZES[size].get('has_touch') else {'viewport': dict(zip(('width', 'height'), WIDTHS[size]))}))
                            await page.route(lambda link: not link.startswith(url), lambda route: route.abort())
                            await page.add_init_script(RECORDER + "sessionStorage.setItem('site-mascot-seen', '1');")
                            fresh = Hand(page, size == '390')
                            async with lock:      # 先拎起來一次，他就不會自己收起來
                                await ready(page, url)
                                await grab(page, fresh)
                                await fresh.up()
                            hand = fresh
                        row = dict(size=size, **await one(page, hand, lock, job))
                        if row['lag'] > 0.4 and not fine(row) and tries < 3:      # 畫面慢的時候，秒數不準
                            raise RuntimeError(f"電腦忙，畫面慢了 {row['lag']} 秒")
                        rows.append(row)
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
    print('| 寬 | 力道 | 事件 | 次數 | 放手 px／秒 | 離線多近 | 飛出去 | 丟成 | 撞幾下 | 最扁 | 暈 | 幾秒趴平 | 最少露出 | 幾秒站好 | 沒做成 |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
    span = lambda values: f'{min(values, default=0)}–{max(values, default=0)}'
    for size in options.sizes:
        for force in options.forces:
            for step in options.steps:
                group = [r for r in rows if (r['size'], r['force'], r['step']) == (size, force, step)]
                found = [r for r in group if 'failed' not in r]
                flown = [r for r in found if r['thrown'] and not r['gone']]
                print(f"| {size} | {force} | {step} | {len(group)} | {span([r['speed'] for r in found])} | {span([r['score'] for r in found])} | {sum(r['gone'] for r in found)} | {len(flown)} | {span([r['hits'] for r in flown])} | {max([r['flat'] for r in flown], default=0)} | {sum(r['dizzy'] for r in flown)} | {span([r['air'] or 99 for r in flown])} | {min([r['seen'] for r in found], default=0):.0%} | {span([r['settle'] for r in found])} | {len(group) - len(found)} |")
    bad = [r for r in rows if 'failed' in r or not fine(r)]
    for r in bad:
        print('❌', json.dumps(r, ensure_ascii=False))
    print(f'\n{len(rows) - len(bad)}/{len(rows)} 符合，沒到線卻離開畫面 {sum(r.get("out", False) and r["score"] < 1 for r in rows)} 次')
    return 1 if bad else 0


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
