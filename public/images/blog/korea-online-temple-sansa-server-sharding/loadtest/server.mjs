// Presence server for the zen-hall load test.
// Usage: node server.mjs --port 8787 --mode rooms|aoi --cap 100 --tick 10 --cell 10
//   rooms: clients join ?room=<n>; every tick each room sends one packet with the members that moved.
//   aoi:   one big hall on a grid; every tick each client gets the moved members in its 3x3 cells.
import { WebSocketServer } from 'ws';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const PORT = Number(arg('port', 8787));
const MODE = arg('mode', 'rooms');
const TICK_HZ = Number(arg('tick', 10));
const CELL = Number(arg('cell', 10));

const wss = new WebSocketServer({ port: PORT, perMessageDeflate: false });
let nextId = 1;
let bytesOut = 0, packetsOut = 0, statesIn = 0;

// ---------- rooms mode ----------
const rooms = new Map(); // roomId -> { members: Map<id, ws>, dirty: Map<id, state> }
const getRoom = (id) => { if (!rooms.has(id)) rooms.set(id, { members: new Map(), dirty: new Map() }); return rooms.get(id); };

// ---------- aoi mode ----------
const cells = new Map(); // "cx,cz" -> { members: Set<client>, dirty: Map<id, state> }
const cellKey = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
const getCell = (k) => { if (!cells.has(k)) cells.set(k, { members: new Set(), dirty: new Map() }); return cells.get(k); };

const send = (ws, str) => { if (ws.readyState === 1) { ws.send(str); bytesOut += Buffer.byteLength(str); packetsOut++; } };

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, 'http://x');
  const client = { id: nextId++, ws, room: Number(url.searchParams.get('room') || 1), cell: null };
  ws.send(JSON.stringify({ type: 'hello', id: client.id }));
  if (MODE === 'rooms') getRoom(client.room).members.set(client.id, ws);

  ws.on('message', (buf) => {
    const m = JSON.parse(buf);
    if (m.type !== 'move') return;
    statesIn++;
    const state = { id: client.id, x: m.x, z: m.z, yaw: m.yaw, t: m.t };
    if (MODE === 'rooms') { getRoom(client.room).dirty.set(client.id, state); return; }
    const k = cellKey(m.x, m.z);
    if (k !== client.cell) {
      if (client.cell) getCell(client.cell).members.delete(client);
      client.cell = k; getCell(k).members.add(client);
    }
    getCell(k).dirty.set(client.id, state);
  });

  ws.on('close', () => {
    if (MODE === 'rooms') getRoom(client.room).members.delete(client.id);
    else if (client.cell) getCell(client.cell).members.delete(client);
  });
});

function tickRooms() {
  for (const room of rooms.values()) {
    if (!room.dirty.size) continue;
    const str = JSON.stringify({ type: 'tick', states: [...room.dirty.values()] }); // serialize once per room
    for (const ws of room.members.values()) send(ws, str);
    room.dirty = new Map();
  }
}

function tickAoi() {
  // serialize each cell's moved members once, then stitch the 3x3 neighbourhood per recipient cell
  const frag = new Map();
  for (const [k, c] of cells) if (c.dirty.size) frag.set(k, [...c.dirty.values()].map((s) => JSON.stringify(s)).join(','));
  if (!frag.size) return;
  for (const [k, c] of cells) {
    if (!c.members.size) continue;
    const [cx, cz] = k.split(',').map(Number);
    const parts = [];
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const f = frag.get(`${cx + dx},${cz + dz}`); if (f) parts.push(f); }
    if (!parts.length) continue;
    const str = `{"type":"tick","states":[${parts.join(',')}]}`;
    for (const cl of c.members) send(cl.ws, str);
  }
  for (const c of cells.values()) c.dirty = new Map();
}

setInterval(MODE === 'rooms' ? tickRooms : tickAoi, 1000 / TICK_HZ);

// report counters to the parent (load test) once per second
let lastCpu = process.cpuUsage(), lastT = performance.now();
setInterval(() => {
  const cpu = process.cpuUsage(lastCpu), now = performance.now();
  const report = { port: PORT, cpuPct: ((cpu.user + cpu.system) / 1000 / (now - lastT)) * 100, bytesOut, packetsOut, statesIn, clients: wss.clients.size };
  lastCpu = process.cpuUsage(); lastT = now; bytesOut = 0; packetsOut = 0; statesIn = 0;
  if (process.send) process.send(report); else console.log(JSON.stringify(report));
}, 1000);
wss.on('listening', () => { if (process.send) process.send({ ready: PORT }); else console.log(`listening on ${PORT} (${MODE})`); });
