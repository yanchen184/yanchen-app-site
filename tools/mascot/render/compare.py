"""並排影片：每個動作一段，各段平行編碼再接起來。某一邊沒有這個動作時，只放另一邊並置中。
用法：python compare.py <輸出.mp4> <左標題=影格根目錄> <右標題=影格根目錄> <動作=名稱[*次數],…>"""
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H, w, h = 1920, 1200, 864, 1080
INK = '#14110e'
out, left, right, acts = sys.argv[1:5]
sides = [s.split('=', 1) for s in (left, right)]
font = lambda s: ImageFont.truetype('C:/Windows/Fonts/msjhbd.ttc', s)


def segment(i: int, item: str, tmp: Path) -> Path:
    clip, label = item.split('=')
    label, times = (label.split('*') + ['1'])[:2]
    have = [(t, Path(d) / clip) for t, d in sides if (Path(d) / clip / '0000.png').exists()]
    bg = Image.new('RGB', (W, H), '#e9ecd6')
    g = ImageDraw.Draw(bg)
    g.text((W // 2, 24), label, font=font(56), fill=INK, anchor='mt')
    if len(have) == 2:
        g.line([(W // 2, 120), (W // 2, H - 40)], fill='#c3c7ab', width=3)
        g.text((40, 32), have[0][0], font=font(40), fill=INK)
        g.text((W - 40, 32), have[1][0], font=font(40), fill=INK, anchor='rt')
    else:
        g.text((40, 32), f'{have[0][0]}・新動作', font=font(40), fill=INK)
    bg.save(tmp / f'{i}.png')
    xs = [48, 1008] if len(have) == 2 else [(W - w) // 2]
    cmd = ['ffmpeg', '-y', '-v', 'error', '-loop', '1', '-framerate', '30', '-i', str(tmp / f'{i}.png')]
    graph, last = '', '0'
    for k, ((_, d), x) in enumerate(zip(have, xs), 1):
        cmd += ['-stream_loop', str(int(times) - 1), '-framerate', '30', '-i', str(d / '%04d.png')]
        graph += f'[{k}]scale={w}:{h}:flags=lanczos[s{k}];[{last}][s{k}]overlay={x}:110:shortest=1[o{k}];'
        last = f'o{k}'
    seg = tmp / f'{i}.mp4'
    subprocess.run([*cmd, '-filter_complex', graph.rstrip(';'), '-map', f'[{last}]', '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-r', '30', '-threads', '4', str(seg)], check=True)
    return seg


with tempfile.TemporaryDirectory() as td:
    tmp = Path(td)
    with ThreadPoolExecutor(3) as pool:
        segs = list(pool.map(lambda a: segment(*a, tmp), enumerate(acts.split(','))))
    (tmp / 'l.txt').write_text('\n'.join(f"file '{s.as_posix()}'" for s in segs))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', str(tmp / 'l.txt'), '-c', 'copy', '-movflags', '+faststart', out], check=True)
print(out)
