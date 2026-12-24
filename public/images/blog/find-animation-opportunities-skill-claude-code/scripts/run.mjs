// 用法：node run.mjs <jobs.json> <結果目錄> [並行數]
// 每個 job：{id, skills:[名稱]|"all", ver:"old"|"new", named:名稱|null, fixture:目錄|null, prompt, maxTurns?, bash?}
import { spawn } from 'node:child_process';
import { readFile, mkdir, cp, writeFile, rm, readdir, symlink } from 'node:fs/promises';
import { existsSync, createWriteStream } from 'node:fs';
import path from 'node:path';

const [jobsFile, outRoot, conc = '6'] = process.argv.slice(2);
const LAB = process.env.LAB;
const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|ANTHROPIC|AI_AGENT|CODEX|ORCA)/.test(k) || k === 'CLAUDE_CONFIG_DIR'));
cleanEnv.CLAUDE_CODE_DISABLE_CLAUDE_MDS = '1';
const jobs = JSON.parse(await readFile(jobsFile, 'utf8'));
await mkdir(outRoot, { recursive: true });

const parse = (text) => {
  const ev = text.split('\n').filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
  const uses = ev.filter((e) => e.type === 'assistant').flatMap((e) => e.message.content.filter((c) => c.type === 'tool_use'));
  const init = ev.find((e) => e.subtype === 'init') ?? {};
  const res = ev.findLast((e) => e.type === 'result') ?? {};
  const u = res.usage ?? {};
  return {
    model: init.model, cli: init.claude_code_version,
    skillCalls: uses.filter((x) => x.name === 'Skill').map((x) => x.input.skill),
    reads: uses.filter((x) => x.name === 'Read').map((x) => path.basename(x.input.file_path ?? '')),
    tools: uses.map((x) => x.name),
    end: res.subtype ?? 'no-result', isError: res.is_error ?? null, turns: res.num_turns ?? null, cost: res.total_cost_usd ?? null, ms: res.duration_ms ?? null,
    inTok: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0), outTok: u.output_tokens ?? null,
    text: res.result ?? '',
  };
};

async function run(job) {
  const dir = path.join(outRoot, job.id);
  const meta = path.join(dir, '_result.json');
  if (existsSync(meta)) return;
  if (existsSync(dir)) await rm(dir, { recursive: true, force: true });
  await mkdir(path.join(dir, 'w'), { recursive: true });
  const w = path.join(dir, 'w');
  if (job.fixture) await cp(path.join(LAB, 'fixtures', job.fixture), w, { recursive: true });
  if (job.modules) await symlink(path.join(LAB, 'base', job.modules, 'node_modules'), path.join(w, 'node_modules'), 'junction');
  const src = path.join(LAB, `skills-${job.ver ?? 'new'}`);
  const names = job.skills === 'all' ? await readdir(src) : (job.skills ?? []);
  for (const s of names) await cp(path.join(src, s), path.join(w, '.claude', 'skills', s), { recursive: true });
  const prompt = job.named ? `/${job.named} ${job.prompt}` : job.prompt;
  const args = ['-p', '--setting-sources', 'project', '--strict-mcp-config', '--model', job.model ?? 'sonnet', '--permission-mode', 'acceptEdits',
    '--tools', job.bash ? 'Read,Write,Edit,Glob,Grep,Skill,Bash' : 'Read,Write,Edit,Glob,Grep,Skill',
    '--allowedTools', job.bash ? `Skill,Bash(${job.bash})` : 'Skill',
    '--output-format', 'stream-json', '--verbose', ...(job.maxTurns ? ['--max-turns', String(job.maxTurns)] : [])];
  const chunks = [];
  await new Promise((done) => {
    const p = spawn(process.env.CLAUDE_BIN, args, { cwd: w, env: cleanEnv, stdio: ['pipe', 'pipe', 'pipe'] });
    const t = setTimeout(() => p.kill(), 900_000);
    const err = createWriteStream(path.join(dir, 'err.txt'));
    p.stderr.pipe(err);
    p.stdout.on('data', (d) => chunks.push(d));
    p.on('close', () => { clearTimeout(t); done(); });
    p.stdin.end(prompt);
  });
  const text = Buffer.concat(chunks).toString('utf8');
  await writeFile(path.join(dir, 'stream.jsonl'), text);
  const r = { id: job.id, ver: job.ver ?? 'new', named: job.named ?? null, installed: names.length, model: job.model ?? 'sonnet', ...parse(text) };
  // 沒跑到模型（用量上限、連線失敗）就不寫結果檔，重跑時會補
  if (r.end === 'no-result' || (r.isError && r.end !== 'error_max_turns')) { console.log(`FAIL ${job.id} ${r.end} ${r.text.slice(0, 120)}`); return; }
  await writeFile(meta, JSON.stringify(r, null, 1));
}

const queue = [...jobs];
let n = 0;
await Promise.all(Array.from({ length: Number(conc) }, async () => {
  for (let j = queue.shift(); j; j = queue.shift()) { await run(j); if (++n % 10 === 0 || n === jobs.length) console.log(`${path.basename(outRoot)} ${n}/${jobs.length}`); }
}));
