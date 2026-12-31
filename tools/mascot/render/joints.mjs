// 逐格檢查關節：跑完每個動作與換動作的過場，不開瀏覽器。用法：node tools/mascot/render/joints.mjs [--skin yanchen,mint] [--engine 資料夾] [--all]
// 換裝頁的引擎：node tools/mascot/render/joints.mjs --dress [--skin party,winter]，--skin 是 src/data/dressup.json 的預設造型，沒寫就全部。
// 列出動作要求的角度超出極限多少、手臂不在關節處的彎曲、骨頭長度的變化；有不在例外清單裡的就以 1 結束。--all 連例外也列。
import { fork } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), REPO = resolve(HERE, '../../..');
const opt = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const DRESS = process.argv.includes('--dress'), PRESETS = DRESS ? JSON.parse(readFileSync(join(REPO, 'src/data/dressup.json'), 'utf8')).presets : [];
const RUNTIME = resolve(opt('--engine', join(REPO, DRESS ? 'src/scripts/dressup/engine' : 'public/mascot'))), SKINS = opt('--skin', DRESS ? PRESETS.map((p) => p.id).join() : 'yanchen,mint').split(',');
const load = (name) => import(pathToFileURL(join(RUNTIME, name)));
const DT = 1 / 30, DEG = 180 / Math.PI;
const ELBOW = 16;             // 離手肘多遠以內算關節，骨架單位
const STRAIGHT = 3;           // 骨頭中間最多彎幾度，量測誤差
const STRETCH = 0.03;         // 骨頭長度最多變幾成
const JUMP = 60, SHAKE = 18;  // 同一個動作裡，關節一格最多轉幾度；來回各超過 SHAKE 度算抖動

/** 刻意的誇張。[動作, 關節, 理由] */
const EXCEPT = [
  [/^(held|walk|run|land|stomp|dizzy|angry|itch|jump|cheer|gasp|crouch|shy|pokeHead)/, '正面大腿長度', '正面抬腳或下蹲時，膝蓋朝鏡頭，畫面上的腿變短'],
  [/^flop/, '側面腿長度', '落地的瞬間整個人壓扁'],
  [/^poke[LR]/, '抖動 手腕', '手被戳到，故意甩手'],
];

/** 不畫圖的 WebGL：骨架只需要頂點位置 */
const fakeCanvas = () => {
  const gl = new Proxy({}, { get: (_, k) => (k === 'getShaderParameter' ? () => true : k === k.toUpperCase?.() ? 1 : () => ({})) });
  return { width: 400, height: 500, getContext: () => gl, getBoundingClientRect: () => ({ left: 0, top: 0, width: 400, height: 500 }) };
};
globalThis.Image = class { set src(_) { queueMicrotask(() => this.onload?.()); } decode() { return Promise.resolve(); } };
globalThis.fetch = async (path) => ({ ok: true, json: async () => JSON.parse(readFileSync(path, 'utf8')) });

const { createRig } = await load('rig.js'), { createActor } = await load('actor.js'), { ACTS } = await load('acts.js'), { overLimit } = await load('joints.js');
const antics = existsSync(join(RUNTIME, 'antics.js')) ? await load('antics.js') : null;
const REST_CUE = { angle: 0, swing: 0, lag: 0, spin: 0, dir: 1, woozy: 0, lay: 0, tuck: 0, out: 0, wall: 1, look: [0, 0], seated: false, fall: 0, hurt: 0 };

/** 換裝頁：真的走一次組裝，只是圖都是空的 */
const dressed = async (id) => {
  const { createWardrobe } = await import(pathToFileURL(join(RUNTIME, '../doll.js')));
  globalThis.ImageData = class { constructor(width, height) { Object.assign(this, { width, height, data: new Uint8ClampedArray(width * height * 4) }); } };
  globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {}, getImageData: () => ({ width: 1, data: [] }) }) }) };
  return createRig(fakeCanvas(), await createWardrobe(`${join(REPO, 'public/images/dressup/parts')}/`).assemble(PRESETS.find((p) => p.id === id).style));
};
const undressed = (skin) => createRig(fakeCanvas(), `${[join(RUNTIME, 'skins', skin), join(REPO, 'tools/mascot/skins', skin)].find(existsSync)}/`);

/** 網站會推進的數值：甩來甩去、下墜、趴下、探頭 */
const drive = (name, t) => {
  if (!antics) return;
  const { cue } = antics, wave = Math.sin(t * 5);
  if (name === 'held') Object.assign(cue, { angle: 0.9 * wave, swing: 4.5 * Math.cos(t * 5), lag: -0.7 * wave });
  if (name === 'fly') Object.assign(cue, { spin: t * 6 * cue.dir, hurt: t > 1 && t < 1.2 ? 1 : 0, tuck: Math.min(1, Math.max(0, (t - 3) / 0.6)) });
  if (name === 'drop') Object.assign(cue, { fall: Math.min(1, t) });
  if (name === 'loaf') cue.lay = Math.min(antics.LAID_AT, t);
  if (name === 'peek') cue.out = Math.min(1, t);
  if (name === 'watch') Object.assign(cue, { look: [Math.cos(t * 6), Math.sin(t * 6)], woozy: Math.min(1, t / 3) });
};

const angle = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const near = (d) => Math.atan2(Math.sin(d), Math.cos(d));
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** 手臂中心線。看得到領口的衣服，肩頭那一段布料連著衣身，從它的下緣 top 開始量。量不在手肘附近的彎曲（度）、上臂與前臂的長度比例、手肘前後三點的折角 */
const armShape = (rig, st, s) => {
  const { length, elbow, collar, cap } = rig.data.limb, top = collar ? cap[0] * 1.8 : 0, F = rig.limbFrame(s, rig.meshes.find((m) => m.name === `arm_${s}`).z0, st), { reach = 1 } = st.arm[s];
  const at = (v) => F.sleeve(v, 0), bow = (from, to) => { let sum = 0, last = null; for (let v = from; v + 4 <= to; v += 4) { const a = angle(at(v), at(v + 4)); if (last !== null) sum += Math.abs(near(a - last)); last = a; } return sum * DEG; };
  return { bent: bow(top, elbow - ELBOW) + bow(elbow + ELBOW, length), upper: dist(at(top), at(elbow - ELBOW)) / (elbow - ELBOW - top), fore: dist(at(elbow + ELBOW), at(length)) / (length - elbow - ELBOW) / reach };
};
/** 腿的長度比例：髖到膝、膝到踝 */
const legShape = (rig, st, { sx = 1, sy = 1 } = {}) => {
  const J = rig.joints(), B = rig.data.bones, side = st.show.side, sets = side ? ['N', 'F'].map((s) => [`sthigh_${s}`, `sshin_${s}`, `sfoot_${s}`]) : ['L', 'R'].map((s) => [`thigh_${s}`, `calf_${s}`, `foot_${s}`]);
  const size = Math.sqrt(sx * sy);          // 整個人壓扁、變小時不算骨頭變短
  return sets.flatMap((names) => { const [h, k, a] = names.map((n) => B.findIndex((b) => b.name === n)); return [[h, k], [k, a]].map(([i, j]) => dist(J[i], J[j]) / Math.hypot(B[i].x - B[j].x, B[i].y - B[j].y) / size); });
};

/** 每一格記下違規。found 是 [項目, 值] → 最嚴重的一格 */
const measure = (rig, actor, box, note, f, was, swap) => {
  const { st } = actor, asked = st.asked || st.arm, view = { side: !!(st.show.side || st.leaving), dir: st.leaving || (st.mirror ? -1 : 1) };
  for (const [joint, part, want, limit] of overLimit(asked, box.pose, view)) note(`${joint} ${part}`, Math.abs(want) - Math.abs(limit), `要求 ${want.toFixed(0)}°、極限 ${limit.toFixed(0)}°`, f);
  for (const s of ['L', 'R']) {
    const { bent, upper, fore } = armShape(rig, st, s), { up, bend, hand } = st.arm[s];
    if (bent > STRAIGHT) note(`骨頭中間彎 ${s}`, bent, `${bent.toFixed(0)}°`, f);
    if (Math.abs(upper - 1) > STRETCH) note(`上臂長度 ${s}`, Math.abs(upper - 1) * 100, `${upper.toFixed(2)} 倍`, f);
    if (Math.abs(fore - 1) > STRETCH) note(`前臂長度 ${s}`, Math.abs(fore - 1) * 100, `${fore.toFixed(2)} 倍`, f);
    const last = was[s], now = { up, bend, hand, step: {} };
    if (last) for (const [n, a, b] of [['肩膀', up, last.up], ['手肘', bend, last.bend], ['手腕', hand, last.hand]]) {
      const step = (a - b) * DEG, before = last.step?.[n] || 0;
      if (!swap && Math.abs(step) > JUMP) note(`一格轉太多 ${n} ${s}`, Math.abs(step), `${step.toFixed(0)}°`, f);
      if (step * before < 0 && Math.min(Math.abs(step), Math.abs(before)) > SHAKE) note(`抖動 ${n} ${s}`, Math.abs(step), `${before.toFixed(0)}° 再 ${step.toFixed(0)}°`, f);
      now.step[n] = step;
    }
    was[s] = now;
  }
  if (![...Object.values(box.pose).flatMap(Object.values), ...['L', 'R'].flatMap((s) => [st.arm[s].up, st.arm[s].bend, st.arm[s].hand])].every(Number.isFinite)) note('算不出來的數字', 999, 'NaN', f);
  const legs = legShape(rig, st, box.pose.root), worst = legs.reduce((a, b) => (Math.abs(b - 1) > Math.abs(a - 1) ? b : a), 1);
  if (Math.abs(worst - 1) > 0.12) note(view.side ? '側面腿長度' : '正面大腿長度', Math.abs(worst - 1) * 100, `${worst.toFixed(2)} 倍`, f);
};

const AWAKE = ['idle', 'wave', 'stretch', 'cheer', 'think', 'clap', 'bow', 'gasp', 'run'], ANTIC = ['held', 'sit', 'sleep', 'loaf', 'flop', 'caught', 'getup', 'crouch', 'pounce'];
const known = (n) => n in ACTS;

/** 分給幾個行程同時算，每個算一部分動作與過場 */
const PARTS = 5, mine = (i) => i % PARTS === Number(opt('--part', 0));
const check = async (skin) => {
  const rig = await (DRESS ? dressed : undressed)(skin), box = { pose: {} };
  rig.lowest = () => 0;          // 貼地只移動整個人，不影響關節；每格算最低點很慢
  const solve = rig.solve; rig.solve = (pose, st) => { box.pose = pose; solve(pose, st); };
  const names = Object.keys(ACTS), rows = {}; let frames = 0, moves = 0;
  const run = (label, name, dir, from, at) => {
    const actor = createActor(rig), was = {}; if (antics) Object.assign(antics.cue, REST_CUE, { dir });
    const note = (item, size, text, f) => { const key = `${name}｜${item}`, old = rows[key]; rows[key] = { size: Math.max(size, old?.size || 0), text: old && old.size >= size ? old.text : text, at: old && old.size >= size ? old.at : `${label} ${(f * DT).toFixed(2)}s`, n: (old?.n || 0) + 1 }; };
    if (from) { actor.play(from, { facing: dir }); for (let t = 0; t < at; t += DT) { drive(from, t); actor.pose(t, DT); } actor.play(name, { soft: true, facing: dir }); } else actor.play(name, { facing: dir });
    const count = from ? 12 : Math.round(ACTS[name].dur / DT); moves++;
    for (let f = 0; f < count; f++) { drive(name, f * DT); if (actor.rising) actor.drive(0, 0, dir); actor.pose(f * DT, DT); frames++; measure(rig, actor, box, note, f, was, !!from); }
  };
  names.filter((_, i) => mine(i)).forEach((n) => { for (const dir of [1, -1]) run(n, n, dir); });
  for (const from of [...AWAKE, ...ANTIC].filter(known).filter((_, i) => mine(i))) for (const to of names) run(`${from}→${to}`, to, 1, from, Math.min(ACTS[from].dur * 0.5, 2.4));
  return { skin, names: names.map((n) => [n, ACTS[n].name]), rows, frames, moves };
};

/** 幾個行程的結果合在一起，同一項留最嚴重的 */
const report = (skin, parts) => {
  const names = parts[0].names, rows = {}, order = names.map(([n]) => n), sum = (k) => parts.reduce((n, p) => n + p[k], 0);
  for (const p of parts) for (const [k, r] of Object.entries(p.rows)) rows[k] = { ...(rows[k]?.size >= r.size ? rows[k] : r), n: r.n + (rows[k]?.n || 0) };
  const reasonOf = (key) => { const [act, item] = key.split('｜'); return EXCEPT.find(([a, i]) => a.test(act) && item.startsWith(i))?.[2]; };
  const all = Object.entries(rows).sort((a, b) => order.indexOf(a[0].split('｜')[0]) - order.indexOf(b[0].split('｜')[0])), bad = all.filter(([k]) => !reasonOf(k));
  console.log(`${skin}　${sum('moves')} 段、${sum('frames')} 格　違規 ${bad.length} 項、例外 ${all.length - bad.length} 項`);
  for (const [key, r] of process.argv.includes('--all') ? all : bad) console.log(`  ${Object.fromEntries(names)[key.split('｜')[0]]} ${key}　${r.text}　${r.n} 格　最嚴重在 ${r.at}${reasonOf(key) ? `　例外：${reasonOf(key)}` : ''}`);
  return bad.length;
};

if (process.send) process.send(await check(SKINS[0]), () => process.exit(0));
else {
  let bad = 0; const queue = [...SKINS];
  const next = async () => {
    const skin = queue.shift(); if (!skin) return;
    const parts = await Promise.all(Array.from({ length: PARTS }, (_, i) => new Promise((ok, no) => {
      const child = fork(fileURLToPath(import.meta.url), ['--skin', skin, '--engine', RUNTIME, '--part', String(i), ...(DRESS ? ['--dress'] : [])]);
      child.on('message', ok); child.on('exit', (code) => code && no(new Error(`第 ${i} 份檢查沒跑完`)));
    })));
    bad += report(skin, parts);
    await next();
  };
  await Promise.all([next(), next()]);
  process.exitCode = bad ? 1 : 0;
}
