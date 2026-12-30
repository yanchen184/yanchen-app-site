"""逐幀量下巴與圍巾的距離：下巴和圍巾上緣在原圖同一點的三個位置，動起來之後沿圍巾的法線差多少。
用法：python neck.py [角色,角色] [--limit 3]    正的是拉開（露縫）、負的是下巴壓進圍巾；超過容許範圍就以 1 結束。
鞠躬時頭在圍巾前面，那幾幀不量。"""
import argparse
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from export import actions, serve  # noqa: E402

JS = '''(clip)=>{const {rig,actor,film}=MASCOT,n=film.begin({action:clip}),rows=[];
const find=(name,x,y)=>{const m=rig.meshes.find(m=>m.name===name),p=m.xy,t=m.tris;for(let i=0;i<t.length;i+=3){const [a,b,c]=[t[i]*2,t[i+1]*2,t[i+2]*2];
 const d=(p[b+1]-p[c+1])*(p[a]-p[c])+(p[c]-p[b])*(p[a+1]-p[c+1]),u=((p[b+1]-p[c+1])*(x-p[c])+(p[c]-p[b])*(y-p[c+1]))/d,v=((p[c+1]-p[a+1])*(x-p[c])+(p[a]-p[c])*(y-p[c+1]))/d;
 if(u>=-1e-6&&v>=-1e-6&&u+v<=1+1e-6)return ()=>{const o=m.out,w=1-u-v;return [0,1].map(k=>u*o[a+k]+v*o[b+k]+w*o[c+k])}}return null};
// 朝左趴下時換上左右相反的圍巾，量畫面上看得到的那一份
const edge=(name,flip)=>[610,661,712].map(x=>{for(let y=512;y>470;y-=2){const a=find('face',x,y),b=find(name,flip?2*rig.data.turn.head.x-x:x,y);if(a&&b)return [a,b]}return null}).filter(Boolean),own=edge('scarf_loop',false),turned=edge('scarf_loop_flip',true);
for(let f=0;f<n;f++){film.next(true);if(actor.st.over){rows.push([]);continue}
 const at=(actor.st.wrap>0.5?turned:own).map(([a,b])=>[a(),b()]),p=at[0][1],q=at[at.length-1][1],w=Math.hypot(q[0]-p[0],q[1]-p[1]);
 rows.push(at.map(([a,b])=>((b[1]-a[1])*(q[0]-p[0])-(b[0]-a[0])*(q[1]-p[1]))/w))}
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
    ap.add_argument('--limit', type=float, default=3)
    a = ap.parse_args()
    port, bad = serve(), 0
    for skin in a.skins.split(','):
        url = f'http://127.0.0.1:{port}/2d/index.html?film=1&skin={skin}&w=216&h=270'
        with ThreadPoolExecutor(5) as ex:
            got = dict(ex.map(lambda c: measure(url, c), actions()))
        for clip, rows in got.items():
            flat = [(v, f) for f, r in enumerate(rows) for v in r]
            (lo, at_lo), (hi, at_hi) = min(flat), max(flat)
            over = max(-lo, hi) > a.limit
            bad += over
            print(f'{skin} {clip:6} {len(rows)} 幀　最多拉開 {hi:+.1f}（第 {at_hi} 幀）　最多壓進 {lo:+.1f}（第 {at_lo} 幀）　{"超出" if over else "通過"}')
    sys.exit(bool(bad))


if __name__ == '__main__':
    main()
