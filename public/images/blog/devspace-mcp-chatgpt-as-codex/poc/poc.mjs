// DevSpace 本機 MCP 往返：DCR → authorize(owner password) → token(PKCE) → MCP initialize / tools/list / tools/call
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const BASE = 'http://127.0.0.1:7676';
const OWNER = JSON.parse(readFileSync(process.env.DEVSPACE_CONFIG_DIR + '/auth.json', 'utf8')).ownerToken;
const log = [];
const mask = (s) => String(s).replaceAll(OWNER, '<OWNER>').replace(/(access_token|refresh_token)"\s*:\s*"[^"]+/g, '$1":"<MASK>').replace(/Bearer [\w.\-~+/=]+/g, 'Bearer <MASK>').replace(/code-[0-9a-f-]{36}/g, 'code-<MASK>');
const rec = (step, data) => { log.push({ step, ...JSON.parse(mask(JSON.stringify(data))) }); console.log(step, mask(JSON.stringify(data)).slice(0, 300)); };

const reg = async (redirect) => {
  const r = await fetch(`${BASE}/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ client_name: 'poc', redirect_uris: [redirect], token_endpoint_auth_method: 'none', grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'] }) });
  return { status: r.status, body: await r.json() };
};

const evil = await reg('https://evil.example.com/cb');
rec('register_evil_redirect', { status: evil.status, error: evil.body.error, desc: evil.body.error_description });

const ok = await reg('http://127.0.0.1:53682/cb');
rec('register_local_redirect', { status: ok.status, client_id_present: !!ok.body.client_id });
const clientId = ok.body.client_id;

const verifier = randomBytes(32).toString('base64url');
const challenge = createHash('sha256').update(verifier).digest('base64url');
const q = new URLSearchParams({ response_type: 'code', client_id: clientId, redirect_uri: 'http://127.0.0.1:53682/cb', code_challenge: challenge, code_challenge_method: 'S256', scope: 'devspace', resource: `${BASE}/mcp`, state: 'xyz' });

const g = await fetch(`${BASE}/authorize?${q}`);
const html = await g.text();
rec('authorize_get', { status: g.status, has_password_form: html.includes('name="owner_token"') });

const post = async (pw) => fetch(`${BASE}/authorize`, { method: 'POST', redirect: 'manual', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ ...Object.fromEntries(q), owner_token: pw }) });
const bad = await post('wrong-password');
rec('authorize_wrong_password', { status: bad.status });
const good = await post(OWNER);
const loc = good.headers.get('location') || '';
rec('authorize_owner_password', { status: good.status, redirect_host: loc ? new URL(loc).host : null, has_code: loc.includes('code=') });
const code = new URL(loc).searchParams.get('code');

const tok = await fetch(`${BASE}/token`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: 'http://127.0.0.1:53682/cb', client_id: clientId, code_verifier: verifier, resource: `${BASE}/mcp` }) });
const tj = await tok.json();
rec('token', { status: tok.status, token_type: tj.token_type, expires_in: tj.expires_in, has_refresh: !!tj.refresh_token, scope: tj.scope });
const AT = tj.access_token;

let sid = null; let id = 0;
const parse = (txt) => { const m = txt.match(/^data: (.*)$/m); return JSON.parse(m ? m[1] : txt); };
const mcp = async (method, params, notify = false) => {
  const h = { authorization: `Bearer ${AT}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
  if (sid) h['mcp-session-id'] = sid;
  const t0 = Date.now();
  const r = await fetch(`${BASE}/mcp`, { method: 'POST', headers: h, body: JSON.stringify(notify ? { jsonrpc: '2.0', method, params } : { jsonrpc: '2.0', id: ++id, method, params }) });
  sid = r.headers.get('mcp-session-id') || sid;
  const txt = await r.text();
  return { status: r.status, ms: Date.now() - t0, body: txt ? parse(txt) : null };
};

const init = await mcp('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'poc', version: '0' } });
rec('mcp_initialize', { status: init.status, ms: init.ms, server: init.body?.result?.serverInfo, protocol: init.body?.result?.protocolVersion });
await mcp('notifications/initialized', {}, true);
const tl = await mcp('tools/list', {});
const tools = tl.body?.result?.tools || [];
rec('mcp_tools_list', { status: tl.status, ms: tl.ms, count: tools.length, names: tools.map((t) => t.name) });
writeFileSync('ev/tools.json', JSON.stringify(tools.map((t) => ({ name: t.name, description: t.description, input: Object.keys(t.inputSchema?.properties || {}), annotations: t.annotations })), null, 1));

const call = async (name, args) => { const r = await mcp('tools/call', { name, arguments: args }); const c = r.body?.result?.content?.map((x) => x.text).join('\n') ?? JSON.stringify(r.body?.error); rec(`call_${name}`, { status: r.status, ms: r.ms, isError: r.body?.result?.isError ?? !!r.body?.error, args, out: c.slice(0, 600), out_chars: c.length, out_lines: c.split("\n").length }); return r; };
const scen = JSON.parse(process.argv[2] || '[]');
for (const [name, args] of scen) await call(name, args);
writeFileSync(process.argv[3] || 'ev/poc-log.json', JSON.stringify(log, null, 1));
