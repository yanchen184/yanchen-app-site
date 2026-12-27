// 用法：在專案根目錄跑 node check-specs.mjs
// 補 openspec validate 不檢查的四件事，有任何一項就以 exit 1 結束。
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const files = (dir, ext) => existsSync(dir)
  ? readdirSync(dir, { recursive: true }).map((f) => join(dir, String(f))).filter((f) => f.endsWith(ext) && !f.includes('node_modules'))
  : []
const problems = []
const specs = files('openspec/specs', 'spec.md')
const tests = files('test', '.mjs').map((f) => readFileSync(f, 'utf8')).join('\n')

// 1. 沒有任何規格時，validate 會回報成功
if (specs.length === 0) problems.push('openspec/specs 裡沒有任何規格')

for (const f of specs) {
  for (const line of readFileSync(f, 'utf8').split(/\r?\n/)) {
    // 2. 標題不是 Requirement 開頭，歸檔時會被當成上一條需求的內文
    if (/^###\s/.test(line) && !/^### Requirement: \S/.test(line)) problems.push(`${f}：標題要寫成「### Requirement: 名稱」→ ${line}`)
    // 3. 每個情境都要有同名的測試
    const name = /^#### Scenario:\s*(.+)$/.exec(line)?.[1].trim()
    if (name && !tests.includes(name)) problems.push(`${f}：情境「${name}」沒有同名的測試`)
  }
}

// 4. 兩個進行中的變更改到同一條需求，後歸檔的會蓋掉先歸檔的
const owners = new Map()
for (const f of files('openspec/changes', 'spec.md')) {
  const [, , change, ...rest] = f.split(/[\\/]/)
  if (change === 'archive') continue
  for (const [, name] of readFileSync(f, 'utf8').matchAll(/^### Requirement:\s*(.+?)\s*$/gm)) {
    const key = `${rest.slice(1, -1).join('/')} 的「${name}」`
    owners.set(key, [...new Set([...(owners.get(key) ?? []), change])])
  }
}
for (const [key, changes] of owners) if (changes.length > 1) problems.push(`${changes.join('、')} 都改了 ${key}，歸檔前先合併`)

problems.forEach((p) => console.log('✗ ' + p))
console.log(problems.length ? `共 ${problems.length} 個問題` : `✓ ${specs.length} 份規格通過`)
process.exit(problems.length ? 1 : 0)
