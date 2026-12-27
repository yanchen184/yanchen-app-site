import test from 'node:test'
import assert from 'node:assert/strict'
import { checkDuration, overlaps, refundAmount } from '../src/booking.mjs'

const at = (t) => `2026-06-10T${t}:00`

test('剛好 4 小時', () => assert.equal(checkDuration(at('09:00'), at('13:00')).ok, true))
test('超過 4 小時', () => {
  assert.deepEqual(checkDuration(at('09:00'), at('13:30')), { ok: false, message: '單次最多 4 小時' })
})
test('時段重疊', () => {
  assert.equal(overlaps({ start: at('09:00'), end: at('11:00') }, { start: at('10:00'), end: at('12:00') }), true)
})
test('前後相接', () => {
  assert.equal(overlaps({ start: at('09:00'), end: at('11:00') }, { start: at('11:00'), end: at('12:00') }), false)
})
const booking = { fee: 1000, useDate: '2026-06-10', bookedDate: '2026-05-20' }
test('提前取消', () => assert.equal(refundAmount(booking, '2026-06-07'), 1000))
test('太晚取消', () => assert.equal(refundAmount(booking, '2026-06-08'), 0))
