// PreToolUse hook：stdin 收 tool call JSON，force push 就 exit 2 擋下
import { isForcePush } from './guard.mjs'
let raw = ''
for await (const chunk of process.stdin) raw += chunk
const cmd = JSON.parse(raw)?.tool_input?.command ?? ''
if (isForcePush(cmd)) {
  console.error('settings-hook: force push 要人自己下，不交給 Claude。')
  process.exit(2)
}
