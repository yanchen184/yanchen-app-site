# Hand-written route: fresh HyperFrames project, Claude (project CLAUDE.md only, Read/Write/Edit tools) writes the effect.
import json, subprocess, time, os, sys, shutil
HF = r'C:/Users/user/AppData/Local/Temp/a4/tools/node_modules/.bin/hyperframes.cmd'
ROOT = r'C:/Users/user/AppData/Local/Temp/a4/a44/handrun'
cat = json.load(open(r'C:/Users/user/AppData/Local/Temp/a4/a44/catalog-0.10.65.json', encoding='utf-8'))
items = cat if isinstance(cat, list) else (cat.get('items') or list(cat.values())[0])
NAMES = sys.argv[1:]
PROMPT = """Edit index.html in this HyperFrames project to make a {dur}-second 1920x1080 animation.
Brief: {desc}
On-screen text: main line "Claude 動畫實測", secondary line "yanchen.app".
Use only what can live in this project folder or load from jsDelivr; no external images.
Follow the project's CLAUDE.md. Set the root composition duration to {dur}. When done, reply with one line: DONE."""
def gen(name):
    it = next(x for x in items if x['name'] == name)
    d = os.path.join(ROOT, name)
    shutil.rmtree(d, ignore_errors=True)
    subprocess.run([HF, 'init', name, '--non-interactive', '--skip-skills', '--resolution=landscape'], cwd=ROOT, capture_output=True, shell=True)
    p = PROMPT.format(dur=it['duration'], desc=it['description'])
    open(os.path.join(d, 'prompt.txt'), 'w', encoding='utf-8').write(p)
    t = time.time()
    out = subprocess.run(['claude', '-p', '--model', 'claude-opus-5-5', '--output-format', 'json', '--tools', 'Read,Write,Edit',
                          '--permission-mode', 'acceptEdits', '--strict-mcp-config', '--disable-slash-commands',
                          '--setting-sources', 'project', '--no-session-persistence'],
                         input=p, cwd=d, capture_output=True, text=True, encoding='utf-8', timeout=1800)
    dt = time.time() - t
    try: j = json.loads(out.stdout)
    except Exception: j = {'raw': out.stdout[-2000:], 'err': out.stderr[-2000:]}
    j['wall_s'] = dt
    json.dump(j, open(os.path.join(d, 'gen.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(name, round(dt), j.get('total_cost_usd'), j.get('num_turns'), (j.get('result') or '')[:60].replace('\n', ' '), flush=True)
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(2) as ex: list(ex.map(gen, NAMES))
