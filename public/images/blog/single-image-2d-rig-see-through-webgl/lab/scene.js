// 場景：分層背景隨風擺動，跟著側轉做視差；前景有落葉。MIT License.
const VERT = `attribute vec2 p;varying vec2 v;uniform vec4 box;uniform vec4 bend;uniform float t;
void main(){v=p;vec2 a=p-bend.xy;float d=dot(a,a);
float s=sin(t*1.3+p.y*2.1+bend.w)*.6+sin(t*2.3+p.x*3.7+bend.w)*.4;
vec2 q=p+vec2(s,s*.55)*d*bend.z;vec2 c=box.xy+q*box.zw;gl_Position=vec4(c*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`;
const FRAG = `precision mediump float;varying vec2 v;uniform sampler2D i;void main(){gl_FragColor=texture2D(i,v);}`;
const N = 14;

const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(`圖片載入失敗：${src}`)); i.src = src; });

export async function createScene(back, front, base, { calm = 1 } = {}) {
  const spec = await (await fetch(`${base}scene.json`)).json();
  const gl = back.getContext('webgl', { alpha: false });
  const id = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(id, s);
  }
  gl.linkProgram(id); gl.useProgram(id);
  const u = Object.fromEntries(['box', 'bend', 't'].map((n) => [n, gl.getUniformLocation(id, n)]));
  const pts = [], tri = [];
  for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) pts.push(x / N, y / N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = y * (N + 1) + x; tri.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tri), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(id, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const layers = await Promise.all(spec.layers.map(async (l) => {
    const img = await load(base + l.src), tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return { ...l, tex, ratio: img.height / img.width };
  }));
  const leafImg = await load(base + spec.leaf.src), g = front.getContext('2d'), cell = leafImg.width / spec.leaf.count;
  const leaves = Array.from({ length: Math.round(spec.leaf.many * calm) }, (_, i) => ({ x: Math.random(), y: Math.random() * 1.2 - 0.1, s: 0.03 + (i % 4) * 0.011, v: 0.055 + Math.random() * 0.05, k: i % spec.leaf.count, o: Math.random() * 7 }));

  let t = 0, gust = 0;
  const draw = (dt, yaw, sway) => {
    t += dt * calm * (1 + gust); gust *= Math.exp(-dt * 1.6);
    const W = back.width, H = back.height;
    gl.viewport(0, 0, W, H);
    for (const l of layers) {
      const w = l.w * (l.cover ? Math.max(1, H / W / l.ratio) : 1), h = w * l.ratio * W / H;
      const shift = yaw * l.depth * 0.16 + sway * l.depth * 0.006;
      const x = l.x - (w - l.w) / 2 + shift, y = l.bottom !== undefined ? l.bottom - h : l.y;
      const flip = l.flip ? -1 : 1;
      gl.uniform4f(u.box, flip < 0 ? x + w : x, y, w * flip, h);
      gl.uniform4f(u.bend, l.root[0], l.root[1], l.sway * (1 + gust * 1.2), l.x * 9);
      gl.uniform1f(u.t, t);
      gl.bindTexture(gl.TEXTURE_2D, l.tex);
      gl.drawElements(gl.TRIANGLES, tri.length, gl.UNSIGNED_SHORT, 0);
    }
    g.clearRect(0, 0, front.width, front.height);
    for (const f of leaves) {
      f.y += f.v * dt * (1 + gust); f.x -= (0.018 + Math.sin(t * 1.1 + f.o) * 0.03) * dt * (1 + gust * 3);
      if (f.y > 1.08) { f.y = -0.08; f.x = Math.random() * 1.2; }
      const size = f.s * W * 1.5;
      g.save(); g.translate((f.x + yaw * 0.25) * W, f.y * H); g.rotate(Math.sin(t * 1.4 + f.o) * 0.9 + f.o); g.scale(1, 0.55 + 0.45 * Math.cos(t * 1.9 + f.o));
      g.drawImage(leafImg, f.k * cell, 0, cell, leafImg.height, -size / 2, -size / 2, size, size); g.restore();
    }
  };
  return { draw, blow: (v) => { gust = Math.min(2.5, gust + v); } };
}
