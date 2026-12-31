"""把吉祥物拎起來再放下，量他有沒有被當成丟出去、有沒有離開畫面；再把他卡在畫面外，看保險有沒有把他帶回來。

放下：四邊、視窗內外、慢慢拉著放手與停住才放手，每種重複 --times 次。整個人都要留在畫面內，而且沒有飛、沒有躲。
突發：頁面卡頓、座標跳一下、收不到放手、系統取消、右鍵。
保險：卡在每一種動作、人在畫面外，SAFE 秒內要回來站好。
留著：拎過或丟過之後，底下有正文也不會自己收起來。

    python tools/mascot/render/put.py --only 1440 --times 10
    python tools/mascot/render/put.py --skin mint --part 放下
    python tools/mascot/render/put.py --headed --times 2
"""
import argparse, asyncio, os, sys, time
from pathlib import Path
from playwright.async_api import async_playwright

import throw
from throw import RECORDER, ROOT, SIZES, Hand, frames, grab, ready, serve, state

WHOLE, SAFE, WORKERS = 0.97, 6, 1
CALM = {'idle', 'groom', 'sit', 'sitdown', 'dizzy'}
AWAY = {'fly', 'peek', 'walk', 'run', 'loaf'}
PARTS = ['放下', '突發', '保險', '留著', '側欄']
SIDES = {'左': (-1, 0), '右': (1, 0), '上': (0, -1), '下': (0, 1)}
PACES = (350, 500, 650, 800, 900)        # 慢慢拉的速度，px／秒；手機照角色大小乘 0.62
STATES = ('idle', 'held', 'fly', 'drop', 'land', 'flop', 'getup', 'peek', 'walk', 'run', 'loaf', 'sit', 'sleep', 'dizzy', 'crouch', 'pounce', 'caught', 'watch', 'groom', 'startle', 'angry')
STUCK = {'if (!pet?.step(dt, began)) travel(dt);': 'if ((globalThis as any).mascotStuck === act) began = 0; else if (!pet?.step(dt, began)) travel(dt);',
         '  const tick = ': '  (globalThis as any).mascotStick = (name: string, x: number, y: number) => { (globalThis as any).mascotStuck = name; goal = null; play(name); motion = { pos: { x, y }, vel: { x: 0, y: 0 } }; apply(); };\n  const tick = '}
JANK = "() => { globalThis.jank = setInterval(() => { const t = performance.now(); while (performance.now() - t < 200); }, 260); }"


async def calm(page, seconds):
    try:
        await page.wait_for_function('(names) => names.includes(mascotAct) && frames.at(-1).seen > 0.97 && frames.at(-1).open', arg=list(CALM), timeout=seconds * 1000)
        return True
    except Exception:
        return False


async def centre(page, hand):
    size = page.viewport_size
    await grab(page, hand)
    await hand.glide(size['width'] / 2, size['height'] * 0.45, 0.25)
    await page.wait_for_timeout(120)


def target(page, side, outside):
    w, h = page.viewport_size['width'], page.viewport_size['height']
    dx, dy = SIDES[side]
    far = (420 if w > 700 else 150) if outside else -3
    return (w / 2 if not dx else w + far if dx > 0 else -far, h * 0.45 if not dy else h + far if dy > 0 else -far)


async def pull(page, hand, side, outside, pace):
    """慢慢拉過去"""
    x, y = target(page, side, outside)
    far = max(abs(x - hand.at[0]), abs(y - hand.at[1]))
    await hand.glide(x, y, far / (pace * (0.62 if hand.touch else 1)))


async def dart(page, hand, side, outside):
    """很快移過去，停半秒"""
    await hand.glide(*target(page, side, outside), 0.2)
    await page.wait_for_timeout(500)


async def let_go(page, hand):
    await hand.up()
    return await page.evaluate('letGo')


async def verdict(page, t0):
    """放手以後的結果：沒有問題就回傳空字串"""
    settled = await calm_after(page, t0)
    rows = [f for f in await frames(page, t0) if f['open']]
    acts = list(dict.fromkeys(f['act'] for f in rows))
    low = min((f['seen'] for f in rows if f['act'] != 'held'), default=0)
    why = ('誤判成丟、' if 'fly' in acts else '') + ('躲走或走掉、' if AWAY & set(acts) - {'fly'} else '') + (f'只露出 {low:.0%}、' if low < WHOLE else '') + ('沒有站好、' if not settled else '')
    return why and why + '>'.join(acts)


async def calm_after(page, t0):
    await page.wait_for_function('(t) => performance.now() > t + 1300', arg=t0)      # 落地之後才走掉的也要抓到
    return await calm(page, 1.5)


async def lies_down(page, t0):
    """拉到地面以下再放：整個人都看得到，趴下再自己起來"""
    await page.wait_for_function("(t) => performance.now() > t + 1300 && mascotAct === 'loaf'", arg=t0, timeout=6000)
    up = await calm(page, 11)
    rows = await frames(page, t0)
    low, acts = min(f['seen'] for f in rows if f['act'] != 'held'), {f['act'] for f in rows}
    return ('' if up else '沒有起來、') + (f'只露出 {low:.0%}、' if low < WHOLE else '') + ('誤判成丟' if 'fly' in acts else '')


def put_case(side, outside, stopped):
    async def play(page, hand, i):
        await centre(page, hand)
        if side == '下':
            await (dart(page, hand, side, outside) if stopped else pull(page, hand, side, outside, PACES[i % len(PACES)]))
            return await lies_down(page, await let_go(page, hand))
        await (dart(page, hand, side, outside) if stopped else pull(page, hand, side, outside, PACES[i % len(PACES)]))
        return await verdict(page, await let_go(page, hand))
    return play


async def paused(page, hand, i):
    """拉到一半停半秒再放"""
    await centre(page, hand)
    await hand.glide(page.viewport_size['width'] * 0.7, page.viewport_size['height'] * 0.3, 0.5)
    await page.wait_for_timeout(500)
    return await verdict(page, await let_go(page, hand))


def janky(side, outside):
    async def play(page, hand, i):
        """頁面每隔一下卡 200 毫秒，慢慢拉"""
        await centre(page, hand)
        await page.evaluate(JANK)
        await pull(page, hand, side, outside, PACES[i % len(PACES)])
        t0 = await let_go(page, hand)
        await page.evaluate('clearInterval(jank)')
        return await verdict(page, t0)
    return play


async def jump(page, hand, i):
    """慢慢拉，放手前座標突然跳 150 px"""
    await centre(page, hand)
    x, y = page.viewport_size['width'] * 0.3, page.viewport_size['height'] * 0.4
    await hand.glide(x, y, 0.8)
    await hand.send('move', x - 150 * (0.5 if hand.touch else 1), y)
    return await verdict(page, await let_go(page, hand))


async def unheard(page, hand, i):
    """在視窗外放手，網頁沒有收到；游標回來時沒有按著"""
    await page.evaluate("() => { globalThis.deaf ??= addEventListener('pointerup', (e) => { if (globalThis.muted) e.stopImmediatePropagation(); }, true); globalThis.muted = true; }")
    await centre(page, hand)
    await pull(page, hand, '右', True, 800)
    await hand.up()
    await page.evaluate('muted = false')
    t0 = await page.evaluate('performance.now()')
    await hand.glide(page.viewport_size['width'] * 0.6, 300, 0.2)
    return await verdict(page, t0 + 20)


async def cancelled(page, hand, i):
    """拉到邊緣時系統取消手勢"""
    await centre(page, hand)
    await pull(page, hand, '左' if i % 2 else '右', False, 800)
    if hand.touch:
        t0 = await page.evaluate('performance.now()')
        await hand.cdp.send('Input.dispatchTouchEvent', {'type': 'touchCancel', 'touchPoints': []})
        return await verdict(page, t0 + 50)
    t0 = await page.evaluate("() => { document.querySelector('[data-hit]').dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1, bubbles: true })); return performance.now(); }")
    found = await verdict(page, t0)
    await hand.up()
    return found


async def right_click(page, hand, i):
    """拎著的時候按一下右鍵，左鍵先放開"""
    await centre(page, hand)
    await pull(page, hand, '右', False, 800)
    x, y = hand.at
    button = lambda kind, name, held: hand.cdp.send('Input.dispatchMouseEvent', {'type': kind, 'x': x, 'y': y, 'button': name, 'buttons': held, 'clickCount': 1})
    await button('mousePressed', 'right', 3)
    await button('mouseReleased', 'left', 2)
    hand.held = False
    t0 = await page.evaluate('performance.now()')
    await hand.glide(page.viewport_size['width'] - 60, 380, 0.1)
    await button('mouseReleased', 'right', 0)
    return await verdict(page, t0 + 20)


def stuck(name):
    async def play(page, hand, i):
        w, h = page.viewport_size['width'], page.viewport_size['height']
        x, y = ((w + 300, h * 0.5), (-500, h * 0.4), (w * 0.4, -600), (w * 0.4, h + 300))[i % 4]
        t0 = await page.evaluate('([name, x, y]) => { mascotStick(name, x, y); return performance.now(); }', [name, x, y])
        try:
            await page.wait_for_function('(t) => frames.at(-1).t > t + 100 && frames.at(-1).seen > 0.97 && frames.at(-1).open', arg=t0, timeout=9000)
        except Exception:
            return '9 秒後還沒回來'
        took = (await page.evaluate('performance.now()') - t0) / 1000
        await page.evaluate('mascotStuck = null')
        await calm(page, 3)
        return f'{took:.1f} 秒才回來' if took > SAFE else ''
    return play


def stays(act):
    async def play(page, hand, i):
        """玩過之後就留著：8 秒內站好，之後一直到第 14 秒都看得到"""
        t0 = await act(page, hand)
        await page.wait_for_timeout(13500)
        late = [f for f in await frames(page, t0) if f['t'] > t0 + 8000]
        shut = sum(1 for f in late if not f['open'] or f['seen'] < WHOLE)
        return f'8 秒後有 {shut / len(late):.0%} 的時間看不到' if shut else ''
    return play


async def thrown_far(page, hand):
    return await throw.fling(page, hand, '右', throw.HARD)


async def thrown(page, hand):
    return await throw.fling(page, hand, '左', throw.FORCES['快'])


async def put_right(page, hand):
    await centre(page, hand)
    await pull(page, hand, '右', True, 800)
    return await let_go(page, hand)


async def scrolled(page, hand):
    """丟出去之後往下捲"""
    t0 = await thrown_far(page, hand)
    await page.wait_for_timeout(5500)
    for _ in range(4):
        await page.mouse.wheel(0, 250)
        await page.wait_for_timeout(120)
    return t0


STAYS = [('很用力丟', thrown_far), ('一般丟', thrown), ('放在右邊外', put_right), ('很用力丟，回來後往下捲', scrolled)]


async def under_bar(page, hand, i):
    """人站在側欄底下（畫面左邊緣），座標在畫面內但看不到"""
    y = await page.evaluate("document.querySelector('[data-site-mascot]').getBoundingClientRect().y")
    t0 = await page.evaluate('([x, y]) => { mascotShove(x, y); return performance.now(); }', [(0, 40, 90)[i % 3], y])
    try:
        await page.wait_for_function('(t) => frames.at(-1).t > t + 100 && frames.at(-1).seen > 0.97 && frames.at(-1).open', arg=t0, timeout=9000)
    except Exception:
        return '9 秒後還被蓋住'
    took = (await page.evaluate('performance.now()') - t0) / 1000
    return f'{took:.1f} 秒才看得到' if took > SAFE else ''


async def old_spot(page, hand, i):
    """以前存在最左邊的位置，重新整理後要直接站在看得到的地方"""
    await page.evaluate("sessionStorage.setItem('site-mascot-spot', '0,1')")
    await ready(page, page.url)
    low = min(f['seen'] for f in (await frames(page))[-5:])
    await page.evaluate("sessionStorage.removeItem('site-mascot-spot')")
    return f'只露出 {low:.0%}' if low < WHOLE else ''


async def buttons(page, hand, i):
    """拉到最左邊放下後，關閉鈕與「換衣服」整顆都看得到、點得到"""
    await centre(page, hand)
    await pull(page, hand, '左', bool(i % 2), 800)
    found = await verdict(page, await let_go(page, hand))
    if found:
        return found
    s = await state(page)
    x, y = (s['left'] + s['right']) / 2, s['top'] + (s['bottom'] - s['top']) * 0.55
    if hand.touch:
        await hand.down(x, y)
        await hand.up()
    else:
        await hand.glide(x, y, 0.2)
    try:      # 動作做完、沒有移動時才會出現
        await page.wait_for_function("() => { const s = getComputedStyle(document.querySelector('[data-dress]')); return s.visibility === 'visible' && s.opacity === '1'; }", timeout=4000)
    except Exception:
        return '「換衣服」沒有出現'
    hidden = await page.evaluate("""() => ['close', 'dress'].filter((name) => {
      const el = document.querySelector(`[data-${name}]`), r = el.querySelector('span').getBoundingClientRect();
      return ![0.12, 0.5, 0.88].every((k) => el.contains(document.elementFromPoint(r.x + r.width * k, r.y + r.height / 2)));
    })""")
    return f"點不到：{'、'.join(hidden)}" if hidden else ''


def cases(part, size):
    if part == '側欄':
        return [('按鈕點得到', buttons), ('站在側欄底下', under_bar), ('存過最左邊的位置再重新整理', old_spot)]
    if part == '留著':
        return [(name, stays(act)) for name, act in STAYS if size != '390' or act is not scrolled]
    put = [(f"{side}{'視窗外' if outside else '邊緣'}{'，停住才放' if stopped else '，慢慢拉'}", put_case(side, outside, stopped)) for side in SIDES for outside in (False, True) for stopped in (False, True)]
    odd = [('拉到一半停半秒', paused), ('卡頓時慢拉到右邊緣', janky('右', False)), ('卡頓時慢拉出左邊', janky('左', True)), ('卡頓時慢拉出上緣', janky('上', True)), ('座標跳一下', jump), ('系統取消', cancelled)]
    odd += [('沒收到放手', unheard), ('右鍵', right_click)] if size != '390' else []
    return {'放下': put, '突發': odd, '保險': [(f'卡在 {name}', stuck(name)) for name in STATES]}[part]


async def main(options) -> int:
    throw.HOOKS.update({k: throw.HOOKS.get(k, k).replace(k, v, 1) for k, v in STUCK.items()})
    url, gate, results = serve(options.src), asyncio.Semaphore(WORKERS), []
    async with async_playwright() as p:
        gpu = ['--use-angle=d3d11'] if os.name == 'nt' else []
        browser = await p.chromium.launch(headless=not options.headed, args=gpu)

        async def one(size, part, name, play):
            async with gate:
                context = await browser.new_context(**SIZES[size])
                page = await context.new_page()
                await page.route(lambda link: not link.startswith(url), lambda route: route.abort())
                if options.skin != 'yanchen':
                    async def swap(route):
                        await route.fulfill(path=options.src / 'public' / route.request.url.split('/', 3)[3].replace('yanchen', options.skin))
                    await page.route('**/mascot/skins/yanchen/*', swap)
                await page.add_init_script(RECORDER + "sessionStorage.setItem('site-mascot-seen', '1');")
                times = 1 if part in ('保險', '留著') else options.times
                done, bad, redo = 0, [], 0
                hand = None
                while done < times and redo < 8:
                    try:
                        if hand is None:
                            await ready(page, url)
                            hand = Hand(page, size == '390')
                        since = await page.evaluate('performance.now()')
                        found = await play(page, hand, done + (len(name) if part == '保險' else 0))
                        if found and '卡頓' not in name and throw.lag(await frames(page, since)) > 0.4:
                            raise RuntimeError('電腦忙，畫面變慢')
                    except Exception as error:      # 沒抓到人之類，手勢沒做出來：重新載入再做
                        redo += 1
                        print(f'{size} {name}：{str(error).splitlines()[0]}，重做', file=sys.stderr)
                        hand = None
                        continue
                    done += 1
                    if found:
                        bad.append(found)
                        hand = None
                results.append((size, part, name, done, bad))
                await context.close()

        await asyncio.gather(*(one(size, part, name, play) for size in options.sizes for part in options.parts for name, play in cases(part, size) if not options.pick or options.pick in name))
        await browser.close()
    total, failed = sum(r[3] for r in results), sum(len(r[4]) for r in results)
    print('| 畫面 | 情境 | 次數 | 失敗 | 原因 |\n|---|---|---|---|---|')
    for size, part, name, done, bad in sorted(results):
        print(f"| {size} | {part}：{name} | {done} | {len(bad) or ('0' if done else '沒做出來')} | {' / '.join(dict.fromkeys(bad))} |")
    print(f'\n{options.skin}：{total} 次，失敗 {failed} 次')
    return 1 if failed or any(not r[3] for r in results) else 0


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--src', type=Path, default=ROOT, help='要測的程式碼，預設是這個工作區')
    parser.add_argument('--only', dest='sizes', action='append', choices=list(SIZES))
    parser.add_argument('--part', dest='parts', action='append', choices=PARTS)
    parser.add_argument('--skin', default='yanchen', choices=['yanchen', 'mint'])
    parser.add_argument('--times', type=int, default=3)
    parser.add_argument('--pick', help='只跑名稱含這幾個字的')
    parser.add_argument('--headed', action='store_true', help='開有畫面的瀏覽器')
    options = parser.parse_args()
    options.sizes, options.parts = options.sizes or ['1440', '390'], options.parts or PARTS
    sys.exit(asyncio.run(main(options)))
