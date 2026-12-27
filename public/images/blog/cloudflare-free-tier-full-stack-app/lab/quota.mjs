// 量 D1 每種操作算幾列。用 wrangler 的本機 D1，資料庫跟許願牆分開。
import { getPlatformProxy } from 'wrangler'
import { writeFileSync } from 'node:fs'
const { env, dispose } = await getPlatformProxy({ configPath: 'quota.wrangler.jsonc', persist: false })
const db = env.DB, out = []
const run = async (label, stmt) => { const m = (await stmt.run()).meta; out.push({ label, read: m.rows_read, written: m.rows_written }) }
const IDX = { t0: [], t1: ['created_at'], t3: ['created_at', 'user_id', 'status'] }
for (const [t, cols] of Object.entries(IDX)) {
  await db.prepare(`CREATE TABLE ${t} (id INTEGER PRIMARY KEY, user_id INTEGER, status TEXT, likes INTEGER DEFAULT 0, body TEXT, created_at INTEGER)`).run()
  for (const c of cols) await db.prepare(`CREATE INDEX ${t}_${c} ON ${t} (${c})`).run()
}
for (const t of Object.keys(IDX)) await run(`新增 1 列（${IDX[t].length} 個索引）`, db.prepare(`INSERT INTO ${t} (user_id,status,body,created_at) VALUES (1,'open','x',1)`))
const fill = (t) => db.prepare(`WITH RECURSIVE n(i) AS (SELECT 2 UNION ALL SELECT i+1 FROM n WHERE i<10000) INSERT INTO ${t} (id,user_id,status,body,created_at) SELECT i, i%100, 'open', 'wish '||i, i FROM n`).run()
for (const t of Object.keys(IDX)) await fill(t)
await run('最新 20 筆，created_at 沒索引', db.prepare('SELECT * FROM t0 ORDER BY created_at DESC LIMIT 20'))
await run('最新 20 筆，created_at 有索引', db.prepare('SELECT * FROM t1 ORDER BY created_at DESC LIMIT 20'))
await run('某人的願望 100 筆，沒索引', db.prepare('SELECT * FROM t0 WHERE user_id=7'))
await run('某人的願望 100 筆，有索引', db.prepare('SELECT * FROM t3 WHERE user_id=7'))
await run('COUNT(*)', db.prepare('SELECT COUNT(*) FROM t1'))
await run("LIKE '%關鍵字%'", db.prepare("SELECT * FROM t1 WHERE body LIKE '%9999%'"))
await run('用主鍵查 1 列', db.prepare('SELECT * FROM t3 WHERE id=5'))
await run('按讚 +1（該欄沒索引，表有 3 個索引）', db.prepare('UPDATE t3 SET likes=likes+1 WHERE id=5'))
await run('改狀態（該欄有索引）', db.prepare("UPDATE t3 SET status='done' WHERE id=5"))
await run('刪 1 列（3 個索引）', db.prepare('DELETE FROM t3 WHERE id=5'))
console.table(out); writeFileSync('quota.json', JSON.stringify(out, null, 1))
await dispose(); process.exit(0)
