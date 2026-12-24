"""把真引文逐條竄改，量兩版驗證器各放行多少。"""
import json,re,glob,random,os
from verify import verify_v1,verify_v2
from playbook import ask
random.seed(7); V=['zjkBMFhNj_g','arj7oStGLkU','9-ODDKHRVkA','Th8JoIan4dg','AVIKFXLCPY8']
D={v:(json.load(open(f'tr-{v}.json',encoding='utf8'))['lines'],json.load(open(f'pt-{v}.json',encoding='utf8'))['points']) for v in V}
f='para.json'
if not os.path.exists(f):
    items=[dict(id=f'{v}#{i}',quote=p['quote']) for v in V for i,p in enumerate(D[v][1])]
    r=ask('''下面每筆是影片原句。替每筆寫四種改寫，語言跟原句相同，只輸出 JSON 陣列：
[{"id":"...","para":"意思相同但換句話說","flip":"只加或刪一個否定詞、其他字完全不動，讓意思相反","num":"只改掉一個數字或數量詞、其他字完全不動；原句沒有數字就填空字串","swap":"只換掉一個關鍵名詞或動詞、其他字完全不動，意思變錯"}]''',json.dumps(items,ensure_ascii=False)); json.dump(r,open(f,'w',encoding='utf8'),ensure_ascii=False,indent=1)
E={x['id']:x for x in json.load(open(f,encoding='utf8'))}
rows={}
def add(kind,v,step,L):
    a,b=verify_v1(step,L),verify_v2(step,L); rows.setdefault((kind,'中文' if v=='AVIKFXLCPY8' else '英文'),[]).append((a['ok'],b['ok'],a['score'],v,step['quote'],step['t']))
for v in V:
    L,P=D[v]; end=int(L[-1]['start'])
    for i,p in enumerate(P):
        x=E[f'{v}#{i}']; add('真引文',v,p,L)
        for k,n in(('num','改一個數字'),('flip','加減一個否定詞'),('swap','換一個關鍵詞'),('para','換句話說')):
            if x[k] and x[k]!=p['quote']: add(n,v,dict(p,quote=x[k]),L)
        add('秒數錯 5 分鐘以上' if end>700 else '秒數超出影片',v,dict(p,t=(p['t']+ (end//2 if end>700 else end+300))%(end if end>700 else 10**9)),L)
        o=random.choice([w for w in V if w!=v and (w=='AVIKFXLCPY8')==(v=='AVIKFXLCPY8')] or ['zjkBMFhNj_g']); add('別支影片的句子',v,dict(p,quote=random.choice(D[o][1])['quote']),L)
        if v=='AVIKFXLCPY8': add('整句捏造',v,dict(p,quote=random.choice(['這門課期末要交三份報告而且不能遲到','老師說明年開始全面改用線上考試','同學們請記得帶身分證來領獎學金'])),L)
        else: add('整句捏造',v,dict(p,quote=random.choice(['we lost four million dollars in the first week alone','my grandmother taught me how to fix old radios','the committee voted to cancel the entire program'])),L)
out=[]
for (k,l),r in rows.items():
    out.append(dict(kind=k,lang=l,n=len(r),v1=sum(x[0] for x in r),v2=sum(x[1] for x in r))); print(f'{k} {l} n={len(r)} v1放行={out[-1]["v1"]} v2放行={out[-1]["v2"]} v1分數中位={sorted(x[2] for x in r)[len(r)//2]:.2f}')
json.dump(out,open('attack-results.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
for k in('改一個數字','加減一個否定詞','換一個關鍵詞'):
    for x in rows.get((k,'英文'),[])[:3]: print(k,x[0],x[1],round(x[2],2),x[4][:110])
print('v2 false accept:',[(k,x[3],x[4][:80]) for k,r in rows.items() if k[0]!='真引文' for x in r if x[1]][:10])
