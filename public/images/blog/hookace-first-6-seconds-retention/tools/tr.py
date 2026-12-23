import sys, json, glob, os, whisper
sys.stdout.reconfigure(encoding='utf-8')
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
m = whisper.load_model('small', device='cpu')
for f in sorted(glob.glob(os.path.join(src, '*.m4a')) + glob.glob(os.path.join(src, '*.webm'))):
    vid = os.path.basename(f).rsplit('.', 1)[0]
    dst = os.path.join(out, vid + '.json')
    if os.path.exists(dst):
        continue
    r = m.transcribe(f, word_timestamps=True, initial_prompt='以下是繁體中文的句子。', fp16=False)
    words = [{'w': w['word'], 's': round(w['start'], 2), 'e': round(w['end'], 2)} for s in r['segments'] for w in s.get('words', [])]
    json.dump({'lang': r['language'], 'text': r['text'], 'words': words}, open(dst, 'w', encoding='utf-8'), ensure_ascii=False)
    print(vid, r['language'], r['text'][:40], flush=True)
