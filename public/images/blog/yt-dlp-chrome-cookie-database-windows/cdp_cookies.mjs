// usage: node cdp_cookies.mjs <port> <out cookies.txt>
// Reads cookies from a running Chrome started with --remote-debugging-port and a separate --user-data-dir.
import { writeFileSync } from 'node:fs'
const [port, out] = process.argv.slice(2)
const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()
const ws = new WebSocket(webSocketDebuggerUrl)
await new Promise((ok) => (ws.onopen = ok))
ws.send(JSON.stringify({ id: 1, method: 'Storage.getCookies' }))
const { result } = await new Promise((ok) => (ws.onmessage = (e) => ok(JSON.parse(e.data))))
ws.close()
const rows = result.cookies.map((c) =>
  [(c.httpOnly ? '#HttpOnly_' : '') + c.domain, c.domain.startsWith('.') ? 'TRUE' : 'FALSE', c.path,
    c.secure ? 'TRUE' : 'FALSE', c.session ? 0 : Math.floor(c.expires), c.name, c.value].join('\t'))
writeFileSync(out, ['# Netscape HTTP Cookie File', ...rows, ''].join('\n'))
console.log(`${rows.length} cookies -> ${out}`)
