// 用法：node loop-lab.mjs <openspec 的 .bin> <propose-N 資料夾> <編號>
// 接著 propose 的結果往下跑：回覆待確認問題 → 實作 → 歸檔，最後用另外寫的驗收題檢查。
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { delimiter, dirname, join } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { spawn, spawnSync } from 'node:child_process'

const HERE = dirname(fileURLToPath(import.meta.url))
const [BIN, DIR, N] = process.argv.slice(2)
const env = { ...process.env, OPENSPEC_TELEMETRY: '0', NO_COLOR: '1', PATH: BIN + delimiter + process.env.PATH }
delete env.CLAUDECODE
const sh = (cmd) => { const r = spawnSync(cmd, { cwd: DIR, env, shell: true, encoding: 'utf8' }); return { exit: r.status, out: (r.stdout + r.stderr).trim() } }
const claude = (prompt) => new Promise((ok) => {
  const p = spawn('claude', ['-p', '--model', 'opus', '--output-format', 'json', '--setting-sources', 'project', '--strict-mcp-config', '--no-session-persistence', '--max-budget-usd', '5', '--permission-mode', 'acceptEdits', '--allowedTools', '"Bash(openspec *)"', '"Bash(git *)"', '"Bash(node *)"', '"Bash(npm test*)"', '"Bash(ls *)"', '"Bash(mkdir *)"', '"Bash(mv *)"', '"Bash(cat *)"', 'Read', 'Edit', 'Write', 'Glob', 'Grep', 'Skill'], { cwd: DIR, env, shell: process.platform === 'win32' })
  let o = ''; p.stdout.on('data', (d) => (o += d)); p.on('close', () => { try { const j = JSON.parse(o); ok({ text: j.result, cost: j.total_cost_usd, ms: j.duration_ms, error: j.is_error }) } catch { ok({ error: true, text: o.slice(0, 1000) }) } })
  p.stdin.end(prompt)
})
const steps = {}
steps.update = await claude('/openspec-update-change update-refund-rules 場地組和財務組回覆：停班停課不分新舊預約，只要 closure 為 true 都全額退費。請把這個決定改進規格文件，待確認的假設改成已確認。不要改程式，直接完成。')
steps.validateAfterUpdate = sh('openspec validate update-refund-rules --strict')
steps.apply = await claude('/openspec-apply-change update-refund-rules 全部任務直接做完，不要停下來問。')
steps.tests = sh('node --test')
steps.archive = await claude('/openspec-archive-change update-refund-rules 任務都完成了，同步規格後歸檔，不要停下來問。')
steps.validateSpecs = sh('openspec validate --specs --strict')
steps.changesLeft = readdirSync(join(DIR, 'openspec/changes')).filter((d) => d !== 'archive')
steps.archived = existsSync(join(DIR, 'openspec/changes/archive')) ? readdirSync(join(DIR, 'openspec/changes/archive')).filter((d) => !d.startsWith('.')) : []

const { refundAmount } = await import(pathToFileURL(join(DIR, 'src/booking.mjs')).href)
const N_ = '2027-05-20', O_ = '2027-02-28', U = '2027-06-10'
const CASES = [
  ['新：前 8 天', 1000, N_, '2027-06-02', undefined, 1000], ['新：前 7 天', 1000, N_, '2027-06-03', undefined, 1000],
  ['新：前 6 天', 1000, N_, '2027-06-04', undefined, 500], ['新：前 3 天', 1000, N_, '2027-06-07', undefined, 500],
  ['新：前 2 天', 1000, N_, '2027-06-08', undefined, 0], ['新：當天', 1000, N_, U, undefined, 0],
  ['新：999 元退一半', 999, N_, '2027-06-05', undefined, 499], ['新：停班停課當天', 1000, N_, U, true, 1000],
  ['新：停班停課半額區間', 999, N_, '2027-06-05', true, 999], ['舊：前 3 天', 1000, O_, '2027-06-07', undefined, 1000],
  ['舊：前 2 天', 1000, O_, '2027-06-08', undefined, 0], ['舊：停班停課當天', 1000, O_, U, true, 1000],
  ['適用日當天預約', 1000, '2027-03-01', '2027-06-07', undefined, 500], ['closure 是 false', 1000, N_, U, false, 0],
]
steps.acceptance = CASES.map(([name, fee, bookedDate, cancel, closure, want]) => {
  const got = refundAmount({ fee, useDate: U, bookedDate, ...(closure === undefined ? {} : { closure }) }, cancel)
  return { name, want, got, ok: got === want }
})
writeFileSync(join(HERE, `ai/loop-${N}.json`), JSON.stringify(steps, null, 1) + '\n')
console.log(N, 'acceptance', steps.acceptance.filter((c) => c.ok).length + '/' + CASES.length, 'validate', steps.validateAfterUpdate.exit, steps.validateSpecs.exit, 'tests', steps.tests.exit, 'left', steps.changesLeft, 'archived', steps.archived, 'cost', ['update', 'apply', 'archive'].map((k) => `${k} $${steps[k].cost?.toFixed(2)} ${Math.round(steps[k].ms / 1000)}s`).join(' '))
