// Load-test client worker, forked by loadtest.mjs. Opens many WebSocket clients and reports echo latency.
// Each client sends a move 4 times per second and measures how long until its own state comes back in a tick.
import WebSocket from 'ws';

const MOVE_HZ = 4;
let sent = 0, echoes = 0, bytesIn = 0, connected = 0, retries = 0, measuring = false;
let lat = [];

function startClient(c) {
  const { url, x, z, hall, dist } = c;
  const ws = new WebSocket(url, { perMessageDeflate: false });
  let id = null, needle = null, px = x, pz = z;
  ws.on('message', (data) => {
    const str = data.toString();
    bytesIn += str.length;
    if (id === null) { id = JSON.parse(str).id; needle = `{"id":${id},`; connected++; return; }
    // only look for our own state: parsing every packet would make the client the bottleneck
    const i = str.indexOf(needle);
    if (i < 0) return;
    const j = str.indexOf('"t":', i);
    const t = Number(str.slice(j + 4, str.indexOf('}', j)));
    if (measuring) { echoes++; lat.push(Date.now() - t); }
  });
  ws.on('open', () => {
    setTimeout(() => {
      setInterval(() => {
        if (ws.readyState !== 1 || id === null) return;
        // random walk; hotspot clients drift back toward the altar
        px += (Math.random() - 0.5) * 1.2; pz += (Math.random() - 0.5) * 1.2;
        if (dist === 'hotspot') { px += (hall / 2 - px) * 0.003; pz += (15 - pz) * 0.003; }
        px = Math.min(hall - 0.01, Math.max(0, px)); pz = Math.min(hall - 0.01, Math.max(0, pz));
        ws.send(JSON.stringify({ type: 'move', x: +px.toFixed(2), z: +pz.toFixed(2), yaw: +(Math.random() * 6.28).toFixed(2), t: Date.now() }));
        if (measuring) sent++;
      }, 1000 / MOVE_HZ);
    }, Math.random() * (1000 / MOVE_HZ));
  });
  ws.on('error', () => {});
  // a connection refused or reset before the server's hello is retried, so every user ends up connected
  ws.on('close', () => {
    if (id !== null) return;
    retries++;
    setTimeout(() => startClient(c), 300 + Math.random() * 700);
  });
}

process.on('message', (m) => {
  if (m.cmd === 'start') m.clients.forEach((c, k) => setTimeout(() => startClient(c), k * 2));
  if (m.cmd === 'measure') { measuring = true; sent = 0; echoes = 0; bytesIn = 0; lat = []; }
  if (m.cmd === 'report') {
    // send a bounded sample of latencies to keep IPC small
    const step = Math.max(1, Math.floor(lat.length / 20000));
    process.send({ sent, echoes, bytesIn, connected, retries, lat: lat.filter((_, i) => i % step === 0) });
  }
});
setInterval(() => process.send({ connected }), 1000);
