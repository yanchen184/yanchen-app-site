// 表情：眨眼、講話嘴型、四種基本表情。動作自己的表情在 acts.js，這裡負責疊上去。
import { clamp, ease } from './clips.js';
import { seeded } from './random.js';

export const MOODS = { auto: '跟著動作', normal: '平常', happy: '開心', surprised: '驚訝', talk: '講話' };

const CLOSE = 0.07, SHUT = 0.04, OPEN = 0.15;

/** 一次循環內的眨眼時刻：間隔 1.3～3.6 秒不固定，偶爾連眨兩下，頭尾留白讓循環接得起來 */
export function blinkTimes(dur, seed) {
  const rnd = seeded(seed + 7), out = [];
  for (let t = 0.35 + rnd() * 1.2; t < dur - 0.35; t += 1.3 + rnd() * 2.3) {
    out.push(t);
    if (rnd() < 0.18 && t + 0.65 < dur) out.push(t + 0.3);
  }
  return out;
}

/** 閉得快、張得慢 */
export const lidAt = (times, t) => times.reduce((open, b) => {
  const d = t - b;
  if (d < -CLOSE || d > SHUT + OPEN) return open;
  return Math.min(open, d < 0 ? 1 - ease(-CLOSE, 0, d) : ease(SHUT, SHUT + OPEN, d));
}, 1);

// 嘴型：[張開程度, 寬度]。ㄚ、ㄧ、ㄨ、ㄟ、ㄛ
const VOWELS = [[0.95, 1.05], [0.32, 1.25], [0.38, 0.62], [0.6, 1.12], [0.7, 0.8]];

/** 一段話：每個字挑一個嘴型，三到六個字停一下，重音字嘴張得大 */
export function speech(from, to, seed) {
  const rnd = seeded(seed + 31), out = [];
  let t = from, left = 3 + Math.floor(rnd() * 3), last = -1;
  while (t < to - 0.12) {
    const len = 0.15 + rnd() * 0.09;
    let v = Math.floor(rnd() * VOWELS.length);
    if (v === last) v = (v + 1) % VOWELS.length;
    last = v;
    const stress = rnd() < 0.3 ? 1 : 0;
    out.push({ at: t, len: Math.min(len, to - t), open: VOWELS[v][0] * (0.78 + 0.22 * stress), wide: VOWELS[v][1], stress });
    t += len;
    if (--left === 0) { t += 0.2 + rnd() * 0.16; left = 3 + Math.floor(rnd() * 4); }
  }
  return out;
}

export function talkAt(words, t) {
  let open = 0, wide = 1, stress = 0;
  for (const w of words) {
    const p = (t - w.at) / w.len;
    if (p > -0.25 && p < 1.25) {
      const k = ease(-0.25, 0.35, p) * (1 - ease(0.6, 1.25, p));
      if (w.open * k > open) { open = w.open * k; wide = 1 + (w.wide - 1) * k; }
    }
    if (w.stress) stress = Math.max(stress, ease(-0.4, 0.4, p) * (1 - ease(0.8, 3, p)));
  }
  return { open: clamp(open), wide, stress };
}

/** 指定表情時蓋掉動作自己的表情，眨眼與視線保留 */
export function withMood(f, mood, talk) {
  if (mood === 'normal') return { ...f, doze: 0, smile: 0, mouth: 0, grin: 0.2, wow: 0, brow: 0, blush: 0.55, wide: 1, wink: 0 };
  if (mood === 'happy') return { ...f, doze: 0, smile: 1, mouth: 0.75, grin: 1, wow: 0, brow: 0.5, blush: 0.92, wide: 1, wink: 0 };
  if (mood === 'surprised') return { ...f, doze: 0, smile: 0, mouth: 0.45, grin: 0.25, wow: 1, brow: 1, blush: 0.55, wide: 1, wink: 0 };
  if (mood === 'talk') return { ...f, doze: 0, smile: 0, mouth: talk.open, grin: 0.45, wow: 0, brow: 0.25 + 0.6 * talk.stress, blush: 0.6, wide: talk.wide, wink: 0 };
  return f;
}
