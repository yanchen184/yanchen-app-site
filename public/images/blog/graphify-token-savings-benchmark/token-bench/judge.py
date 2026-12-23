"""Grade token-bench answers against the answer key, fact by fact.

Usage: python judge.py            (grades every results/**/*.json without a .grade.json)
A separate Claude call (no tools) returns 1/0 per fact.
"""
import json, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent
QUESTIONS = json.loads((ROOT / 'questions.json').read_text(encoding='utf-8'))
JUDGE_PROMPT = """You are grading an answer about a codebase against an answer key.
Question: {q}
Answer key facts (numbered):
{facts}

Candidate answer:
<<<
{answer}
>>>

For each fact, output 1 if the candidate answer states it (same meaning, wording may differ), else 0.
A fact contradicted by the answer is 0. Return only JSON like {{"scores":[1,0,...],"wrong_claims":"short note on any clearly false statements, or empty"}}."""


def grade(path: Path) -> None:
    out = path.with_suffix('.grade.json')
    if out.exists():
        return
    rec = json.loads(path.read_text(encoding='utf-8'))
    item = next(i for i in QUESTIONS[rec['repo']] if i['id'] == rec['qid'])
    facts = '\n'.join(f'{n + 1}. {f}' for n, f in enumerate(item['facts']))
    prompt = JUDGE_PROMPT.format(q=item['q'], facts=facts, answer=rec['answer'])
    env = {**os.environ, 'CLAUDE_CONFIG_DIR': str(ROOT / 'cfg')}
    proc = subprocess.run(
        [shutil.which('claude'), '-p', prompt, '--model', 'claude-opus-5-5', '--tools', '',
         '--strict-mcp-config', '--mcp-config', str(ROOT / 'empty-mcp.json'), '--output-format', 'json'],
        cwd=ROOT / 'judge-cwd', env=env, capture_output=True, text=True, encoding='utf-8', errors='replace')
    result = json.loads(proc.stdout)['result']
    data = json.loads(re.search(r'\{.*\}', result, re.S).group(0))
    scores = data['scores'][:len(item['facts'])]
    out.write_text(json.dumps({'scores': scores, 'n': len(item['facts']),
                               'score': sum(scores) / len(item['facts']),
                               'wrong_claims': data.get('wrong_claims', '')}, ensure_ascii=False), encoding='utf-8')
    print(path.name, scores, flush=True)


def main():
    (ROOT / 'judge-cwd').mkdir(exist_ok=True)
    paths = [p for p in (ROOT / 'results').rglob('*.json') if not p.name.endswith('.grade.json')]
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(grade, paths))


if __name__ == '__main__':
    main()
