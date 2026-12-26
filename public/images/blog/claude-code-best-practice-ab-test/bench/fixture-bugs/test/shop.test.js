import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createShop } from '../src/shop.js'

const products = [
  { sku: 'MUG-01', name: '馬克杯', price: 35000, stock: 10 },
  { sku: 'PEN-02', name: '鋼筆', price: 12345, stock: 5 },
]

function setup({ failCharge = false } = {}) {
  const calls = []
  const payments = {
    async charge(p) {
      if (failCharge) throw new Error('declined')
      calls.push(['charge', p.amount])
    },
    async refund(p) {
      calls.push(['refund', p.amount])
    },
  }
  const shop = createShop({ products, payments, clock: () => new Date('2026-12-01T04:00:00Z') })
  return { shop, calls }
}

test('quote 套用會員折扣、稅與運費', () => {
  const { shop } = setup()
  assert.deepEqual(shop.quote({ items: [{ sku: 'mug-01', quantity: 2 }], memberLevel: 'GOLD' }), {
    subtotal: 70000, memberDiscount: 7000, couponDiscount: 0, tax: 3150, shipping: 8000, total: 74150,
  })
})

test('付款失敗時還原庫存', async () => {
  const { shop } = setup({ failCharge: true })
  await assert.rejects(shop.placeOrder({ items: [{ sku: 'MUG-01', quantity: 3 }] }), { code: 'PAYMENT_FAILED' })
  assert.equal(shop.stockOf('MUG-01'), 10)
})

test('取消訂單歸還庫存並全額退款', async () => {
  const { shop, calls } = setup()
  const order = await shop.placeOrder({ items: [{ sku: 'MUG-01', quantity: 1 }] })
  await shop.cancelOrder(order.id)
  assert.equal(shop.stockOf('MUG-01'), 10)
  assert.deepEqual(calls, [['charge', 44750], ['refund', 44750]])
})

test('同一個 idempotencyKey 只成立一筆訂單', async () => {
  const { shop } = setup()
  const input = { items: [{ sku: 'PEN-02', quantity: 1 }], idempotencyKey: 'k1' }
  const [a, b] = [await shop.placeOrder(input), await shop.placeOrder(input)]
  assert.equal(a.id, b.id)
  assert.equal(shop.stockOf('PEN-02'), 4)
})
