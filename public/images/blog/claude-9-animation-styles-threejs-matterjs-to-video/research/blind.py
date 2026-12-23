# Blind style recognition: a fresh Claude sees only the 2s frame and picks one of 9 style names.
import json, subprocess, os, re
from concurrent.futures import ThreadPoolExecutor
styles = json.load(open('styles.json', encoding='utf-8'))
names = [s['id'] for s in styles]
choices = ', '.join(f"{s['id']} ({s['en'] if 'en' in s else s['zh']})" for s in styles)
rows = json.load(open('rows.json'))
os.makedirs('blind', exist_ok=True)
def go(x):
    n = x['n']; png = f'evalout/{n}.png'; o = f'blind/{n}.json'
    if not os.path.exists(png) or os.path.exists(o): return
    p = f"Read the image file {n}.png in the current directory. It is one frame of an animation made in one of these styles: {', '.join(names)}. Answer with exactly one style id from that list and nothing else."
    r = subprocess.run(['claude','-p','--model','claude-opus-5-5','--output-format','json','--tools','Read','--strict-mcp-config','--disable-slash-commands','--setting-sources','','--system-prompt','You are a helpful assistant.','--no-session-persistence','--permission-mode','acceptEdits'], input=p, cwd='evalout', capture_output=True, text=True, encoding='utf-8', timeout=600)
    try: j = json.loads(r.stdout)
    except Exception: j = {'raw': r.stdout[-500:], 'err': r.stderr[-500:]}
    ans = (j.get('result') or '').strip().lower()
    pick = next((s for s in names if s in ans), None)
    json.dump({'n': n, 'truth': x['s'], 'pick': pick, 'ans': ans[:80], 'cost': j.get('total_cost_usd')}, open(o, 'w'))
    print(n, pick, flush=True)
with ThreadPoolExecutor(3) as ex: list(ex.map(go, rows))
