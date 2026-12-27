import * as Sentry from '@sentry/cloudflare'

const MAX_BODY = 200
const MAX_FILE = 2 * 1024 * 1024
const FILE_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const LIST_TTL = 60

const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers })

async function verifyTurnstile(token, ip, env) {
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token, remoteip: ip }),
  })
  return res.json()
}

async function listWishes(request, env, ctx) {
  const cache = caches.default
  const key = new Request(new URL('/api/wishes', request.url))
  const hit = await cache.match(key)
  if (hit) return new Response(hit.body, { headers: { ...Object.fromEntries(hit.headers), 'x-cache': 'HIT' } })

  const { results, meta } = await env.DB.prepare(
    'SELECT id, body, file_key, created_at FROM wishes ORDER BY created_at DESC LIMIT 20',
  ).all()
  const headers = { 'cache-control': `public, max-age=${LIST_TTL}`, 'x-rows-read': String(meta.rows_read) }
  ctx.waitUntil(cache.put(key, json(results, 200, headers)))
  return json(results, 200, { ...headers, 'x-cache': 'MISS' })
}

async function createWish(request, env) {
  const ip = request.headers.get('cf-connecting-ip') ?? 'local'
  const { success } = await env.POST_LIMITER.limit({ key: ip })
  if (!success) return json({ error: '太頻繁了，請一分鐘後再試' }, 429)

  const form = await request.formData()
  const check = await verifyTurnstile(form.get('cf-turnstile-response') ?? '', ip, env)
  if (!check.success) return json({ error: '真人驗證沒通過', codes: check['error-codes'] }, 403)

  const body = String(form.get('body') ?? '').trim()
  if (!body || body.length > MAX_BODY) return json({ error: `內容要 1 到 ${MAX_BODY} 字` }, 400)

  const file = form.get('file')
  let fileKey = null
  if (file instanceof File && file.size > 0) {
    if (!FILE_TYPES.includes(file.type) || file.size > MAX_FILE) {
      return json({ error: '只收 2 MB 以內的 PNG、JPEG、WebP' }, 400)
    }
    fileKey = crypto.randomUUID()
    await env.FILES.put(fileKey, file.stream(), { httpMetadata: { contentType: file.type } })
  }

  const row = await env.DB.prepare(
    'INSERT INTO wishes (body, file_key, created_at) VALUES (?, ?, ?)',
  ).bind(body, fileKey, Date.now()).run()
  await env.JOBS.send({ type: 'notify', id: row.meta.last_row_id })
  return json({ id: row.meta.last_row_id, body, file_key: fileKey, rowsWritten: row.meta.rows_written }, 201)
}

async function getFile(key, env) {
  const object = await env.FILES.get(key)
  if (!object) return json({ error: 'not found' }, 404)
  const headers = new Headers({ 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' })
  object.writeHttpMetadata(headers)
  return new Response(object.body, { headers })
}

const handler = {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url)
    const route = `${request.method} ${pathname}`
    if (route === 'GET /api/wishes') return listWishes(request, env, ctx)
    if (route === 'POST /api/wishes') return createWish(request, env)
    if (route === 'GET /api/boom') throw new Error('測試用的錯誤')
    if (request.method === 'GET' && pathname.startsWith('/files/')) return getFile(pathname.slice(7), env)
    return json({ error: 'not found' }, 404)
  },
  async queue(batch) {
    console.log(`queue batch=${batch.messages.length} ids=${batch.messages.map((m) => m.body.id).join(',')}`)
  },
}

export default Sentry.withSentry(
  (env) => ({ dsn: env.SENTRY_DSN, tracesSampleRate: 0 }),
  handler,
)
