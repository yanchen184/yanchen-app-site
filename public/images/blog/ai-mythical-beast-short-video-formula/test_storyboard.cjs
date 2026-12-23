const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, 'shanhai-storyboard-v2.html'), 'utf8');
const core = html.split('/*CORE*/')[1].split('/*END*/')[0];
const M = new Function(core + 'return {BEASTS,PLACES,TWISTS,CURVES,ROBES,build,heightAt};')();
let n = 0;
for (const beast in M.BEASTS) for (const look of ['canon', 'pop']) for (const place in M.PLACES) for (const twist in M.TWISTS)
  for (const curve in M.CURVES) for (const robe in M.ROBES) for (const mode of ['one', 'seg', 'six']) {
    const d = M.build({ beast, look, place, twist, curve, robe, mode });
    const all = JSON.stringify([d.prompts, d.beats, d.zh, d.en, d.cite]);
    assert(!/undefined|NaN|null/.test(all), all);
    assert.strictEqual(d.prompts.length, { one: 2, seg: 4, six: 6 }[mode]);
    assert(d.prompts.some(p => p[1].includes(M.BEASTS[beast][look])));
    assert(d.beats.every((b, i) => b.from === (i ? d.beats[i - 1].to : 0)) && d.beats.at(-1).to === 15);
    assert(d.cite.includes(M.BEASTS[beast].text));
    assert(!/[\u4e00-\u9fff]/.test(d.prompts.map(p => p[1]).join('')), 'prompt 混入中文');
    n++;
  }
for (const c in M.CURVES) for (let t = 0; t <= 15; t += 0.1) { const h = M.heightAt(c, t); assert(h.v > 0 && h.v < 100); }
assert.strictEqual(M.heightAt('rush', 10).v, 38);
console.log(`通過 ${n} 種組合`);
