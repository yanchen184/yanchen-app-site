export function roundHalfEven(value) {
  const floor = Math.floor(value)
  const diff = value - floor
  if (Math.abs(diff - 0.5) < 1e-9) return floor % 2 === 0 ? floor : floor + 1
  return Math.round(value)
}

export function percentOf(cents, percent) {
  return roundHalfEven((cents * percent) / 100)
}
