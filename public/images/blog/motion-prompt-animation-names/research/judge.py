import json,random,os,shutil
items=json.load(open('items.json',encoding='utf-8')); ids=sorted(f[:-4] for f in os.listdir('strip'))
random.Random(7).shuffle(ids); os.makedirs('blind',exist_ok=True); key={}
for i,x in enumerate(ids): k=f'x{i+1:03d}'; key[k]=x; shutil.copy(f'strip/{x}.jpg',f'blind/{k}.jpg')
json.dump(key,open('key.json','w'))
cat={l.split('\t')[0]:l.rstrip('\n').split('\t') for l in open('../dl/motionprompt/repo/api/v1/en/catalog.tsv',encoding='utf-8') if l[0].isdigit()}
defs='\n'.join(f"{t['id']} {t['en']}（{t['zh']}）: {cat[t['id']][5]}" for t in items)
jobs=[]; ks=list(key)
for m in ('sonnet','opus'):
  for b in range(0,120,8):
    g=ks[b:b+8]
    jobs.append(dict(id=f'{m}-{b//8+1:02d}',model=m,tools='Read',allowed=['Read'],cwd=os.path.abspath('blind').replace('\\','/'),prompt=f"""逐一讀這些圖：{', '.join(k+'.jpg' for k in g)}。每張圖是一支短動畫的 10 個截圖，由左到右、由上到下，時間約為 0.05、0.2、0.4、0.6、0.85、1.15、1.5、2.0、2.7、3.5 秒。
對每張圖判斷主要動作是下面哪一種手法（定義裡的物件只是範例，看的是動作本身）：
{defs}
NONE 以上都不是（例如只有單純淡入、放大、滑入）
只看截圖裡看得到的證據，不要用畫面題材猜。最後只輸出一個 JSON 陣列：[{{"img":"x001","id":"001 或 NONE","saw":"十五字內描述看到的動作"}}]"""))
json.dump(jobs,open('jobs-judge.json','w',encoding='utf-8'),ensure_ascii=False)
