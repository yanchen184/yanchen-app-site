import { AppError } from './errors.js'
import { percentOf } from './money.js'
import { normalizeCode } from './normalize.js'

const endOfTaipeiDay = (date) => Date.parse(`${date}T23:59:59.999+08:00`)

export function createCoupons(list, audit, clock) {
  const coupons = new Map(list.map((c) => [normalizeCode(c.code), { ...c, code: normalizeCode(c.code) }]))
  const used = new Map()

  function get(code) {
    const coupon = coupons.get(normalizeCode(code))
    if (!coupon) throw new AppError('COUPON_NOT_FOUND', { code })
    return coupon
  }
  const remaining = (code) => {
    const c = get(code)
    return (c.usageLimit ?? Infinity) - (used.get(c.code) ?? 0)
  }

  return {
    remaining,
    resolve(code, subtotal) {
      if (!normalizeCode(code)) return null
      const coupon = get(code)
      if (coupon.expiresOn && clock().getTime() > endOfTaipeiDay(coupon.expiresOn)) {
        throw new AppError('COUPON_EXPIRED', { code: coupon.code })
      }
      if (subtotal < (coupon.minSubtotal ?? 0)) throw new AppError('COUPON_MIN_SUBTOTAL', { code: coupon.code })
      if (remaining(coupon.code) <= 0) throw new AppError('COUPON_EXHAUSTED', { code: coupon.code })
      return coupon
    },
    reserve(code, orderId) {
      if (remaining(code) <= 0) throw new AppError('COUPON_EXHAUSTED', { code })
      used.set(code, (used.get(code) ?? 0) + 1)
      audit.record('coupon.reserved', { orderId, code })
    },
    release(code, orderId) {
      used.set(code, used.get(code) - 1)
      audit.record('coupon.released', { orderId, code })
    },
  }
}

export function couponDiscountOf(coupon, base) {
  if (!coupon) return 0
  return Math.min(base, coupon.type === 'percent' ? percentOf(base, coupon.value) : coupon.value)
}
