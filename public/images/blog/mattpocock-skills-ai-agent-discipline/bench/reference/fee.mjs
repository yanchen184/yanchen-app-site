const DAY = 86400e3
export function lateFee({ dueDate, returnedAt, dailyRate, itemPrice, member, skip = '' }) {
  const due = Date.parse(dueDate)
  const offset = skip === '01' ? 0 : 8 * 3600e3
  const returned = Math.floor((Date.parse(returnedAt) + offset) / DAY) * DAY
  const late = (returned - due) / DAY
  const grace = member && skip !== '05' ? 5 : skip === '02' ? 0 : 2
  if (late <= grace) return 0
  if (late >= 30 && skip !== '08') return itemPrice
  let days = 0
  for (let d = skip === '03' ? grace + 1 : 1; d <= late; d++) if (skip === '04' || new Date(due + d * DAY).getUTCDay() !== 0) days++
  let fee = (days + (skip === '06' ? 0 : Math.max(0, days - 7))) * dailyRate
  if (skip !== '07') fee = Math.min(fee, itemPrice / 2)
  if (skip !== '10') fee = Math.max(fee, 50)
  return skip === '09' ? fee : Math.floor(fee / 10) * 10
}
