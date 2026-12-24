"""usage: python batch.py <model> <threads> [tag] [extra whisper-cli args...]: resumable, 10 clips per process."""
import json, os, subprocess, sys, time
m, th, tag, extra = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else ''), sys.argv[4:]
S = json.load(open('set.json', encoding='utf-8')); od = f'txt_{m}{tag}'; os.makedirs(od, exist_ok=True)
exe = os.path.abspath('bin/Release/whisper-cli.exe'); wall = 0
for k in range(0, len(S), 10):
    todo = [s for s in S[k:k+10] if not os.path.exists(f"{od}/{s['id']}.txt")]
    for attempt in range(8):
        if not todo: break
        a = []
        for s in todo: a += ['-f', f"wav16/{s['id']}.wav", '-of', f"{od}/{s['id']}"]
        t = time.time(); p = subprocess.run([exe, '-m', f'ggml-{m}.bin', '-l', 'zh', '-t', th, '-nt', '-otxt', '-ng', *extra, *a], capture_output=True)
        wall += time.time() - t; todo = [s for s in todo if not os.path.exists(f"{od}/{s['id']}.txt")]
        if todo: print('retry', k, p.returncode, flush=True); time.sleep(30)
hyp = [open(f"{od}/{s['id']}.txt", encoding='utf-8', errors='replace').read().strip() for s in S]
json.dump({'model': m, 'wall': wall, 'audio': sum(s['sec'] for s in S), 'hyp': hyp}, open(f'out_{m}{tag}.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(m, tag, 'done', round(wall), flush=True)
