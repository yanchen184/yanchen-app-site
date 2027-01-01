// 被拎、甩暈、丟出去、撲、趴、坐、睡這一組動作。跟著手勢變的數值由網站寫進 cue，其餘跟 acts.js 的格式相同。
import { addActs } from './acts.js';
import { clamp, ease, span } from './clips.js';
import { ankleAt, solveLeg } from './gait.js';
import { JOINTS, nearest } from './joints.js';
import { armPath, bump, curve } from './moves.js';

const TAU = Math.PI * 2;
const GROUND = 1242, SOLE = 124, HIPS = { N: [628, 872], F: [702, 872] };

/**
 * angle 是拎著時身體的傾角、swing 是角速度、lag 是腿落後身體的角度、spin 是在空中轉到的角度；dir 是面向（1 朝右）；
 * woozy 是暈的程度；lay 是趴下走到第幾秒、tuck 是在空中收成趴姿的程度；out 是探出來的程度、wall 是哪一側的邊；
 * look 是游標在哪個方向；seated 是坐著做；fall 是下墜的程度；
 * hurt 是撞到時閉眼的程度
 */
export const cue = { angle: 0, swing: 0, lag: 0, spin: 0, dir: 1, woozy: 0, out: 0, wall: 1, look: [0, 0], seated: false, fall: 0, lay: 0, tuck: 0, hurt: 0 };

const ACTS = {
  held: { name: '被拎起來', dur: 4 },
  fly: { name: '在空中翻滾', dur: 4 },
  drop: { name: '放下來', dur: 4 },
  land: { name: '站穩', dur: 0.5 },
  flop: { name: '趴平', dur: 0.95 },
  getup: { name: '爬起來', dur: 1.6 },
  dizzy: { name: '暈', dur: 4.2 },
  watch: { name: '頭跟著轉', dur: 4 },
  crouch: { name: '蹲低準備撲', dur: 0.95 },
  pounce: { name: '撲', dur: 0.42 },
  caught: { name: '撲到了', dur: 1.5 },
  angry: { name: '生氣', dur: 2.4 },
  itch: { name: '抓癢', dur: 1.9 },
  groom: { name: '整理儀容', dur: 3.2 },
  loaf: { name: '趴在底邊', dur: 6 },
  peek: { name: '探頭', dur: 5 },
  sitdown: { name: '坐下', dur: 0.55 },
  sit: { name: '坐著', dur: 8 },
  standup: { name: '站起來', dur: 0.5 },
  startle: { name: '從坐著嚇到彈起來', dur: 0.62 },
  yawn: { name: '打哈欠', dur: 1.9 },
  sleep: { name: '睡覺', dur: 6 },
};

/** 一隻手停在固定的位置。格式同 armPath 的一格 */
const hold = (limb, up, x, y, aim, palm = null, options, slide = [0, 0]) => ({ slide, ...armPath(limb, 1, [[0, up, x, y, aim], [2, up, x, y, aim]], options), palm, size: 1 });
const both = (own) => ({ L: own, R: own });
/** 朝右的姿勢換成朝左：左右手互換，偏轉反過來。側身時遠的那隻手（R）只有握拳的圖，open 要是 0 */
const facing = (b, dir) => (dir > 0 ? b : {
  ...b, ...Object.fromEntries(['lean', 'twist', 'turn', 'yaw', 'headR', 'headX', 'hipX'].map((n) => [n, -(b[n] || 0)])), limbs: b.limbs && { L: b.limbs.R, R: b.limbs.L }, ...(b.open && { open: { L: b.open.R, R: b.open.L } }), ...(b.front && { front: { L: b.front.R, R: b.front.L } }),
});
/** 腳轉到 pitch 時，鞋子最低的地方比腳踝低多少。long 是鞋子在畫面上的長度比例，鞋尖朝鏡頭時變短 */
const shoe = (pitch, long = 1) => Math.max(...[[-58, SOLE], [124, SOLE], [168, 112]].map(([x, y]) => x * long * Math.sin(pitch) + y * Math.cos(pitch)));
/** 側面的一條腿：腳踝放在 (x, y)，pitch 是鞋子的角度 */
const planted = (s, x, y, hipX, hipY, pitch = 0) => {
  const solve = (p) => solveLeg(x - HIPS[s][0] - hipX, y - Math.max(0, shoe(p) - shoe(pitch)) - HIPS[s][1] - hipY);
  // 蹲太低、腳踝轉不到時，腳跟離地
  let own = pitch, { thigh, knee } = solve(own);
  for (let i = 0; i < 3; i++) { own = thigh + knee + ankleAt(own, thigh + knee); ({ thigh, knee } = solve(own)); }
  return [thigh, knee, ankleAt(own, thigh + knee)];
};
const ANKLE = GROUND - SOLE;
const mix = (a, b, k) => a + (b - a) * k;
const mixAll = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

/** 坐在地上，兩腿往前伸、腳尖朝上，身體側著、臉朝前。on 是坐下去的程度 */
const seat = (on, dir = cue.dir) => {
  const hy = 300 * on, hx = -80 * on, leg = (s, x, y, pitch) => planted(s, x, y, hx, hy, pitch * on);
  return { yaw: 0.34, stage: { ground: true, pivot: [669, 872], x: hx * dir, y: hy, side: { dir, N: leg('N', mix(628, 782, on), mix(ANKLE, 1130, on), -1.12), F: leg('F', mix(702, 846, on), mix(ANKLE, 1122, on), -1.0) } } };
};
/** 身體上的一點：從髖部中心量，身體轉了 r、髖部中心在 at */
const onBody = ([x, y], r, at) => [at[0] + x * Math.cos(r) - y * Math.sin(r), at[1] + x * Math.sin(r) + y * Math.cos(r)];
const THIGH = 116, SHIN = 130, KNEE = 30;
/** 身體趴下去的程度 */
const lying = (r) => ease(0.2, 1.2, Math.abs(r));
/** 兩個髖關節離髖部中心多遠。趴下去時近的那條腿移到下面貼著地，low 是移了幾成 */
const HIP = { N: -41, F: 33 }, SETTLE = { N: 102, F: -30 };
const hipAt = (s, r, at, low = lying(r)) => onBody([HIP[s] + SETTLE[s] * low, 0], r, at);
/** 身體轉了 r、髖部中心在 at 時，把腳踝放到畫面上的一點；低於地面就抬到剛好貼地，再離地 up */
const step = (s, [x, y], pitch, up, r, at, low = lying(r), long = 1) => {
  const [hx, hy] = hipAt(s, r, at, low), solve = (p) => {
    const dy = Math.min(y, GROUND - shoe(p, long)) - up - hy, own = solveLeg(x - hx, dy), most = r - JOINTS.hip.flex * Math.PI / 180;
    if (own.thigh >= most) return own;
    // 大腿已經貼到肚子：停在那裡，小腿轉到腳踝的高度對為止
    return { thigh: most, knee: clamp(Math.acos(clamp((dy - THIGH * Math.cos(most)) / SHIN, -1, 1)) - most, 0, JOINTS.knee.bend * Math.PI / 180) };
  };
  // 腳踝轉不到 pitch 時，腳掌跟著小腿
  let own = pitch, { thigh, knee } = solve(own);
  for (let i = 0; i < 3; i++) { own = thigh + knee + ankleAt(own, thigh + knee); ({ thigh, knee } = solve(own)); }
  return { bones: [thigh - r, knee, ankleAt(own, thigh + knee), SETTLE[s] * low, long], knee: [hx - THIGH * Math.sin(thigh), hy + THIGH * Math.cos(thigh)] };
};
/** 趴著時手臂從胸口下面伸出來：肩膀移動多少 */
const TUCK = { L: [-10, 78], R: [20, -80] };
/** 把手腕放到畫面上的一點。aim 是手指朝向：0 朝下、正的朝右；手肘預設往身體內側折 */
const touch = (limb, s, [x, y], aim, r, at, outward = false) => {
  const way = s === 'R' ? 1 : -1, [ox, oy] = onBody(TUCK[s].map((v) => v * lying(r)), -r, [0, 0]), [sx, sy] = onBody([way * (limb.shoulder[0] - limb.mirror) * 0.98 + ox, limb.shoulder[1] - 872 + oy], r, at), [bx, by] = onBody([x - sx, y - sy], -r, [0, 0]), u = limb.elbow, f = limb.length - u, d = clamp(Math.hypot(bx, by), 20, u + f - 1);
  const open = Math.acos(clamp((u * u + d * d - f * f) / (2 * u * d), -1, 1)), up = nearest(Math.atan2(bx * way, by) + (outward ? -open : open), s === 'R' ? Math.PI / 3 : 0), deg = 180 / Math.PI;
  return hold(limb, up * deg, bx * way, by, way * (aim + r) * deg, null, { outward }, [ox * way, oy]);
};
/** 兩個手臂姿勢之間 */
const between = (a, b, k) => ({ ...a, ...Object.fromEntries(['up', 'bend', 'hand', 'reach'].map((n) => [n, mix(a[n], b[n], k)])), slide: mixAll(a.slide, b.slide, k) });
/** 手臂從 own 放回垂手，k 是放回去的程度 */
const lower = (limb, own, k) => between(own, { up: limb.rest[0], bend: limb.rest[1], hand: 0, reach: 1, slide: [0, 0] }, k);
/** 坐著時兩手搭在膝蓋上 */
const lap = (limb, on = 1) => ({ L: hold(limb, mix(20, -14, on), mix(100, -66, on), mix(268, 214, on), mix(10, -40, on)), R: hold(limb, mix(20, 34, on), mix(100, 122, on), mix(268, 176, on), mix(10, 62, on)) });

/** 趴在地上：肚子和大腿著地，頭抬起來。r 是身體的角度、hip 是髖部中心離地多高、head 是頭抬回來的角度 */
const PRONE = { r: 1.48, hip: 108, head: -1.25 }, TAIL = -1.2;
/** 趴著的一條腿：膝蓋貼地，小腿往上抬 kick */
const laid = (s, kick, r, at) => {
  const y = hipAt(s, r, at)[1], thigh = Math.acos(clamp((GROUND - KNEE - y) / THIGH, 0.1, 1)), shin = 1.56 + kick;
  return [thigh - r, shin - thigh, 1.0, SETTLE[s] * lying(r), 1];
};
/** 趴著時兩手的位置，從髖部中心往前量：抱在下巴底下、摔下來攤在頭的兩側 */
const FOLDED = { L: [511, 1204], R: [576, 1204] }, SPRAWL = { L: [330, 1208], R: [640, 1204] }, STRETCH = { L: [566, 1200], R: [610, 1196] };
const arms = (limb, at, own, r = PRONE.r, up = 0) => ({ L: touch(limb, 'L', [at[0] + own.L[0], own.L[1] - up], 1.57, r, at), R: touch(limb, 'R', [at[0] + own.R[0], own.R[1] - up], 1.57, r, at, true) });
const LIE = [669, GROUND - PRONE.hip];
/** 趴平時身體的角度、軀幹中點與往前伸的手在哪裡，以朝右為準 */
export const LYING = { angle: PRONE.r, middle: onBody([0, -112], PRONE.r, LIE), hand: [LIE[0] + 610, 1215] };
/** 身體轉了 r、髖部中心在 at */
const placed = (r, at, dir, rest) => ({ r: r * dir, pivot: [669, 872], x: (at[0] - 669) * dir, y: at[1] - 872, tail: TAIL * lying(r), ...rest });
const PALM = 1204, FIST = { L: 1248, R: 1226 };     // 手腕的高度：爬起來時撐著、四肢撐地時握拳撐著
const dizzyFace = { brow: 0.4, grin: -0.4, wow: 0.25, mouth: 0.3, blush: 0.7 };

/** 趴下的每一段在第幾秒結束：低頭看、蹲下、停、手撐到地、兩腳先後往後跪、停、放平；LAID_AT 是小腿晃起來的時候 */
const LAY = [0.55, 0.86, 0.95, 1.20, 1.52, 1.62, 1.98];
export const LAID_AT = 2.3, SQUAT_AT = LAY[1], STANDING_AT = 0.4;

const poses = {
  held(t, dur, talk, limb) {
    const { angle, lag, woozy, swing } = cue, calm = 1 - Math.min(1, Math.abs(swing) / 5), kick = (o) => Math.sin(t * TAU * 1.5 + o), flail = Math.sin(t * TAU * 2.25) * 6 * (1 - woozy), whirl = clamp(swing * 4, -26, 26);
    const RAD = Math.PI / 180, arm = (k) => ({ slide: [0, 0], up: (42 - 22 * woozy + k * whirl + flail * k) * RAD, bend: (8 - 14 * woozy + k * whirl * 0.5 + flail * k) * RAD, hand: (14 - 18 * woozy + k * whirl * 0.4) * RAD, reach: 1, palm: null, size: 1 });
    const leg = (k, o) => [lag * 0.8 + 0.05 * k + 0.13 * kick(o) * calm * (1 - 0.7 * woozy), lag * 0.45 + 0.12 * kick(o - 0.9) * calm, 0.22 * k - lag * 0.2, 1 - 0.13 * (0.5 + 0.5 * kick(o)) * (1 - 0.6 * woozy)];
    return [{ stage: { r: angle, pivot: [661, 230], snap: true, drape: 0.8, legs: { L: leg(1, 0), R: leg(-1, Math.PI) } }, limbs: { L: arm(-1), R: arm(1) }, twist: lag * 0.10, headR: -angle * 0.12, squash: -0.025, headY: -5, open: { L: 1, R: 1 }, yaw: clamp(swing * 0.05, -0.25, 0.25), fx: woozy >= 1 ? { swirl: 1, stars: 1 } : null },
      woozy >= 1 ? dizzyFace : { wow: 0.45 + 0.4 * (1 - calm), mouth: 0.35, brow: 0.7, grin: 0.1, look: [clamp(swing * 0.3, -1, 1), 0.6] }];
  },
  fly(t, dur, talk, limb) {
    // 大字形翻滾，撞到時閉眼；第一次落地彈起來之後照 cue.tuck 收成趴姿，最後一格就是 flop 的第一格
    const wave = Math.sin(t * TAU * 3) * 6, k = cue.tuck, shut = Math.max(cue.hurt, k), wide = (v) => hold(limb, 84 + v, 278, 20, 92), fx = cue.woozy >= 1 ? { swirl: 1 } : null;
    const face = cue.woozy >= 1 ? dizzyFace : { wow: 1 - shut, mouth: 0.6 - 0.3 * cue.hurt * (1 - k) - 0.4 * k, brow: 1 - 1.6 * shut, stare: 1 - shut, doze: shut, grin: -0.5 * shut, blush: 0.55 + 0.25 * shut };
    if (!k) return [{ stage: { r: cue.spin, pivot: [669, 760], snap: true, legs: { L: [0.42, 0.25, 0.1, 0.92], R: [-0.42, -0.25, -0.1, 0.92] } }, limbs: { L: wide(wave), R: wide(-wave) }, open: { L: 1, R: 1 }, fx }, face];
    const lie = arms(limb, LIE, SPRAWL), leg = (s, thigh, knee) => { const end = laid(s, 0, PRONE.r, LIE); return [thigh, knee, 0.1, SETTLE[s]].map((v, i) => mix(v, end[i], k)); };
    return [facing({ stage: { r: cue.spin, pivot: [669, 760], snap: true, tail: TAIL * k, side: { dir: cue.dir, N: leg('N', 0.62, 0.12), F: leg('F', -0.72, 0.04) } }, limbs: { L: between(wide(wave), lie.L, k), R: between(wide(-wave), lie.R, k) }, open: { L: 1, R: 0 }, yaw: 0.42 * k, headR: (PRONE.head) * k, fx }, cue.dir), face];
  },
  drop(t, dur, talk, limb) {
    const f = cue.fall, own = hold(limb, 38 + 34 * f, 150 + 62 * f, 170 - 120 * f, 60 + 40 * f);
    return [{ stage: { r: cue.spin, pivot: [661, 230], snap: true, legs: { L: [0.12, 0.05, 0.12, 0.94], R: [-0.12, -0.05, -0.12, 0.94] } }, limbs: both(own), open: { L: 1, R: 1 }, headY: -4 * f, fx: cue.woozy >= 1 ? { swirl: 1, stars: 1 } : null },
      cue.woozy >= 1 ? dizzyFace : { wow: 0.7 * f, mouth: 0.4 * f, brow: 0.6, look: [0, 1.4] }];
  },
  land(t) {
    const k = bump(t, -0.12, 0.34);
    return [{ stage: { ground: true }, crouch: 0.9 * k, hipY: 34 * k, squash: 0.07 * k, headY: 12 * k, armL: 0.3 * k, armR: -0.3 * k }, { grin: 0.4, brow: 0.3 * k }];
  },
  flop(t, dur, talk, limb) {
    // 肚子著地壓扁 → 整個人彈一下，手腳慢半拍 → 攤平
    const hit = bump(t, 0, 0.2), hop = bump(t, 0.12, 0.40), late = bump(t, 0.02, 0.42), again = bump(t, 0.40, 0.56), at = [LIE[0], LIE[1] - 60 * hop - 14 * again], kick = 0.75 * late + 0.10 * again;
    return [facing({ stage: placed(PRONE.r, at, cue.dir, { ground: true, snap: true, side: { dir: cue.dir, N: laid('N', kick, PRONE.r, at), F: laid('F', kick * 0.8, PRONE.r, at) } }), limbs: arms(limb, at, SPRAWL, PRONE.r, 70 * late + 10 * again), yaw: 0.42, headR: PRONE.head + 0.16 * ease(0.1, 0.5, t) + 0.10 * hit - 0.10 * hop, squash: -0.15 * hit + 0.05 * hop - 0.02 * again, open: { L: 1, R: 0 }, fx: { puff: t, puffAt: 230 * cue.dir, ...(cue.woozy >= 1 ? { swirl: 1, stars: 1 } : {}) } }, cue.dir),
      { doze: 1, brow: -0.5, grin: -0.5, mouth: 0.2, blush: 0.75 }];
  },
  getup(t, dur, talk, limb) {
    // 遠的手和膝蓋撐著把身體推起來 → 近的腳踩到身體下面 → 重心移到腳上、另一腳跟上 → 站直。撐著的手、膝、腳都釘在地上
    const key = (...k) => curve(k, t), r = key([0, PRONE.r], [0.42, 1.0], [0.62, 0.68], [0.8, 0.48], [1.08, 0.30], [1.55, 0]);
    const down = (s) => { const [x, y] = hipAt(s, PRONE.r, LIE), a = Math.acos((GROUND - KNEE - y) / THIGH); return { a, knee: [x - THIGH * Math.sin(a), GROUND - KNEE] }; }, { a: bent, knee } = down('F');
    const kneel = (thigh, turn) => { const [x, y] = hipAt('F', turn, [0, 0]); return [knee[0] + THIGH * Math.sin(thigh) - x, knee[1] - THIGH * Math.cos(thigh) - y]; };
    const thigh = key([0, bent], [0.5, 0.05], [0.8, -0.25]), shift = ease(0.8, 1.14, t), stand = ease(1.0, 1.55, t), up = kneel(thigh, r);
    const at = [mix(mix(up[0], 652, shift), 669, stand), mix(mix(up[1], 1000, shift), 872, stand)];
    const swing = (a, b, from, to, high) => { const k = ease(a + 0.05, b - 0.03, t); return { at: [mix(from[0], to[0], k), mix(from[1], to[1], k)], up: high * bump(t, a, b), pitch: mix(2.56, 0, ease(a, a + (b - a) * 0.8, t)) }; };
    const back = (k) => [k[0] - SHIN * Math.sin(1.56), k[1] + SHIN * Math.cos(1.56)], first = back(down('N').knee);
    // 近的腳從身體旁邊繞過來，中途鞋尖朝鏡頭
    const n = swing(0.12, 0.66, first, [628, ANKLE], 10), f = swing(0.84, 1.14, back(knee), [702, ANKLE], 64), N = step('N', n.at, n.pitch, n.up, r, at, lying(r) * (1 - ease(0.1, 0.42, t)), 1 - 0.55 * bump(t, 0.2, 0.68)), F = t < 0.8 ? [thigh - r, 1.56 - thigh, 1.0, SETTLE.F * lying(r)] : step('F', f.at, f.pitch, f.up + 30 * bump(t, 0.98, 1.14), r, at).bones;
    // 遠的手收到肩膀下撐住，身體推高了才離地；近的手先幫忙推，再扶著膝蓋
    const far = lower(limb, touch(limb, 'R', [key([0.23, 1205], [0.52, 880]), PALM - 60 * bump(t, 0.19, 0.54)], key([0.21, 1.2], [0.5, 0.3]), r, at, true), ease(0.66, 1.1, t));
    const grip = ease(0.1, 0.5, t), near = lower(limb, touch(limb, 'L', [mix(900, N.knee[0] + 24, grip), mix(PALM, N.knee[1] - 40, grip) - 50 * bump(t, -0.03, 0.24)], 0.5, r, at), ease(0.95, 1.4, t));
    return [facing({ stage: { ground: true, r: r * cue.dir, pivot: [669, 872], x: (at[0] - 669) * cue.dir, y: at[1] - 872, tail: -0.7 * (1 - ease(0.2, 1, t)), side: { dir: cue.dir, N: N.bones, F } }, limbs: { L: near, R: far }, yaw: 0.42 - 0.12 * ease(1.0, 1.55, t), headR: PRONE.head / PRONE.r * r, open: { L: 0, R: 0 }, fx: cue.woozy >= 1 ? { swirl: 1, stars: 1 } : null }, cue.dir),
      { doze: 1 - ease(0.25, 0.45, t), brow: -0.4, grin: -0.2, blush: 0.7 }];
  },
  dizzy(t, dur, talk, limb) {
    // 身體畫圈，腳左右輪流踩，越來越穩；最後甩甩頭
    const on = 1 - ease(3.1, 3.9, t), c = t * TAU * 0.62, step = Math.sin(t * TAU * 1.24), shake = Math.sin((t - 3.45) * TAU * 3.4) * span(t, 3.45, 4.15, 0.16), swirl = 1 - ease(3.3, 3.5, t);
    const arm = (k) => hold(limb, 30 + 16 * Math.sin(c + k) * on, 112 + 34 * Math.sin(c + k) * on, 196, 40);
    return [{ stage: { r: 0, pivot: [669, 872], x: 120 * Math.sin(t * TAU * 0.31) * on }, hipX: 56 * Math.sin(c) * on, lean: 0.2 * Math.sin(c - 0.5) * on, twist: 0.05 * Math.cos(c) * on, headR: 0.22 * Math.sin(c - 1.1) * on, headX: 16 * Math.sin(c - 0.8) * on, headY: 8 * on + 6 * Math.cos(c) * on, crouch: 0.3 * on, hipY: 12 * on, yaw: 0.22 * Math.cos(c) * on + 0.42 * shake, pitch: 0.05 * on,
      knee: { L: 0.5 * Math.max(0, step) * on, R: 0.5 * Math.max(0, -step) * on }, limbs: on > 0.02 ? { L: arm(0), R: arm(2) } : {}, fx: swirl > 0.02 ? { swirl, stars: swirl } : null },
    { ...(swirl > 0.02 ? dizzyFace : { grin: 0.1, brow: -0.2 }), doze: span(t, 3.42, 4.1, 0.08), blush: 0.7 }];
  },
  watch() {
    const [x, y] = cue.look, k = cue.woozy;
    return [{ hipX: 14 * x, twist: 0.03 * x, headR: 0.12 * x, headX: 12 * x, headY: 5 * y, lean: 0.03 * x, crouch: 0.15 + 0.2 * k, hipY: 6 + 6 * k, armL: 0.08 + 0.1 * k, armR: -0.08 - 0.1 * k }, { brow: 0.6, wow: 0.3 + 0.3 * k, mouth: 0.2 + 0.2 * k, grin: 0.2 }];
  },
  crouch(t, dur, talk, limb) {
    const low = ease(0, 0.24, t), wag = Math.sin(t * TAU * 4) * span(t, 0.24, 0.9, 0.08), hy = 96 * low, hx = -34 * low + 12 * wag;
    const arm = (x, o, aim) => hold(limb, 34, 118 + x + 7 * wag * o, 178, aim);
    return [facing({ stage: { ground: true, r: 0, pivot: [669, 872], x: hx * cue.dir, y: hy, side: { dir: cue.dir, N: planted('N', 600, ANKLE, hx, hy), F: planted('F', 716, ANKLE, hx, hy) } }, lean: 0.62 * low, headR: -0.34 * low + 0.03 * wag, yaw: 0.44, twist: 0.05 * wag, limbs: { L: arm(-150, 1, -46), R: arm(40, -1, 34) }, squash: 0.03 * low }, cue.dir),
      { brow: -0.5 * low, grin: 0.7, look: [0.9 * cue.dir, -0.2], stare: 1, blush: 0.75 }];
  },
  pounce(t, dur, talk, limb) {
    // 腳往後蹬，兩手往前伸，飛的途中身體放平；最後一格就是 caught 的第一格
    const p = clamp(t / dur), flat = ease(0.1, 0.95, p), r = mix(0.7, PRONE.r, flat), at = [LIE[0], mix(940, LIE[1], ease(0.15, 1, p))], air = Math.sin(p * Math.PI);
    const land = arms(limb, LIE, STRETCH), [sx, sy] = onBody([0, -291], r, at), fly = (s, dip) => touch(limb, s, [sx + 290 * Math.cos(dip), sy + 290 * Math.sin(dip)], 1.57, r, at, s === 'R'), own = { L: between(fly('L', 0.42), land.L, flat), R: between(fly('R', 0.12), land.R, flat) }, leg = (s, thigh, knee) => { const lie = laid(s, 0, PRONE.r, LIE); return [thigh, knee, 0.8, SETTLE[s]].map((v, i) => mix(v, lie[i], ease(0.45, 1, p))); };
    return [facing({ stage: placed(r, at, cue.dir, { side: { dir: cue.dir, N: leg('N', 0.1, 0.35), F: leg('F', -0.25, 0.7) } }), limbs: own, open: { L: 1, R: 0 }, yaw: 0.42, headR: mix(-0.5, PRONE.head, flat), squash: -0.05 * air }, cue.dir),
      { mouth: 0.9, grin: 1, brow: 0.3, stare: 1, blush: 0.8, look: [0.6 * cue.dir * (1 - flat), 0] }];
  },
  caught(t, dur, talk, limb) {
    // 肚子先落地彈一下，再抱著手趴好，小腿在後面輪流晃
    const hit = bump(t, 0, 0.18), hop = bump(t, 0.12, 0.36), on = ease(0.3, 0.6, t), kick = (o) => 0.45 * bump(t, 0.02, 0.4) + on * (0.62 + 0.5 * Math.sin(t * TAU * 1.2 + o)), at = [LIE[0], LIE[1] - 40 * hop], fold = ease(0.16, 0.5, t), own = arms(limb, at, { L: mixAll(STRETCH.L, FOLDED.L, fold), R: mixAll(STRETCH.R, FOLDED.R, fold) }, PRONE.r, 52 * hop);
    return [facing({ stage: placed(PRONE.r, at, cue.dir, { ground: true, side: { dir: cue.dir, N: laid('N', kick(0), PRONE.r, at), F: laid('F', kick(Math.PI), PRONE.r, at) } }), limbs: own, open: { L: 1, R: 0 }, front: { L: 1 - fold, R: 1 }, yaw: 0.42, headR: PRONE.head + 0.10 * hit - 0.05 * hop + 0.03 * Math.sin(t * TAU * 1.2) * on, squash: -0.12 * hit + 0.04 * hop, fx: { puff: t, puffAt: 230 * cue.dir } }, cue.dir),
      { smile: span(t, 0.2, 1.8, 0.12), mouth: 0.8 * span(t, 0.12, 1.8, 0.12), grin: 1, brow: 0.5, blush: 0.95 }];
  },
  angry(t, dur, talk, limb) {
    // 握拳往下甩，左右腳輪流跺地
    const on = span(t, 0.05, 2.35, 0.16), beat = (s) => curve([[0, 0], [0.14, 1], [0.2, 1], [0.28, 0], [0.5, 0]], ((s % 0.5) + 0.5) % 0.5) * span(s, 0.2, 2.2, 0.1), left = Math.floor((t - 0.2) / 0.5) % 2 === 0, up = beat(t - 0.2), hit = bump(((t - 0.2) % 0.5 + 0.5) % 0.5, 0.25, 0.45) * span(t, 0.3, 2.2, 0.1), hop = bump(t, 0, 0.26);
    const arm = (k) => ({ ...armPath(limb, t, [[0], [0.2, 30, 108, 176, 6], [2.15, 30, 108, 176, 6], [2.38]], { outward: true }), palm: null, size: 1, k });
    const L = arm(0), R = arm(1), pump = 0.12 * hit * on;
    return [{ rootY: -34 * hop, air: 0.3 * hop, limbs: { L: { ...L, up: L.up + pump }, R: { ...R, up: R.up + pump } }, knee: { L: left ? 0.8 * up : 0, R: left ? 0 : 0.8 * up }, hipX: (left ? 12 : -12) * up, headR: 0.03 * Math.sin(t * TAU * 7) * on, pitch: 0.10 * on, headY: 8 * hit + 4 * on, hipY: 5 * hit, squash: 0.03 * hit + 0.012 * on, fx: { mad: on, steam: t } },
      { brow: -1.5 * on, grin: 0.2 - 0.9 * on, blush: 0.55 + 0.6 * on, mouth: 0.22 * span(t, 0.3, 2.1, 0.1), wide: 1.1, stare: on }];
  },
  itch(t, dur, talk, limb) {
    // 一手抓後腦勺、一手抓腰，身體跟著扭
    const on = span(t, 0.02, 1.88, 0.18), rub = Math.sin(t * TAU * 5.5) * span(t, 0.22, 1.66, 0.1), wig = Math.sin(t * TAU * 1.3) * on;
    const R = armPath(limb, t, [[0], [0.12, 34, 158, 0, 158], [0.28, 120, 108, -214, 212], [1.6, 120, 108, -214, 212], [1.74, 34, 158, 0, 158], [1.88]], { outward: true }), L = armPath(limb, t, [[0], [0.26, 44, 26, 176, -46], [1.6, 44, 26, 176, -46], [1.88]]);
    return [{ limbs: { R: { ...R, hand: R.hand + 0.24 * rub, bend: R.bend + 0.05 * rub, palm: t > 0.14 && t < 1.74 ? 'cover' : null, size: 1 }, L: { ...L, hand: L.hand + 0.22 * rub, bend: L.bend + 0.05 * rub, palm: null, size: 1 } }, headR: -0.16 * on + 0.03 * rub, headX: -8 * on, hipX: 12 * wig, twist: 0.05 * wig, lean: -0.03 * on, knee: { L: 0, R: 0.3 * Math.max(0, rub) }, hipY: 5 * on, squash: 0.012 * rub },
      { smile: span(t, 0.08, 1.75, 0.12), mouth: 0.5 * on, grin: 0.25 + 0.7 * on, brow: 0.4 * on, blush: 0.55 + 0.4 * on }];
  },
  groom(t, dur, talk, limb) {
    // 先用手背擦臉，再把頭髮往旁邊撥兩下
    const wipe = Math.sin((t - 0.5) * TAU * 1.9) * span(t, 0.45, 1.45, 0.14), comb = (t - 1.6) / 0.55, stroke = comb >= 0 && comb < 2 ? ease(0.1, 0.8, comb % 1) : 0, on = span(t, 0.1, 3.1, 0.3);
    const keys = [[0.1], [0.28, 34, 158, 10, 150], [0.48, 58, 0, -56, 210], [1.42, 58, 0, -56, 210], [1.62, 88, 92, -116, 200], [1.72, 112, 70, -196, 208], [2.1, 96, 128, -112, 196], [2.27, 112, 70, -196, 208], [2.68, 96, 128, -112, 196], [2.86, 34, 158, 10, 150], [3.08]];
    const R = armPath(limb, t, keys, { outward: true }), L = armPath(limb, t, [[0], [0.4, 20, 60, 236, 0], [2.8, 20, 60, 236, 0], [3.1]]);
    // 坐著時身體側著，用靠鏡頭的那隻手；另一隻在身體後面看不到
    const { L: lapL, R: lapR } = lap(limb), hand = { ...R, up: R.up + 0.03 * wipe, hand: R.hand + 0.2 * wipe, palm: t > 0.24 && t < 2.9 ? 'cover' : null, size: 1 }, resting = t < 0.2 || t > 2.96;
    const body = { limbs: cue.seated ? { L: resting ? lapL : hand, R: lapR } : { R: hand, L: { ...L, palm: null, size: 1 } }, headR: (0.05 * on + 0.05 * wipe - 0.13 * span(t, 1.55, 2.8, 0.2) - 0.04 * stroke) * (cue.seated ? -1 : 1), headX: 5 * wipe, pitch: 0.08 * span(t, 0.3, 1.5, 0.2), headY: 5 * on };
    return [cue.seated ? facing({ ...seat(1), ...body, yaw: 0.2 }, cue.dir) : body,
      { doze: span(t, 0.3, 1.55, 0.12), grin: 0.2 + 0.5 * span(t, 1.6, 3, 0.2), blush: 0.7, look: [0.6 * span(t, 1.6, 2.8, 0.15), -1.2 * span(t, 1.6, 2.8, 0.15)] }];
  },
  loaf(t, dur, talk, limb) {
    // 站著低頭看 → 蹲下 → 手撐到地 → 膝蓋一前一後跪下 → 手往前滑、身體放平。cue.lay 是走到第幾秒，起來時倒著走
    const T = cue.lay, [a, b, c, d, e, f, g] = LAY, key = (...v) => curve([[a, v[0]], [b, v[1]], [c, v[1]], [d, v[2]], [e, v[3]], [f, v[3]], [g, v[4]]], T), flat = ease(f, g, T), idle = ease(g, LAID_AT, T);
    const r = key(0, 0.46, 1.02, 1.12, PRONE.r), at = [key(669, 634, 690, 735, 840), key(872, 984, 992, 1050, LIE[1])];
    const sway = Math.sin(t * TAU / 3) * idle, kick = (o) => idle * (0.5 + 0.42 * Math.sin(t * TAU / 2 + o));
    const leg = (s, x, back, from, to, o) => {
      const k = ease(from, to, T), stand = step(s, [mix(x, back, k), mix(ANKLE, 1200, k)], 2.56 * k, 26 * bump(T, from, to), r, at).bones, lie = laid(s, kick(o), r, at);
      return stand.map((v, i) => mix(v, lie[i], flat));
    };
    const reach = (s, rest, low, ground) => lower(limb, touch(limb, s, [key(rest[0], low[0], ground, ground, 840 + FOLDED[s][0]), key(rest[1], low[1], FIST[s], FIST[s], FOLDED[s][1])], key(0.3, 0.8, 1.25, 1.24, 1.57), r, at, s === 'R'), 1 - ease(a, b, T));
    const down = ease(0.04, 0.24, T) * (1 - ease(b, d, T)), bow = down * (1 - 0.5 * ease(a, b, T));
    return [facing({ stage: placed(r, at, cue.dir, { ground: true, side: { dir: cue.dir, N: leg('N', 628, 612, d - 0.06, d + 0.16, 0), F: leg('F', 702, 640, d + 0.12, e, Math.PI) } }), limbs: { L: reach('L', [600, 850], [800, 975], 985), R: reach('R', [760, 850], [880, 960], 1045) }, open: { L: T > f ? 1 : 0, R: 0 }, front: { L: 1 - flat, R: 1 }, yaw: 0.42 * ease(0, 0.2, T), lean: 0.20 * bow, pitch: 0.30 * bow, headY: 4 * bow, headX: 14 * bow, headR: 0.16 * bow + key(0, 0, -0.78, -0.86, PRONE.head) + 0.035 * sway, squash: 0.012 * sway }, cue.dir),
      { grin: 0.4 + 0.3 * idle, blush: 0.75, brow: 0.25, look: [0.6 * cue.dir * down, 1.8 * down] }];
  },
  peek(t, dur, talk, limb) {
    const k = cue.out, sway = Math.sin(t * TAU / 2.5) * 0.02;
    const arm = hold(limb, 58, 150, 40, 150, 'cover', { outward: true });
    return [facing({ stage: { r: -cue.wall * (0.40 + sway) * k, pivot: [665, GROUND], drape: 0.7 }, headR: 0.10 * k, yaw: 0.30, headX: 6 * k, limbs: { R: arm } }, -cue.wall),
      { grin: 0.6, brow: 0.6, blush: 0.75, look: [-0.8 * cue.wall, 0] }];
  },
  sitdown(t, dur, talk, limb) {
    const on = ease(0, 0.5, t);
    return [facing({ ...seat(on), lean: 0.22 * bump(t, 0, 0.5), limbs: lap(limb, on) }, cue.dir), { grin: 0.3 }];
  },
  standup(t, dur, talk, limb) {
    const on = 1 - ease(0, 0.45, t);
    return [facing({ ...seat(on), lean: 0.26 * bump(t, 0, 0.45), limbs: lap(limb, on) }, cue.dir), { grin: 0.3, brow: 0.3 }];
  },
  startle(t, dur, talk, limb) {
    // 先縮一下，兩腳一蹬彈到空中，落地蹲一下站穩
    const y = curve([[0, 300], [0.07, 300], [0.2, 90], [0.33, -90], [0.44, 0], [0.5, 36], [0.58, 0]], t), go = ease(0.07, 0.26, t), hx = -80 * (1 - go), air = Math.max(0, -y), pitch = -1.05 * (1 - go) + 0.35 * bump(t, 0.2, 0.46), flap = ease(0.07, 0.24, t) * (1 - 0.7 * ease(0.42, 0.62, t));
    const leg = (s, x, to, lie) => planted(s, mix(x, to, go), Math.min(mix(lie, ANKLE, go) - air * 0.8, GROUND - shoe(pitch) - air * 0.8), hx, y, pitch), own = lap(limb), spread = hold(limb, 92, 270, -10, 100), arm = (a) => between(a, spread, flap);
    return [facing({ yaw: 0.34 - 0.2 * go, stage: { ground: true, pivot: [669, 872], x: hx * cue.dir, y, side: { dir: cue.dir, N: leg('N', 782, 628, 1130), F: leg('F', 846, 702, 1122) } }, limbs: { L: arm(own.L), R: arm(own.R) }, open: { L: 1, R: 0 }, headY: 14 * bump(t, -0.02, 0.14) - 8 * go * (1 - ease(0.4, 0.6, t)), squash: 0.05 * bump(t, -0.02, 0.14) - 0.05 * bump(t, 0.1, 0.4) + 0.05 * bump(t, 0.42, 0.57) }, cue.dir),
      { wow: 1, mouth: 0.6, brow: 1, stare: 1 }];
  },
  sit(t, dur, talk, limb) {
    const tilt = span(t, 3.4, 5.6, 0.35), w = Math.sin(t * TAU / 4), look = span(t, 6, 7.6, 0.3);
    return [facing({ ...seat(1), yaw: 0.34 - 0.5 * look, limbs: lap(limb), headR: 0.17 * tilt + 0.012 * w, headX: 10 * tilt }, cue.dir), { grin: 0.35, brow: 0.35 * tilt, look: [-0.7 * cue.dir * look, 0] }];
  },
  yawn(t, dur, talk, limb) {
    const o = curve([[0.15, 0], [0.6, 1], [1.25, 1], [1.7, 0]], t), { L, R } = lap(limb), own = armPath(limb, t, [[0, -14, -66, 214, -40], [0.2, 2, -70, 150, -80], [0.5, 60, -40, -60, -145], [1.35, 60, -40, -60, -145], [1.65, 2, -70, 150, -80], [1.88, -14, -66, 214, -40]]);     // 靠鏡頭的那隻手
    return [facing({ ...seat(1), yaw: 0.26, limbs: { L: t > 0.04 && t < 1.84 ? { ...own, slide: [-14 * o, -34 * o], palm: t > 0.22 && t < 1.66 ? 'cover' : null, size: 1 } : L, R }, pitch: -0.12 * o, headY: -3 * o, headR: -0.05 * o, squash: -0.02 * o }, cue.dir),
      { doze: span(t, 0.2, 1.9, 0.2), wow: 0.8 * o, mouth: 0.95 * o, brow: 0.6 * o, blush: 0.7 }];
  },
  sleep(t, dur, talk, limb) {
    const br = Math.sin(t * TAU / 3), z = (i) => { const p = (t / 3 + i / 3) % 1; return { x: 205 + 80 * p + 10 * Math.sin(p * TAU), y: -150 - 250 * p, r: 0.14 * Math.sin(p * TAU), k: 0.6 + 0.8 * p, a: clamp(p / 0.15) * clamp((1 - p) / 0.25) }; };
    return [facing({ ...seat(1), limbs: lap(limb), headR: 0.15 + 0.012 * br, headX: 9, headY: 17 + 4 * br, pitch: 0.24 + 0.02 * br, squash: 0.012 * br, signs: { zzz: z(0), zzz2: z(1), zzz3: z(2) } }, cue.dir), { doze: 1, wow: 0.15, mouth: 0.14, grin: 0.15, blush: 0.75 }];
  },
};

addActs(ACTS, poses);
