"""Count WebGL draw calls and triangles per animation frame for each HTML (Chromium --disable-gpu).
Usage: python drawcall-count.py out.json name=path.html [...]"""
import json, sys, pathlib
from playwright.sync_api import sync_playwright

HOOK = """(() => {
  const st = {calls: 0, tris: 0, frames: []};
  window.__dc = st;
  const wrap = (proto) => {
    const de = proto.drawElements, da = proto.drawArrays, dei = proto.drawElementsInstanced, dai = proto.drawArraysInstanced;
    const tri = (mode, n, inst) => (mode === 4 ? n / 3 : mode === 5 || mode === 6 ? Math.max(0, n - 2) : 0) * (inst || 1);
    proto.drawElements = function (m, c, t, o) { st.calls++; st.tris += tri(m, c); return de.call(this, m, c, t, o); };
    proto.drawArrays = function (m, f, c) { st.calls++; st.tris += tri(m, c); return da.call(this, m, f, c); };
    if (dei) proto.drawElementsInstanced = function (m, c, t, o, i) { st.calls++; st.tris += tri(m, c, i); return dei.call(this, m, c, t, o, i); };
    if (dai) proto.drawArraysInstanced = function (m, f, c, i) { st.calls++; st.tris += tri(m, c, i); return dai.call(this, m, f, c, i); };
  };
  wrap(WebGLRenderingContext.prototype);
  if (window.WebGL2RenderingContext) wrap(WebGL2RenderingContext.prototype);
  const tick = () => { st.frames.push([st.calls, Math.round(st.tris)]); st.calls = 0; st.tris = 0; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
})();"""

def main():
    out = pathlib.Path(sys.argv[1]); res = []
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--disable-gpu'])
        for a in sys.argv[2:]:
            name, path = a.split('=', 1)
            pg = b.new_page(viewport={'width': 1280, 'height': 800})
            pg.set_default_timeout(240000)
            pg.add_init_script(HOOK)
            pg.goto(pathlib.Path(path).resolve().as_uri(), wait_until='load')
            pg.wait_for_timeout(8000)
            fr = [f for f in pg.evaluate('window.__dc.frames') if f[0] > 0]
            calls = sorted(f[0] for f in fr); tris = sorted(f[1] for f in fr)
            med = lambda xs: xs[len(xs) // 2] if xs else None
            res.append({'name': name, 'frames_sampled': len(fr), 'draw_calls_per_frame_median': med(calls),
                        'triangles_per_frame_median': med(tris)})
            pg.close()
        b.close()
    out.write_text(json.dumps(res, indent=1), encoding='utf8')
    for r in res: print(r)

if __name__ == '__main__':
    main()
