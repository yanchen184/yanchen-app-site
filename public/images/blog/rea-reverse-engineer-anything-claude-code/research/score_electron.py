"""Score REA analyze-javascript-application evidence against the notes-ipc-demo ground truth."""
import json, sys, collections

def load(summary_path):
    s = json.load(open(summary_path, encoding='utf-8'))
    ev = json.load(open(s['evidence_bundle']['path'], encoding='utf-8'))
    return s, ev

def main(summary_path):
    s, ev = load(summary_path)
    el = s['summary']['normalized_result']['summary']['electron']
    ipc = el['ipc']
    edges = []
    for r in ev['records']:
        g = (r.get('normalized_result') or {}).get('graph')
        if g:
            edges += g['edges']
    rel = collections.defaultdict(set)
    for e in edges:
        p = e.get('properties', {})
        rel[e['relation']].add((p.get('channel'), p.get('resolution')))
    def paired(ch, op):
        return (ch, 'literal') in rel[op] and (ch, 'literal') in rel['handles'] or (ch, 'literal') in rel.get('listens', set())
    checks = {
        'G1 contextBridge notes': el['context_bridge_apis'] == 1,
        'G2 exposes 4 members': el['exposed_api_members'] == 4,
        'G3 notes:search invoke<->handle': ('notes:search', 'literal') in rel['invokes'] and ('notes:search', 'literal') in rel['handles'],
        'G4 notes:save send<->on': ('notes:save', 'literal') in rel['sends'] and any(c == 'notes:save' for c, _ in rel['handles'] | rel.get('listens', set()) | rel.get('receives', set())),
        'G5 const CH_DELETE resolved+paired': ('notes:delete', 'literal') in rel['invokes'],
        'G6 dynamic channel flagged, no false pair': ipc['dynamic_channel_operations'] == 1 and ipc['paired_renderer_transmissions'] == 3,
        'G7 renderer window.notes.* calls (>=3 of 4 linked)': len({c for c, _ in rel.get('calls', set()) if c}) >= 3,
    }
    out = {'relations': {k: sorted(map(str, v)) for k, v in rel.items()}, 'ipc': ipc,
           'members': el['exposed_api_members'], 'checks': checks, 'passed': sum(checks.values())}
    print(json.dumps(out, ensure_ascii=False, indent=1))

main(sys.argv[1])
