"""一句需求 → 單檔 Canvas 動畫 → 逐格渲染 MP4 → 模型看抽格自審 → 修一輪再渲染。
用法：python motion.py <代號> "<需求>"   需要：Claude Code CLI、Playwright(chromium)、ffmpeg"""
import sys,subprocess,os,json,time,base64,re
from pathlib import Path
from playwright.sync_api import sync_playwright
CONTRACT='''Hard contract (a headless renderer depends on it):
- ONE self-contained HTML file, no external requests, system fonts ("Microsoft JhengHei" for CJK).
- A single <canvas id="stage" width="1080" height="1920">, CSS-scaled to fit the viewport.
- window.DURATION in seconds (6-9) and window.renderFrame(t) that draws the frame PURELY from t. Seeded PRNG created once; no Math.random() at draw time, no accumulated state.
- Autoplay loop in a normal browser unless window.__CAPTURE__ is true.
- All text inside 80px margins, never clipped or overlapping. Any grain must be static, not per-frame.
Output ONLY the HTML starting with <!DOCTYPE html>.'''
env={k:v for k,v in os.environ.items() if not k.startswith('CLAUDE')}
def claude(prompt,inp='',tools='',cwd='.'):
    t=time.time(); r=subprocess.run(['claude','-p',prompt,'--setting-sources','project','--strict-mcp-config','--tools',tools,*(['--allowedTools',tools] if tools else []),'--model','opus','--output-format','json','--no-session-persistence'],input=inp,capture_output=True,text=True,encoding='utf-8',env=env,cwd=cwd,timeout=900)
    d=json.loads(r.stdout); d=d[-1] if isinstance(d,list) else d
    return d['result'],round(time.time()-t,1),d.get('total_cost_usd',0)
def html(s): return s[s.index('<!DOCTYPE'):s.rindex('</html>')+7]
def render(src,out,fps=30):
    t=time.time()
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--disable-gpu']); g=b.new_page(viewport=dict(width=1080,height=1920)); err=[]
        g.on('pageerror',lambda e:err.append(str(e))); g.add_init_script('window.__CAPTURE__=true'); g.goto(Path(src).resolve().as_uri()); g.wait_for_function("typeof renderFrame==='function'")
        n=round(g.evaluate('window.DURATION')*fps); shot=lambda i:base64.b64decode(g.evaluate("t=>{renderFrame(t);return document.getElementById('stage').toDataURL('image/jpeg',.95)}",i/fps).split(',')[1])
        a=shot(n//2); shot(n-1); pure=a==shot(n//2)
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(fps),'-i','-','-c:v','libx264','-threads','6','-pix_fmt','yuv420p','-crf','20','-movflags','+faststart',out],stdin=subprocess.PIPE)
        for i in range(n): ff.stdin.write(shot(i))
        ff.stdin.close(); ff.wait(); b.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',out,'-vf',f"select='not(mod(n\\,{max(1,n//8)}))',scale=360:-1,tile=4x2",'-frames:v','1','-q:v','3',out[:-4]+'-sheet.jpg'])
    return dict(frames=n,render_sec=round(time.time()-t,1),mb=round(os.path.getsize(out)/1e6,2),pure=pure,errors=err)
if __name__=='__main__':
    k,brief=sys.argv[1:3]; R=dict(brief=brief); c=0
    s,t,u=claude(f'You are a senior motion designer who writes code. Make a 1080x1920 vertical motion graphic for this brief:\n\nBRIEF: {brief}\n\n{CONTRACT}'); Path(f'{k}-v1.html').write_text(html(s),encoding='utf8'); R['gen']=dict(sec=t,usd=u); R['v1']=render(f'{k}-v1.html',f'{k}-v1.mp4')
    rv,t,u=claude(f'用 Read 打開 {k}-v1-sheet.jpg（8 個時間點的抽格，由左到右、由上到下）。需求是：{brief}\n檢查：文字被裁切、重疊、出界、讀不清楚、資訊錯誤、結尾畫面不完整。只輸出 JSON：{{"issues":["具體問題，指出第幾格與哪個元素"]}}，沒問題就空陣列。',tools='Read'); iss=json.loads(re.search(r'\{.*\}',rv,re.S).group())['issues']; R['review']=dict(sec=t,usd=u,issues=iss)
    if iss:
        s,t,u=claude('Fix ONLY the listed issues in the HTML given on stdin. Keep the same contract.\n'+CONTRACT+'\nISSUES:\n- '+'\n- '.join(iss),inp=Path(f'{k}-v1.html').read_text(encoding='utf8')); Path(f'{k}-v2.html').write_text(html(s),encoding='utf8'); R['fix']=dict(sec=t,usd=u); R['v2']=render(f'{k}-v2.html',f'{k}-v2.mp4')
    Path(f'{k}.json').write_text(json.dumps(R,ensure_ascii=False,indent=1),encoding='utf8'); print(json.dumps(R,ensure_ascii=False)[:1500])
