"""Ask benchmark questions under one arm; save raw stream + usage per run.
Usage: python query.py <arm> <qfile> <ndocs> <reps> [snap]
arms: rag (BM25 top-8 chunks, no tools) | full (all docs in system prompt, no tools)
      raw-agent (Read/Grep/Glob over raw sources) | wiki-agent (Read/Grep/Glob over wiki snapshot)"""
import json, subprocess, shutil, os, re, math, sys, time, pathlib, collections
from concurrent.futures import ThreadPoolExecutor
ROOT = pathlib.Path(__file__).parent
ENV = dict(os.environ, CLAUDE_CONFIG_DIR='C:/a9bench/cfg')
C = json.load(open(ROOT / 'corpus100.json'))
ANSWER = '用繁體中文回答下面的問題，答案要具體（數字、名稱照原樣寫）。資料裡找不到就說找不到，不要猜。\n\n問題：{q}'
AGENT_SYS = {'raw-agent': '目前資料夾 sources/ 是一批 markdown 文件。用 Glob、Grep、Read 找資料回答問題。',
             'wiki-agent': '目前資料夾 wiki/ 是一個 LLM Wiki 知識庫：先讀 wiki/index.md，再讀相關頁回答問題。'}

def toks(s: str) -> list:
    s = s.lower(); out = re.findall(r'[a-z0-9][a-z0-9._-]+', s)
    han = re.findall(r'[\u4e00-\u9fff]', s)
    return out + [a + b for a, b in zip(han, han[1:])]

def chunks(slugs: list, size: int = 800) -> list:
    res = []
    for s in slugs:
        t = (ROOT / 'all' / f'{s}.md').read_text(encoding='utf-8')
        for i in range(0, len(t), size - 100):
            res.append((s, t[i:i + size]))
    return res

class BM25:
    def __init__(self, docs: list, k1: float = 1.5, b: float = 0.75):
        self.d = [collections.Counter(toks(t)) for _, t in docs]; self.docs = docs
        self.n = len(docs); self.avg = sum(sum(c.values()) for c in self.d) / self.n
        df = collections.Counter(w for c in self.d for w in c)
        self.idf = {w: math.log(1 + (self.n - f + .5) / (f + .5)) for w, f in df.items()}; self.k1, self.b = k1, b
    def top(self, q: str, k: int = 8) -> list:
        qt = toks(q); sc = []
        for i, c in enumerate(self.d):
            L = sum(c.values()); s = 0
            for w in qt:
                if w in c: s += self.idf[w] * c[w] * (self.k1 + 1) / (c[w] + self.k1 * (1 - self.b + self.b * L / self.avg))
            sc.append((s, i))
        return [self.docs[i] for _, i in sorted(sc, reverse=True)[:k]]

def setup_dir(arm: str, ndocs: int, snap: str) -> pathlib.Path:
    d = ROOT / 'qdirs' / f'{arm}-{ndocs}{"-" + snap if snap else ""}'
    if d.exists(): return d
    if arm == 'raw-agent':
        (d / 'sources').mkdir(parents=True)
        for s in C[:ndocs]: shutil.copy(ROOT / 'all' / f'{s}.md', d / 'sources' / f'{s}.md')
    elif arm == 'wiki-agent':
        d.mkdir(parents=True); shutil.copytree(ROOT / snap, d / 'wiki')
    else: d.mkdir(parents=True)
    return d

def run(arm: str, q: dict, rep: int, ndocs: int, snap: str, bm: object, outdir: pathlib.Path) -> None:
    f = outdir / f'{q["id"]}.r{rep}.json'
    if f.exists(): return
    cwd = setup_dir(arm, ndocs, snap)
    cmd = [shutil.which('claude'), '-p', '--model', 'claude-opus-5-5', '--setting-sources', '', '--strict-mcp-config',
           '--output-format', 'stream-json', '--verbose']
    prompt = ANSWER.format(q=q['q']); retrieved = None
    if arm == 'rag':
        hits = bm.top(q['q']); retrieved = [s for s, _ in hits]
        prompt = '參考資料：\n\n' + '\n\n'.join(f'[來源 {s}]\n{t}' for s, t in hits) + '\n\n' + prompt
        cmd += ['--tools', '']
    elif arm == 'full':
        sysp = '\n\n'.join(f'=== {s} ===\n' + (ROOT / 'all' / f'{s}.md').read_text(encoding='utf-8') for s in C[:ndocs])
        prompt = '參考資料：\n\n' + sysp + '\n\n' + prompt
        cmd += ['--tools', '']
    else:
        cmd += ['--tools', 'Read,Grep,Glob', '--permission-mode', 'bypassPermissions', '--append-system-prompt', AGENT_SYS[arm]]
    t0 = time.time()
    p = subprocess.run(cmd, input=prompt, capture_output=True, text=True, encoding='utf-8', env=ENV, cwd=cwd)
    ev = [json.loads(l) for l in p.stdout.splitlines() if l.strip().startswith('{')]
    res = [e for e in ev if e.get('type') == 'result']
    if not res or res[-1].get('is_error'):
        print('ERR', f.name, (res[-1].get('result') if res else p.stderr)[:200], flush=True); return
    r = res[-1]; u = r['usage']
    reads = [b['input'] for e in ev if e.get('type') == 'assistant' for b in e['message']['content'] if b.get('type') == 'tool_use']
    f.write_text(json.dumps({'arm': arm, 'qid': q['id'], 'rep': rep, 'ndocs': ndocs, 'snap': snap, 'answer': r['result'],
        'sec': round(time.time() - t0, 1), 'turns': r.get('num_turns'), 'input_total': u['input_tokens'] + u['cache_creation_input_tokens'] + u['cache_read_input_tokens'],
        'usage': u, 'cost_usd': r.get('total_cost_usd'), 'tool_calls': reads, 'retrieved': retrieved}, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f.name, arm, r.get('num_turns'), flush=True)

if __name__ == '__main__':
    arm, qfile, ndocs, reps = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    snap = sys.argv[5] if len(sys.argv) > 5 else ''
    Q = [q for q in json.load(open(ROOT / qfile, encoding='utf-8')) if q.get('pos', 0) <= ndocs]
    outdir = ROOT / 'runs' / f'{pathlib.Path(qfile).stem}-{arm}-{ndocs}{"-" + snap if snap else ""}'; outdir.mkdir(parents=True, exist_ok=True)
    bm = BM25(chunks(C[:ndocs])) if arm == 'rag' else None
    setup_dir(arm, ndocs, snap)
    jobs = [(q, r) for r in range(1, reps + 1) for q in Q]
    with ThreadPoolExecutor(5) as ex: list(ex.map(lambda j: run(arm, j[0], j[1], ndocs, snap, bm, outdir), jobs))
    print('DONE', outdir.name, len(list(outdir.glob('*.json'))), '/', len(jobs))
