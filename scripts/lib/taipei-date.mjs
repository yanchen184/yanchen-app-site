/** 台北時區的日期，格式 YYYY-MM-DD；不帶參數就是今天。 */
export function taipeiDate(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' }).format(now)
}
