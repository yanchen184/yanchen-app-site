// node test_storyboard_v2.cjs  讀同資料夾的 storyboard-v2.html，測產生器核心
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, 'storyboard-v2.html'), 'utf8');
const code = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const m = { exports: {} };
new Function('module', code)(m);
const S = m.exports;
let bad = 0;
const ok = (name, v) => { if (!v) bad++; console.log(v ? '[ok]' : '[FAIL]', name); };
const base = { nameZh: '刺刺', animalEn: 'hedgehog', material: 'felt', job: 'douhua', total: 72.8, shot: 1.73 };

const r = S.generate(base);
console.log(`72.8 秒、目標 1.73 秒 -> ${r.shots.length} 鏡，平均 ${r.mean}，中位 ${r.median}，生成 ${r.clips.length} 段`);
ok('鏡數與參考片相同 (42)', r.shots.length === 42 && S.ORIG.length === 42);

let n = 0, all = true;
for (const job of Object.keys(S.JOBS)) for (let total = 24; total <= 120; total += 8) for (let shot = 1; shot <= 5; shot += 0.5) {
  const x = S.generate({ ...base, job, total, shot }); n++;
  const joined = x.shots.every((s, i) => i === 0 || Math.abs(s.start - x.shots[i - 1].end) < 0.011);
  const count = x.shots.length === Math.max(12, Math.round(total / shot));
  const end = Math.abs(x.shots.at(-1).end - total) < 0.011;
  const lock = x.clips.every(c => c.prompt.startsWith(x.lock));
  if (!(joined && count && end && lock)) { all = false; console.log('  壞掉的組合', job, total, shot, { joined, count, end, lock }); }
}
ok(`${n} 種組合：時間碼相接、鏡數正確、總長正確、每段都帶角色鎖定描述`, all);
ok('字幕 8 條', S.srt(r).trim().split('\n\n').length === 8);
for (const [name, o] of [['不存在的職業', { job: 'x' }], ['片長 5 秒', { total: 5 }], ['沒填名字', { nameZh: '' }]]) {
  let t = false; try { S.generate({ ...base, ...o }); } catch { t = true; } ok('拒絕：' + name, t);
}
process.exit(bad ? 1 : 0);
