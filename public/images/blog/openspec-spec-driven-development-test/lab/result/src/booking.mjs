const MAX_HOURS = 4
const NEW_RULES_FROM = '2027-03-01' // 依 bookedDate 判斷，早於這天的預約照舊規則
const OLD_FULL_REFUND_DAYS = 3
const FULL_REFUND_DAYS = 7
const HALF_REFUND_DAYS = 3
const HOUR = 3_600_000
const DAY = 24 * HOUR

export function checkDuration(start, end) {
  const hours = (new Date(end) - new Date(start)) / HOUR
  return hours <= MAX_HOURS
    ? { ok: true }
    : { ok: false, message: `單次最多 ${MAX_HOURS} 小時` }
}

export function overlaps(a, b) {
  return new Date(a.start) < new Date(b.end) && new Date(b.start) < new Date(a.end)
}

// booking: { fee, useDate, bookedDate, closure }，日期格式 YYYY-MM-DD
// closure：停班停課時由場地組標成 true，全額退費；未填或 false 視為沒有停班停課
export function refundAmount(booking, cancelDate) {
  if (booking.closure === true) return booking.fee
  const daysBefore = (new Date(booking.useDate) - new Date(cancelDate)) / DAY
  if (booking.bookedDate < NEW_RULES_FROM) {
    return daysBefore >= OLD_FULL_REFUND_DAYS ? booking.fee : 0
  }
  if (daysBefore >= FULL_REFUND_DAYS) return booking.fee
  if (daysBefore >= HALF_REFUND_DAYS) return Math.floor(booking.fee / 2)
  return 0
}
