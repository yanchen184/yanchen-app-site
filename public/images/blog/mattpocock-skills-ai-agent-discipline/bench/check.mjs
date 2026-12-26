// 用法: node check.mjs <fee|signup|merge> <受測檔案的絕對路徑>；印出 {"01": true, ...}
import { pathToFileURL } from 'node:url'
const [task, file] = process.argv.slice(2)
const { default: checks } = await import(`./hidden/${task}.mjs`)
const target = await import(pathToFileURL(file))
const out = {}
for (const [id, run] of Object.entries(checks(target))) {
  try { run(); out[id] = true } catch { out[id] = false }
}
process.stdout.write(`\n@@${JSON.stringify(out)}\n`, () => process.exit(0))
