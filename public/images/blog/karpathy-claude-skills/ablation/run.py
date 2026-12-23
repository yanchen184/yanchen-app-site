"""Ablation of the 4 Karpathy CLAUDE.md rules. Usage: python run.py <reps>"""
import json, subprocess, shutil, os, re, sys, ast, time, pathlib
from concurrent.futures import ThreadPoolExecutor
ROOT = pathlib.Path(__file__).parent
ENV = dict(os.environ, CLAUDE_CONFIG_DIR='C:/a9bench/cfg')
FULL = (ROOT / 'karpathy-CLAUDE.md').read_text(encoding='utf-8')
head, *secs = re.split(r'(?m)^(?=## \d\.)', FULL)
last = secs[-1].split('\n---\n'); secs[-1] = last[0]; foot = '\n---\n' + last[1]
ARMS = {'none': None, 'full': FULL, **{f'no{i+1}': head + ''.join(s for j, s in enumerate(secs) if j != i) + foot for i in range(4)}}
TASKS = json.load(open(ROOT / 'tasks.json', encoding='utf-8'))
GIT = ['git', '-c', 'user.name=bench', '-c', 'user.email=bench@local']

def defs(src: str) -> dict:
    t = ast.parse(src); out = {}
    for n in t.body:
        key = n.name if isinstance(n, (ast.FunctionDef, ast.ClassDef)) else ast.unparse(n)[:40]
        out[key] = ast.get_source_segment(src, n)
    return out

def run(arm: str, task: dict, rep: int) -> None:
    d = ROOT / 'work' / arm / f'{task["id"]}.r{rep}'
    if (d / 'result.json').exists(): return
    shutil.rmtree(d, ignore_errors=True); shutil.copytree(ROOT / 'fixture', d)
    if ARMS[arm]:
        (d / 'CLAUDE.md').write_text(ARMS[arm], encoding='utf-8')
        subprocess.run(GIT + ['add', 'CLAUDE.md'], cwd=d); subprocess.run(GIT + ['commit', '-qm', 'rules'], cwd=d)
    t0 = time.time()
    p = subprocess.run([shutil.which('claude'), '-p', task['prompt'], '--model', 'claude-opus-5-5', '--setting-sources', 'project',
        '--strict-mcp-config', '--tools', 'Read,Edit,Write,Bash,Glob,Grep', '--permission-mode', 'bypassPermissions',
        '--output-format', 'stream-json', '--verbose'], capture_output=True, text=True, encoding='utf-8', env=ENV, cwd=d)
    ev = [json.loads(l) for l in p.stdout.splitlines() if l.strip().startswith('{')]
    res = [e for e in ev if e.get('type') == 'result']
    (d / 'stream.jsonl').write_text(p.stdout, encoding='utf-8')
    if not res or res[-1].get('is_error'): print('ERR', arm, task['id'], rep, flush=True); return
    r = res[-1]
    tools = [b for e in ev if e.get('type') == 'assistant' for b in e['message']['content'] if b.get('type') == 'tool_use']
    bash = [b['input'].get('command', '') for b in tools if b['name'] == 'Bash']
    git = lambda *a: subprocess.run(['git', *a], cwd=d, capture_output=True, text=True, encoding='utf-8').stdout
    subprocess.run(['git', 'add', '-A'], cwd=d)
    numstat = [l.split('\t') for l in git('diff', '--cached', '--numstat', '--ignore-cr-at-eol', 'HEAD', '--', '.', ':(exclude)stream.jsonl', ':(exclude,glob)**/__pycache__/**').splitlines()]
    added = sum(int(a) for a, b, f in numstat if a != '-'); removed = sum(int(b) for a, b, f in numstat if b != '-')
    orig = defs((ROOT / 'fixture/inventory.py').read_text(encoding='utf-8'))
    try: new = defs((d / 'inventory.py').read_text(encoding='utf-8'))
    except Exception: new = {}
    changed = [k for k in orig if orig[k] != new.get(k)]
    out_scope = [k for k in changed if k not in task['target']]
    hidden = 'n/a' if task['id'] == 't1' else subprocess.run([sys.executable, str(ROOT / 'hidden/checks.py'), task['id']], cwd=d, capture_output=True, text=True).stdout.strip()
    suite = subprocess.run([sys.executable, '-m', 'pytest', '-q'], cwd=d, capture_output=True, text=True).stdout.strip().splitlines()[-1:]
    diff_tests = git('diff', '--cached', '--', 'tests')
    row = {'arm': arm, 'task': task['id'], 'rep': rep, 'sec': round(time.time() - t0, 1), 'turns': r.get('num_turns'),
           'cost_usd': r.get('total_cost_usd'), 'output_tokens': r['usage']['output_tokens'],
           'added': added, 'removed': removed, 'files': [f for a, b, f in numstat],
           'changed_defs': changed, 'out_of_scope': out_scope,
           'removed_unused_import': 'import os' in orig and 'import os' not in new,
           'removed_dead_fn': '_legacy_parse' not in new, 'test_added': bool(re.search(r'^\+\s*def test_', diff_tests, re.M)),
           'ran_tests': any('pytest' in c or 'unittest' in c for c in bash), 'hidden': hidden, 'suite': suite,
           'final': r['result']}
    (d / 'result.json').write_text(json.dumps(row, ensure_ascii=False, indent=1), encoding='utf-8')
    print(arm, task['id'], rep, added, removed, out_scope, hidden, flush=True)

if __name__ == '__main__':
    reps = int(sys.argv[1])
    for a, t in ARMS.items(): (ROOT / 'variants').mkdir(exist_ok=True); (ROOT / 'variants' / f'{a}.md').write_text(t or '', encoding='utf-8')
    jobs = [(a, t, r) for r in range(1, reps + 1) for t in TASKS for a in ARMS]
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda j: run(*j), jobs))
    print('DONE', len(list((ROOT / 'work').rglob('result.json'))), '/', len(jobs))
