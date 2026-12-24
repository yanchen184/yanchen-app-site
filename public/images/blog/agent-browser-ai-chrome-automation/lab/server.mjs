// 10 browser tasks with server-side verification. usage: node server.mjs <port>
import http from 'node:http'
const port = +process.argv[2]
const st = { log: [], ok: {} }
const page = (t, b) => `<!doctype html><html lang="en"><meta charset="utf8"><title>${t}</title><style>body{font:16px sans-serif;margin:32px;max-width:900px}nav a{margin-right:12px}</style><nav><a href="/">Home</a><a href="/about">About</a><a href="/help">Help</a></nav><h1>${t}</h1>${b}</html>`
const post = `async function post(u,d){const r=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});return r.json()}`
const products = Array.from({ length: 60 }, (_, i) => ({ id: i + 1, name: `Product ${String.fromCharCode(65 + (i * 7) % 26)}${(i * 37) % 100}`, price: 100 + ((i * 7919) % 900), stock: (i * 13) % 11 }))
const pages = {
  '/login': () => page('Login', `<form method="post" action="/api/login"><label>Username <input name="u"></label><label>Password <input name="p" type="password"></label><button>Sign in</button></form>`),
  '/shop': q => { const p = +(q.get('p') || 1); return page('Shop', `<table><tr><th>Name</th><th>Price</th><th>Stock</th></tr>${products.slice((p - 1) * 10, p * 10).map(x => `<tr><td><a href="/item/${x.id}">${x.name}</a></td><td>$${x.price}</td><td>${x.stock}</td></tr>`).join('')}</table>${p > 1 ? `<a href="/shop?p=${p - 1}">Previous</a> ` : ''}${p < 6 ? `<a href="/shop?p=${p + 1}">Next</a>` : ''}`) },
  '/order': () => page('Order form', `<form method="post" action="/api/order"><label>Name <input name="name" required></label><label>Size <select name="size"><option>S<option>M<option>L</select></label><fieldset><legend>Delivery</legend><label><input type="radio" name="ship" value="store"> Store</label><label><input type="radio" name="ship" value="home"> Home</label></fieldset><label><input type="checkbox" name="gift" value="yes"> Gift wrap</label><label>Date <input type="date" name="date"></label><button>Place order</button></form>`),
  '/slow': () => page('Report', `<button id="b">Generate report</button><p id="o" role="status"></p><script>${post};b.onclick=async()=>{o.textContent='Working...';const r=await post('/api/slow',{});setTimeout(()=>{o.textContent='Report code: '+r.code},6000)}</script>`),
  '/dialog': () => page('Account', `<button id="b">Delete draft</button><p id="o"></p><script>${post};b.onclick=async()=>{if(confirm('Delete draft 42?')){const n=prompt('Type the draft number to confirm');const r=await post('/api/dialog',{n});o.textContent=r.msg}}</script>`),
  '/frame': () => page('Payment', `<p>Card form is hosted in a frame.</p><iframe src="/frame-inner" title="card form" width="500" height="200"></iframe>`),
  '/frame-inner': () => `<!doctype html><form method="post" action="/api/frame"><label>Voucher <input name="v"></label><button>Apply voucher</button></form>`,
  '/shadow': () => page('Preferences', `<x-pref></x-pref><script>${post};customElements.define('x-pref',class extends HTMLElement{connectedCallback(){const s=this.attachShadow({mode:'open'});s.innerHTML='<label>Nickname <input id=n></label><button id=s>Save nickname</button><p id=o></p>';s.getElementById('s').onclick=async()=>{const r=await post('/api/shadow',{n:s.getElementById('n').value});s.getElementById('o').textContent=r.msg}}})</script>`),
  '/drag': () => page('Board', `<style>.c{border:2px solid #333;min-height:80px;width:240px;display:inline-block;vertical-align:top;margin:8px;padding:8px}.k{background:#fd6;padding:8px;margin:4px}</style><div class="c" id="todo" aria-label="Todo column" role="group"><b>Todo</b><div class="k" draggable="true" id="k1">Write tests</div><div class="k" draggable="true" id="k2">Fix login bug</div></div><div class="c" id="done" aria-label="Done column" role="group"><b>Done</b></div><script>${post};let d;document.querySelectorAll('.k').forEach(k=>k.ondragstart=e=>{d=k;e.dataTransfer.setData('text',k.id)});const D=document.getElementById('done');D.ondragover=e=>e.preventDefault();D.ondrop=e=>{e.preventDefault();D.append(d);post('/api/drag',{id:d.id})}</script>`),
  '/upload': () => page('Upload', `<label>Invoice file <input type="file" id="f"></label><button id="b">Upload</button><p id="o"></p><script>${post};b.onclick=async()=>{const t=await f.files[0].text();const r=await post('/api/upload',{name:f.files[0].name,t});o.textContent=r.msg}</script>`),
  '/search': () => page('City picker', `<label>City <input id="c" autocomplete="off"></label><ul id="l" role="listbox"></ul><p id="o"></p><script>${post};const A=['Taipei','Taichung','Tainan','Taitung','Taoyuan','Taixi'];let t;c.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{l.innerHTML='';A.filter(a=>c.value.length>2&&a.toLowerCase().startsWith(c.value.toLowerCase())).forEach(a=>{const i=document.createElement('li');i.setAttribute('role','option');i.textContent=a;i.onclick=async()=>{l.innerHTML='';c.value=a;o.textContent=(await post('/api/search',{a})).msg};l.append(i)})},700)}</script>`),
}
const best = products.filter(p => p.stock > 0).sort((a, b) => a.price - b.price)[0]
const api = {
  '/api/login': d => d.u === 'mochi' && d.p === 'Yuzu-2026' ? (st.ok.login = 1, page('Welcome mochi', 'Signed in. Member number: 7731')) : page('Login failed', 'Wrong username or password'),
  '/api/order': d => { if (d.name === 'Lin' && d.size === 'L' && d.ship === 'home' && d.gift === 'yes' && d.date === '2027-01-15') st.ok.order = 1; return page('Order received', `<pre>${JSON.stringify(d)}</pre>`) },
  '/api/slow': () => (st.ok.slowStart = 1, { code: 'RX-5520' }),
  '/api/dialog': d => d.n === '42' ? (st.ok.dialog = 1, { msg: 'Draft 42 deleted' }) : { msg: 'Cancelled' },
  '/api/frame': d => { if (d.v === 'SAVE20') st.ok.frame = 1; return '<p>Voucher received: ' + String(d.v).replace(/</g, '') + '</p>' },
  '/api/shadow': d => (d.n === 'Bao' && (st.ok.shadow = 1), { msg: 'Saved ' + d.n }),
  '/api/drag': d => (d.id === 'k2' && (st.ok.drag = 1), d.id !== 'k2' && (st.ok.dragWrong = 1), {}),
  '/api/upload': d => (/total=1880/.test(d.t) && (st.ok.upload = 1), { msg: 'Stored ' + d.name }),
  '/api/search': d => (d.a === 'Tainan' ? (st.ok.search = 1) : (st.ok.searchWrong = 1), { msg: 'City set to ' + d.a }),
}
http.createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x'); st.log.push(q.method + ' ' + q.url)
  let body = ''; for await (const c of q) body += c
  const send = (x, t = 'text/html') => { r.writeHead(200, { 'content-type': t + ';charset=utf8' }); r.end(x) }
  if (u.pathname === '/_state') return send(JSON.stringify({ ...st, best }), 'application/json')
  if (api[u.pathname] && q.method === 'POST') {
    const j = q.headers['content-type']?.includes('json'); const d = j ? JSON.parse(body || '{}') : Object.fromEntries(new URLSearchParams(body))
    const o = api[u.pathname](d); return typeof o === 'string' ? send(o) : send(JSON.stringify(o), 'application/json')
  }
  if (u.pathname.startsWith('/item/')) { const x = products[+u.pathname.slice(6) - 1]; return send(page(x.name, `<p>Price $${x.price}</p><p>Stock ${x.stock}</p><p>SKU: SKU-${x.id * 31}</p>`)) }
  if (pages[u.pathname]) return send(pages[u.pathname](u.searchParams))
  if (u.pathname === '/') return send(page('Bench', Object.keys(pages).filter(k => k !== '/frame-inner').map(k => `<p><a href="${k}">${k.slice(1)}</a></p>`).join('')))
  r.writeHead(404); r.end('not found')
}).listen(port, '127.0.0.1')
