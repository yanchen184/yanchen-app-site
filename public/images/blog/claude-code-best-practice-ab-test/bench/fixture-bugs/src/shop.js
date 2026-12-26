import { createAudit } from './audit.js'
import { createCoupons } from './coupons.js'
import { createInventory } from './inventory.js'
import { createOrders } from './orders.js'
import { dailyReportCsv } from './report.js'

export function createShop({ products, coupons = [], payments, clock = () => new Date() }) {
  const audit = createAudit(clock)
  const inventory = createInventory(products, audit)
  const couponBook = createCoupons(coupons, audit, clock)
  const orders = createOrders({ inventory, coupons: couponBook, payments, audit, clock })
  return {
    quote: orders.quote,
    placeOrder: orders.place,
    cancelOrder: orders.cancel,
    refundLine: orders.refundLine,
    getOrder: orders.get,
    stockOf: (sku) => inventory.get(sku).stock,
    couponRemaining: couponBook.remaining,
    auditLog: audit.list,
    dailyReport: (isoDate) => dailyReportCsv(orders.list(), isoDate),
  }
}
