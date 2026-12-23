"""Sequentially ingest corpus docs into wiki/ with Claude Code; log usage per ingest."""
import json, subprocess, shutil, time, pathlib, sys, csv
ROOT = pathlib.Path(__file__).parent
SCHEMA = (ROOT / 'kit/CLAUDE.md').read_text(encoding='utf-8')
CORPUS = json.load(open(ROOT / 'corpus100.json'))
ENV = dict(__import__('os').environ, CLAUDE_CONFIG_DIR='C:/a9bench/cfg')
LOG = ROOT / 'ingest-log.csv'

def done() -> set:
    if not LOG.exists(): return set()
    return {r['slug'] for r in csv.DictReader(open(LOG, encoding='utf-8'))}

def ingest(i: int, slug: str) -> dict:
    shutil.copy(ROOT / 'all' / f'{slug}.md', ROOT / 'sources' / f'{slug}.md')
    prompt = f'依照系統提示的 schema，把 sources/{slug}.md 這份新來源 ingest 進 wiki/。'
    t0 = time.time()
    p = subprocess.run([shutil.which('claude'), '-p', prompt, '--model', 'claude-opus-5-5',
        '--setting-sources', '', '--strict-mcp-config', '--tools', 'Read,Write,Edit,Glob,Grep',
        '--permission-mode', 'bypassPermissions', '--append-system-prompt', SCHEMA,
        '--output-format', 'stream-json', '--verbose'],
        capture_output=True, text=True, encoding='utf-8', env=ENV, cwd=ROOT)
    (ROOT / 'logs' / f'{i:03d}-{slug}.jsonl').write_text(p.stdout, encoding='utf-8')
    ev = [json.loads(l) for l in p.stdout.splitlines() if l.strip().startswith('{')]
    res = [e for e in ev if e.get('type') == 'result'][-1]
    u = res['usage']
    pages = len(list((ROOT / 'wiki').rglob('*.md')))
    return {'n': i, 'slug': slug, 'sec': round(time.time() - t0, 1), 'turns': res.get('num_turns'),
            'input': u['input_tokens'], 'cache_create': u['cache_creation_input_tokens'],
            'cache_read': u['cache_read_input_tokens'], 'output': u['output_tokens'],
            'cost_usd': res.get('total_cost_usd'), 'pages': pages, 'is_error': res.get('is_error')}

if __name__ == '__main__':
    stop = int(sys.argv[1]) if len(sys.argv) > 1 else 100
    seen = done()
    for i, slug in enumerate(CORPUS[:stop], 1):
        if slug in seen: continue
        row = ingest(i, slug)
        new = not LOG.exists()
        with open(LOG, 'a', newline='', encoding='utf-8') as f:
            w = csv.DictWriter(f, fieldnames=list(row)); new and w.writeheader(); w.writerow(row)
        print(json.dumps(row, ensure_ascii=False), flush=True)
        if row['is_error']: sys.exit(1)
        if i in (12, 24, 50, 100):
            shutil.copytree(ROOT / 'wiki', ROOT / f'snap-{i:03d}', dirs_exist_ok=True)
