"""量每支成品：規格、停格、響度、費用、token、讀了哪些 skill 檔。用法: python measure.py  → results.json"""
import json, pathlib, re, subprocess, collections
import cv2, numpy as np
EXP = pathlib.Path('C:/Users/user/cinetic-lab/exp')
def sh(*a): return subprocess.run(a, capture_output=True, encoding='utf8', errors='replace')
def stream(rid):
    r, files, tools, first_mp4 = {}, set(), collections.Counter(), None
    for l in open(EXP / 'logs' / rid / 'stream.jsonl', encoding='utf8'):
        try: d = json.loads(l)
        except ValueError: continue
        if d.get('type') == 'assistant':
            for c in d['message']['content']:
                if c['type'] == 'tool_use':
                    tools[c['name']] += 1
                    files |= set(re.findall(r'skills[\\/]+([\w./\\-]+\.(?:md|py|json|mjs|html))', json.dumps(c['input']).replace('\\\\', '/')))
        if d.get('type') == 'result':
            u = d.get('usage', {})
            r = dict(subtype=d.get('subtype'), usd=round(d.get('total_cost_usd', 0), 2), turns=d.get('num_turns'), dur_s=round(d.get('duration_ms', 0) / 1000),
                     api_s=round(d.get('duration_api_ms', 0) / 1000), out_tok=u.get('output_tokens'),
                     all_tok=sum(u.get(k) or 0 for k in ('input_tokens', 'output_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens')))
    return dict(r, tools=dict(tools), skill_files=sorted(files))
def video(p):
    j = json.loads(sh('ffprobe', '-v', 'error', '-count_packets', '-show_streams', '-show_format', '-of', 'json', str(p)).stdout)
    v = next(s for s in j['streams'] if s['codec_type'] == 'video'); a = [s for s in j['streams'] if s['codec_type'] == 'audio']
    n, d = map(int, v['r_frame_rate'].split('/')); fps = n / d
    cap = cv2.VideoCapture(str(p)); prev = None; diffs = []
    while True:
        ok, f = cap.read()
        if not ok: break
        g = cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (480, 270), interpolation=cv2.INTER_AREA).astype(np.int16)
        if prev is not None: diffs.append(int(np.abs(g - prev).max()))
        prev = g
    still = [x <= 2 for x in diffs]; tail = 0
    for s in reversed(still):
        if not s: break
        tail += 1
    run = best = 0
    for s in still[:len(still) - tail]:
        run = run + 1 if s else 0; best = max(best, run)
    lufs = None
    if a:
        m = re.findall(r'I:\s+(-?[\d.]+|-inf) LUFS', sh('ffmpeg', '-hide_banner', '-i', str(p), '-af', 'ebur128', '-f', 'null', '-').stderr)
        lufs = m[-1] if m else None
    return dict(w=v['width'], h=v['height'], fps=round(fps, 3), frames=len(diffs) + 1, sec=round(float(j['format']['duration']), 3), vcodec=v['codec_name'],
                pix=v.get('pix_fmt'), audio=bool(a), lufs=lufs, bytes=p.stat().st_size, end_still_s=round(tail / fps, 2), longest_still_s=round(best / fps, 2),
                still_pct=round(100 * sum(still) / max(1, len(still)), 1))
if __name__ == '__main__':
    f = EXP / 'results.json'; res = json.loads(f.read_text('utf8')) if f.exists() else {}
    for m in sorted((EXP / 'logs').glob('*/meta.json')):
        rid = m.parent.name
        if rid in res: continue
        o = EXP / 'runs' / rid / 'out.mp4'
        res[rid] = dict(json.loads(m.read_text()), **stream(rid), video=video(o) if o.exists() else None)
        f.write_text(json.dumps(res, ensure_ascii=False, indent=1), 'utf8')
        r = res[rid]; print(rid, r['status'], r.get('subtype'), f"{r['wall_s']}s ${r.get('usd')} tok{r.get('all_tok')} turns{r.get('turns')}", r['video'])
