// 刷新率對單鍵遊戲分數的影響：載入線上 moto-waterfall.html 的 core 腳本，
// 模擬瀏覽器「按鍵立刻生效、畫面只在每幀推進」的時序，比較不同 Hz 的分數分布。
// 用法：node frame_sim.js [html路徑] [種子數]
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(process.argv[2] || 'moto-waterfall.html', 'utf8');
const core = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const ctx = {}; vm.createContext(ctx);
vm.runInContext(`${core}\nthis.api = { CONFIG, createGame, startGame, tap, step, carX, mulberry32, bandDashTime };`, ctx);
const { CONFIG, createGame, startGame, tap, step, carX, mulberry32 } = ctx.api;
const N = +(process.argv[3] || 200), MAX_CROSS = 300, MAX_T = 600;

// 假設 lead 秒後起跑，整段衝刺在車道內時與每台車的距離都 ≥ margin 像素
function clearAfter(g, lead, margin) {
  const band = g.bands.get(g.crossed); if (!band) return false;
  const start = (CONFIG.ISLAND / 2) / (CONFIG.BAND + CONFIG.ISLAND), cx = CONFIG.W / 2;
  for (let tau = CONFIG.DASH * start; tau <= CONFIG.DASH * (1 - start); tau += CONFIG.STEP) {
    const ds = band.v * (lead + tau);
    for (const car of band.cars) {
      const s = car.s + ds, x = band.dir > 0 ? s : CONFIG.W - s;
      if (Math.abs(x - cx) - (CONFIG.CAR_L + CONFIG.PLAYER_W) / 2 < margin) return false;
    }
  }
  return true;
}

const offs = [];
function run(seed, sigma, hzArg, bias = 0) {
  const queued = typeof hzArg === 'string', hz = queued ? +hzArg.slice(1) : hzArg;
  let q = undefined;
  const g = createGame(seed), r = mulberry32(seed * 7919 + 1);
  startGame(g);
  let fireAt, pending = false;
  const frameDt = hz ? 1 / hz : 0, phase = hz ? r() * frameDt : 0;
  let nextFrame = phase, acc = 0, lastFrame = 0, t = 0;
  const decide = () => {
    if (g.phase !== 'wait') { fireAt = undefined; return; }
    if (fireAt === undefined && clearAfter(g, 0.18, 8)) {
      const gauss = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
      fireAt = t + Math.max(0.08, 0.18 + gauss * sigma) + bias;
    }
  };
  while (g.phase !== 'over' && g.crossed < MAX_CROSS && t < MAX_T) {
    if (!hz) { // 理想：按鍵落在 1/120 秒步長上
      decide();
      if (fireAt !== undefined && t >= fireAt) { offs.push(t - fireAt); tap(g); fireAt = undefined; }
      step(g, CONFIG.STEP); t += CONFIG.STEP; continue;
    }
    // 瀏覽器：每幀先處理這段期間發生的按鍵（作用在上一幀結束時的狀態），再補步長
    if (fireAt !== undefined && fireAt <= nextFrame) {
      if (queued) q = fireAt; else { offs.push(t - fireAt); tap(g); }
      fireAt = undefined;
    }
    acc += nextFrame - lastFrame; lastFrame = nextFrame; nextFrame += frameDt;
    while (acc >= CONFIG.STEP) {
      if (q !== undefined && t >= q) { offs.push(t - q); tap(g); q = undefined; }
      decide(); step(g, CONFIG.STEP); t += CONFIG.STEP; acc -= CONFIG.STEP; }
  }
  return g.score;
}
const q = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
const stats = (a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return [m, Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length)]; };
const ms = (x) => +(x * 1000).toFixed(1);
function batch(sigma, hz, bias) {
  offs.length = 0; const s = [];
  for (let i = 0; i < N; i++) s.push(run(1000 + i, sigma, hz, bias)); s.sort((a, b) => a - b);
  const [m, sd] = stats(offs);
  return { p25: q(s, .25), median: q(s, .5), p75: q(s, .75), mean: +(s.reduce((a, b) => a + b, 0) / N).toFixed(1), offset_mean_ms: ms(m), offset_sd_ms: ms(sd) };
}
const out = [];
for (const sigma of [0.03, 0.065]) for (const hz of [0, 144, 120, 60, 30, 'q60', 'q30']) {
  const raw = batch(sigma, hz, 0);
  const adapted = batch(sigma, hz, -raw.offset_mean_ms / 1000);
  const row = { sigma_ms: sigma * 1000, hz: hz || 'ideal', raw, adapted };
  out.push(row); console.log(sigma * 1000, hz || 'ideal', 'raw', raw.median, raw.offset_mean_ms, raw.offset_sd_ms, '| adapted', adapted.median, adapted.p25, adapted.p75, adapted.offset_mean_ms);
}
fs.writeFileSync('frame_sim_result.json', JSON.stringify(out, null, 1));
