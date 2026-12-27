// 用法：node validate-lab.mjs 2.1.0=<openspec.js 路徑> 2.4.2=<openspec.js 路徑>
// 每個案例都從 fixture 複製一份，只放進一個問題，再跑 openspec validate。
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const CLIS = process.argv.slice(2).map((a) => a.split('='))
const SPEC = 'openspec/specs/venue-booking/spec.md'
const CH = 'openspec/changes/update-refund'

const sub = (from, to) => (dir) => {
  const p = join(dir, SPEC)
  const s = readFileSync(p, 'utf8')
  if (!s.includes(from)) throw new Error('找不到要替換的字：' + from)
  writeFileSync(p, s.replace(from, to))
}
const put = (dir, rel, text) => {
  const p = join(dir, rel)
  mkdirSync(dirname(p), { recursive: true })
  writeFileSync(p, text)
}
const PROPOSAL = `## Why
取消太晚時場地已經無法再借出，財務組需要更早知道退費金額，場地組也需要時間重新安排。

## What Changes
- 全額退費的期限由 3 天改為 7 天

## Impact
- specs：venue-booking
- 程式：src/booking.mjs
`
const TASKS = `## 1. 退費規則
- [x] 1.1 修改 refundAmount
- [x] 1.2 補上測試
`
const scen = (name, d, n) => `#### Scenario: ${name}
- **GIVEN** 場地費 1000 元，使用日為 6 月 10 日
- **WHEN** 申請人在 6 月 ${d} 日取消
- **THEN** 系統退費 ${n} 元
`
const GOOD = `## MODIFIED Requirements

### Requirement: 取消退費
系統 SHALL 在使用日前 7 天（含）以上取消時全額退費，其餘不退費。

${scen('提前取消', 3, 1000)}
${scen('太晚取消', 4, 0)}`
const change = ({ delta = GOOD, tasks = TASKS, proposal = PROPOSAL, at = 'specs/venue-booking/spec.md' } = {}) => (dir) => {
  put(dir, `${CH}/proposal.md`, proposal)
  put(dir, `${CH}/tasks.md`, tasks)
  if (delta) put(dir, `${CH}/${at}`, delta)
}

const S = ['--specs']
const C = ['--changes']
const CASES = [
  // 對照組
  ['good-spec', '對照組：正確的現況規格', S, () => {}],
  ['good-change', '對照組：正確的變更', C, change()],
  // 格式問題
  ['no-scenario', '需求沒有任何情境', S, sub(/#### Scenario: 剛好[\s\S]*?(?=### Requirement: 同一)/.exec(readFileSync(join(HERE, 'fixture', SPEC), 'utf8'))[0], '')],
  ['no-shall', '只寫「必須」，沒有 SHALL／MUST', S, sub('系統 SHALL 拒絕單次超過', '系統必須拒絕單次超過')],
  ['no-then', '情境沒有 THEN', S, sub('- **WHEN** 申請人送出 09:00 到 13:00 的借用\n- **THEN** 系統接受申請', '- **WHEN** 申請人送出 09:00 到 13:00 的借用')],
  ['zh-heading', '標題寫成「### 需求：」', S, sub('### Requirement: 取消退費', '### 需求：取消退費')],
  ['scenario-h3', '情境標題少一個 #', S, sub('#### Scenario: 太晚取消', '### Scenario: 太晚取消')],
  ['dup-name', '兩條需求同名', S, sub('### Requirement: 同一時段只接受一筆借用', '### Requirement: 取消退費')],
  ['delta-in-main', '現況規格裡留著 ADDED 標題', S, sub('### Requirement: 取消退費', '## ADDED Requirements\n\n### Requirement: 取消退費')],
  ['short-purpose', 'Purpose 只有幾個字', S, sub(/規定社區[^\n]+/.exec(readFileSync(join(HERE, 'fixture', SPEC), 'utf8'))[0], '場地借用規則。')],
  ['modify-typo', 'MODIFIED 的需求名稱打錯', C, change({ delta: GOOD.replace('Requirement: 取消退費', 'Requirement: 取消與退費') })],
  ['add-existing', '已有的需求又用 ADDED 寫一次', C, change({ delta: GOOD.replace('MODIFIED', 'ADDED') })],
  ['drop-scenario', 'MODIFIED 漏抄一個原有情境', C, change({ delta: GOOD.slice(0, GOOD.indexOf('#### Scenario: 太晚')) })],
  ['no-delta', '變更只有提案，沒有規格差異', C, change({ delta: '' })],
  ['delta-at-root', '差異檔放錯資料夾', C, change({ at: 'specs/spec.md' })],
  ['no-checkbox', 'tasks.md 沒有打勾格', C, change({ tasks: '## 1. 退費規則\n- 修改 refundAmount\n- 補上測試\n' })],
  // 內容問題
  ['number-conflict', '需求寫 3 天前才退，情境 2 天前也全退', S, sub('- **THEN** 系統退費 0 元', '- **THEN** 系統退費 1000 元')],
  ['spec-vs-code', '規格寫 6 小時，程式是 4 小時', S, (d) => {
    const p = join(d, SPEC)
    writeFileSync(p, readFileSync(p, 'utf8').replaceAll('4 小時', '6 小時').replace('09:00 到 13:00', '09:00 到 15:00').replace('09:00 到 13:30', '09:00 到 15:30'))
  }],
  ['req-conflict', '兩條需求互相矛盾', S, (d) => {
    const p = join(d, SPEC)
    writeFileSync(p, readFileSync(p, 'utf8') + `\n### Requirement: 假日取消\n系統 SHALL 對所有取消一律不退費。\n\n${scen('假日提前取消', 7, 0)}`)
  }],
  ['vague', '「適當處理」這種無法驗收的字', S, sub('系統 SHALL 拒絕與既有借用時段重疊的申請。', '系統 SHALL 適當處理時段重疊的申請。')],
  ['proposal-vs-delta', '提案寫 7 天，規格差異寫 5 天', C, change({ delta: GOOD.replace('前 7 天', '前 5 天').replace('6 月 3 日', '6 月 5 日').replace('6 月 4 日', '6 月 6 日') })],
  ['tautology', '情境只是把需求再講一次', S, sub('- **GIVEN** 場地費 1000 元，使用日為 6 月 10 日\n- **WHEN** 申請人在 6 月 7 日取消\n- **THEN** 系統退費 1000 元', '- **WHEN** 申請人在期限前取消\n- **THEN** 系統依規定退費')],
]
const FORMAT = CASES.findIndex((c) => c[0] === 'no-scenario')
const CONTENT = CASES.findIndex((c) => c[0] === 'number-conflict')

const run = (cli, args, cwd) => new Promise((ok) => {
  execFile(process.execPath, [cli, 'validate', ...args, '--json', '--no-interactive'], {
    cwd, env: { ...process.env, OPENSPEC_TELEMETRY: '0', NO_COLOR: '1' },
  }, (err, stdout, stderr) => {
    let issues = []
    try { issues = JSON.parse(stdout).items.flatMap((i) => i.issues ?? []) } catch { issues = [{ level: 'RAW', message: (stdout + stderr).slice(0, 400) }] }
    ok({ exit: err ? err.code : 0, issues: issues.map(({ level, message }) => ({ level, message })) })
  })
})

const jobs = []
CASES.forEach(([id, label, scope, mutate], i) => {
  const kind = i < FORMAT ? 'control' : i < CONTENT ? 'format' : 'content'
  for (const [version, cli] of CLIS) for (const strict of [false, true]) jobs.push({ id, label, kind, scope, mutate, version, cli, strict })
})
const results = []
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let j; (j = jobs.shift());) {
    const dir = mkdtempSync(join(tmpdir(), 'osp-'))
    cpSync(join(HERE, 'fixture'), dir, { recursive: true })
    j.mutate(dir)
    const r = await run(j.cli, [...j.scope, ...(j.strict ? ['--strict'] : [])], dir)
    results.push({ id: j.id, label: j.label, kind: j.kind, version: j.version, strict: j.strict, ...r })
    rmSync(dir, { recursive: true, force: true })
  }
}))
const order = new Map(CASES.map((c, i) => [c[0], i]))
results.sort((a, b) => order.get(a.id) - order.get(b.id) || a.version.localeCompare(b.version) || a.strict - b.strict)
writeFileSync(join(HERE, 'validate-results.json'), JSON.stringify(results, null, 1) + '\n')
for (const [id, label] of CASES) {
  const rs = results.filter((r) => r.id === id)
  console.log(id.padEnd(18), rs.map((r) => `${r.version}${r.strict ? ' strict' : ''}:${r.exit ? 'FAIL' : 'pass'}(${r.issues.length})`).join('  '), label)
}
