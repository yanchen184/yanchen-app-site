import { couponDiscountOf } from './coupons.js'
import { percentOf } from './money.js'

export const MEMBER_PERCENT = { NONE: 0, SILVER: 5, GOLD: 10 }
export const TAX_PERCENT = 5
export const SHIPPING_FEE = 8000
export const FREE_SHIPPING_THRESHOLD = 100000

export function priceOrder(lines, { memberLevel = 'NONE', coupon = null } = {}) {
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0)
  const memberDiscount = percentOf(subtotal, MEMBER_PERCENT[memberLevel] ?? 0)
  const couponDiscount = couponDiscountOf(coupon, subtotal - memberDiscount)
  const taxable = subtotal - memberDiscount - couponDiscount
  const tax = percentOf(taxable, TAX_PERCENT)
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  return { subtotal, memberDiscount, couponDiscount, tax, shipping, total: taxable + tax + shipping }
}
