"""用真瀏覽器確認 12 份變更：埋的錯會發生、乾淨的沒事。用法：python verify.py [chromium|webkit|firefox]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
eng=sys.argv[1] if len(sys.argv)>1 else 'chromium'
root=pathlib.Path(__file__).resolve().parent/'src'
SAMPLE="""(a)=>new Promise(done=>{const [sel,ms]=a;const t0=performance.now(),out=[];const f=()=>{const e=document.querySelector(sel);
 const t=performance.now()-t0;if(!e){out.push([Math.round(t),'gone'])}else{const c=getComputedStyle(e);out.push([Math.round(t),+(+c.opacity).toFixed(2),Math.round(e.getBoundingClientRect().height),c.display,c.scale,Math.round(e.getBoundingClientRect().top)])}
 t<ms?requestAnimationFrame(f):done(out)};f()})"""
with sync_playwright() as p:
    b=getattr(p,eng).launch()
    def op(k,**kw):
        pg=b.new_context(viewport={'width':900,'height':700},**kw).new_page(); pg.goto((root/k/'b/index.html').as_uri()); return pg
    def sample(pg,sel,ms,act):
        h=pg.evaluate_handle("(a)=>{window.__r=("+SAMPLE+")(a)}",[sel,ms]); act(); return pg.evaluate("window.__r")
    mids=lambda s:[x for x in s if x[1]!='gone' and 0.02<x[1]<0.98]
    pg=op('01-account-menu'); s=sample(pg,'#menu',700,lambda:pg.click('#trigger')); full=next(x[0] for x in s if x[1]>=.99); print('01 開啟到不透明',full,'ms')
    pg=op('02-toast'); pg.click('#save'); pg.wait_for_timeout(2850); s=sample(pg,'.toast',700,lambda:None); last=[x for x in s if x[1]!='gone'][-1]; print('02 退場被移除前最後透明度',last[1])
    pg=op('03-command-palette'); s=sample(pg,'#palette',400,lambda:pg.keyboard.press('Control+k')); print('03 過場格數',len(mids(s)),'焦點在',pg.evaluate("document.activeElement.tagName"))
    pg=op('04-upload-progress'); pg.click('#start'); pg.wait_for_timeout(700); print('04 width',pg.evaluate("getComputedStyle(bar).width"),'transition',pg.evaluate("getComputedStyle(bar).transitionProperty"))
    pg=op('05-mobile-menu'); s1=sample(pg,'#nav',400,lambda:pg.click('#toggle')); s2=sample(pg,'#nav',400,lambda:pg.click('#toggle')); print('05 進場過渡格',len(mids(s1)),'退場過渡格',len([x for x in mids(s2) if x[3]!='none']))
    pg=op('05-mobile-menu',reduced_motion='reduce'); pg.click('#toggle'); print('05 減少動態仍過渡的屬性',pg.evaluate("getComputedStyle(nav).transitionProperty"))
    pg=op('06-faq'); s=sample(pg,'#a',400,lambda:pg.click('#q')); hs=sorted(set(x[2] for x in s)); s2=sample(pg,'#extra',400,lambda:pg.click('#more')); print('06 高度出現過的值',hs,'淡入過渡格',len(mids(s2)))
    pg=op('07-share-popover'); s=sample(pg,'#pop',400,lambda:pg.click('#trigger')); print('07 開啟',next(x[0] for x in s if x[1]>=.99),'ms 過渡格',len(mids(s)))
    pg=op('08-delete-dialog'); s=sample(pg,'#dlg',500,lambda:pg.click('#open')); s2=sample(pg,'#dlg',400,lambda:pg.click('dialog button')); print('08 進場過渡格',len(mids(s)),'退場過渡格',len(mids(s2)))
    pg=op('10-filter-drawer'); s=sample(pg,'#drawer',600,lambda:pg.click('#open')); print('10 頂端位置格數',len(set(x[5] for x in s)))
    pg=op('11-article-card',reduced_motion='reduce'); pg.hover('.card'); pg.wait_for_timeout(300); print('11 減少動態下 hover 的 scale',pg.evaluate("getComputedStyle(document.querySelector('.cover')).scale"))
    pg=op('12-tag-filter'); pg.click('#ai'); pg.wait_for_timeout(50); pg.click('#all'); pg.wait_for_timeout(4500); print('12 反向後可見',pg.evaluate("[...grid.children].filter(e=>!e.hidden).length"),'/ 60')
    pg=op('12-tag-filter'); pg.click('#ai'); pg.wait_for_timeout(500); s=pg.evaluate("()=>{const t=performance.now();document.querySelector('#all').click();const it=[...grid.children].filter(e=>e.getAnimations().length);return Promise.all(it.map(e=>e.getAnimations()[0].finished)).then(()=>Math.round(performance.now()-t))}"); print('12 全部出現要',s,'ms')
    b.close()
