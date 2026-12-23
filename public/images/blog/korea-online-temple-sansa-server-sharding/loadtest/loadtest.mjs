// Load test orchestrator: starts presence servers and client workers, measures for N seconds, prints one JSON line.
// Usage:
//   node loadtest.mjs --users 5000 --mode rooms --cap 100 --servers 1 --secs 10
//   node loadtest.mjs --users 5000 --mode rooms --cap 1000000 --servers 1   (everyone in one room)
//   node loadtest.mjs --users 5000 --mode rooms --cap 100 --servers 4      (rooms spread over 4 processes)
//   node loadtest.mjs --users 5000 --mode aoi --dist uniform|hotspot        (one hall, 3x3 grid interest)
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const USERS = Number(arg('users', 1000));
const MODE = arg('mode', 'rooms');
const CAP = Number(arg('cap', 100));
const SERVERS = Number(arg('servers', 1));
const SECS = Number(arg('secs', 10));
const DIST = arg('dist', 'uniform');
const PROCS = Number(arg('procs', 8));
const BASE_PORT = Number(arg('port', 8787));
const HALL = 200; // metres, aoi mode
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const gauss = () => Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(2 * Math.PI * Math.random());

const servers = [];
const serverReports = [];
for (let k = 0; k < SERVERS; k++) {
  const port = BASE_PORT + k;
  const s = fork(join(here, 'server.mjs'), ['--port', port, '--mode', MODE]);
  s.on('message', (m) => { if (!m.ready && s.collect) serverReports.push(m); });
  await new Promise((r) => s.on('message', (m) => m.ready && r()));
  servers.push(s);
}

const clientSpecs = Array.from({ length: USERS }, (_, i) => {
  const room = Math.floor(i / CAP) + 1;
  const port = BASE_PORT + ((room - 1) % SERVERS);
  const hot = DIST === 'hotspot';
  const x = hot ? HALL / 2 + gauss() * 6 : Math.random() * HALL;
  const z = hot ? 15 + gauss() * 6 : Math.random() * HALL;
  return { url: `ws://127.0.0.1:${port}/presence?room=${room}`, x, z, hall: HALL, dist: DIST };
});

const workers = [];
const connected = new Array(PROCS).fill(0);
for (let p = 0; p < PROCS; p++) {
  const w = fork(join(here, 'client.mjs'));
  w.on('message', (m) => { if (m.connected !== undefined) connected[p] = m.connected; if (m.lat) w.report = m; });
  w.send({ cmd: 'start', clients: clientSpecs.filter((_, i) => i % PROCS === p) });
  workers.push(w);
}

const t0 = Date.now();
while (connected.reduce((a, b) => a + b, 0) < USERS && Date.now() - t0 < 120000) await sleep(200);
const allConnected = connected.reduce((a, b) => a + b, 0);
const connectSecs = (Date.now() - t0) / 1000;
await sleep(2000); // warm-up

servers.forEach((s) => (s.collect = true));
workers.forEach((w) => w.send({ cmd: 'measure' }));
await sleep(SECS * 1000);
workers.forEach((w) => w.send({ cmd: 'report' }));
servers.forEach((s) => (s.collect = false));
await sleep(1500);

const reps = workers.map((w) => w.report).filter(Boolean);
const lat = reps.flatMap((r) => r.lat).sort((a, b) => a - b);
const q = (p) => (lat.length ? lat[Math.min(lat.length - 1, Math.floor(lat.length * p))] : null);
const sent = reps.reduce((a, r) => a + r.sent, 0), echoes = reps.reduce((a, r) => a + r.echoes, 0);
const perServer = {};
for (const r of serverReports) (perServer[r.port] ??= []).push(r);
const avg = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const serverStats = Object.values(perServer).map((rs) => ({ cpuPct: avg(rs.map((r) => r.cpuPct)), mbOut: avg(rs.map((r) => r.bytesOut)) / 1e6 }));

const out = {
  users: USERS, mode: MODE, cap: CAP, servers: SERVERS, dist: MODE === 'aoi' ? DIST : undefined, secs: SECS, connected: allConnected, connectSecs: +connectSecs.toFixed(1), connectRetries: reps.reduce((a, r) => a + (r.retries ?? 0), 0),
  serverMBps: +serverStats.reduce((a, s) => a + s.mbOut, 0).toFixed(1),
  maxServerCpuPct: +Math.max(...serverStats.map((s) => s.cpuPct)).toFixed(0),
  p50: q(0.5), p95: q(0.95), p99: q(0.99),
  echoRatio: +(echoes / (sent || 1)).toFixed(3),
  clientMBpsPerUser: +(reps.reduce((a, r) => a + r.bytesIn, 0) / SECS / allConnected / 1e6).toFixed(4),
};
console.log(JSON.stringify(out));
workers.forEach((w) => w.kill());
servers.forEach((s) => s.kill());
process.exit(0);
