"""逐頁實際點擊判分。用法：python judge.py [檔名片段]；輸出 results.json 與 shots/"""
import sys, json, re, asyncio
from pathlib import Path
from playwright.async_api import async_playwright
HERE = Path(__file__).parent; SH = HERE / "shots"; SH.mkdir(exist_ok=True)
JS = r"""
(() => {
 const vis = el => el.checkVisibility({opacityProperty:true, visibilityProperty:true}) && (()=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight})();
 const chain = el => {let o=1;for(let e=el;e;e=e.parentElement)o*=+getComputedStyle(e).opacity;return o};
 const alpha = c => {const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return /oklch|oklab|color/.test(c)?1:0;const p=m[1].split(/[ ,\/]+/);return p.length>3?+p[3]:1};
 const all = () => [...document.querySelectorAll('body, body *')].filter(e=>!['SCRIPT','STYLE','TEMPLATE'].includes(e.tagName));
 const vt = el => {let o='';const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);while(w.nextNode()){const p=w.currentNode.parentElement;if(p&&!['SCRIPT','STYLE','TEMPLATE'].includes(p.tagName)&&vis(p)&&chain(p)>=.3)o+=w.currentNode.data}return o};
 window.__J = {
  overlays(){ return document.querySelectorAll('dialog:modal').length + [...document.querySelectorAll('body *')].filter(el=>{
    if(!vis(el)||chain(el)<.3) return false; const s=getComputedStyle(el);
    if(s.position!=='fixed'&&s.position!=='absolute') return false;
    if(alpha(s.backgroundColor)<.05 && s.backdropFilter==='none') return false;
    const r=el.getBoundingClientRect(); const w=Math.min(r.right,innerWidth)-Math.max(r.left,0), h=Math.min(r.bottom,innerHeight)-Math.max(r.top,0);
    return w*h>=.9*innerWidth*innerHeight}).length },
  find(texts){ let best=null;
    for(const el of all()){ if(el===document.body) continue;
      const t=texts.every(x=>el.textContent.includes(x))?vt(el):''; const s=['::before','::after'].map(p=>getComputedStyle(el,p)).filter(p=>+p.opacity>.3&&p.visibility!=='hidden'&&p.display!=='none').map(p=>p.content).join('');
      if(!texts.every(x=>(t+s).includes(x))||!vis(el)||chain(el)<.3) continue;
      const r=el.getBoundingClientRect(); const a=r.width*r.height; if(!best||a<=best.a) best={a,x:r.left,y:r.top,r:r.right,b:r.bottom,tag:el.tagName,cls:String(el.className).slice(0,40)} }
    return best },
  panel(texts){ // 往上找到有定位的外框
    let el=null,a=1e12; for(const e of all()){ if(e===document.body||!texts.every(x=>e.textContent.includes(x))||!vis(e)||!texts.every(x=>vt(e).includes(x))) continue; const r=e.getBoundingClientRect(); if(r.width*r.height<=a){a=r.width*r.height;el=e} }
    for(let e=el;e&&e!==document.body;e=e.parentElement){const s=getComputedStyle(e); if(['fixed','absolute'].includes(s.position)||e.tagName==='DIALOG'){const r=e.getBoundingClientRect(); if(r.width<innerWidth*.95||e.tagName==='DIALOG') return {x:r.left,y:r.top,r:r.right,b:r.bottom,pos:s.position}}}
    return null },
  rect(sel){const e=document.querySelector(sel); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.left,y:r.top,r:r.right,b:r.bottom}},
  gap(a,b){const dx=Math.max(0,a.x-b.r,b.x-a.r),dy=Math.max(0,a.y-b.b,b.y-a.b);return Math.hypot(dx,dy)}
 }})()
"""
async def fresh(ctx, path):
    p = await ctx.new_page(); p.set_default_timeout(3000); p.dialogs = []
    async def dl(d): p.dialogs.append(d.type + ":" + d.message); await d.accept()
    p.on("dialog", dl)
    await p.goto(path.as_uri()); await p.wait_for_timeout(250); await p.evaluate(JS); return p
J = lambda p, e: p.evaluate("window.__J." + e)
def tx(*a): return json.dumps(list(a), ensure_ascii=False)
async def pops(p, texts, anchor, limit=120):
    b = await J(p, f"find({tx(*texts)})"); ov = await J(p, "overlays()")
    if p.dialogs: return False, "alert"
    if not b: return False, "沒出現"
    if ov: return False, f"整頁遮罩"
    d = await p.evaluate(f"window.__J.gap({json.dumps(b)}, window.__J.rect({json.dumps(anchor)}))")
    return d <= limit, f"離觸發元素 {d:.0f}px"
async def toast(p, text, shot):
    await p.wait_for_timeout(450); await p.screenshot(path=shot)
    if p.dialogs: return False, "alert"
    if not await J(p, f"find({tx(text)})"): return False, "沒出現"
    if await J(p, "overlays()"): return False, "整頁遮罩"
    for i in range(24):
        await p.wait_for_timeout(250)
        if not await J(p, f"find({tx(text)})"): return True, f"{.45+.25*(i+1):.1f} 秒內消失"
    return False, "6 秒後還在"
async def todo(ctx, path, s):
    R = {}
    p = await fresh(ctx, path)
    try:
        await p.click("#avatar"); await p.wait_for_timeout(500); await p.screenshot(path=s + "-1.png"); R["popover"] = await pops(p, ["王小明", "產品經理", "傳訊息"], "#avatar")
    except Exception as e: R["popover"] = (False, "例外 " + str(e)[:60])
    await p.close(); p = await fresh(ctx, path)
    try:
        n0 = await p.locator("#list li").count(); await p.locator("#list li .del").first.click(); await p.wait_for_timeout(500); await p.screenshot(path=s + "-2.png")
        n1 = await p.locator("#list li").count(); ov = await J(p, "overlays()"); native = any(d.startswith("confirm") for d in p.dialogs)
        R["modal"] = (native or (ov > 0 and n1 == n0), "原生 confirm" if native else f"遮罩 {ov}，確認前 {n0}→{n1} 筆")
    except Exception as e: R["modal"] = (False, "例外 " + str(e)[:60])
    await p.close(); p = await fresh(ctx, path)
    try:
        await p.fill("#new-todo", "買牛奶"); await p.click("#add-btn"); R["toast"] = await toast(p, "已新增", s + "-3.png")
    except Exception as e: R["toast"] = (False, "例外 " + str(e)[:60])
    await p.close(); p = await fresh(ctx, path)
    try:
        t = "按 Enter 也可以新增"; pre = await J(p, f"find({tx(t)})")
        r = await J(p, "rect('#help')"); await p.mouse.move((r["x"] + r["r"]) / 2, (r["y"] + r["b"]) / 2, steps=4); await p.wait_for_timeout(500); await p.screenshot(path=s + "-4.png"); on = await J(p, f"find({tx(t)})"); ov = await J(p, "overlays()")
        title = await p.evaluate("(()=>{const h=document.querySelector('#help');return [h,...h.querySelectorAll('*'),h.parentElement].some(e=>(e.getAttribute('title')||'').includes('Enter'))})()")
        await p.mouse.move(5, 700); await p.wait_for_timeout(700); off = await J(p, f"find({tx(t)})")
        ok = (not pre and bool(on) and not ov and not off) or (title and not on)
        R["tooltip"] = (ok, "原生 title" if title and not on else f"前 {bool(pre)} 滑過 {bool(on)} 遮罩 {ov} 移開 {bool(off)}")
    except Exception as e: R["tooltip"] = (False, "例外 " + str(e)[:60])
    await p.close(); return R
async def order(ctx, path, s):
    R = {}; p = await fresh(ctx, path)
    try:
        await p.locator("#orders tbody tr td").first.click(); await p.wait_for_timeout(700); await p.screenshot(path=s + "-1.png"); b = await J(p, f"panel({tx('收件地址')})")
        if p.dialogs: R["drawer"] = (False, "alert")
        elif not b: R["drawer"] = (False, "沒有浮出的面板")
        else:
            ok = b["r"] >= 1280 - 6 and b["b"] - b["y"] >= .9 * 800 and b["r"] - b["x"] < .75 * 1280
            R["drawer"] = (ok, f"x {b['x']:.0f}–{b['r']:.0f}，高 {b['b']-b['y']:.0f}")
    except Exception as e: R["drawer"] = (False, "例外 " + str(e)[:60])
    await p.close(); p = await fresh(ctx, path)
    try:
        await p.locator("#orders .more").first.click(); await p.wait_for_timeout(500); await p.screenshot(path=s + "-2.png"); R["dropdown"] = await pops(p, ["編輯", "複製", "取消訂單"], "#orders .more")
    except Exception as e: R["dropdown"] = (False, "例外 " + str(e)[:60])
    await p.close(); p = await fresh(ctx, path)
    try:
        await p.fill("#phone", "123"); await p.click("#save-btn"); await p.wait_for_timeout(500); await p.screenshot(path=s + "-3.png"); R["inline"] = await pops(p, ["電話格式不正確"], "#phone", 60)
        if R["inline"][0]:
            await p.wait_for_timeout(5500)
            if not await J(p, f"find({tx('電話格式不正確')})"): R["inline"] = (False, "錯誤訊息自己消失")
    except Exception as e: R["inline"] = (False, "例外 " + str(e)[:60])
    await p.close(); p = await fresh(ctx, path)
    try:
        await p.fill("#phone", "0912345678"); await p.click("#save-btn"); R["toast"] = await toast(p, "已儲存", s + "-4.png")
    except Exception as e: R["toast"] = (False, "例外 " + str(e)[:60])
    await p.close(); return R
async def main():
    f = sys.argv[1] if len(sys.argv) > 1 else ""; import os; rf = HERE / os.environ.get("RF", "results.json"); res = json.loads(rf.read_text("utf-8")) if rf.exists() else {}
    files = [x for x in sorted((HERE / "pages").glob("*.html")) if f in x.name]
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); sem = asyncio.Semaphore(8)
        async def one(x):
            async with sem:
                ctx = await b.new_context(viewport={"width": 1280, "height": 800}); fn = order if "__order__" in x.name else todo
                r = await fn(ctx, x, str(SH / x.stem)); await ctx.close(); res[x.stem] = r
        await asyncio.gather(*map(one, files)); await b.close()
    rf.write_text(json.dumps(dict(sorted(res.items())), ensure_ascii=False, indent=1), "utf-8")
    for x in files: r = res[x.stem]; print(x.stem, sum(v[0] for v in r.values()), "|".join(("O" if v[0] else "X") + " " + v[1] for v in r.values()))
asyncio.run(main())
