#!/usr/bin/env node
/**
 * 設定文章的索引欄位：noindex 或 canonicalSlug（併入目標文）。
 * 只寫這兩個欄位（updateMask），同 slug 的每一筆 doc 都會寫。
 *
 * 用法:
 *   node scripts/set-post-index.mjs <slug> --noindex [--apply]
 *   node scripts/set-post-index.mjs <slug> --canonical <target-slug> [--apply]
 *
 * 沒加 --apply 只印出會寫哪些 doc。
 * 前台行為見 src/lib/firestore.ts 的 isListed 與 src/pages/blog/[slug].astro。
 */
import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'

const PROJECT_ID = 'forbidden-beauty'
const API_KEY = 'AIzaSyDrAsh4pLbCebHSogupG8daABhRYdI2prk'
const COLLECTION = 'bob_blog_posts'
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`

// firebase-tools 公開內建的 OAuth client，與 publish-blog.mjs、patch-article-content.mjs 相同。
const FIREBASE_CLI_CLIENT_ID =
  '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com'
const FIREBASE_CLI_CLIENT_SECRET = 'j9iVZfS8kkCEFUPaAeJV0sAi'

function parseArgs(argv) {
  const [slug, ...rest] = argv
  const apply = rest.includes('--apply')
  const noindex = rest.includes('--noindex')
  const canonicalIdx = rest.indexOf('--canonical')
  const canonicalSlug = canonicalIdx >= 0 ? rest[canonicalIdx + 1] : undefined
  const valid =
    slug &&
    !slug.startsWith('--') &&
    noindex !== Boolean(canonicalSlug) &&
    (canonicalIdx < 0 || (canonicalSlug && !canonicalSlug.startsWith('--') && canonicalSlug !== slug))
  if (!valid) {
    console.error('Usage: node scripts/set-post-index.mjs <slug> (--noindex | --canonical <target-slug>) [--apply]')
    process.exit(1)
  }
  return { slug, apply, noindex, canonicalSlug }
}

async function getOwnerAccessToken() {
  const cfgPath = `${homedir()}/.config/configstore/firebase-tools.json`
  let refreshToken
  try {
    refreshToken = JSON.parse(await readFile(cfgPath, 'utf-8'))?.tokens?.refresh_token
  } catch {
    throw new Error(`讀不到 firebase CLI 設定 (${cfgPath})。先跑 \`firebase login\`。`)
  }
  if (!refreshToken) throw new Error('firebase CLI 設定缺 refresh_token，請重新 `firebase login`。')

  const res = await fetch('https://www.googleapis.com/oauth2/v4/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: FIREBASE_CLI_CLIENT_ID,
      client_secret: FIREBASE_CLI_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }).toString(),
  })
  const data = await res.json()
  if (!res.ok || !data.access_token) throw new Error(`換 access token 失敗: ${res.status}`)
  return data.access_token
}

async function findDocsBySlug(slug) {
  const res = await fetch(`${BASE}:runQuery?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: COLLECTION }],
        where: { fieldFilter: { field: { fieldPath: 'slug' }, op: 'EQUAL', value: { stringValue: slug } } },
      },
    }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(`Query failed: ${res.status} ${JSON.stringify(data)}`)
  return data.filter((d) => d.document).map((d) => d.document)
}

async function patchDoc(docName, fields, accessToken) {
  const mask = Object.keys(fields)
    .map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`)
    .join('&')
  const res = await fetch(`https://firestore.googleapis.com/v1/${docName}?${mask}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ fields }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(`PATCH ${docName} failed: ${res.status} ${JSON.stringify(data)}`)
  return data
}

const { slug, apply, noindex, canonicalSlug } = parseArgs(process.argv.slice(2))

const docs = await findDocsBySlug(slug)
if (docs.length === 0) {
  console.error(`[${slug}] Firestore 找不到這個 slug`)
  process.exit(1)
}

if (canonicalSlug) {
  const targets = (await findDocsBySlug(canonicalSlug)).filter((d) => d.fields?.published?.booleanValue)
  if (targets.length === 0) {
    console.error(`[${slug}] 目標文 ${canonicalSlug} 不存在或未發布`)
    process.exit(1)
  }
}

const fields = canonicalSlug
  ? { canonicalSlug: { stringValue: canonicalSlug } }
  : { noindex: { booleanValue: true } }

console.log(`[${slug}] ${canonicalSlug ? `canonicalSlug=${canonicalSlug}` : 'noindex=true'}，${docs.length} 筆 doc`)
for (const d of docs) console.log(`  ${d.name.split('/').pop()} published=${d.fields?.published?.booleanValue === true}`)

if (!apply) {
  console.log('  (dry-run，加 --apply 才會寫)')
  process.exit(0)
}

const accessToken = await getOwnerAccessToken()
for (const d of docs) {
  await patchDoc(d.name, fields, accessToken)
  console.log(`  ✅ ${d.name.split('/').pop()}`)
}
console.log(`  完成時間 ${new Date().toISOString()}`)
