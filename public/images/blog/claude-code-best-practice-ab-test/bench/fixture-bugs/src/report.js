const COLUMNS = ['orderId', 'status', 'subtotal', 'memberDiscount', 'couponDiscount', 'tax', 'shipping', 'total']

export function dailyReportCsv(orders, isoDate) {
  const rows = orders
    .filter((o) => o.createdAt.slice(0, 10) === isoDate)
    .map((o) => {
      const { subtotal, memberDiscount, couponDiscount, tax, shipping, total } = o.pricing
      return [o.id, o.status, subtotal, memberDiscount + couponDiscount, couponDiscount, tax, shipping, total].join(',')
    })
  return [COLUMNS.join(','), ...rows].join('\n')
}
