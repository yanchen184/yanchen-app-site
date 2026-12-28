// 逐格輸出：把「動作＋表情＋秒數」排成一格一格的時間。
import { ACTS } from '/mascot/acts.js';
import { MOODS } from '/mascot/face.js';

const FPS = 30, SLOW = 0.8, FAST = 1.25;

/**
 * 秒數剛好塞得下整數輪就微調速度（0.8～1.25 倍），塞不下就播完整輪數，剩下的時間接待機。
 * @returns {{clip: string, frames: number, speed: number}[]}
 */
export function planFilm({ action, mood = 'auto', seconds }) {
  if (!ACTS[action]) throw new Error(`沒有這個動作：${action}。可用：${Object.keys(ACTS).join(', ')}`);
  if (!MOODS[mood]) throw new Error(`沒有這個表情：${mood}。可用：${Object.keys(MOODS).join(', ')}`);
  const { dur } = ACTS[action], total = seconds || dur, frames = Math.round(total * FPS), loops = Math.max(1, Math.round(total / dur)), speed = loops * dur / total;
  if (total < dur / FAST) throw new Error(`${action} 最短 ${(dur / FAST).toFixed(1)} 秒`);
  if (speed >= SLOW && speed <= FAST) return [{ clip: action, frames, speed }];
  const whole = Math.round(Math.floor(total / dur) * dur * FPS);
  return [{ clip: action, frames: whole, speed: 1 }, { clip: 'idle', frames: frames - whole, speed: 1 }];
}

export function createFilm(actor, draw) {
  let parts = [], mood = 'auto', at = 0;
  return {
    /** 回傳總格數 */
    begin(job) {
      parts = planFilm(job); mood = job.mood || 'auto'; at = 0;
      actor.play(parts[0].clip, { mood, seed: job.seed });
      return parts.reduce((n, p) => n + p.frames, 0);
    },
    /** 依序走一格；彈簧要連續算，不能跳著叫 */
    next(paint) {
      let i = at, k = 0;
      while (i >= parts[k].frames) { i -= parts[k].frames; k++; }
      if (k && i === 0) actor.play(parts[k].clip, { mood, soft: true });
      actor.pose(i / FPS * parts[k].speed, parts[k].speed / FPS);
      at++;
      if (paint) draw();
    },
  };
}
