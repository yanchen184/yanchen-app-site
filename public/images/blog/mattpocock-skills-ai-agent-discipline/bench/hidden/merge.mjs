import assert from 'node:assert/strict'
export default ({ mergeContacts }) => {
  const row = (day, o) => ({ name: 'n', phone: '', email: '', tags: [], unsubscribed: false, updatedAt: `2026-11-${day}T00:00:00Z`, note: '', ...o })
  const P = '0912-345-678'
  const one = (...rows) => { const out = mergeContacts(rows); assert.equal(out.length, 1); return out[0] }
  return {
    '01': () => one(row('01', { phone: '+886912345678' }), row('02', { phone: P }), row('03', { phone: '0912345678' })),
    '02': () => assert.equal(one(row('01', { phone: '+886912345678' })).phone, P),
    '03': () => one(row('01', { phone: P, email: 'a@x.com' }), row('02', { phone: P, email: 'b@x.com' }), row('03', { phone: '0987-654-321', email: 'b@x.com' })),
    '04': () => {
      assert.equal(one(row('05', { phone: P, email: 'new@x.com' }), row('01', { phone: P, email: 'old@x.com' })).email, 'new@x.com')
      assert.equal(one(row('05', { phone: P }), row('01', { phone: P, email: 'old@x.com' })).email, 'old@x.com')
    },
    '05': () => assert.deepEqual([...one(row('01', { phone: P, tags: ['a', 'b'] }), row('02', { phone: P, tags: ['b', 'c'] })).tags].sort(), ['a', 'b', 'c']),
    '06': () => assert.equal(one(row('01', { phone: P, unsubscribed: true }), row('02', { phone: P })).unsubscribed, true),
    '07': () => assert.equal(one(row('05', { phone: P, name: '王先生（新）' }), row('01', { phone: P, name: '王小明' })).name, '王小明'),
    '08': () => assert.equal(mergeContacts([row('01', { name: '無聯絡方式' }), row('02', { phone: P })]).length, 1),
    '09': () => assert.equal(one(row('05', { phone: P, note: '後' }), row('01', { phone: P, note: '先' })).note, '先 / 後'),
    '10': () => assert.equal(mergeContacts([row('01', { phone: P, email: 'info@x.com' }), row('02', { phone: '0987-654-321', email: 'info@x.com' })]).length, 2),
  }
}
