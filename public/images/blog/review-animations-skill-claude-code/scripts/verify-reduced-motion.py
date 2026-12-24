"""減少動態規則的修法驗證：同一個元素把 margin 從 0 改成 200px，看畫面經過幾個中間值"""
from playwright.sync_api import sync_playwright
OLD='@media (prefers-reduced-motion: reduce){*,*::before,*::after{transition-duration:150ms !important}}'
NEW='@media (prefers-reduced-motion: reduce){*,*::before,*::after{transition-property:opacity,color,background-color,border-color !important;transition-duration:150ms !important}}'
W="""()=>new Promise(d=>{const e=document.querySelector('h1'),o=new Set(),c=new Set();e.style.marginLeft='200px';e.style.color='rgb(255, 0, 0)';const t=performance.now();const f=()=>{o.add(getComputedStyle(e).marginLeft);c.add(getComputedStyle(e).color);performance.now()-t<250?requestAnimationFrame(f):d([o.size,c.size])};requestAnimationFrame(f)})"""
with sync_playwright() as p:
    for eng in('chromium','firefox','webkit'):
        b=getattr(p,eng).launch()
        for n,css in(('沒有規則',''),('原本的規則',OLD),('限定屬性',NEW)):
            pg=b.new_context(reduced_motion='reduce').new_page(); pg.set_content(f'<style>h1{{margin-left:0;color:rgb(0,0,0)}}{css}</style><h1>標題</h1>'); pg.wait_for_timeout(200); print(eng,n,'位移出現幾個值、顏色出現幾個值',pg.evaluate(W))
        b.close()
