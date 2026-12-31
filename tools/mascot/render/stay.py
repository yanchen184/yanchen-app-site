"""丟出吉祥物的同時發生別的事（游標離開視窗、捲動、縮放、切分頁、換頁…），他都要自己回到畫面內。

    python tools/mascot/render/stay.py
    python tools/mascot/render/stay.py --only 390
"""
import asyncio

from throw import BACK, FORCES, HARD, Missed, fling, frames, grab, options_of, ready, report, run, serve, state

HIDE = "(on) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => on }); document.dispatchEvent(new Event('visibilitychange')); }"
FAST = FORCES['快']


async def now(page):
    return await page.evaluate('performance.now()')


async def act_is(page, *names, timeout=6000):
    await page.wait_for_function('(names) => names.includes(mascotAct)', arg=list(names), timeout=timeout)


async def scroll(page, hand, dy):
    if not hand.touch:
        await page.mouse.wheel(0, dy)
        return
    x, y = 40, 300 if dy < 0 else 640
    await hand.down(x, y)
    await hand.glide(x, y - dy, 0.2)
    await hand.up()


def outside(way, x, seconds):
    """拎著拖出視窗才放手"""
    async def play(page, hand):
        await grab(page, hand)
        await hand.glide(page.viewport_size['width'] / 2, 420, 0.4)
        await hand.glide(x, 400, seconds)
        await page.wait_for_timeout(500 if seconds > 1 else 0)
        await hand.up()
        return await page.evaluate('letGo')
    return play


async def stay_at_edge(page, hand):
    await fling(page, hand, '右', FAST, pinned=True)
    await page.wait_for_timeout(9000)
    return await now(page)


async def lurk_at_edge(page, hand):
    """游標停在左邊緣不動"""
    await hand.glide(300, 400, 0.1)
    await hand.glide(0, 400, 0.3)
    await act_is(page, 'peek', timeout=12000)
    await page.wait_for_timeout(9000)
    return await now(page)


def peek_then(after, way='右'):
    """輕輕放到左右邊外躲起來，躲著的時候再做 after"""
    async def play(page, hand):
        w = page.viewport_size['width']
        await grab(page, hand)
        await hand.glide(w / 2, 420, 0.4)
        await hand.glide(w - 1 if way == '右' else 0, 430, 1.8)
        await page.wait_for_timeout(300)
        await hand.up()
        if after is nothing:
            return await page.evaluate('letGo')
        await act_is(page, 'peek')
        await page.wait_for_timeout(900)
        await after(page, hand)
        return await now(page) - 50
    return play


async def nothing(page, hand):
    pass


async def scroll_both(page, hand):
    if not hand.touch:
        await hand.glide(700, 300, 0.1)
    for _ in range(3):
        await scroll(page, hand, 300)
        await page.wait_for_timeout(150)
    await page.wait_for_timeout(500)
    await scroll(page, hand, -300)
    await page.wait_for_timeout(500)


async def tap_him(page, hand):
    """躲著的時候點看得到的那一塊"""
    s, w = await state(page), page.viewport_size['width']
    x = (max(0, s['left']) + min(w, s['right'])) / 2
    await hand.down(x, s['top'] + 26)
    await hand.up()


async def squeeze(page, hand):
    size = page.viewport_size
    await page.set_viewport_size({'width': int(size['width'] * 0.7), 'height': size['height'] - 90})


async def leave_page(page, hand):
    await page.reload()
    await ready(page, page.url)


def flying_then(after, delay=0.12, way='右上'):
    async def play(page, hand):
        t = await fling(page, hand, way, FAST)
        await page.wait_for_timeout(delay * 1000)
        await after(page, hand)
        return max(t, await now(page) - 100)
    return play


async def switch_tab(page, hand):
    await page.evaluate(HIDE, True)
    await page.wait_for_timeout(1500)
    await page.evaluate(HIDE, False)


async def lose_focus(page, hand):
    await page.evaluate("dispatchEvent(new Event('blur'))")


async def throw_again(page, hand):
    """還在飛就抓回來再丟一次；抓的位置是看得到的身體中間"""
    for _ in range(12):
        s = await state(page)
        await hand.down((s['left'] + s['right']) / 2, (s['top'] + s['bottom']) / 2)
        await page.wait_for_timeout(20)
        if hand.touch or (await state(page))['act'] != 'fly':
            await hand.glide(page.viewport_size['width'] / 2, 380, 0.3)
        await hand.up()
        await page.wait_for_timeout(90)


async def grab_corner(page, hand):
    """想抓他但按到外框左上角，也就是關閉鈕的位置"""
    for _ in range(8):
        box = await page.evaluate("() => { const r = document.querySelector('[data-close]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }")
        if 0 < box[0] < page.viewport_size['width'] and 0 < box[1] < page.viewport_size['height']:
            await hand.down(*box)
            await hand.up()
        await page.wait_for_timeout(60)


async def cancelled(page, hand):
    """系統中途取消手勢"""
    await grab(page, hand)
    await hand.glide(page.viewport_size['width'] - 2, 300, 0.25)
    await page.evaluate("document.querySelector('[data-hit]').dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1, bubbles: true })); ")
    t = await now(page)
    await hand.up()
    return t


async def resize_held(page, hand):
    await grab(page, hand)
    await hand.glide(page.viewport_size['width'] - 5, 300, 0.25)
    await squeeze(page, hand)
    await hand.glide(page.viewport_size['width'] + 200, 300, 0.1)
    await hand.up()
    return await page.evaluate('letGo')


def shoved(x, y):
    """不管什麼原因人跑到畫面外：直接把他放過去"""
    async def play(page, hand):
        await page.evaluate('([x, y]) => mascotShove(x, y)', [x, y])
        await page.wait_for_timeout(60)
        return await now(page)
    return play


async def close_him(page, hand):
    """真的要關的時候關得掉"""
    box = await page.evaluate("() => { const r = document.querySelector('[data-close]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }")
    await hand.down(*box)
    await hand.up()
    await page.wait_for_timeout(300)
    assert await page.evaluate("localStorage.getItem('site-mascot-off')") == '1', '按關閉鈕沒有關掉'
    await page.evaluate("localStorage.removeItem('site-mascot-off')")
    await page.reload()
    await ready(page, page.url)
    return await now(page)


def gone_then(after, delay=0.8, way='右', paused=0, pinned=False):
    """很用力丟出畫面，delay 秒後做 after。從放手開始算，paused 是切到別的分頁幾秒，不算"""
    async def play(page, hand):
        t = await fling(page, hand, way, HARD, pinned)
        await page.wait_for_timeout(delay * 1000)
        if await page.evaluate('Math.min(...frames.slice(-90).map((f) => f.seen))') >= 0.5:
            raise Missed('沒有飛出去')
        await after(page, hand)
        return min(t, await now(page)) + paused * 1000
    return play


async def wait_long(page, hand):
    await page.wait_for_timeout(9000)


async def enter_key(page, hand):
    """走回來的路上一直用鍵盤戳他"""
    for _ in range(12):
        await page.evaluate("document.querySelector('[data-hit]').click()")
        await page.wait_for_timeout(150)


async def hard_twice(page, hand):
    """回來站好後馬上再很用力丟一次"""
    await act_is(page, 'idle', 'groom', timeout=8000)
    await fling(page, hand, '左', HARD)


def from_second(play):
    async def again(page, hand):
        await play(page, hand)
        return await page.evaluate('letGo')
    return again


async def pull_out(page, hand):
    """探頭的時候抓住他，再很用力丟一次"""
    w = page.viewport_size['width']
    box = await page.evaluate("() => { const r = document.querySelector('[data-hit]').getBoundingClientRect(); return [(Math.max(0, r.left) + Math.min(innerWidth, r.right)) / 2, r.top + r.height * 0.45]; }")
    await hand.down(*box)
    await act_is(page, 'held', timeout=1000)
    await hand.glide(w * 0.25, 400, 0.3)
    await hand.glide(w * 0.25 + min(w * 0.65, 520), 380, 0.09)
    await hand.up()


# （名稱, 手勢, 哪些畫面）。只看會不會自己回來並站好
SCENES = [
    ('快丟，在視窗外才放手', outside('右', 1900, 0.35), ('1440',)),
    ('慢慢拖到視窗外很遠才放手', outside('右', 2600, 2.5), ('1440',)),
    ('慢慢拖到左邊視窗外才放手', outside('左', -900, 2.5), ('1440',)),
    ('快丟後游標一直停在右邊緣，9 秒後', stay_at_edge, ('1440',)),
    ('游標停在左邊緣不動，9 秒後', lurk_at_edge, ('1440',)),
    ('輕放在右邊外', peek_then(nothing), ('1440', '390')),
    ('輕放在左邊外', peek_then(nothing, '左'), ('1440', '390')),
    ('躲著時往下捲再往上捲', peek_then(scroll_both), ('1440', '390')),
    ('躲著時縮小視窗', peek_then(squeeze), ('1440', '390')),
    ('躲著時點他', peek_then(tap_him), ('1440', '390')),
    ('躲著時換頁', peek_then(leave_page), ('1440', '390')),
    ('飛到一半換頁', flying_then(leave_page), ('1440', '390')),
    ('飛到一半捲動', flying_then(scroll_both), ('1440', '390')),
    ('飛到一半縮小視窗', flying_then(squeeze), ('1440', '390')),
    ('飛到一半切分頁再回來', flying_then(switch_tab), ('1440', '390')),
    ('飛到一半視窗失焦', flying_then(lose_focus), ('1440', '390')),
    ('還在飛就抓回來再丟', flying_then(throw_again), ('1440', '390')),
    ('飛的時候按到關閉鈕的位置', flying_then(grab_corner, 0.02), ('1440', '390')),
    ('人在右邊畫面外', shoved(2400, 600), ('1440', '390')),
    ('人在左上畫面外', shoved(-700, -500), ('1440', '390')),
    ('按關閉鈕', close_him, ('1440', '390')),
    ('手勢被系統取消', cancelled, ('1440',)),
    ('拎著時縮小視窗', resize_held, ('1440',)),
]

BOTH = ('1440', '390')
# 很用力丟出去之後，都要在 BACK 的上限之內回到畫面
HARD_SCENES = [
    ('很用力丟，游標一直停在右邊緣，9 秒後', gone_then(wait_long, pinned=True), ('1440',)),
    ('很用力往上丟，游標一直停在上緣，9 秒後', gone_then(wait_long, way='上', pinned=True), ('1440',)),
    ('很用力丟出去後捲動', gone_then(scroll_both), BOTH),
    ('很用力往上丟出去後捲動', gone_then(scroll_both, 0.4, '上'), BOTH),
    ('很用力丟出去後縮小視窗', gone_then(squeeze), BOTH),
    ('很用力丟，探頭時縮小視窗', gone_then(squeeze, 2.3), BOTH),
    ('很用力丟出去後切分頁再回來', gone_then(switch_tab, paused=1.5), BOTH),
    ('很用力往上丟出去後切分頁再回來', gone_then(switch_tab, 0.4, '上', paused=1.5), BOTH),
    ('很用力丟出去後換頁', gone_then(leave_page), BOTH),
    ('很用力丟，探頭時點他', gone_then(tap_him, 2.3, '左'), BOTH),
    ('很用力丟，走回來時一直戳他', gone_then(enter_key, 3.3), BOTH),
    ('很用力丟，回來後再丟一次', from_second(gone_then(hard_twice)), BOTH),
    ('很用力丟，探頭時抓住再丟一次', from_second(gone_then(pull_out, 2.1, '左')), BOTH),
]

if __name__ == '__main__':
    options = options_of()
    jobs = [(size, name, play, 0) for name, play, sizes in SCENES for size in sizes if size in options.sizes]
    jobs += [(size, name, play, 0, None, BACK[1]) for name, play, sizes in HARD_SCENES for size in sizes if size in options.sizes]
    report(asyncio.run(run(serve(options.src), jobs, options)))
