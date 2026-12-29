// 2D 全身角色：acts.js 的姿勢 → 骨頭角度。頭髮、呆毛、圍巾、衣襬用彈簧，被身體帶著慢半拍跟上。
import { WALK_CYCLE, clamp, ease } from './clips.js';
import { ACTS, actAt } from './acts.js';
import { blinkTimes, lidAt, speech, talkAt, withMood } from './face.js';
import { spring } from './rig.js';

const TAU = Math.PI * 2;
const GRIP = 0.3;                                                   // 前臂抬到這個程度時換手掌
// 手臂姿勢，單位是度：上臂 up（0 朝下、90 往外平伸、180 朝上）、手肘 bend（正的往外折、負的往身體內側折）、手腕 hand；
// slide 是肩膀的位移；depth 是抬到一半時前臂朝鏡頭伸出的角度，手才會從身側直接到胸前，不用繞到外面；
// curl 是抬到一半時手腕多往上翻的角度；direct 是手腕走直線到定位，前臂因此短暫朝鏡頭縮短；grow 是手掌由小變大；palm 是手掌圖，省略時跟動作同名
const ARM = {
  wave: { up: 98, bend: 58, hand: 0, slide: [0, -6], depth: 0 },
  point: { up: 100, bend: 6, hand: 0, slide: [4, -4], depth: 0 },
  thumb: { up: 72, bend: 62, hand: 0, slide: [2, -3], depth: 0 },
  think: { up: 18, bend: -180, hand: 22, slide: [10, 5], depth: 62, grow: true },
  hold: { up: 6, bend: -90, hand: -14, slide: [0, 4], depth: 0, direct: true, grow: true },
  clap: { up: 30, bend: -170, hand: -22, slide: [0, 0], depth: 64, curl: -42 },
  beckon: { up: 78, bend: 74, hand: -4, slide: [0, -4], depth: 40, grow: true, palm: 'cover' },
  above: { up: 100, bend: 54, hand: 20, slide: [2, -8], depth: 0, grow: true, palm: 'point' },
  below: { up: 56, bend: -50, hand: -12, slide: [2, 0], depth: 0, grow: true, palm: 'point' },
  ok: { up: 72, bend: 78, hand: 0, slide: [2, -3], depth: 40, grow: true },
  guard: { up: 46, bend: 112, hand: 8, slide: [0, -6], depth: 58, grow: true, palm: 'wave' },
  pump: { up: 108, bend: 66, hand: 0, slide: [0, -8], depth: 50, grow: true },
  stretch: { up: 130, bend: 34, hand: 0, slide: [0, -14], depth: 50, grow: true, palm: 'pump' },
  cover: { up: 56, bend: 156, hand: -12, slide: [-34, -14], depth: 72, grow: true },
};
const RAD = Math.PI / 180;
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
  const st = { yaw: 0, pitch: 0, lookX: 0, lookY: 0, eyeOpen: 1, wink: 0, jelly: 0, belly: [661, 793], poke: { x: 0 }, pokeAt: [0, 0], hand: { L: 'fist', R: 'fist' }, arm: { L: { up: 0, bend: 0, hand: 0 }, R: { up: 0, bend: 0, hand: 0 } }, show: {}, brow: 0, blush: 0, gape: 0, gapeX: 1, flow: {} };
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
    st.eyeOpen *= 1 - (f.doze || 0);
    st.wink = f.wink;
    st.show.happy = happy ? 1 : 0;
    st.show.open = f.mouth > 0.06 ? 1 : 0;
    st.gape = mix(-1.35, 0.15, clamp(f.mouth)) + 1.5 * f.wow;
    st.gapeX = mix(mix(0.62, 1.08, clamp(f.mouth)) * f.wide, 0.92, f.wow);
    st.mouthY = smile ? mix(0.8, 1.25, clamp(f.grin)) : 1 - 2 * ease(0.26, 0.46, f.grin);   // 畫出來的嘴：微笑直接用，下彎的翻過來
    st.brow = -0.45 * f.brow;
    st.blush = clamp((f.blush - 0.55) * 1.6);
  };

  const [restUp, restBend] = rig.data.limb.rest;
  /** 前臂朝鏡頭轉 depth 之後，畫面上看到的手肘角度與長度比例 */
  const toward = (bend, depth) => {
    const x = Math.sin(bend) * Math.cos(depth), y = Math.cos(bend), seen = Math.atan2(x, y);
    return { bend: seen + TAU * Math.round((bend - seen) / TAU), reach: Math.hypot(x, y) };
  };
  /** 手腕從角度 a 直線移到角度 b，走到 k 時的手肘角度與長度比例 */
  const between = (a, b, k) => {
    const x = mix(Math.sin(a), Math.sin(b), k), y = mix(Math.cos(a), Math.cos(b), k);
    return { bend: Math.atan2(x, y), reach: Math.min(1, Math.hypot(x, y)) };
  };
  /** 手臂角度：垂手與動作姿勢之間內插，再加上細部擺動。poses 是 [動作, [上臂, 前臂, 手掌的程度]] */
  const armOf = (moves, poses) => {
    const part = (key, i, rest) => rest * (1 - poses.reduce((n, [, k]) => n + k[i], 0))
      + poses.reduce((n, [name, k]) => n + ARM[name][key] * RAD * k[i], 0) + moves.reduce((n, m) => n + m[key], 0);
    const depth = poses.reduce((n, [name, k]) => n + ARM[name].depth * RAD * Math.sin(Math.PI * clamp(k[1])), 0);
    const curl = poses.reduce((n, [name, k]) => n + (ARM[name].curl || 0) * RAD * Math.sin(Math.PI * clamp(k[1])), 0);
    const slide = [0, 1].map((i) => poses.reduce((n, [name, k]) => n + ARM[name].slide[i] * k[0], 0));
    const [line, along] = poses.find(([name, k]) => ARM[name].direct && k[1] > 0) || [], from = restBend + moves.reduce((n, m) => n + m.bend, 0);
    const fore = line ? between(from, ARM[line].bend * RAD, along[1]) : toward(part('bend', 1, restBend), depth);
    // 換成動作的手掌時由小變大，跟垂手的拳頭接得起來
    const size = mix(0.62, 1, ease(GRIP, 0.8, Math.max(0, ...poses.map(([, k]) => k[1]))));
    return { up: part('up', 0, restUp), hand: part('hand', 2, 0) + curl, slide, size: poses.some(([name, k]) => ARM[name].grow && k[1] > GRIP) ? size : 1, ...fore };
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
    const f = withMood({ ...face, eye: lidAt(line.blinks, tt) }, mood, talk), lift = b.lift || { L: ZERO, R: ZERO }, beat = b.beat || ZERO, point = b.point || ZERO, nod = b.nod || ZERO, think = b.think || ZERO, hold = b.hold || ZERO, clap = b.clap || ZERO, shut = b.shut || [1, 1, 1], thumb = b.thumb || ZERO, arms = b.arms || {};
    st.show = { side: walking ? 1 : 0 };
    express(f);
    st.yaw = go('yaw', b.yaw, 700, 42, dt); st.turn = b.turn; st.pitch = b.pitch + 0.03 * extra;
    st.lookX = go('lx', f.look[0] * 5, 420, 34, dt); st.lookY = go('ly', f.look[1] * 4, 420, 34, dt);
    st.jelly = go('jelly', br * 0.04 + b.squash, 260, 9, dt);

    const dip = 1 - (b.bow || 0) * 0.16, chestR = b.lean * 0.5 + b.twist + 0.004 * br, headR = b.headR + 0.03 * extra;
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

    // 垂著的手臂：手肘和手掌被上臂拖著走
    const swayL = b.armL + 0.02 + 0.02 * br, swayR = -b.armR + 0.02 + 0.02 * br, lagL = swayL - go('armL', swayL, 240, 20, dt), lagR = swayR - go('armR', swayR, 240, 20, dt);
    // 動作中的細部：揮手的左右擺、講話時點手、拍手的開合、思考時點下巴
    const apart = shut.map((v) => 1 - v), tap = b.tap || 0, wag = { up: beat[0] * 0.05, bend: -beat[1] * 0.3, hand: -beat[2] * 0.2 }, still = { up: 0, bend: 0, hand: 0 };
    const clapOpen = { up: 0.10 * apart[0], bend: -0.22 * apart[1], hand: 0.10 * apart[2] };
    const poses = {
      L: [['wave', lift.L], ['clap', clap], ['hold', hold], ...(arms.L || [])],
      R: [['wave', lift.R], ['point', point], ['think', think], ['thumb', thumb], ['clap', clap], ...(arms.R || [])],
    };
    st.arm = {
      L: armOf([{ up: swayL, bend: -b.foreL - lagL * 0.7, hand: b.handL - lagL * 0.6 }, lift.L[1] ? wag : still, clapOpen, b.wagL || still], poses.L),
      R: armOf([{ up: swayR, bend: -b.foreR - lagR * 0.7, hand: -b.handR - lagR * 0.6 }, wag, clapOpen, { up: 0.02 * nod[0], bend: 0.05 * nod[1], hand: 0.08 * nod[2] - 0.10 * tap }, b.wagR || still], poses.R),
    };
    for (const s of ['L', 'R']) {
      const [name] = poses[s].find(([, k]) => k[1] > GRIP) || [b.open[s] ? 'open' : 'fist'];
      st.hand[s] = ARM[name]?.palm || name;
      st.arm[s].flap = b.flap || 0;
    }
    st.signs = b.signs || {};

    rig.solve({
      ...legs(b, hx, hy), ...(side ? side.bones : {}),
      root: { y: b.rootY, sx: (1 + b.squash * 0.6) * (1 - b.away), sy: (1 - b.squash) * (1 - b.away) }, hips: { x: hx, y: hy, r: -b.twist * 0.6 },
      chest: { r: chestR, y: walking ? 5 * Math.cos((tt / WALK_CYCLE - 0.06) * 2 * TAU) : 30 * (b.bow || 0), sy: (1 + br * 0.013) * dip, sx: 1 + br * 0.006 },
      head: { r: headR - st.yaw * 0.08 + b.lean * 0.3 - chestR * 0.45, x: b.headX, y: br * -2.6 + b.headY + 3 * extra, sy: 1 / dip }, hair: { r: hair }, ahoge: { r: 0 },
      scarf_tail: { r: tail }, scarf_tail2: { r: tail2 }, scarf_front: { r: front, y: -22 * Math.abs(st.yaw) }, scarf_front2: { r: front2 },
    });
  };

  /** 換動作。先空跑一輪，讓彈簧進入循環狀態 */
  const play = (name, options = {}) => {
    clip = name; mood = options.mood || 'auto'; seed = options.seed || 1; lines = {}; sp = {}; prev = null;
    if (!options.soft) for (let i = -Math.round(ACTS[name].dur * 30); i < 0; i++) pose(i / 30);
  };
  return { st, pose, play, get clip() { return clip; } };
}
