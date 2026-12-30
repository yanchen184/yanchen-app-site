// 被戳到的反應：戳哪裡，哪裡動。不蓄力，按下去馬上有反應。
import { ease, span } from './clips.js';
import { armPath, bump, curve } from './moves.js';

const TAU = Math.PI * 2;

/** 手被戳到：抽起來甩三下，眼睛看著那隻手。k 是畫面上的方向，左手 -1、右手 1 */
const hand = (side, k) => (t, dur, talk, limb) => {
  const on = span(t, 0.05, 1.45, 0.18), shake = Math.sin((t - 0.2) * TAU * 4.2) * span(t, 0.16, 1.02, 0.12) * (1 - 0.5 * ease(0.3, 1, t));
  const own = armPath(limb, t, [[0], [0.2, 62, 238, 22, 122], [1.0, 62, 238, 30, 116], [1.5]], { outward: true });
  return [{ limbs: { [side]: { ...own, bend: own.bend + 0.24 * shake, hand: own.hand + 0.6 * shake, palm: null, size: 1 } }, open: { L: 0, R: 0, [side]: on > 0.3 ? 1 : 0 },
    yaw: 0.30 * k * on, headR: 0.05 * k * on, pitch: 0.06 * on, hipX: -9 * k * on, lean: -0.035 * k * on, twist: 0.015 * k * shake, [side === 'L' ? 'armR' : 'armL']: 0.05 * on, squash: 0.02 * bump(t, 0, 0.22) },
  { look: [0.95 * k * on, 1.1 * on], brow: 0.7 * bump(t, 0, 0.5) - 0.2 * on, wow: 0.55 * bump(t, 0, 0.62), mouth: 0.3 * bump(t, 0, 0.62), grin: 0.2 + 0.5 * ease(0.8, 1.2, t) * (1 - ease(1.35, 1.6, t)) }];
};

/** 腳被戳到：同一隻腳抬起來跺兩下 */
const stomp = (side, k) => (t) => {
  const lift = (s) => curve([[0, 0], [0.17, 1], [0.24, 1], [0.33, 0], [0.42, 0], [0.6, 0.9], [0.67, 0.9], [0.76, 0]], s), hit = bump(t, 0.3, 0.52) + bump(t, 0.73, 1.0), on = span(t, 0.02, 1.15, 0.16), up = lift(t);
  return [{ knee: { L: 0, R: 0, [side]: up }, hipX: -17 * k * on, hipY: 8 * hit, squash: 0.03 * hit, lean: -0.02 * k * on, headR: 0.05 * k * on, headY: 9 * hit, pitch: 0.12 * on, yaw: 0.16 * k * on,
    armL: 0.14 * on + 0.12 * up, armR: -0.14 * on - 0.12 * up, foreL: -0.12 * hit, foreR: 0.12 * hit },
  { look: [0.5 * k * on, 1.6 * on], brow: -0.85 * on, grin: 0.2 - 0.75 * on, blush: 0.55 + 0.25 * on }];
};

export const pokes = {
  pokeL: hand('L', -1),
  pokeR: hand('R', 1),
  pokeHead(t) {
    // 往下一縮、閉緊眼睛，再彈回來偷看一眼
    const duck = curve([[0, 0], [0.12, 1], [0.5, 1], [0.78, -0.18], [0.98, 0.05], [1.15, 0]], t), shut = span(t, 0.01, 0.6, 0.07), peek = span(t, 0.62, 1.4, 0.16);
    return [{ headY: 27 * duck, pitch: 0.10 * duck, crouch: 0.55 * Math.max(0, duck), hipY: 20 * Math.max(0, duck), squash: 0.045 * duck, armL: 0.16 * Math.max(0, duck), armR: -0.16 * Math.max(0, duck), foreL: -0.2 * Math.max(0, duck), foreR: 0.2 * Math.max(0, duck), headR: 0.05 * Math.sin(t * TAU * 3) * bump(t, 0.05, 0.7) },
      { doze: shut, brow: -0.5 * shut + 0.7 * peek, look: [0, -1.8 * peek], grin: 0.2 - 0.6 * shut, blush: 0.55 + 0.3 * peek }];
  },
  pokeBelly(t, dur, talk, limb) {
    // 怕癢：兩手抱肚子，笑得一抖一抖
    const on = span(t, 0.04, 1.75, 0.2), ha = Math.sin(t * TAU * 4.6) * span(t, 0.16, 1.5, 0.16), own = armPath(limb, t, [[0], [0.24, 24, -34, 214, -78], [1.48, 24, -34, 214, -78], [1.82]]);
    const L = { ...own, up: own.up + 0.02 * ha, palm: null, size: 1 }, R = { ...L, up: own.up - 0.02 * ha };
    return [{ limbs: { L, R }, squash: 0.035 * bump(t, 0, 0.26) + 0.014 * ha, hipY: 8 * on + 3 * ha, crouch: 0.2 * on, headY: 6 * on + 5 * ha, headR: 0.07 * Math.sin(t * TAU * 1.15) * on, hipX: 6 * Math.sin(t * TAU * 1.15) * on, pitch: 0.07 * on },
      { smile: span(t, 0.05, 1.6, 0.14), mouth: (0.7 + 0.2 * ha) * on, grin: 0.25 + 0.75 * on, brow: 0.6 * on, blush: 0.55 + 0.4 * on }];
  },
  stompL: stomp('L', -1),
  stompR: stomp('R', 1),
};
