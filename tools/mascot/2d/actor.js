// 2D 全身角色：時間軸來自 shared/clips.js，這裡把它換成骨頭角度。頭髮、圍巾、側轉用彈簧，慢半拍跟上。
import { CLIPS, WALK_CYCLE, breathAt, clamp, ease, faceAt, hopAt, pointAt, waveAt } from '../shared/clips.js';
import { spring } from './rig.js';

const TAU = Math.PI * 2, SWAP = 0.24, POINT_SWAP = 0.3;
const GROUND = 1242, FRONT_LEG = 242;                      // 地面高度；正面腿從髖到腳踝的長度
const mix = (a, b, k) => a + (b - a) * k;
const HIP = { x: 670, y: 858.2 }, SIDE = { N: 628, F: 702, hip: 872, knee: 988, ankle: 1118, heel: -58, toe: 98 };

/** 側面腿在步伐相位 p 的角度。順時針為正，往畫面右邊走 */
const stride = (p) => {
  const a = p * TAU, swing = clamp((p - 0.5) / 0.5);
  const thigh = -0.05 - 0.44 * Math.cos(a), knee = 0.08 + 0.10 * Math.sin(clamp(p / 0.4) * Math.PI) + 0.92 * Math.sin(Math.PI * ease(0, 1, swing ** 0.8)) * (p > 0.5 ? 1 : 0) + 0.25 * ease(0.36, 0.5, p) * (1 - ease(0.5, 0.62, p));
  // 腳掌對地面的角度：落地腳跟先著地，離地腳尖朝下，空中收平
  const foot = -0.26 * (1 - ease(0, 0.13, p)) + 0.5 * ease(0.34, 0.52, p) * (1 - ease(0.58, 0.85, p)) - 0.26 * ease(0.86, 1, p);
  return { thigh, knee, foot };
};
/** 腳底最低點離髖關節多遠 */
const reach = ({ thigh, knee, foot }) => {
  const down = (r, len) => Math.cos(r) * len, y = down(thigh, SIDE.knee - SIDE.hip) + down(thigh + knee, SIDE.ankle - SIDE.knee), sole = GROUND - SIDE.ankle;
  return y + Math.max(...[SIDE.heel, SIDE.toe].map((x) => Math.sin(foot) * x + Math.cos(foot) * sole));
};

export function createActor(rig) {
  const st = { yaw: 0, pitch: 0, lookX: 0, lookY: 0, eyeOpen: 1, jelly: 0, belly: [661, 793], poke: { x: 0 }, pokeAt: [0, 0], hand: { L: 'fist', R: 'fist' }, show: {}, brow: 0, blush: 0, gape: 0, gapeX: 1 };
  let sp = {}, prev = null, clip = 'idle';
  const go = (n, to, k, d, dt) => { sp[n] = spring(sp[n] || { x: to, v: 0 }, to, k, d, dt); return sp[n].x; };

  const express = (f) => {
    // 笑眼先閉上再換成彎彎的線，中間不跳格
    const shut = f.smile < 0.5 ? 1 - ease(0, 0.5, f.smile) : ease(0.5, 1, f.smile), happy = f.smile >= 0.5;
    st.eyeOpen = happy ? shut : f.eye * shut * (1 + 0.16 * f.wow); st.show.happy = happy ? 1 : 0;
    const open = f.mouth > 0.06; st.show.open = open ? 1 : 0;
    st.gape = mix(-1.35, 0.15, clamp(f.mouth)) + 1.5 * f.wow; st.gapeX = mix(mix(0.62, 1.08, clamp(f.mouth)), 0.92, f.wow);
    st.mouthY = 1 - 2 * ease(0.26, 0.46, f.grin);
    st.brow = -0.45 * f.brow; st.blush = clamp((f.blush - 0.55) * 1.6);
  };

  /** 擺出目前動作在 t 秒的姿勢 */
  const pose = (t, dt = 1 / 30) => {
    const dur = CLIPS[clip], tt = ((t % dur) + dur) % dur, f = faceAt(clip, tt), br = breathAt(tt, dur), walking = clip === 'walk';
    const sway = walking ? 0 : Math.sin(tt / dur * TAU) * (clip === 'jump' ? 0 : 1);
    let hx = 7 * sway, hy = 0, lift = { L: 0, R: 0 }, beat = 0, point = 0, nod = 0, lean = 0, headR = 0.03 * Math.sin(tt / dur * TAU - 0.7), squash = 0, air = 0, crouch = 0, rootY = 0, yaw = 0, foreL = 0.05, armL = 0.02 + 0.02 * br, armR = -0.02 - 0.02 * br, spread = 0;
    const B = {};
    if (clip === 'idle') { yaw = f.look[0] * 0.24; }
    if (clip === 'wave') { const w = waveAt(tt); lift.R = w.up; beat = w.beat; headR += 0.075 * w.up; lean = -0.05 * w.up; }
    if (clip === 'point') { const w = pointAt(tt); point = w.out; nod = w.nod; yaw = f.look[0] * 0.26 + 0.05 * w.out; lean = 0.03 * w.out; headR += 0.04 * w.out + 0.02 * w.nod; armL += 0.34 * w.hand; foreL = 0.05 - w.hand * (0.5 + 0.14 * w.nod); st.hand.L = w.hand > 0.3 ? 'open' : 'fist'; }
    if (clip === 'jump') {
      const h = hopAt(tt); air = h.air; crouch = h.crouch; rootY = -181 * h.height; lift.L = lift.R = h.air; beat = 0.25 * h.air; squash = 0.05 * h.crouch - 0.035 * h.air; hy = 34 * h.crouch; spread = 0.30 * h.air;
      const out = 0.42 * Math.max(h.crouch * 0.6, h.air); armL += out; armR -= out; st.hand.L = st.hand.R = 'open';
    }
    if (walking) {
      const p = (tt / WALK_CYCLE) % 1, N = stride(p), F = stride((p + 0.5) % 1), c = Math.cos(p * TAU);
      hy = GROUND - Math.max(reach(N), reach(F)) - SIDE.hip; yaw = 0.42; lean = 0.035; headR = 0.02 * Math.cos(p * 2 * TAU);
      for (const [s, l] of [['N', N], ['F', F]]) { B[`sthigh_${s}`] = { r: l.thigh }; B[`sshin_${s}`] = { r: l.knee }; B[`sfoot_${s}`] = { r: l.foot - l.thigh - l.knee }; }
      // 手跟同側的腳反向擺；靠近鏡頭的是左手
      armL = 0.05 + 0.27 * c; foreL = 0.18 - 0.12 * c; armR = -0.24 + 0.22 * c;
    }
    st.show.side = walking ? 1 : 0;

    // 正面的腿：腳釘在地上，髖部左右移或下沉時由大腿角度和長度補回來
    if (!walking) for (const [s, k] of [['L', 1], ['R', -1]]) {
      const len = Math.hypot(FRONT_LEG - hy, hx), a = Math.atan2(hx, FRONT_LEG - hy), bow = 0.16 * crouch * k + spread * k, bend = -0.5 * spread * k - 0.32 * crouch * k, sy = (len / FRONT_LEG) * (1 - 0.10 * air);
      B[`thigh_${s}`] = { r: a + bow, sy }; B[`calf_${s}`] = { r: bend }; B[`foot_${s}`] = { r: -(a + bow + bend) + 0.30 * air * k, sy: 1 / sy };
    }

    express(f);
    st.yaw = go('yaw', yaw, 90, 17, dt); st.lookX = go('lx', f.look[0] * 5, 260, 26, dt); st.lookY = f.look[1] * 4; st.jelly = go('jelly', br * 0.04 + squash, 260, 9, dt);
    // 舉手：垂手圖先抬 20 度，過了 SWAP 換成另畫的舉手件
    const raise = {};
    for (const s of ['L', 'R']) { const u = lift[s], up = u > SWAP, k = clamp((u - SWAP) / (1 - SWAP)); st.show[`raise${s}`] = up ? 1 : 0; raise[s] = { pre: Math.min(u, SWAP) / SWAP * 0.35, k }; }
    const pt = clamp((point - POINT_SWAP) / (1 - POINT_SWAP)); st.show.pointR = point > POINT_SWAP ? 1 : 0;
    const chestR = lean * 0.5 - sway * 0.014, v = (n, x) => { const d = prev ? (x - prev[n]) / dt : 0; next[n] = x; return d; }, next = {};
    const headV = v('head', headR), yawV = v('yaw', st.yaw), bodyV = v('y', rootY + hy), chestV = v('chest', chestR + hx * 0.004), step = walking ? Math.sin(tt / WALK_CYCLE * 2 * TAU) : 0; prev = next;
    const wind = (o) => Math.sin(tt / dur * TAU * 2 + o) * 0.5 + Math.sin(tt / dur * TAU + o * 2.1) * 0.5;
    const hair = go('hair', -headV * 0.10 - yawV * 0.03 + 0.02 * wind(0) + clamp(bodyV * 0.00004, -0.02, 0.02), 95, 8, dt), ahoge = go('ahoge', -headV * 0.2 - yawV * 0.06 + 0.07 * wind(0.5) - clamp(bodyV * 0.0002, -0.12, 0.12) + 0.07 * step, 130, 6, dt);
    const tail = go('tail', 0.08 * wind(0.8) - chestV * 0.2 + clamp(bodyV * 0.0009, -0.55, 0.35) + (walking ? 0.10 + 0.08 * step : 0), 60, 7, dt), tail2 = go('tail2', tail * 0.6 + 0.10 * wind(1.7), 70, 7, dt);
    const front = go('front', 0.04 * wind(1.2) - chestR - chestV * 0.2 + (walking ? 0.10 + 0.07 * step : 0), 70, 7, dt), front2 = go('front2', front * 0.8 + 0.07 * wind(2) + 0.06 * step, 80, 7, dt);

    const wup = (k, sgn) => ({ x: sgn * (k - 1) * 14, y: (1 - k) * 30, r: sgn * (0.3 + (1 - k) * 1.25 + beat * 0.05) }), wfore = (k, sgn) => ({ r: sgn * (mix(0.8, -0.45, ease(0, 0.6, k)) + beat * 0.3) });
    rig.solve({
      ...B,
      root: { y: rootY, sx: 1 + squash * 0.6, sy: 1 - squash }, hips: { x: hx, y: hy, r: sway * 0.008 }, chest: { r: chestR, sy: 1 + br * 0.012, sx: 1 + br * 0.005 },
      head: { r: headR - st.yaw * 0.08 + lean * 0.3, x: sway * 2.2, y: br * -2.4 + crouch * 7 - air * 5 + (walking ? 2.5 * Math.cos(tt / WALK_CYCLE * 2 * TAU) : 0) }, hair: { r: hair }, ahoge: { r: ahoge },
      arm_L: { r: armL + raise.L.pre }, fore_L: { r: -foreL }, hand_L: { r: foreL * 0.2 }, arm_R: { r: armR - raise.R.pre - Math.min(point, POINT_SWAP) / POINT_SWAP * 0.42 }, fore_R: { r: walking ? -0.16 : 0.05 },
      wup_R: wup(raise.R.k, 1), wfore_R: wfore(raise.R.k, 1), whand_R: { r: beat * 0.12 }, wup_L: wup(raise.L.k, -1), wfore_L: wfore(raise.L.k, -1), whand_L: { r: -beat * 0.12 },
      pup_R: { r: 1.05 * (1 - pt) + 0.02 * nod, y: (1 - pt) * 10 }, pfore_R: { r: 0.28 * Math.sin(Math.PI * pt) - 0.05 * nod }, phand_R: { r: 0.2 * (1 - pt) - 0.07 * nod },
      scarf_tail: { r: tail }, scarf_tail2: { r: tail2 }, scarf_front: { r: front }, scarf_front2: { r: front2 },
    });
  };
  return { st, pose, get clip() { return clip; }, play: (n) => { clip = n; sp = {}; prev = null; st.hand.L = st.hand.R = 'fist'; st.show = {}; for (let i = -Math.round(CLIPS[n] * 30); i < 0; i++) pose(i / 30); } };
}
