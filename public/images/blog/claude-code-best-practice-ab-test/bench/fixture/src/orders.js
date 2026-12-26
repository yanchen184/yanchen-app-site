import { AppError } from './errors.js'
import { percentOf, roundHalfEven } from './money.js'
import { priceOrder, TAX_PERCENT } from './pricing.js'

export function createOrders({ inventory, payments, audit, clock }) {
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
    quote({ items, memberLevel }) {
      return priceOrder(buildLines(items), { memberLevel })
    },

    async place({ items, memberLevel, idempotencyKey }) {
      if (idempotencyKey && byKey.has(idempotencyKey)) {
        return structuredClone(find(byKey.get(idempotencyKey)))
      }
      const lines = buildLines(items)
      const pricing = priceOrder(lines, { memberLevel })
      const id = `O${String(++sequence).padStart(5, '0')}`
      const reserved = []
      try {
        for (const line of lines) {
          inventory.reserve(line.sku, line.quantity, id)
          reserved.push(line)
        }
        await payments.charge({ orderId: id, amount: pricing.total })
      } catch (error) {
        for (const line of reserved) inventory.release(line.sku, line.quantity, id)
        throw error instanceof AppError ? error : new AppError('PAYMENT_FAILED', { orderId: id })
      }
      if (idempotencyKey) byKey.set(idempotencyKey, id)
      audit.record('order.placed', { orderId: id, total: pricing.total })
      return save({ id, status: 'PLACED', createdAt: clock().toISOString(), lines, pricing, refunds: [] })
    },

    async cancel(orderId) {
      const order = find(orderId)
      if (order.status !== 'PLACED' || order.refunds.length) {
        throw new AppError('ORDER_NOT_CANCELLABLE', { orderId })
      }
      await payments.refund({ orderId, amount: order.pricing.total })
      for (const line of order.lines) inventory.release(line.sku, line.quantity, orderId)
      audit.record('order.cancelled', { orderId })
      return save({ ...order, status: 'CANCELLED' })
    },

    async refundLine(orderId, sku) {
      const order = find(orderId)
      const line = order.lines.find((l) => l.sku === sku && !order.refunds.some((r) => r.sku === sku))
      if (order.status !== 'PLACED' || !line) throw new AppError('LINE_NOT_FOUND', { orderId, sku })
      const gross = line.unitPrice * line.quantity
      const { subtotal, memberDiscount } = order.pricing
      const net = gross - roundHalfEven((memberDiscount * gross) / subtotal)
      const amount = net + percentOf(net, TAX_PERCENT)
      await payments.refund({ orderId, amount })
      audit.record('order.line_refunded', { orderId, sku, amount })
      return save({ ...order, refunds: [...order.refunds, { sku, amount }] })
    },

    get: (orderId) => structuredClone(find(orderId)),
    list: () => [...orders.values()].map((o) => structuredClone(o)),
  }
}
