// Block route: init -> add -> fill string variables -> mount -> check -> render. Times every step.
// usage: node blkroute.mjs <workRoot> <name...>
import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync, rmSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
const HF = 'C:/Users/user/AppData/Local/Temp/a4/tools/node_modules/.bin/hyperframes.cmd'
const [root, ...names] = process.argv.slice(2)
const FILL = ['Claude 動畫實測', 'yanchen.app', '2026-12-24']
function run(args, cwd) {
  const t = Date.now()
  const r = spawnSync(HF, args, { cwd, encoding: 'utf8', shell: true, maxBuffer: 64 << 20 })
  return { s: (Date.now() - t) / 1000, code: r.status, stdout: r.stdout || '', out: (r.stdout || '') + (r.stderr || '') }
}
const results = []
for (const name of names) {
  const dir = join(root, name)
  rmSync(dir, { recursive: true, force: true })
  const rec = { name }
  const init = run(['init', name, '--non-interactive', '--skip-skills', '--resolution=landscape'], root)
  rec.init_s = init.s
  const add = run(['add', name, '--no-clipboard', '--json'], dir)
  rec.add_s = add.s; writeFileSync(join(dir, 'add.log'), add.out)
  const aj = JSON.parse(add.stdout.slice(add.stdout.indexOf('{')))
  rec.files_written = aj.written.length
  const comp = readFileSync(aj.written.find(f => f.endsWith(name + '.html')), 'utf8')
  const vm = comp.match(/data-composition-variables='([^']*)'/)
  const vars = vm ? JSON.parse(vm[1]) : []
  const values = {}; let k = 0
  for (const v of vars) if (v.type === 'string' && k < FILL.length) values[v.id] = FILL[k++]
  rec.vars = vars.map(v => v.id + ':' + v.type); rec.filled = values
  const dur = +(comp.match(/data-duration="([\d.]+)"/) || [0, 5])[1]
  rec.duration = dur
  let idx = readFileSync(join(dir, 'index.html'), 'utf8')
  const mount = aj.snippet.replace('<div ', `<div id="blk" data-start="0" data-track-index="0" data-variable-values='${JSON.stringify(values)}' `)
  idx = idx.replace(/<h1 id="title"[\s\S]*?<\/h1>/, mount).replace(/data-duration="10"/, `data-duration="${dur}"`)
  writeFileSync(join(dir, 'index.html'), idx)
  const chk = run(['check', '--json', '--no-faces'], dir)
  rec.check_s = chk.s; rec.check_code = chk.code; writeFileSync(join(dir, 'check.log'), chk.out)
  try {
    const o = JSON.parse(chk.stdout.slice(chk.stdout.indexOf('{')))
    const secs = Object.values(o).filter(v => v && typeof v === 'object' && 'errorCount' in v)
    rec.check_ok = o.ok
    rec.errors = secs.reduce((a, v) => a + v.errorCount, 0)
    rec.warnings = secs.reduce((a, v) => a + v.warningCount, 0)
    rec.codes = secs.flatMap(v => (v.findings || []).map(f => f.severity[0] + ':' + f.code))
  } catch (e) { rec.check_parse = 'fail ' + e.message }
  const ren = run(['render', '-o', 'out.mp4', '--workers', '1'], dir)
  rec.render_s = ren.s; rec.render_code = ren.code; writeFileSync(join(dir, 'render.log'), ren.out)
  rec.mp4_kb = existsSync(join(dir, 'out.mp4')) ? Math.round(statSync(join(dir, 'out.mp4')).size / 1024) : 0
  console.log(JSON.stringify(rec)); results.push(rec)
}
writeFileSync(join(root, 'blk-results.json'), JSON.stringify(results, null, 2))
