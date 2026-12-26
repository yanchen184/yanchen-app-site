export function createEvent({ capacity, startsAt, skip = '' }) {
  const start = Date.parse(startsAt)
  const key = (e) => (skip === '01' ? e : e.trim().toLowerCase())
  const cancels = new Map()
  let entries = []
  const used = () => entries.filter((e) => e.ok).reduce((n, e) => n + e.seats, 0)
  return {
    register({ email, seats = 1, at }) {
      const k = key(email)
      const mine = entries.find((e) => e.k === k)
      const status = (ok) => ({ status: ok ? 'confirmed' : 'waitlisted' })
      if (mine) return skip === '02' ? { status: 'rejected' } : status(mine.ok)
      if (skip !== '07' && start - Date.parse(at) < 3600e3) return { status: 'rejected' }
      if (skip !== '03' && seats > 3) return { status: 'rejected' }
      if (skip !== '09' && (cancels.get(k) ?? 0) >= 2) return { status: 'rejected' }
      const waiting = entries.filter((e) => !e.ok).length
      const blocked = (skip === '04' && waiting > 0) || (skip !== '10' && k.endsWith('@acme.com'))
      const ok = !blocked && used() + seats <= capacity
      if (!ok && waiting >= 10 && skip !== '08') return { status: 'rejected' }
      entries = [...entries, { k, seats, ok }]
      return status(ok)
    },
    cancel({ email, at }) {
      const k = key(email)
      if (!entries.some((e) => e.k === k)) return
      entries = entries.filter((e) => e.k !== k)
      cancels.set(k, (cancels.get(k) ?? 0) + 1)
      if (skip !== '06' && start - Date.parse(at) < 24 * 3600e3) return
      for (const w of entries.filter((e) => !e.ok)) {
        if (used() + w.seats <= capacity) entries = entries.map((e) => (e === w ? { ...e, ok: true } : e))
        else if (skip === '05') break
      }
    },
    list: () => ({ confirmed: entries.filter((e) => e.ok).map((e) => e.k), waitlisted: entries.filter((e) => !e.ok).map((e) => e.k) }),
  }
}
