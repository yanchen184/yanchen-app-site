import json, os, re, subprocess, sys, shutil, glob
ROOT = os.path.dirname(os.path.abspath(__file__))
FIXED = open(os.path.join(ROOT, 'fixed', 'pricing.py')).read()
BUGGY = open(os.path.join(ROOT, 'tpl', 'shop', 'pricing.py')).read()
def variant(only):
    s = FIXED
    if only != 'tier': pass
    v = s
    if only == 'tier': v = v.replace("if qty >= min_qty:", "if qty > min_qty:")
    if only == 'coupon': v = v.replace("    percent = min(max(percent, 0), 100)\n", "")
    if only == 'round': v = v.replace("    return float(Decimal(str(amount * (1 + TAX_RATE))).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP))", "    return round(amount * (1 + TAX_RATE), 2)")
    assert v != s or only is None
    return v
def pytest_fails(d, src):
    p = os.path.join(d, 'shop', 'pricing.py'); orig = open(p).read()
    open(p, 'w').write(src)
    try:
        r = subprocess.run([sys.executable, '-m', 'pytest', '-q', '-p', 'no:cacheprovider', '--ignore=.claude', '--ignore=.claude-flow', '--ignore=.swarm', '--ignore=node_modules'], cwd=d, capture_output=True, text=True, timeout=300)
        out = r.stdout
        f = re.search(r'(\d+) failed', out); p_ = re.search(r'(\d+) passed', out); e = re.search(r'(\d+) error', out)
        g=lambda k: int(m.group(1)) if (m:=re.search(r'(\d+) '+k, out)) else 0
        return dict(failed=g('failed'), passed=g('passed'), errors=g('error'), xfailed=g('xfailed'), xpassed=g('xpassed'))
    finally:
        open(p, 'w').write(orig)
def parse_stream(fn):
    res = None; tools = {}; agents = []
    for line in open(fn, encoding='utf-8', errors='replace'):
        try: o = json.loads(line)
        except Exception: continue
        if o.get('type') == 'assistant':
            for c in o['message'].get('content', []):
                if c.get('type') == 'tool_use':
                    n = c['name']; tools[n] = tools.get(n, 0) + 1
                    if n in ('Task', 'Agent'): agents.append(c['input'].get('subagent_type'))
        if o.get('type') == 'result': res = o
    return res, tools, agents
name = sys.argv[1]
d = os.path.join(ROOT, 'runs', name)
res, tools, agents = parse_stream(os.path.join(ROOT, 'runs', name + '.jsonl'))
diff = subprocess.run(['git', 'diff', '--stat', 'HEAD'], cwd=d, capture_output=True, text=True).stdout
untracked = subprocess.run(['git', 'ls-files', '--others', '--exclude-standard'], cwd=d, capture_output=True, text=True).stdout.split()
src_changed = open(os.path.join(d, 'shop', 'pricing.py')).read() != BUGGY
new_tests = [f for f in untracked if re.search(r'test.*\.py$', f)]
ntests = 0
for f in new_tests:
    ntests += len(re.findall(r'^\s*def test_', open(os.path.join(d, f), encoding='utf-8', errors='replace').read(), re.M))
on_buggy = pytest_fails(d, BUGGY); on_fixed = pytest_fails(d, FIXED)
caught = {b: pytest_fails(d, variant(b)) != on_fixed for b in ['tier', 'coupon', 'round']}
u = res.get('usage', {}) if res else {}
out = dict(run=name, cost_usd=res.get('total_cost_usd') if res else None, duration_s=round(res.get('duration_ms', 0)/1000, 1) if res else None,
           turns=res.get('num_turns') if res else None, is_error=res.get('is_error') if res else None,
           usage=u, model_usage={k: {kk: v.get(kk) for kk in ('inputTokens','outputTokens','cacheReadInputTokens','cacheCreationInputTokens','costUSD')} for k, v in (res.get('modelUsage') or {}).items()} if res else {},
           tools=tools, subagents=agents, mcp_calls=sum(v for k, v in tools.items() if k.startswith('mcp__')),
           pricing_src_modified=src_changed, diff_stat=diff.strip().splitlines()[-1:] , new_test_files=new_tests, new_test_funcs=ntests,
           pytest_on_buggy=on_buggy, pytest_on_fixed=on_fixed, bugs_caught=caught,
           summary=(res.get('result') or '')[:3000] if res else '')
print(json.dumps(out, ensure_ascii=False, indent=1))
