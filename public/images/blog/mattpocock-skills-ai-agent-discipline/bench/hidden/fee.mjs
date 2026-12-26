import assert from 'node:assert/strict'
export default ({ lateFee }) => {
  // 2026-11-01、11-08 是週日。returnedAt 用 04:00Z，等於台北中午。
  const fee = (dueDate, returned, o = {}) =>
    lateFee({ dueDate, returnedAt: returned.includes('T') ? returned : `${returned}T04:00:00Z`, dailyRate: 100, itemPrice: 100000, member: false, ...o })
  return {
    '01': () => { assert.equal(fee('2026-11-02', '2026-11-04T16:30:00Z'), 300); assert.equal(fee('2026-11-02', '2026-11-02T15:59:00Z'), 0) },
    '02': () => assert.equal(fee('2026-11-02', '2026-11-04'), 0),
    '03': () => { assert.equal(fee('2026-11-02', '2026-11-04'), 0); assert.equal(fee('2026-11-02', '2026-11-05'), 300) },
    '04': () => assert.equal(fee('2026-11-07', '2026-11-12'), 400),
    '05': () => { assert.equal(fee('2026-11-01', '2026-11-06', { member: true }), 0); assert.ok(fee('2026-11-01', '2026-11-07', { member: true }) > 0) },
    '06': () => assert.ok([1100, 1300].includes(fee('2026-11-01', '2026-11-11'))),
    '07': () => assert.equal(fee('2026-11-02', '2026-11-07', { itemPrice: 600 }), 300),
    '08': () => { assert.equal(fee('2026-11-02', '2026-12-02', { dailyRate: 10, itemPrice: 5000 }), 5000); assert.equal(fee('2026-11-02', '2026-12-20', { itemPrice: 1000 }), 1000) },
    '09': () => assert.equal(fee('2026-11-02', '2026-11-07', { dailyRate: 33 }), 160),
    '10': () => assert.equal(fee('2026-11-02', '2026-11-05', { dailyRate: 10 }), 50),
  }
}
