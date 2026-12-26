"""用法: python run.py <並行數> <run id> [<run id> ...]   run id 例: C-detailed-1 (N=無 skill, C=cinetic-studio, H=HyperFrames)"""
import ctypes, json, os, pathlib, shutil, subprocess, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
LAB = pathlib.Path('C:/Users/user/cinetic-lab'); EXP = LAB / 'exp'
SKILLS = {'N': [], 'C': [LAB / 'src/cinetic/skills/cinetic-studio'],
          'H': [LAB / 'src/hf/repo/skills' / n for n in ('hyperframes', 'hyperframes-cli', 'hyperframes-registry', 'media-use')]}
NAME = {'C': '使用 cinetic-studio skill 完成。\n\n', 'H': '使用 hyperframes skill 完成。\n\n', 'N': ''}
LIMIT = 90 * 60
class MEM(ctypes.Structure):
    _fields_ = [('n', ctypes.c_ulong), ('load', ctypes.c_ulong)] + [(k, ctypes.c_ulonglong) for k in ('tp', 'ap', 'tc', 'ac', 'tv', 'av', 'x')]
def free_gb():
    m = MEM(); m.n = ctypes.sizeof(m); ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)); return min(m.ap, m.ac) / 2**30
gate = threading.Lock()
def one(rid):
    arm, brief, _ = rid.split('-'); d = EXP / 'runs' / rid
    if d.exists(): return print(rid, 'exists, skipped', flush=True)
    with gate:
        while free_gb() < 25: time.sleep(10)
        time.sleep(5)
    d.mkdir(parents=True)
    for s in SKILLS[arm]: shutil.copytree(s, d / '.claude/skills' / s.name)
    prompt = NAME[arm] + (EXP / f'prompts/{brief}.md').read_text('utf8') + (EXP / 'prompts/common.md').read_text('utf8')
    env = {k: v for k, v in os.environ.items() if not k.startswith(('ORCA', 'CLAUDE'))}
    env.update(CUDA_VISIBLE_DEVICES='-1', PYTHONUTF8='1')
    log = EXP / 'logs' / rid; log.mkdir(parents=True, exist_ok=True)
    t = time.time(); status = 'ok'
    with open(log / 'stream.jsonl', 'wb') as o, open(log / 'err.md', 'wb') as e:
        p = subprocess.Popen([shutil.which('claude'), '-p', '--model', 'claude-opus-5-5', '--setting-sources', 'project', '--strict-mcp-config',
            '--dangerously-skip-permissions', '--output-format', 'stream-json', '--verbose', '--max-budget-usd', '20'],
            cwd=d, env=env, stdin=subprocess.PIPE, stdout=o, stderr=e)
        p.stdin.write(prompt.encode('utf8')); p.stdin.close()
        low = 99
        while p.poll() is None:
            time.sleep(2); g = free_gb(); low = min(low, g)
            why = 'timeout' if time.time() - t > LIMIT else 'low-memory' if g < 6 else None
            if why: subprocess.run(['taskkill', '/PID', str(p.pid), '/T', '/F'], capture_output=True); p.wait(); status = why
    r = dict(id=rid, status=status, min_free_gb=round(low, 1), exit=p.returncode, wall_s=round(time.time() - t), out=(d / 'out.mp4').exists(), render_sh=(d / 'render.sh').exists())
    (log / 'meta.json').write_text(json.dumps(r)); print(json.dumps(r), flush=True)
if __name__ == '__main__':
  with ThreadPoolExecutor(int(sys.argv[1])) as ex: list(ex.map(one, sys.argv[2:]))
