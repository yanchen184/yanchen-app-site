import json, math, sys, http.server, threading, functools
from playwright.sync_api import sync_playwright
PORT=0
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory='.')
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),h); PORT=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
LEVELS=[0,50,100,150]; SEEDS=[11,23,37,58,71]
out={}
with sync_playwright() as p:
    errs=[]
    for hs in LEVELS:
        rows=[]
        for sd in SEEDS:
            b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']); pg=b.new_page(viewport={'width':960,'height':540}); pg.on('pageerror',lambda e: errs.append(str(e)))
            pg.goto(f'http://127.0.0.1:{PORT}/hitstop-lab.html?manual&auto&perfect&fx=1&hs={hs}&seed={sd}')
            pg.wait_for_function('window.__lab')
            pg.evaluate('__lab.start()')
            n=0
            while pg.evaluate('__lab.state().state')!='hit' and n<400:
                pg.evaluate('__lab.tick(1000/60)'); n+=1
            assert pg.evaluate('__lab.state().state')=='hit', ('no contact',hs,sd)
            st=pg.evaluate('__lab.state()'); p0=st['ball']; s0=st['screen']
            frames=[]
            for k in range(0,31):
                if k>0: pg.evaluate('__lab.tick(1000/60)')
                st=pg.evaluate('__lab.state()')
                d=math.dist(st['ball'],p0); sd_px=math.dist(st['screen'],s0)
                frames.append({'k':k,'ms':round(k*1000/60,1),'dist':round(d,3),'px':round(sd_px,1),'ts':round(st['timeScale'],3),'cam':st['cam']})
                if sd==23 and k in (0,3,6,9,12):
                    pg.screenshot(path=f'shot_hs{hs}_k{k}.png')
            near=sum(1 for f in frames if f['dist']<1.0)
            t1=next((f['ms'] for f in frames if f['dist']>=1.0),None)
            t5=next((f['ms'] for f in frames if f['dist']>=5.0),None)
            b.close()
            rows.append({'seed':sd,'frames_within_1m':near,'ms_to_1m':t1,'ms_to_5m':t5,'dist_100ms':frames[6]['dist'],'px_100ms':frames[6]['px'],'dist_200ms':frames[12]['dist']})
        out[hs]=rows
        print(hs, json.dumps(rows[0]))
json.dump({'levels':out,'method':'60fps fixed step via __lab.tick, perfect contact, fresh browser per run','errors':errs},open('hitstop_measure.json','w'),indent=1)
print('errors',len(errs), errs[:2])
