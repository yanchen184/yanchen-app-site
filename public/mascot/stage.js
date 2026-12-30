// 整隻角色離開站姿時用的骨架層：身體繞任一點轉、側面的腿、坐著與懸空的腿。acts 用 body.stage 指定，沒指定就原樣通過。
import { clamp, ease } from './clips.js';
import { spring } from './rig.js';

const TAU = Math.PI * 2, BLEND = 0.18;
const ROOT = [661, 1238];
const LEGS = ['thigh_L', 'calf_L', 'foot_L', 'thigh_R', 'calf_R', 'foot_R', 'sthigh_N', 'sshin_N', 'sfoot_N', 'sthigh_F', 'sshin_F', 'sfoot_F'];
const mix = (a, b, k) => a + (b - a) * k;
const near = (r, to) => r + TAU * Math.round((to - r) / TAU);

/** 繞 pivot 轉 r 弧度再位移，換算成根骨頭的角度與位移 */
const turnAbout = (r, [px, py], x, y) => {
  const dx = px - ROOT[0], dy = py - ROOT[1], c = Math.cos(r), s = Math.sin(r);
  return { r, x: dx - (c * dx - s * dy) + x, y: dy - (s * dx + c * dy) + y };
};
const legBones = ({ legs, side }) => {
  if (side) return Object.fromEntries(['N', 'F'].flatMap((s) => { const [thigh, shin, foot] = side[s]; return [[`sthigh_${s}`, { r: thigh }], [`sshin_${s}`, { r: shin }], [`sfoot_${s}`, { r: foot }]]; }));
  if (!legs) return {};
  return Object.fromEntries(['L', 'R'].flatMap((s) => { const [thigh, calf, foot, short = 1] = legs[s]; return [[`thigh_${s}`, { r: thigh, sy: short }], [`calf_${s}`, { r: calf }], [`foot_${s}`, { r: foot, sy: 1 / short }]]; }));
};

export function createStage() {
  let clip = '', from = null, last = null, since = 0, sway = { x: 0, v: 0 }, was = 0;

  /** bones 是 actor 算好的骨頭，回傳換上 body.stage 的版本 */
  const apply = (bones, { stage = {}, fx = null }, st, dt, name) => {
    if (name !== clip) { from = last; clip = name; since = 0; }
    since += dt;
    st.fx = fx;
    const { r = 0, pivot = ROOT, x = 0, y = 0, side, snap = false, drape = 0, tail = 0 } = stage, own = turnAbout(r, pivot, x, y), k = ease(0, BLEND, since);
    if (side) {
      st.show = { ...st.show, side: 1, right: side.dir > 0 ? 1 : 0, left: side.dir > 0 ? 0 : 1 };
      st.mirror = side.dir < 0;
    }
    if (stage.over) { st.over = true; }
    const legs = { ...Object.fromEntries(LEGS.map((n) => [n, bones[n] || {}])), ...legBones(stage) };
    let root = own;
    if (from && k < 1) {
      if (!snap) { const r0 = near(from.root.r, own.r); root = { r: mix(r0, own.r, k), x: mix(from.root.x, own.x, k), y: mix(from.root.y, own.y, k) }; }
      // 一邊是正面腿、另一邊是側面腿時各畫各的，不混
      if (from.custom || stage.legs || stage.side) for (const n of LEGS) if (!!side === from.side) legs[n] = { r: mix(from.legs[n].r || 0, legs[n].r || 0, k), sy: mix(from.legs[n].sy ?? 1, legs[n].sy ?? 1, k) };
    }
    last = { root, legs, side: !!side, custom: !!(stage.legs || side) };

    // 圍巾與頭髮照重力垂下，轉動時往反方向甩
    const speed = clamp((root.r - near(was, root.r)) / dt, -14, 14); was = root.r;
    sway = spring(sway, clamp(tail - root.r * drape - speed * 0.05, -1.1, 1.1), 90, 11, dt);
    if (Math.abs(sway.x) > 1e-3) for (const n of ['scarf_tail', 'scarf_front']) bones[n] = { ...bones[n], r: (bones[n]?.r || 0) + sway.x * (n === 'scarf_front' ? 0.45 : 0.8) };
    if (Math.abs(speed) > 0.05) for (const n of ['hair', 'ahoge']) st.flow[n] = st.flow[n].map(([a, b]) => [a - speed * 3.2, b]);

    return { ...bones, ...legs, root: { ...bones.root, r: root.r, x: root.x, y: (bones.root?.y || 0) + root.y } };
  };
  return { apply };
}
