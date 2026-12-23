"""Walk REA semantic graph: literal --defines--> property-slot --reads-property--> reader, grouped by reader function."""
import json, sys, collections

def graphs(summary_path):
    s = json.load(open(summary_path, encoding='utf-8'))
    ev = json.load(open(s['evidence_bundle']['path'], encoding='utf-8'))
    for r in ev['records']:
        sg = (r.get('normalized_result') or {}).get('semantic_graph')
        if sg:
            yield sg

def extract(sg):
    N = {n['node_id']: n for n in sg['nodes']}
    slot_value = {}
    for r in sg['relations']:
        a, b = N.get(r['source_node_id']), N.get(r['target_node_id'])
        if r['relation'] == 'defines' and a and b and a['kind'] == 'literal' and b['kind'] == 'property-slot':
            v = a['properties'].get('value')
            if isinstance(v, (int, float)) and not isinstance(v, bool):
                slot_value[b['node_id']] = (b['label'], v)
    readers = collections.defaultdict(collections.Counter)
    for r in sg['relations']:
        if r['relation'] != 'reads-property':
            continue
        for slot_id, other_id in ((r['source_node_id'], r['target_node_id']), (r['target_node_id'], r['source_node_id'])):
            if slot_id in slot_value and other_id in N:
                fn = N.get(N[other_id].get('function_node_id') or '')
                name = fn['label'] if fn else '(module)'
                readers[name][slot_value[slot_id]] += 1
    return slot_value, readers

def main(path):
    found = set()
    for sg in graphs(path):
        cov = sg.get('coverage', {})
        kinds = collections.Counter(n['kind'] for n in sg['nodes'])
        print(f"nodes={len(sg['nodes'])} relations={len(sg['relations'])} literal={kinds.get('literal', 0)} truncated={cov.get('truncated')}")
        slots, readers = extract(sg)
        for fn, c in sorted(readers.items()):
            print('  function', fn + ':', ', '.join(f'{k}={v} (read x{n})' for (k, v), n in c.items()))
            found |= {v for (k, v) in c}
    target = {6, 0.001, 13}
    print('RULE_FOUND', len(target & found), '/ 3')

main(sys.argv[1])
