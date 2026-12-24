import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EMPTY, MAX_ROUNDS, post, pre, stop } from './rules.mjs'

const edit = (f) => ({ tool_name: 'Edit', tool_input: { file_path: f } })
const bash = (command) => ({ tool_name: 'Bash', tool_input: { command } })

test('沒改程式碼就放行', () => assert.equal(stop(EMPTY).out, null))
test('只改文件就放行', () => assert.equal(stop(post(EMPTY, edit('README.md'))).out, null))
test('改了程式碼沒測試會擋', () => assert.equal(stop(post(EMPTY, edit('a.ts'))).out.decision, 'block'))
test('測試通過後放行', () => assert.equal(stop(post(post(EMPTY, edit('a.ts')), bash('npm test'))).out, null))
test('測試後又改，要重測', () => {
  const s = [edit('a.ts'), bash('npx vitest run'), edit('b.ts')].reduce(post, EMPTY)
  assert.deepEqual(s.dirty, ['b.ts'])
})
test('最多擋 3 次', () => {
  let s = post(EMPTY, edit('a.ts'))
  const outs = Array.from({ length: MAX_ROUNDS + 1 }, () => { const r = stop(s); s = r.state; return r.out })
  assert.deepEqual(outs.map((o) => o.decision), ['block', 'block', 'block', undefined])
})
test('一般指令不攔，force push 要問', () => {
  assert.equal(pre(bash('git push origin main')), null)
  assert.equal(pre(bash('git push --force origin main')).hookSpecificOutput.permissionDecision, 'ask')
})
test('不修改傳入的狀態', () => { post(Object.freeze({ dirty: Object.freeze([]), rounds: 0, failed: '' }), edit('a.ts')) })
test('測試沒過也放行，但要提醒', () => {
  const s = post(post(EMPTY, edit('a.ts')), { ...bash('npm test'), hook_event_name: 'PostToolUseFailure' })
  assert.match(stop(s).out.systemMessage, /測試沒過/)
})
