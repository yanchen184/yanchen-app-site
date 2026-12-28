"""逐幀量手臂：從畫面實際畫出來的像素量袖子寬度，從中心線量長度，檢查手掌有沒有接在袖口。
用法：python arm.py [角色,角色] [--limit 0.1]    超過容許範圍就列出來並以 1 結束。"""
import argparse
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from export import serve  # noqa: E402

# 只畫袖子（關掉其他部件），在中心線的法線方向取樣不透明的長度；手肘彎曲區與肩膀不量。
# 前臂用畫在圍巾前面的那一段網格量，折起來時才不會量到疊在底下的上臂；這時上臂被蓋住，不量。
# 前臂朝鏡頭伸出時畫面上會變短（reach 小於 1），長度先還原再比，最短的比例另外印出來
JS = '''(clip)=>{const {rig,actor,film}=MASCOT,gl=rig.gl,c=gl.canvas,rows=[];const n=film.begin({action:clip});
const px=new Uint8Array(c.width*c.height*4);
for(let f=0;f<n;f++){film.next(false);for(const side of ['L','R']){
 const part=(m,role)=>m.limb===side&&m.role===role&&!m.fold,pose=actor.st.arm[side],{limb}=rig.data;
 const shoot=(role)=>{rig.draw(actor.st,(m)=>part(m,role));gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,px)};
 const v=rig.view(),F=rig.limbFrame(side,rig.meshes.find(m=>m.name==='arm_'+side).z0,actor.st);
 const at=(p)=>{const x=Math.round(p[0]*v.s+v.ox),y=c.height-1-Math.round(p[1]*v.s+v.oy);return x<0||y<0||x>=c.width||y>=c.height?0:px[(y*c.width+x)*4+3]};
 const wide=(s)=>{let w=0;for(let d=-70;d<=70;d+=.5)if(at(F.sleeve(s,d,true))>127)w+=.5;return w};
 let len=0,p=F.sleeve(0,0);for(let s=3;s<=rig.data.limb.length;s+=3){const q=F.sleeve(s,0);len+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q}
 rig.draw(actor.st,(m)=>m.limb===side&&(m.hand||part(m,'sleeve')));gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,px);
 const holes=[];for(let s=-6;s<=16;s+=1)for(const d of [-12,0,12])if(at(F.hand(s,d))<128)holes.push([s,d]);
 const cuff=F.sleeve(rig.data.limb.length,0),hand=F.hand(0,0);
 len+=(1-pose.reach)*(limb.length-limb.elbow-limb.arc);
 const folded=Math.abs(actor.st.arm[side].bend)>1.4;
 const shown=rig.visible(actor.st).filter(m=>m.hand&&m.side===side).length;
 shoot(rig.visible(actor.st).some(m=>part(m,'front'))?'front':'sleeve');const fore=wide(225),cuffWide=wide(270);shoot('sleeve');
 rows.push({f,side,fore,cuff:cuffWide,up:folded?null:wide(90),len,reach:pose.reach,gap:Math.hypot(cuff[0]-hand[0],cuff[1]-hand[1]),shown,holes})}}
return rows}'''


def measure(url: str, clip: str) -> tuple[str, list]:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=d3d11'] if sys.platform == 'win32' else [])
        g = b.new_page()
        g.goto(url)
        g.wait_for_function('document.title==="ready"', timeout=15000, polling=100)
        rows = g.evaluate(JS, clip)
        b.close()
    return clip, rows


def main() -> None:
    sys.stdout.reconfigure(encoding='utf8')
    ap = argparse.ArgumentParser()
    ap.add_argument('skins', nargs='?', default='yanchen,mint')
    ap.add_argument('--limit', type=float, default=.1)
    a = ap.parse_args()
    port, bad = serve(), 0
    for skin in a.skins.split(','):
        url = f'http://127.0.0.1:{port}/2d/index.html?film=1&skin={skin}&w=432&h=540'
        clips = 'idle wave walk point jump nod shake think clap thumb'.split()
        with ThreadPoolExecutor(5) as ex:
            got = dict(ex.map(lambda c: measure(url, c), clips))
        ref = got['idle'][0]
        print(f"{skin}　基準（垂手第 0 幀）：上臂 {ref['up']}　前臂 {ref['fore']}　袖口 {ref['cuff']}　長度 {ref['len']:.0f}")
        for clip, rows in got.items():
            out, wrong = [], []
            for key in ('up', 'fore', 'cuff', 'len'):
                v = [r[key] for r in rows if r[key] is not None]
                out.append(f'{key} {min(v):.0f}～{max(v):.0f}')
                wrong += [(r['f'], r['side'], key, round(r[key], 1)) for r in rows if r[key] is not None and abs(r[key] / ref[key] - 1) > a.limit]
            wrong += [(r['f'], r['side'], '手腕破洞', r['holes']) for r in rows if r['holes']]
            wrong += [(r['f'], r['side'], '手掌', r['shown']) for r in rows if r['shown'] != 1 or r['gap'] > 1]
            bad += len(wrong)
            out.append(f"前臂最短 {min(r['reach'] for r in rows):.2f}")
            print(f"  {clip:6s} {len(rows) // 2:3d} 幀　{'　'.join(out)}　超出 {len(wrong)}", wrong[:6] or '')
    raise SystemExit(1 if bad else 0)


if __name__ == '__main__':
    main()
