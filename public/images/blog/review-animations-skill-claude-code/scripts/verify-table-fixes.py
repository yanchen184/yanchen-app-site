"""文中表格的四個修法，各做成最小頁面量一次"""
from playwright.sync_api import sync_playwright
H='''<style>
#t{transition:opacity 150ms}#t.out{opacity:0}
#m{transition:opacity 150ms}#m.closing{opacity:0}
#g{display:grid;grid-template-rows:0fr;transition:grid-template-rows 200ms}#g.open{grid-template-rows:1fr}#g>div{overflow:hidden}
</style><div id=t>通知</div><div id=m>選單</div><div id=g><div><p>答案</p></div></div><div id=l></div><script>
let last=1;function closeToast(){t.classList.add('out');t.addEventListener('transitionend',()=>t.remove(),{once:true})}
function closeMenu(){m.classList.add('closing');m.addEventListener('transitionend',()=>{m.hidden=true},{once:true})}
l.innerHTML='<i>x</i>'.repeat(60);const run=new Map();
function show(e,on){run.get(e)?.cancel();e.hidden=false;const a=e.animate({opacity:on?[0,1]:[1,0]},{duration:200});run.set(e,a);a.onfinish=()=>{e.hidden=!on}}
</script>'''
S="""([act,read])=>new Promise(d=>{const o=[];eval(act);const t0=performance.now();const f=()=>{o.push(eval(read));performance.now()-t0<400?requestAnimationFrame(f):d(o)};requestAnimationFrame(f)})"""
with sync_playwright() as p:
    for eng in('chromium','firefox','webkit'):
        b=getattr(p,eng).launch(); pg=b.new_page(); pg.set_content(H); pg.wait_for_timeout(100)
        a=[float(x) for x in pg.evaluate(S,['closeToast()',"document.querySelector('#t')?getComputedStyle(t).opacity:-1"]) if float(x)>=0]
        m=pg.evaluate(S,['closeMenu()',"m.hidden?-1:+getComputedStyle(m).opacity"]); g=pg.evaluate(S,["g.classList.add('open')","g.offsetHeight"])
        v=pg.evaluate("""()=>new Promise(d=>{const E=[...l.children];E.slice(20).forEach(e=>show(e,false));setTimeout(()=>{E.forEach(e=>show(e,true))},100);setTimeout(()=>d(E.filter(e=>!e.hidden).length),700)})""")
        print(eng,'通知移除前最後透明度',round(a[-1],2),'｜選單退場中間格',sum(0<x<1 for x in m),'最後 hidden',m[-1]==-1,'｜展開高度不同值',len(set(g)),'｜反向後可見',v,'/ 60'); b.close()
