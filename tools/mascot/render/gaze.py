"""平常移動滑鼠時，吉祥物的眼睛和頭要跟著看；停住就看回正前方，忙的時候與觸控都不看。

用真的滑鼠與手指，逐格讀頭的轉角與眼睛的位置。需要先 npm ci，以及 Python 的 playwright。

    python tools/mascot/render/gaze.py
    python tools/mascot/render/gaze.py --pick 方向,坐著
"""
import argparse, asyncio, math, os, sys, time
from pathlib import Path
from playwright.async_api import async_playwright

from throw import ROOT, SIZES, Hand, grab, serve

WORKERS = 6
FACE = (0.49, 0.39)                      # 臉的中心在外框裡的比例
SITTING = 43                             # 坐下時臉低多少 px
WAYS = {'右': (1, 0), '右下': (1, 1), '下': (0, 1), '左下': (-1, 1), '左': (-1, 0), '左上': (-1, -1), '上': (0, -1), '右上': (1, -1)}
SPOTS = {'右下角': '1,1', '左下角': '0,1', '標題上': 'h2'}      # 可走範圍的比例，或踩在哪種元素上
SEEN = 0.06                              # 頭至少轉這麼多弧度才看得出方向
JUMP = 0.12                              # 60 格／秒時，一格最多轉幾弧度
TIMES = 'SIT_S = 9, TIDY_S = 26, NAP_S = 40'
PACES = {'原速': {}, '坐著': {TIMES: 'SIT_S = 1.5, TIDY_S = 90, NAP_S = 99'}, '快睡': {TIMES: 'SIT_S = 1.5, TIDY_S = 30, NAP_S = 5'}}      # 坐下與睡著的計時

RECORDER = """
globalThis.mascotAct = 'idle'; globalThis.poses = [];
sessionStorage.setItem('site-mascot-seen', '1');
let actor; Object.defineProperty(globalThis, 'mascotActor', { get: () => actor, set(v) {
  if (v === actor) return;
  actor = v; const pose = v.pose;
  v.pose = (...a) => { pose(...a); const { yaw, pitch, lookX, lookY } = v.st; poses.push({ t: performance.now(), act: mascotAct, yaw, pitch, lookX, lookY }); };
} });
"""


async def ready(page, url):
    await page.goto(url)
    await page.wait_for_function("document.querySelectorAll('[data-site-mascot] canvas').length > 1", timeout=20000)
    await page.wait_for_timeout(400)


async def now(page):
    return await page.evaluate('performance.now()')


async def since(page, t):
    return await page.evaluate('(t) => poses.filter((p) => p.t >= t)', t)


async def last(page):
    return await page.evaluate('poses.at(-1)')


async def face(page, low=0):
    x, y, w, h = await page.evaluate("() => { const r = document.querySelector('[data-site-mascot]').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }")
    return x + w * FACE[0], y + h * FACE[1] + low


async def act_is(page, *names, timeout=8000):
    await page.wait_for_function('(names) => names.includes(mascotAct)', arg=list(names), timeout=timeout)


async def step_on(page, hand, tag):
    """把他拎到畫面中間的標題上放下"""
    x, y, w, h = await page.evaluate("() => { const r = document.querySelector('[data-site-mascot]').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }")
    left, top = await page.evaluate("""(tag) => { const at = [...document.querySelectorAll(tag)].map((el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); });
        const r = at.find((r) => r.top > 350 && r.top < 750); return [r.left + r.width / 2, r.top]; }""", tag)
    await grab(page, hand)
    await hand.glide(left, top - h * 0.71 - 12, 0.8)      # 拎著的時候手抓在頭頂
    await page.wait_for_timeout(500)
    await hand.up()
    await act_is(page, 'idle')
    assert await page.evaluate("document.querySelector('[data-site-mascot]').style.position") == 'absolute', '沒有踩在標題上'


def wrong(p, dx, dy):
    """游標在臉的 (dx, dy)，頭與眼睛有沒有轉對邊"""
    out = []
    for name, d, head, eye in (('左右', dx, p['yaw'], p['lookX']), ('上下', dy, p['pitch'], p['lookY'])):
        if abs(d) > 25 and (head * math.copysign(1, d) < SEEN or eye * d <= 0):
            out.append(f'{name}沒看對（游標 {d:.0f}px，頭 {head:.2f}，眼睛 {eye:.1f}）')
    return out


def smooth_of(rows):
    """每一格轉多少，換算成 60 格／秒"""
    return max((abs(b[k] - a[k]) * 16.7 / max(8, b['t'] - a['t']) for a, b in zip(rows, rows[1:]) for k in ('yaw', 'pitch')), default=0)


def directions(seated=False):
    async def play(page, hand):
        if seated:
            await act_is(page, 'sit')
        fx, fy = await face(page, SITTING if seated else 0)
        bad, t0, size = [], await now(page), page.viewport_size
        for far in (420, 75):
            for name, (ux, uy) in WAYS.items():
                n = far / math.hypot(ux, uy)
                x, y = min(size['width'] - 30, max(30, fx + ux * n)), min(size['height'] - 20, max(20, fy + uy * n))
                await hand.glide(x, y, 0.2)
                await page.wait_for_timeout(500)
                bad += [f'{name}{far}：{m}' for m in wrong(await last(page), x - fx, y - fy)]
        rows = await since(page, t0)
        if (top := smooth_of(rows)) > JUMP:
            bad.append(f'一格轉了 {top:.2f} 弧度')
        return bad, f'一格最多轉 {top:.3f}'
    return play


async def eyes_first(page, hand):
    """游標一下子換到另一邊：眼睛先到，頭後到，中間不往反方向"""
    fx, fy = await face(page)
    await hand.glide(fx - 500, fy, 0.1)
    await page.wait_for_timeout(1200)
    t0 = await now(page)
    await hand.glide(fx + 75, fy, 0.02)
    await page.wait_for_timeout(1500)
    rows = await since(page, t0)
    def arrive(k):
        a, z = rows[0][k], rows[-1][k]
        return next(r['t'] for r in rows if abs(r[k] - z) < 0.1 * abs(z - a)) - t0
    eye, head, back = arrive('lookX'), arrive('yaw'), max((a['yaw'] - b['yaw'] for a, b in zip(rows, rows[1:])), default=0)
    return [m for m, hit in (('頭沒有比眼睛晚到', head < eye + 60), ('頭超過 0.9 秒才到', head > 900), (f'頭往回轉了 {back:.3f}', back > 0.02)) if hit], f'眼睛 {eye:.0f} ms、頭 {head:.0f} ms'


async def over_body(page, hand):
    """游標在他身上慢慢移動，不可亂轉"""
    fx, fy = await face(page)
    await hand.glide(fx - 90, fy, 0.3)
    await page.wait_for_timeout(600)
    t0 = await now(page)
    for dx, dy in ((90, 10), (0, 100), (0, -60), (-60, 60)):
        await hand.glide(fx + dx, fy + dy, 0.6)
    rows = await since(page, t0)
    turned = sum(abs(b['yaw'] - a['yaw']) for a, b in zip(rows, rows[1:]))
    top = smooth_of(rows)
    return [m for m, hit in ((f'一格轉了 {top:.2f}', top > 0.06), (f'共轉了 {turned:.1f} 弧度', turned > 2.4), (f'做了別的動作 {sorted({r["act"] for r in rows})}', {r['act'] for r in rows} != {'idle'})) if hit], f'一格最多 {top:.3f}，共轉 {turned:.2f}'


def comes_back(leave):
    async def play(page, hand):
        fx, fy = await face(page)
        await hand.glide(fx - 400, fy - 200, 0.3)
        await page.wait_for_timeout(500)
        if leave:
            await page.evaluate("document.documentElement.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }))")
        t0 = await now(page)
        await page.wait_for_timeout(1700 if leave else 5800)
        rows = await since(page, t0)
        start, bad = rows[0]['yaw'], []
        begun = next((r['t'] - t0 for r in rows if abs(r['yaw']) < 0.95 * abs(start)), None)
        done = next((r['t'] - t0 for r in rows if abs(r['yaw']) < 0.12 * abs(start)), None)
        if done is None:
            return ['沒有看回正前方'], ''
        if not leave and not 1400 < begun < 2700:
            bad.append('停住之後開始回正的時間不對')
        if done - begun < 400:
            bad.append('回正太快')
        if not leave:
            tail = [r for r in rows if r['t'] - t0 > 5000]
            rate = (len(tail) - 1) / (tail[-1]['t'] - tail[0]['t']) * 1000
            held = [r for r in rows if 900 < r['t'] - t0 < 1800]
            hold = (len(held) - 1) / (held[-1]['t'] - held[0]['t']) * 1000
            if max(rate, hold) > 40:
                bad.append(f'游標停住後還在每秒畫 {rate:.0f}／{hold:.0f} 格')
        return bad, f'{begun:.0f} ms 開始、{done:.0f} ms 回正' + ('' if leave else f'；停住看著時每秒 {hold:.0f} 格、回正後 {rate:.0f} 格')
    return play


async def wiggle(page, hand, seconds, stop=()):
    """在離他遠的地方一直移動"""
    end, i = time.perf_counter() + seconds, 0
    while time.perf_counter() < end:
        i += 1
        await hand.glide(300 + 260 * (i % 2), 200 + 40 * (i % 5), 0.5)
        if await page.evaluate('mascotAct') in stop:
            return True
    return False


async def dozes(page, hand):
    """游標一直動也坐得下、睡得著；睡著時不看，停一下再動才醒，醒來之後接回去看"""
    if not await wiggle(page, hand, 6, ('sit',)):
        return ['游標一直動就坐不下'], ''
    if not await wiggle(page, hand, 14, ('sleep',)):
        return ['游標一直動就睡不著'], ''
    bad = []
    await page.wait_for_timeout(300)
    t0 = await now(page)
    await wiggle(page, hand, 1.5)
    rows = await since(page, t0)
    spread = max(r['yaw'] for r in rows) - min(r['yaw'] for r in rows)
    if {r['act'] for r in rows} != {'sleep'}:
        bad.append('剛睡著就被還在動的游標吵醒')
    if spread > 0.02 or any(abs(r['lookX']) > 0.5 for r in rows):
        bad.append(f'睡著時頭轉了 {spread:.2f}')
    await page.wait_for_timeout(1600)
    await wiggle(page, hand, 1)
    try:
        await act_is(page, 'idle', timeout=9000)
    except Exception:
        return [*bad, '停一下再動沒有醒來'], ''
    fx, fy = await face(page)
    await hand.glide(fx - 420, fy, 0.3)
    await page.wait_for_timeout(700)
    return bad + wrong(await last(page), -420, 0), f'睡著時頭動 {spread:.3f}'


async def busy(page, hand):
    """拎著、暈、生氣時不看；做完接回去看"""
    bad = []
    await grab(page, hand)
    await page.wait_for_timeout(300)
    t0 = await now(page)
    await hand.glide(hand.at[0] - 200, hand.at[1] - 200, 0.6)
    if any(r['act'] == 'held' and abs(r['lookX']) > 6 for r in await since(page, t0)):
        bad.append('被拎著還在看')
    await page.wait_for_timeout(300)
    await hand.up()
    await act_is(page, 'idle')
    fx, fy = await face(page)
    for _ in range(5):
        await hand.down(fx, fy + 48)
        await hand.up()
        await page.wait_for_timeout(130)
    await act_is(page, 'angry', timeout=3000)
    await page.wait_for_timeout(400)
    looks = []
    for dx in (-400, 300):
        await hand.glide(max(30, min(1400, fx + dx)), fy, 0.15)
        await page.wait_for_timeout(200)
        looks.append(await last(page))
    if any(p['act'] != 'angry' for p in looks) or abs(looks[0]['lookX'] - looks[1]['lookX']) > 3:
        bad.append(f'生氣時還在看 {[(p["act"], round(p["lookX"], 1)) for p in looks]}')
    await act_is(page, 'idle', timeout=12000)
    await hand.glide(fx - 300, fy, 0.2)
    await page.wait_for_timeout(700)
    return bad + wrong(await last(page), -300, 0), ''


async def walking(page, hand):
    """雙擊走過去的路上不看，走到才看；單純移動不會走"""
    x0, _ = await face(page)
    await wiggle(page, hand, 1.5)
    x1, _ = await face(page)
    await page.mouse.dblclick(1180, 300)
    await act_is(page, 'walk', 'run')
    await page.wait_for_timeout(350)
    t0 = await now(page)
    await hand.glide(300, 850, 0.2)
    going = [r for r in await since(page, t0) if r['act'] in ('walk', 'run')]
    return [m for m, hit in (('移動滑鼠就走了', abs(x1 - x0) > 1), ('走路時還在看', any(abs(r['lookX']) > 6.5 for r in going))) if hit], ''


async def finger(page, hand):
    """手指滑過去、按著、點一下，都不跟著看"""
    fx, fy = await face(page)
    t0 = await now(page)
    for x, y in ((60, 200), (200, 500)):
        await hand.down(x, y)
        await hand.glide(x + 90, y - 60, 0.4)
        await hand.up()
        await page.wait_for_timeout(250)
    rows = [r for r in await since(page, t0) if r['act'] == 'idle']
    quiet = await page.evaluate('mascotActor.busy')
    top = max(abs(r['yaw']) for r in rows)
    return [m for m, hit in ((f'頭轉了 {top:.2f}', top > 0.2), ('還在轉頭', quiet)) if hit], f'頭最多 {top:.2f}'


async def reduced(page, hand):
    """減少動態效果：畫面完全不動"""
    before = await page.evaluate('poses.length')
    await wiggle(page, hand, 1.5)
    after = await page.evaluate('poses.length')
    return [f'畫了 {after - before} 格'] if after != before else [], ''


# （名稱, 畫面, 位置, 手勢, 計時）
CASES = [
    *((f'站在{spot}，8 個方向 × 遠近', '1440', at, directions(), '原速') for spot, at in SPOTS.items()),
    ('坐著，8 個方向 × 遠近', '1440', '1,1', directions(True), '坐著'),
    ('眼睛先到，頭後到', '1440', '0.5,1', eyes_first, '原速'),
    ('游標在他身上移動', '1440', '0.5,1', over_body, '原速'),
    ('游標停住後回正', '1440', '1,1', comes_back(False), '原速'),
    ('游標離開視窗後回正', '1440', '1,1', comes_back(True), '原速'),
    ('游標一直動也會坐下、睡著，睡著時不看', '1440', '1,1', dozes, '快睡'),
    ('拎著、生氣時不看', '1440', '1,1', busy, '原速'),
    ('走路時不看，移動不會走', '1440', '1,1', walking, '原速'),
    ('手指不觸發', '390', '1,1', finger, '原速'),
    ('減少動態效果時不啟用', '1440', '1,1', reduced, '原速'),
]


async def main(options) -> list[tuple[str, list[str], str]]:
    urls, gate = {name: serve(options.src, pet=times) for name, times in PACES.items()}, asyncio.Semaphore(WORKERS)
    async with async_playwright() as p:
        browser = await p.chromium.launch(args=['--use-angle=d3d11'] if os.name == 'nt' else [])

        async def one(name, size, spot, play, pace):
            async with gate:
                still = play is reduced
                context = await browser.new_context(**SIZES[size], **({'reduced_motion': 'reduce'} if still else {}))
                try:
                    page = await context.new_page()
                    await page.route(lambda link: not link.startswith(urls[pace]), lambda route: route.abort())
                    if options.skin != 'yanchen':
                        async def swap(route):
                            await route.fulfill(path=options.src / 'public' / route.request.url.split('/', 3)[3].replace('yanchen', options.skin))
                        await page.route('**/mascot/skins/yanchen/*', swap)
                    await page.add_init_script(RECORDER + f"sessionStorage.setItem('site-mascot-spot', '{spot if ',' in spot else '1,1'}');")
                    if still:
                        await page.goto(urls[pace])
                        await page.wait_for_function('globalThis.mascotActor')
                    else:
                        await ready(page, urls[pace])
                    hand = Hand(page, size == '390')
                    if ',' not in spot:
                        await step_on(page, hand, spot)
                    return (name, *await play(page, hand))
                except Exception as error:
                    return name, [str(error).splitlines()[0]], ''
                finally:
                    await context.close()
        found = await asyncio.gather(*(one(*case) for case in CASES if any(w in case[0] for w in options.pick.split(','))))
        await browser.close()
    return found


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--src', type=Path, default=ROOT, help='要測的程式碼，預設是這個工作區')
    parser.add_argument('--skin', default='yanchen', help='public/mascot/skins/ 裡的造型')
    parser.add_argument('--pick', default='', help='只跑名稱含這幾個字的，逗號分隔')
    found = asyncio.run(main(parser.parse_args()))
    print('| 情境 | 量到 | 結果 |\n|---|---|---|')
    for name, bad, note in found:
        print(f"| {name} | {note} | {'❌ ' + '；'.join(bad) if bad else '✅'} |")
    good = sum(not bad for _, bad, _ in found)
    print(f'\n{good}/{len(found)} 通過')
    sys.exit(good < len(found))
