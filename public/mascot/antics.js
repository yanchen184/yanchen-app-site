// 被拎、甩暈、丟出去、撲、趴、坐、睡這一組動作。跟著手勢變的數值由網站寫進 cue，其餘跟 acts.js 的格式相同。
import { addActs } from './acts.js';
import { clamp, ease, span } from './clips.js';
import { solveLeg } from './gait.js';
import { armPath, bump, curve } from './moves.js';

const TAU = Math.PI * 2;
const GROUND = 1242, SOLE = 124, HIPS = { N: [628, 872], F: [702, 872] };

/**
 * angle 是拎著時身體的傾角、swing 是角速度、lag 是腿落後身體的角度、spin 是在空中轉到的角度；dir 是面向（1 朝右）；
 * woozy 是暈的程度；edge 是趴著的那條邊在骨架座標的高度、sink 是蹲下去的程度；out 是探出來的程度、wall 是哪一側的邊；
 * look 是游標在哪個方向；seated 是坐著做；fall 是下墜的程度
 */
export const cue = { angle: 0, swing: 0, lag: 0, spin: 0, dir: 1, woozy: 0, edge: 1300, sink: 0, out: 0, wall: 1, look: [0, 0], seated: false, fall: 0 };

const ACTS = {
  held: { name: '被拎起來', dur: 4 },
  fly: { name: '在空中翻滾', dur: 4 },
  drop: { name: '放下來', dur: 4 },
  land: { name: '站穩', dur: 0.5 },
  flop: { name: '趴平', dur: 0.95 },
  getup: { name: '爬起來', dur: 1.45 },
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
  yawn: { name: '打哈欠', dur: 1.9 },
  sleep: { name: '睡覺', dur: 6 },
};

/** 一隻手停在固定的位置。格式同 armPath 的一格 */
const hold = (limb, up, x, y, aim, palm = null, options) => ({ ...armPath(limb, 1, [[0, up, x, y, aim], [2, up, x, y, aim]], options), palm, size: 1 });
const both = (own) => ({ L: own, R: own });
/** 朝右的姿勢換成朝左：左右手互換，偏轉反過來。側身時遠的那隻手（R）只有握拳的圖，open 要是 0 */
const facing = (b, dir) => (dir > 0 ? b : {
  ...b, ...Object.fromEntries(['lean', 'twist', 'turn', 'yaw', 'headR', 'headX', 'hipX'].map((n) => [n, -(b[n] || 0)])), limbs: b.limbs && { L: b.limbs.R, R: b.limbs.L }, ...(b.open && { open: { L: b.open.R, R: b.open.L } }),
});
/** 側面的一條腿：腳踝放在 (x, y)，pitch 是鞋子的角度 */
const planted = (s, x, y, hipX, hipY, pitch = 0) => {
  const { thigh, knee } = solveLeg(x - HIPS[s][0] - hipX, y - HIPS[s][1] - hipY);
  return [thigh, knee, pitch - thigh - knee];
};
const ANKLE = GROUND - SOLE;
const mix = (a, b, k) => a + (b - a) * k;
const mixAll = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

/** 坐在地上，兩腿往前伸、腳尖朝上，身體側著、臉朝前。on 是坐下去的程度 */
const seat = (on, dir = cue.dir) => {
  const hy = 300 * on, hx = -80 * on, leg = (s, x, y, pitch) => planted(s, x, y, hx, hy, pitch * on);
  return { yaw: 0.34, stage: { pivot: [669, 872], x: hx * dir, y: hy, side: { dir, N: leg('N', mix(628, 782, on), mix(ANKLE, 1130, on), -1.12), F: leg('F', mix(702, 846, on), mix(ANKLE, 1122, on), -1.0) } } };
};
/** 側面一條腿最低的地方在哪個高度：膝蓋或鞋底。身體繞髖部轉了 r */
const lowest = (s, [thigh, shin, foot], r) => {
  const a = thigh + r, b = a + shin, p = b + foot, dx = HIPS[s][0] - 669, knee = HIPS[s][1] + Math.sin(r) * dx + 116 * Math.cos(a), ankle = knee + 130 * Math.cos(b);
  return Math.max(knee + 46, ...[[-58, SOLE], [124, SOLE], [168, 112]].map(([x, y]) => ankle + x * Math.sin(p) + y * Math.cos(p)));
};
/** 坐著時兩手搭在膝蓋上 */
const lap = (limb, on = 1) => ({ L: hold(limb, mix(20, -14, on), mix(100, -66, on), mix(268, 214, on), mix(10, -40, on)), R: hold(limb, mix(20, 34, on), mix(100, 122, on), mix(268, 176, on), mix(10, 62, on)) });

/** 趴在地上時的骨架：身體往前倒，頭著地，腿放平 */
const PRONE = { r: 1.30, pivot: [669, 872], y: 176, tail: -0.7 };
const prone = (kick = [0, 0]) => ({ N: [0.27, kick[0], 0.95], F: [0.20, kick[1], 0.95] });
const dizzyFace = { brow: 0.4, grin: -0.4, wow: 0.25, mouth: 0.3, blush: 0.7 };

const poses = {
  held(t, dur, talk, limb) {
    const { angle, lag, woozy, swing } = cue, calm = 1 - Math.min(1, Math.abs(swing) / 5), kick = (o) => Math.sin(t * TAU * 1.5 + o), flail = Math.sin(t * TAU * 2.25) * 6 * (1 - woozy), whirl = clamp(swing * 4, -26, 26);
    const arm = (k) => hold(limb, 40 - 22 * woozy + k * whirl + flail * k, 128 - 40 * woozy + k * whirl * 0.8, 158 + 70 * woozy - flail * 2, 72 - 50 * woozy + k * whirl, null);
    const leg = (k, o) => [lag * 0.8 + 0.05 * k + 0.13 * kick(o) * calm * (1 - 0.7 * woozy), lag * 0.45 + 0.12 * kick(o - 0.9) * calm, 0.22 * k - lag * 0.2, 1 - 0.13 * (0.5 + 0.5 * kick(o)) * (1 - 0.6 * woozy)];
    return [{ stage: { r: angle, pivot: [661, 230], snap: true, drape: 0.8, legs: { L: leg(1, 0), R: leg(-1, Math.PI) } }, limbs: { L: arm(-1), R: arm(1) }, twist: lag * 0.10, headR: -angle * 0.12, squash: -0.025, headY: -5, open: { L: 1, R: 1 }, yaw: clamp(swing * 0.05, -0.25, 0.25), fx: woozy >= 1 ? { swirl: 1, stars: 1 } : null },
      woozy >= 1 ? dizzyFace : { wow: 0.45 + 0.4 * (1 - calm), mouth: 0.35, brow: 0.7, grin: 0.1, look: [clamp(swing * 0.3, -1, 1), 0.6] }];
  },
  fly(t, dur, talk, limb) {
    const wave = Math.sin(t * TAU * 3) * 6;
    return [{ stage: { r: cue.spin, pivot: [669, 760], snap: true, legs: { L: [0.42, 0.25, 0.1, 0.92], R: [-0.42, -0.25, -0.1, 0.92] } }, limbs: { L: hold(limb, 84 + wave, 278, 20, 92), R: hold(limb, 84 - wave, 278, 20, 92) }, open: { L: 1, R: 1 }, fx: cue.woozy >= 1 ? { swirl: 1 } : null },
      cue.woozy >= 1 ? dizzyFace : { wow: 1, mouth: 0.6, brow: 1, stare: 1 }];
  },
  drop(t, dur, talk, limb) {
    const f = cue.fall, own = hold(limb, 38 + 34 * f, 150 + 62 * f, 170 - 120 * f, 60 + 40 * f);
    return [{ stage: { r: cue.spin, pivot: [661, 230], snap: true, legs: { L: [0.12, 0.05, 0.12, 0.94], R: [-0.12, -0.05, -0.12, 0.94] } }, limbs: both(own), open: { L: 1, R: 1 }, headY: -4 * f, fx: cue.woozy >= 1 ? { swirl: 1, stars: 1 } : null },
      cue.woozy >= 1 ? dizzyFace : { wow: 0.7 * f, mouth: 0.4 * f, brow: 0.6, look: [0, 1.4] }];
  },
  land(t) {
    const k = bump(t, -0.12, 0.34);
    return [{ crouch: 0.9 * k, hipY: 34 * k, squash: 0.07 * k, headY: 12 * k, armL: 0.3 * k, armR: -0.3 * k }, { grin: 0.4, brow: 0.3 * k }];
  },
  flop(t, dur, talk, limb) {
    const hit = bump(t, -0.1, 0.22), twitch = bump(t, 0.42, 0.58);
    const far = hold(limb, 135, 212, -184, 131, null, { outward: true }), near = hold(limb, 14, 74, 262, 16);
    return [facing({ stage: { ...PRONE, r: PRONE.r * cue.dir, y: PRONE.y + 6 * hit, side: { dir: cue.dir, ...prone([0.25 * hit + 0.3 * twitch, 0.35 * hit]) } }, limbs: { L: near, R: far }, yaw: 0.42, headR: -0.05 + 0.05 * hit, squash: 0.05 * hit, open: { L: 1, R: 0 }, fx: { puff: t, ...(cue.woozy >= 1 ? { swirl: 1, stars: 1 } : {}) } }, cue.dir),
      { doze: 1, brow: -0.5, grin: -0.5, mouth: 0.2, blush: 0.75 }];
  },
  getup(t, dur, talk, limb) {
    // 手撐地、收膝跪起、一腳先踩穩、再站直。腿的角度對著地面，身體高度由最低的膝蓋或鞋底決定
    const key = (...k) => curve(k, t), r = key([0, PRONE.r], [0.34, 0.86], [0.66, 0.30], [1.0, 0.24], [1.42, 0]), on = ease(0.02, 0.3, t);
    const leg = (thigh, shin, pitch) => [thigh - r, shin, pitch - thigh - shin];
    const N = leg(key([0, 1.57], [0.34, 0.45], [0.66, 0.02], [0.94, -1.12], [1.42, 0]), key([0, 0], [0.34, 1.12], [0.66, 1.5], [0.94, 1.22], [1.42, 0]), key([0, 2.5], [0.34, 1.5], [0.66, 1.45], [0.94, 0], [1.42, 0]));
    const F = leg(key([0, 1.50], [0.34, 0.35], [0.66, -0.05], [0.94, 0.12], [1.42, 0]), key([0, 0], [0.34, 1.2], [0.66, 1.52], [0.94, 1.3], [1.42, 0]), key([0, 2.45], [0.34, 1.5], [0.66, 1.4], [0.94, 1.1], [1.42, 0]));
    const y = mix(PRONE.y, GROUND - Math.max(lowest('N', N, r), lowest('F', F, r)), on), free = { palm: null, size: 1 };
    const far = { ...armPath(limb, t, [[0, 135, 212, -184, 131], [0.34, 66, 176, 118, 40], [0.66, 40, 128, 186, 20], [0.94, 22, 60, 214, -24], [1.38]], { outward: true }), ...free }, near = { ...armPath(limb, t, [[0, 14, 74, 262, 16], [0.34, -20, -64, 232, -20], [0.94, 10, 40, 256, 0], [1.38]]), ...free };
    return [facing({ stage: { r: r * cue.dir, pivot: [669, 872], x: key([0, 0], [0.66, -40], [1.42, 0]) * cue.dir, y, tail: -0.7 * (1 - ease(0.2, 1, t)), side: { dir: cue.dir, N, F } }, limbs: { L: near, R: far }, yaw: 0.42 - 0.12 * ease(0.9, 1.42, t), headR: 0.08 * span(t, 0.2, 1.2, 0.3), open: { L: 0, R: 0 }, fx: cue.woozy >= 1 ? { swirl: 1, stars: 1 } : null }, cue.dir),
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
    const arm = (x, o) => hold(limb, 34, 118 + x + 7 * wag * o, 178, 34);
    return [facing({ stage: { r: 0, pivot: [669, 872], x: hx * cue.dir, y: hy, side: { dir: cue.dir, N: planted('N', 600, ANKLE, hx, hy), F: planted('F', 716, ANKLE, hx, hy) } }, lean: 0.62 * low, headR: -0.34 * low + 0.03 * wag, yaw: 0.44, twist: 0.05 * wag, limbs: { L: arm(-150, 1), R: arm(40, -1) }, squash: 0.03 * low }, cue.dir),
      { brow: -0.5 * low, grin: 0.7, look: [0.9 * cue.dir, -0.2], stare: 1, blush: 0.75 }];
  },
  pounce(t, dur, talk, limb) {
    const p = clamp(t / dur), up = ease(0, 0.3, p), far = hold(limb, 120, 246, -136, 119, null, { outward: true }), near = hold(limb, -44, -196, 66, -74);
    return [facing({ stage: { r: mix(0.45, PRONE.r, ease(0.2, 1, p)) * cue.dir, pivot: [669, 872], y: PRONE.y * ease(0.3, 1, p), side: { dir: cue.dir, N: [0.5 * up, 0.35 * up, 0.8], F: [0.2 * up, 0.5 * up, 0.8] } }, limbs: { L: near, R: far }, open: { L: 1, R: 0 }, yaw: 0.44, headR: -0.3, squash: -0.05 * Math.sin(p * Math.PI) }, cue.dir),
      { mouth: 0.9, grin: 1, brow: 0.3, stare: 1, blush: 0.8, look: [0.6 * cue.dir, 0] }];
  },
  caught(t, dur, talk, limb) {
    // 趴著用兩手罩住，小腿在後面交替踢
    const hit = bump(t, -0.1, 0.2), pat = Math.sin(t * TAU * 2.6) * span(t, 0.2, 1.4, 0.15), leg = (o) => 0.95 + 0.55 * Math.sin(t * TAU * 1.5 + o), far = hold(limb, 132, 214, -180 + 9 * pat, 130, null, { outward: true }), near = hold(limb, -50, -200, 48 - 9 * pat, -78);
    return [facing({ stage: { ...PRONE, r: PRONE.r * cue.dir, y: PRONE.y + 5 * hit, side: { dir: cue.dir, ...prone([leg(0) * ease(0.05, 0.3, t), leg(Math.PI) * ease(0.05, 0.3, t)]) } }, limbs: { L: near, R: far }, open: { L: 1, R: 0 }, yaw: 0.42, headR: -0.16 + 0.04 * pat, squash: 0.04 * hit, fx: { puff: t } }, cue.dir),
      { smile: span(t, 0.15, 1.6, 0.12), mouth: 0.8 * span(t, 0.12, 1.6, 0.12), grin: 1, brow: 0.5, blush: 0.95 }];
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
    const keys = [[0.1], [0.24, 14, -40, 186, -78], [0.42, 58, 0, -56, -150], [1.42, 58, 0, -56, -150], [1.62, 88, 92, -116, 200], [1.72, 112, 70, -196, 208], [2.1, 96, 128, -112, 196], [2.27, 112, 70, -196, 208], [2.68, 96, 128, -112, 196], [2.86, 34, 158, 10, 150], [3.08]];
    const R = armPath(limb, t, keys, t > 1.52 ? { outward: true } : {}), L = armPath(limb, t, [[0], [0.4, 20, 60, 236, 0], [2.8, 20, 60, 236, 0], [3.1]]);
    // 坐著時身體側著，用靠鏡頭的那隻手；另一隻在身體後面看不到
    const { L: lapL, R: lapR } = lap(limb), hand = { ...R, up: R.up + 0.03 * wipe, hand: R.hand + 0.2 * wipe, palm: t > 0.24 && t < 2.9 ? 'cover' : null, size: 1 }, resting = t < 0.2 || t > 2.96;
    const body = { limbs: cue.seated ? { L: resting ? lapL : hand, R: lapR } : { R: hand, L: { ...L, palm: null, size: 1 } }, headR: (0.05 * on + 0.05 * wipe - 0.13 * span(t, 1.55, 2.8, 0.2) - 0.04 * stroke) * (cue.seated ? -1 : 1), headX: 5 * wipe, pitch: 0.08 * span(t, 0.3, 1.5, 0.2), headY: 5 * on };
    return [cue.seated ? facing({ ...seat(1), ...body, yaw: 0.2 }, cue.dir) : body,
      { doze: span(t, 0.3, 1.55, 0.12), grin: 0.2 + 0.5 * span(t, 1.6, 3, 0.2), blush: 0.7, look: [0.6 * span(t, 1.6, 2.8, 0.15), -1.2 * span(t, 1.6, 2.8, 0.15)] }];
  },
  loaf(t, dur, talk, limb) {
    // 身體躲在邊的後面，兩手搭在邊上，下巴靠著手
    const down = (cue.edge - 596) * cue.sink, bob = Math.sin(t * TAU / 3), tip = span(t, 1.2, 3.4, 0.4) - span(t, 3.9, 5.7, 0.4), own = both(hold(limb, 78, 42, -34, -168, 'think'));
    return [{ stage: { y: down }, limbs: cue.sink > 0.45 ? own : both(hold(limb, 20, 60, 220, 0)), headR: 0.07 * tip, headX: 8 * tip, headY: 14 + 3 * bob, pitch: 0.02 },
      { grin: 0.55, blush: 0.75, brow: 0.3, look: [0, -0.4] }];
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
  sit(t, dur, talk, limb) {
    const tilt = span(t, 3.4, 5.6, 0.35), w = Math.sin(t * TAU / 4), look = span(t, 6, 7.6, 0.3);
    return [facing({ ...seat(1), yaw: 0.34 - 0.5 * look, limbs: lap(limb), headR: 0.17 * tilt + 0.012 * w, headX: 10 * tilt }, cue.dir), { grin: 0.35, brow: 0.35 * tilt, look: [-0.7 * cue.dir * look, 0] }];
  },
  yawn(t, dur, talk, limb) {
    const o = curve([[0.15, 0], [0.6, 1], [1.25, 1], [1.7, 0]], t), { L, R } = lap(limb), own = armPath(limb, t, [[0, -14, -66, 214, -40], [0.2, 10, -40, 130, -100], [0.5, 48, -66, -50, -150], [1.35, 48, -66, -50, -150], [1.65, 10, -40, 130, -100], [1.88, -14, -66, 214, -40]]);     // 靠鏡頭的那隻手
    return [facing({ ...seat(1), yaw: 0.26, limbs: { L: t > 0.04 && t < 1.84 ? { ...own, palm: t > 0.22 && t < 1.66 ? 'cover' : null, size: 1 } : L, R }, pitch: -0.12 * o, headY: -3 * o, headR: -0.05 * o, squash: -0.02 * o }, cue.dir),
      { doze: span(t, 0.2, 1.9, 0.2), wow: 0.8 * o, mouth: 0.95 * o, brow: 0.6 * o, blush: 0.7 }];
  },
  sleep(t, dur, talk, limb) {
    const br = Math.sin(t * TAU / 3), z = (i) => { const p = (t / 3 + i / 3) % 1; return { x: 205 + 80 * p + 10 * Math.sin(p * TAU), y: -150 - 250 * p, r: 0.14 * Math.sin(p * TAU), k: 0.6 + 0.8 * p, a: clamp(p / 0.15) * clamp((1 - p) / 0.25) }; };
    return [facing({ ...seat(1), limbs: lap(limb), headR: 0.15 + 0.012 * br, headX: 9, headY: 17 + 4 * br, pitch: 0.24 + 0.02 * br, squash: 0.012 * br, signs: { zzz: z(0), zzz2: z(1), zzz3: z(2) } }, cue.dir), { doze: 1, wow: 0.15, mouth: 0.14, grin: 0.15, blush: 0.75 }];
  },
};

addActs(ACTS, poses);
