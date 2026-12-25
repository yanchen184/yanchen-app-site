"""逐頁實際操作並量測。用法：python measure.py [前綴] [同時頁數]
三輪：錄格（一般）、錄格（減少動態）、效能。截圖與數字寫到 shots/ 與 measure/。"""
import asyncio,base64,io,json,sys,time
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from playwright.async_api import async_playwright
import http.server,threading,functools
MODE=sys.argv[3] if len(sys.argv)>3 else 'cpu'
H=Path(__file__).parent; D=H/'dist'; pre=sys.argv[1] if len(sys.argv)>1 else ''; N=int(sys.argv[2]) if len(sys.argv)>2 else 6
AXE=(H/'node_modules/axe-core/axe.min.js').read_text(encoding='utf-8')
W=640,480
# 產圖頁（OpenGL，先暖機）與波紋頁（D3D11）用 GPU 加速，同時最多 2 頁；其他四種效果用 CPU 算圖。
GPUSET=('image','waves')
CPU=['--disable-gpu','--use-angle=swiftshader','--enable-unsafe-swiftshader']; GPU=lambda e:['--use-angle='+('gl' if e=='image' else 'd3d11'),'--enable-gpu','--ignore-gpu-blocklist']
# 每個效果看的時間點（按下按鈕後的秒數）、動態量測區間
T={'waves':[0,.1,.2,.3,.4,.5,.65,.8,1,1.3,1.7,2.4],'gooey':[0,.06,.12,.18,.24,.3,.36,.44,.55,.7,.9,1.3],
   'beam':[0,.6,1,1.3,1.6,1.9,2.2,2.5,2.9,3.4,4,5.8],'orbs':[0,.6,1,1.2,1.4,1.7,2,2.4,2.9,3.4,4,5.8],
   'metal':[0,.3,.6,.9,1.2,1.5,1.8,2.2,2.6,3,3.4,3.9],'image':[0,.6,1.2,2,2.8,3.6,4.1,4.3,4.6,5,5.5,6.4]}
WIN={'waves':(0,1.6),'gooey':(0,1.2),'beam':(1,4),'orbs':(1,4),'metal':(.3,3.5),'image':(1,3.6)}
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(D))); threading.Thread(target=srv.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{srv.server_port}'
CLS="window.__cls=0;try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__cls+=e.value}).observe({type:'layout-shift',buffered:true})}catch{}"
async def rec(br,id,e,reduced):
    cx=await br.new_context(viewport={'width':W[0],'height':W[1]},reduced_motion='reduce' if reduced else 'no-preference',color_scheme='light')
    p=await cx.new_page(); errs=[]; p.on('pageerror',lambda x:errs.append(str(x)[:160]))
    await p.goto(f'{B}/{id}.html'); await p.wait_for_timeout(900)
    r={'blank':await p.evaluate("!document.querySelector('#root')?.childElementCount")}
    go=p.locator('[data-testid=go]').first; r['go']=await go.count()>0
    if not reduced: await p.evaluate(AXE); r['axe0']=await p.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa']}).then(r=>r.violations.map(v=>v.id))")
    c=await cx.new_cdp_session(p); fr=[]
    async def on(f):
        fr.append((f['metadata']['timestamp'],f['data'])); await c.send('Page.screencastFrameAck',{'sessionId':f['sessionId']})
    c.on('Page.screencastFrame',lambda f:asyncio.ensure_future(on(f)))
    await c.send('Page.startScreencast',{'format':'jpeg','quality':82,'maxWidth':W[0],'maxHeight':W[1]}); await p.wait_for_timeout(250)
    t0=time.time()
    if r['go'] and e!='metal':
        try: await go.click(timeout=3000,no_wait_after=True)
        except Exception as x: r['clickErr']=str(x)[:120]
    if not reduced and e in('beam','orbs','image'):
        await p.wait_for_timeout(1500); r['axe1']=await p.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa']}).then(r=>r.violations.map(v=>v.id))")
        r['live']=await p.evaluate("!!document.querySelector('[aria-live]:not([aria-live=off]),[role=status],[role=alert],[role=log],[aria-busy=true],[role=progressbar]')")
    await asyncio.sleep(max(0,T[e][-1]+.3-(time.time()-t0))); await c.send('Page.stopScreencast'); await cx.close()
    r['errs']=errs[:3]; r['n']=len(fr)
    im=[(a-t0,Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB').resize(W)) for a,b in fr]
    if not im: return r,None
    pick=[next((x for x in reversed(im) if x[0]<=t+.02),im[0])[1] for t in T[e]]
    a,b=WIN[e]; g=[next((x for x in reversed(im) if x[0]<=a+k*.1),im[0])[1] for k in range(int((b-a)/.1)+1)]
    A=[np.asarray(x.convert('L'),dtype=np.int16) for x in g]
    r['motion']=round(float(np.mean([(np.abs(y-x)>10).mean() for x,y in zip(A,A[1:])]))*100,3)
    r['uniq']=len({x.tobytes() for x in pick})
    return r,pick
def sheet(pick,e):
    A=np.stack([np.asarray(x.convert('L'),dtype=np.int16) for x in pick]); d=(A.max(0)-A.min(0))>14; ys,xs=np.where(d)
    if len(xs)>30: x0,x1,y0,y1=[int(v) for v in(np.percentile(xs,1),np.percentile(xs,99),np.percentile(ys,1),np.percentile(ys,99))]
    else: x0,x1,y0,y1=160,480,120,360
    cx,cy=(x0+x1)/2,(y0+y1)/2; w=max(x1-x0+30,(y1-y0+30)*4/3,140); w=min(w,640); h=w*3/4
    x=min(max(cx-w/2,0),640-w); y=min(max(cy-h/2,0),480-h); box=tuple(int(v) for v in(x,y,x+w,y+h))
    S=Image.new('RGB',(4*400,6*300+20),'#888'); d=ImageDraw.Draw(S)
    for i,f in enumerate(pick):
        S.paste(f.resize((396,297)),((i%4)*400,(i//4)*300)); d.text(((i%4)*400+6,(i//4)*300+4),f'{T[e][i]}s',fill='#f0f')
        S.paste(f.crop(box).resize((396,297),Image.LANCZOS),((i%4)*400,920+(i//4)*300)); d.text(((i%4)*400+6,924+(i//4)*300),f'zoom {T[e][i]}s',fill='#f0f')
    return S
async def warm(br,id):
    # 首次編譯 shader 的最長阻塞時間；之後同一個瀏覽器會用到快取。
    cx=await br.new_context(viewport={'width':W[0],'height':W[1]}); p=await cx.new_page()
    await p.add_init_script("window.__lt=[0];new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push(e.duration))).observe({type:'longtask',buffered:true})")
    await p.goto(f'{B}/{id}.html'); await p.evaluate("setTimeout(()=>document.querySelector('[data-testid=go]')?.click(),0)")
    await p.wait_for_timeout(1000); r=await asyncio.wait_for(p.evaluate("new Promise(r=>setTimeout(()=>r(Math.round(Math.max(...__lt))),6000))"),100); await cx.close(); return r
async def perf(br,id,e):
    cx=await br.new_context(viewport={'width':W[0],'height':W[1]}); p=await cx.new_page(); await p.add_init_script(CLS)
    await p.goto(f'{B}/{id}.html'); await p.wait_for_timeout(700); c=await cx.new_cdp_session(p); await c.send('Performance.enable')
    go=p.locator('[data-testid=go]').first
    if e!='metal' and await go.count():
        try: await go.click(timeout=3000,no_wait_after=True)
        except Exception: pass
    a,b=WIN[e]; await p.wait_for_timeout(int(a*1000))
    m=lambda q:{x['name']:x['value'] for x in q['metrics']}
    s=m(await c.send('Performance.getMetrics'))
    f=await p.evaluate("ms=>new Promise(r=>{const t=[];const s=performance.now();(function k(n){t.push(n);n-s<ms?requestAnimationFrame(k):r(t)})(performance.now())})",(b-a)*1000)
    q=m(await c.send('Performance.getMetrics')); await p.wait_for_timeout(300); cls=await p.evaluate('window.__cls'); await cx.close()
    dt=np.diff(f); el=q['Timestamp']-s['Timestamp']
    return {'fps':round(1000/float(np.mean(dt)),1),'p95ms':round(float(np.percentile(dt,95)),1),'busy':round((q['TaskDuration']-s['TaskDuration'])/el*100,1),'layouts':round((q['LayoutCount']-s['LayoutCount'])/el,1),'styles':round((q['RecalcStyleCount']-s['RecalcStyleCount'])/el,1),'cls':round(cls,4)}
async def main():
    (H/'measure').mkdir(exist_ok=True); (H/'shots').mkdir(exist_ok=True)
    ids=[f.stem for f in sorted(D.glob('*.html')) if f.stem!='_base' and f.stem.startswith(pre) and (f.stem.split('-')[1] in GPUSET)==(MODE=='gpu') and not (H/'measure'/f'{f.stem}.json').exists()]
    sem=asyncio.Semaphore(N); two=asyncio.Semaphore(min(2,N))
    async with async_playwright() as pw:
        async def one(id):
            e=id.split('-')[1]
            async with (two if e in GPUSET else sem):
                br=await pw.chromium.launch(args=GPU(e) if e in GPUSET else CPU,channel='chromium' if e in GPUSET else None)
                try:
                    first=await warm(br,id) if e=='image' else None
                    n,pn=await rec(br,id,e,False); r,pr=await rec(br,id,e,True)
                    out={'normal':n,'reduced':r,'firstBlockMs':first}
                    if pn: sheet(pn,e).save(H/'shots'/f'{id}.jpg',quality=80); pn[5].save(H/'shots'/f'{id}-poster.jpg',quality=75)
                    if pr: sheet(pr,e).save(H/'shots'/f'{id}-rm.jpg',quality=70)
                    out['perf']=await perf(br,id,e)
                    (H/'measure'/f'{id}.json').write_text(json.dumps(out,ensure_ascii=False),encoding='utf-8'); print('ok',id,n.get('motion'),r.get('motion'),out['perf']['fps'],out['perf']['busy'],flush=True)
                except Exception as x: print('FAIL',id,repr(x)[:200],flush=True)
                finally: await br.close()
        await asyncio.gather(*[one(i) for i in ids])
asyncio.run(main())
