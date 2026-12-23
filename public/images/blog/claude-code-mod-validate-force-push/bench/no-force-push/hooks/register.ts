import type { Register } from 'claude-code'
import { isForcePush } from './guard.ts'
export const register: Register = on => {
  on('tool.call', { tool: 'Bash' }, ($, e, next) => {
    if (!isForcePush(e.command)) return next(e)
    $.ui.toast('no-force-push：擋下一次 force push')
    return { deny: `${$.plugin.name}: force push 要人自己下，不交給 Claude。` }
  }).catch(($, e, next) =>
    next.called ? next(e) : { deny: `${$.plugin.name}: guard 執行失敗，先擋下。` },
  )
}
