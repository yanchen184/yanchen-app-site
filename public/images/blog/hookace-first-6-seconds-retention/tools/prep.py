# 從 Whisper 逐字時間戳取前 6 秒口播，轉繁體，配上公開觀看數與訂閱數
import sys, json, glob, os, re, opencc
sys.stdout.reconfigure(encoding='utf-8')
cc = opencc.OpenCC('s2t')
rows = []
for f in sorted(glob.glob('tr/*.json')):
    vid = os.path.basename(f)[:-5]
    t = json.load(open(f, encoding='utf-8'))
    info = json.load(open(f'au/{vid}.info.json', encoding='utf-8'))
    w6 = [w for w in t['words'] if w['s'] < 6.0]
    text6 = cc.convert(''.join(w['w'] for w in w6)).strip()
    units = len(re.findall(r'[A-Za-z0-9]+|[\u4e00-\u9fff]', text6))
    span = max(min(6.0, w6[-1]['e']) - w6[0]['s'], 1.0) if w6 else 0
    rows.append({'id': vid, 'lang': t['lang'], 'text6': text6, 'units6': units,
                 'first_word_s': w6[0]['s'] if w6 else None,
                 'rate': round(units / span, 2) if w6 else 0,
                 'views': info.get('view_count'), 'likes': info.get('like_count'),
                 'followers': info.get('channel_follower_count'), 'channel': info.get('channel'),
                 'duration': info.get('duration'), 'upload_date': info.get('upload_date'),
                 'title': info.get('title')})
json.dump(rows, open('clips.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
zh = [r for r in rows if r['lang'] == 'zh' and r['units6'] >= 8]
print(len(rows), 'clips;', len(zh), 'zh with >=8 units in first 6s')
