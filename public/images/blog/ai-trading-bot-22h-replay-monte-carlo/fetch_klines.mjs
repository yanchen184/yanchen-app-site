// 從 Binance 公開行情 API 下載 5 分鐘 K 線，存成 CSV（open_time,open,high,low,close,volume）
// 用法：node fetch_klines.mjs <SYMBOL> <startISO> <endISO> <outDir>
import { mkdirSync, writeFileSync } from 'node:fs'
const [symbol, startIso, endIso, outDir = '.'] = process.argv.slice(2)
const BASE = 'https://data-api.binance.vision/api/v3/klines'
const end = Date.parse(endIso)
let t = Date.parse(startIso)
const rows = []
while (t < end) {
  const url = `${BASE}?symbol=${symbol}&interval=5m&limit=1000&startTime=${t}&endTime=${end - 1}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${symbol} ${res.status} ${await res.text()}`)
  const data = await res.json()
  if (!data.length) break
  for (const k of data) rows.push([k[0], k[1], k[2], k[3], k[4], k[5]].join(','))
  t = data[data.length - 1][0] + 5 * 60 * 1000
}
mkdirSync(outDir, { recursive: true })
writeFileSync(`${outDir}/${symbol}_5m.csv`, 'open_time,open,high,low,close,volume\n' + rows.join('\n') + '\n')
console.log(symbol, rows.length, new Date(+rows[0].split(',')[0]).toISOString(), new Date(+rows.at(-1).split(',')[0]).toISOString())
