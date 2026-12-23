"""數 AI 套話（規則取自 academic-humanizer v0.3.3 SKILL.md 列的詞與句型）。輸出 每篇平均。"""
import json,re,statistics as S,collections as C
L=lambda f: json.load(open(f'data/{f}.json',encoding='utf8'))
EN=r"\b(moreover|furthermore|additionally|notably|importantly|crucially|seamless(?:ly)?|robust(?:ly|ness)?|novel|powerful|comprehensive|extensive(?:ly)?|remarkabl[ey]|elegant(?:ly)?|cutting-edge|state-of-the-art|groundbreaking|pivotal|crucial|vital|cornerstone|landscape|delv\w+|leverag\w+|harness\w*|unlock\w*|foster\w*|underscor\w+|showcas\w+|highlight\w*|pav\w+ the way|exciting|outstanding|impressive(?:ly)?|significant(?:ly)?|consistently|intricate|tapestry|testament|holistic|transformative|unprecedented|not only|in this paper,? we)\b"
ZH=r"(此外|值得注意的是|不僅|更是|嶄新|新穎|卓越|出色|優異|領先|強大|顯著|關鍵|至關重要|日益|蓬勃|開闢|奠定|展現|充分發揮|全面|無縫|突破性|前所未有|有效地?|高效|穩健|大幅|廣泛|深入|賦能|為此|綜上所述|總而言之|具有重要意義|提供了?.{0,4}新.{0,2}(方向|途徑|思路))"
def c(t,l):
    n=len(re.findall(EN,t,re.I)) if l=='en' else len(re.findall(ZH,t))
    return n+len(re.findall('—+',t)), (len(t.split()) if l=='en' else len(re.findall(r'[\u4e00-\u9fff]',t)))
G=C.defaultdict(list)
for h in L('human'): G['1真人摘要','en','-','-'].append(c(h['human'],'en'))
for k,v in L('drafts').items(): G['1草稿',k.split('|')[1],'-','-'].append(c(v['text'],k.split('|')[1]))
for k,v in L('rewrites').items(): p=k.split('|');G['1改寫',p[1],p[2],'sonnet'].append(c(v['text'],p[1]))
for k,v in L('hype').items(): G['2空話稿',k.split('|')[1],'-','-'].append(c(v['text'],k.split('|')[1]))
for k,v in L('rewrites2').items():
    p=k.split('|')
    if p[0]!='fed': G['2改寫',p[1],p[2],p[3]].append(c(v['text'],p[1]))
if __name__=='__main__':
    for g in sorted(G): print(*g,len(G[g]),'tells',round(S.mean(x[0] for x in G[g]),1),'len',round(S.mean(x[1] for x in G[g])))
