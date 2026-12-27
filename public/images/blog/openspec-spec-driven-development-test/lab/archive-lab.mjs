// 用法：node archive-lab.mjs <openspec.js 路徑>
// 在暫存資料夾重跑五種歸檔情況，印出 CLI 的原始輸出。
import { cpSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const CLI = process.argv[2]
const SPEC = 'openspec/specs/venue-booking/spec.md'
const os = (cwd, ...args) => {
  const r = spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: 'utf8', env: { ...process.env, OPENSPEC_TELEMETRY: '0', NO_COLOR: '1' } })
  console.log(`$ openspec ${args.join(' ')}\n${(r.stdout + r.stderr).trim()}\n[exit ${r.status}]\n`)
}
const put = (dir, rel, text) => { const p = join(dir, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text) }
const scen = (name, d, n) => `#### Scenario: ${name}\n- **GIVEN** 場地費 1000 元，使用日為 6 月 10 日\n- **WHEN** 申請人在 6 月 ${d} 日取消\n- **THEN** 系統退費 ${n} 元\n`
const delta = (text, scens, { op = 'MODIFIED', name = '取消退費' } = {}) => `## ${op} Requirements\n\n### Requirement: ${name}\n${text}\n\n${scens.join('\n')}`
const change = (dir, name, d, done = true) => {
  put(dir, `openspec/changes/${name}/proposal.md`, `## Why\n現行的取消退費規定讓場地在使用日前空下來，兩個單位都希望調整，並讓規則寫得更清楚。\n\n## What Changes\n- 調整取消退費\n\n## Impact\n- specs：venue-booking\n`)
  put(dir, `openspec/changes/${name}/tasks.md`, `## 1. 退費規則\n- [x] 1.1 修改 refundAmount\n- [${done ? 'x' : ' '}] 1.2 補上測試\n`)
  put(dir, `openspec/changes/${name}/specs/venue-booking/spec.md`, d)
}
const refund = (dir) => console.log('歸檔後的主規格：\n' + readFileSync(join(dir, SPEC), 'utf8').split('### Requirement: 取消退費')[1].trim() + '\n')
const lab = (title, fn) => {
  console.log(`===== ${title} =====`)
  const dir = mkdtempSync(join(tmpdir(), 'osp-'))
  cpSync(join(HERE, 'fixture'), dir, { recursive: true })
  fn(dir)
  rmSync(dir, { recursive: true, force: true })
}
const SEVEN = '系統 SHALL 在使用日前 7 天（含）以上取消時全額退費，其餘不退費。'
const FEE = '系統 SHALL 在使用日前 3 天（含）以上取消時全額退費，並扣除手續費 30 元，其餘不退費。'
const A = delta(SEVEN, [scen('提前取消', 3, 1000), scen('太晚取消', 4, 0)])
const B = delta(FEE, [scen('提前取消', 7, 970), scen('太晚取消', 8, 0)])

lab('1 任務沒做完', (d) => { change(d, 'a-seven-days', A, false); os(d, 'archive', 'a-seven-days', '--yes') })
lab('2 MODIFIED 名稱打錯', (d) => { change(d, 'typo', A.replace('Requirement: 取消退費', 'Requirement: 取消與退費')); os(d, 'archive', 'typo', '--yes') })
lab('3 已有的需求用 ADDED', (d) => { change(d, 'dup', A.replace('MODIFIED', 'ADDED')); os(d, 'archive', 'dup', '--yes') })
lab('4 兩個變更改同一條需求，情境名稱相同', (d) => {
  change(d, 'a-seven-days', A); change(d, 'b-handling-fee', B)
  os(d, 'validate', '--changes', '--strict')
  os(d, 'archive', 'a-seven-days', '--yes')
  os(d, 'validate', 'b-handling-fee', '--strict')
  os(d, 'archive', 'b-handling-fee', '--yes')
  os(d, 'validate', '--specs', '--strict')
  refund(d)
})
lab('5 兩個變更改同一條需求，先歸檔的那個多加一個情境', (d) => {
  change(d, 'a-seven-days', A + '\n' + scen('一個月前取消', 1, 1000).replace('6 月 1 日', '5 月 10 日')); change(d, 'b-handling-fee', B)
  os(d, 'archive', 'a-seven-days', '--yes')
  os(d, 'archive', 'b-handling-fee', '--yes')
})
lab('6 在沒有 openspec 的資料夾驗證', (d) => { rmSync(join(d, 'openspec'), { recursive: true }); os(d, 'validate', '--specs', '--strict') })
lab('7 規格資料夾是空的', (d) => { rmSync(join(d, 'openspec/specs/venue-booking'), { recursive: true }); os(d, 'validate', '--specs', '--strict') })
lab('8 主規格有一條標題寫成「### 需求：」，再去改它前面那條', (d) => {
  const p = join(d, SPEC)
  writeFileSync(p, readFileSync(p, 'utf8').replace('### Requirement: 取消退費', '### 需求：取消退費'))
  os(d, 'validate', '--specs', '--strict')
  change(d, 'edit-overlap', `## MODIFIED Requirements

### Requirement: 同一時段只接受一筆借用
系統 SHALL 拒絕與既有借用時段重疊的申請，並列出衝突的時段。

#### Scenario: 時段重疊
- **GIVEN** 場地 A 已借出 09:00 到 11:00
- **WHEN** 另一位申請人送出場地 A 10:00 到 12:00 的借用
- **THEN** 系統拒絕申請並顯示 09:00 到 11:00 已借出

#### Scenario: 前後相接
- **GIVEN** 場地 A 已借出 09:00 到 11:00
- **WHEN** 另一位申請人送出場地 A 11:00 到 12:00 的借用
- **THEN** 系統接受申請
`)
  os(d, 'validate', '--changes', '--strict')
  os(d, 'archive', 'edit-overlap', '--yes')
  console.log('歸檔後剩下的需求標題：\n' + readFileSync(p, 'utf8').split('\n').filter((l) => l.startsWith('### ')).join('\n') + '\n')
})
lab('9 照官方建議：兩個分支各自合併，再回主分支歸檔', (d) => {
  const git = (...a) => {
    const r = spawnSync('git', ['-c', 'user.name=lab', '-c', 'user.email=lab@example.com', '-c', 'core.autocrlf=false', ...a], { cwd: d, encoding: 'utf8' })
    console.log(`$ git ${a.join(' ')}  [exit ${r.status}]`)
  }
  git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-qm', 'base')
  git('switch', '-qc', 'site-team'); change(d, 'a-seven-days', A); git('add', '-A'); git('commit', '-qm', 'a')
  git('switch', '-q', 'main'); git('switch', '-qc', 'finance-team'); change(d, 'b-handling-fee', B); git('add', '-A'); git('commit', '-qm', 'b')
  git('switch', '-q', 'main'); git('merge', '--no-edit', '-q', 'site-team'); git('merge', '--no-edit', '-q', 'finance-team')
  os(d, 'archive', 'a-seven-days', '--yes'); os(d, 'archive', 'b-handling-fee', '--yes')
  refund(d)
})
