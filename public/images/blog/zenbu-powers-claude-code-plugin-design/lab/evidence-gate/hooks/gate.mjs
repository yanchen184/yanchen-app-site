import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { EMPTY, post, pre, stop } from './rules.mjs'

const mode = process.argv[2]
const input = JSON.parse(readFileSync(0, 'utf8') || '{}')
const dir = join(process.env.CLAUDE_PLUGIN_DATA || tmpdir(), 'evidence-gate')
const file = join(dir, `${String(input.session_id ?? 'none').replace(/[^\w-]/g, '')}.json`)

const load = () => { try { return JSON.parse(readFileSync(file, 'utf8')) } catch { return EMPTY } }
const save = (s) => { mkdirSync(dir, { recursive: true }); writeFileSync(file, JSON.stringify(s)) }
const print = (o) => { if (o) process.stdout.write(JSON.stringify(o)) }

const START = `evidence-gate 已啟用。
- 輕量工作（回答問題、改文件）：直接做完，不需要測試。
- 改到程式碼：收工前要跑過一次測試，否則會被擋下，最多 3 次。測試沒過可以收工，但要寫出來。
- 可逆的實作決定自己選，不要停下來問；只有 force push、reset --hard、DROP 會要求人確認。
- 要交驗證紀錄時，用 evidence-report skill。`

if (mode === 'start') print({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: START } })
if (mode === 'pre') print(pre(input))
if (mode === 'post') save(post(load(), input))
if (mode === 'stop') { const r = stop(load()); save(r.state); print(r.out) }
