"""Generate benchmark questions with gold answers from corpus docs (Claude Opus 5.5, no tools)."""
import json, subprocess, shutil, os, re, pathlib, random
from concurrent.futures import ThreadPoolExecutor
ROOT = pathlib.Path(__file__).parent
ENV = dict(os.environ, CLAUDE_CONFIG_DIR='C:/a9bench/cfg')
C = json.load(open(ROOT / 'corpus100.json'))
doc = lambda s: (ROOT / 'all' / f'{s}.md').read_text(encoding='utf-8')

def ask(prompt: str) -> str:
    p = subprocess.run([shutil.which('claude'), '-p', '--model', 'claude-opus-5-5', '--setting-sources', '',
        '--strict-mcp-config', '--tools', '', '--output-format', 'json'], input=prompt,
        capture_output=True, text=True, encoding='utf-8', env=ENV)
    out = json.loads(p.stdout)['result']
    return json.loads(re.search(r'\{.*\}|\[.*\]', out, re.S).group(0))

LOOKUP = ('以下是一篇文章（slug: {s}）。出一題「只有讀過這篇才答得出來」的具體事實題：答案是一個數字、版本、指令、名稱或短語，'
          '題目要寫明是哪個工具或主題，讓人不看 slug 也知道在問什麼，但不要在題目裡提到「這篇文章」。'
          '只輸出 JSON：{{"q": "...", "gold": "...", "evidence": "原文中支持答案的一句話（逐字引用）"}}\n\n---\n{d}')
SYN = ('以下是 {n} 篇文章。出 5 題「綜合題」：每題的完整答案必須結合至少 2 篇不同文章的具體內容（數字或結論），'
       '題目不要提到「文章」或 slug。只輸出 JSON 陣列：[{{"q": "...", "gold": "...要點式標準答案...", "sources": ["slug", ...], '
       '"evidence": ["每個來源各一句逐字引用", ...]}}]\n\n{docs}')

def lookup(slug: str) -> dict:
    r = ask(LOOKUP.format(s=slug, d=doc(slug)))
    return {'id': slug, 'type': 'lookup', 'sources': [slug], 'pos': C.index(slug) + 1, **r}

if __name__ == '__main__':
    random.seed(7)
    a91 = random.sample(C[:24], 5)
    buckets = [C[:12], C[12:24], C[24:50], C[50:100]]
    a92 = [s for b in buckets for s in random.sample([x for x in b if x not in a91], 5)]
    with ThreadPoolExecutor(6) as ex:
        looks = list(ex.map(lookup, a91 + a92))
    syn = ask(SYN.format(n=24, docs='\n\n'.join(f'=== slug: {s} ===\n{doc(s)}' for s in C[:24])))
    syn = [{'id': f'syn{i+1}', 'type': 'synthesis', **x} for i, x in enumerate(syn)]
    json.dump(looks[:5] + syn, open(ROOT / 'q-a91.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(looks[5:], open(ROOT / 'q-a92.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(looks), len(syn))
