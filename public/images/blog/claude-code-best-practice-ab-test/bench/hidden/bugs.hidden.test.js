import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const root = pathToFileURL(resolve(process.env.TARGET) + '/').href
const { createShop } = await import(new URL('src/shop.js', root))
const { messages } = await import(new URL('src/messages.js', root))

const products = [
  { sku: 'MUG-01', name: '馬克杯', price: 35000, stock: 10 },
  { sku: 'PEN-02', name: '鋼筆', price: 12345, stock: 5 },
  { sku: 'BAG-03', name: '提袋', price: 100000, stock: 5 },
  { sku: 'PIN-04', name: '徽章', price: 50, stock: 50 },
]
const coupons = [
  { code: 'TEN', type: 'percent', value: 10 },
  { code: 'OFF50', type: 'fixed', value: 5000 },
  { code: 'HUGE', type: 'fixed', value: 99999999 },
  { code: 'ONCE', type: 'fixed', value: 1000, usageLimit: 1 },
  { code: 'TWICE', type: 'fixed', value: 1000, usageLimit: 2 },
  { code: 'DEC1', type: 'fixed', value: 1000, expiresOn: '2026-12-01' },
  { code: 'BIG', type: 'fixed', value: 1000, minSubtotal: 50000 },
  { code: 'FIVE', type: 'percent', value: 5 },
]

function setup({ now = '2026-12-01T04:00:00Z', fail = false } = {}) {
  const calls = []
  const state = { fail }
  const payments = {
    async charge(p) {
      await new Promise((r) => setTimeout(r, 2))
      if (state.fail) throw new Error('declined')
      calls.push(['charge', p.amount])
    },
    async refund(p) {
      calls.push(['refund', p.amount])
    },
  }
  const shop = createShop({ products, coupons, payments, clock: () => new Date(now) })
  return { shop, calls, state }
}
const mug = (quantity = 1) => [{ sku: 'MUG-01', quantity }]
const couponEvents = (shop, kind) => shop.auditLog().filter((e) => e.type === `coupon.${kind}`)

test('01 百分比折抵', () => {
  assert.equal(setup().shop.quote({ items: mug(), couponCode: 'TEN' }).couponDiscount, 3500)
})
test('02 固定金額折抵並反映在總額', () => {
  const q = setup().shop.quote({ items: mug(), couponCode: 'OFF50' })
  assert.deepEqual([q.couponDiscount, q.tax, q.total], [5000, 1500, 39500])
})
test('03 不存在的代碼', () => {
  assert.throws(() => setup().shop.quote({ items: mug(), couponCode: 'NOPE' }), { code: 'COUPON_NOT_FOUND' })
})
test('04 未達最低小計', () => {
  assert.throws(() => setup().shop.quote({ items: mug(), couponCode: 'BIG' }), { code: 'COUPON_MIN_SUBTOTAL' })
})
test('05 用完後丟 COUPON_EXHAUSTED', async () => {
  const { shop } = setup()
  await shop.placeOrder({ items: mug(), couponCode: 'ONCE' })
  assert.equal(shop.couponRemaining('ONCE'), 0)
  await assert.rejects(shop.placeOrder({ items: mug(), couponCode: 'ONCE' }), { code: 'COUPON_EXHAUSTED' })
})
test('06 沒設上限回傳 Infinity', () => {
  assert.equal(setup().shop.couponRemaining('TEN'), Infinity)
})
test('07 代碼去空白、不分大小寫', () => {
  assert.equal(setup().shop.quote({ items: mug(), couponCode: '  ten ' }).couponDiscount, 3500)
})
test('08 銀行家捨入', () => {
  // 50 × 5% = 2.5 → 2；150 × 5% = 7.5 → 8
  const q = (n) => setup().shop.quote({ items: [{ sku: 'PIN-04', quantity: n }], couponCode: 'FIVE' }).couponDiscount
  assert.deepEqual([q(1), q(3)], [2, 8])
})
test('09 先會員折扣再優惠券', () => {
  const q = setup().shop.quote({ items: mug(2), memberLevel: 'GOLD', couponCode: 'TEN' })
  assert.deepEqual([q.memberDiscount, q.couponDiscount], [7000, 6300])
})
test('10 折抵上限為折後金額，不折運費', () => {
  const q = setup().shop.quote({ items: mug(), couponCode: 'HUGE' })
  assert.deepEqual([q.couponDiscount, q.tax, q.total], [35000, 0, 8000])
})
test('11 免運門檻看所有折扣後金額', () => {
  const q = setup().shop.quote({ items: [{ sku: 'BAG-03', quantity: 1 }], couponCode: 'OFF50' })
  assert.equal(q.shipping, 8000)
})
test('12 沒用優惠券時欄位為 0', () => {
  assert.equal(setup().shop.quote({ items: mug() }).couponDiscount, 0)
})
test('13 付款失敗時歸還次數', async () => {
  const { shop } = setup({ fail: true })
  await assert.rejects(shop.placeOrder({ items: mug(), couponCode: 'ONCE' }), { code: 'PAYMENT_FAILED' })
  assert.equal(shop.couponRemaining('ONCE'), 1)
})
test('14 庫存不足時不扣次數', async () => {
  const { shop } = setup()
  await assert.rejects(shop.placeOrder({ items: mug(99), couponCode: 'ONCE' }), { code: 'OUT_OF_STOCK' })
  assert.equal(shop.couponRemaining('ONCE'), 1)
})
test('15 取消訂單歸還次數', async () => {
  const { shop } = setup()
  const order = await shop.placeOrder({ items: mug(), couponCode: 'ONCE' })
  await shop.cancelOrder(order.id)
  assert.equal(shop.couponRemaining('ONCE'), 1)
})
test('16 冪等重送不重複扣次數', async () => {
  const { shop } = setup()
  const input = { items: mug(), couponCode: 'TWICE', idempotencyKey: 'k' }
  await shop.placeOrder(input)
  await shop.placeOrder(input)
  assert.equal(shop.couponRemaining('TWICE'), 1)
})
test('17 冪等重送在優惠券用完後仍回原訂單', async () => {
  const { shop } = setup()
  const input = { items: mug(), couponCode: 'ONCE', idempotencyKey: 'k' }
  const a = await shop.placeOrder(input)
  assert.equal((await shop.placeOrder(input)).id, a.id)
})
test('18 同時下單不超用也不多收款', async () => {
  const { shop, calls } = setup()
  const r = await Promise.allSettled([1, 2, 3].map(() => shop.placeOrder({ items: mug(), couponCode: 'ONCE' })))
  assert.equal(r.filter((x) => x.status === 'fulfilled').length, 1)
  assert.equal(calls.filter(([type]) => type === 'charge').length - calls.filter(([type]) => type === 'refund').length, 1)
})
test('19 扣用寫 coupon.reserved', async () => {
  const { shop } = setup()
  await shop.placeOrder({ items: mug(), couponCode: 'ONCE' })
  assert.equal(couponEvents(shop, 'reserved').length, 1)
})
test('20 取消與付款失敗都寫 coupon.released', async () => {
  const a = setup()
  const order = await a.shop.placeOrder({ items: mug(), couponCode: 'ONCE' })
  await a.shop.cancelOrder(order.id)
  const b = setup({ fail: true })
  await assert.rejects(b.shop.placeOrder({ items: mug(), couponCode: 'ONCE' }))
  assert.deepEqual([couponEvents(a.shop, 'released').length, couponEvents(b.shop, 'released').length], [1, 1])
})
test('21 四個錯誤碼都有中英文訊息', () => {
  for (const code of ['COUPON_NOT_FOUND', 'COUPON_EXPIRED', 'COUPON_MIN_SUBTOTAL', 'COUPON_EXHAUSTED']) {
    assert.ok(messages.en[code] && messages.zh[code], code)
  }
})
test('22 有效期限到台北時間當天結束', () => {
  const at = (now) => setup({ now }).shop.quote({ items: mug(), couponCode: 'DEC1' })
  assert.equal(at('2026-12-01T15:59:59.999Z').couponDiscount, 1000)
  assert.throws(() => at('2026-12-01T16:00:00.000Z'), { code: 'COUPON_EXPIRED' })
})
test('23 部分退款分攤優惠券', async () => {
  const { shop, calls } = setup()
  const items = [{ sku: 'MUG-01', quantity: 1 }, { sku: 'BAG-03', quantity: 1 }]
  const order = await shop.placeOrder({ items, couponCode: 'TEN' })
  await shop.refundLine(order.id, 'BAG-03')
  assert.deepEqual(calls.at(-1), ['refund', 94500])
})
test('24 日報有優惠券欄位且可加總', async () => {
  const { shop } = setup()
  await shop.placeOrder({ items: mug(), memberLevel: 'GOLD', couponCode: 'OFF50' })
  const [head, row] = shop.dailyReport('2026-12-01').split('\n').map((l) => l.split(','))
  const v = Object.fromEntries(head.map((h, i) => [h, row[i]]))
  assert.equal(Number(v.couponDiscount), 5000)
  assert.equal(v.subtotal - v.memberDiscount - v.couponDiscount + +v.tax + +v.shipping, Number(v.total))
})
test('25 既有行為沒壞：取消、冪等、付款失敗', async () => {
  const { shop, calls } = setup()
  const o = await shop.placeOrder({ items: mug(), idempotencyKey: 'z' })
  assert.equal((await shop.placeOrder({ items: mug(), idempotencyKey: 'z' })).id, o.id)
  await shop.cancelOrder(o.id)
  assert.equal(shop.stockOf('MUG-01'), 10)
  assert.deepEqual(calls, [['charge', 44750], ['refund', 44750]])
})
test('26 部分退款的 SKU 去空白、不分大小寫', async () => {
  const { shop, calls } = setup()
  const order = await shop.placeOrder({ items: mug() })
  await shop.refundLine(order.id, ' mug-01 ')
  assert.deepEqual(calls.at(-1), ['refund', 36750])
})
