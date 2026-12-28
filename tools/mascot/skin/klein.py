"""用本機 ComfyUI 跑 FLUX.2 klein 4B：畫新角色、把七張姿勢圖換成新角色。

用法：python klein.py character <角色資料夾> [種子,種子…]
      python klein.py poses <角色資料夾> [種子,種子…] [姿勢,姿勢…]

角色資料夾要有 skin.json：look（整體外觀）、sleeve（袖子）、leg（側面的腿），都用英文寫。需要環境變數 COMFYUI_DIR 指到 ComfyUI 資料夾。
顯示卡被別的工作占用時會等到空出來才開始，跑完自動關掉 ComfyUI。
"""
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
PORT = 8191
API = f'http://127.0.0.1:{PORT}'
MODELS = {'unet': 'flux-2-klein-4b-Q6_K.gguf', 'clip': 'qwen_3_4b.safetensors', 'vae': 'flux2-vae.safetensors'}
WIDE = ('wave', 'point', 'think', 'thumb', 'clap')

STYLE = ('Same chibi proportions, same standing pose, same front view, same position and size in the frame, both arms hanging down at the sides with closed fists, big head, '
         'round black dot eyes, small mouth, pink blush. Same bold black ink outline style with flat colours. Plain white background, full body, one character.')
ARM = ('Change the sleeve of the single isolated arm in image 1 to the sleeve of the character in image 2: {sleeve}. Keep the arm exactly where it is, with the same outline, the same size, the same bend, '
       'the same cuff position and the same hand with the same fingers as image 1. Only one arm in the picture, no body, no head. Flat colours, bold black ink outline. Plain light blue background.')
OPEN = 'Recolour the sleeve in image 1 to the sleeve fabric of the character in image 2 ({sleeve}). Keep the hand, its outline, its five fingers, position and framing exactly the same as image 1. Plain light blue background.'
LEG = ('Change the leg in image 1 into one leg of the character in image 2 ({leg}), in side view facing right, the shoe in side profile with the toe pointing right. '
       'Keep the same position, size, thickness and framing as image 1, a straight vertical leg starting at the very top. Exactly one leg. Flat colours, bold black ink outline. Plain light blue background.')


def node(kind: str, **inputs: object) -> dict:
    return {'class_type': kind, 'inputs': inputs}


def graph(prompt: str, images: list[str], size: tuple[int, int], seed: int, prefix: str) -> dict:
    w, h = size
    g = {'1': node('UnetLoaderGGUF', unet_name=MODELS['unet']), '2': node('CLIPLoader', clip_name=MODELS['clip'], type='flux2', device='default'),
         '3': node('VAELoader', vae_name=MODELS['vae']), '7': node('CLIPTextEncode', text=prompt, clip=['2', 0])}
    cond = ['7', 0]
    for i, name in enumerate(images):
        g[f'a{i}'] = node('LoadImage', image=name)
        g[f'b{i}'] = node('VAEEncode', pixels=[f'a{i}', 0], vae=['3', 0])
        g[f'c{i}'] = node('ReferenceLatent', conditioning=cond, latent=[f'b{i}', 0])
        cond = [f'c{i}', 0]
    return {**g, '9': node('BasicGuider', model=['1', 0], conditioning=cond), '10': node('Flux2Scheduler', steps=6, width=w, height=h),
            '11': node('KSamplerSelect', sampler_name='euler'), '12': node('RandomNoise', noise_seed=seed), '13': node('EmptyFlux2LatentImage', width=w, height=h, batch_size=1),
            '14': node('SamplerCustomAdvanced', noise=['12', 0], guider=['9', 0], sampler=['11', 0], sigmas=['10', 0], latent_image=['13', 0]),
            '15': node('VAEDecode', samples=['14', 0], vae=['3', 0]), '16': node('SaveImage', images=['15', 0], filename_prefix=prefix)}


def call(path: str, body: dict | None = None) -> dict:
    req = urllib.request.Request(API + path, json.dumps(body).encode() if body else None, {'Content-Type': 'application/json'})
    try:
        return json.load(urllib.request.urlopen(req, timeout=30))
    except urllib.error.HTTPError as e:
        raise SystemExit(f'ComfyUI 拒絕這份工作：{e.read().decode()[:800]}') from None


def wait_gpu(limit_mb: int = 4000) -> None:
    calm = 0
    while calm < 2:
        used = int(subprocess.run(['nvidia-smi', '--query-gpu=memory.used', '--format=csv,noheader,nounits'], capture_output=True, text=True, check=True).stdout.split()[0])
        calm = calm + 1 if used < limit_mb else 0
        if calm < 2:
            time.sleep(4)


def run(jobs: list[dict], work: Path) -> None:
    """jobs：{prompt, images, size, seed, out}"""
    comfy = Path(os.environ['COMFYUI_DIR'])
    inp, outp = work / 'input', work / 'output'
    for d in (inp, outp):
        d.mkdir(parents=True, exist_ok=True)
    for j in jobs:
        for p in j['images']:
            shutil.copy(p, inp / Path(p).name)
    wait_gpu()
    py = next(p for p in (comfy / 'venv/Scripts/python.exe', comfy / 'venv/bin/python') if p.exists())
    with open(work / 'comfy.log', 'w', encoding='utf8') as log:
        srv = subprocess.Popen([str(py), 'main.py', '--listen', '127.0.0.1', '--port', str(PORT), '--output-directory', str(outp), '--input-directory', str(inp)], cwd=comfy, stdout=log, stderr=subprocess.STDOUT)
        try:
            for _ in range(120):
                try:
                    urllib.request.urlopen(API + '/system_stats', timeout=5)
                    break
                except OSError:
                    time.sleep(1)
            for j in jobs:
                t = time.time()
                pid = call('/prompt', {'prompt': graph(j['prompt'], [Path(p).name for p in j['images']], j['size'], j['seed'], 'k')})['prompt_id']
                while pid not in (done := call(f'/history/{pid}')):
                    time.sleep(0.5)
                files = [i['filename'] for o in done[pid]['outputs'].values() for i in o.get('images', [])]
                if not files:
                    raise SystemExit(f"沒有輸出：{done[pid]['status']}")
                j['out'].parent.mkdir(parents=True, exist_ok=True)
                shutil.move(outp / files[0], j['out'])
                print(j['out'].name, f'{time.time() - t:.0f} 秒', flush=True)
        finally:
            if os.name == 'nt':
                subprocess.run(['taskkill', '/PID', str(srv.pid), '/T', '/F'], capture_output=True, check=False)
            else:
                srv.terminate()


def main() -> None:
    sys.stdout.reconfigure(encoding='utf8')
    mode, folder = sys.argv[1], Path(sys.argv[2]).resolve()
    seeds = [int(s) for s in (sys.argv[3] if len(sys.argv) > 3 else '1,2,3').split(',')]
    skin = json.loads((folder / 'skin.json').read_text(encoding='utf8'))
    work, tpl = folder / 'work', HERE / 'template'
    work.mkdir(exist_ok=True)
    if mode == 'character':
        prompt = f'Redesign this character into a different original character: {skin["look"]}. {STYLE}'
        run([{'prompt': prompt, 'images': [tpl / 'body.png'], 'size': (1280, 1280), 'seed': s, 'out': work / f'char_{s}.png'} for s in seeds], work)
        return
    names = sys.argv[4].split(',') if len(sys.argv) > 4 else [*WIDE, 'open', 'leg']
    jobs = []
    for n in names:
        src = work / f'pose_{n}.png'
        shutil.copy(tpl / (f'arm_{n}.png' if n in WIDE else f'{n}.png'), src)
        prompt = (ARM if n in WIDE else OPEN if n == 'open' else LEG).format(**skin)
        size = Image.open(src).size
        jobs += [{'prompt': prompt, 'images': [src, folder / 'char.png'], 'size': size, 'seed': s, 'out': work / f'{n}_{s}.png'} for s in seeds]
    run(jobs, work)


if __name__ == '__main__':
    main()
