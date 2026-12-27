"""用法: python run.py <A-G> <次數>   A=Codex 無 plugin  B=Codex+openai/plugins 的 build-web-data-visualization  C=Codex+內建 presentations  D=Claude 無 skill  E=Claude+pptx skill  F=B 且在提示詞點名外掛  G=C 且思考強度 high"""
import json, os, shutil, subprocess, sys, time
from pathlib import Path
# skills.flag 內容：skills.config=[{name="要停用的個人 skill",enabled=false},...]
# plugins.flag 內容：plugins={"presentations@openai-primary-runtime"={enabled=true},"其他外掛"={enabled=false},...}
LAB = Path(__file__).resolve().parent
arm, rep = sys.argv[1], sys.argv[2]
w = LAB / 'runs' / f'{arm}{rep}'
if w.exists(): sys.exit(f'{w} already exists')
w.mkdir(parents=True)
shutil.copy(LAB / 'content.md', w); shutil.copy(LAB / 'render.py', w)
prompt = (LAB / 'prompt.md').read_text(encoding='utf8').strip()
env = {k: v for k, v in os.environ.items() if not k.startswith(('CLAUDE', 'ORCA', 'OPENAI', 'ANTHROPIC'))}
env.update(PYTHONIOENCODING='utf-8', CLAUDE_CODE_DISABLE_CLAUDE_MDS='1', CLAUDE_CODE_DISABLE_AUTO_MEMORY='1')
if arm in 'ABCFG':
    skills = (LAB / "skills.flag").read_text()
    exe = Path(shutil.which('codex')).parent / 'node_modules/@openai/codex/node_modules/@openai/codex-win32-x64/vendor/x86_64-pc-windows-msvc/bin/codex.exe'
    cmd = [str(exe), 'exec', '--json', '--skip-git-repo-check', '-s', 'workspace-write', '-C', str(w),
           '-c', skills, '--disable', 'apps', '--disable', 'hooks', '--disable', 'remote_plugin', '-o', str(w / 'last.md')]
    if arm in 'BF':
        shutil.copytree(LAB / 'openai-plugins/plugins/build-web-data-visualization', w / '.agents/skills/build-web-data-visualization')
    cmd += ['-c', (LAB / "plugins.flag").read_text()] if arm in 'CG' else ['--disable', 'plugins']
    if arm == 'G': cmd += ['-c', 'model_reasoning_effort="high"']
    if arm == 'F': prompt = '請使用 build-web-data-visualization 外掛的 reports-pdfs-and-slide-automation skill（在 .agents/skills/ 裡）完成。' + prompt
    cmd += ['-']
else:
    if arm == 'E':
        shutil.copytree(Path.home() / '.claude/skills/pptx', w / '.claude/skills/pptx', ignore=shutil.ignore_patterns('*.bak', '__pycache__'))
    cmd = [shutil.which('claude'), '-p', '--model', 'claude-opus-5-6', '--output-format', 'stream-json', '--verbose', '--setting-sources', 'project',
           '--strict-mcp-config', '--permission-mode', 'bypassPermissions', '--disallowedTools', 'WebFetch,WebSearch,Agent,Task,Workflow']
t = time.time()
with open(w / 'events.jsonl', 'wb') as out, open(w / 'stderr.md', 'wb') as err:
    p = subprocess.run(cmd, input=prompt.encode(), stdout=out, stderr=err, cwd=w, env=env, timeout=2700)
sec = round(time.time() - t, 1)
(w / 'meta.json').write_text(json.dumps({'arm': arm, 'rep': rep, 'seconds': sec, 'exit': p.returncode, 'start': int(t), 'deck': (w / 'deck.pptx').exists()}))
print(arm, rep, sec, p.returncode, (w / 'deck.pptx').exists())
