// Agent benchmark: same 10 browser tasks, three tools, server-side verification.
// setup: npm init -y && npm i agent-browser @playwright/cli @playwright/mcp && npx agent-browser install && npx playwright install chromium
//        copy node_modules/@playwright/cli/skills/playwright-cli/SKILL.md to ./pwcli-skill.md ; needs a logged-in `claude` CLI
// usage: node run.mjs ab,pwcli,pwmcp all 1 3     (arms, tasks, round, concurrency) -> results.jsonl, logs/
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
const ROOT = import.meta.dirname.replaceAll('\\', '/'), MODS = ROOT + '/node_modules', AB = MODS + '/.bin', MODEL = process.env.MODEL || 'claude-opus-5-5'
const T = {
  login: ['/login', 'Log in with username mochi and password Yuzu-2026. Report the member number shown.', (s, a) => s.ok.login && /7731/.test(a)],
  shop: ['/shop', 'The shop has several pages of products. Find the cheapest product that is in stock (stock above 0) across ALL pages and report its SKU, which is shown on its item page.', (s, a) => a.includes('SKU-' + s.best.id * 31)],
  order: ['/order', 'Place an order: name Lin, size L, home delivery, gift wrap on, date 2027-01-15.', s => s.ok.order],
  slow: ['/slow', 'Generate the report and tell me the report code.', (s, a) => s.ok.slowStart && /RX-5520/.test(a)],
  dialog: ['/dialog', 'Delete draft 42. The page asks for confirmation through native browser dialogs; the draft number is 42.', s => s.ok.dialog],
  frame: ['/frame', 'Apply the voucher code SAVE20.', s => s.ok.frame],
  shadow: ['/shadow', 'Set the nickname to Bao and save it.', s => s.ok.shadow],
  drag: ['/drag', 'Move the card "Fix login bug" to the Done column by drag and drop. Leave the other card alone.', s => s.ok.drag && !s.ok.dragWrong],
  upload: ['/upload', 'Upload the file invoice.txt from the current working directory.', s => s.ok.upload],
  search: ['/search', 'Set the city to Tainan by choosing it from the suggestion list.', s => s.ok.search && !s.ok.searchWrong],
}
const RULE = 'Use only the browser tool described here, act through the page like a user, and never call the site API directly with curl or fetch. Finish with one line: ANSWER: <result>.'
const ARMS = {
  ab: { tools: 'Bash', sys: 'You have the agent-browser CLI on PATH (headless). Run `agent-browser skills get core` once for its guide if you need it.' },
  pwcli: { tools: 'Bash,Read', sys: `You have the playwright-cli CLI on PATH (headless). Its guide is at ${ROOT}/pwcli-skill.md; read it once if you need it.` },
  pwmcp: { tools: '', sys: 'You have the Playwright MCP browser tools.' },
}
const [arms, tasks, round, conc = '6'] = process.argv.slice(2)
const jobs = arms.split(',').flatMap(a => (tasks === 'all' ? Object.keys(T) : tasks.split(',')).map(t => ({ a, t })))
fs.mkdirSync(`${ROOT}/logs`, { recursive: true })
let port = 7600 + (+round) * 100
const collect = (cmd, args, opt, ms) => new Promise(res => {
  const p = spawn(cmd, args, opt); let o = '', e = ''; const k = setTimeout(() => p.kill(), ms)
  p.stdout.on('data', d => o += d); p.stderr.on('data', d => e += d); p.on('close', c => { clearTimeout(k); res({ c, o, e }) }); p.stdin.end(opt.input || '')
})
async function one({ a, t }) {
  const P = ++port, id = `${a}-${t}-r${round}`, cwd = `${ROOT}/work/${id}`
  fs.mkdirSync(cwd, { recursive: true }); fs.writeFileSync(`${cwd}/invoice.txt`, 'invoice 2026-12 total=1880\n')
  const srv = spawn('node', [`${ROOT}/server.mjs`, P]); await new Promise(r => setTimeout(r, 500))
  const mcp = { mcpServers: a === 'pwmcp' ? { playwright: { command: 'node', args: [MODS + '/@playwright/mcp/cli.js', '--headless', '--isolated'] } } : {} }
  fs.writeFileSync(`${cwd}/mcp.json`, JSON.stringify(mcp))
  const [url, ask] = T[t]
  const args = ['-p', '--model', MODEL, '--output-format', 'stream-json', '--verbose', '--setting-sources', '', '--strict-mcp-config', '--mcp-config', `${cwd}/mcp.json`, '--disable-slash-commands', '--no-session-persistence', '--max-turns', '40',
    '--tools', ARMS[a].tools, '--allowedTools', a === 'pwmcp' ? 'mcp__playwright' : ARMS[a].tools, '--append-system-prompt', ARMS[a].sys + ' ' + RULE]
  const env = { ...process.env, PATH: AB.replaceAll('/', path.sep) + path.delimiter + process.env.PATH, AGENT_BROWSER_SESSION: id, PLAYWRIGHT_CLI_SESSION: id }
  delete env.CLAUDECODE
  const s0 = Date.now()
  const r = await collect('claude', args, { cwd, env, input: `Open http://127.0.0.1:${P}${url} . ${ask}` }, 420000)
  const sec = (Date.now() - s0) / 1000
  fs.writeFileSync(`${ROOT}/logs/${id}.jsonl`, r.o + (r.e ? '\n' + JSON.stringify({ stderr: r.e }) : ''))
  const ev = r.o.split('\n').filter(Boolean).flatMap(l => { try { return [JSON.parse(l)] } catch { return [] } })
  const end = ev.find(e => e.type === 'result') || {}
  const st = await (await fetch(`http://127.0.0.1:${P}/_state`)).json(); srv.kill()
  const calls = ev.filter(e => e.type === 'assistant').flatMap(e => e.message.content).filter(c => c.type === 'tool_use')
  const outs = ev.filter(e => e.type === 'user').flatMap(e => Array.isArray(e.message.content) ? e.message.content : []).filter(c => c.type === 'tool_result').map(c => typeof c.content === 'string' ? c.content : (c.content || []).map(x => x.text || '').join(''))
  const init = ev.find(e => e.type === 'system' && e.subtype === 'init')
  if (a === 'ab') await collect('node', [MODS + '/agent-browser/bin/agent-browser.js', 'close'], { env, cwd }, 15000)
  if (a === 'pwcli') await collect('node', [MODS + '/@playwright/cli/playwright-cli.js', 'close'], { env, cwd }, 15000)
  const u = end.usage || {}
  const row = { arm: a, task: t, round: +round, ok: !!T[t][2](st, end.result || ''), sec: +sec.toFixed(1), turns: end.num_turns, calls: calls.length, toolOutChars: outs.join('').length,
    input: (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0), output: u.output_tokens, usd: end.total_cost_usd, tools: init?.tools?.length, answer: (end.result || r.e).slice(-160) }
  fs.appendFileSync(`${ROOT}/results.jsonl`, JSON.stringify(row) + '\n')
  console.log(row.arm, row.task, row.ok ? 'OK' : 'FAIL', row.sec + 's', 'calls', row.calls, 'in', row.input, 'out', row.output, 'toolchars', row.toolOutChars)
}
const q = [...jobs]
await Promise.all(Array.from({ length: +conc }, async () => { while (q.length) await one(q.shift()).catch(e => console.log('ERR', e.message)) }))
