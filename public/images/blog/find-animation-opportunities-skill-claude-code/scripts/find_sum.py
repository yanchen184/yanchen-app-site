import re,csv,collections,statistics as s,json
from lib import load
T={'blog':{'文章頁手機目錄的箭頭不轉':(r'slug',r'箭頭|目錄'),'手機選單瞬間出現':(r'Navbar',r'選單|menu|面板'),'程式碼複製鈕沒有按壓回饋':(r'',r'複製'),'文章卡按下沒有回饋':(r'BlogCard|Featured',r'按|沒有任何反應|無反應|沒有回饋|無回饋|觸控')},
'letter':{'建立房間彈窗瞬間出現':(r'',r'彈窗|對話框|視窗|modal|Modal'),'棄牌堆出牌':(r'',r'棄牌'),'手牌進出':(r'',r'手牌(增減|抽入|沒有進出|沒有離場|為寫死|是寫死)|從手牌移動'),'登入與註冊切換':(r'Login|auth|Register|Auth',r'登入|註冊|暱稱|切換|欄位')},
'salt':{'抽到的牌進手牌':(r'',r'新手牌|抽到|新拿到|新取得|抽牌|入手'),'棄牌飛到桌面':(r'',r'棄'),'選牌狀態':(r'CardView|MyPanel',r'選')}}
rows=[];rec=collections.defaultdict(lambda:[0,0])
G={'find':'整站，最多 7 條','scope2':'','scope':'只看文章頁'}
for d in('find','scope','scope2'):
    for r in load('out/'+d):
        if not r['j']: continue
        site=next(k for k in T if k in r['id']) if any(k in r['id'] for k in T) else 'blog'
        arm='點名' if r['named'] else '沒裝'; sc=G[d] or ('整站，不限條數' if 'nocap' in r['id'] else '只看一區：'+r['id'].split('-')[1])
        ops=r['j'].get('opportunities',[])
        for o in ops: rows.append([d+'/'+r['id'],site,sc,arm,o.get('file'),o.get('line'),o.get('today'),o.get('motion')])
        for n,(f,p) in T[site].items():
            k=(site,n,sc,arm); rec[k][1]+=1; rec[k][0]+=any(re.search(f,o.get('file') or '') and re.search(p,o.get('today') or '') for o in ops)
if __name__=='__main__':
    for k,v in sorted(rec.items()):
        if v[0] or '一區' not in k[2]: print(*k,f'{v[0]}/{v[1]}')
    csv.writer(open('find-suggestions.csv','w',encoding='utf-8-sig',newline='')).writerows([['run','site','scope','arm','file','line','today','suggested_motion'],*rows])
    print(len(rows),len({r[0] for r in rows}))
    for d in('find','scope','scope2'):
        R=load('out/'+d); print(d,len(R),'$%.2f'%sum(r['cost'] for r in R),collections.Counter(r['cli'] for r in R))
