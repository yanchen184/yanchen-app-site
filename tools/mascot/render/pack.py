"""把逐格 PNG 編成透明 WebM，並做 A／C 並排比較影片。
用法：python pack.py webm <標題=影格根目錄> <輸出資料夾>   或   python pack.py compare <A 根目錄> <C 根目錄> <輸出.mp4>"""
import glob, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
NAMES = {'idle': '待機呼吸', 'wave': '揮手', 'walk': '走路', 'point': '指向旁邊', 'jump': '開心跳'}
TWICE = {'wave', 'jump'}                       # 較短的動作在並排影片裡播兩次
font = lambda s: ImageFont.truetype('C:/Windows/Fonts/msjhbd.ttc', s)
frames = lambda d, c: sorted(glob.glob(f'{d}/{c}/*.png'))
if sys.argv[1] == 'webm':
    t, d = sys.argv[2].split('='); out = sys.argv[3]; os.makedirs(out, exist_ok=True)
    for i, (c, n) in enumerate(NAMES.items(), 1):
        o = f'{out}/{t}-{i}-{c}-{n}.webm'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', '30', '-i', f'{d}/{c}/%04d.png', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', '24', '-b:v', '0', '-row-mt', '1', '-threads', '6', '-cpu-used', '3', '-auto-alt-ref', '0', o], check=True)
        print(o, os.path.getsize(o) // 1024, 'KB', flush=True)
else:
    a, c, out = sys.argv[2:5]; W, H = 1920, 1200; w, h = 912, 1140
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for k, n in NAMES.items():
        bg = Image.new('RGB', (W, H), '#e9ecd6'); g = ImageDraw.Draw(bg); g.line([(W // 2, 120), (W // 2, H - 40)], fill='#c3c7ab', width=3)
        g.text((W // 2, 24), n, font=font(56), fill='#14110e', anchor='mt'); g.text((40, 28), 'A　2D 手繪骨架', font=font(40), fill='#14110e'); g.text((W - 40, 28), 'C　3D 公仔', font=font(40), fill='#14110e', anchor='rt')
        pair = list(zip(frames(a, k), frames(c, k), strict=True)); raw = []
        for fa, fc in pair:
            m = bg.copy()
            for x, f in ((24, fa), (984, fc)): i = Image.open(f).resize((w, h), Image.LANCZOS); m.paste(i, (x, 60), i)
            raw.append(m.tobytes())
        for _ in range(2 if k in TWICE else 1): [p.stdin.write(r) for r in raw]
        print(n, len(pair), flush=True)
    p.stdin.close(); assert p.wait() == 0
