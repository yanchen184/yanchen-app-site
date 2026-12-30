"""逐幀量腳底：從畫面實際畫出來的像素量最低點，站、坐、趴、睡互相切換的每一格都不能低於地面。
用法：python ground.py [角色,角色] [--contact] [--limit 7]    有任何一格低於地面就列出來並以 1 結束。

--contact 改印爬起來每一格貼著地面的部位、它的 x，以及貼著地時滑動了多少。limit 是骨架單位，桌機畫面上 1px 是 6.9 個單位。
"""
import argparse
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from export import serve  # noqa: E402

# 拎著、飛行、撲的高度由網站的位置決定，探頭是刻意躲到畫面外
AWAY = {'fly', 'drop', 'peek', 'pounce'}
TOUCHING = 12          # 部位最低點離地面多近算貼地，骨架單位
LOW = ['sitdown@.15', 'sitdown@.4', 'sit@1', 'yawn@.9', 'sleep@1', 'seated@1', 'standup@.1', 'standup@.3']

# 只畫地面附近的一條，2 個單位 1 像素
JS = '''async({mode,items,skinActs})=>{const A=await import('/mascot/antics.js'),{ACTS}=await import('/mascot/acts.js'),{rig,actor}=MASCOT,gl=rig.gl,c=gl.canvas;
const X=-700,Y=1100,W=2730,H=400,K=2,GROUND=1242;c.width=W/K;c.height=H/K;rig.setView([X,Y,W,H]);const px=new Uint8Array(c.width*c.height*4);
const cue=(o)=>Object.assign(A.cue,{angle:0,swing:0,lag:0,spin:0,dir:1,woozy:0,lay:0,tuck:0,out:0,wall:1,look:[0,0],seated:false,fall:0},o);
const low=(only)=>{rig.draw(actor.st,only);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,px);
 for(let r=0;r<c.height;r++){let a=1e9,b=-1;for(let x=0;x<c.width;x++)if(px[(r*c.width+x)*4+3]>90){a=Math.min(a,x);b=x}if(b>=0)return {y:Y+(c.height-r)*K,x:[X+a*K,X+b*K]}}return {y:0,x:[0,0]}};
// 部位最低的一點，以及手腕、膝蓋、腳踝的 x。側面的腿依原圖高度分成膝蓋與腳
const parts=()=>{const mir=actor.st.mirror,out={},seen=rig.visible(actor.st);rig.lowest(actor.st);
 const spot=(m,x,y)=>{let k=0,d=1e9;for(let i=0;i<m.xy.length;i+=2){const e=Math.hypot(m.xy[i]-x,m.xy[i+1]-y);if(e<d){d=e;k=i}}return m.out[k]};
 const add=(k,m,ok,x)=>{let y=-1e9;for(let i=1;i<m.out.length;i+=2)if(ok(m.xy[i]))y=Math.max(y,m.out[i]);if(y>(out[k]?.y??-1e9))out[k]={y,x}};
 for(const m of seen){if(m.hand)add(m.name.includes('near')||m.name===`hand_${mir?'R':'L'}_fist`||m.name===`hand_${mir?'R':'L'}_open`?'近手':'遠手',m,()=>true,rig.limbFrame(m.limb,m.z0,actor.st).hand(0,0)[0]);
  const s=/^side_([NF])/.exec(m.name)?.[1];if(s){const n=s==='N'?'近':'遠';add(n+'膝',m,(y)=>y>930&&y<1050,spot(m,s==='N'?628:702,988));add(n+'腳',m,(y)=>y>1090,spot(m,s==='N'?628:702,1118))}
  if(m.limb&&!m.hand&&/(near|far)$/.test(m.name))add(m.name.endsWith('near')?'近前臂':'遠前臂',m,()=>true,rig.limbFrame(m.limb,m.z0,actor.st).sleeve(200,0)[0]);
  if(m.name.startsWith('torso')||m.name==='pelvis')add('身體',m,()=>true,0)}return out};
// 趴下走到第幾秒由網站推進，量測時照實際速度走；down@秒 是先趴到那一秒，up@秒 是從趴平倒著走回來
const lay=(n,t)=>{if(n==='loaf')A.cue.lay=Math.min(A.LAID_AT,t)};
const start=(n,dir)=>{const seated=n==='seated';cue({dir,seated});return seated?'groom':n};
if(mode==='names')return {acts:Object.keys(ACTS),meshes:rig.meshes.map(m=>m.name)};
if(mode==='contact')return items.map(([before,at,name,dir])=>{const rows=[],dt=1/30;start(before,dir);actor.play(before);for(let t=0;t<at;t+=dt)actor.pose(t,dt);actor.play(name,{soft:true});for(let t=0;t<ACTS[name].dur-1e-6;t+=dt){actor.pose(t,dt);rows.push({t,y:low().y,parts:parts()})}return {name:`${before}→${name}`,dir,rows}});
return items.map(([from,at,to,dir])=>{const a=start(from,dir),dt=1/60;actor.play(a);for(let t=0;t<at;t+=dt){lay(a,t);actor.pose(t,dt)}const held=A.cue.lay;cue({dir});const rows=[];
	 if(to==='rise'){for(let l=held,t=at;l>A.STANDING_AT;l-=dt,t+=dt){A.cue.lay=l;actor.pose(t,dt);rows.push(low().y)}actor.play('idle',{soft:true});for(let t=0;t<.6;t+=dt){if(actor.rising)actor.drive(0,0,dir);actor.pose(t,dt);rows.push(low().y)}return {name:`${from}@${at}→起來`,dir,rows}}
 if(to){actor.play(to,{soft:true,facing:dir});}
 const D=to==='loaf'?3:to?Math.min(.75,ACTS[to].dur-.01):ACTS[a].dur-.02;for(let t=0;t<D;t+=dt){lay(to||a,t);if(actor.rising)actor.drive(0,0,dir);actor.pose(t,dt);rows.push(low().y)}
 return {name:to?`${from}@${at}→${to}`:from,dir,rows}})}'''


def run(url: str, arg: dict) -> list | dict:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=d3d11'] if sys.platform == 'win32' else [])
        g = b.new_page()
        g.goto(url)
        g.wait_for_function('document.title==="ready"', timeout=15000, polling=100)
        got = g.evaluate(JS, arg)
        b.close()
    return got


def main() -> None:
    sys.stdout.reconfigure(encoding='utf8')
    ap = argparse.ArgumentParser()
    ap.add_argument('skins', nargs='?', default='yanchen,mint')
    ap.add_argument('--contact', action='store_true')
    ap.add_argument('--limit', type=float, default=7)
    a = ap.parse_args()
    port, bad = serve(), 0
    for skin in a.skins.split(','):
        url = f'http://127.0.0.1:{port}/2d/index.html?film=1&skin={skin}&w=400&h=400'
        if a.contact:
            for r in run(url, {'mode': 'contact', 'items': [[n, at, 'getup', d] for n, at in (('flop', .93), ('caught', 1.48)) for d in (1, -1)]}):
                print(f"{skin} {r['name']} 朝{'右' if r['dir'] > 0 else '左'}")
                was, slip = {}, 0.0
                for f in r['rows']:
                    on = {k: v['x'] for k, v in f['parts'].items() if v['y'] > 1242 - TOUCHING}
                    limbs = {k: x for k, x in on.items() if k != '身體'}
                    moved = max((abs(x - was[k]) for k, x in limbs.items() if k in was), default=0)
                    slip, was = max(slip, moved), limbs
                    bad += not limbs or f['y'] > 1242 + a.limit
                    print(f"  {f['t']:.2f}  最低 {f['y'] - 1242:+.0f}  貼地：{'、'.join(f'{k} {x:.0f}' for k, x in on.items()) or '無'}　這格移動 {moved:.0f}")
                print(f'  貼著地時一格最多移動 {slip:.0f} 單位')
            continue
        names = [n for n in run(url, {'mode': 'names', 'items': []})['acts'] if n not in AWAY]
        jobs = [[n, 0, None, d] for n in [*(n for n in names if n not in ('getup', 'flop', 'caught', 'startle')), 'seated'] for d in (1, -1)]
        jobs += [[s.split('@')[0], float(s.split('@')[1]), n, d] for s in LOW for n in names if n not in ('land', 'flop', 'getup', 'caught', 'startle') for d in (1, -1)]
        jobs += [['idle', 1, n, d] for n in names if n not in ('flop', 'getup', 'caught', 'startle') for d in (1, -1)]
        jobs += [[s, t, n, d] for s, t, n in (('flop', .93, 'getup'), ('caught', 1.48, 'getup'), ('crouch', .9, 'caught'), ('sleep', 1, 'startle'), ('startle', .6, 'gasp'), ('startle', .3, 'held'), ('crouch', .9, 'held'), ('caught', .8, 'held'), ('flop', .5, 'held'), ('getup', .5, 'held'), ('getup', .9, 'held'), ('getup', 1.2, 'held')) for d in (1, -1)]
        jobs += [['loaf', t, n, d] for t in (.3, .75, 1.1, 1.4, 1.8, 2.6) for n in ('rise', 'held') for d in (1, -1)]
        jobs += [['getup', 1.58, n, d] for n in ('groom', 'idle', 'dizzy', 'walk') for d in (1, -1)]
        parts = [jobs[i::10] for i in range(10)]
        with ThreadPoolExecutor(10) as ex:
            rows = [r for got in ex.map(lambda q: run(url, {'mode': 'moves', 'items': q}), parts) for r in got]
        wrong = [(r['name'], r['dir'], i, y - 1242) for r in rows for i, y in enumerate(r['rows']) if y > 1242 + a.limit]
        bad += len(wrong)
        print(f"{skin}　{len(rows)} 段、{sum(len(r['rows']) for r in rows)} 格　最低 {max(y for r in rows for y in r['rows']) - 1242:+.0f}　低於地面 {len(wrong)} 格")
        seen: dict = {}
        for n, d, i, y in wrong:
            seen.setdefault((n, d), []).append((i, round(y)))
        for (n, d), v in sorted(seen.items(), key=lambda q: -max(y for _, y in q[1])):
            print(f"  {n} {'右' if d > 0 else '左'}　{len(v)} 格　最深 {max(y for _, y in v):+d}　第 {v[0][0]}～{v[-1][0]} 格")
    raise SystemExit(1 if bad else 0)


if __name__ == '__main__':
    main()
