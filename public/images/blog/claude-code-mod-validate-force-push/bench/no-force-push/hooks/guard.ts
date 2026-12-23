// 把 shell 指令切成 token（認得單雙引號），再逐段判斷是不是 force push。
const tokenize = (s: string): string[] =>
  [...s.matchAll(/"((?:\\.|[^"])*)"|'([^']*)'|(&&|\|\||[;|\n])|([^\s"';|&]+)/g)]
    .map(m => m[1] ?? m[2] ?? m[3] ?? m[4])

const SEP = new Set(['&&', '||', ';', '|', '\n'])
const GIT_OPT_WITH_ARG = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace'])
const FORCE_FLAG = /^(--force(-with-lease(=.*)?)?|--mirror|-[a-zA-Z]*f[a-zA-Z]*)$/

function segmentIsForcePush(t: string[]): boolean {
  let i = 0
  while (i < t.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(t[i])) i++   // FOO=1 git ...
  if (['bash', 'sh', 'zsh'].includes(t[i]) && t[i + 1] === '-c') return isForcePush(t[i + 2] ?? '')
  if (t[i] !== 'git') return false
  i++
  while (i < t.length && t[i].startsWith('-')) i += GIT_OPT_WITH_ARG.has(t[i]) ? 2 : 1
  const [sub, ...args] = t.slice(i)
  if (sub === 'push') return args.some(a => FORCE_FLAG.test(a) || a.startsWith('+'))
  if (sub === 'config') return args.some(a => /^alias\./.test(a)) && args.some(a => /\bpush\b/.test(a) && /(^|\s)(-\w*f|--force|--mirror|\+)/.test(a))
  return false
}

export function isForcePush(command: string): boolean {
  const segs: string[][] = [[]]
  for (const tok of tokenize(command)) SEP.has(tok) ? segs.push([]) : segs[segs.length - 1].push(tok)
  return segs.some(segmentIsForcePush)
}
