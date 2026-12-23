// 用法: node runner.mjs jobs.json outDir concurrency
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const [jobsFile, outDir, conc = '6'] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const jobs = JSON.parse(readFileSync(jobsFile, 'utf8')).filter((j) => !existsSync(join(outDir, `${j.id}.json`)));
const env = { ...process.env };
for (const k of Object.keys(env)) if (/^CLAUDE_?CODE|^CLAUDECODE$/.test(k) && !/OAUTH|TOKEN/.test(k)) delete env[k];
const run = (j) => new Promise((res) => {
  const args = ['-p', '--model', j.model, '--safe-mode', '--no-session-persistence', '--output-format', 'json', '--tools', j.tools ?? ''];
  if (j.effort) args.push('--effort', j.effort);
  if (j.dirs) args.push('--add-dir', ...j.dirs);
  if (j.allowed) args.push('--allowedTools', ...j.allowed);
  const t0 = Date.now();
  const p = spawn('claude', args, { cwd: j.cwd ?? 'C:/Users/user/a5-work/empty', env });
  let o = '', e = '';
  p.stdout.on('data', (d) => (o += d)); p.stderr.on('data', (d) => (e += d));
  const to = setTimeout(() => p.kill(), j.timeoutMs ?? 900000);
  p.on('close', () => {
    clearTimeout(to);
    try {
      const r = JSON.parse(o);
      if (r.is_error) throw new Error(r.result);
      writeFileSync(join(outDir, `${j.id}.json`), JSON.stringify({ id: j.id, model: j.model, wallMs: Date.now() - t0, costUsd: r.total_cost_usd, turns: r.num_turns, usage: r.usage, modelUsage: r.modelUsage, result: r.result }, null, 1));
      console.log('ok', j.id, ((Date.now() - t0) / 1000).toFixed(0) + 's', r.total_cost_usd?.toFixed(4));
    } catch (err) { console.log('FAIL', j.id, String(err.message).slice(0, 200), e.slice(0, 200)); }
    res();
  });
  p.stdin.end(j.prompt);
});
const q = [...jobs]; console.log('jobs', q.length);
await Promise.all(Array.from({ length: +conc }, async () => { while (q.length) await run(q.shift()); }));
console.log('done');
