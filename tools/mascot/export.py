"""輸出吉祥物的透明 WebM。

用法：python export.py --action wave --mood happy --seconds 3 --out wave.webm
      python export.py --action wave,nod,clap --out <資料夾>      一次輸出多個動作
      python export.py --list                                     列出動作與表情

VP9＋透明通道，30fps，預設 1080×1350。需要 Python 的 playwright、pillow 與 PATH 裡的 ffmpeg。
"""
import argparse
import base64
import functools
import http.server
import re
import subprocess
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from playwright.sync_api import Error, sync_playwright

ROOT = Path(__file__).resolve().parent
RUNTIME = ROOT.parents[1] / 'public/mascot'            # 引擎、動作、皮：跟網站共用
FPS = 30
BATCH = 6


class Quiet(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path: str) -> str:
        if path.startswith('/mascot/'):
            name = path.split('?')[0].removeprefix('/mascot/')
            return str(next((p for p in (RUNTIME / name, ROOT / name) if p.exists()), RUNTIME / name))      # 沒上網站的皮在 tools/mascot/skins
        return super().translate_path(path)

    def log_message(self, *_args: object) -> None:
        pass


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128                                    # 預設 5，幾個分頁同時載入模組會被拒絕連線


def actions() -> list[str]:
    """acts.js 列出的動作名"""
    return re.findall(r"^  (\w+): \{ name:", (RUNTIME / 'acts.js').read_text(encoding='utf8'), re.M)


def serve() -> int:
    srv = Server(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv.server_port


def encoder(out: Path, crf: int) -> subprocess.Popen:
    cmd = ['ffmpeg', '-y', '-v', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p',
           '-crf', str(crf), '-b:v', '0', '-row-mt', '1', '-threads', '4', '-cpu-used', '4', '-auto-alt-ref', '0', str(out)]
    return subprocess.Popen(cmd, stdin=subprocess.PIPE)


def frames(url: str, job: dict, part: int, parts: int, keep: list) -> None:
    """一個分頁負責其中一段。前面的格只算不畫，彈簧狀態才會一致。"""
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=d3d11'] if sys.platform == 'win32' else [])
        g = b.new_page()
        g.goto(url)
        g.wait_for_function('document.title==="ready"', timeout=15000, polling=100)
        total = g.evaluate('j=>MASCOT.film.begin(j)', job)
        a, z = total * part // parts, total * (part + 1) // parts
        g.evaluate('n=>{for(let i=0;i<n;i++)MASCOT.film.next(false)}', a)
        for i in range(a, z, BATCH):
            shots = g.evaluate('n=>Array.from({length:n},()=>{MASCOT.film.next(true);return MASCOT.shot()})', min(BATCH, z - i))
            keep[part].extend(base64.b64decode(s) for s in shots)
        b.close()


def render(url: str, job: dict, out: Path, args: argparse.Namespace) -> None:
    t0 = time.time()
    out.parent.mkdir(parents=True, exist_ok=True)
    keep = [[] for _ in range(args.jobs)]
    with ThreadPoolExecutor(args.jobs) as pool:
        runs = [pool.submit(frames, url, job, k, args.jobs, keep) for k in range(args.jobs)]
        for r in runs:
            r.result()
    shots = [s for part in keep for s in part]
    if args.frames:
        folder = Path(args.frames) / job['action']
        folder.mkdir(parents=True, exist_ok=True)
        for i, s in enumerate(shots):
            (folder / f'{i:04d}.png').write_bytes(s)
    if not args.no_video:
        enc = encoder(out, args.crf)
        for s in shots:
            enc.stdin.write(s)
        enc.stdin.close()
        if enc.wait():
            raise SystemExit(f'ffmpeg 失敗：{out}')
    print(f"{out if not args.no_video else job['action']}  {len(shots)} 格  {len(shots) / FPS:.2f} 秒  耗時 {time.time() - t0:.0f} 秒", flush=True)


def main() -> None:
    sys.stdout.reconfigure(encoding='utf8')
    ap = argparse.ArgumentParser(description='輸出吉祥物的透明 WebM')
    ap.add_argument('--action', help='動作，可用逗號列多個，all 是全部')
    ap.add_argument('--mood', default='auto', help='auto、normal、happy、surprised、talk')
    ap.add_argument('--seconds', type=float, help='長度，預設是動作一輪的秒數')
    ap.add_argument('--skin', default='yanchen', help='public/mascot/skins/ 或 tools/mascot/skins/ 底下的資料夾名')
    ap.add_argument('--out', default='.', help='輸出檔（.webm）或資料夾')
    ap.add_argument('--size', default='1080x1350')
    ap.add_argument('--seed', type=int, default=1, help='換一組眨眼與嘴型')
    ap.add_argument('--crf', type=int, default=24)
    ap.add_argument('--jobs', type=int, default=3, help='同時開幾個分頁')
    ap.add_argument('--frames', help='另外把透明 PNG 存到這個資料夾')
    ap.add_argument('--no-video', action='store_true', help='只存 PNG')
    ap.add_argument('--list', action='store_true')
    args = ap.parse_args()
    if not any((folder / 'skins' / args.skin / 'rig.json').exists() for folder in (RUNTIME, ROOT)):
        raise SystemExit(f'沒有這個角色：{args.skin}')
    w, h = args.size.split('x')
    url = f'http://127.0.0.1:{serve()}/2d/index.html?film=1&skin={args.skin}&w={w}&h={h}'
    with sync_playwright() as p:                                # 先問頁面有哪些動作，參數錯了馬上停
        b = p.chromium.launch()
        g = b.new_page()
        g.goto(url)
        g.wait_for_function('document.title==="ready"', timeout=15000, polling=100)
        acts, moods = g.evaluate('()=>[Object.entries(MASCOT.ACTS).map(([k,a])=>[k,a.name,a.dur]),MASCOT.MOODS]')
        if args.list or not args.action:
            print('動作', *(f'  {k:6s} {n}　{d} 秒' for k, n, d in acts), '表情', *(f'  {k:10s} {n}' for k, n in moods.items()), sep='\n')
            return
        names = [a[0] for a in acts] if args.action == 'all' else args.action.split(',')
        jobs = [{'action': a, 'mood': args.mood, 'seconds': args.seconds, 'seed': args.seed} for a in names]
        for j in jobs:
            try:
                g.evaluate('j=>MASCOT.film.begin(j)', j)
            except Error as e:
                raise SystemExit(str(e).split('Error: ')[-1].split('\n')[0]) from None
        b.close()
    out = Path(args.out)
    for j in jobs:
        tail = '' if args.mood == 'auto' else f'-{args.mood}'
        render(url, j, out if out.suffix == '.webm' else out / f"{args.skin}-{j['action']}{tail}.webm", args)


if __name__ == '__main__':
    main()
