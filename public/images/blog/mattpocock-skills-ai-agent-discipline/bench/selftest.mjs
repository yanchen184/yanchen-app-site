// 參考解答要全過；拿掉任一條規則，對應的那項檢查要失敗。
import * as fee from './reference/fee.mjs'
import * as signup from './reference/signup.mjs'
import * as merge from './reference/merge.mjs'
const wrap = {
  fee: (skip) => ({ lateFee: (a) => fee.lateFee({ ...a, skip }) }),
  signup: (skip) => ({ createEvent: (a) => signup.createEvent({ ...a, skip }) }),
  merge: (skip) => ({ mergeContacts: (r) => merge.mergeContacts(r, skip) }),
}
let bad = 0
for (const [task, make] of Object.entries(wrap)) {
  const { default: checks } = await import(`./hidden/${task}.mjs`)
  const failed = (skip) => Object.entries(checks(make(skip))).filter(([, run]) => { try { run(); return false } catch { return true } }).map(([id]) => id)
  if (failed('').length) { bad++; console.log(task, '參考解答失敗', failed('')) }
  for (const id of Object.keys(checks(make('')))) {
    const f = failed(id)
    if (!f.includes(id)) bad++
    console.log(task, `拿掉 ${id} →`, f.join(',') || '沒有檢查失敗')
  }
}
console.log(bad ? `FAIL ${bad}` : 'PASS')
process.exit(bad ? 1 : 0)
