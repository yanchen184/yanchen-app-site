export function mergeContacts(rows, skip = '') {
  const digits = (p) => (skip === '01' ? p : p.replace(/\D/g, '').replace(/^886/, '0'))
  const format = (p) => (skip === '02' ? p : digits(p).replace(/^(\d{4})(\d{3})(\d{3})$/, '$1-$2-$3'))
  const mail = (e) => e.trim().toLowerCase()
  const keys = (r) => [
    r.phone && `p:${digits(r.phone)}`,
    r.email && skip !== '03' && (skip === '10' || !/^(info|service)@/.test(mail(r.email))) && `e:${mail(r.email)}`,
  ].filter(Boolean)
  let groups = []
  for (const r of rows) {
    if (skip !== '08' && !r.phone && !r.email) continue
    const hit = groups.filter((g) => keys(r).some((k) => g.keys.has(k)))
    groups = [...groups.filter((g) => !hit.includes(g)), { keys: new Set([...hit.flatMap((g) => [...g.keys]), ...keys(r)]), rows: [...hit.flatMap((g) => g.rows), r] }]
  }
  return groups.map(({ rows: g }) => {
    const old = [...g].sort((a, b) => Date.parse(a.updatedAt) - Date.parse(b.updatedAt))
    const latest = (f) => (skip === '04' ? old.at(-1)[f] : old.map((r) => r[f]).filter(Boolean).at(-1) ?? '')
    return {
      name: skip === '07' ? latest('name') : old.map((r) => r.name).find(Boolean) ?? '',
      phone: format(latest('phone')), email: latest('email'),
      tags: skip === '05' ? old.at(-1).tags : [...new Set(old.flatMap((r) => r.tags))],
      unsubscribed: skip === '06' ? old.at(-1).unsubscribed : old.some((r) => r.unsubscribed),
      updatedAt: old.at(-1).updatedAt,
      note: skip === '09' ? latest('note') : old.map((r) => r.note).filter(Boolean).join(' / '),
    }
  })
}
