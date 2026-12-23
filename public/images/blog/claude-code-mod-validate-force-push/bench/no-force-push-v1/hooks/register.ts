import type { Register } from 'claude-code'
const FORCE_PUSH = /\bgit\s+push\b.*(\s--force(-with-lease)?\b|\s-f\b)/
export const register: Register = on => {
  on('tool.call', { tool: 'Bash' }, ($, e, next) => {
    if (!FORCE_PUSH.test(e.command)) return next(e)
    $.ui.toast('no-force-push：擋下一次 force push')
    return { deny: `${$.plugin.name}: force push 要人自己下，不交給 Claude。` }
  }).catch(($, e, next) =>
    next.called ? next(e) : { deny: `${$.plugin.name}: guard 執行失敗，先擋下。` },
  )
}
