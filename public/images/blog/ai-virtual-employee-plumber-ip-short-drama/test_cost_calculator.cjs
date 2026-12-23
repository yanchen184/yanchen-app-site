const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, 'cost-calculator.html'), 'utf8');
const mod = { exports: {} };
new Function('module', 'window', html.match(/<script id="core">([\s\S]*?)<\/script>/)[1])(mod, undefined);
const { PLANS, billed, cost } = mod.exports;
const EP = JSON.parse(html.match(/const EP=(\{.*\});/)[1]);
const base = { handle: 0.5, reuse: 0.16, takes: 2, hours: 8, wage: 196, voice: 0, perMonth: 16, fx: 33.03, kwh: 3.7823, profit: 2000 };
const near = (a, b, e = 1e-6) => assert(Math.abs(a - b) < e, `${a} != ${b}`);

assert.deepStrictEqual(billed(PLANS.kling, 2.1), { clips: 1, seconds: 3 });
assert.deepStrictEqual(billed(PLANS.kling, 3.2), { clips: 1, seconds: 4 });
assert.deepStrictEqual(billed(PLANS.veo, 4.1), { clips: 1, seconds: 6 });
assert.deepStrictEqual(billed(PLANS.veo, 9), { clips: 2, seconds: 12 });
near(billed(PLANS.wan480, 0.5).seconds, 17 / 16);

const one = cost({ ...base, plan: 'klinga', lens: [2, 2], reuse: 0, takes: 1, hours: 1, perMonth: 10 });
near(one.gen, 6 * 0.126 * 33.03); near(one.total, one.gen + 196); assert.strictEqual(one.jobs, Math.ceil(one.total * 10 / 2000));
near(cost({ ...base, plan: 'local', lens: [2], reuse: 0, takes: 1 }).gen, 105 * 200 / 3.6e6 * 3.7823);

let n = 0;
for (const [id, e] of Object.entries(EP)) for (const plan of Object.keys(PLANS)) {
  const r = cost({ ...base, plan, lens: e.len });
  assert(r.seconds * 1 >= r.screen * (1 - base.reuse) * base.takes); near(r.total, r.gen + r.labor + r.voice);
  assert(cost({ ...base, plan, lens: e.len, takes: 3 }).gen > r.gen); n++;
}
for (const bad of [{ takes: 0.5 }, { reuse: 1 }, { hours: -1 }, { lens: [] }, { plan: 'x' }, { fx: NaN }])
  assert.throws(() => cost({ ...base, plan: 'kling', lens: [2], ...bad }));
for (const [id, e] of Object.entries(EP)) {
  const r = cost({ ...base, plan: 'klinga', lens: e.len });
  console.log(`${e.name}｜成片 ${r.screen.toFixed(1)} 秒 ${r.shots} 鏡｜生成 ${r.seconds.toFixed(0)} 秒（${(r.seconds / r.screen).toFixed(1)} 倍）｜生成費 ${r.gen.toFixed(0)}｜人工 ${r.labor}｜一集 ${r.total.toFixed(0)} 元`);
}
console.log(`${n} 組片型×方案通過`);
