import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { taipeiDate } from './taipei-date.mjs'

const cases = [
  ['台北 07:59（UTC 仍是前一天）', '2026-07-14T23:59:59Z', '2026-07-15'],
  ['台北 08:00（UTC 剛換日）', '2026-07-15T00:00:00Z', '2026-07-15'],
  ['台北 23:59', '2026-07-15T15:59:59Z', '2026-07-15'],
  ['台北 00:00 換日', '2026-07-15T16:00:00Z', '2026-07-16'],
  ['跨年前一秒', '2026-12-31T15:59:59Z', '2026-12-31'],
  ['元旦 00:00', '2026-12-31T16:00:00Z', '2027-01-01'],
  ['元旦 07:59', '2026-12-31T23:59:59Z', '2027-01-01'],
  ['元旦 08:00', '2027-01-01T00:00:00Z', '2027-01-01'],
]

for (const [name, iso, expected] of cases) {
  test(name, () => assert.equal(taipeiDate(new Date(iso)), expected))
}

test('不帶參數時用現在時間', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-31T23:59:59Z') })
  assert.equal(taipeiDate(), '2027-01-01')
})

test('scripts/ 沒有用 UTC 取今天日期', () => {
  const dir = fileURLToPath(new URL('../', import.meta.url))
  const offenders = readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith('.mjs') && !f.endsWith('.test.mjs') && !f.includes('node_modules'))
    .filter((f) => /new Date\(\)\s*\.toISOString\(\)\s*\.(slice|split|substring)\(/.test(readFileSync(dir + f, 'utf-8')))
  assert.deepEqual(offenders, [])
})
