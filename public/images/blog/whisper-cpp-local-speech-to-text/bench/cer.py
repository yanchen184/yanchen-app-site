"""usage: python cer.py <model>... -> CER on FLEURS (simplified, punctuation removed, numerals kept as written)."""
import json, re, sys, unicodedata, random
import jiwer
from opencc import OpenCC
cc = OpenCC('t2s')
def norm(t): return ''.join(c for c in cc.convert(unicodedata.normalize('NFKC', t)).lower() if unicodedata.category(c)[0] in 'LN')
if __name__ == '__main__':
    S = json.load(open('set.json', encoding='utf-8'))
    for m in sys.argv[1:]:
        d = json.load(open(f'out_{m}.json', encoding='utf-8')); R = [norm(s['ref']) for s in S]; H = [norm(h) for h in d['hyp']]
        o = [jiwer.process_characters(r, h or ' ') for r, h in zip(R, H)]
        e = [x.substitutions + x.deletions + x.insertions for x in o]; n = [len(r) for r in R]
        rnd = random.Random(1); bs = sorted(sum(e[i] for i in k) / sum(n[i] for i in k) for k in ([rnd.randrange(len(R)) for _ in R] for _ in range(2000)))
        trad = sum(h != cc.convert(h) for h in d['hyp'])
        print(f"{m}: CER {sum(e)/sum(n):.2%} (95% CI {bs[50]:.2%}-{bs[1949]:.2%}) chars {sum(n)} sub {sum(x.substitutions for x in o)} del {sum(x.deletions for x in o)} ins {sum(x.insertions for x in o)} perfect {sum(x==0 for x in e)}/100 traditional-output {trad}/100 rtf {d['wall']/d['audio']:.3f}")
