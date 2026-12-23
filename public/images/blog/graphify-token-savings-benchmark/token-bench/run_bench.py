"""token-bench runner: one Claude Code headless run per (repo, question, condition).

Usage: python run_bench.py <repo> <condition> [qid ...] [--rep N]
conditions: grep | codegraph | graphify
Writes results/<repo>/<qid>.<condition>.r<N>.json
"""
import json, os, shutil, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MODEL = 'claude-opus-5-5'
NUDGE = ("Before reading files, locate the relevant code with the graphify MCP tools "
         "(query_graph, get_node, get_neighbors); read files only to confirm details.\n")
PROMPT = (
    "Answer this question about the codebase in the current directory.\n"
    "Question: {q}\n"
    "Reply in English, at most 200 words. Name the relevant files and functions. "
    "Do not modify any files."
)


def mcp_config(repo: str, cond: str) -> Path:
    servers = {}
    if cond == 'codegraph':
        servers['codegraph'] = {'type': 'stdio', 'command': 'codegraph', 'args': ['serve', '--mcp']}
    elif cond in ('graphify', 'graphify-nudge'):
        servers['graphify'] = {
            'type': 'stdio',
            'command': str(ROOT / '.venv/Scripts/graphify-mcp.exe'),
            'args': [str(ROOT / f'repos/{repo}/graphify-out/graph.json')],
            'env': {'PYTHONIOENCODING': 'utf-8'},
        }
    p = ROOT / f'mcp-{repo}-{cond}.json'
    p.write_text(json.dumps({'mcpServers': servers}), encoding='utf-8')
    return p


def run_one(repo: str, cond: str, item: dict, rep: int) -> dict:
    out = ROOT / f'results/{repo}/{item["id"]}.{cond}.r{rep}.json'
    if out.exists():
        return json.loads(out.read_text(encoding='utf-8'))
    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        shutil.which('claude'), '-p', (NUDGE if cond == 'graphify-nudge' else '') + PROMPT.format(q=item['q']),
        '--model', MODEL,
        '--strict-mcp-config', '--mcp-config', str(mcp_config(repo, cond)),
        '--tools', 'Read,Grep,Glob',
        '--permission-mode', 'bypassPermissions',
        '--output-format', 'stream-json', '--verbose',
    ]
    env = {**os.environ, 'CLAUDE_CONFIG_DIR': str(ROOT / 'cfg')}
    t0 = time.time()
    proc = subprocess.run(cmd, cwd=ROOT / f'repos/{repo}', env=env, capture_output=True,
                          text=True, encoding='utf-8', errors='replace')
    wall = time.time() - t0
    tools, result, mcp_status = {}, None, None
    for line in proc.stdout.splitlines():
        try:
            ev = json.loads(line)
        except json.JSONDecodeError:
            continue
        if ev.get('type') == 'system' and ev.get('subtype') == 'init':
            mcp_status = ev.get('mcp_servers')
        if ev.get('type') == 'assistant':
            for block in ev['message'].get('content', []):
                if block.get('type') == 'tool_use':
                    tools[block['name']] = tools.get(block['name'], 0) + 1
        if ev.get('type') == 'result':
            result = ev
    if result is None:
        raise RuntimeError(f'no result for {repo} {item["id"]} {cond}: {proc.stderr[-800:]}')
    u = result['usage']
    rec = {
        'repo': repo, 'qid': item['id'], 'cond': cond, 'rep': rep,
        'answer': result.get('result', ''),
        'input_total': u['input_tokens'] + u['cache_creation_input_tokens'] + u['cache_read_input_tokens'],
        'input_uncached': u['input_tokens'] + u['cache_creation_input_tokens'],
        'cache_read': u['cache_read_input_tokens'],
        'output': u['output_tokens'],
        'cost_usd': result.get('total_cost_usd'),
        'turns': result.get('num_turns'),
        'duration_ms': result.get('duration_ms'),
        'wall_s': round(wall, 1),
        'tools': tools,
        'mcp': mcp_status,
        'is_error': result.get('is_error'),
    }
    out.write_text(json.dumps(rec, ensure_ascii=False, indent=1), encoding='utf-8')
    return rec


def main():
    args = sys.argv[1:]
    rep = 1
    if '--rep' in args:
        i = args.index('--rep'); rep = int(args[i + 1]); del args[i:i + 2]
    repo, cond, *qids = args
    items = json.loads((ROOT / 'questions.json').read_text(encoding='utf-8'))[repo]
    for item in items:
        if qids and item['id'] not in qids:
            continue
        r = run_one(repo, cond, item, rep)
        print(f"{repo} {r['qid']} {cond} r{rep}: in={r['input_total']} out={r['output']} "
              f"turns={r['turns']} {r['wall_s']}s tools={r['tools']}", flush=True)


if __name__ == '__main__':
    main()
