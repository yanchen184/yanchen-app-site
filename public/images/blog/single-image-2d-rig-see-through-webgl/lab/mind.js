// 個性：把點擊、靠近、捲動、閒置變成心情與動作。文章互動頁與首頁共用。MIT License.
const POKE_GAP = 4, ANGRY_AT = 3, ANGRY_FOR = 8, SHY_AT = 3, SHY_FOR = 2.6;
const GREET_GAP = 25, YAWN_AFTER = 14, SLEEP_AFTER = 32, NIGHT_SLEEP_AFTER = 12;

const isNight = (hour) => hour >= 23 || hour < 6;

/**
 * @param {ReturnType<import('./motion.js').createMotion>} motion
 * @param {{ say?: (kind: string) => void, hour?: number }} [options] say 收到的 kind：
 *   hi、poke、angry、grumpy、forgive、pat、shy、held、back、sleep、wake、lateWake、bye
 */
export function createMind(motion, { say = () => {}, hour = new Date().getHours() } = {}) {
  const night = isNight(hour), { act } = motion;
  let now = 0, busyAt = 0, yawned = false, greetAt = -99, scrollAt = -9;
  let mood = 'calm', until = 0, near = false;
  let pokes = { n: 0, at: -99 }, pats = { n: 0, at: -99 };

  const feel = (next, seconds = Infinity, side = 1) => {
    mood = next; until = now + seconds;
    motion.feel(next === 'calm' ? {} : { [next]: 1 }, side);
  };
  const count = (c) => ({ n: now - c.at < POKE_GAP ? c.n + 1 : 1, at: now });
  const sleep = () => { if (mood === 'sleep') return; feel('sleep'); say('sleep'); };
  /** 有人理他。睡著時這一下只負責叫醒，回傳 true */
  const rouse = () => {
    busyAt = now; yawned = false;
    if (mood !== 'sleep') return false;
    feel('calm'); act.startle(); say(night ? 'lateWake' : 'wake');
    return true;
  };

  const belly = (x, y) => {
    if (mood === 'angry') { act.refuse(); until = now + ANGRY_FOR; say('grumpy'); return; }
    pokes = count(pokes);
    if (pokes.n < ANGRY_AT) { act.belly(x, y); say('poke'); return; }
    pokes = { n: 0, at: -99 };
    feel('angry', ANGRY_FOR, x < motion.st.belly[0] ? 1 : -1);
    say('angry');
  };
  const head = (x, y) => {
    act.pat(x, y);
    if (mood === 'angry') { feel('shy', SHY_FOR); say('forgive'); return; }
    pats = count(pats);
    if (pats.n < SHY_AT) { say('pat'); return; }
    pats = { n: 0, at: -99 };
    feel('shy', SHY_FOR); say('shy');
  };

  if (night) feel('sleep');

  return {
    night,
    get mood() { return mood; },
    /** 點到角色。zone 是 rig.hit 回傳的部位 */
    touch(zone, x, y) {
      if (rouse()) return;
      if (zone === 'head') head(x, y);
      else if (mood === 'angry') { act.refuse(); say('grumpy'); }
      else if (zone === 'hand') { act.fist(); say('poke'); }
      else if (zone === 'arm') { act.wave(); say('poke'); }
      else belly(x, y);
    },
    /** 游標進出角色附近 */
    near(on) {
      if (on === near) return;
      near = on;
      if (!on || mood !== 'calm') return;
      busyAt = now; yawned = false;
      if (now - greetAt < GREET_GAP) return;
      greetAt = now; act.wave(); say('hi');
    },
    grab() { if (mood === 'sleep') feel('calm'); busyAt = now; say('held'); },
    drop() { busyAt = now; say('back'); },
    /** 頁面捲動，dy 往下為正：畫面往上跑，眼睛就跟著往上看 */
    scroll(dy) {
      if (mood !== 'calm' || Math.abs(dy) < 2) return;
      busyAt = now; yawned = false; scrollAt = now;
      motion.look([0, dy > 0 ? -2.2 : 2]);
    },
    /** 捲到頁尾 */
    bye() { if (mood === 'sleep') feel('calm'); if (mood !== 'calm') return; busyAt = now; act.wave(); say('bye'); },
    get glancing() { return now - scrollAt < 0.7; },
    tick(dt) {
      now += dt;
      if (scrollAt > 0 && now - scrollAt > 0.7) { scrollAt = -9; motion.look(null); }
      if (mood !== 'sleep' && now > until) feel('calm');
      if (mood !== 'calm' || motion.held) return;
      const idle = now - busyAt;
      if (idle > (night ? NIGHT_SLEEP_AFTER : SLEEP_AFTER)) sleep();
      else if (idle > YAWN_AFTER && !yawned) { yawned = true; act.yawn(); }
    },
  };
}
