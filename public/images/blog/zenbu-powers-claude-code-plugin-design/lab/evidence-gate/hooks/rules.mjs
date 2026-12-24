// 純函式：輸入事件與狀態，輸出新狀態與決定。不碰檔案，方便測試。
export const MAX_ROUNDS = 3
export const EMPTY = { dirty: [], rounds: 0, failed: '' }

const CODE = /\.(m?[jt]sx?|c[jt]s|py|java|kt|go|rs|rb|php|cs|vue|svelte|astro)$/i
const TEST = /\b(node\s+--test|(npm|pnpm|yarn|bun)\s+(run\s+)?test|npx\s+(vitest|jest|playwright\s+test)|vitest|jest|pytest|go\s+test|cargo\s+test|mvnw?\b.*\btest|gradlew?\b.*\btest)\b/i
const RISKY = [
  [/\bgit\s+push\b.*(--force\b|\s-f\b)/i, 'force push 會改寫遠端歷史'],
  [/\bgit\s+reset\s+--hard\b/i, 'reset --hard 會丟掉還沒 commit 的改動'],
  [/\bdrop\s+(table|database)\b/i, 'DROP 會刪掉資料'],
]

export const isTest = (cmd = '') => TEST.test(cmd)

/** 只有這幾種指令要停下來問人，其他一律放行 */
export function pre(input) {
  const hit = RISKY.find(([re]) => re.test(input.tool_input?.command ?? ''))
  return hit
    ? { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'ask', permissionDecisionReason: hit[1] } }
    : null
}

/** 改到程式碼就記下檔名；跑過測試就清空，沒過的另外記下來。測試失敗走 PostToolUseFailure 事件 */
export function post(state, input) {
  const { tool_name: tool, tool_input: args = {} } = input
  if (tool === 'Bash' || tool === 'PowerShell') {
    if (!isTest(args.command)) return state
    return input.hook_event_name === 'PostToolUseFailure' ? { ...EMPTY, failed: args.command } : EMPTY
  }
  const file = args.file_path ?? args.notebook_path ?? ''
  return CODE.test(file) && !state.dirty.includes(file) ? { ...state, dirty: [...state.dirty, file] } : state
}

/** 沒改程式碼的回合直接放行；有改但沒測，最多擋 MAX_ROUNDS 次 */
export function stop(state) {
  if (state.dirty.length === 0) {
    return { state: EMPTY, out: state.failed ? { systemMessage: `evidence-gate：測試沒過（${state.failed}），收工前確認回覆裡有寫出來。` } : null }
  }
  if (state.rounds >= MAX_ROUNDS) {
    return { state: EMPTY, out: { systemMessage: `evidence-gate：擋了 ${MAX_ROUNDS} 次仍沒有通過的測試，放行。未驗證：${state.dirty.join('、')}` } }
  }
  return {
    state: { ...state, rounds: state.rounds + 1 },
    out: { decision: 'block', reason: `改了 ${state.dirty.join('、')}，還沒有測試通過的紀錄（第 ${state.rounds + 1}/${MAX_ROUNDS} 次）。執行專案現有的測試一次。跑測試不會改檔案，不算超出使用者交代的範圍；沒過就把失敗原因寫進回覆，使用者沒要求就不用修。` },
  }
}
