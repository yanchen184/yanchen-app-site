import subprocess,time,json,os,shutil,sys
H=os.environ['HERMES_EXE'];env={**os.environ,'PYTHONUTF8':'1','NO_COLOR':'1'}
T={'todo':'讀 inbox/meeting-notes.txt，把待辦事項整理成 Markdown 表格（負責人、期限、事項），存成 todo.md。',
'fix':'price.py 的 total() 算錯了：會員打 9 折，但結果沒有打折。找出原因並直接修好 price.py。',
'merge':'讀 notes 資料夾裡的 mon.txt、tue.txt、wed.txt，算出三天的總銷售額，寫進 report.md，要列出每天的數字和總和。'}
out=json.load(open('hbatch.json')) if os.path.exists('hbatch.json') else {}
for a in sys.argv[1:]:
    m,t,k=a.split(',');id=f'{m}|{t}|{k}'
    d=os.getcwd()+'/hrun/'+id.replace('|','-').replace(':','_');shutil.rmtree(d,ignore_errors=True);os.makedirs(d+'/inbox');os.makedirs(d+'/notes')
    shutil.copy('meeting-notes.md',d+'/inbox/meeting-notes.txt')
    open(d+'/price.py','w',encoding='utf8').write('RATE = 0.9\n\n\ndef total(items, member):\n    s = sum(i["price"] * i["qty"] for i in items)\n    if member:\n        s * RATE\n    return round(s)\n')
    for n,v in(('mon',12800),('tue',9450),('wed',15300)): open(f'{d}/notes/{n}.txt','w',encoding='utf8').write(f'日報\n來客數 {v//200}\n銷售額 {v} 元\n')
    s=time.time()
    try: r=subprocess.run([H,'-m',m,'-t','file','-z',T[t],'--usage-file','u.json'],cwd=d,env=env,capture_output=True,encoding='utf8',errors='replace',timeout=600);txt=r.stdout
    except subprocess.TimeoutExpired: txt='TIMEOUT'
    sec=round(time.time()-s);f=lambda p:open(d+'/'+p,encoding='utf8').read() if os.path.exists(d+'/'+p) else None
    if t=='todo': c=f('todo.md') or '';ok=all(x in c for x in('小美','12/28','阿志','1/5')) and '咖哩' not in c
    elif t=='merge': c=f('report.md') or '';ok='37550' in c.replace(',','')
    else:
        c=f('price.py');
        try:g={};exec(c,g);ok=g['total']([{'price':100,'qty':2}],True)==180 and g['total']([{'price':100,'qty':2}],False)==200
        except Exception: ok=False
    u=json.loads(f('u.json') or '{}');out[id]=dict(ok=ok,sec=sec,calls=u.get('api_calls'),tokens=u.get('total_tokens'),reply=txt[:500],file=(c or '')[:500]);json.dump(out,open('hbatch.json','w'),ensure_ascii=False,indent=1);print(id,ok,sec,'s',u.get('api_calls'),flush=True)
