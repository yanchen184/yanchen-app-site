// 全身版：動作、表情、換角色。引擎與素材在 /mascot/，捲到附近才載入。
import { ACTS } from '/mascot/acts.js';
import { createActor } from '/mascot/actor.js';
import { MOODS } from '/mascot/face.js';
import { createRig } from '/mascot/rig.js';
import { attachTouch } from '/mascot/touch.js';

const $ = (s) => document.querySelector(s);
const NAMES = { idle: '待機', wave: '揮手', walk: '走路', point: '指向', jump: '跳', nod: '點頭', shake: '搖頭', think: '思考', clap: '拍手', thumb: '比讚',
  bow: '鞠躬', beckon: '招手', up: '指上面', down: '指下面', ask: '疑問', gasp: '驚訝', cheer: '慶祝', thumbs: '雙手讚', ok: 'OK', shy: '捂臉', stretch: '伸懶腰', doze: '打瞌睡', run: '跑步' };
const SKINS = { yanchen: '白髮黃圍巾', mint: '薄荷短髮' };
const VIEW = [130, -190, 1163, 1454];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const STILL_AT = { idle: 0, wave: 1.2, walk: 0.5, point: 2, jump: 0.5, nod: 0.45, shake: 0.8, think: 2.5, clap: 1.5, thumb: 1.5,
  bow: 1.3, beckon: 1, up: 2, down: 2, ask: 2, gasp: 1.2, cheer: 0.95, thumbs: 1.5, ok: 1, shy: 2, stretch: 2, doze: 2, run: 0.1 };
const stage = $('#fullstage'), msg = $('#fullmsg');
let canvas = $('#full'), rig, actor, act = 'wave', mood = 'auto', at = 0, last = 0, frame = 0, seen = false, turn = 0, poked = null, trick = null;

const mark = (group, key) => group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.key === key));

const size = () => {
  if (!rig) return;
  const d = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d;
  rig.draw(actor.st);
};

const tick = (now) => {
  const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000));
  last = now;
  if (poked && at >= ACTS[poked].dur) { poked = null; at = 0; actor.play(act, { mood, soft: true }); }
  actor.pose(at, dt); rig.draw(actor.st);
  at += dt;
  frame = requestAnimationFrame(tick);
};

const run = () => {
  const on = seen && rig && !still && !document.hidden;
  if (on && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  if (!on && frame) { cancelAnimationFrame(frame); frame = 0; }
};

const play = () => {
  if (!actor) return;
  poked = null;
  at = still ? STILL_AT[act] : 0;
  actor.play(act, { mood, soft: !still });
  actor.pose(at); rig.draw(actor.st);
};

/** 每個角色用一張新畫布：WebGL 的貼圖與網格跟著舊畫布一起釋放 */
const wear = async (skin) => {
  const mine = ++turn;
  msg.textContent = '載入中…'; msg.hidden = false;
  const next = canvas.cloneNode();
  try {
    const made = await createRig(next, `/mascot/skins/${skin}/`);
    if (mine !== turn) return;
    if (rig) rig.gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.replaceWith(next);
    canvas = next; rig = made; rig.setView(VIEW); actor = createActor(rig);
    msg.hidden = true;
    play(); size(); run(); mark($('#skins'), skin);
  } catch (e) {
    if (mine === turn) msg.textContent = `載入失敗：${e.message}`;
  }
};

/** 戳到部位就播那個部位的反應，沒有定義的地方隨機換一個動作；播完回到原本選的動作 */
const poke = (name) => {
  const tricks = Object.keys(ACTS).filter((k) => !ACTS[k].poke && !['idle', 'walk', 'run', trick].includes(k));
  poked = name || (trick = tricks[Math.floor(Math.random() * tricks.length)]);
  at = still ? ACTS[poked].dur * 0.35 : 0;
  actor.play(poked, { soft: !still }); actor.pose(at); rig.draw(actor.st);
};
attachTouch(stage, {
  target: () => (actor ? { rig, actor } : null),
  onGrab: () => { if (!still && act !== 'idle') { act = 'idle'; mark($('#acts'), act); actor.play(act, { mood, soft: true }); at = 0; } poked = null; },
  onPoke: poke,
});

const buttons = (group, names, pick, first) => {
  for (const [key, name] of Object.entries(names)) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = name; b.dataset.key = key;
    b.addEventListener('click', () => pick(key));
    group.append(b);
  }
  mark(group, first);
};
buttons($('#acts'), Object.fromEntries(Object.keys(ACTS).filter((k) => !ACTS[k].poke).map((k) => [k, NAMES[k]])), (k) => { act = k; mark($('#acts'), k); play(); }, act);
buttons($('#moods'), MOODS, (k) => { mood = k; mark($('#moods'), k); play(); }, mood);
buttons($('#skins'), SKINS, wear, 'yanchen');

new IntersectionObserver(([e]) => {
  seen = e.isIntersecting;
  if (seen && !turn) wear('yanchen');
  run();
}, { rootMargin: '300px' }).observe(stage);
addEventListener('resize', size);
document.addEventListener('visibilitychange', run);
