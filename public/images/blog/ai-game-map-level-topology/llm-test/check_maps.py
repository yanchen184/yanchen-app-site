"""檢查 claude -p 產生的關卡圖：Boss 走不走得到、每區都去得到、每道鎖是否真的擋路。
規則跟產生器的 solve() 相同：能走的路都走，撿到鑰匙就能開同代號的門，oneway 只能 from→to，重複到沒有新區域為止。
用法：python check_maps.py maps/   （讀 <cond>_<i>.json：claude -p 的原始輸出或純地圖 JSON 皆可，輸出 check_result.json）"""
import json, sys, glob, re, os
from collections import Counter

def solve(zones, edges, removed_key=None):
    keys_at = {z['id']: z.get('key') for z in zones if z['type'] == 'key' and z.get('key') != removed_key}
    start = next(z['id'] for z in zones if z['type'] == 'start')
    seen, have, changed = {start}, set(), True
    while changed:
        changed = False
        for z in list(seen):
            if z in keys_at and keys_at[z] not in have: have.add(keys_at[z]); changed = True
        for e in edges:
            a, b, k = e['from'], e['to'], e['kind']
            if k == 'lock' and e.get('key') not in have: continue
            steps = [(a, b)] if k == 'oneway' else [(a, b), (b, a)]
            for x, y in steps:
                if x in seen and y not in seen: seen.add(y); changed = True
    return seen

def analyse(m):
    zones, edges = m['zones'], m['edges']
    ids = {z['id'] for z in zones}
    boss = next(z['id'] for z in zones if z['type'] == 'boss')
    seen = solve(zones, edges)
    # 連通塊（無向，忽略鎖）
    adj = {i: set() for i in ids}
    for e in edges:
        if e['from'] in ids and e['to'] in ids: adj[e['from']].add(e['to']); adj[e['to']].add(e['from'])
    comp, left = 0, set(ids)
    while left:
        comp += 1; st = [left.pop()]
        while st:
            for y in adj[st.pop()]:
                if y in left: left.remove(y); st.append(y)
    deg = Counter()
    for e in edges: deg[e['from']] += 1; deg[e['to']] += 1
    locks = [e for e in edges if e['kind'] == 'lock']
    lock_keys = sorted({e.get('key') for e in locks})
    blocking = [k for k in lock_keys if boss not in solve(zones, edges, removed_key=k)]
    key_ids = {z.get('key') for z in zones if z['type'] == 'key'}
    dadj = {i: set() for i in ids}  # 有向：oneway 只走 from→to；鎖當作已有鑰匙
    for e in edges:
        if e['from'] in ids and e['to'] in ids:
            dadj[e['from']].add(e['to'])
            if e['kind'] != 'oneway': dadj[e['to']].add(e['from'])
    dist, fr = {next(z['id'] for z in zones if z['type'] == 'start'): 0}, None
    fr = list(dist)
    while fr:
        nx = []
        for x in fr:
            for y in dadj[x]:
                if y not in dist: dist[y] = dist[x] + 1; nx.append(y)
        fr = nx
    types = {z['id']: z['type'] for z in zones}
    ends = [i for i in ids if deg[i] == 1]
    return {'boss_steps': dist.get(boss), 'dead_ends_with_reward': sum(types[i] in ('key', 'treasure') for i in ends),
            'zones': len(zones), 'edges': len(edges), 'boss_reachable': boss in seen, 'reachable': len(seen & ids),
            'components': comp, 'dead_ends': sum(1 for i in ids if deg[i] == 1),
            'cycles': len(edges) - len(ids) + comp, 'locks': len(locks), 'lock_keys': len(lock_keys),
            'locks_without_key_zone': [k for k in lock_keys if k not in key_ids],
            'keys_that_block_boss': len(blocking), 'oneway': sum(e['kind'] == 'oneway' for e in edges),
            'treasure': sum(z['type'] == 'treasure' for z in zones)}

rows = []
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*_*.json'))):
    name = os.path.basename(f)[:-5]; cond = name.split('_')[0]
    d = json.load(open(f, encoding='utf-8'))
    try:
        m = json.loads(re.sub(r'^```(json)?|```$', '', d['result'].strip(), flags=re.M).strip()) if 'result' in d else d
        r = analyse(m)
    except Exception as e: r = {'parse_error': str(e)[:80]}
    r.update(run=name, cond=cond); rows.append(r); print(json.dumps(r, ensure_ascii=False))
for c in sorted({r['cond'] for r in rows}):
    g = [r for r in rows if r['cond'] == c and 'parse_error' not in r]
    avg = lambda k: round(sum(r[k] for r in g) / len(g), 2)
    print('SUMMARY', c, json.dumps({'n': len(g), 'boss_ok': sum(r['boss_reachable'] for r in g), 'all_zones_ok': sum(r['reachable'] == r['zones'] for r in g),
          'decorative_lock_maps': sum(r['keys_that_block_boss'] < r['lock_keys'] for r in g), **{k: avg(k) for k in
          ('boss_steps', 'cycles', 'dead_ends', 'dead_ends_with_reward', 'locks', 'oneway', 'treasure')}}))
json.dump(rows, open('check_result.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
