import { AppError } from './errors.js'
import { normalizeCode } from './normalize.js'

export function createInventory(products, audit) {
  const items = new Map(products.map((p) => [normalizeCode(p.sku), { ...p, sku: normalizeCode(p.sku) }]))

  function get(sku) {
    const item = items.get(normalizeCode(sku))
    if (!item) throw new AppError('SKU_NOT_FOUND', { sku })
    return item
  }

  return {
    get: (sku) => ({ ...get(sku) }),
    reserve(sku, quantity, orderId) {
      const item = get(sku)
      if (item.stock < quantity) throw new AppError('OUT_OF_STOCK', { sku: item.sku })
      items.set(item.sku, { ...item, stock: item.stock - quantity })
      audit.record('stock.reserved', { orderId, sku: item.sku, quantity })
    },
    release(sku, quantity, orderId) {
      const item = get(sku)
      items.set(item.sku, { ...item, stock: item.stock + quantity })
      audit.record('stock.released', { orderId, sku: item.sku, quantity })
    },
  }
}
