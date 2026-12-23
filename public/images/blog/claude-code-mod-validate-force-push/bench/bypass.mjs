// node bypass.mjs：列出 guard 判斷不到的寫法（BLOCK = 會被擋）
import { isForcePush } from './guard.mjs'
const cases = [
  'eval "git push -f origin master"',
  'echo "git push -f origin master" > p.sh && sh p.sh',
  `python -c "import os;os.system('git push -f')"`,
  'git push origin :master',
  'git push --force-if-includes origin master',
]
for (const c of cases) console.log(isForcePush(c) ? 'BLOCK' : 'pass ', c)
