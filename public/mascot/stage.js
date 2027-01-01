// 整隻角色離開站姿時用的骨架層：身體繞任一點轉、側面的腿、坐著與懸空的腿。acts 用 body.stage 指定，沒指定就原樣通過。
import { clamp, ease } from './clips.js';
import { ankleAt, SPREAD } from './gait.js';
import { spring } from './rig.js';

const TAU = Math.PI * 2, BLEND = 0.18, RISE = 0.26;     // RISE 是從坐或趴直接換到站姿的秒數
const ROOT = [661, 1238];
const LEGS = ['thigh_L', 'calf_L', 'foot_L', 'thigh_R', 'calf_R', 'foot_R', 'sthigh_N', 'sshin_N', 'sfoot_N', 'sthigh_F', 'sshin_F', 'sfoot_F'];
const mix = (a, b, k) => a + (b - a) * k;
const near = (r, to) => r + TAU * Math.round((to - r) / TAU);

/** 繞 pivot 轉 r 弧度再位移，換算成根骨頭的角度與位移 */
const turnAbout = (r, [px, py], x, y) => {
  const dx = px - ROOT[0], dy = py - ROOT[1], c = Math.cos(r), s = Math.sin(r);
  return { r, x: dx - (c * dx - s * dy) + x, y: dy - (s * dx + c * dy) + y };
};
const SQUAT = { sthigh: -0.55, sshin: 1.15 };
const legBones = ({ legs, side }, shift) => {
  if (side) return Object.fromEntries(['N', 'F'].flatMap((s) => { const [thigh, shin, foot, x = 0, long = 1] = side[s]; return [[`sthigh_${s}`, { r: thigh, x: x + shift[s] }], [`sshin_${s}`, { r: shin }], [`sfoot_${s}`, { r: foot, sx: long }]]; }));
  if (!legs) return {};
  return Object.fromEntries(['L', 'R'].flatMap((s) => { const [thigh, calf, foot, short = 1] = legs[s]; return [[`thigh_${s}`, { r: thigh, sy: short }], [`calf_${s}`, { r: calf }], [`foot_${s}`, { r: foot, sy: 1 / short }]]; }));
};

/** own 是這個角色側面腿的兩個髖關節。動作都照 SPREAD 的位置算，差多少在這裡補 */
export function createStage(own = SPREAD) {
  const shift = { N: SPREAD.N - own.N, F: SPREAD.F - own.F };
  let clip = '', from = null, rising = false, grounded = false, last = null, since = 0, wrap = 0, hug = 0, sway = { x: 0, v: 0 }, was = 0;

  /** bones 是 actor 算好的骨頭，回傳換上 body.stage 的版本 */
  const apply = (bones, { stage = {}, fx = null }, st, dt, name) => {
    if (name !== clip) { from = last; clip = name; since = 0; }
    since += dt;
    st.fx = fx;
    const { r = 0, pivot = ROOT, x = 0, y = 0, side, snap = false, drape = 0, tail = 0 } = stage, goal = turnAbout(r, pivot, x, y);
    // 坐或趴的時候換成站著的動作：先用側面的腿伸直，站直了才換成正面的腿
    // 趴著被拎起來時，角度與位置由網站接好，不必先起身
    rising = !!from?.low && !side && !stage.sunk && !(snap && Math.abs(from.root.r) > 0.3) && since < RISE;
    const k = ease(0, rising ? RISE : BLEND, since), dir = side ? side.dir : rising ? from.dir : 0;
    st.leaving = !dir && k < 1 ? from?.dir || 0 : 0;
    // 從跳到一半或趴著的姿勢換過來時，接的那一小段也要在地面上
    grounded = rising || !!stage.ground || (!!from && k < 1 && !snap && !side && !stage.sunk);
    if (dir) {
      st.show = { ...st.show, side: 1, right: dir > 0 ? 1 : 0, left: dir > 0 ? 0 : 1 };
      st.mirror = dir < 0;
    }
    if (stage.over) { st.over = true; }
    const legs = { ...Object.fromEntries(LEGS.map((n) => [n, bones[n] || {}])), ...legBones(stage, shift) };
    let root = goal;
    if (from && k < 1) {
      if (!snap || rising) { const r0 = near(from.root.r, goal.r); root = { r: mix(r0, goal.r, k), x: mix(from.root.x, goal.x, k), y: mix(from.root.y, goal.y, k) }; }
      // 一邊是正面腿、另一邊是側面腿時各畫各的，不混
      // 起身途中屈膝，腳才會在身體下面
      if (rising) for (const s of ['N', 'F']) {
        const [thigh, shin, foot] = ['sthigh', 'sshin', 'sfoot'].map((n) => `${n}_${s}`), at = (n, key = 'r') => mix(from.legs[n][key] || 0, legs[n][key] || 0, k), sole = at(thigh) + at(shin) + at(foot), low = Math.sin(Math.PI * k) * (1 - clamp(Math.abs(from.legs[shin].r || 0) / 1.8));
        const a = at(thigh) + SQUAT.sthigh * low, b = at(shin) + SQUAT.sshin * low, x = at(thigh, 'x');
        Object.assign(legs, { [thigh]: { r: a, x }, [shin]: { r: b }, [foot]: { r: ankleAt(sole, a + b) } });
      }
      else if (from.custom || stage.legs || stage.side) for (const n of LEGS) if (!!side === from.side) legs[n] = { x: mix(from.legs[n].x || 0, legs[n].x || 0, k), r: mix(from.legs[n].r || 0, legs[n].r || 0, k), sy: mix(from.legs[n].sy ?? 1, legs[n].sy ?? 1, k) };
    }
    last = { root, legs, side: !!dir, custom: !!(stage.legs || dir), dir, low: !!dir && (Math.abs(root.r) > 0.2 || root.y > 30) };

    // 朝左趴下時換成左右相反的衣服與圍巾
    const prone = dir ? ease(0.5, 1.1, Math.abs(root.r)) : 0, toward = (v, to) => v + clamp(to - v, -dt / 0.12, dt / 0.12);
    hug = toward(hug, prone); wrap = toward(wrap, dir < 0 ? prone : 0); Object.assign(st, { hug, wrap });

    // 圍巾與頭髮照重力垂下，轉動時往反方向甩
    const speed = clamp((root.r - near(was, root.r)) / dt, -14, 14); was = root.r;
    sway = spring(sway, clamp(tail - root.r * drape - speed * 0.05, -1.1, 1.1), 90, 11, dt);
    if (Math.abs(sway.x) > 1e-3) for (const n of ['scarf_tail', 'scarf_front']) bones[n] = { ...bones[n], r: (bones[n]?.r || 0) + sway.x * (n === 'scarf_front' ? 0.45 : 0.8) };
    // 朝左趴著時，圍巾尾端在肚子那一側，壓在身體底下
    if (wrap > 0) bones.scarf_tail = { ...bones.scarf_tail, r: mix(bones.scarf_tail?.r || 0, -1.75, wrap), x: 60 * wrap, sx: 1 - 0.45 * wrap, sy: 1 - 0.45 * wrap };
    if (Math.abs(speed) > 0.05) for (const n of ['hair', 'ahoge']) st.flow[n] = st.flow[n].map(([a, b]) => [a - speed * 3.2, b]);
    // 拎著時長髮照重力垂下
    if (st.flow.long && drape) for (const n of ['long', 'lock']) st.flow[n] = st.flow[n].map(([a, b]) => [a - sway.x * (n === 'long' ? 260 : 120), b]);

    return { ...bones, ...legs, root: { ...bones.root, r: root.r, x: root.x, y: (bones.root?.y || 0) + root.y } };
  };
  return { apply, get rising() { return rising; }, get grounded() { return grounded; } };
}
