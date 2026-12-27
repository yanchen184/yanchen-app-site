const MAX_HOURS = 4
const FULL_REFUND_DAYS = 3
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

// booking: { fee, useDate, bookedDate }，日期格式 YYYY-MM-DD
export function refundAmount(booking, cancelDate) {
  const daysBefore = (new Date(booking.useDate) - new Date(cancelDate)) / DAY
  return daysBefore >= FULL_REFUND_DAYS ? booking.fee : 0
}
