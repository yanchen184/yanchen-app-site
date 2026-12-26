"""逐支複製專案、執行 bash render.sh，計時並和原成品比畫面。一次只跑一支。用法: python rebuild.py [run id ...]"""
import json, os, pathlib, shutil, subprocess, sys, time
import cv2, numpy as np, psutil
from run import free_gb
EXP = pathlib.Path('C:/Users/user/cinetic-lab/exp'); F = EXP / 'rebuild2.json'
BASH = 'C:/Program Files/Git/bin/bash.exe'
res = json.loads(F.read_text()) if F.exists() else {}
def psnr(a, b, n=30):
    A, B = cv2.VideoCapture(str(a)), cv2.VideoCapture(str(b)); N = int(min(A.get(7), B.get(7))); v = []
    for i in np.linspace(0, N - 1, n).astype(int):
        A.set(1, i); B.set(1, i); x, y = A.read()[1], B.read()[1]
        if x is None or y is None or x.shape != y.shape: return 0.0
        v.append(min(99.0, cv2.PSNR(x, y)))
    return round(float(min(v)), 1)
peak = [0, 0]
def watch(p, limit=1500):
    peak[:] = [0, 0, 99]; t = time.time(); root = psutil.Process(p.pid)
    while p.poll() is None:
        try: kids = [root] + root.children(recursive=True)
        except psutil.Error: kids = []
        m = n = 0
        for k in kids:
            try: m += k.memory_info().private; n += 1
            except psutil.Error: pass
        peak[0] = max(peak[0], m); peak[1] = max(peak[1], n); peak[2] = min(peak[2], free_gb())
        why = 'timeout' if time.time() - t > limit else 'low-memory' if free_gb() < 5 else None
        if why: subprocess.run(['taskkill', '/PID', str(p.pid), '/T', '/F'], capture_output=True); p.wait(); raise RuntimeError(why)
        time.sleep(.5)
    return p.returncode
for rid in sys.argv[1:] or sorted(p.parent.name for p in EXP.glob('logs/*/meta.json')):
    if rid in res: continue
    src, d = EXP / 'runs' / rid, EXP / 'rebuild2' / rid
    if d.exists(): shutil.rmtree(d)
    shutil.copytree(src, d, symlinks=True, ignore=shutil.ignore_patterns('__pycache__')); [x.unlink() for x in d.rglob('*.mp4') if 'node_modules' not in x.parts and '.claude' not in x.parts]; base = free_gb()
    env = {k: v for k, v in os.environ.items() if not k.startswith(('ORCA', 'CLAUDE'))}; env.update(CUDA_VISIBLE_DEVICES='-1', PYTHONUTF8='1')
    t = time.time()
    try:
        with open(EXP / 'logs' / rid / 'rebuild2.md', 'wb') as o: code = watch(subprocess.Popen([BASH, 'render.sh'], cwd=d, env=env, stdout=o, stderr=subprocess.STDOUT))
    except RuntimeError as e: code = str(e)
    s = round(time.time() - t); out = d / 'out.mp4'
    res[rid] = dict(exit=code, sec=s, peak_gb=round(peak[0] / 2**30, 1), procs=peak[1], sys_gb=round(base - peak[2], 1), out=out.exists(), min_psnr=psnr(src / 'out.mp4', out) if out.exists() else None, uses_src_path=str(src).replace('\\', '/') in ''.join(p.read_text('utf8', 'ignore') for p in d.glob('*.*') if p.suffix in ('.py', '.sh', '.js', '.mjs')))
    F.write_text(json.dumps(res, indent=1)); print(rid, res[rid], flush=True)
