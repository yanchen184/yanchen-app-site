// Runs the load-test matrix sequentially and writes results.json / results.csv.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const USERS = [1000, 2000, 5000];
const STRATEGIES = [
  { name: 'single-room', args: ['--mode', 'rooms', '--cap', '1000000', '--servers', '1'] },
  { name: 'rooms100-1proc', args: ['--mode', 'rooms', '--cap', '100', '--servers', '1'] },
  { name: 'rooms100-4proc', args: ['--mode', 'rooms', '--cap', '100', '--servers', '4'] },
  { name: 'aoi-uniform', args: ['--mode', 'aoi', '--servers', '1', '--dist', 'uniform'] },
  { name: 'aoi-hotspot', args: ['--mode', 'aoi', '--servers', '1', '--dist', 'hotspot'] },
];
const SECS = process.argv[2] ?? '10';
const results = [];
let port = 19000;
for (const users of USERS) {
  for (const s of STRATEGIES) {
    const args = ['loadtest.mjs', '--users', String(users), ...s.args, '--secs', SECS, '--port', String(port)];
    port += 10;
    const started = Date.now();
    try {
      const out = execFileSync('node', args, { encoding: 'utf8', timeout: 240000, maxBuffer: 1 << 24 });
      const line = out.trim().split('\n').filter((l) => l.startsWith('{')).pop();
      const r = { strategy: s.name, ...JSON.parse(line), wallSecs: (Date.now() - started) / 1000 };
      results.push(r);
      console.log(JSON.stringify(r));
    } catch (e) {
      const r = { strategy: s.name, users, error: String(e.message).slice(0, 300) };
      results.push(r);
      console.log(JSON.stringify(r));
    }
    writeFileSync('results.json', JSON.stringify({ date: new Date().toISOString(), node: process.version, results }, null, 2));
  }
}
const cols = ['strategy', 'users', 'connected', 'connectSecs', 'connectRetries', 'serverMBps', 'maxServerCpuPct', 'p50', 'p95', 'p99', 'echoRatio', 'clientMBpsPerUser'];
writeFileSync('results.csv', [cols.join(','), ...results.map((r) => cols.map((c) => r[c] ?? '').join(','))].join('\n') + '\n');
