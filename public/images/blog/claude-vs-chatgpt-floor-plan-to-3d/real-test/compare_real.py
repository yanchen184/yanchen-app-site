"""比對盲讀結果 extracted_<seed>.json 與答案 gt_<seed>.json：房間 IoU、門窗端點誤差（cm）。"""
import json, sys
def iou(a, b):
    ix = max(0, min(a['x']+a['w'], b['x']+b['w']) - max(a['x'], b['x']))
    iy = max(0, min(a['y']+a['h'], b['y']+b['h']) - max(a['y'], b['y']))
    i = ix*iy; return i / (a['w']*a['h'] + b['w']*b['h'] - i)
def err(a, b):
    return max(abs(a['x1']-b['x1']), abs(a['y1']-b['y1']), abs(a['x2']-b['x2']), abs(a['y2']-b['y2']))
def norm(o):
    o = dict(o)
    if (o['x1'], o['y1']) > (o['x2'], o['y2']): o['x1'], o['y1'], o['x2'], o['y2'] = o['x2'], o['y2'], o['x1'], o['y1']
    return o
out = {}
for seed in sys.argv[1:]:
    gt = json.load(open(f'gt_{seed}.json', encoding='utf-8')); ex = json.load(open(f'extracted_{seed}.json', encoding='utf-8'))
    ious = []
    for r in gt['rooms']:
        m = [e for e in ex['rooms'] if e['name'] == r['name']]
        ious.append(round(iou(r, m[0]), 3) if m else 0.0)
    G = [norm(o) for o in gt['openings']]; E = [norm(o) for o in ex['openings']]
    errs, missed, used = [], 0, set()
    for g in G:
        cands = [(err(g, e), i) for i, e in enumerate(E) if e['type'] == g['type'] and i not in used]
        cands = [c for c in cands if c[0] <= 60]
        if not cands: missed += 1; continue
        d, i = min(cands); used.add(i); errs.append(d)
    extra = len(E) - len(used)
    out[seed] = {'rooms': len(gt['rooms']), 'room_iou_min': min(ious), 'openings_gt': len(G), 'matched': len(errs), 'missed': missed, 'extra': extra,
                 'err_max_cm': max(errs) if errs else None, 'err_mean_cm': round(sum(errs)/len(errs), 1) if errs else None,
                 'within_10cm': sum(1 for e in errs if e <= 10), 'render': gt['render']}
    print(seed, json.dumps({k: v for k, v in out[seed].items() if k != 'render'}, ensure_ascii=False))
json.dump(out, open('compare_result.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
