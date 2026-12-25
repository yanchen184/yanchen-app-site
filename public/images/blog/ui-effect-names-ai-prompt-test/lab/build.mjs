// 把 gen/*.jsx 各自打包成獨立頁面，記錄能否編譯、引用的套件、min+gzip 大小（扣掉只有 React 的基準）。
import * as esbuild from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
const H = import.meta.dirname, G = path.join(H, 'gen'), D = path.join(H, 'dist')
fs.mkdirSync(D, { recursive: true })
const wrap = f => `import React from 'react';import {createRoot} from 'react-dom/client';import App from ${JSON.stringify(f)};createRoot(document.getElementById('root')).render(React.createElement(App));`
async function build(id, file, code) {
  try {
    const r = await esbuild.build({ stdin: { contents: code ?? wrap(file), resolveDir: H, loader: 'jsx' }, bundle: true, minify: true, format: 'esm', jsx: 'automatic', write: false, outdir: 'x', loader: { '.js': 'jsx', '.woff2': 'empty', '.woff': 'empty' }, nodePaths: [path.join(H, 'node_modules')], define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent' })
    const js = r.outputFiles.find(o => o.path.endsWith('.js')), css = r.outputFiles.find(o => o.path.endsWith('.css'))
    fs.writeFileSync(path.join(D, id + '.js'), js.contents)
    fs.writeFileSync(path.join(D, id + '.html'), `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${id}</title>${css ? `<style>${css.text}</style>` : ''}<div id="root"></div><script type="module" src="${id}.js"></script></html>`)
    return { ok: true, gz: gzipSync(js.contents).length + (css ? gzipSync(css.contents).length : 0) }
  } catch (e) { return { ok: false, err: (e.errors ?? [e]).map(x => x.text ?? String(x)).slice(0, 3).join(' | ') } }
}
const base = await build('_base', null, `import React from 'react';import {createRoot} from 'react-dom/client';createRoot(document.getElementById('root')).render(React.createElement('div'));`)
const only = process.argv[2], out = {}
const files = fs.readdirSync(G).filter(f => f.endsWith('.jsx') && (!only || f.startsWith(only)))
await Promise.all(files.map(async f => {
  const id = f.slice(0, -4), src = fs.readFileSync(path.join(G, f), 'utf8')
  const imports = [...new Set([...src.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"./][^'"]*)['"]/g)].map(m => m[1]))].filter(x => !/^react(-dom)?(\/|$)/.test(x))
  const b = await build(id, path.join(G, f))
  out[id] = { ...b, kb: b.ok ? +((b.gz - base.gz) / 1024).toFixed(1) : null, imports, chars: src.length, rmSrc: /prefers-reduced-motion|useReducedMotion|reducedMotion/.test(src) }
}))
const F = path.join(H, 'build.json'), old = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)) : {}
fs.writeFileSync(F, JSON.stringify({ ...old, ...out }, null, 1))
const v = Object.values(out); console.log('base', base.gz, 'n', v.length, 'ok', v.filter(x => x.ok).length)
for (const [k, x] of Object.entries(out)) if (!x.ok) console.log(k, x.err)
const c = {}; v.forEach(x => x.imports.forEach(i => c[i] = (c[i] || 0) + 1)); console.log(c)
