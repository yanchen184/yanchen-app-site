import { AppError } from './errors.js'
import { percentOf, roundHalfEven } from './money.js'
import { normalizeCode } from './normalize.js'
import { priceOrder, TAX_PERCENT } from './pricing.js'

export function createOrders({ inventory, coupons, payments, audit, clock }) {
  const orders = new Map()
  const byKey = new Map()
  let sequence = 0

  function buildLines(items) {
    if (!items?.length) throw new AppError('CART_EMPTY')
    return items.map(({ sku, quantity }) => {
      if (!Number.isInteger(quantity) || quantity <= 0) throw new AppError('INVALID_QUANTITY', { sku })
      const product = inventory.get(sku)
      return { sku: product.sku, name: product.name, unitPrice: product.price, quantity }
    })
  }

  const subtotalOf = (lines) => lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0)

  function find(orderId) {
    const order = orders.get(orderId)
    if (!order) throw new AppError('ORDER_NOT_FOUND', { orderId })
    return order
  }

  function save(order) {
    orders.set(order.id, order)
    return structuredClone(order)
  }

  return {
    quote({ items, memberLevel, couponCode }) {
      const lines = buildLines(items)
      return priceOrder(lines, { memberLevel, coupon: coupons.resolve(couponCode, subtotalOf(lines)) })
    },

    async place({ items, memberLevel, couponCode, idempotencyKey }) {
      if (idempotencyKey && byKey.has(idempotencyKey)) {
        return structuredClone(find(byKey.get(idempotencyKey)))
      }
      const lines = buildLines(items)
      const coupon = coupons.resolve(couponCode, subtotalOf(lines))
      const pricing = priceOrder(lines, { memberLevel, coupon })
      const id = `O${String(++sequence).padStart(5, '0')}`
      const reserved = []
      let couponReserved = false
      try {
        for (const line of lines) {
          inventory.reserve(line.sku, line.quantity, id)
          reserved.push(line)
        }
        if (coupon) {
          coupons.reserve(coupon.code, id)
          couponReserved = true
        }
        await payments.charge({ orderId: id, amount: pricing.total })
      } catch (error) {
        for (const line of reserved) inventory.release(line.sku, line.quantity, id)
        if (couponReserved) coupons.release(coupon.code, id)
        throw error instanceof AppError ? error : new AppError('PAYMENT_FAILED', { orderId: id })
      }
      if (idempotencyKey) byKey.set(idempotencyKey, id)
      audit.record('order.placed', { orderId: id, total: pricing.total })
      return save({ id, status: 'PLACED', createdAt: clock().toISOString(), lines, pricing, couponCode: coupon?.code ?? null, refunds: [] })
    },

    async cancel(orderId) {
      const order = find(orderId)
      if (order.status !== 'PLACED' || order.refunds.length) {
        throw new AppError('ORDER_NOT_CANCELLABLE', { orderId })
      }
      await payments.refund({ orderId, amount: order.pricing.total })
      for (const line of order.lines) inventory.release(line.sku, line.quantity, orderId)
      if (order.couponCode) coupons.release(order.couponCode, orderId)
      audit.record('order.cancelled', { orderId })
      return save({ ...order, status: 'CANCELLED' })
    },

    async refundLine(orderId, inputSku) {
      const sku = normalizeCode(inputSku)
      const order = find(orderId)
      const line = order.lines.find((l) => l.sku === sku && !order.refunds.some((r) => r.sku === sku))
      if (order.status !== 'PLACED' || !line) throw new AppError('LINE_NOT_FOUND', { orderId, sku })
      const gross = line.unitPrice * line.quantity
      const { subtotal, memberDiscount, couponDiscount } = order.pricing
      const net = gross - roundHalfEven(((memberDiscount + couponDiscount) * gross) / subtotal)
      const amount = net + percentOf(net, TAX_PERCENT)
      await payments.refund({ orderId, amount })
      audit.record('order.line_refunded', { orderId, sku, amount })
      return save({ ...order, refunds: [...order.refunds, { sku, amount }] })
    },

    get: (orderId) => structuredClone(find(orderId)),
    list: () => [...orders.values()].map((o) => structuredClone(o)),
  }
}
