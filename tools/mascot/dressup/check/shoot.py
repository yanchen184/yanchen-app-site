"""檢查腳本共用：開幾個瀏覽器分攤工作，每個搭配回傳幾張圖。需要 playwright、opencv、pillow。"""
import base64
import json
import sys
import threading
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]
CATALOG = json.loads((REPO / 'src/data/dressup.json').read_text(encoding='utf8'))
FULL, FACE = [10, -370, 1303, 1660], [361, -40, 600, 640]
BROWSERS = 6


class Files(SimpleHTTPRequestHandler):
    def translate_path(self, path: str) -> str:
        path = path.split('?')[0]
        for prefix, root in (('/src/', REPO / 'src/scripts/dressup'), ('/parts/', REPO / 'public/images/dressup/parts'), ('/mascot/', REPO / 'public/mascot'), ('/', HERE)):
            if path.startswith(prefix):
                return str(root / path[len(prefix):])
        return ''

    def log_message(self, *args: object) -> None:
        pass


class Server(ThreadingHTTPServer):
    request_queue_size = 128


def serve() -> int:
    server = Server(('127.0.0.1', 0), partial(Files))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server.server_address[1]


def shoot(looks: list, size: tuple = (320, 351), view: list = FULL, browsers: int = BROWSERS) -> list:
    """looks 是 [搭配, [[動作, 格數, 朝向, 表情], …], 選項]，依序回傳每個搭配的 BGRA 圖"""
    port, out, errors = serve(), [None] * len(looks), []

    def part(k: int) -> None:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-angle=d3d11'] if sys.platform == 'win32' else [])
            g = b.new_page()
            g.on('pageerror', lambda e: errors.append(str(e)))
            g.goto(f'http://127.0.0.1:{port}/bench.html')
            g.wait_for_function('document.title==="ready"', timeout=20000, polling=100)
            for i in range(k, len(looks), browsers):
                style, jobs, *rest = looks[i]
                got = g.evaluate('([s,j,o])=>BENCH.shots(s,j,o)', [style, jobs, {'size': size, 'view': view, **(rest[0] if rest else {})}])
                out[i] = [cv2.imdecode(np.frombuffer(base64.b64decode(x), np.uint8), cv2.IMREAD_UNCHANGED) for x in got]
            b.close()

    with ThreadPoolExecutor(browsers) as pool:
        list(pool.map(part, range(min(browsers, len(looks)))))
    if errors:
        raise RuntimeError(errors[0])
    return out


def preset(name: str) -> dict:
    return next(p['style'] for p in CATALOG['presets'] if p['id'] == name)


def ids(kind: str) -> list:
    return [p['id'] for p in CATALOG['parts'][kind] if p['id'] != 'none']


def over(rgba: np.ndarray, back: tuple = (214, 236, 244)) -> np.ndarray:
    a = rgba[..., 3:].astype(float) / 255
    return (rgba[..., :3] * a + np.array(back) * (1 - a)).astype(np.uint8)


def sheet(rows: list, names: list, columns: list, path: Path, quality: int = 90) -> None:
    """rows 是一列一列的圖，左邊與上面加名字"""
    h, w = rows[0][0].shape[:2]
    left, top = 110 if any(names) else 0, 28 if columns else 0
    page = Image.new('RGB', (left + w * max(map(len, rows)), top + h * len(rows)), 'white')
    pen, font = ImageDraw.Draw(page), ImageFont.truetype('msjh.ttc' if sys.platform == 'win32' else 'PingFang.ttc', 18)
    for j, row in enumerate(rows):
        for i, im in enumerate(row):
            page.paste(Image.fromarray(over(im)[..., ::-1]), (left + i * w, top + j * h))
        if left:
            pen.text((6, top + j * h + h // 2 - 10), names[j], 'black', font)
    for i, c in enumerate(columns):
        pen.text((left + i * w + 6, 3), c, 'black', font)
    path.parent.mkdir(parents=True, exist_ok=True)
    page.save(path, quality=quality)
