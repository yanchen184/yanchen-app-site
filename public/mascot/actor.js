// 2D 全身角色：acts.js 的姿勢 → 骨頭角度。頭髮、呆毛、圍巾、衣襬用彈簧，被身體帶著慢半拍跟上。
import { WALK_CYCLE, clamp, ease } from './clips.js';
import { ACTS, actAt } from './acts.js';
import { blinkTimes, lidAt, speech, talkAt, withMood } from './face.js';
import { spring } from './rig.js';

const TAU = Math.PI * 2;
const SWAP = 0.24, POINT_SWAP = 0.3, BENT_SWAP = 0.34;              // 手臂抬到這個程度時換成另一張圖
const GROUND = 1242, FRONT_LEG = 242;                               // 地面高度；正面腿從髖到腳踝的長度
const SIDE = { hip: 872, knee: 988, ankle: 1118, heel: -58, toe: 98 };
const mix = (a, b, k) => a + (b - a) * k;
const ZERO = [0, 0, 0];

/** 側面腿在步伐相位 p 的角度。順時針為正，往畫面右邊走 */
const stride = (p) => {
  const a = p * TAU, swing = clamp((p - 0.5) / 0.5);
  const thigh = -0.05 - 0.44 * Math.cos(a);
  const knee = 0.08 + 0.10 * Math.sin(clamp(p / 0.4) * Math.PI) + 0.92 * Math.sin(Math.PI * ease(0, 1, swing ** 0.8)) * (p > 0.5 ? 1 : 0) + 0.25 * ease(0.36, 0.5, p) * (1 - ease(0.5, 0.62, p));
  // 腳掌對地面的角度：落地腳跟先著地，離地腳尖朝下，空中收平
  const foot = -0.26 * (1 - ease(0, 0.13, p)) + 0.5 * ease(0.34, 0.52, p) * (1 - ease(0.58, 0.85, p)) - 0.26 * ease(0.86, 1, p);
  return { thigh, knee, foot };
};
/** 腳底最低點離髖關節多遠 */
const reachOf = ({ thigh, knee, foot }) => {
  const y = Math.cos(thigh) * (SIDE.knee - SIDE.hip) + Math.cos(thigh + knee) * (SIDE.ankle - SIDE.knee), sole = GROUND - SIDE.ankle;
  return y + Math.max(...[SIDE.heel, SIDE.toe].map((x) => Math.sin(foot) * x + Math.cos(foot) * sole));
};

export function createActor(rig) {
  const smile = rig.data.mouth?.smile;
  const st = { yaw: 0, pitch: 0, lookX: 0, lookY: 0, eyeOpen: 1, wink: 0, jelly: 0, belly: [661, 793], poke: { x: 0 }, pokeAt: [0, 0], hand: { L: 'fist', R: 'fist' }, show: {}, brow: 0, blush: 0, gape: 0, gapeX: 1, flow: {} };
  let sp = {}, prev = null, clip = 'idle', mood = 'auto', seed = 1, lines = {};

  const go = (n, to, k, d, dt) => { sp[n] = spring(sp[n] || { x: to, v: 0 }, to, k, d, dt); return sp[n].x; };
  /** 一串彈簧，後一節追前一節：根部先動，末端最後到 */
  const trail = (n, x, y, k, d, dt) => {
    const out = [];
    for (let i = 0, a = x, b = y; i < 3; i++) { a = go(`${n}x${i}`, a, k, d, dt); b = go(`${n}y${i}`, b, k, d, dt); out.push([a, b]); }
    return out;
  };

  /** 這一輪循環的眨眼與台詞，每一輪都不同 */
  const lineFor = (loop) => {
    const key = `${clip}/${mood}/${loop}`;
    if (!lines[key]) {
      const { dur, words } = ACTS[clip], n = seed * 97 + loop, parts = mood === 'talk' ? [[0.15, dur - 0.2]] : words || [];
      lines = { [key]: { blinks: blinkTimes(dur, n), words: parts.flatMap(([a, b], i) => speech(a, b, n * 3 + i)) } };
    }
    return lines[key];
  };

  const express = (f) => {
    // 笑眼先閉上再換成彎彎的線，中間不跳格
    const happy = f.smile >= 0.5, shut = happy ? ease(0.5, 1, f.smile) : 1 - ease(0, 0.5, f.smile);
    st.eyeOpen = happy ? shut : f.eye * shut * (1 + 0.16 * f.wow);
    st.wink = f.wink;
    st.show.happy = happy ? 1 : 0;
    st.show.open = f.mouth > 0.06 ? 1 : 0;
    st.gape = mix(-1.35, 0.15, clamp(f.mouth)) + 1.5 * f.wow;
    st.gapeX = mix(mix(0.62, 1.08, clamp(f.mouth)) * f.wide, 0.92, f.wow);
    st.mouthY = smile ? mix(0.8, 1.25, clamp(f.grin)) : 1 - 2 * ease(0.26, 0.46, f.grin);   // 畫出來的嘴：微笑直接用，下彎的翻過來
    st.brow = -0.45 * f.brow;
    st.blush = clamp((f.blush - 0.55) * 1.6);
  };

  const legs = (b, hx, hy) => {
    if (clip === 'walk') return {};
    // 腳釘在地上，髖部左右移或下沉時由大腿角度和長度補回來
    return Object.fromEntries([['L', 1], ['R', -1]].flatMap(([s, k]) => {
      const len = Math.hypot(FRONT_LEG - hy, hx), a = Math.atan2(hx, FRONT_LEG - hy), bow = 0.16 * b.crouch * k + b.spread * k, bend = -0.5 * b.spread * k - 0.32 * b.crouch * k, sy = (len / FRONT_LEG) * (1 - 0.10 * b.air);
      return [[`thigh_${s}`, { r: a + bow, sy }], [`calf_${s}`, { r: bend }], [`foot_${s}`, { r: -(a + bow + bend) + 0.30 * b.air * k, sy: 1 / sy }]];
    }));
  };
  const walkLegs = (tt) => {
    const p = (tt / WALK_CYCLE) % 1, N = stride(p), F = stride((p + 0.5) % 1), out = {};
    for (const [s, l] of [['N', N], ['F', F]]) { out[`sthigh_${s}`] = { r: l.thigh }; out[`sshin_${s}`] = { r: l.knee }; out[`sfoot_${s}`] = { r: l.foot - l.thigh - l.knee }; }
    return { bones: out, hy: GROUND - Math.max(reachOf(N), reachOf(F)) - SIDE.hip };
  };

  /** 擺出目前動作在 t 秒的姿勢 */
  const pose = (t, dt = 1 / 30) => {
    const { dur } = ACTS[clip], loop = Math.floor(t / dur + 1e-6), tt = Math.max(0, t - loop * dur), line = lineFor(loop), talk = talkAt(line.words, tt), walking = clip === 'walk';
    const { body: b, face } = actAt(clip, tt, talk), br = b.breath, side = walking ? walkLegs(tt) : null;
    const hx = b.hipX, hy = side ? side.hy : b.hipY, extra = mood === 'talk' && clip !== 'point' ? talk.stress : 0;
    const f = withMood({ ...face, eye: lidAt(line.blinks, tt) }, mood, talk), lift = b.lift || { L: ZERO, R: ZERO }, beat = b.beat || ZERO, point = b.point || ZERO, nod = b.nod || ZERO, think = b.think || ZERO, clap = b.clap || ZERO, shut = b.shut || [1, 1, 1], thumb = b.thumb || ZERO;
    st.show = { side: walking ? 1 : 0 };
    express(f);
    st.hand.L = b.open.L ? 'open' : 'fist'; st.hand.R = b.open.R ? 'open' : 'fist';
    st.yaw = go('yaw', b.yaw, 700, 42, dt); st.pitch = b.pitch + 0.03 * extra;
    st.lookX = go('lx', f.look[0] * 5, 420, 34, dt); st.lookY = go('ly', f.look[1] * 4, 420, 34, dt);
    st.jelly = go('jelly', br * 0.04 + b.squash, 260, 9, dt);

    // 換圖：還沒到 SWAP 前動垂手的圖，過了之後改動另一張
    const swap = (u, at) => ({ pre: clamp(u / at, -0.6, 1), show: u > at ? 1 : 0, k: (v) => (v - at) / (1 - at) });
    const R = swap(lift.R[0], SWAP), L = swap(lift.L[0], SWAP), P = swap(point[0], POINT_SWAP), H = swap(think[0], BENT_SWAP), C = swap(clap[0], BENT_SWAP), T = swap(thumb[0], POINT_SWAP);
    Object.assign(st.show, { raiseR: R.show, raiseL: L.show, pointR: P.show, think: H.show, clap: C.show, thumb: T.show });

    const chestR = b.lean * 0.5 + b.twist + 0.004 * br, headR = b.headR + 0.03 * extra;
    const next = { head: headR, yaw: st.yaw, y: b.rootY + hy, x: hx, chest: chestR, pitch: b.headY };
    const v = (n) => (prev ? (next[n] - prev[n]) / dt : 0);
    const headV = v('head'), yawV = v('yaw'), bodyV = v('y'), hipV = v('x'), chestV = v('chest'), nodV = v('pitch'), step = walking ? Math.sin(tt / WALK_CYCLE * 2 * TAU) : 0;
    prev = next;
    const wind = (o) => Math.sin(tt / dur * TAU * Math.max(1, Math.round(dur / 2)) + o) * 0.6 + Math.sin(tt / dur * TAU + o * 2.1) * 0.4;

    // 側轉、轉頭、上下移動的速度帶動末端往反方向甩
    const drag = clamp(-yawV * 11 - headV * 34 - hipV * 0.05, -34, 34), fall = clamp(-(bodyV + nodV) * 0.035, -26, 26);
    st.flow = {
      hair: trail('hair', drag * 0.8 + 3.2 * wind(0) - 3 * step, fall * 0.55, 190, 12, dt),
      ahoge: trail('ahoge', drag * 0.55 + 7 * wind(0.6) + 5 * step, fall * 0.7, 120, 7, dt),
      hem: trail('hem', clamp(-hipV * 0.10 - chestV * 30, -16, 16) + 1.4 * wind(1.1) + 3 * step, clamp(-bodyV * 0.02, -13, 13), 210, 12, dt),
    };
    const hair = go('hair', -headV * 0.05 - yawV * 0.015, 95, 8, dt);
    const tail = go('tail', 0.08 * wind(0.8) - chestV * 0.35 - hipV * 0.0012 + clamp(bodyV * 0.0009, -0.55, 0.35) + (walking ? 0.12 + 0.09 * step : 0), 60, 6, dt), tail2 = go('tail2', tail * 0.75 + 0.09 * wind(1.9), 62, 5.5, dt);
    const front = go('front', 0.035 * wind(1.2) - chestR - chestV * 0.3 - hipV * 0.0011 - yawV * 0.02 + (walking ? 0.10 + 0.07 * step : 0), 70, 6, dt), front2 = go('front2', front * 0.9 + 0.06 * wind(2.1) + 0.06 * step, 72, 5.5, dt);

    const wup = (s, sgn, S) => { const k = S.k(s[0]); return { x: sgn * (k - 1) * 14, y: (1 - k) * 30, r: sgn * (0.3 + (1 - k) * 1.25 + beat[0] * 0.05) }; };
    const wfore = (s, sgn, S) => ({ r: sgn * (mix(0.8, -0.45, ease(0, 0.6, S.k(s[1])) + Math.max(0, S.k(s[1]) - 1)) + beat[1] * 0.3) });
    const wrist = (s, S) => clamp((S.k(s[0]) - S.k(s[2])) * 0.9, -0.5, 0.5);
    const pt = point.map(P.k), hk = think.map(H.k), ck = clap.map(C.k), tk = thumb.map(T.k);
    // 垂著的手臂：手肘和手掌被上臂拖著走
    const armL = b.armL + 0.02 + 0.02 * br + L.pre * 0.35 * (lift.L[0] ? 1 : 0) - C.pre * -0.26 * (clap[0] ? 1 : 0), armR = b.armR - 0.02 - 0.02 * br - (lift.R[0] ? R.pre * 0.35 : 0) - (point[0] ? P.pre * 0.42 : 0) - (think[0] ? H.pre * 0.3 : 0) - (clap[0] ? C.pre * 0.26 : 0) - (thumb[0] ? T.pre * 0.42 : 0);
    const lagL = armL - go('armL', armL, 240, 20, dt), lagR = armR - go('armR', armR, 240, 20, dt);
    const inward = (think[0] ? H.pre : 0) + (clap[0] ? C.pre : 0);

    rig.solve({
      ...legs(b, hx, hy), ...(side ? side.bones : {}),
      root: { y: b.rootY, sx: 1 + b.squash * 0.6, sy: 1 - b.squash }, hips: { x: hx, y: hy, r: -b.twist * 0.6 },
      chest: { r: chestR, sy: 1 + br * 0.013, sx: 1 + br * 0.006 },
      head: { r: headR - st.yaw * 0.08 + b.lean * 0.3 - chestR * 0.45, x: b.headX, y: br * -2.6 + b.headY + 3 * extra + (walking ? 2.5 * Math.cos((tt / WALK_CYCLE - 0.06) * 2 * TAU) : 0) }, hair: { r: hair }, ahoge: { r: 0 },
      arm_L: { r: armL }, fore_L: { r: -0.05 - b.foreL - lagL * 0.7 - (clap[0] ? C.pre * 0.8 : 0) }, hand_L: { r: b.handL - lagL * 0.6 },
      arm_R: { r: armR }, fore_R: { r: 0.05 + b.foreR - lagR * 0.7 + inward * 0.8 }, hand_R: { r: b.handR - lagR * 0.6 },
      wup_R: wup(lift.R, 1, R), wfore_R: wfore(lift.R, 1, R), whand_R: { r: beat[2] * 0.2 + wrist(lift.R, R) }, wup_L: wup(lift.L, -1, L), wfore_L: wfore(lift.L, -1, L), whand_L: { r: -beat[2] * 0.2 - wrist(lift.L, L) },
      pup_R: { r: 1.05 * (1 - pt[0]) + 0.02 * nod[0], y: (1 - pt[0]) * 10 }, pfore_R: { r: 0.55 * (pt[0] - pt[1]) + 0.24 * Math.sin(Math.PI * clamp(pt[1])) - 0.05 * nod[1] }, phand_R: { r: 0.8 * (pt[1] - pt[2]) + 0.12 * (1 - pt[2]) - 0.08 * nod[2] },
      think_up: { r: -0.34 * (1 - hk[0]), y: (1 - hk[0]) * 8 }, think_fore: { r: -1.45 * (1 - hk[1]) + 0.02 * br }, think_hand: { r: -0.4 * (1 - hk[2]) + 0.10 * (b.tap || 0) },
      clap_R_up: { r: -0.22 * (1 - ck[0]) - 0.05 * (1 - shut[0]) }, clap_R_fore: { r: -1.3 * (1 - ck[1]) - 0.05 + 0.35 * (1 - shut[1]) }, clap_R_hand: { r: -0.35 * (1 - ck[2]) + 0.10 * (1 - shut[2]) },
      clap_L_up: { r: 0.22 * (1 - ck[0]) + 0.05 * (1 - shut[0]) }, clap_L_fore: { r: 1.3 * (1 - ck[1]) + 0.05 - 0.35 * (1 - shut[1]) }, clap_L_hand: { r: 0.35 * (1 - ck[2]) - 0.10 * (1 - shut[2]) },
      thumb_up: { r: 0.95 * (1 - tk[0]), y: (1 - tk[0]) * 10 }, thumb_fore: { r: 0.75 * (1 - tk[1]) }, thumb_hand: { r: 0.35 * (1 - tk[2]) },
      scarf_tail: { r: tail }, scarf_tail2: { r: tail2 }, scarf_front: { r: front }, scarf_front2: { r: front2 },
    });
  };

  /** 換動作。先空跑一輪，讓彈簧進入循環狀態 */
  const play = (name, options = {}) => {
    clip = name; mood = options.mood || 'auto'; seed = options.seed || 1; lines = {}; sp = {}; prev = null;
    if (!options.soft) for (let i = -Math.round(ACTS[name].dur * 30); i < 0; i++) pose(i / 30);
  };
  return { st, pose, play, get clip() { return clip; } };
}
