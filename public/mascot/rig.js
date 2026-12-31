// 2D 骨架執行環境：網格蒙皮、側轉視差、彈簧、戳一下的凹陷。沒有外部相依。MIT License.
import { skirtPoint } from './cloth.js';
import { limitArm, limitBones } from './joints.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const VERT = `attribute vec2 p;attribute vec2 uv;varying vec2 v;uniform vec4 view;
void main(){v=uv;gl_Position=vec4((p*view.xy+view.zw)*vec2(1.,-1.),0.,1.);}`;
const FRAG = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform float a;uniform float blush;
void main(){vec4 c=texture2D(t,v);
if(blush>0.){float k=smoothstep(.07,.24,c.r-c.b)*step(.75,c.r)*blush;c.rgb*=mix(vec3(1.),vec3(1.,.72,.72),k);}
gl_FragColor=c*a;}`;
// 圖層投在下面圖層上的軟陰影：九點取樣把輪廓糊開，只畫在已經有顏色的地方
const SHADOW = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform float a;uniform vec2 px;uniform vec3 ink;
void main(){float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture2D(t,v+vec2(float(i),float(j))*px).a;
s*=a/9.;gl_FragColor=vec4(ink*s,s);}`;

const SHADE = [0.36, 0.22, 0.20], LINE = [0.05, 0.04, 0.05];      // 影子與描線的顏色

const compile = (gl, type, src) => {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
};

const loadImage = (src) => new Promise((ok, no) => {
  const i = new Image();
  i.onload = () => i.decode().then(() => ok(i), () => ok(i));
  i.onerror = () => no(new Error(`圖片載入失敗：${src}`));
  i.src = src;
});

/** 單眼眨：先閉上，過半後眼珠收掉、睫毛彎成笑眼 */
const winking = (eye, st) => {
  const k = Math.abs(1 - 2 * st.wink) * st.eyeOpen;
  return st.wink > 0.5 && !eye.drop ? 0 : eye.min + (1 - eye.min) * k;
};

/** 半隱式彈簧，回傳新狀態。 */
const spring = (s, target, k, damp, dt) => {
  const v = (s.v + (target - s.x) * k * dt) * Math.exp(-damp * dt);
  return { x: s.x + v * dt, v };
};

export async function createRig(canvas, base, { atlasName } = {}) {
  const data = await (await fetch(`${base}rig.json`)).json();
  const image = await loadImage(base + (atlasName || data.atlas));
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) throw new Error('這個瀏覽器沒有開 WebGL');

  const program = (frag) => {
    const id = gl.createProgram();
    gl.attachShader(id, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(id, compile(gl, gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(id, 0, 'p');
    gl.bindAttribLocation(id, 1, 'uv');
    gl.linkProgram(id);
    return { id, view: gl.getUniformLocation(id, 'view'), a: gl.getUniformLocation(id, 'a'), px: gl.getUniformLocation(id, 'px'), ink: gl.getUniformLocation(id, 'ink'), blush: gl.getUniformLocation(id, 'blush') };
  };
  const paint = program(FRAG), shade = program(SHADOW);
  gl.enableVertexAttribArray(0);
  gl.enableVertexAttribArray(1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  let texSize = [1, 1];
  const setTexture = (img) => {
    texSize = [img.width, img.height];
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  setTexture(image);

  /** copy 的部件共用另一個部件的網格，只換貼圖位置與範圍 */
  const expand = (m) => {
    if (!m.copy) return m;
    const src = data.meshes.find((o) => o.name === m.copy), [du, dv] = m.shift || [0, 0], { start = -Infinity, end = Infinity } = m, inside = (v) => src.xy[v * 2] >= start && src.xy[v * 2] <= end;
    const tris = src.tris.filter((_, i) => [0, 1, 2].every((k) => inside(src.tris[i - i % 3 + k])));
    return { ...src, ...m, tris, uv: src.uv.map((v, i) => v + (i % 2 ? dv : du)) };
  };
  // 側面朝左時左右手的前後對調：遠側與近側的手臂各補一份另一手的
  const other = { L: 'R', R: 'L' }, NEAR = /^(arm|hand)_([LR])_(far|near)/;
  const depthOf = Object.fromEntries(data.meshes.filter((m) => m.limb && !m.copy || m.name === 'arm_L').map((m) => [m.side, m.z0]));
  const CUFF = 225;                   // 袖口從離肩膀多遠開始
  const bothWays = (m) => {
    // 朝左趴下時衣服與圍巾換成左右相反的那一份，打結的那一側在背上
    const loop = /^scarf_(loop|[LR]_high)$/.test(m.name);
    if (loop || /^(torso|collar|scarf_front)$/.test(m.name)) return [{ ...m, loop, wrap: 'own' }, { ...m, loop, wrap: 'flip', name: `${m.name}_flip`, copy: m.copy || m.name, ...(m.copy && { show: m.show === 'high_L' ? 'high_R' : 'high_L' }) }];
    // 前臂壓在圍巾下面時，只有袖口畫在手掌前面
    if (m.role === 'front') return [m, { ...m, name: `${m.name}_end`, tip: true, start: CUFF }];
    const [, kind, side] = NEAR.exec(m.name) || [];
    if (!side) return [m.hand ? { ...m, hide: m.side === 'R' ? 'right' : [m.hide || [], 'left'].flat() } : m];
    const to = other[side], swap = { ...m, name: m.name.replace(`_${side}_`, `_${to}_`), show: 'left' };
    return [{ ...m, show: 'right' }, kind === 'hand' ? { ...swap, copy: m.copy.replace(`_${side}_`, `_${to}_`) } : { ...swap, limb: to, side: to, z0: depthOf[to], cast: m.cast && [-m.cast[0], m.cast[1], m.cast[2]] }];
  };
  const meshes = data.meshes.flatMap(bothWays).map(expand).map((m) => {
    const uvBuf = gl.createBuffer(), posBuf = gl.createBuffer(), idx = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.uv), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.tris), gl.STATIC_DRAW);
    return { ...m, uvBuf, posBuf, idx, out: new Float32Array(m.xy.length) };
  });

  // 鞠躬時頭在圍巾與胸口前面
  const isHead = (m) => m.part === 'head', atop = (m) => m.role === 'front' || m.role === 'cuff', bowed = [...meshes.filter((m) => !isHead(m) && !m.hand && !atop(m)), ...meshes.filter(isHead), ...meshes.filter((m) => m.hand || atop(m))];
  let [vx, vy, vw, vh] = data.view;
  const mouthY = data.mouth?.y ?? 484, gape = data.mouth?.gape ?? 0.65;
  const pivot = data.turn;            // 頭與身體的側轉中心與半徑
  let world = [], spread = 0;

  /** 手臂的角度收進關節能轉的範圍。asked 留著動作原本要求的角度，量測用 */
  /** 從側面換成正面的動作時（st.leaving 是原本的朝向），接完之前仍照側面的範圍 */
  const facingOf = (st) => ({ side: !!(st.show.side || st.leaving), dir: st.leaving || (st.mirror ? -1 : 1) });
  const settle = (st) => { const view = facingOf(st); st.asked = st.arm; st.arm = { L: limitArm(st.arm.L, 'L', view), R: limitArm(st.arm.R, 'R', view) }; };

  /** 骨頭的區域姿勢 → 世界矩陣 [a,b,c,d,e,f]，角度先收進關節能轉的範圍 */
  const solve = (wanted, st) => {
    const pose = limitBones(wanted, facingOf(st));
    world = [];
    for (const b of data.bones) {
      const q = pose[b.name] || {};
      const r = q.r || 0, sx = q.sx ?? 1, sy = q.sy ?? 1;
      const c = Math.cos(r), s = Math.sin(r);
      const a = c * sx, bb = s * sx, cc = -s * sy, d = c * sy;
      // 繞著骨頭的靜止位置旋轉縮放
      const e = b.x + (q.x || 0) - (a * b.x + cc * b.y);
      const f = b.y + (q.y || 0) - (bb * b.x + d * b.y);
      const m = [a, bb, cc, d, e, f];
      if (b.parent < 0) { world.push(m); continue; }
      const p = world[b.parent];
      world.push([
        p[0] * m[0] + p[2] * m[1], p[1] * m[0] + p[3] * m[1],
        p[0] * m[2] + p[2] * m[3], p[1] * m[2] + p[3] * m[3],
        p[0] * m[4] + p[2] * m[5] + p[4], p[1] * m[4] + p[3] * m[5] + p[5],
      ]);
    }
  };

  const CROWN = 140, CHIN = 513;      // 頭頂與下巴的 y
  const CHIN_LINE = [[0, 6], [-4, 5], [4, 5], [-6, 2], [6, 2]];
  const KNUCKLE = 58;                 // 指根離手腕的距離
  const limb = data.limb, wide = 42, chestBone = data.bones.findIndex((b) => b.name === 'chest'), headBone = data.bones.findIndex((b) => b.name === 'head'), hipsBone = data.bones.findIndex((b) => b.name === 'hips');
  /**
   * 手臂的中心線：上臂直線 → 手肘一段圓弧 → 前臂直線，總長固定。
   * slide 是肩膀的位移，reach 是前臂朝鏡頭伸出時看起來縮短的比例。
   * 角度以右手為準：0 朝下、π/2 往外平伸、π 朝上。回傳 (s, d) → 畫面座標的函式，d 是離中心線的距離。
   */
  const limbFrame = (side, z0, st) => {
    const { up, bend, reach = 1, slide = [0, 0] } = st.arm[side], { shoulder, mirror, length, elbow, arc } = limb, flip = side === 'L' ? -1 : 1;
    const b = world[chestBone], n = Math.hypot(b[0], b[1]) || 1, cr = b[0] / n, sr = b[1] / n;
    const yaw = st.yaw * 0.45 + (st.turn || 0), sx = (side === 'L' ? 2 * mirror - shoulder[0] : shoulder[0]) - pivot.body.x;
    const px = pivot.body.x + sx * Math.cos(yaw) + z0 * Math.sin(yaw), py = shoulder[1];
    const ox = b[0] * px + b[2] * py + b[4], oy = b[1] * px + b[3] * py + b[5];
    const a0 = elbow - arc, span = 2 * arc, k = Math.abs(bend) < 1e-3 ? 1e-3 / span : bend / span, r = 1 / Math.abs(k);
    const center = (s) => {
      const q = clamp(s - a0, 0, span), a = up + k * q, head = Math.min(s, a0), tail = Math.max(s - a0 - span, 0) * reach;
      return [Math.sin(up) * head + (Math.cos(up) - Math.cos(a)) / k + Math.sin(a) * tail, Math.cos(up) * head + (Math.sin(a) - Math.sin(up)) / k + Math.cos(a) * tail, a];
    };
    const place = (u, v) => { const x = u + slide[0], y = v + slide[1]; return [ox + (cr * x * flip - sr * y), oy + (sr * x * flip + cr * y)]; };
    const [wx, wy, wa] = center(length), joint = Math.min(1, Math.abs(bend) / 1.2), palm = 1 - (1 - reach) * 0.6, tuck = Math.max(smooth(1.75, 2.15, up), st.hug || 0);
    return {
      /** 彎的內側等比縮到圓心以內，布料擠在一起但不會翻面；free 是量測用，不縮 */
      sleeve: (along, d, free) => {
        // 手舉過肩時，肩膀往內延伸的那一截會轉到腋下，收短，腋下那一側收進圍巾底下
        const s = along < 0 ? along * (1 - 0.85 * tuck) : along, [x, y, a] = center(s), away = Math.max(a0 - s, s - a0 - span, 0), room = r * 0.96 + away * 1.2;
        // 手肘彎起來時外側頂出肘尖，內側往裡夾
        const near = joint * Math.exp(-(((s - elbow) / 21) ** 2)), inside = d * k > 0;
        const e = free ? d : d * (d < 0 ? 1 - 0.8 * tuck * (1 - smooth(-10, 48, s)) : 1) * (inside ? Math.min(1 - 0.10 * near, room / wide) : 1 + 0.17 * near);
        return place(x + Math.cos(a) * e, y - Math.sin(a) * e);
      },
      hand: (along, d) => {
        const { hand: turn, size = 1, flap = 0 } = st.arm[side], a = wa + turn, q = d * size;
        // 手指往鏡頭這邊彎下來：指根以上的長度縮短
        const s = (along > KNUCKLE ? KNUCKLE + (along - KNUCKLE) * (1 - flap) : along) * palm * size;
        return place(wx + Math.sin(a) * s + Math.cos(a) * q, wy + Math.cos(a) * s - Math.sin(a) * q);
      },
    };
  };

  const deformLimb = (m, st) => {
    const frame = limbFrame(m.limb, m.z0, st), at = m.hand ? frame.hand : frame.sleeve;
    for (let i = 0; i < m.xy.length; i += 2) {
      const [x, y] = at(m.xy[i], m.xy[i + 1]);
      m.out[i] = x + (m.apart ? m.apart[0] * spread : 0);
      m.out[i + 1] = y + (m.apart ? m.apart[1] * spread : 0);
    }
  };

  /** 漫畫符號：位置跟著頭移動，不跟著頭歪 */
  const deformSign = (m, st) => {
    const { x, y, r = 0, k = 1 } = st.signs[m.prop], b = world[headBone], { x: hx, y: hy } = data.bones[headBone];
    const ox = b[0] * hx + b[2] * hy + b[4] + x, oy = b[1] * hx + b[3] * hy + b[5] + y, c = Math.cos(r) * k, s = Math.sin(r) * k;
    for (let i = 0; i < m.xy.length; i += 2) {
      m.out[i] = ox + c * m.xy[i] - s * m.xy[i + 1];
      m.out[i + 1] = oy + s * m.xy[i] + c * m.xy[i + 1];
    }
  };

  /** 裙子：依 actor 給的張開角度擺放，跟著骨盆 */
  const deformSkirt = (m, st) => {
    const b = world[hipsBone];
    for (let i = 0; i < m.xy.length; i += 2) {
      const [x, y] = skirtPoint(st.skirt, m.xy[i], m.xy[i + 1]), X = b[0] * x + b[2] * y + b[4];
      m.out[i] = (st.mirror ? 2 * pivot.body.x - X : X) + (m.apart ? m.apart[0] * spread : 0);
      m.out[i + 1] = b[1] * x + b[3] * y + b[5] + (m.apart ? m.apart[1] * spread : 0);
    }
  };

  /** 正面低頭：頭往前往下蓋過領口，頭頂拉長放寬，五官往下巴擠、收窄，橫線的兩側往上彎 */
  const tipped = (dx, y, k) => {
    const u = clamp((y - CROWN) / (CHIN - CROWN), 0, 1), side = Math.min(1, Math.abs(dx) / 160) ** 2;
    return [dx * (1 + k * (0.07 - 0.25 * u * u)), y + k * ((CHIN - CROWN) * 0.72 * u * (1 - u) + 112 - 46 * u * side)];
  };

  /** 側面腿朝左：沿身體中線翻面，身體轉到任何角度都對得上 */
  const mirrored = (X, Y) => {
    const [a, b, c, d, e, f] = world[0], n = Math.hypot(c, d), ux = c / n, uy = d / n, dx = X - (a * pivot.body.x + e), dy = Y - (b * pivot.body.x + f), along = 2 * (dx * ux + dy * uy);
    return [X - 2 * dx + along * ux, Y - 2 * dy + along * uy];
  };

  const YOKE = 96;                    // 上衣最上緣的兩側平常藏在圍巾與袖子後面；趴下時收到離中線這麼遠
  const deform = (m, st) => {
    if (m.limb) { deformLimb(m, st); return; }
    if (m.prop) { deformSign(m, st); return; }
    if (m.skirt) { deformSkirt(m, st); return; }
    const { xy, z, bones, w, out } = m, flip = st.mirror && m.show === 'side';
    const T = m.part === 'head' ? pivot.head : pivot.body;
    const yaw = m.part === 'head' ? st.yaw : st.yaw * 0.45 + (st.turn || 0);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), sp = Math.sin(st.pitch);
    // 跟著頭轉的程度：頭是 1，圍巾上緣依頭骨的權重
    // 長髮：低頭時髮根跟著頭往下，背後那片的髮尾留在背上；越往下越跟著身體轉
    const { hang } = m, sunk = hang && st.crown ? tipped(hang.x - T.x, hang.root, st.crown) : null, low = st.yaw * 0.45 + (st.turn || 0);
    const byHead = (i) => (m.part === 'head' ? 1 : (bones[i * 2] === headBone ? w[i] : 0) + (bones[i * 2 + 1] === headBone ? 1 - w[i] : 0));
    const yoke = m.wrap && (m.copy || m.name) === 'torso' ? smooth(0, 0.3, st.hug || 0) : 0;
    for (let i = 0, n = z.length; i < n; i++) {
      let x = m.wrap === 'flip' ? 2 * pivot.head.x - xy[i * 2] : xy[i * 2], y = xy[i * 2 + 1];
      if (yoke) x -= (x - T.x - clamp(x - T.x, -YOKE, YOKE)) * yoke * (1 - smooth(566, 590, y));
      // 眼睛開合：往眼睛中線壓
      if (m.eye) y = m.eye.y + (y - m.eye.y) * (x > T.x && st.wink ? winking(m.eye, st) : m.eye.min + (1 - m.eye.min) * st.eyeOpen);
      if (m.eye && m.eye.drop) y += st.show.happy * m.eye.drop;
      // 眉毛內側往下是生氣，往上是驚訝或想睡
      if (m.name === 'brow') y += (st.brow || 0) * (0.7 - Math.abs(x - T.x) / 100) * 52;
      // 嘴巴從上緣往下撐開，gape 為 -1.5 時幾乎閉上
      if (m.name === 'mouth_open' && st.gape) { x = T.x + 7 + (x - T.x - 7) * (st.gapeX ?? 1); y = 476 + (y - 476) * (1 + st.gape * gape); }
      if (m.name === 'mouth') y = mouthY + (y - mouthY) * (st.mouthY ?? 1);   // 嘴角上下翻
      if (m.look) { x += st.lookX * m.look; y += st.lookY * m.look; }
      const down = hang ? clamp((y - hang.root) / (hang.tip - hang.root), 0, 1) : 0;
      if (sunk) {
        if (hang.back) x += (sunk[0] - hang.x + T.x) * (1 - down);
        y += (sunk[1] - hang.root) * (hang.back ? 1 - down : 1);
      } else if (st.crown && m.part === 'head') {
        if (m.name === 'hair_back') y -= Math.max(0, y - 440) * 0.65 * Math.min(1, st.crown * 12);      // 後面的頭髮收到下巴後面
        const [dx, dy] = tipped(x - T.x, y, st.crown);
        x = T.x + dx; y = dy;
      }
      // 側轉：把每個頂點當成立體上的一點繞垂直軸轉
      const h = hang ? 1 - down : byHead(i), own = !hang && (m.part === 'head' || !h), turn = own ? 0 : hang ? low + (st.yaw - low) * h : yaw + (st.yaw - yaw) * h * 0.5;
      x = T.x + (x - T.x) * (own ? cy : Math.cos(turn)) + z[i] * (own ? sy : Math.sin(turn));
      y += (m.part === 'head' ? z[i] : hang ? 0 : data.chin) * sp * h;
      // 柔軟的末端：離根部越遠晃越多，而且越晚跟上
      if (m.flow) for (const [key, root, tip] of m.flow) {
        const u = clamp((xy[i * 2 + 1] - root) / (tip - root), 0, 1), f = st.flow && st.flow[key];
        if (u <= 0 || !f) continue;
        const k = u * (f.length - 1), a = Math.min(f.length - 2, Math.floor(k)), q = k - a, amp = u * u;
        x += (f[a][0] * (1 - q) + f[a + 1][0] * q) * amp;
        y += (f[a][1] * (1 - q) + f[a + 1][1] * q) * amp;
      }
      let X = 0, Y = 0;
      for (let k = 0; k < 2; k++) {
        const wt = k ? 1 - w[i] : w[i];
        if (wt <= 0) continue;
        const b = world[bones[i * 2 + k]];
        X += wt * (b[0] * x + b[2] * y + b[4]);
        Y += wt * (b[1] * x + b[3] * y + b[5]);
      }
      // 趴著抬頭時，圍巾靠背的那一端跟著頭，不會被頭和胸口拉成尖角
      const tug = m.loop && st.hug ? st.hug * smooth(-95, -125, xy[i * 2] - pivot.head.x) : 0;
      if (tug) { const b = world[headBone]; X += (b[0] * x + b[2] * y + b[4] - X) * tug; Y += (b[1] * x + b[3] * y + b[5] - Y) * tug; }
      if (m.soft) {
        // 肚子：整塊往外鼓或往內縮，由彈簧帶動
        if (st.jelly) {
          const dx = X - st.belly[0], dy = Y - st.belly[1];
          const q = Math.exp(-(dx * dx / (2 * 125 * 125) + dy * dy / (2 * 95 * 95))) * st.jelly * m.soft;
          X += dx * q * 0.6;
          Y += dy * q * 0.3 + q * 16;
        }
        // 手指按下的凹陷，只在接觸的那一瞬間
        if (st.poke.x) {
          const dx = X - st.pokeAt[0], dy = Y - st.pokeAt[1];
          const q = Math.exp(-(dx * dx + dy * dy) / (2 * 60 * 60)) * st.poke.x * m.soft;
          X -= dx * q * 0.5;
          Y -= dy * q * 0.45;
        }
      }
      if (flip) [X, Y] = mirrored(X, Y);
      out[i * 2] = X + (m.apart ? m.apart[0] * spread : 0);
      out[i * 2 + 1] = Y + (m.apart ? m.apart[1] * spread : 0);
    }
  };

  const view = () => {
    const s = Math.min(canvas.width / vw, canvas.height / vh);
    return { s, ox: canvas.width / 2 - (vx + vw / 2) * s, oy: canvas.height / 2 - (vy + vh / 2) * s };
  };

  /** 畫面上最低的一點在哪個高度，不含漫畫符號 */
  const lowest = (st) => meshes.reduce((low, m) => {
    if (m.prop || alphaOf(m, st) <= 0) return low;
    deform(m, st);
    for (let i = 1; i < m.out.length; i += 2) low = Math.max(low, m.out[i]);
    return low;
  }, -Infinity);

  /** 皺褶圖層的濃淡：跟著上臂抬起與手肘彎曲的程度 */
  const FOLD = {
    rest: ({ up, bend }) => (1 - smooth(0.46, 0.56, Math.abs(bend))) * (1 - smooth(0.95, 1.1, up)),
    lift: ({ up }) => smooth(0.95, 1.1, up),
    in: ({ bend }) => smooth(0.48, 0.58, -bend) * (1 - smooth(2.2, 2.35, -bend)),
    out: ({ bend }) => smooth(0.48, 0.58, bend),
    deep: ({ bend }) => smooth(2.2, 2.35, -bend),
  };
  // front 是長髮角色手臂垂著時的前臂前層：不畫，胸前的頭髮才會蓋過整條手臂
  const WRAP = { own: (k) => 1 - smooth(0.5, 1, k), flip: (k) => smooth(0, 0.5, k) };
  const frontOf = (m, on, sleeve) => (m.tip ? (sleeve ? 1 - on : 0) : on);
  const alphaOf = (m, st) => (m.wrap ? WRAP[m.wrap](st.wrap || 0) : 1) * (m.role === 'front' ? frontOf(m, st.front?.[m.side] ?? 1, st.sleeve) : 1) * (m.prop ? st.signs?.[m.prop]?.a || 0 : 1) * (m.fold ? FOLD[m.fold](st.arm[m.side]) : 1) * (m.variant ? (st.hand[m.side] === m.variant ? 1 : 0) : 1)
    * (m.show ? st.show[m.show] || 0 : 1) * [m.hide || []].flat().reduce((a, h) => a * (1 - (st.show[h] || 0)), 1);

  const bind = (m) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, m.out, gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.uvBuf);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idx);
  };

  /** only：只畫符合條件的部件，量測用 */
  const draw = (st, only) => {
    const { s, ox, oy } = view();
    const at = (p, dx, dy) => {
      gl.useProgram(p.id);
      gl.uniform4f(p.view, 2 * s / canvas.width, 2 * s / canvas.height, 2 * (ox + dx * s) / canvas.width - 1, 2 * (oy + dy * s) / canvas.height - 1);
    };
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const m of st.over ? bowed : meshes) {
      const a = alphaOf(m, st);
      if (a <= 0 || (only && !only(m))) continue;
      deform(m, st);
      bind(m);
      const dark = m.cast ? m.cast[2] * a * (1 - Math.min(1, spread * 4)) * (st.shadow ?? 1) : 0;
      const cast = (dx, dy, alpha, blur, ink) => {
        at(shade, dx, dy);
        gl.uniform1f(shade.a, alpha);
        gl.uniform3fv(shade.ink, ink);
        gl.uniform2f(shade.px, blur / texSize[0], blur / texSize[1]);
        gl.blendFuncSeparate(gl.DST_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
        gl.drawElements(gl.TRIANGLES, m.tris.length, gl.UNSIGNED_SHORT, 0);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      };
      if (dark > 0.01) cast(m.cast[0], m.cast[1], dark, 5, SHADE);
      // 鞠躬時下巴在胸口前面，原圖被圍巾蓋住的下巴線在這裡補上
      if (st.crown && m.name === 'face') for (const [dx, dy] of CHIN_LINE) cast(dx, dy, Math.min(1, st.crown * 5), 0.5, LINE);
      at(paint, 0, 0);
      gl.uniform1f(paint.a, a);
      gl.uniform1f(paint.blush, m.name === 'face' ? st.blush || 0 : 0);
      gl.drawElements(gl.TRIANGLES, m.tris.length, gl.UNSIGNED_SHORT, 0);
    }
  };

  /** 點擊座標（canvas CSS 像素）→ 命中的部件名稱。從最上層往下找。 */
  const hit = (cx, cy, st) => {
    const r = canvas.getBoundingClientRect(), { s, ox, oy } = view();
    const px = ((cx - r.left) * canvas.width / r.width - ox) / s;
    const py = ((cy - r.top) * canvas.height / r.height - oy) / s;
    for (let k = meshes.length - 1; k >= 0; k--) {
      const m = meshes[k], t = m.tris, o = m.out;
      if (alphaOf(m, st) < 0.5) continue;
      for (let i = 0; i < t.length; i += 3) {
        const a = t[i] * 2, b = t[i + 1] * 2, c = t[i + 2] * 2;
        const f = (u, v) => (o[v] - o[u]) * (py - o[u + 1]) - (o[v + 1] - o[u + 1]) * (px - o[u]);
        const d = f(a, b), e = f(b, c), g = f(c, a);
        if ((d >= 0 && e >= 0 && g >= 0) || (d <= 0 && e <= 0 && g <= 0)) return { name: m.name, zone: m.zone, part: m.part, limb: m.limb, x: px, y: py };
      }
    }
    return null;
  };

  /** 骨架座標 → 畫面座標，scale 是一個單位在畫面上的長度 */
  const locate = (x, y) => {
    const r = canvas.getBoundingClientRect(), { s, ox, oy } = view(), k = r.width / canvas.width;
    return { x: r.left + (x * s + ox) * k, y: r.top + (y * s + oy) * k, scale: s * k };
  };

  const cache = { [data.atlas]: image };
  const useAtlas = async (name) => {
    cache[name] = cache[name] || await loadImage(base + name);
    setTexture(cache[name]);
  };
  /** 每根骨頭目前的位置，以及父骨頭的位置 */
  const joints = () => {
    const at = data.bones.map((b, i) => { const m = world[i]; return [m[0] * b.x + m[2] * b.y + m[4], m[1] * b.x + m[3] * b.y + m[5]]; });
    return data.bones.map((b, i) => (b.parent < 0 ? at[i] : [...at[i], ...at[b.parent]]));
  };

  return {
    data, meshes, settle, solve, draw, lowest, hit, locate, useAtlas, joints, limbFrame, view, gl,
    visible: (st) => meshes.filter((m) => alphaOf(m, st) > 0),
    explode: (k) => { spread = k; },
    setView: (v) => { [vx, vy, vw, vh] = v; },
  };
}

export { clamp, smooth, spring, TAU };
