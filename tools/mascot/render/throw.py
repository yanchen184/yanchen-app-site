"""用真的滑鼠與手指丟網站角落的吉祥物，逐幀量身體有多少在畫面內。

一般力道放手後都要：飛行中身體至少 SEEN 在畫面內、SETTLE 秒內整個人站回畫面、沒有被關掉。
很用力往左、右、上丟要飛出那一邊，BACK 秒之間站好，而且不會讓頁面出現捲軸；往下丟不會出去。
需要先 npm ci（用裡面的 esbuild 打包），以及 Python 的 playwright。

    python tools/mascot/render/throw.py
    python tools/mascot/render/throw.py --only 1440 --out <資料夾>
"""
import argparse, asyncio, functools, http.server, json, math, os, re, subprocess, sys, tempfile, threading, time
from pathlib import Path
from playwright.async_api import async_playwright

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[3]
SEEN, SETTLE, BACK, WORKERS = 0.9, 12, (4, 6), 3       # 同一個瀏覽器開 WORKERS 個分頁，手勢一次只做一個
GAP_MS = 60         # 放手前 0.2 秒內，兩筆移動隔超過這麼久，就是測試的手慢下來了
SIZES = {'1905': dict(viewport={'width': 1905, 'height': 950}), '1000': dict(viewport={'width': 1000, 'height': 760}, device_scale_factor=1.5), '768': dict(viewport={'width': 768, 'height': 900}), '1440': dict(viewport={'width': 1440, 'height': 900}), '390': dict(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2)}
ARROWS = {'左': (-1, -0.12), '右': (1, -0.12), '上': (0.08, -1), '左上': (-1, -0.8), '右上': (1, -0.8)}
FORCES = {'慢': 0.7, '快': 1.0}
DOWN, HARD = (0.1, 1), 2.5

RECORDER = """
const native = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (kind, options) { return native.call(this, kind, /webgl/.test(kind) ? { ...options, preserveDrawingBuffer: true } : options); };
globalThis.frames = []; globalThis.mascotAct = 'idle'; globalThis.letGo = 0; globalThis.letGoSpeed = 0;
globalThis.trail = [];
addEventListener('pointermove', (e) => { trail = [...trail, e.timeStamp].slice(-60); }, true);
addEventListener('pointerup', (e) => { letGo = performance.now(); trail = [...trail, e.timeStamp]; }, true);
addEventListener('DOMContentLoaded', () => {
  // 疊在他上面的固定元素（側欄、頂部列、底部導覽列）；被蓋住的部分不算看得到
  const covers = () => [...document.querySelectorAll('nav, header, .sticky')].filter((el) => ['fixed', 'sticky'].includes(getComputedStyle(el).position) && +getComputedStyle(el).zIndex > 30).map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height);
  const small = document.createElement('canvas'), pen = small.getContext('2d', { willReadFrequently: true });
  // 等這一格的角色更新完再量，量到的才是畫面上看到的
  const next = () => { requestAnimationFrame(next); setTimeout(look); };
  const look = () => {
    const root = document.querySelector('[data-site-mascot]'), body = root?.querySelector('canvas');
    if (!body?.width || root.hidden) return;
    const box = body.getBoundingClientRect(), k = box.width > 300 ? 3 : 2, w = small.width = Math.ceil(box.width / k), h = small.height = Math.ceil(box.height / k);
    pen.drawImage(body, 0, 0, w, h);
    const { data } = pen.getImageData(0, 0, w, h), wide = document.documentElement.clientWidth, over = covers();
    let all = 0, seen = 0, left = 1e9, right = -1e9, top = 1e9, bottom = -1e9;
    for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      if (data[i] < 128) continue;
      const px = box.left + (x + 0.5) * k, py = box.top + (y + 0.5) * k;
      all++; if (px >= 0 && px <= wide && py >= 0 && py <= innerHeight && !over.some((r) => px > r.left && px < r.right && py > r.top && py < r.bottom)) seen++;
      left = Math.min(left, px); right = Math.max(right, px); top = Math.min(top, py); bottom = Math.max(bottom, py);
    }
    const page = document.documentElement;
    const edge = Math.max(0, ...over.filter((r) => r.height > innerHeight * 0.9).map((r) => r.right));
    frames.push({ t: performance.now(), edge, spill: page.scrollWidth - page.clientWidth, act: mascotAct, open: root.hasAttribute('data-open'), seen: all ? seen / all : 0, left, right, top, bottom });
  };
  next();
});
"""


HOOKS = {
    'act = name;': 'act = name; (globalThis as any).mascotAct = name;',
    'holder.release(at);': 'holder.release(at); (globalThis as any).letGoSpeed = at ? Math.round(Math.hypot(at.vx, at.vy)) : 0;',
    '  const tick = ': '  (globalThis as any).mascotActor = actor; (globalThis as any).mascotShove = (x: number, y: number) => { motion = { pos: { x, y }, vel: { x: 0, y: 0 } }; apply(); };\n  const tick = ',
}


def bundle(src: Path, out: Path, pet: dict[str, str] = {}) -> None:
    """打包 src 裡的網站程式；照 HOOKS 多寫幾行，讓測試知道正在做哪個動作、放手多快，也能把他推到別的地方。pet 是 mascot-pet.ts 要換掉的字"""
    work = out / 'scripts'
    work.mkdir(parents=True)
    for file in (src / 'src/scripts').glob('*mascot*.ts'):
        text = file.read_text('utf-8')
        for old, new in {'site-mascot.ts': HOOKS, 'mascot-pet.ts': pet}.get(file.name, {}).items():
            assert old in text, f'{file.name} 裡找不到「{old}」，這裡要跟著改'
            text = text.replace(old, new, 1)
        (work / file.name).write_text(text, 'utf-8')
    subprocess.run(['node', str(ROOT / 'node_modules/esbuild/bin/esbuild'), str(work / 'site-mascot.ts'), '--bundle', '--format=esm', '--splitting', f'--outdir={out}', '--log-level=error'], check=True)


def component(src: Path) -> str:
    text = (src / 'src/components/SiteMascot.astro').read_text('utf-8').split('---', 2)[2]
    return re.sub(r'<script>.*?</script>', '<script type="module" src="/bundle/site-mascot.js"></script>', text, flags=re.S).replace("{withBase('/mascot/')}", '"/mascot/"')


def article(src: Path) -> str:
    """一篇長文章：左右有留白、有標題可以踩、手機有底部導覽列"""
    rows = ''.join(f'<h2>第 {i} 節 標題可以踩</h2><p>{"這是一段拿來測試捲動與空白判斷的內文。" * 9}</p><p>{"第二段。" * 30}</p>' for i in range(1, 15))
    return f'''<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
      :root{{--color-ink:#111}} body{{margin:0;font:17px/1.8 sans-serif;background:#fafaf7}} main{{max-width:720px;margin:0 auto;padding:90px 20px}}
      /* 和正式站的 NavbarNeub.astro 相同：桌機左邊側欄，手機頂部列與底部導覽列，都疊在角色上面 */
      :root{{--sidebar-w:230px}} .site-sidebar{{position:fixed;left:0;top:0;z-index:40;width:var(--sidebar-w);height:100vh;box-sizing:border-box;background:#0a0a0a;color:#fff;border-right:3px solid;overflow-y:auto}}
      .top-bar{{position:sticky;top:0;z-index:40;height:60px;background:#fff;border-bottom:3px solid}} .bottom-bar{{position:fixed;left:0;right:0;bottom:0;z-index:40;height:58px;box-sizing:border-box;background:#fff;border-top:3px solid}}
      @media (min-width:768px){{body{{padding-left:var(--sidebar-w)}} .top-bar,.bottom-bar{{display:none}}}} @media (max-width:767px){{.site-sidebar{{display:none}}}}</style>
      <nav class="site-sidebar"><a href="#">首頁</a></nav><nav class="sticky top-bar"></nav><main>{rows}</main><nav class="bottom-bar"></nav>{component(src)}</html>'''


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, page, src, out, **kw):
        self.page, self.src, self.out = page, src, out
        super().__init__(*args, **kw)

    def translate_path(self, path):
        path = path.split('?')[0]
        return str(self.out / path[8:]) if path.startswith('/bundle/') else str(self.src / 'public' / path.lstrip('/'))

    def do_GET(self):
        if self.path.split('?')[0] != '/':
            return super().do_GET()
        body = self.page.encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *_):
        pass


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128      # 好幾個分頁同時載入

    def handle_error(self, *_):
        pass      # 換頁時瀏覽器會中斷還沒收完的檔案


def serve(src: Path, page: str | None = None, pet: dict[str, str] = {}) -> str:
    out = Path(tempfile.mkdtemp(prefix='mascot-'))
    bundle(src, out, pet)
    server = Server(('127.0.0.1', 0), functools.partial(Handler, page=page or article(src), src=src, out=out))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{server.server_port}/'


class Missed(Exception):
    """測試的手沒做出要測的手勢，重做"""


class Hand:
    """滑鼠或一根手指。位置與時間照真實手勢走，放手前不停頓"""
    def __init__(self, page, touch):
        self.page, self.touch, self.at, self.cdp, self.sent, self.held, self.hit = page, touch, (0, 0), None, [], False, 0

    async def send(self, kind, x, y):
        """帶上送出那一刻的時間，和真的滑鼠一樣；不帶的話，瀏覽器忙的時候時間會擠在一起"""
        self.at, when = (x, y), time.time()
        self.cdp = self.cdp or await self.page.context.new_cdp_session(self.page)
        if self.touch:
            await self.cdp.send('Input.dispatchTouchEvent', {'type': {'down': 'touchStart', 'move': 'touchMove', 'up': 'touchEnd'}[kind], 'touchPoints': [] if kind == 'up' else [{'x': x, 'y': y}], 'timestamp': when})
            return
        self.held = kind == 'down' or self.held and kind != 'up'
        await self.cdp.send('Input.dispatchMouseEvent', {'type': {'down': 'mousePressed', 'move': 'mouseMoved', 'up': 'mouseReleased'}[kind], 'x': x, 'y': y, 'button': 'none' if kind == 'move' and not self.held else 'left', 'buttons': int(self.held), 'clickCount': int(kind != 'move'), 'timestamp': when})

    async def down(self, x, y):
        if not self.touch:
            await self.send('move', x, y)
        await self.send('down', x, y)

    async def glide(self, x, y, seconds, bound=None):
        """bound 是游標出不去的範圍（螢幕邊緣）"""
        (x0, y0), start = self.at, time.perf_counter()
        due = start
        while True:
            p = min(1, (time.perf_counter() - start) / seconds)
            px, py = x0 + (x - x0) * p, y0 + (y - y0) * p
            if bound:
                free, (px, py) = (px, py), (min(bound[0] - 1, max(0, px)), min(bound[1] - 1, max(0, py)))
                self.hit = self.hit or (time.perf_counter() if free != (px, py) else 0)
            # 不等瀏覽器回應就送下一點，和真的滑鼠一樣；頁面忙的時候會併成一筆
            self.at = (px, py)
            self.sent = [*self.sent, asyncio.create_task(self.send('move', px, py))][-60:]
            if p >= 1:
                await asyncio.sleep(0)      # 最後一筆要先送出去，才輪到放手
                return
            due += 0.008
            while time.perf_counter() < due:      # Windows 的 asyncio.sleep 不到 16 毫秒會直接返回
                await asyncio.sleep(0.001)

    async def up(self):
        await self.send('up', *self.at)
        await asyncio.gather(*self.sent)
        self.sent = []


async def frames(page, since=0):
    return await page.evaluate('(t) => frames.filter((f) => f.t >= t)', since)


def lag(rows):
    """連續幾格都超過 50 毫秒的時間有多長（秒）。角色一格最多走 50 毫秒，電腦太忙時他會變慢，量到的秒數就不準"""
    return sum(max(0, b['t'] - a['t'] - 50) for a, b in zip(rows, rows[1:])) / 1000


async def state(page):
    return await page.evaluate("() => ({ ...frames.at(-1), now: performance.now(), off: localStorage.getItem('site-mascot-off') })")


async def ready(page, url):
    await page.goto(url)
    await page.wait_for_function("document.querySelectorAll('[data-site-mascot] canvas').length > 1", timeout=60000)
    await page.wait_for_timeout(250)


async def grab(page, hand):
    """按在肚子上拎起來"""
    box = await page.evaluate("() => { const r = document.querySelector('[data-site-mascot]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height * 0.62]; }")
    await hand.down(*box)
    await page.wait_for_function("mascotAct === 'held'", timeout=6000)


async def fling(page, hand, way, force, pinned=False):
    """先拎到畫面中間偏一側，再往 way 甩出去放手。pinned：游標頂到螢幕邊緣之後才放手"""
    size = page.viewport_size
    w, h = size['width'], size['height']
    await grab(page, hand)
    (dx, dy), hard = DOWN if way == '下' else ARROWS[way], force >= HARD
    await hand.glide(w * (0.5 - (0.25 if hard else 0.12) * dx), h * (0.25 if way == '下' else 0.9 if hard and way == '上' else 0.5), 0.45)
    reach, speed = w * 0.7 if hard else min(w * 0.42, 420), (2300 if w > 700 else 1500) * force
    if hard and w > 700:
        speed = max(8000, w * 5)
    x, y = hand.at
    if pinned:      # 頂到之後手又往前衝 0.06 秒
        reach = min(d / abs(v) for d, v in ((w - x if dx > 0 else x, dx), (y, dy * 0.8))) + speed * 0.06
    to = (x + dx * reach, y + dy * reach * 0.8) if pinned else (x + dx * reach, max(4, y + dy * reach * 0.8))
    await hand.glide(*to, math.dist((x, y), to) / speed, (w, h) if pinned else None)
    late, hand.hit = time.perf_counter() - hand.hit if hand.hit else 0, 0
    await hand.up()
    if late > 0.12:
        raise Missed(f'頂到邊緣後 {late:.2f} 秒才放手')
    return await page.evaluate('letGo')


def judge(rows, t0, off, floor=SEEN, flies=False, exits=None, within=None):
    """放手之後的量測：最少露出多少、出界多少、多久站好"""
    after = [f for f in rows if f['t'] >= t0 and f['open']]
    if not after:
        return dict(ok=False, why='放手後就收起來了', seen=0, settle=None)
    calm = lambda f: f['act'] not in ('held', 'fly', 'drop', 'flop', 'getup', 'walk', 'run', 'peek') and f['seen'] > 0.97
    # 手機上站好 5 秒後會自己收起來，收起之後的不算
    bad, last = [i for i, f in enumerate(after) if not calm(f)], after[-1]
    settle = None if bad and bad[-1] == len(after) - 1 else (after[bad[-1] + 1]['t'] - t0) / 1000 if bad else 0
    low = min(f['seen'] for f in after)
    out = max(0, *(max(f['edge'] - f['left'], f['right'] - f['wide'], -f['top']) for f in after))
    gone = sum(b['t'] - a['t'] for a, b in zip(after, after[1:]) if a['seen'] < 0.5) / 1000
    # 從哪一邊出去：看不到的時候人在畫面的哪一側
    lost = next((f for f in after if f['seen'] == 0), None)
    side = '' if lost is None else '左' if lost['right'] <= lost['edge'] + 1 else '右' if lost['left'] >= lost['wide'] - 1 else '上'
    trip = [] if exits is None else [m for m, hit in ((f'應該從{exits}邊出去，實際是「{side}」', side != exits), (f'{settle or 0:.1f} 秒站好，不在 {BACK[0]}–{BACK[1]} 秒', not BACK[0] <= (settle or 0) <= BACK[1]), ('出現橫向捲軸', any(f['spill'] > 0 for f in after))) if hit]
    late = within and [f for f in after if f['t'] - t0 > within * 1000 and f['seen'] < 0.5]
    why = trip + [f'{within} 秒後還看不到'] * bool(late) + [m for m, hit in (('沒有站回畫面', settle is None), ('被關掉', bool(off)), ('沒有飛出去', flies and 'fly' not in {f['act'] for f in after}), (f'只露出 {low:.0%}', low < floor), (f'{settle or 0:.1f} 秒才站好', (settle or 0) > SETTLE)) if hit]
    return dict(ok=not why, why='、'.join(why), seen=round(low, 2), out=round(out), gone=round(gone, 1), settle=settle and round(settle, 1), acts='>'.join(dict.fromkeys(f['act'] for f in after)), end=last['act'])


async def watch(page, t0, seconds):
    """看到站好為止，最多 seconds 秒"""
    end, wide = time.perf_counter() + seconds, page.viewport_size['width']
    while time.perf_counter() < end:
        await page.wait_for_timeout(400)
        s = await state(page)
        if s['act'] in ('idle', 'groom') and s['seen'] > 0.97 and s['now'] - t0 > 2500:
            break
    await page.wait_for_timeout(300)
    return [{**f, 'wide': wide} for f in await frames(page, t0 - 50)], (await state(page))['off']


def throw_jobs(sizes) -> list[tuple]:
    def job(way, force, pinned):
        async def play(page, hand):
            return await fling(page, hand, way, FORCES[force], pinned)
        return play
    def hard(way, pinned):
        async def play(page, hand):
            return await fling(page, hand, way, HARD, pinned)
        return play
    pins = lambda size: (False, True) if size != '390' else (False,)
    name = lambda way, force, pinned: f'往{way}{force}丟' + ('，游標頂到螢幕邊緣' if pinned else '')
    return [(size, name(way, force, pinned), job(way, force, pinned), SEEN)
            for size in sizes for way in ARROWS for force in FORCES for pinned in (pins(size) if force == '快' else (False,))] + [
        (size, name(way, '很用力', pinned), hard(way, pinned), 0, way[0]) for size in sizes for way in ARROWS for pinned in pins(size)] + [
        (size, '往下很用力丟', hard('下', False), SEEN) for size in sizes]


async def run(url: str, jobs: list[tuple], options) -> list[dict]:
    """每件工作是（畫面, 名稱, 手勢, 至少露出多少, 要從哪一邊出去, 幾秒內要回到畫面）。最後兩項可以省略。手勢回傳從哪個時間點開始量"""
    out, words = options.out, (options.pick or '').split(',')
    jobs, gate, results = [j for j in jobs if any(w in j[1] for w in words)], asyncio.Semaphore(WORKERS), []
    hands = asyncio.Lock()
    async with async_playwright() as p:
        browser = await p.chromium.launch(args=['--use-angle=d3d11'] if os.name == 'nt' else [])

        async def attempt(size, name, play, floor, exits, within):
            context = await browser.new_context(**SIZES[size])
            try:
                page = await context.new_page()
                await page.route(lambda link: not link.startswith(url), lambda route: route.abort())
                await page.add_init_script(RECORDER + "sessionStorage.setItem('site-mascot-seen', '1');")
                async with hands:      # 手機上他站好 5 秒就會自己收起來，所以輪到了才載入頁面
                    await ready(page, url)
                    t0 = await play(page, Hand(page, size == '390'))
                rows, off = await watch(page, t0, SETTLE + 2)
                if out:
                    (out / f'{size}-{name}.json').write_text(json.dumps(rows), 'utf-8')
                found = judge(rows, t0, off, floor, flies=floor > 0, exits=exits, within=within)
                return dict(found, speed=await page.evaluate('letGoSpeed'), lag=round(lag([f for f in rows if f['t'] >= t0]), 1)), await page.evaluate('trail')
            finally:
                await context.close()

        async def one(size, name, play, floor, exits=None, within=None):
            async with gate:
                for left in (4, 3, 2, 1, 0):
                    try:
                        found, trail = await attempt(size, name, play, floor, exits, within)
                    except Missed as error:
                        found, trail = dict(ok=False, why=str(error)), []
                        print(f'{size} {name}：{error}，重做', file=sys.stderr)
                        if left:
                            continue
                    except Exception as error:
                        found, trail = dict(ok=False, why=str(error).splitlines()[0]), []
                    # 電腦忙的時候手會在放手前慢下來，那就不是「丟」了，手勢重做
                    end = trail[-1] if trail else 0
                    gap = max([b - a for a, b in zip(trail, trail[1:]) if end - b < 200], default=0)
                    if found['ok'] or not left:
                        break
                    if found.get('lag', 9) > 0.4:
                        print(f'{size} {name}：電腦忙，畫面慢了 {found.get("lag", "?")} 秒，重做', file=sys.stderr)
                        continue
                    if not (floor or exits) or gap <= GAP_MS:
                        break
                    print(f'{size} {name}：放手前有 {gap:.0f} 毫秒沒有移動，重做', file=sys.stderr)
                results.append(dict(size=size, name=name, **found))
        await asyncio.gather(*(one(*job) for job in jobs))
        await browser.close()
    return sorted(results, key=lambda r: (r['size'], r['name']))


def table(results) -> str:
    head = '| 畫面 | 情境 | 放手 px／秒 | 最少露出 | 出界 px | 看不到一半的秒數 | 幾秒站好 | 動作 | 結果 |\n|---|---|---|---|---|---|---|---|---|\n'
    return head + '\n'.join(f"| {r['size']} | {r['name']} | {r.get('speed', '')} | {r.get('seen', '')} | {r.get('out', '')} | {r.get('gone', '')} | {r.get('settle', '')} | {r.get('acts', '')} | {'✅' if r['ok'] else '❌ ' + r['why']} |" for r in results)


def options_of() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument('--src', type=Path, default=ROOT, help='要測的程式碼，預設是這個工作區')
    parser.add_argument('--only', dest='sizes', action='append', choices=list(SIZES))
    parser.add_argument('--out', type=Path, help='把每一幀的量測存到這裡')
    parser.add_argument('--pick', help='只跑名稱含這幾個字的，逗號分隔')
    options = parser.parse_args()
    options.sizes = options.sizes or ['1440', '390']
    if options.out:
        options.out.mkdir(parents=True, exist_ok=True)
    return options


def report(found) -> None:
    print(table(found))
    failed = [r for r in found if not r['ok']]
    print(f'\n{len(found) - len(failed)}/{len(found)} 通過')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    options = options_of()
    report(asyncio.run(run(serve(options.src), throw_jobs(options.sizes), options)))
