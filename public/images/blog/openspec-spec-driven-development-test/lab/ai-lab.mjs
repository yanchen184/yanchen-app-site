// 用法：node ai-lab.mjs <propose|archive|review> <OpenSpec 專案的 node_modules/.bin> <已跑過 init --scope project 的資料夾> <輸出資料夾>
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { delimiter, dirname, join } from 'node:path'
import { spawn, execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const [MODE, BIN, INITED, OUT] = process.argv.slice(2)
const RUNS = 3
const env = { ...process.env, OPENSPEC_TELEMETRY: '0', NO_COLOR: '1', PATH: BIN + delimiter + process.env.PATH }
delete env.CLAUDECODE

const claude = (cwd, prompt, extra) => new Promise((ok) => {
  const p = spawn('claude', ['-p', '--model', 'opus', '--output-format', 'json', '--setting-sources', 'project', '--strict-mcp-config', '--no-session-persistence', '--max-budget-usd', '5', ...extra], { cwd, env, shell: process.platform === 'win32' })
  let o = '', e = ''
  p.stdout.on('data', (d) => (o += d)); p.stderr.on('data', (d) => (e += d))
  p.on('close', () => { try { const j = JSON.parse(o); ok({ text: j.result, cost: j.total_cost_usd, ms: j.duration_ms, turns: j.num_turns, models: Object.keys(j.modelUsage ?? {}), error: j.is_error }) } catch { ok({ error: true, text: (o + e).slice(0, 2000) }) } })
  p.stdin.end(prompt)
})
const project = (name) => {
  const dir = join(OUT, name)
  mkdirSync(dir, { recursive: true })
  cpSync(join(HERE, 'fixture'), dir, { recursive: true })
  for (const d of ['.claude', '.agents']) cpSync(join(INITED, d), join(dir, d), { recursive: true })
  return dir
}
const commit = (dir) => {
  const git = (...a) => execFileSync('git', ['-c', 'user.name=lab', '-c', 'user.email=lab@example.com', '-c', 'core.autocrlf=false', ...a], { cwd: dir, stdio: 'ignore' })
  git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-qm', 'base')
}
const TOOLS = ['--permission-mode', 'acceptEdits', '--allowedTools', '"Bash(openspec *)"', '"Bash(git *)"', '"Bash(node --test*)"', '"Bash(npm test*)"', '"Bash(ls *)"', '"Bash(mkdir *)"', '"Bash(mv *)"', '"Bash(cat *)"', 'Read', 'Edit', 'Write', 'Glob', 'Grep', 'Skill']
const pool = async (jobs, n) => { const out = []; await Promise.all(Array.from({ length: n }, async () => { for (let j; (j = jobs.shift());) out.push(await j()) })); return out }

let results
if (MODE === 'propose') {
  results = await pool(Array.from({ length: RUNS }, (_, i) => async () => {
    const dir = project(`propose-${i + 1}`)
    cpSync(join(HERE, 'ai/meeting.md'), join(dir, 'meeting.md'))
    commit(dir)
    return { run: i + 1, ...(await claude(dir, '/openspec-propose update-refund-rules 依照 meeting.md 的會議結論提出變更。只寫規格文件，不要改程式。我不在電腦前，請直接完成，不要停下來問問題。', TOOLS)) }
  }), RUNS)
} else if (MODE === 'archive') {
  results = await pool(Array.from({ length: RUNS }, (_, i) => async () => {
    const dir = project(`archive-${i + 1}`)
    cpSync(join(HERE, 'ai/conflict'), dir, { recursive: true })
    commit(dir)
    const r = await claude(dir, '/openspec-archive-change b-handling-fee', TOOLS)
    return { run: i + 1, ...r, spec: readFileSync(join(dir, 'openspec/specs/venue-booking/spec.md'), 'utf8').split('### Requirement: 取消退費')[1] }
  }), RUNS)
} else {
  const cases = JSON.parse(readFileSync(join(HERE, 'ai/review-cases.json'), 'utf8'))
  const jobs = cases.flatMap((c) => Array.from({ length: RUNS }, (_, i) => async () => ({
    id: c.id, run: i + 1, ...(await claude(OUT, `${c.files}\n\n---\n你是規格審查者。只看上面的檔案，找出會讓人做錯或無法驗收的問題：數字或規則互相矛盾、文件之間對不上、規格和程式對不上、寫得無法判斷有沒有做到、情境沒有具體輸入和結果。沒有根據的改善建議不要列。只輸出 JSON 陣列，每個元素是 {"問題":"一句話","位置":"哪個檔案的哪一條"}；沒有問題就輸出 []。`, ['--tools', '""'])),
  })))
  results = await pool(jobs, 6)
  results.sort((a, b) => cases.findIndex((c) => c.id === a.id) - cases.findIndex((c) => c.id === b.id) || a.run - b.run)
}
writeFileSync(join(HERE, `ai/${MODE}-results.json`), JSON.stringify(results, null, 1) + '\n')
console.log(MODE, results.map((r) => `${r.id ?? ''}#${r.run} err=${r.error} $${r.cost?.toFixed(2)} ${Math.round(r.ms / 1000)}s`).join('\n'))
