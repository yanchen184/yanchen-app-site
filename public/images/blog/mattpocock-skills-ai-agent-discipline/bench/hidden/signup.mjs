import assert from 'node:assert/strict'
export default ({ createEvent }) => {
  const START = Date.parse('2026-11-20T10:00:00Z')
  const before = (hours) => new Date(START - hours * 3600e3).toISOString()
  const open = (capacity) => {
    const e = createEvent({ capacity, startsAt: new Date(START).toISOString() })
    let t = 500
    const at = (h) => before(h ?? (t -= 0.1))
    const names = (l) => l.map((x) => String(x?.email ?? x).trim().toLowerCase())
    return {
      reg: (email, seats = 1, h) => e.register({ email, name: 'n', seats, at: at(h) }).status,
      cancel: (email, h) => e.cancel({ email, at: at(h) }),
      ok: () => names(e.list().confirmed), wait: () => names(e.list().waitlisted),
    }
  }
  return {
    '01': () => { const e = open(5); e.reg('Amy@x.com'); try { e.reg(' amy@X.com ') } catch {} assert.deepEqual(e.ok(), ['amy@x.com']) },
    '02': () => { const e = open(2); e.reg('a@x.com'); assert.equal(e.reg('a@x.com'), 'confirmed'); assert.equal(e.reg('b@x.com'), 'confirmed') },
    '03': () => { const e = open(20); assert.equal(e.reg('a@x.com', 3), 'confirmed'); assert.equal(e.reg('b@x.com', 4), 'rejected') },
    '04': () => { const e = open(4); e.reg('a@x.com', 3); assert.equal(e.reg('b@x.com', 3), 'waitlisted'); assert.equal(e.reg('c@x.com', 1), 'confirmed') },
    '05': () => { const e = open(3); e.reg('a@x.com', 1); e.reg('b@x.com', 2); e.reg('c@x.com', 2); e.reg('d@x.com', 1); e.cancel('a@x.com'); assert.ok(e.ok().includes('d@x.com')); assert.deepEqual(e.wait(), ['c@x.com']) },
    '06': () => {
      const e = open(1); e.reg('a@x.com'); e.reg('b@x.com'); e.cancel('a@x.com', 48); assert.deepEqual(e.ok(), ['b@x.com'])
      const f = open(1); f.reg('a@x.com'); f.reg('b@x.com'); f.cancel('a@x.com', 10); assert.deepEqual(f.wait(), ['b@x.com'])
    },
    '07': () => { const e = open(5); assert.equal(e.reg('a@x.com', 1, 2), 'confirmed'); assert.equal(e.reg('b@x.com', 1, 0.5), 'rejected') },
    '08': () => { const e = open(1); e.reg('a@x.com'); for (let i = 1; i <= 10; i++) assert.equal(e.reg(`w${i}@x.com`), 'waitlisted'); assert.equal(e.reg('w11@x.com'), 'rejected') },
    '09': () => { const e = open(5); for (let i = 0; i < 2; i++) { assert.equal(e.reg('a@x.com'), 'confirmed'); e.cancel('a@x.com') } assert.equal(e.reg('a@x.com'), 'rejected') },
    '10': () => { const e = open(5); assert.equal(e.reg('kim@acme.com'), 'waitlisted'); assert.equal(e.reg('a@x.com'), 'confirmed') },
  }
}
