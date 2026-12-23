"""Score every run answer against gold with Claude Opus 5.5 (no tools). Usage: python judge.py <qfile> <runs-glob>"""
import json, subprocess, shutil, os, re, sys, pathlib
from concurrent.futures import ThreadPoolExecutor
ROOT = pathlib.Path(__file__).parent
ENV = dict(os.environ, CLAUDE_CONFIG_DIR='C:/a9bench/cfg')
PROMPT = ('你是評分員。比對「回答」和「標準答案」。\n'
 '- 事實題：回答裡的關鍵值和標準答案一致給 1，不一致或說找不到給 0。\n'
 '- 綜合題：標準答案每個要點算一分，回答正確涵蓋幾個要點；數字寫錯的要點不算。\n'
 '只輸出 JSON：{{"points_total": 整數, "points_hit": 整數, "wrong_facts": ["回答裡和標準答案矛盾的具體數字或說法"], "reason": "一句話"}}\n\n'
 '題型：{t}\n問題：{q}\n\n標準答案：\n{g}\n\n回答：\n{a}')

def judge(f: pathlib.Path, Q: dict) -> None:
    out = f.with_suffix('.judge.json')
    if out.exists() or f.name.endswith('.judge.json'): return
    r = json.loads(f.read_text(encoding='utf-8')); q = Q[r['qid']]
    p = subprocess.run([shutil.which('claude'), '-p', '--model', 'claude-opus-5-5', '--setting-sources', '', '--strict-mcp-config',
        '--tools', '', '--output-format', 'json'], input=PROMPT.format(t='事實題' if q['type'] == 'lookup' else '綜合題',
        q=q['q'], g=q['gold'], a=r['answer']), capture_output=True, text=True, encoding='utf-8', env=ENV)
    try:
        t = json.loads(p.stdout)['result']; j = json.JSONDecoder().raw_decode(t[t.index('{'):])[0]
        out.write_text(json.dumps(j, ensure_ascii=False), encoding='utf-8')
    except Exception as e: print('ERR', f, e, p.stderr[:200])

if __name__ == '__main__':
    Q = {q['id']: q for q in json.load(open(ROOT / sys.argv[1], encoding='utf-8'))}
    files = [f for g in sys.argv[2:] for f in ROOT.glob(g) if not f.name.endswith('.judge.json')]
    with ThreadPoolExecutor(6) as ex: list(ex.map(lambda f: judge(f, Q), files))
    print('judged', len(files))
