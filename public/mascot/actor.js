// 2D 全身角色：acts.js 的姿勢 → 骨頭角度。頭髮、呆毛、圍巾、衣襬用彈簧，被身體帶著慢半拍跟上。
import { clamp, ease } from './clips.js';
import { ACTS, actAt } from './acts.js';
import { createTails, drape, hangHair } from './cloth.js';
import { blinkTimes, lidAt, speech, talkAt, withMood } from './face.js';
import { GAITS, GROUND, createSteps } from './gait.js';
import { spring } from './rig.js';
import { createStage } from './stage.js';

const TAU = Math.PI * 2;
const GRIP = 0.3;                                                   // 前臂抬到這個程度時換手掌
// 手臂姿勢，單位是度：上臂 up（0 朝下、90 往外平伸、180 朝上）、手肘 bend（正的往外折、負的往身體內側折）、手腕 hand；
// slide 是肩膀的位移；depth 是抬到一半時前臂朝鏡頭伸出的角度，手才會從身側直接到胸前，不用繞到外面；
// roll 是定位時前臂朝鏡頭轉的角度，手肘折到底時手才到得了胸口和臉；curl 是抬到一半時手腕多往上翻的角度；direct 是手腕走直線到定位，前臂因此短暫朝鏡頭縮短；grow 是手掌由小變大；palm 是手掌圖，省略時跟動作同名
const ARM = {
  wave: { up: 98, bend: 58, hand: 0, slide: [0, -6], depth: 0 },
  point: { up: 100, bend: 6, hand: 0, slide: [4, -4], depth: 0 },
  thumb: { up: 72, bend: 62, hand: 0, slide: [2, -3], depth: 0 },
  think: { up: 18, bend: -143, roll: 90, hand: 22, slide: [10, 5], depth: 0, grow: true },
  hold: { up: 6, bend: -90, hand: -14, slide: [0, 4], depth: 0, direct: true, grow: true },
  clap: { up: 12, bend: -131, roll: 62, hand: -25, slide: [0, 0], depth: 18, curl: -42 },
  above: { up: 100, bend: 54, hand: 20, slide: [2, -8], depth: 0, grow: true, palm: 'point' },
  below: { up: 56, bend: -50, hand: -12, slide: [2, 0], depth: 0, grow: true, palm: 'point' },
};
const RAD = Math.PI / 180;
const FRONT_LEG = 242, ANKLE = 1122, TIPTOE = 18;                    // 正面腿從髖到腳踝的長度
const BLEND = 0.18;                                                 // 換動作時從目前姿勢接過去的秒數
const SWAP = 0.08;                                                  // 長髮的手臂從頭髮後面換到前面的秒數
// 跟著游標看：頭最多左右轉 0.5、往下 0.26、往上 0.34 弧度；眼睛另外再移動幾個單位
const LOOK = { yaw: 0.5, down: 0.26, up: 0.34, eyeX: 7, eyeY: 8 };
// 眼睛、頭、慢慢看過去的頭、慢慢回正的彈簧：[勁度, 阻尼]
const CHASE = { eyes: [620, 50], head: [160, 25], calm: [90, 19], back: [14, 7.5] };
const mix = (a, b, k) => a + (b - a) * k;
const ZERO = [0, 0, 0];

/** 兩組數值之間內插，缺的欄位以 rest 補 */
const blend = (a = {}, b = {}, k, rest) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((n) => [n, mix(a[n] ?? rest(n), b[n] ?? rest(n), k)]));
const boneRest = (n) => (n === 'sx' || n === 'sy' ? 1 : 0);

/** 朝右的走跑姿勢換成朝向 d（1 朝右、-1 朝左，中間是轉身途中）。左右手互換，amp 是擺動幅度 */
const facing = (b, d, amp) => {
  const right = (1 + d) / 2, side = (own, other, flip = -1) => amp * (own * right + flip * other * (1 - right)), turned = (v) => v * d * mix(0.5, 1, amp);
  return { ...b, lean: turned(b.lean), twist: turned(b.twist), turn: turned(b.turn), yaw: b.yaw * d, headR: turned(b.headR), headX: turned(b.headX),
    armL: side(b.armL, b.armR), armR: side(b.armR, b.armL), foreL: side(b.foreL, b.foreR, 1), foreR: side(b.foreR, b.foreL, 1), handL: side(b.handL, b.handR), handR: side(b.handR, b.handL) };
};

export function createActor(rig) {
  const smile = rig.data.mouth?.smile, { skirt } = rig.data, long = rig.data.bones.some((b) => b.name === 'long1'), tails = rig.data.tails && createTails(rig.data.tails);
  const st = { yaw: 0, pitch: 0, lookX: 0, lookY: 0, eyeOpen: 1, wink: 0, jelly: 0, belly: [661, 793], poke: { x: 0 }, pokeAt: [0, 0], hand: { L: 'fist', R: 'fist' }, arm: { L: { up: 0, bend: 0, hand: 0 }, R: { up: 0, bend: 0, hand: 0 } }, show: {}, brow: 0, blush: 0, gape: 0, gapeX: 1, flow: {} };
  const steps = createSteps(rig.data.sole, rig.data.hips), look = { x: 0, y: 0, on: 0, soft: false };
  const stage = createStage(rig.data.hips);
  let ride = null, dir = 1, face = { x: 1, v: 0 }, gaze = {}, from = null, now = null, since = 0, pressed = { x: 0, v: 0 };
  let sp = {}, prev = null, clip = 'idle', mood = 'auto', seed = 1, lines = {}, atop = {};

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
    const roll = poses.reduce((n, [name, k]) => n + (ARM[name].roll || 0) * RAD * clamp(k[1]), 0);
    const [line, along] = poses.find(([name, k]) => ARM[name].direct && k[1] > 0) || [], from = restBend + moves.reduce((n, m) => n + m.bend, 0);
    const fore = line ? between(from, ARM[line].bend * RAD, along[1]) : toward(part('bend', 1, restBend), depth + roll);
    // 換成動作的手掌時由小變大，跟垂手的拳頭接得起來
    const size = mix(0.62, 1, ease(GRIP, 0.8, Math.max(0, ...poses.map(([, k]) => k[1]))));
    return { up: part('up', 0, restUp), hand: part('hand', 2, 0) + curl, slide, size: poses.some(([name, k]) => ARM[name].grow && k[1] > GRIP) ? size : 1, ...fore };
  };

  const legs = (b, hx, hy) => {
    // 腳釘在地上，髖部左右移或下沉時由大腿角度和長度補回來
    return Object.fromEntries([['L', 1], ['R', -1]].flatMap(([s, k]) => {
      const len = Math.hypot(FRONT_LEG - hy, hx), a = Math.atan2(hx, FRONT_LEG - hy), bow = 0.16 * b.crouch * k + b.spread * k, bend = -0.5 * b.spread * k - 0.32 * b.crouch * k, sy = (len / FRONT_LEG) * (1 - 0.10 * b.air) * (1 - 0.24 * b.knee[s]), tall = 1 + TIPTOE * b.toe / (GROUND - ANKLE);
      return [[`thigh_${s}`, { r: a + bow, sy }], [`calf_${s}`, { r: bend }], [`foot_${s}`, { r: -(a + bow + bend) + 0.30 * b.air * k, sy: tall / sy }]];
    }));
  };
  /** 走跑時走一格。網站會先用 drive 告訴它身體實際移動多少，沒有的話就照標準速度原地走 */
  const march = (dt) => {
    const { stride, cycle } = GAITS[clip], move = ride || { dx: dir * stride / cycle * dt, dy: 0, facing: dir };
    dir = move.facing; ride = null;
    face = spring(face, dir, 520, 40, dt);
    steps.step(clip, move.dx, move.dy, dt, face.x < 0 ? -1 : 1);     // 跟畫面的鏡射同一格換邊
    return steps.legs();
  };
  /** 眼睛先到、頭後到，放開後兩者一起回正 */
  const follow = (dt) => {
    const chase = (n, to, [k, d]) => { gaze[n] = spring(gaze[n] || { x: 0, v: 0 }, to, k, d, dt); return gaze[n].x; };
    const { eyes, head, calm, back } = CHASE, turn = look.soft ? calm : head, away = look.soft && !look.on;
    return { on: chase('on', look.on, away ? back : [180, 27]), eon: chase('eon', look.on, away ? back : eyes), x: chase('x', look.x, turn), y: chase('y', look.y, turn), ex: chase('ex', look.x, eyes), ey: chase('ey', look.y, eyes) };
  };
  /** 頭或眼睛還在轉。已經停在要看的方向就不算 */
  const turning = () => {
    const off = (n, to) => Math.abs(to - (gaze[n]?.x || 0)) > 0.004 || Math.abs(gaze[n]?.v || 0) > 0.02;
    return off('on', look.on) || off('eon', look.on) || (look.on > 0 && (off('x', look.x) || off('y', look.y) || off('ex', look.x) || off('ey', look.y)));
  };

  /** 長髮的手臂收到頭髮後面 */
  const tuck = (s) => { atop = { ...atop, [s]: { on: false, k: 0 } }; return 0; };
  /** 長髮的手臂畫在頭髮前面的程度。舉起來才換到前面，放下來才換回去，換邊只花 SWAP 秒，頭髮才不會一直半透明 */
  const surface = (s, { up, bend }, dt) => {
    const was = atop[s], on = was?.on ? up > 0.45 || Math.abs(bend) > 0.45 : up > 0.87 || Math.abs(bend) > 0.6, k = was ? clamp(was.k + (on ? dt : -dt) / SWAP) : Number(on);
    atop = { ...atop, [s]: { on, k } };
    return k;
  };
  /** 擺出目前動作在 t 秒的姿勢 */
  const pose = (t, dt = 1 / 30) => {
    const { dur } = ACTS[clip], loop = Math.floor(t / dur + 1e-6), tt = Math.max(0, t - loop * dur), line = lineFor(loop), talk = talkAt(line.words, tt), gait = GAITS[clip], side = gait ? march(dt) : null;
    const { body: own, face: mien } = actAt(clip, gait ? steps.phase * gait.cycle : tt, talk, rig.data.limb), b = gait ? facing(own, face.x, Math.max(0.3, steps.pace)) : own, br = b.breath, eyes = follow(dt);
    since += dt;
    const k = from ? ease(0, BLEND, since) : 1, hx = mix(from?.hx ?? 0, b.hipX, k), hy = mix(from?.hy ?? 0, side ? side.hy : b.hipY, side ? 1 : k), extra = mood === 'talk' && clip !== 'point' ? talk.stress : 0;
    const f = withMood({ ...mien, eye: Math.max(lidAt(line.blinks, tt), mien.stare || 0) }, mood, talk), lift = b.lift || { L: ZERO, R: ZERO }, beat = b.beat || ZERO, point = b.point || ZERO, nod = b.nod || ZERO, think = b.think || ZERO, hold = b.hold || ZERO, clap = b.clap || ZERO, shut = b.shut || [1, 1, 1], thumb = b.thumb || ZERO, more = b.poses || {}, limbs = b.limbs || {};
    // 轉身經過正面的那一小段用正面的腿
    const seen = side && Math.abs(face.x) > 0.3 ? 1 : 0;
    st.show = { side: seen, right: seen && face.x > 0 ? 1 : 0, left: seen && face.x < 0 ? 1 : 0 }; st.mirror = seen && face.x < 0;
    if (eyes.on > 1e-3) { f.brow = mix(f.brow, 0.25 - 0.45 * eyes.y, eyes.on); f.grin = mix(f.grin, 0.45, eyes.on); }
    express(f);
    const tilt = eyes.y * (eyes.y > 0 ? LOOK.down : LOOK.up * (rig.data.neck ? 0.5 : 1));      // 脖子露出來的角色抬頭太多，脖子會拉得太長
    st.yaw = go('yaw', mix(b.yaw, eyes.x * LOOK.yaw, eyes.on), 700, 42, dt); st.turn = b.turn; st.pitch = mix(b.pitch + 0.03 * extra, tilt, eyes.on);
    st.lookX = mix(go('lx', f.look[0] * 5, 420, 34, dt), eyes.ex * LOOK.eyeX, eyes.eon); st.lookY = mix(go('ly', f.look[1] * 4, 420, 34, dt), eyes.ey * LOOK.eyeY, eyes.eon);
    st.jelly = go('jelly', br * 0.04 + b.squash, 260, 9, dt);

    const dip = 1 - b.bow * 0.30, bend = eyes.x * eyes.on, chestR = b.lean * 0.5 + b.twist + 0.004 * br + 0.025 * bend, headR = b.headR + 0.03 * extra + 0.03 * bend;
    const next = { head: headR, yaw: st.yaw, y: b.rootY + hy, x: hx, chest: chestR, pitch: b.headY };
    const v = (n) => (prev ? (next[n] - prev[n]) / dt : 0);
    const headV = v('head'), yawV = v('yaw'), bodyV = v('y'), hipV = v('x'), chestV = v('chest'), nodV = v('pitch'), step = side ? Math.sin(steps.phase * 2 * TAU) * steps.pace : 0, trailing = side ? face.x * steps.pace : 0;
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
    const tail = go('tail', 0.08 * wind(0.8) - chestV * 0.35 - hipV * 0.0012 + clamp(bodyV * 0.0009, -0.55, 0.35) + (trailing > 0 ? 0.12 : 0.5) * trailing + 0.09 * step, 60, 6, dt), tail2 = go('tail2', tail * 0.75 + 0.09 * wind(1.9), 62, 5.5, dt);
    const front = go('front', 0.035 * wind(1.2) - chestR - chestV * 0.3 - hipV * 0.0011 - yawV * 0.02 + 0.10 * trailing + 0.07 * step, 70, 6, dt), front2 = go('front2', front * 0.9 + 0.06 * wind(2.1) + 0.06 * step, 72, 5.5, dt);

    // 垂著的手臂：手肘和手掌被上臂拖著走
    const swayL = b.armL + 0.02 + 0.02 * br, swayR = -b.armR + 0.02 + 0.02 * br, lagL = swayL - go('armL', swayL, 240, 20, dt), lagR = swayR - go('armR', swayR, 240, 20, dt);
    // 動作中的細部：揮手的左右擺、講話時點手、拍手的開合、思考時點下巴
    const apart = shut.map((v) => 1 - v), tap = b.tap || 0, wag = { up: beat[0] * 0.05, bend: -beat[1] * 0.3, hand: -beat[2] * 0.2 }, still = { up: 0, bend: 0, hand: 0 };
    const clapOpen = { up: 0.36 * apart[0], bend: -0.22 * apart[1], hand: 0.10 * apart[2] };
    const poses = {
      L: [['wave', lift.L], ['clap', clap], ['hold', hold], ...(more.L || [])],
      R: [['wave', lift.R], ['point', point], ['think', think], ['thumb', thumb], ['clap', clap], ...(more.R || [])],
    };
    st.arm = {
      L: armOf([{ up: swayL, bend: -b.foreL - lagL * 0.7, hand: b.handL - lagL * 0.6 }, lift.L[1] ? wag : still, clapOpen], poses.L),
      R: armOf([{ up: swayR, bend: -b.foreR - lagR * 0.7, hand: -b.handR - lagR * 0.6 }, wag, clapOpen, { up: 0.02 * nod[0], bend: 0.05 * nod[1], hand: 0.08 * nod[2] - 0.10 * tap }, b.wagR || still], poses.R),
    };
    for (const s of ['L', 'R']) {
      const [name] = poses[s].find(([, k]) => k[1] > GRIP) || [b.open[s] ? 'open' : 'fist'], own = limbs[s];
      st.hand[s] = own?.palm || ARM[name]?.palm || name;
      // 自己指定路徑的手臂：垂手時的晃動照樣疊上去
      if (own) st.arm[s] = { slide: [0, 0], ...own, up: own.up + (s === 'L' ? swayL : swayR), size: own.palm ? own.size : 1 };
      st.arm[s].flap = b.flap || 0;
      st.show[`high_${s}`] = own && own.up > 1.75 ? 1 : 0;
    }
    if (b.hook) st.hand.R = 'hook';
    st.over = b.bow > 0.02; st.crown = b.bow;
    st.signs = b.signs || {};

    const bones = {
      root: { y: b.rootY - TIPTOE * b.toe, sx: (1 + b.squash * 0.6) * (1 - b.away), sy: (1 - b.squash) * (1 - b.away) }, hips: { r: side ? 0 : -b.twist * 0.6 },
      chest: { r: chestR, y: side ? 5 * Math.cos((steps.phase - 0.06) * 2 * TAU) * steps.pace : 12 * b.bow, sy: (1 + br * 0.013) * dip, sx: 1 + br * 0.006 },
      head: { r: headR - st.yaw * 0.08 + b.lean * 0.3 - chestR * 0.45, x: b.headX, y: br * -2.6 + b.headY + 3 * extra, sx: 1 + 0.10 * b.bow, sy: (1 + 0.02 * b.bow) / dip },
    };
    if (from) {
      if (k >= 1) from = null;
      else {
        for (const n of Object.keys(bones)) bones[n] = blend(from.bones[n], bones[n], k, boneRest);
        for (const s of ['L', 'R']) { const { slide, palm, ...arm } = st.arm[s], { slide: last, palm: held, ...was } = from.arm[s]; st.arm[s] = { ...blend(was, arm, k, (n) => (n === 'reach' || n === 'size' ? 1 : 0)), size: arm.size, slide: slide.map((v, i) => mix(last[i], v, k)) }; }
        st.pitch = mix(from.pitch, st.pitch, k); st.turn = mix(from.turn, st.turn, k);
      }
    }
    now = { hx, hy, bones, arm: st.arm, pitch: st.pitch, turn: st.turn };
    if (pressed.x || pressed.v) { pressed = spring(pressed, 0, 420, 13, dt); if (Math.abs(pressed.x) + Math.abs(pressed.v) < 1e-3) pressed = { x: 0, v: 0 }; st.poke = { x: pressed.x }; }

    const limbsBelow = { ...legs(b, hx, hy), ...(side ? side.bones : {}) };
    // 走跑時整條手臂都在側髮後面
    const rush = trailing * (clip === 'run' ? 1 : 0.4);
    st.front = b.front; st.sleeve = !!b.front;     // 1 是前臂畫在圍巾前面，0 是壓在圍巾下面
    if (long) st.front = Object.fromEntries(['L', 'R'].map((s) => [s, side ? tuck(s) : surface(s, st.arm[s], dt)]));
    if (long) for (const s of ['L', 'R']) st.show[`over_${s}`] = st.show[`high_${s}`] ? 0 : st.front[s];
    // 趴著時頭往後仰，背後的頭髮照樣貼著背，不跟著甩到旁邊
    const strands = long ? hangHair({ chest: chestR, tilt: (chestR + bones.head.r) * (1 - ease(0.2, 1.2, Math.abs(b.stage?.r || 0))), headV, yawV, hipV, chestV, rush, step, wind, dt }, go) : { bones: {} };
    if (long) {
      const lift = clamp(-(bodyV + nodV) * 0.07, -70, 26);
      st.flow.long = trail('long', strands.sway, lift - Math.abs(strands.sway) * 0.2, 130, 9, dt);
      st.flow.lock = trail('lock', 0, lift, 130, 9, dt);
    }

    const placed = stage.apply({
      ...limbsBelow, ...strands.bones, ...bones, hips: { ...bones.hips, x: hx, y: hy }, hair: { r: hair }, ahoge: { r: 0 },
      scarf_tail: { r: tail }, scarf_tail2: { r: tail2 }, scarf_front: { r: front, y: -22 * Math.abs(st.yaw) }, scarf_front2: { r: front2 },
    }, b, st, dt, clip);
    if (skirt) st.skirt = drape(skirt, { bones: placed, side: st.show.side, bodyV, hipV, trailing: Math.abs(trailing), step, wind: wind(0.4), phase: steps.phase * TAU, lying: st.hug, dt }, go, (n, x) => { sp[n] = { x, v: 0 }; });
    rig.settle(st);
    rig.solve(placed, st);
    // 坐、趴、起身與換動作時，身體往上讓到最低的地方剛好在地面。走路時踩住的腳留在原地，不調
    st.floor = stage.grounded && !gait ? GROUND - 6 : Infinity;
    const under = stage.grounded && (!gait || stage.rising) ? rig.lowest(st) - GROUND : 0;
    if (under > 0) rig.solve({ ...placed, root: { ...placed.root, y: placed.root.y - under } }, st);
    if (tails) st.cords = tails.step({ L: rig.spot('tie_L', st), R: rig.spot('tie_R', st) }, { L: { flow: -rush, flutter: 0.04 * wind(0.3) }, R: { flow: -rush, flutter: 0.04 * wind(1.4) } }, dt);
  };

  /** 換動作。預設先空跑一輪，讓彈簧進入循環狀態；soft 是從目前的姿勢接過去 */
  const play = (name, { mood: tone = 'auto', seed: n = 1, soft = false, facing: way = 1 } = {}) => {
    const moving = GAITS[clip] && GAITS[name] && soft;
    clip = name; mood = tone; seed = n; lines = {}; prev = null; since = 0; look.soft = false;
    from = soft ? now : null;
    if (!soft) { sp = {}; atop = {}; tails?.reset(); }
    if (GAITS[name] && !moving) { dir = way; face = { x: soft ? 0 : way, v: 0 }; steps.reset(name, way, soft ? undefined : -1 / 30 / GAITS[name].cycle); }
    if (!soft) for (let i = -Math.round(ACTS[name].dur * 30); i < 0; i++) pose(i / 30);
  };
  return {
    st, pose, play, steps,
    /** 看向哪裡：x、y 是 -1～1，on 為 false 時回正。soft 是轉得比較慢；換動作時取消 */
    look: (x, y, on = true, soft = false) => {
      if (on && (gaze.on?.x || 0) < 0.01) gaze = {};      // 從正前方開始轉，不從上次看的地方
      if (on) { look.x = x; look.y = y; }
      look.on = on ? 1 : 0; look.soft = soft;
    },
    /** 手指按下的地方凹一下，座標是骨架座標 */
    press: (x, y) => { st.pokeAt = [x, y]; pressed = { x: 0.12, v: 9 }; },
    /** 走跑時，這一格身體實際移動的距離（骨架單位）與朝向 */
    drive: (dx, dy, way) => { ride = { dx, dy, facing: way }; },
    get clip() { return clip; },
    /** 正從坐或趴的姿勢起身，腳還沒站直 */
    get rising() { return stage.rising; },
    get busy() { return turning() || pressed.x !== 0; },
  };
}
