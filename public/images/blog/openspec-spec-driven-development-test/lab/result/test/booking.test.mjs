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

const oldBooking = { fee: 1000, useDate: '2027-03-20', bookedDate: '2027-02-28' }
test('施行日前一天預約', () => assert.equal(refundAmount(oldBooking, '2027-03-17'), 1000))
test('舊預約太晚取消', () => assert.equal(refundAmount(oldBooking, '2027-03-18'), 0))
test('施行日當天預約', () => {
  assert.equal(refundAmount({ ...oldBooking, bookedDate: '2027-03-01' }, '2027-03-17'), 500)
})

const newBooking = { fee: 1000, useDate: '2027-06-10', bookedDate: '2027-05-20' }
test('新規則：提前取消', () => assert.equal(refundAmount(newBooking, '2027-06-03'), 1000))
test('新規則：使用日前 6 天取消', () => assert.equal(refundAmount(newBooking, '2027-06-04'), 500))
test('新規則：使用日前 3 天取消', () => assert.equal(refundAmount(newBooking, '2027-06-07'), 500))
test('新規則：半額有小數時捨去', () => {
  assert.equal(refundAmount({ ...newBooking, fee: 1001 }, '2027-06-05'), 500)
})
test('新規則：太晚取消', () => assert.equal(refundAmount(newBooking, '2027-06-08'), 0))
test('新規則：使用日當天取消', () => assert.equal(refundAmount(newBooking, '2027-06-10'), 0))

test('停班停課當天取消', () => {
  assert.equal(refundAmount({ ...newBooking, closure: true }, '2027-06-10'), 1000)
})
test('停班停課時在半額區間取消', () => {
  assert.equal(refundAmount({ ...newBooking, closure: true }, '2027-06-05'), 1000)
})
test('舊預約遇到停班停課', () => {
  assert.equal(refundAmount({ ...oldBooking, closure: true }, '2027-03-20'), 1000)
})
test('沒有停班停課', () => {
  assert.equal(refundAmount({ ...newBooking, closure: false }, '2027-06-10'), 0)
})
test('closure 未填視為沒有停班停課', () => {
  assert.equal('closure' in newBooking, false)
  assert.equal(refundAmount(newBooking, '2027-06-05'), 500)
})
