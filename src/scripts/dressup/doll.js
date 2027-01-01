// 搭配（選了哪些零件、什麼顏色）→ rig.js 看得懂的骨架與圖集。零件檔由 tools/mascot/dressup/build.py 產生。
const KEY = 120, WIDTH = 1536, GAP = 3;
const ARM_BACK = /^arm_[LR](_(rest|lift|in|out|deep|cap))?$/, OVER = /^arm_[LR]_over/;
/** 由後到前的繪製順序。wrapped 是有沒有圍著圍巾：有的話，近側的手臂畫在垂下來的圍巾前面 */
const layersOf = (wrapped) => [/^tail_/, /^tie_/, /^hair_long/, /^hat_back/, /^hair_back/, /^scarf_tail/, /^hand_R_far/, /^arm_R_far/, /^shin_F/, /^sneaker_F/, /^side_F/, /^pelvis/, /^shin_N/, /^sneaker_N/, /^side_N/,
  /^shank_/, /^gusset/, /^shoe_/, /^leg_/, /^skirt/, /^collar_back/, /^nape/, /^collar$/, /^throat/, /^torso/, ARM_BACK, ...(wrapped ? [] : [/^arm_L_near/]), /^neckline/, /^gaiter/, /^scarf_front/, /^arm_L_near/,
  /^ears/, /^face/, /^mouth$/, /^mouth_open/, /^iris/, /^(lash|shut)_/, /^lock_/, OVER, /^scarf_loop/, /^temple_/, /^hair_front/, /^hat$/, /^brow/, /^glasses/, /^arm_L_high/, /^scarf_L_high/, /^arm_R_high/, /^scarf_R_high/,
  /^hand_R_/, /^arm_R_front/, /^arm_R_wrist/, /^hand_L_(?!hold)/, /^arm_L_front/, /^arm_L_wrist/, /^hand_L_hold/, /^arm_L_cuff/, /./];
/** 墊在圍巾裡的兩塊：圍巾內圈的暗面往裡收，後頸的頭髮往上提 */
const FIT = { collar: (v, y) => (y ? v : 661 + (v - 661) * 0.86), nape: (v, y) => (y ? v - 18 : 661 + (v - 661) * 1.08) };
const CUFF = 243;                                  // 袖口離肩膀的長度
const KEEP = 20;                                   // 解開的零件圖很占記憶體，只留最近用到的這幾個

/** 選了哪些零件 → 要載入的檔名 */
export const partsOf = (s) => ['body', 'face', 'ears', 'signs', ...['hair', 'eyes', 'brows', 'mouth', 'top', 'bottom', 'shoe', 'scarf', 'glasses', 'hat'].filter((k) => s[k] !== 'none').map((k) => `${k}-${s[k]}`)];

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const pixels = async (url) => {
  const image = new Image();
  image.src = url;
  await image.decode();
  const c = document.createElement('canvas');
  c.width = image.width; c.height = image.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(image, 0, 0);
  return g.getImageData(0, 0, c.width, c.height);
};

/** 帽子蓋住的頭髮裁到哪個高度：cut 是 [離中線, y] 的折線 */
const cutAt = (cut, x) => {
  const d = x - 661, i = cut.findIndex(([u]) => u >= d);
  if (i === 0) return cut[0][1];
  if (i < 0) return cut[cut.length - 1][1];
  const [[a, ya], [b, yb]] = [cut[i - 1], cut[i]];
  return ya + (yb - ya) * (d - a) / (b - a);
};

/** 一塊圖上色：三個欄位的顏色各乘上成數，再加固定的顏色 */
const painted = ({ name, sheet, half, tiles }, i, colors, cut) => {
  const { y, w, h, slots, at } = tiles[i], tones = slots.map((k) => (k ? rgb(colors[k]) : [0, 0, 0]).map((v) => v / KEY)), out = new Uint8ClampedArray(w * h * 4), { data, width } = sheet;
  const [[r0, g0, b0], [r1, g1, b1], [r2, g2, b2]] = tones;
  const from = cut && at ? Array.from({ length: w }, (_, u) => (cutAt(cut, at[0] * u + at[1]) - at[3]) / at[2]) : null;
  for (let v = 0; v < h; v++) {
    let a = (y + v) * width * 4, f = (half + y + v) * width * 4, o = v * w * 4;
    for (let u = 0; u < w; u++, a += 4, f += 4, o += 4) {
      const alpha = data[a + 3];
      if (!alpha || (from && v < from[u])) continue;
      const p = data[a], q = data[a + 1], s = data[a + 2];
      out[o] = p * r0 + q * r1 + s * r2 + data[f];
      out[o + 1] = p * g0 + q * g1 + s * g2 + data[f + 1];
      out[o + 2] = p * b0 + q * b1 + s * b2 + data[f + 2];
      out[o + 3] = alpha;
    }
  }
  return { key: `${name}/${i}`, w, h, out };
};

/** 把每塊圖排進一張圖集，高的先排 */
const pack = (arts) => {
  const spots = new Map();
  let x = 0, y = 0, row = 0;
  for (const a of [...arts].sort((a, b) => b.h - a.h)) {
    if (x + a.w > WIDTH) { x = 0; y += row; row = 0; }
    spots.set(a.key, [x, y]);
    x += a.w + GAP; row = Math.max(row, a.h + GAP);
  }
  const image = new ImageData(WIDTH, y + row);
  for (const a of arts) {
    const [ax, ay] = spots.get(a.key);
    for (let v = 0; v < a.h; v++) image.data.set(a.out.subarray(v * a.w * 4, (v + 1) * a.w * 4), ((ay + v) * WIDTH + ax) * 4);
  }
  return { spots, image };
};

/** 長髮角色的手臂：垂手時在髮束後面，彎起來時整條再畫到髮束前面；袖口永遠蓋住手腕，短袖沒有袖口 */
const armsOverHair = (meshes, short) => meshes.flatMap((m) => {
  if (!ARM_BACK.test(m.name)) return [];
  const side = m.name[4], fold = m.name.slice(6), over = { ...(m.copy ? m : { copy: 'arm_R', z0: m.z0, limb: 'R', side: 'R' }), name: `arm_${side}_over${fold && `_${fold}`}`, role: 'over', cast: null, hide: null, show: `over_${side}` };
  return fold || short ? [over] : [over, { copy: 'arm_R', name: `arm_${side}_wrist`, limb: side, side, z0: m.z0, role: 'cuff', start: CUFF, cast: null, hide: side === 'L' ? 'left' : 'right' }];
});

/** 膚色越暖，腮紅的門檻越高，臉紅時才不會整張臉變色 */
const warmth = ([r, , b]) => (r - b) / 255 > 0.11 ? { warm: [(r - b) / 255 + 0.02, (r - b) / 255 + 0.19] } : {};

/** base 是零件檔所在的網址，結尾有斜線 */
export function createWardrobe(base) {
  const opened = new Map(), shades = new Map();

  const open = async (name) => {
    const [meta, sheet] = await Promise.all([fetch(`${base}${name}.json`).then((r) => { if (!r.ok) throw new Error(`零件載入失敗：${name}`); return r.json(); }), pixels(`${base}${name}.webp`)]);
    return { ...meta, name, sheet };
  };
  const part = (name) => {
    const ready = opened.get(name) || open(name);
    opened.delete(name); opened.set(name, ready);
    ready.catch(() => opened.delete(name));
    for (const old of [...opened.keys()].slice(0, -KEEP)) { opened.delete(old); for (const k of [...shades.keys()]) if (k.startsWith(`${old}/`)) shades.delete(k); }
    return ready;
  };
  /** 同一塊圖、同樣的顏色只算一次；每塊只留最後一次的結果 */
  const paint = (p, i, colors, hat) => {
    const key = `${p.name}/${i}`, cut = p.tiles[i].at && hat?.cut, tone = `${p.tiles[i].slots.map((k) => (k ? colors[k] : '')).join()}${cut ? hat.name : ''}`;
    if (shades.get(key)?.tone !== tone) shades.set(key, { tone, art: painted(p, i, colors, cut) });
    return shades.get(key).art;
  };

  /** 搭配 → buildRig 的 { data, image } */
  const assemble = async (style) => {
    const parts = await Promise.all(partsOf(style).map(part)), find = (kind) => parts.find((p) => p.name.startsWith(kind));
    const [body] = parts, hair = find('hair-'), bottom = find('bottom-'), long = (hair.bones || []).length > 0, hat = find('hat-');
    const { spots, image } = pack(parts.flatMap((p) => p.tiles.map((_, i) => paint(p, i, style.colors, hat))));

    const bones = [...body.bones];
    for (const b of hair.bones || []) bones.push({ ...b, parent: bones.findIndex((o) => o.name === hair.parents[b.name]) });
    const index = Object.fromEntries(bones.map((b, i) => [b.name, i]));
    const place = (p, m) => {
      if (m.copy) return m.shift ? { ...m, shift: [0, m.shift[1] / image.height] } : m;
      const [ax, ay] = spots.get(`${p.name}/${m.tile}`);
      return { ...m, uv: m.uv.map((v, i) => (i % 2 ? (v + ay) / image.height : (v + ax) / WIDTH)), bones: m.bones.map((b) => index[m.names[b]]), ...(m.leg ? { leg: { ...m.leg, bones: m.leg.bones.map((b) => index[b]) } } : {}),
        ...(m.name === 'hat_back' && hat.rise && hair.rise ? { xy: m.xy.map((v, i) => (i % 2 ? v - hair.rise : v)) } : {}),
        ...(FIT[m.name] ? { xy: m.xy.map((v, i) => FIT[m.name](v, i % 2)) } : {}) };
    };
    const wrapped = parts.some((p) => p.meshes.some((m) => m.name === 'scarf_loop')), layers = layersOf(wrapped), rank = (m) => layers.findIndex((r) => r.test(m.name));
    const all = parts.flatMap((p) => p.meshes.filter((m) => (m.name !== 'ears' || hair.ears) && (m.name !== 'nape' || wrapped)).map((m) => place(p, m)));
    const meshes = [...all, ...(long ? armsOverHair(all.filter((m) => m.limb), find('top-').short) : [])].map((m) => [rank(m), m]).sort((a, b) => a[0] - b[0]).map(([, m]) => m);
    const data = { ...body.frame, bones, meshes, limb: find('top-').limb, neck: body.neck, sole: find('shoe-').sole, mouth: { ...find('mouth-').mouth, center: true }, ...warmth(rgb(style.colors.skin)),
      ...(bottom.skirt ? { skirt: bottom.skirt } : {}), ...(hair.tails ? { tails: hair.tails } : {}) };
    return { data, image };
  };

  /** 先把檔案抓下來，換上去時不用等 */
  const preload = (name) => { if (!opened.has(name)) for (const e of ['json', 'webp']) fetch(`${base}${name}.${e}`, { priority: 'low' }).catch(() => {}); };
  return { assemble, preload };
}
