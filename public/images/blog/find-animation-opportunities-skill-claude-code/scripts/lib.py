import json,re,glob,os
def load(d):
    out=[]
    for f in sorted(glob.glob(f'{d}/*/_result.json')):
        r=json.load(open(f,encoding='utf8')); m=re.findall(r'```json\s*(.*?)```',r['text'],re.S)
        try: r['j']=json.loads(m[-1]) if m else None
        except Exception as e:
            try: r['j']=json.loads(re.sub(r'\\(?!["\\/bfnrtu])',r'\\\\',m[-1]))
            except Exception: r['j']=None
        out.append(r)
    return out
