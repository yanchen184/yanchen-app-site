// Runs hyperframes check + render on each hand-written project and merges Claude's usage from gen.json.
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
const HF = 'C:/Users/user/AppData/Local/Temp/a4/tools/node_modules/.bin/hyperframes.cmd'
const [root, ...names] = process.argv.slice(2)
const run = (args, cwd) => { const t = Date.now(); const r = spawnSync(HF, args, { cwd, encoding: 'utf8', shell: true, maxBuffer: 64 << 20 }); return { s: (Date.now() - t) / 1000, code: r.status, stdout: r.stdout || '', out: (r.stdout || '') + (r.stderr || '') } }
const results = []
for (const name of names) {
  const dir = join(root, name)
  const g = JSON.parse(readFileSync(join(dir, 'gen.json'), 'utf8'))
  const u = g.usage || {}
  const rec = { name, gen_s: Math.round(g.wall_s), cost: g.total_cost_usd, turns: g.num_turns, out_tokens: u.output_tokens,
    in_tokens: (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0),
    html_kb: Math.round(statSync(join(dir, 'index.html')).size / 1024) }
  const chk = run(['check', '--json', '--no-faces'], dir)
  rec.check_s = chk.s; writeFileSync(join(dir, 'check.log'), chk.out)
  try {
    const o = JSON.parse(chk.stdout.slice(chk.stdout.indexOf('{')))
    const secs = Object.values(o).filter(v => v && typeof v === 'object' && 'errorCount' in v)
    rec.errors = secs.reduce((a, v) => a + v.errorCount, 0); rec.warnings = secs.reduce((a, v) => a + v.warningCount, 0)
    rec.codes = secs.flatMap(v => (v.findings || []).filter(f => f.severity !== 'info').map(f => f.severity[0] + ':' + f.code))
  } catch (e) { rec.check_parse = 'fail ' + e.message }
  const ren = run(['render', '-o', 'out.mp4', '--workers', '1'], dir)
  rec.render_s = ren.s; rec.render_code = ren.code; writeFileSync(join(dir, 'render.log'), ren.out)
  rec.mp4_kb = existsSync(join(dir, 'out.mp4')) ? Math.round(statSync(join(dir, 'out.mp4')).size / 1024) : 0
  console.log(JSON.stringify(rec)); results.push(rec)
}
writeFileSync(join(root, 'hand-results.json'), JSON.stringify(results, null, 2))
