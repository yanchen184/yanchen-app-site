"""A/B 頁面評分：Playwright 開頁量測 AI 味指標並截圖。用法: python score.py <資料夾...>"""
import sys,json,os,io,colorsys
from playwright.sync_api import sync_playwright
import numpy as np
from PIL import Image
JS=r'''()=>{
const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>4&&r.height>4&&s.visibility!='hidden'&&s.display!='none'};
const E=[...document.querySelectorAll('body *')].filter(vis);const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n');
const fam=e=>getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g,'').trim();
const h=document.querySelector('h1')||document.querySelector('h2');const p=document.querySelector('p')||document.body;
let cards=0;for(const e of E){const s=getComputedStyle(e);if(s.display=='grid'||s.display=='flex'){const k=[...e.children].filter(vis);if(k.length>=3){const r=k.map(x=>x.getBoundingClientRect());const row=r.filter(x=>Math.abs(x.top-r[0].top)<3);
 if(row.length==3&&Math.max(...row.map(x=>x.width))-Math.min(...row.map(x=>x.width))<4&&row[0].width>180&&row[0].height>110&&k.slice(0,3).every(x=>parseFloat(getComputedStyle(x).borderRadius)>=6||getComputedStyle(x).borderTopWidth!='0px'))cards++}}}
const caps=E.filter(e=>e.children.length==0&&e.textContent.trim().length>2&&e.textContent.trim().length<40&&getComputedStyle(e).textTransform=='uppercase').length;
const accent=h?[...h.querySelectorAll('em,i,span,strong,mark')].some(x=>{const a=getComputedStyle(x),b=getComputedStyle(h);return x.textContent.trim().length&&(a.color!=b.color||a.fontStyle!=b.fontStyle||a.webkitTextFillColor!=b.webkitTextFillColor)}):false;
return{h1:h&&fam(h),body:fam(p),bg:getComputedStyle(document.body).backgroundColor,cards3:cards,caps,accent,gradText:/background-clip:\s*text/.test(css),blur:/backdrop-filter/.test(css),pill:E.filter(e=>parseFloat(getComputedStyle(e).borderRadius)>=99&&e.getBoundingClientRect().width>60&&e.getBoundingClientRect().height<60).length,overflow:document.documentElement.scrollWidth>innerWidth+2}}'''
out={}
with sync_playwright() as pw:
    for d in sys.argv[1:]:
        b=pw.chromium.launch(args=['--disable-gpu'])
        f=os.path.abspath(d+'/index.html')
        if not os.path.exists(f): print(d,'NO FILE'); b.close(); continue
        pg=b.new_page(viewport={'width':1280,'height':800}); pg.goto('file:///'+f.replace('\\','/')); pg.wait_for_timeout(1800)
        m=pg.evaluate(JS); png=pg.screenshot(path=d+'/hero.png'); a=np.asarray(Image.open(io.BytesIO(png)).convert('RGB').resize((320,200)))/255.
        mx,mn=a.max(2),a.min(2);c=mx-mn; s=np.where(mx>0,c/np.maximum(mx,1e-6),0); r,g,bl=a[...,0],a[...,1],a[...,2]
        hue=np.where(c==0,0,np.where(mx==r,((g-bl)/np.maximum(c,1e-6))%6,np.where(mx==g,(bl-r)/np.maximum(c,1e-6)+2,(r-g)/np.maximum(c,1e-6)+4)))*60
        sat=(s>.25)&(c>.12); m['purplePct']=round(float((sat&(hue>=235)&(hue<=300)).mean()*100),1); m['satPct']=round(float(sat.mean()*100),1)
        pg.set_viewport_size({'width':390,'height':844}); pg.wait_for_timeout(300); m['mobileOverflow']=pg.evaluate('document.documentElement.scrollWidth>innerWidth+2'); b.close()
        out[os.path.basename(d)]=m; print(os.path.basename(d),json.dumps(m,ensure_ascii=False))
old=json.load(open('score.json')) if os.path.exists('score.json') else {}
json.dump({**old,**out},open('score.json','w'),indent=1)
