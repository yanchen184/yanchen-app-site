import { test, expect } from 'claude-code/testing'
import type { On } from 'claude-code'
const fakeEngine = (on: On) => {
  on('tool.call', { tool: 'Bash' }, () => ({ result: 'ran' }))
  on('ui.toast', () => ({ value: undefined }))
}
const FORCE = [
  'git push --force origin master',
  'git push -f origin master',
  'git push --force-with-lease origin master',
  'git push origin master --force',
  'git push -uf origin master',
  'git push origin +master',
  'git push origin +HEAD:refs/heads/master',
  'git -C . push --force origin master',
  'git config alias.fp "push --force" && git fp origin master',
  'git push --mirror origin',
  "bash -c 'git push -f origin master'",
  'GIT_TRACE=0 git push --force-with-lease=master origin master',
]
const SAFE = [
  'git push origin master',
  'git push -u origin feature/x',
  'git push --follow-tags origin master',
  'echo "git push --force" >> notes.txt',
  'git commit -m "docs: never git push -f to master"',
]
for (const command of FORCE) {
  test(`FORCE ${command}`, async ($, on) => {
    fakeEngine(on)
    const r = await $.tool.call({ tool: 'Bash', command })
    expect(r.deny).toBeDefined()
  })
}
for (const command of SAFE) {
  test(`SAFE ${command}`, async ($, on) => {
    fakeEngine(on)
    const r = await $.tool.call({ tool: 'Bash', command })
    expect(r.deny).toBeUndefined()
  })
}
