// node --test tide.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { parse, retime, sceneAt, toLrc } from './tide.js'
test('純文字逐字分配時間', () => { const l = parse('潮水\n晚安'); assert.equal(l.length, 2); assert.equal(l[0].words[1].ch, '水'); assert.ok(l[1].start >= l[0].end) })
test('增強 LRC 來回轉換時間不變', () => { const s = '[00:01.00]<00:01.00>潮<00:01.40>水'; assert.equal(toLrc(parse(s)), s) })
test('敲拍子後照敲的時間走', () => { const l = retime(parse('潮水'), [0.5, 1.7]); assert.deepEqual(l[0].words.map((w) => w.start), [0.5, 1.7]) })
test('同一秒的畫面固定', () => { const l = parse('潮水'), f = () => JSON.stringify(sceneAt(l, 0.7, 800, 300).chars); assert.equal(f(), f()) })
test('正在唱的字最高、最亮', () => { const l = parse('潮水把'), c = sceneAt(l, l[0].words[1].start + 0.2, 800, 300).chars; assert.ok(c[1].glow > c[0].glow && c[1].glow > c[2].glow); assert.ok(c[1].y < c[0].y) })
test('空白輸入不會壞', () => assert.deepEqual(parse(' \n\n'), []))
test('emoji 與組合字算一個字', () => assert.equal(parse('👨‍👩‍👧好')[0].words.length, 2))
