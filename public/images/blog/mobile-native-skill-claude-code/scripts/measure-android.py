"""同一頁、同樣的操作，在 Android 真 Chrome（adb 真觸控）與桌機 Chromium 的手機模擬各量一次。用法：python mob.py android|emul 0|1"""
import sys,subprocess,time,json,io
from playwright.sync_api import sync_playwright
from PIL import Image
ADB='adb'
mode,fix=sys.argv[1],sys.argv[2]; URL=f'http://localhost:8791/?fix={fix}'
def adb(*a): return subprocess.run([ADB,*a],capture_output=True).stdout
out={}
with sync_playwright() as p:
    if mode=='android':
        b=p.chromium.connect_over_cdp('http://localhost:9333'); pg=[x for x in b.contexts[0].pages if 'localhost:8791' in x.url][0]; pg.bring_to_front()
        pg.evaluate("sessionStorage.clear()"); pg.goto(URL); time.sleep(1); dpr=pg.evaluate('devicePixelRatio')
        shot=lambda:Image.open(io.BytesIO(adb('exec-out','screencap','-p'))).convert('RGB')
        im=shot(); W,H=im.size; NAV0=int(adb('shell','dumpsys window displays | grep -o "mStable=.*" | head -1').decode().split(',')[-1].strip('[]\r\n ') or 0) if False else 63
        # 網頁左上角在螢幕上的位置：頁首是黃色，找第一列黃色
        def top():
            return H-NAV0-pg.evaluate('innerHeight')*dpr
        pg.evaluate('scrollTo(0,0)'); time.sleep(.5); bar=im.getpixel((W//2,150)); T=top()
        if fix=='1': T=round(T) 
        def pt(sel,fx=.5,fy=.5):
            pg.evaluate("s=>document.querySelector(s).scrollIntoView({block:'center'})",sel); time.sleep(.7)
            r=pg.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect(),v=visualViewport;return [r.left,r.top,r.width,r.height,innerHeight]}",sel)
            # 捲動後網址列可能收起，用可視高度差換算
            return r[0]*dpr+r[2]*fx*dpr,(H-NAV-r[4]*dpr)+(r[1]+r[3]*fy)*dpr
        ih=pg.evaluate('innerHeight'); NAV=H-T-ih*dpr
        out['bar']=bar; out['navpx']=NAV
        tap=lambda x,y:adb('shell','input','tap',str(int(x)),str(int(y)))
        hold=lambda x,y,ms:subprocess.Popen([ADB,'shell','input','swipe',str(int(x)),str(int(y)),str(int(x)),str(int(y)),str(ms)])
        swipe=lambda a,b,c,d,ms:adb('shell','input','swipe',*[str(int(v)) for v in(a,b,c,d,ms)])
    else:
        b=p.chromium.launch(); c=b.new_context(**p.devices['Pixel 7']); pg=c.new_page(); pg.goto(URL); time.sleep(.5); s=c.new_cdp_session(pg)
        shot=lambda:Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
        def pt(sel,fx=.5,fy=.5):
            pg.evaluate("s=>document.querySelector(s).scrollIntoView({block:'center'})",sel); time.sleep(.3)
            r=pg.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left,r.top,r.width,r.height]}",sel); return r[0]+r[2]*fx,r[1]+r[3]*fy
        T_=lambda t,pts:s.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':pts})
        tap=lambda x,y:pg.touchscreen.tap(x,y)
        class H_:
            def __init__(s2,x,y,ms): T_('touchStart',[{'x':x,'y':y}]); s2.ms=ms
            def wait(s2): time.sleep(s2.ms/1000); T_('touchEnd',[])
        hold=H_
        def swipe(a,b_,c_,d,ms):
            T_('touchStart',[{'x':a,'y':b_}])
            for i in range(1,21): T_('touchMove',[{'x':a+(c_-a)*i/20,'y':b_+(d-b_)*i/20}]); time.sleep(ms/20000)
            T_('touchEnd',[])
    out['height']=pg.evaluate("[R.shell,R.visible]"); 
    tap(*pt('#hover')); time.sleep(1.2); out['hoverStuck']=pg.evaluate("[R.hoverStuck,R.hoverMatch]")
    x,y=pt('#flash'); before=shot(); h=hold(x,y,700); time.sleep(.35); mid=shot(); h.wait(); px=(int(x),int(y)); k=30 if mode=='android' else 11
    q=(int(x)-k*2,int(y)-k); out['flash']=[before.getpixel(q),mid.getpixel(q)]; mid.save(f'mob-flash-{mode}-{fix}.png'); time.sleep(.6)
    pg.evaluate("getSelection().removeAllRanges()")
    tx=pt('#tap'); [ (tap(*tx),time.sleep(.5)) for _ in range(4)]; out['tap']=pg.evaluate("R.tap")
    x,y=pt('#press',.35); h=hold(x,y,1100); h.wait(); time.sleep(.6); out['selected']=pg.evaluate("R.selected||null"); shot().save(f'mob-select-{mode}-{fix}.png')
    tap(*pt('h1')); time.sleep(.4); pg.evaluate("getSelection().removeAllRanges()")
    x,y=pt('#car',.85,.75); u=pg.evaluate('devicePixelRatio') if mode=='android' else 1; swipe(x,y,x-200*u,y-90*u,400); time.sleep(.6); out['carousel']=pg.evaluate("[R.cancel,R.moved,R.scrolled]")
    tap(*pt('#field')); time.sleep(2); out['zoom']=pg.evaluate("[R.zoom,visualViewport.height]"); shot().save(f'mob-zoom-{mode}-{fix}.png')

    pg.evaluate("document.activeElement.blur();scrollTo(0,0)"); time.sleep(.8); n=pg.evaluate("R.loads")
    if mode=='android': swipe(W/2,900,W/2,2000,350)
    else: swipe(200,200,200,650,350)
    time.sleep(.25); shot().save(f'mob-ptr-{mode}-{fix}.png'); time.sleep(3); out['reloaded']=pg.evaluate("R.loads")-n
    out['theme']=pg.evaluate("R.theme"); out['ver']=pg.evaluate("R.ua").split('Chrome/')[1][:12]
print(mode,fix,json.dumps(out,ensure_ascii=False))
