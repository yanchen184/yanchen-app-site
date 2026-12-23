"""Recompute added/removed lines per run, excluding harness files (line-ending-only changes ignored; stream.jsonl, result.json, judge output, __pycache__)."""
import json, pathlib, subprocess
EXCLUDE = [':(exclude)stream.jsonl', ':(exclude)result.json', ':(exclude)t1-judge.json', ':(exclude,glob)**/__pycache__/**']
for f in sorted(pathlib.Path('work').rglob('result.json')):
    d = f.parent; r = json.loads(f.read_text(encoding='utf-8'))
    out = subprocess.run(['git', 'diff', '--cached', '--numstat', '--ignore-cr-at-eol', 'HEAD', '--', '.', *EXCLUDE], cwd=d, capture_output=True, text=True, encoding='utf-8').stdout
    ns = [l.split('\t') for l in out.splitlines()]
    r['added'] = sum(int(a) for a, b, _ in ns if a != '-'); r['removed'] = sum(int(b) for a, b, _ in ns if b != '-')
    r['files'] = [p for _, _, p in ns]
    r['eol_rewrite'] = b'\r\n' in (d / 'inventory.py').read_bytes()
    f.write_text(json.dumps(r, ensure_ascii=False, indent=1), encoding='utf-8')
    print(r['arm'], r['task'], r['rep'], r['added'], r['removed'], r['files'])
