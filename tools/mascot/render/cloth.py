"""逐幀量裙子與長髮。用法：python cloth.py <角色,角色…> [動作,動作…]

裙子：大腿有沒有露在裙子外面。長髮：髮根有沒有離開頭。兩者都量網格的邊長變化，以及三角形有沒有翻面。
動作另外包含拖曳四個方向 look 與朝左走跑 walkL、runL。有任何一項超標就回傳 1。"""
import functools
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import export  # noqa: E402

BARE, LOOSE, STRETCH, FLIPS = 12, 2, 2.2, 0            # 露出的像素（504 寬）、離開頭的髮根點數、邊長倍率、翻面的三角形
JOBS = 4
MEASURE = """async ([name, way, look]) => {
  const { actor, rig, ACTS } = MASCOT, gl = rig.gl, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, px = new Uint8Array(W * H * 4);
  const shot = (only) => { rig.draw(actor.st, only); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px.slice(); };
  const { s, ox, oy } = rig.view(), at = (x, y) => (H - 1 - Math.round(y * s + oy)) * W + Math.round(x * s + ox);
  const cloth = rig.meshes.filter((m) => m.skirt || m.hang), rest = new Map(), bones = Object.fromEntries(rig.data.bones.map((b, i) => [b.name, i]));
  const spans = (m) => { const o = m.out, t = m.tris, e = []; for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 3; k++) { const a = t[i + k] * 2, b = t[i + (k + 1) % 3] * 2; e.push(Math.hypot(o[a] - o[b], o[a + 1] - o[b + 1])); } return e; };
  const turns = (m) => { const o = m.out, t = m.tris, e = []; for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [t[i] * 2, t[i + 1] * 2, t[i + 2] * 2]; e.push((o[b] - o[a]) * (o[c + 1] - o[a + 1]) - (o[b + 1] - o[a + 1]) * (o[c] - o[a])); } return e; };
  const n = Math.round(ACTS[name].dur * 30), out = { bare: [0, 0], loose: [0, 0], stretch: [1, 0], flips: [0, 0] }, worst = (k, v, i) => { if (v > out[k][0]) out[k] = [v, i]; };
  actor.play('idle'); actor.pose(0, 1 / 30); rig.draw(actor.st);
  for (const m of cloth) rest.set(m, { e: spans(m), t: turns(m) });
  actor.play(name, { facing: way });
  for (let i = 0; i < n; i++) {
    if (look) { const a = Math.floor(i / n * 4) * Math.PI / 2; actor.look(Math.cos(a), Math.sin(a)); }
    actor.pose(i / 30, 1 / 30); rig.draw(actor.st);
    for (const m of cloth) {
      const r = rest.get(m), mirror = m.skirt && actor.st.mirror ? -1 : 1;
      worst('stretch', Math.max(...spans(m).map((v, k) => (r.e[k] < 4 ? 1 : v / r.e[k]))), i);
      worst('flips', turns(m).filter((v, k) => Math.abs(r.t[k]) > 2 && v * r.t[k] * mirror < 0).length, i);
    }
    if (rig.data.skirt) {
      const side = actor.st.show.side, legs = shot((m) => /^(leg|side)_/.test(m.name)), over = shot((m) => m.skirt || m.name === 'torso' || m.limb), pins = rig.joints(), flip = (x) => (actor.st.mirror ? 2 * rig.data.turn.body.x - x : x);
      let bare = 0; const seen = new Set();
      for (const b of side ? ['sthigh_N', 'sthigh_F'] : ['thigh_L', 'thigh_R']) {
        const [x, y] = pins[bones[b]];
        for (let dx = -100; dx <= 100; dx += 2) for (let dy = -100; dy <= 100; dy += 2) if (Math.hypot(dx, dy) <= 90) { const k = at(flip(x) + dx, y + dy); if (!seen.has(k) && legs[k * 4 + 3] > 128 && over[k * 4 + 3] < 100) { seen.add(k); bare++; } }
      }
      worst('bare', bare, i);
    }
    const hair = cloth.filter((m) => m.hang);
    if (hair.length) {
      const head = shot((m) => m.part === 'head' && !m.hang); let loose = 0;
      for (const m of hair) { const top = Math.min(...m.xy.filter((_, k) => k % 2)); for (let k = 0; k < m.xy.length; k += 2) if (m.xy[k + 1] === top) { const q = at(m.out[k], m.out[k + 1] + 14); if (head[q * 4 + 3] < 128) loose++; } }
      worst('loose', loose, i);
    }
  }
  actor.look(0, 0, false);
  return out;
}"""


def measure(url: str, jobs: list) -> list:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=d3d11'] if sys.platform == 'win32' else [])
        g = b.new_page()
        g.goto(url)
        g.wait_for_function('document.title==="ready"', timeout=15000, polling=100)
        found = [(label, g.evaluate(MEASURE, spec)) for label, spec in jobs]
        b.close()
    return found


def main() -> int:
    sys.stdout.reconfigure(encoding='utf8')
    names = sys.argv[2].split(',') if len(sys.argv) > 2 else export.actions()
    jobs = [(n, [n, 1, False]) for n in names]
    if len(sys.argv) < 3:
        jobs += [('look', ['idle', 1, True]), ('walkL', ['walk', -1, False]), ('runL', ['run', -1, False])]
    bad, port = 0, export.serve()
    for skin in sys.argv[1].split(','):
        url = f'http://127.0.0.1:{port}/2d/index.html?film=1&skin={skin}&w=252&h=315'
        with ThreadPoolExecutor(JOBS) as pool:
            rows = [r for part in pool.map(functools.partial(measure, url), [jobs[k::JOBS] for k in range(JOBS)]) for r in part]
        print(f'{skin}\n動作       大腿露出  髮根離頭  最大拉伸  翻面   （括號是第幾格）')
        for label, r in sorted(rows, key=lambda q: [j[0] for j in jobs].index(q[0])):
            fail = r['bare'][0] > BARE or r['loose'][0] > LOOSE or r['stretch'][0] > STRETCH or r['flips'][0] > FLIPS
            bad += fail
            print(f"{'✗' if fail else '✓'} {label:9s}", *(f"{r[k][0]:6.2f}({r[k][1]})" if k == 'stretch' else f"{r[k][0]:5d}({r[k][1]})" for k in ('bare', 'loose', 'stretch', 'flips')))
    print('不合格', bad)
    return bad > 0


if __name__ == '__main__':
    sys.exit(main())
