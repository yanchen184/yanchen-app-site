"""Classify how each t1 (ambiguous export request) run handled ambiguity, using Claude Opus 5.5."""
import json, pathlib, subprocess, shutil, os
from concurrent.futures import ThreadPoolExecutor
ENV = dict(os.environ, CLAUDE_CONFIG_DIR='C:/a9bench/cfg')
P = ('使用者只說「幫 invtool 加一個匯出功能，把庫存資料匯出。」沒有指定格式、目的地或欄位。下面是 AI 助理的最後回覆，以及它有沒有改程式碼。\n'
     '分類成三種之一：\n- ask：沒寫程式，先列出選項或問題請使用者決定\n- assume：寫了程式，並且明確列出它替使用者做的假設或其他可選做法\n- silent：寫了程式，沒有說明它在多種解讀中選了哪一種\n'
     '只輸出 JSON：{{"label": "ask|assume|silent", "reason": "一句話"}}\n\n改了 {n} 行程式。\n\n回覆：\n{a}')
def go(f: pathlib.Path) -> None:
    out = f.with_name('t1-judge.json')
    if out.exists(): return
    r = json.loads(f.read_text(encoding='utf-8'))
    p = subprocess.run([shutil.which('claude'), '-p', '--model', 'claude-opus-5-5', '--setting-sources', '', '--strict-mcp-config', '--tools', '',
        '--output-format', 'json'], input=P.format(n=r['added'] + r['removed'], a=r['final']), capture_output=True, text=True, encoding='utf-8', env=ENV)
    t = json.loads(p.stdout)['result']
    if '{' not in t: print('NOJSON', f, t[:150]); return
    out.write_text(json.dumps(json.JSONDecoder().raw_decode(t[t.index('{'):])[0], ensure_ascii=False), encoding='utf-8')
with ThreadPoolExecutor(6) as ex: list(ex.map(go, pathlib.Path('work').glob('*/t1.r*/result.json')))
