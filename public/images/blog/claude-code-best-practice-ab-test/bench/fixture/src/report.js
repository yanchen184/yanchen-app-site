const COLUMNS = ['orderId', 'status', 'subtotal', 'memberDiscount', 'tax', 'shipping', 'total']

export function dailyReportCsv(orders, isoDate) {
  const rows = orders
    .filter((o) => o.createdAt.slice(0, 10) === isoDate)
    .map((o) => {
      const { subtotal, memberDiscount, tax, shipping, total } = o.pricing
      return [o.id, o.status, subtotal, memberDiscount, tax, shipping, total].join(',')
    })
  return [COLUMNS.join(','), ...rows].join('\n')
}
