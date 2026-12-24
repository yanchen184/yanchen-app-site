# 盲測：圖檔只有編號，評審看不到日期與組別
import json,subprocess,os,re,time,concurrent.futures as cf
env={k:v for k,v in os.environ.items() if not k.startswith('CLAUDE')}
P='''用 Read 逐一打開這些圖：{f}
每張圖是部落格封面，可能有一個手繪白髮小人（吉祥物）。逐張判斷並只輸出 JSON 陣列，每張一筆：
{{"id":"檔名數字","present":有沒有白髮小人(true/false),"count":小人數量,"bbox":[x0,y0,x1,y1] 主要小人全身框（0~1 比例座標）,"scarf_bbox":[x0,y0,x1,y1] 圍巾框（0~1）,
"hair":頭髮是白或銀色,"scarf":脖子上有芥末黃針織圍巾,"top":上衣是米白毛衣,"pants":褲子是炭灰或深灰黑,"boots":鞋是深棕短靴,"chibi":約2到3頭身,"anatomy":手臂都從肩膀接出且沒有多手或圍巾變手}}
布林值照看到的填；部位被擋住看不到就填 null。沒有小人時其餘填 null。'''
def go(b):
    f=f'j{b:03d}.json'
    if os.path.exists(f): return
    ids=[f'img/{i:03d}.png' for i in range(b,min(b+6,96))]
    for k in range(3):
        r=subprocess.run(['C:/Users/user/.local/bin/claude.exe','-p',P.format(f=', '.join(ids)),'--setting-sources','project','--strict-mcp-config','--tools','Read','--allowedTools','Read','--model','opus','--no-session-persistence'],capture_output=True,text=True,encoding='utf8',env=env,timeout=300,stdin=subprocess.DEVNULL)
        try: d=json.loads(re.search(r'\[\s*\{.*\]',r.stdout,re.S).group()); assert len(d)==len(ids); json.dump(d,open(f,'w')); return
        except Exception as e: print(b,k,str(e)[:60],r.stdout[:80],flush=True); time.sleep(4)
with cf.ThreadPoolExecutor(3) as ex: list(ex.map(go,range(0,96,6)))
print('ok',len([x for x in os.listdir('.') if x.startswith('j0')]))
