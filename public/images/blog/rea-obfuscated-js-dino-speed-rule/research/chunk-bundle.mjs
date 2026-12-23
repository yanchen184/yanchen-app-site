// Split a minified IIFE bundle into files of at most --max bytes, cutting only between top-level statements.
// Usage: node chunk-bundle.mjs <bundle.js> <outDir> [--max 60000]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'acorn'

const [input, outDir] = process.argv.slice(2)
const maxIdx = process.argv.indexOf('--max')
const MAX = maxIdx > 0 ? Number(process.argv[maxIdx + 1]) : 60000
if (!input || !outDir) {
  console.error('Usage: node chunk-bundle.mjs <bundle.js> <outDir> [--max 60000]')
  process.exit(1)
}

const src = readFileSync(input, 'utf8')
const ast = parse(src, { ecmaVersion: 'latest', sourceType: 'script' })

// esbuild IIFE: (()=>{ ...body... })();  -> descend into the arrow body when it is the only statement
function topStatements(program) {
  const only = program.body.length === 1 ? program.body[0] : null
  const call = only?.type === 'ExpressionStatement' ? only.expression : null
  const fn = call?.type === 'CallExpression' ? call.callee : null
  if (fn && /FunctionExpression$/.test(fn.type) && fn.body.type === 'BlockStatement') return fn.body.body
  return program.body
}

const stmts = topStatements(ast)
const chunks = []
let current = []
let size = 0
for (const s of stmts) {
  const text = src.slice(s.start, s.end)
  if (size + text.length > MAX && current.length) {
    chunks.push(current)
    current = []
    size = 0
  }
  current.push(text)
  size += text.length
}
if (current.length) chunks.push(current)

mkdirSync(outDir, { recursive: true })
chunks.forEach((c, i) => {
  const name = `chunk-${String(i).padStart(3, '0')}.js`
  writeFileSync(join(outDir, name), `(()=>{${c.join(';')}})();\n`)
})
const largest = Math.max(...chunks.map((c) => c.join(';').length))
console.log(JSON.stringify({ statements: stmts.length, chunks: chunks.length, largestChunkBytes: largest }))
